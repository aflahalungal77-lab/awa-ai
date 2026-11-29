# AWA AI

AI-powered business and shopping assistant.

## Stack

- Next.js App Router + TypeScript
- Vercel Serverless Route Handlers
- Supabase (Postgres, Auth and Storage)
- OpenRouter (server-side AI requests)

## Local development

1. Use Node.js 20.9 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the required values.
4. Run `npm run dev`.

## Health check

Visit `/api/health` to check that the serverless API is running.

## Security notes

- Never commit `.env.local` or production secrets.
- Supabase secret keys and OpenRouter API keys must only be used in server-side code.
- Public database access will be protected with Row Level Security policies.
- Production database changes will be tracked as SQL migrations.

## Deployment

Connect this repository to Vercel. Add environment variables in Vercel before testing database- or AI-backed features.
