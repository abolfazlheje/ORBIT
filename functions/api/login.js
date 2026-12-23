import { json, fail, readJson, passwordHash, createSession, cookie, publicUser } from "../_lib/auth.js";
export async function onRequestPost({ request, env }) {
  if (!env.DB) return fail("پایگاه داده هنوز به پروژه متصل نشده است.", 503);
  const body = await readJson(request);
  if (!body) return fail("درخواست نامعتبر است.");
  const identity = String(body.identity || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!identity || password.length > 128) return fail("نام کاربری یا رمز عبور را بررسی کنید.");
  const user = await env.DB.prepare("SELECT id, username, display_name, email, password_hash, password_salt FROM users WHERE email = ? OR username = ?").bind(identity, identity).first();
  if (!user) return fail("اطلاعات ورود صحیح نیست.", 401);
  const check = await passwordHash(password, user.password_salt);
  if (check.hash !== user.password_hash) return fail("اطلاعات ورود صحیح نیست.", 401);
  const token = await createSession(user.id, env);
  return json({ ok: true, user: publicUser(user) }, 200, { "set-cookie": cookie(token, 60 * 60 * 24 * 14) });
}
