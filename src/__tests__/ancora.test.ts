import { describe, expect, it, vi, afterEach } from "vitest";
import {
  blank,
  latest,
  saveVisit,
  summary,
  type Ledger,
} from "../ancora/model";
import {
  createVault,
  openVault,
  persist,
  restore,
  stored,
} from "../ancora/vault";

const base: Ledger = {
  format: 1,
  patients: [
    { id: "test", name: "Teste técnico", created: "", encounters: [] },
  ],
};
const visit = () => ({
  ...blank(),
  date: "2026-01-01",
  fields: {
    "Achados clínicos": {
      status: "A verificar" as const,
      text: "Campo de teste",
    },
  },
});
afterEach(() => vi.unstubAllGlobals());
function memory() {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  });
  vi.stubGlobal("navigator", {
    locks: { request: (_k: string, fn: () => unknown) => fn() },
  });
}
describe("Seguimento Âncora", () => {
  it("mantém consulta vazia sem inferências", () =>
    expect(summary(blank())).toBe(""));
  it("mantém a qualificação e a origem na evolução", () =>
    expect(summary(visit())).toContain("Achados clínicos (a verificar)"));
  it("preserva a versão aprovada ao criar novo rascunho", () => {
    const db = saveVisit(
      base,
      "test",
      "visit",
      visit(),
      true,
      "Revisor de teste",
    );
    const next = saveVisit(
      db,
      "test",
      "visit",
      { ...visit(), guidance: "Texto de teste" },
      false,
      "",
    );
    const encounter = next.patients[0].encounters[0];
    expect(encounter.versions[0].approved).toBe(true);
    expect(latest(encounter).approved).toBe(false);
    expect(db.patients[0].encounters[0].versions).toHaveLength(1);
  });
  it("exige identificação na aprovação e rejeita retorno anterior", () => {
    expect(() =>
      saveVisit(base, "test", "visit", visit(), true, " "),
    ).toThrow();
    expect(() =>
      saveVisit(
        base,
        "test",
        "visit",
        { ...visit(), next: "2025-01-01" },
        false,
        "",
      ),
    ).toThrow();
  });
  it("preserva alerta do item 9 na escala parcial e não calcula escore", () => {
    const text = summary({ ...blank(), scales: { "phq-9": { q9: 1 } } });
    expect(text).toContain("incompleta");
    expect(text).toContain("Item 9");
    expect(text).not.toContain("/ 27");
  });
  it("não transforma contagem do MDQ em rastreio positivo", () => {
    const text = summary({
      ...blank(),
      scales: {
        mdq: Object.fromEntries(
          Array.from({ length: 13 }, (_, i) => ["q" + (i + 1), 1]),
        ),
      },
    });
    expect(text).toContain("simultaneidade");
    expect(text).not.toContain("MDQ Positivo");
  });
  it("cifra e restaura as versões, rejeita sobrescrita, senha errada e edição concorrente", async () => {
    memory();
    const pass = "frase de teste longa";
    const s = await createVault(pass);
    const updated = await persist(s, base);
    const saved = stored()!;
    expect(saved).not.toContain("Teste técnico");
    expect((await openVault(pass, saved)).db).toEqual(base);
    await expect(openVault("senha incorreta", saved)).rejects.toThrow();
    await expect(persist(s, base)).rejects.toThrow();
    await expect(restore(pass, saved)).rejects.toThrow();
    memory();
    expect((await restore(pass, JSON.stringify(updated.box))).db).toEqual(base);
  });
});
