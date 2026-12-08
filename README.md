# ESL World — MVP starter

A pixel-inspired ESL homework and world-building platform starter.

## Run locally
1. Install Node.js 20 or newer.
2. Extract this project.
3. In the project folder run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

The app works in **local demo mode** without Supabase. Demo progress is saved in the current browser using localStorage. It is not shared across devices or students.

## What is included
- Student world selection: Garden, Dream House, Farm, Business Town.
- Token wallet starting at 500.
- Demo assignment board and token rewards.
- Fifth-completion bonus.
- Marketplace and inventory.
- Teacher demo panel, assignment creation, token adjustments and warning simulation.
- Responsive layout for desktop and mobile.
- Supabase client scaffold and starter SQL schema.

## Connect Supabase
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Restart the dev server.

The included schema is a starting point, not a production-ready authorization system. Before real student use, implement:
- secure account provisioning and teacher/student role assignment;
- class membership and assignment visibility RLS policies;
- server-side grading and token-award functions;
- idempotent reward processing (so refreshing cannot award tokens twice);
- deadline/late-submission rules and absence/teacher-exemption handling;
- audit logs and guardian/parent privacy considerations where appropriate.

Never put the Supabase service-role key in frontend code. Never trust a browser-only role or token balance for real rewards.

## Suggested next build milestone
Implement teacher-created quizzes with question types (MCQ, gap fill, matching, true/false, writing upload), student submissions, automatic grading, and secure server-side token transactions.
