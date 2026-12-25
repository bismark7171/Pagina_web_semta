import { beforeEach, describe, expect, it, vi } from "vitest";
import { enviarMensajeContacto } from "@/app/actions/contactActions";
import { subscribeToNewsletter } from "@/app/actions/newsletterActions";

vi.mock("@/lib/services/publicSubmissionLimit", () => ({
  allowPublicSubmission: async () => true,
}));
const mocks = vi.hoisted(() => ({
  configured: vi.fn(),
  db: vi.fn(),
  collection: vi.fn(),
  add: vi.fn(),
  get: vi.fn(),
  sinClaves: vi.fn(),
  publico: vi.fn(),
}));
vi.mock("@/lib/firebase/mensajesPublicos", () => ({
  puedeGuardarSinClaves: mocks.sinClaves,
  guardarMensajePublico: mocks.publico,
}));
vi.mock("@/lib/firebase/admin", () => ({
  getAdminDb: mocks.db,
  isFirebaseAdminConfigured: mocks.configured,
}));

const contact = {
  nombre: "Prueba",
  email: "qa@example.test",
  telefono: "",
  asunto: "Consulta",
  mensaje: "Prueba local con persistencia simulada",
  sitioWeb: "",
  tiempoMs: 8000,
};
function newsletter() {
  const data = new FormData();
  data.set("email", "qa@example.test");
  return data;
}
const forms = [
  { name: "contacto", collection: "mensajes_contacto", run: () => enviarMensajeContacto(contact) },
  {
    name: "boletín",
    collection: "newsletter_subscribers",
    run: () => subscribeToNewsletter(newsletter()),
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  mocks.configured.mockReturnValue(true);
  mocks.sinClaves.mockReturnValue(false);
  mocks.db.mockReturnValue({ collection: mocks.collection });
  mocks.collection.mockReturnValue({
    add: mocks.add,
    doc: () => ({ create: mocks.add }),
    where: () => ({ get: mocks.get }),
  });
  mocks.get.mockResolvedValue({ empty: true });
  mocks.add.mockResolvedValue({ id: "local" });
});

for (const form of forms) {
  describe(`persistencia de ${form.name}`, () => {
    it("no confirma éxito ni intenta guardar cuando Firebase no está configurado", async () => {
      mocks.configured.mockReturnValue(false);
      expect((await form.run()).success).toBe(false);
      expect(mocks.db).not.toHaveBeenCalled();
      expect(mocks.add).not.toHaveBeenCalled();
    });
    it("solo confirma el éxito después de que termine la escritura", async () => {
      let release!: () => void;
      mocks.add.mockReturnValueOnce(
        new Promise<void>((resolve) => {
          release = resolve;
        }),
      );
      let finished = false;
      const pending = form.run().then((result) => {
        finished = true;
        return result;
      });
      await vi.waitFor(() => expect(mocks.add).toHaveBeenCalledTimes(1));
      expect(finished).toBe(false);
      release();
      expect((await pending).success).toBe(true);
      expect(mocks.collection).toHaveBeenCalledWith(form.collection);
    });
    it("devuelve error si la escritura falla", async () => {
      mocks.add.mockRejectedValueOnce(new Error("Persistencia no disponible"));
      expect((await form.run()).success).toBe(false);
    });
  });
}

it("no duplica una suscripción existente", async () => {
  mocks.get.mockResolvedValueOnce({ empty: false });
  expect((await subscribeToNewsletter(newsletter())).success).toBe(false);
  expect(mocks.add).not.toHaveBeenCalled();
});
it("rechaza campos de contacto inválidos antes de acceder a la base", async () => {
  expect((await enviarMensajeContacto({ ...contact, email: "invalido" })).success).toBe(false);
  expect((await enviarMensajeContacto({ ...contact, mensaje: "a".repeat(5001) })).success).toBe(
    false,
  );
  expect(mocks.db).not.toHaveBeenCalled();
});
it("solo persiste los campos de contacto permitidos", async () => {
  await enviarMensajeContacto({ ...contact, admin: true } as typeof contact);
  expect(mocks.add.mock.calls[0][0].leido).toBe(false);
  expect(mocks.add.mock.calls[0][0]).not.toHaveProperty("admin");
  expect(mocks.add.mock.calls[0][0]).not.toHaveProperty("sitioWeb");
  expect(mocks.add.mock.calls[0][0]).not.toHaveProperty("tiempoMs");
});
it("trampa anti-bots: el campo oculto lleno responde 'enviado' sin guardar nada", async () => {
  expect(await enviarMensajeContacto({ ...contact, sitioWeb: "https://spam.example" })).toEqual({
    success: true,
  });
  expect(mocks.add).not.toHaveBeenCalled();
  expect(mocks.publico).not.toHaveBeenCalled();
});
it("trampa anti-bots: un envío en menos de 3 s o sin tiempo no se guarda", async () => {
  for (const tiempoMs of [0, 2999, undefined, Number.NaN]) {
    const r = await enviarMensajeContacto({ ...contact, tiempoMs });
    expect(r).toEqual({ success: false, error: "Espera unos segundos y vuelve a enviar." });
  }
  expect(mocks.add).not.toHaveBeenCalled();
  expect((await enviarMensajeContacto({ ...contact, tiempoMs: 3000 })).success).toBe(true);
});
it("la creación atómica rechaza una suscripción concurrente", async () => {
  mocks.add.mockRejectedValueOnce({ code: 6 });
  expect((await subscribeToNewsletter(newsletter())).success).toBe(false);
});

it("sin claves de servidor, contacto se guarda con la configuración pública", async () => {
  mocks.configured.mockReturnValue(false);
  mocks.sinClaves.mockReturnValue(true);
  expect((await enviarMensajeContacto(contact)).success).toBe(true);
  expect(mocks.db).not.toHaveBeenCalled();
  expect(mocks.publico.mock.calls[0][0]).toMatchObject({ email: contact.email, leido: false });
});
it("sin claves de servidor, un rechazo de Firestore no confirma éxito", async () => {
  mocks.configured.mockReturnValue(false);
  mocks.sinClaves.mockReturnValue(true);
  mocks.publico.mockRejectedValueOnce(new Error("rechazado"));
  expect((await enviarMensajeContacto(contact)).success).toBe(false);
});
