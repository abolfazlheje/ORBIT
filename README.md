# ORBIT

A Persian RTL social-network web app deployed with Cloudflare Pages.

## Cloudflare Pages + D1 setup

1. In Cloudflare, open **Workers & Pages → D1 SQL Database** and create a database named `orbit-db`.
2. Open the database's **Console** and run the complete SQL from `migrations/0001_auth.sql`.
3. Open **Workers & Pages → your ORBIT Pages project → Settings → Functions → D1 database bindings**.
4. Add a binding with variable name **DB** and select the `orbit-db` database. Add it for both Production and Preview if both environments will be tested.
5. Save the setting and trigger a new deployment of the `main` branch.

The Pages Functions in `functions/api/` provide:
- `POST /api/register`
- `POST /api/login`
- `GET /api/me`
- `POST /api/logout`

Passwords are stored as PBKDF2-SHA-256 hashes with per-user random salts. Session tokens are random, stored only as SHA-256 hashes in D1, and sent in Secure, HttpOnly, SameSite=Lax cookies. Login attempts are throttled per hashed client IP.

## Current limitations

This is the account foundation, not a complete production social network. Email verification, password reset, moderation/reporting, image/video uploads, posts/comments persistence, privacy controls, and a published privacy policy/community rules still need to be implemented before public launch. Use test credentials until those safeguards are ready.
