# Hilop — premium watch commerce ecosystem

Production-oriented monorepo for **Hilop**: React Native mobile (CLI), Node.js API, and Next.js admin. Brand UI uses **#76B82A / #82BC00** green on deep **#050506** black with white typography (see `shared-assets/hilop-logo.png`).

## Repository layout

| Path | Stack | Purpose |
|------|--------|---------|
| `hilop-mobile/` | React Native 0.76, TS, NativeWind 4, RTK-ready (Zustand), TanStack Query, RHF+Zod, MMKV, Reanimated, Gesture Handler | Shopper app |
| `hilop-backend/` | Express, MongoDB/Mongoose, JWT+refresh, Redis, Socket.io, Winston, Helmet, rate limits, Zod | REST + realtime |
| `hilop-admin/` | Next.js 15 App Router, Tailwind, shadcn-style UI, Zustand, TanStack Query + Table-ready, Recharts | Operations console |
| `shared-assets/` | Brand logo | Copy into apps as needed |

## Prerequisites

- Node 20+
- MongoDB & Redis (or `docker compose` in `hilop-backend/`)
- For mobile: Xcode / Android Studio after native projects exist (see below)

## Backend

```bash
cd hilop-backend
cp .env.example .env   # fill secrets (min 32-char JWT secrets)
docker compose up -d    # optional: Mongo + Redis
npm install
npm run dev
```

- **Health:** `GET http://localhost:4000/health`
- **API base:** `http://localhost:4000/api/v1`

Create an admin user:

```bash
npm run seed:admin
# default admin@hilop.com / ChangeMe123!Secure — override with SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
```

## Admin (Vercel-ready)

```bash
cd hilop-admin
# create .env.local
echo NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1 >> .env.local
npm run dev
```

Open `http://localhost:3000` — sign in with the seeded **super_admin** account. The API must allow your origin in `CORS_ORIGINS`.

Build: `npm run build` · Production: `npm start`

## Mobile (React Native CLI)

The `hilop-mobile` package contains **TypeScript source, theme, NativeWind, navigation, and example screens**. **Android / iOS folders are not checked in** (React Native CLI init failed in this environment). Generate native shells locally:

```bash
cd hilop
npx @react-native-community/cli@15 init HilopNative --version 0.76.5 --skip-install
# Copy your `hilop-mobile/src` (and configs you need) into the new project, or merge `package.json` dependencies.
# From the generated project: npm install && cd ios && pod install
```

Alternatively keep `hilop-mobile` as the canonical source and run `npx react-native init` once, then replace its `App.tsx` / `src` with this repo’s `hilop-mobile` sources.

**API URL:** Emulator default in `src/core/api/client.ts` uses `10.0.2.2:4000` on Android. For physical devices, use your LAN IP or a tunnel; set `API_URL` in a env scheme for release.

```bash
cd hilop-mobile
npm install
npm start
npm run android   # or npm run ios — requires native projects
```

## Security notes

- Rotate all secrets for production; never commit `.env`.
- Enable Stripe/Razorpay webhooks with signature verification (extend `hilop-backend` webhook routes).
- Social login (`/auth/social`) is stubbed — wire Google/Apple token verification before production.
- Run `npm audit` and upgrade Next.js when your version has known CVEs (track Next security advisories).

## Operations

- **PM2:** use `ecosystem.config.cjs` in `hilop-backend` after `npm run build`.
- **Nginx:** see `hilop-backend/deploy/nginx.example.conf`.
- **Docker:** `hilop-backend/Dockerfile` builds the API image.

---

Hilop is a scaffold you can extend with full catalog CRUD, webhooks, push (FCM), and Razorpay — patterns and layers are in place for scale-out.
