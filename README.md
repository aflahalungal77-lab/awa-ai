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


## Supabase schema
The `praymart` project in the `AWA AI` organization contains the AWA AI schema:
- Profiles and owner business settings
- Product categories and products
- Knowledge documents and vector chunks (1536 dimensions)
- Chat sessions and messages
- RLS policies and two Storage buckets: `product-images` and private `knowledge-documents`

## Owner access
Create the owner account in Supabase Auth, then set the user's **app_metadata** role to `owner` using a trusted server-side admin workflow. Do not put the Supabase secret key in browser code. The owner pages check this server-managed claim.

## API routes
- `GET /api/catalog` — active categories and products
- `POST /api/chat` — OpenRouter-powered catalogue-aware assistant
- `GET /api/health` — service health

The customer storefront is at `/storefront`; owner login is at `/owner/login`.
