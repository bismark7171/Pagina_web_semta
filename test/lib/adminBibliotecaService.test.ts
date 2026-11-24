import { beforeEach, describe, expect, it, vi } from "vitest";
import { getAdminDb } from "@/lib/firebase/admin";
import { adminGetLibrosPublicos } from "@/lib/firebase/adminBibliotecaService";

const doc = (id: string, esPublico: boolean) => ({
  id,
  data: () => ({ titulo: id, esPublico, fechaCreacion: "2026-11-02" }),
});

describe("biblioteca pública: privacidad", () => {
  beforeEach(() => vi.clearAllMocks());

  it("no consulta la colección completa cuando no hay libros públicos", async () => {
    const get = vi.fn().mockResolvedValue({ empty: true, docs: [] });
    const query = { get, orderBy: vi.fn().mockReturnThis() };
    const collection = {
      where: vi.fn().mockReturnValue(query),
      get: vi.fn().mockResolvedValue({ docs: [doc("privado", false)] }),
    };
    vi.mocked(getAdminDb).mockReturnValue({
      collection: vi.fn().mockReturnValue(collection),
    } as never);
    expect(await adminGetLibrosPublicos()).toEqual([]);
    expect(collection.where).toHaveBeenCalledWith("esPublico", "==", true);
    expect(collection.get).not.toHaveBeenCalled();
  });

  it("conserva el filtro público si falta el índice compuesto", async () => {
    const get = vi
      .fn()
      .mockRejectedValueOnce(new Error("missing index"))
      .mockResolvedValueOnce({ docs: [doc("público", true)] });
    const query = { get, orderBy: vi.fn().mockReturnThis() };
    const collection = { where: vi.fn().mockReturnValue(query) };
    vi.mocked(getAdminDb).mockReturnValue({
      collection: vi.fn().mockReturnValue(collection),
    } as never);
    expect((await adminGetLibrosPublicos()).map((libro) => libro.id)).toEqual(["público"]);
    expect(collection.where).toHaveBeenCalledTimes(2);
    expect(collection.where).toHaveBeenNthCalledWith(2, "esPublico", "==", true);
  });
});
