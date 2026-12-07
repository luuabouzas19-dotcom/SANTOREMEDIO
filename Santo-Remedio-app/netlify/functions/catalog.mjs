import { loadData, publicView, json } from "../lib/store.mjs";
export default async () => json(publicView(await loadData()));
export const config = { path: "/api/catalog" };
