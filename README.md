# AWA AI

AI-powered shopping assistant for one store: Praymart.

## Architecture

AWA AI is intentionally a **single-store application**, not a multi-tenant SaaS.

- One store uses the application.
- One owner account manages the store.
- One global product catalogue and category list.
- One singleton `business_settings` row (database constraint: `id = 1`).
- One shared knowledge base for this store's AI assistant.
- Customer chats use the same store catalogue and business information.

There is deliberately no `business_id`, tenant table, store switcher, tenant routing, or per-tenant data partitioning. Do not add multi-tenant complexity unless the product requirements change.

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
- Public database access is protected with Row Level Security policies.
- Owner authorization uses the server-managed Supabase `app_metadata.role = owner` claim.
- Chat sessions and messages are server-only; customer chat requests are rate-limited.
- Knowledge documents are stored in a private bucket; product images are served from a public bucket.
- Production database changes must be tracked as SQL migrations.

## Deployment

Connect this repository to Vercel. Add environment variables in Vercel before testing database- or AI-backed features.

## Supabase project

The `praymart` project in the `AWA AI` organization contains the single-store AWA AI schema:

- Owner profile and singleton business settings
- Product categories and products
- Knowledge documents and vector chunks (1536 dimensions)
- Chat sessions and messages
- RLS policies and two Storage buckets: `product-images` and private `knowledge-documents`

Existing seed state at the time of this update: one `business_settings` row, four categories, and no products or knowledge documents. The seed categories have not been deleted.

## Owner access

Create the owner account in Supabase Auth, then set the user's **app_metadata** role to `owner` using a trusted server-side admin workflow. Do not put the Supabase secret key in browser code. Owner pages and owner write policies check this server-managed claim.

## API routes

- `GET /api/catalog` — active categories and products for the one store
- `POST /api/chat` — rate-limited catalogue-aware assistant with retrieval-augmented generation
- `POST /api/owner/documents/process` — owner-only PDF/TXT/Markdown parsing, chunking and embedding ingestion
- `GET /api/health` — service health

## Owner dashboard

- `/owner/login` — owner sign-in
- `/owner` — store overview
- `/owner/products` — product management, stock and image upload
- `/owner/categories` — category management
- `/owner/knowledge` — upload, processing and deletion of the store's knowledge documents
- `/owner/settings` — store details and WhatsApp checkout number

## Embedding setup

Set `OPENROUTER_EMBEDDING_MODEL` to an OpenRouter model that returns exactly 1,536 dimensions. The database uses `extensions.vector(1536)`. The suggested model is `openai/text-embedding-3-small`.

The customer storefront is at `/storefront`.
