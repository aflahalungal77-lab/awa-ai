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
- Public database access is protected with Row Level Security policies.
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
- `POST /api/chat` — rate-limited catalogue-aware assistant with retrieval-augmented generation
- `POST /api/owner/documents/process` — owner-only PDF/TXT/Markdown parsing, chunking and embedding ingestion
- `GET /api/health` — service health

## Owner dashboard
- `/owner/login` — owner sign-in
- `/owner` — overview
- `/owner/products` — product CRUD, stock and image upload
- `/owner/categories` — category management
- `/owner/knowledge` — upload, processing and deletion of knowledge documents
- `/owner/settings` — business settings and WhatsApp checkout number

## Embedding setup
Set `OPENROUTER_EMBEDDING_MODEL` to an OpenRouter model that returns exactly 1,536 dimensions. The database uses `extensions.vector(1536)`. The default suggested model is `openai/text-embedding-3-small`.

The customer storefront is at `/storefront`.
