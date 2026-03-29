# B2B Connect — Social Marketplace

A full-featured B2B social marketplace where businesses connect, promote products, and sell — with live selling, real-time messaging, and a built-in commission system.

## Features

- **Social Feed** — Post updates, product showcases, promotions; like, comment, share
- **B2B Marketplace** — List/discover products with bulk pricing, filters, categories
- **Live Selling** — Real-time live sessions for product demos and flash sales
- **Direct Messaging** — Real-time chat between businesses via Socket.io
- **Business Profiles** — Verified badges, product listings, posts, reviews
- **Commission System** — Platform earns 5% (3% for Pro) on every transaction
- **Admin Dashboard** — Business verification, order management, revenue tracking
- **Notifications** — Real-time push notifications for orders, messages, likes

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Auth | NextAuth.js (Credentials + Google OAuth) |
| Database | PostgreSQL + Prisma ORM |
| Real-time | Socket.io |
| Payments | Stripe (commission collection) |
| UI | Radix UI + custom components |

## Getting Started

### 1. Clone & install

```bash
git clone <repo>
cd b2b-social-marketplace
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Fill in your DATABASE_URL, NEXTAUTH_SECRET, and optional keys
```

### 3. Set up database

```bash
# Push schema to database
npm run db:push

# Generate Prisma client
npm run db:generate

# Seed demo data
npm run db:seed
```

### 4. Run development servers

```bash
# Terminal 1: Next.js app
npm run dev

# Terminal 2: Socket.io server (for real-time features)
npm run socket
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Accounts

After seeding, you can log in with:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@b2bconnect.com | admin123 |
| Business Owner | techsupply@demo.com | demo123 |
| Business Owner | wholesale@demo.com | demo123 |

## Project Structure

```
app/
  (auth)/login        — Login page
  (auth)/register     — Registration (2-step)
  (dashboard)/
    feed              — Social feed
    marketplace       — Product marketplace
    live              — Live sessions
    messages          — Real-time messaging
    business/[slug]   — Business profiles
    dashboard         — Business analytics
    products          — Product management
    orders            — Order management
    admin             — Admin panel
  api/               — REST API routes

components/
  layout/            — Sidebar, TopBar
  feed/              — Post cards, create post
  marketplace/       — Product cards, filters
  messages/          — Chat interface
  live/              — Live streaming UI
  ui/                — Reusable UI components

lib/
  auth.ts            — NextAuth config
  db.ts              — Prisma client
  socket.ts          — Socket.io client
  utils.ts           — Helper functions

server/
  socket.ts          — Socket.io server

prisma/
  schema.prisma      — Database schema
  seed.ts            — Demo data seeder
```

## Commission System

The platform earns a commission on every successful order:
- **Free tier**: 5% commission
- **Pro tier ($49/mo)**: 3% commission

Commission is calculated on the order subtotal and tracked in the `Commission` table.

## Real-time Features (Socket.io)

Events supported:
- `send_message` / `receive_message` — Direct messaging
- `join_live` / `leave_live` — Live session viewer tracking
- `live_chat_message` — Live session chat
- `live_viewer_count` — Real-time viewer updates
- `live_ended` — Broadcast end notification
- `notification` — Push notifications
- `user_online` / `user_offline` — Presence

## Deployment

1. Deploy Next.js to Vercel / Railway / Render
2. Deploy Socket.io server separately (Railway / Fly.io / EC2)
3. Set `NEXT_PUBLIC_SOCKET_URL` to your Socket.io server URL
4. Use a managed PostgreSQL (Supabase, Neon, PlanetScale)
