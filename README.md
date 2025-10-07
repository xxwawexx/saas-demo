# SaaS Demo

A simple demo app with user authentication, Stripe subscriptions, and a YouTube video library.

## Tech Stack

- Next.js 15 + TypeScript
- Tailwind CSS
- Prisma + SQLite
- NextAuth for authentication
- Stripe for payments (test mode)

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd saas-demo
npm install
```

### 2. Setup Stripe

1. Create account at [stripe.com](https://stripe.com) (use test mode)
2. Get your API keys from **Developers** → **API keys**
3. Create a product and copy the **Price ID**
4. Setup webhook with ngrok:
   ```bash
   ngrok http 3000
   ```
5. Add webhook endpoint in Stripe Dashboard with your ngrok URL
6. Copy the webhook signing secret

### 3. Setup Environment

Copy `env.example` to `.env.local` and fill in your values:

```bash
cp env.example .env.local
```

Generate a secret for NEXTAUTH_SECRET: `openssl rand -base64 32`

### 4. Run the App

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000

## Demo Login

- Email: `admin@example.com`
- Password: `admin123`

Test card: `4242 4242 4242 4242` (any future date, any CVC)

## What's Included

- User signup/signin with NextAuth
- Stripe subscription checkout
- YouTube video library (for subscribers)
- Admin dashboard to view users
- Route protection with middleware

That's it. Just a basic demo to test these features together.
