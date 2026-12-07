import { getStore } from "@netlify/blobs";
import seed from "./seed.mjs";

export const store = () => getStore({ name: "santo-remedio", consistency: "strong" });

export async function loadData() {
  const d = await store().get("data", { type: "json" });
  return d || structuredClone(seed);
}

export async function saveData(d) {
  d.updatedAt = new Date().toISOString();
  await store().setJSON("data", d);
  return d;
}

export function isAdmin(req) {
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return false;
  return req.headers.get("x-admin-password") === pass;
}

export const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export const unauthorized = () => json({ error: "Contraseña incorrecta" }, 401);

// Combo con Red Bull: cambia los energizantes (Speed) por Red Bull
export function promoItems(c, d, rb) {
  if (!rb) return c.items;
  const rbId = d.settings.redbullProductId || "redbull";
  const by = Object.fromEntries(d.products.map(p => [p.id, p]));
  const isEnergy = i => i.productId !== rbId && String(by[i.productId]?.category || "").toLowerCase().startsWith("energiz");
  return c.items.map(i => isEnergy(i) ? { productId: rbId, qty: Number(c.rbQty) || i.qty } : i);
}

// Datos públicos: sin costos ni stock exacto
export function publicView(d) {
  const prodById = Object.fromEntries(d.products.map(p => [p.id, p]));
  const available = (p, qty = 1) => p && p.active !== false && (p.stock === null || p.stock === undefined || p.stock === "" || Number(p.stock) >= qty);
  return {
    settings: d.settings,
    products: d.products.filter(p => p.active !== false).map(p => ({
      id: p.id, name: p.name, category: p.category, img: p.img, price: p.price, available: available(p)
    })),
    promos: d.promos.filter(c => c.active !== false).map(c => ({
      id: c.id, name: c.name, category: c.category, description: c.description || "", items: c.items,
      price: c.price, priceHielo: c.priceHielo, rbExtra: Number(c.rbExtra) || 0, rbQty: Number(c.rbQty) || 0,
      available: c.items.every(i => available(prodById[i.productId], i.qty)),
      rbAvailable: Number(c.rbExtra) > 0 && promoItems(c, d, true).every(i => available(prodById[i.productId], i.qty))
    })),
    updatedAt: d.updatedAt || null
  };
}
