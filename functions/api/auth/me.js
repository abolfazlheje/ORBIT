import { json, currentUser } from "../../_lib/auth.js";
export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: "پایگاه‌داده هنوز متصل نشده است." }, 503);
  const user = await currentUser(request, env.DB);
  return user ? json({ user }) : json({ user: null }, 401);
}
