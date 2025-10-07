# Setup Guide

## 1. Install

```bash
npm install
```

## 2. Environment Variables

Copy `env.example` to `.env.local` and fill in the values:

```bash
cp env.example .env.local
```

Generate a secret for `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```

## 3. Stripe Setup

1. Create account at [stripe.com](https://stripe.com) (test mode)
2. Get API keys from **Developers** → **API keys**
3. Create a product and copy the Price ID
4. Setup webhook with ngrok:

```bash
# Start ngrok tunnel
ngrok http 3000
```

5. Copy the ngrok URL (e.g., `https://abc123.ngrok.io`)
6. In Stripe Dashboard → **Developers** → **Webhooks**:
   - Click "Add endpoint"
   - URL: `https://your-ngrok-url.ngrok.io/api/webhooks/stripe`
   - Events: Select `checkout.session.completed` and all `customer.subscription.*` events
   - Copy the webhook signing secret

## 4. Database

```bash
npm run db:migrate
npm run db:seed
```

## 5. Run It

```bash
npm run dev
```

Open http://localhost:3000

## Testing

Login: `admin@example.com` / `admin123`

Test card: `4242 4242 4242 4242`

## Common Issues

**Webhooks not working?**
Make sure ngrok is running and the webhook secret from Stripe Dashboard matches `.env.local`

**Database errors?**
Delete `prisma/dev.db` and run migrations again

**Videos not showing?**
Check if subscription is active and URL is valid YouTube format

