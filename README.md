# ORBIT — Different People. One Universe.

A responsive social-network starter built with Next.js, React and Tailwind CSS.

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open http://localhost:3000.

## Current prototype features
- Responsive social feed layout
- Create a local demo post
- Like/unlike posts
- Search posts and people text
- Follow/unfollow suggested profiles
- Mobile navigation drawer

## Important
This is a front-end prototype. Posts and follows are stored only in browser memory and reset on refresh. Authentication, persistent database storage, image uploads, real notifications, moderation, and production security are not connected yet.

## Next production steps
1. Create a Supabase project and configure Auth.
2. Add tables for profiles, posts, likes, comments, follows and reports.
3. Enable Row Level Security policies for every user-owned table.
4. Replace local state with server-backed queries and mutations.
5. Add image storage, reporting/blocking, rate limits and moderation workflows.
6. Deploy through Vercel after configuring environment variables server-side.
