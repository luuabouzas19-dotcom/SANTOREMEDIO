import { store, json } from "../lib/store.mjs";
// Guarda el pedido que el cliente manda por WhatsApp, para verlo en el panel
export default async (req) => {
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  const o = await req.json().catch(() => null);
  if (!o || !Array.isArray(o.lines) || o.lines.length === 0 || o.lines.length > 60) return json({ error: "Pedido inválido" }, 400);
  const clean = (s, n = 300) => String(s ?? "").slice(0, n);
  const id = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14) + "-" + Math.random().toString(36).slice(2, 6);
  const order = {
    id, createdAt: new Date().toISOString(), status: "pendiente",
    customer: { nombre: clean(o.customer?.nombre, 80), direccion: clean(o.customer?.direccion, 160), notas: clean(o.customer?.notas), telefono: clean(o.customer?.telefono, 40) },
    pago: clean(o.pago, 40), abonaCon: clean(o.abonaCon, 20),
    lines: o.lines.slice(0, 60).map(l => ({ type: l.type === "promo" ? "promo" : "product", id: clean(l.id, 60), name: clean(l.name, 120), qty: Math.max(1, Math.min(99, parseInt(l.qty) || 1)), hielo: !!l.hielo, rb: !!l.rb, flavor: clean(l.flavor, 60), choices: Object.fromEntries(Object.entries(l.choices && typeof l.choices === "object" ? l.choices : {}).slice(0, 10).map(([k, v]) => [String(parseInt(k) || 0), clean(v, 60)])), unit: Number(l.unit) || 0 })),
    discounts: (Array.isArray(o.discounts) ? o.discounts : []).slice(0, 10).map(x => ({ name: clean(x.name, 120), units: parseInt(x.units) || 0, amount: Number(x.amount) || 0 })),
    envio: Number(o.envio) || 0, total: Number(o.total) || 0, stockApplied: false
  };
  await store().setJSON("orders/" + id, order);
  return json({ ok: true, id });
};
export const config = { path: "/api/order" };
