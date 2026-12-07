import { store } from "../lib/store.mjs";
export default async (req, context) => {
  const r = await store().getWithMetadata("img/" + context.params.key, { type: "arrayBuffer" });
  if (!r) return new Response("No encontrada", { status: 404 });
  return new Response(r.data, { headers: { "content-type": r.metadata?.type || "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
};
export const config = { path: "/api/img/:key" };
