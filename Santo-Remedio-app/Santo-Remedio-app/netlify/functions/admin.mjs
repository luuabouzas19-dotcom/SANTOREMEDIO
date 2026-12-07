import { loadData, saveData, isAdmin, json, unauthorized } from "../lib/store.mjs";
export default async (req) => {
  if (!isAdmin(req)) return unauthorized();
  if (req.method === "GET") return json(await loadData());
  if (req.method === "PUT") {
    const body = await req.json();
    if (!body || !Array.isArray(body.products) || !Array.isArray(body.promos) || !body.settings) return json({ error: "Datos inválidos" }, 400);
    return json(await saveData({ settings: body.settings, products: body.products, promos: body.promos, packs: Array.isArray(body.packs) ? body.packs : [], purchases: Array.isArray(body.purchases) ? body.purchases.slice(0, 50) : [], version: 1 }));
  }
  return json({ error: "Método no permitido" }, 405);
};
export const config = { path: "/api/admin" };
