# Grover Brothers Mobile Commerce

Responsive MERN storefront and admin system for selling brand-new, pre-owned, and refurbished mobile phones.

## Included

- Responsive customer storefront for desktop and mobile
- New, pre-owned, and refurbished phone catalog
- Phone-specific condition grades, storage, RAM, battery health, warranty, IMEI status, network, and included accessories
- Search and filters for brand, condition, storage, color, category, price, and stock
- Cart, wishlist, checkout, payment, order history, receipts, returns, and customer profiles
- Admin catalog, inventory, orders, customers, coupons, banners, reports, settings, and phone product assistant
- MongoDB-backed Express API with an in-memory development catalog when MongoDB is unavailable

## Local development

1. Copy `.env.example` to `.env` and configure the required values.
2. Run `npm install`.
3. Start the API with `npm run server`.
4. In another terminal, start the frontend with `npm start`.

The storefront uses `http://localhost:3000` and the API uses `http://localhost:5000` by default.

Local development serves the built-in Grover Brothers phone catalog without altering an existing MongoDB database. Set `USE_DATABASE_CATALOG=true` when you want local requests to use your configured database catalog instead.

Development OTP: `123456` when the mock provider is enabled.

Admin credentials are configured through the backend environment and user database.
