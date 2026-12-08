import { ledger, type Ledger } from "./model";
import { z } from "zod";
const slot = "ancora.consultorio.v1";
const envelope = z.object({
  format: z.literal("ancora-1"),
  revision: z.string().uuid(),
  salt: z.string(),
  iv: z.string(),
  data: z.string(),
});
type Envelope = z.infer<typeof envelope>;
export type Session = { key: CryptoKey; box: Envelope; db: Ledger };
const encode = (bytes: Uint8Array) => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
};
const decode = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const stored = () => localStorage.getItem(slot);
async function derive(pass: string, salt: Uint8Array<ArrayBuffer>) {
  const raw = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pass),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
async function encrypt(
  key: CryptoKey,
  salt: string,
  db: Ledger,
): Promise<Envelope> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(JSON.stringify(db)),
  );
  return {
    format: "ancora-1",
    revision: crypto.randomUUID(),
    salt,
    iv: encode(iv),
    data: encode(new Uint8Array(cipher)),
  };
}
async function write(box: Envelope, expected: string | null) {
  if (!navigator.locks)
    throw Error(
      "Abra em um navegador atualizado com acesso HTTPS para salvar com segurança.",
    );
  await navigator.locks.request(slot, () => {
    const current = stored();
    if (
      (current ? envelope.parse(JSON.parse(current)).revision : null) !==
      expected
    )
      throw Error(
        "O arquivo mudou em outra aba. Feche esta sessão e reabra a versão mais recente.",
      );
    try {
      localStorage.setItem(slot, JSON.stringify(box));
    } catch {
      throw Error(
        "O navegador não conseguiu salvar. Verifique o espaço disponível e mantenha a aba aberta.",
      );
    }
  });
}
export async function openVault(pass: string, data: string): Promise<Session> {
  try {
    const box = envelope.parse(JSON.parse(data)),
      key = await derive(pass, decode(box.salt));
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: decode(box.iv) },
      key,
      decode(box.data),
    );
    return {
      key,
      box,
      db: ledger.parse(JSON.parse(new TextDecoder().decode(plain))),
    };
  } catch {
    throw Error(
      "Não foi possível abrir o arquivo. Confira a senha e a cópia selecionada.",
    );
  }
}
export async function createVault(pass: string): Promise<Session> {
  if (pass.length < 12)
    throw Error("Use uma senha com pelo menos 12 caracteres.");
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    key = await derive(pass, salt);
  const db: Ledger = { format: 1, patients: [] },
    box = await encrypt(key, encode(salt), db);
  await write(box, null);
  return { key, box, db };
}
export async function restore(pass: string, data: string) {
  const s = await openVault(pass, data);
  await write(s.box, null);
  return s;
}
export async function persist(s: Session, db: Ledger) {
  const box = await encrypt(s.key, s.box.salt, db);
  await write(box, s.box.revision);
  return { ...s, db, box };
}
export function download(s: Session) {
  const url = URL.createObjectURL(
      new Blob([JSON.stringify(s.box)], { type: "application/json" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download =
    "ancora-copia-" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
