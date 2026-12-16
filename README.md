# ABS GADGET

Premium phone and gadget storefront for Nigeria.

## Deploy
Connect this repository to Vercel and set these Production environment variables:
- ADMIN_EMAIL: the store owner's authorised email
- ADMIN_PASSWORD: a strong private password (never commit it to GitHub)

The storefront uses browser local storage for demo inventory and enquiry history. It is not a shared multi-device database yet.

## Routes
- / — customer storefront
- /admin — owner login and inventory dashboard
- /api/admin-auth — signed HttpOnly-cookie admin authentication
