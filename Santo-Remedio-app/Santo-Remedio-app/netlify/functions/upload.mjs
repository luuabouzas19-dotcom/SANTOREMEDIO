import { store, isAdmin, json, unauthorized } from "../lib/store.mjs";
export default async (req) => {
  if (!isAdmin(req)) return unauthorized();
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const form = await req.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") return json({ error: "Falta la imagen" }, 400);
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return json({ error: "Solo JPG, PNG o WEBP" }, 400);
  if (file.size > 4 * 1024 * 1024) return json({ error: "La imagen supera 4 MB" }, 400);
  const key = "img/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  await store().set(key, await file.arrayBuffer(), { metadata: { type: file.type } });
  return json({ url: "/api/" + key });
};
export const config = { path: "/api/upload" };
