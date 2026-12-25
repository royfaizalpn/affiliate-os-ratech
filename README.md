# Affiliate OS by RATECH (v4.0)

Modern, high-energy web application for **Affiliate OS by RATECH** (**PT Rakasa Teknologi Indonesia / RTI**).

> **DEMO DATA NOTICE:** All initial records, transactions, payout batches, webhook events, and AI Assistant responses run 100% locally in the browser (`IndexedDB + localStorage`) with `schemaVersion: 4`. They are **not** verified live marketplace settlements or production backend services.

## Included Modules & Routes
- `/portal` — Dual Portal ("Saya Affiliator" & "Saya Brand", live ticker, floating Car League / Payout / Passport cards)
- `/` — Executive Dashboard (8 balanced KPI cards, dual-area Revenue vs Commission chart, Campaign & Product leaders, Recent Transactions, role scope switcher)
- `/hub` — Affiliate Hub (Video Studio storyboard & canvas preview for TikTok/Instagram/Threads, Marketplace Link Picker, share queue, monthly goal tracker, task reminders, Car League leaderboard)
- `/passport` — Affiliate Passport (verified creator profiles, avatar upload, guild badges, completed tracks, endorsements, 1-click PNG Achievement Card export)
- `/brands` — Brands & Promos (Brand directory & Promo Broadcast Center)
- `/products` — Products Catalog
- `/campaigns` — Campaigns
- `/links` — Affiliate Links (first-party click tracking + Fraud Guard)
- `/analytics` — Analytics
- `/commissions` — Commissions Ledger
- `/transactions` — Transactions
- `/payouts` — Payout Batches (with printable invoice)
- `/webhooks` — Webhook Sandbox (idempotency deduplication & refund clawback)
- `/affiliates` — Affiliates Directory
- `/content` — Content Studio
- `/notifications` — Notifications Center
- `/settings` — Settings, IndexedDB + localStorage status, JSON v4 export/import (with legacy `merchant` → `brand` migration), CSV export/import, Reset Demo Data
- `/admin` — Admin Console (with Local-Only Simulation Disclaimer, Fraud Guard thresholds, diagnostics, local audit log)
- **AI Assistant Drawer** — Accessible from the topbar (`AI Demo`), explicitly labeled **Demo / Offline Mode**

## Local Preview & Build
```bash
npm install
npm run dev      # http://localhost:5173/portal
npm run build    # outputs production bundle to dist/
```
