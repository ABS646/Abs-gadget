# ABS GADGET

Premium phone and gadget storefront for Nigeria.

## Deploy
Set these Vercel Production environment variables:
- `ADMIN_EMAIL`: authorised store-owner email
- `ADMIN_PASSWORD`: strong private owner password
- `SUPABASE_SECRET_KEY`: Supabase secret API key (server-side only)

The Supabase project URL and publishable key are used by the public read-only product API. Never put the Supabase secret key in browser code, GitHub, or a public environment variable.

## Database setup
Run the SQL in `supabase/schema.sql` in the Supabase SQL Editor. The script is safe to run more than once. Public visitors can read the product catalogue only. Inventory changes and enquiry inserts go through server endpoints using the server-side secret key.

## Routes
- `/` — customer storefront
- `/admin` — owner login and inventory dashboard
- `/api/admin-auth` — signed HttpOnly-cookie authentication
- `/api/products` — public read-only product catalogue
- `/api/admin-products` — owner-authenticated inventory CRUD
- `/api/enquiries` — server-side enquiry recording

## Notes
Existing browser cart data remains local to each visitor's device. Product inventory and saved enquiries are centralised in Supabase. A WhatsApp enquiry is a lead, not proof of payment or a confirmed sale.
