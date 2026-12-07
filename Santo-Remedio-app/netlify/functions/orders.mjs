import { store, loadData, saveData, isAdmin, json, unauthorized, promoItems } from "../lib/store.mjs";

function stockDelta(order, data) {
  // Cuánto descuenta del stock cada producto
  const delta = {};
  const add = (id, q) => { delta[id] = (delta[id] || 0) + q; };
  const promos = Object.fromEntries(data.promos.map(p => [p.id, p]));
  for (const l of order.lines) {
    if (l.type === "promo") {
      const p = promos[l.id];
      if (p) promoItems(p, data, l.rb, l.flavor, l.choices).forEach(i => add(i.productId, i.qty * l.qty));
      if (l.hielo && data.settings.hieloProductId) add(data.settings.hieloProductId, l.qty);
    } else add(l.id, l.qty);
  }
  return delta;
}

export default async (req) => {
  if (!isAdmin(req)) return unauthorized();
  const s = store();
  if (req.method === "GET") {
    const { blobs } = await s.list({ prefix: "orders/" });
    const keys = blobs.map(b => b.key).sort().reverse().slice(0, 200);
    const orders = (await Promise.all(keys.map(k => s.get(k, { type: "json" })))).filter(Boolean);
    return json(orders);
  }
  if (req.method === "PATCH") {
    const { id, status } = await req.json();
    const valid = ["pendiente", "confirmado", "entregado", "cancelado"];
    if (!valid.includes(status)) return json({ error: "Estado inválido" }, 400);
    const key = "orders/" + String(id);
    const order = await s.get(key, { type: "json" });
    if (!order) return json({ error: "No existe el pedido" }, 404);
    const data = await loadData();
    const consume = ["confirmado", "entregado"].includes(status);
    if (consume !== order.stockApplied) {
      const delta = stockDelta(order, data);
      const sign = consume ? -1 : 1;
      data.products.forEach(p => {
        if (delta[p.id] && p.stock !== null && p.stock !== undefined && p.stock !== "") p.stock = Number(p.stock) + sign * delta[p.id];
      });
      await saveData(data);
      order.stockApplied = consume;
    }
    order.status = status;
    await s.setJSON(key, order);
    return json(order);
  }
  return json({ error: "Método no permitido" }, 405);
};
export const config = { path: "/api/orders" };
