# Development Notes

## Tech Decisions

### Authentication
Using NextAuth with JWT sessions and bcrypt password hashing. Sessions refresh on each request to get latest subscription status from DB.

### Database
SQLite for simplicity. Using Prisma ORM.

### Payments
Stripe Checkout with webhooks to update subscription status. Webhook signatures are verified to prevent tampering.

### Videos
Just storing YouTube URLs - no file uploads. URLs are normalized to prevent duplicates.

### Route Protection
Middleware handles auth checks. Admin routes check for admin role. Video operations check for active subscription.

## Implementation Notes

- Passwords are hashed with bcrypt (10 rounds)
- Stripe webhooks verify signatures before processing
- Session includes user role and subscription status
- YouTube URLs support multiple formats (youtube.com, youtu.be, etc.)

## Known Issues

- No video deletion yet
- No password reset flow
- Single subscription tier only
- No email verification

## Common Problems

**Webhooks not working?**
Make sure ngrok is running and the webhook secret from Stripe Dashboard matches your `.env.local`

**Videos not showing?**
Check if subscription is active and URL is valid YouTube format

**Can't sign in?**
Make sure you ran `npm run db:seed` to create the admin user

