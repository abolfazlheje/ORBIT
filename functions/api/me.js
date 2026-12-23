import { json, fail, currentUser, publicUser } from "../_lib/auth.js";
export async function onRequestGet({ request, env }) {
  if (!env.DB) return fail("پایگاه داده هنوز به پروژه متصل نشده است.", 503);
  const user = await currentUser(request, env);
  if (!user) return json({ ok: true, user: null });
  return json({ ok: true, user: publicUser(user) });
}
