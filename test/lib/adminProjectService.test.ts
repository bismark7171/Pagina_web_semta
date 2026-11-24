import { beforeEach, describe, expect, it, vi } from "vitest";
import { getAdminDb } from "@/lib/firebase/admin";
import { adminGetAllProjects } from "@/lib/firebase/adminProjectService";

describe("proyectos públicos: privacidad", () => {
  beforeEach(() => vi.clearAllMocks());
  it("una lista pública vacía no publica los proyectos privados", async () => {
    const query = { get: vi.fn().mockResolvedValue({ empty: true, docs: [] }) };
    const collection = { where: vi.fn().mockReturnValue(query), get: vi.fn() };
    vi.mocked(getAdminDb).mockReturnValue({
      collection: vi.fn().mockReturnValue(collection),
    } as never);
    expect(await adminGetAllProjects()).toEqual([]);
    expect(collection.where).toHaveBeenCalledWith("esPublico", "==", true);
    expect(collection.get).not.toHaveBeenCalled();
  });
  it("un error de consulta no elimina el filtro de privacidad", async () => {
    const query = { get: vi.fn().mockRejectedValue(new Error("offline")) };
    const collection = { where: vi.fn().mockReturnValue(query), get: vi.fn() };
    vi.mocked(getAdminDb).mockReturnValue({
      collection: vi.fn().mockReturnValue(collection),
    } as never);
    await expect(adminGetAllProjects()).rejects.toThrow("offline");
    expect(collection.get).not.toHaveBeenCalled();
  });
});
