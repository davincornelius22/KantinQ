# KantinQ — Software Architecture Documentation
> **P12 — Code & Folder Architecture** | Rekayasa Perangkat Lunak (RPL)

---

## 1. Architectural Pattern

**Monorepo Workspace + Layered Frontend Architecture (Separation of Concerns)**

KantinQ is structured as an **npm Workspaces Monorepo** containing three packages that share code through a common `packages/shared` library. The frontend (`apps/web`) follows a strict **Layered Architecture** with clean separation of concerns: presentation, domain logic, data access, and utilities are each isolated in their own layer, with a unidirectional dependency flow.

---

## 2. Full Annotated Directory Tree

```
kantinq/                                   # NPM Workspaces Monorepo root
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml                      # CI/CD: unit-test → build-and-deploy (GitHub Pages)
│
├── apps/
│   ├── api/                               # Backend application (Node.js + Express + Prisma)
│   │   ├── prisma/
│   │   │   ├── schema.prisma              # Database schema (SQLite/PostgreSQL)
│   │   │   └── seed.ts                    # Initial seed data
│   │   └── src/
│   │       ├── controllers/               # HTTP request handlers (thin layer, delegates to services)
│   │       │   ├── CanteenController.ts
│   │       │   ├── DashboardController.ts
│   │       │   ├── MenuController.ts
│   │       │   ├── OrderController.ts
│   │       │   └── QueueController.ts
│   │       ├── lib/
│   │       │   ├── memoryStore.ts         # In-memory fallback store (offline mode)
│   │       │   └── prisma.ts              # Prisma ORM client singleton
│   │       ├── routes/
│   │       │   ├── canteenRoutes.ts       # Route definitions for /canteens
│   │       │   ├── menuRoutes.ts          # Route definitions for /menu
│   │       │   ├── orderRoutes.ts         # Route definitions for /orders
│   │       │   └── index.ts              # Route aggregator
│   │       ├── services/                  # Business logic layer (backend)
│   │       │   ├── CanteenService.ts
│   │       │   ├── DashboardService.ts
│   │       │   ├── MenuService.ts
│   │       │   ├── OrderService.ts
│   │       │   └── QueueService.ts
│   │       └── server.ts                  # Express app entry point
│   │
│   └── web/                               # Frontend SPA (React + Vite + TypeScript + Tailwind)
│       ├── public/
│       │   ├── favicon.ico
│       │   ├── vercel.json                # SPA fallback routing for Vercel
│       │   └── _redirects                 # SPA fallback routing for Netlify/GitHub Pages
│       ├── src/
│       │   │
│       │   ├── pages/                     # ── LAYER 1: Route-Level Screens (Views) ──
│       │   │   ├── CanteenQrPage.tsx      # QR code display & canteen settings page
│       │   │   ├── CustomerOrderingPage.tsx  # Customer menu browsing + cart + order placement
│       │   │   ├── MenuManagementPage.tsx    # Seller: add/edit/toggle menu items
│       │   │   ├── MyOrdersPage.tsx          # Customer: personal order history
│       │   │   ├── OrderConfirmationPage.tsx # Post-order success, queue number display
│       │   │   ├── QueueMonitorPage.tsx      # Live queue status monitor (polling)
│       │   │   └── SellerDashboardPage.tsx   # Seller: order management & revenue dashboard
│       │   │
│       │   ├── components/                # ── LAYER 2: Reusable UI Widgets ──
│       │   │   ├── Badge.tsx              # StatusBadge & QueueConditionBadge components
│       │   │   ├── ErrorBoundary.tsx      # React error boundary with secure fallback UI
│       │   │   ├── MenuList.tsx           # Menu grid with add-to-cart / quantity controls
│       │   │   └── Navbar.tsx             # Top navigation bar with tab switching
│       │   │
│       │   ├── hooks/                     # ── LAYER 3: Stateful Domain Logic ──
│       │   │   ├── useCart.ts             # Cart CRUD, qty cap (max 20), total calculations
│       │   │   ├── useLocalStorage.ts     # Generic localStorage persistence hook
│       │   │   └── useOrderHistory.ts     # Order history CRUD, max 50 saved orders
│       │   │
│       │   ├── services/                  # ── LAYER 4: Data Access / API Client ──
│       │   │   └── api.ts                 # ApiClient: REST calls + localStorage offline fallback
│       │   │
│       │   ├── utils/                     # ── LAYER 5: Pure Helper Functions ──
│       │   │   ├── logger.ts              # Secure logger with PII masking (name, NIM, email)
│       │   │   └── validation.ts          # Validators (name, note, qty, price) + formatters
│       │   │
│       │   ├── test/                      # ── TEST SUITE: 200 Vitest Unit Tests ──
│       │   │   ├── setup.ts               # jsdom + @testing-library/jest-dom setup
│       │   │   ├── validation.test.ts     # 65 tests: validators, sanitizers, formatters
│       │   │   ├── useCart.test.ts        # 35 tests: cart reducers, qty cap, totals, sync
│       │   │   ├── api.test.ts            # 30 tests: offline fallback API, order lifecycle
│       │   │   ├── components.test.tsx    # 30 tests: Badge, MenuList, CustomerOrderingPage
│       │   │   ├── useOrderHistory.test.ts # 21 tests: history CRUD, 50-order cap, persist
│       │   │   ├── logger.test.ts         # 16 tests: PII masking, logger wrapper methods
│       │   │   └── errorBoundary.test.tsx  #  3 tests: crash catch, fallback UI, reset
│       │   │
│       │   ├── App.tsx                    # Root app component: routing, state orchestration
│       │   ├── main.tsx                   # React DOM entry point, ErrorBoundary wrapper
│       │   ├── index.css                  # Global Tailwind CSS directives
│       │   └── vite-env.d.ts              # Vite environment type declarations
│       │
│       ├── index.html                     # Vite HTML entry point
│       ├── package.json                   # Web app dependencies & scripts
│       ├── vite.config.ts                 # Vite + Vitest configuration
│       ├── tsconfig.json                  # TypeScript config (extends root)
│       ├── tailwind.config.js             # Tailwind CSS theme & content paths
│       └── postcss.config.js              # PostCSS config for Tailwind
│
├── packages/
│   └── shared/                            # ── SHARED LIBRARY (consumed by apps/web & apps/api) ──
│       └── src/
│           ├── models/                    # Domain entity interfaces
│           │   ├── Canteen.ts             # Canteen entity
│           │   ├── MenuItem.ts            # MenuItem entity
│           │   ├── Order.ts               # Order entity
│           │   └── OrderItem.ts           # OrderItem entity
│           ├── dto/                       # Data Transfer Objects (request/response shapes)
│           │   ├── CanteenDto.ts
│           │   ├── DashboardResponse.ts
│           │   ├── MenuItemDto.ts
│           │   ├── OrderDto.ts            # CreateOrderDto, UpdateOrderStatusDto
│           │   ├── OrderResponse.ts
│           │   └── QueueResponse.ts
│           ├── enums/
│           │   └── OrderStatus.ts         # WAITING | PROCESSING | READY | COMPLETED | CANCELLED
│           ├── constants/
│           │   └── Queue.ts               # QueueCondition enum: SEPI | SEDANG | RAMAI
│           └── index.ts                   # Public barrel export
│
├── deployment/                            # CI/CD artifacts & deployment configuration
│   ├── nginx.conf                         # Production nginx reverse-proxy config
│   ├── VPS_GUIDE.md                       # VPS deployment runbook
│   ├── build_test_results.txt             # P9 build verification log
│   ├── p10_bugfix_results.txt             # P10 regression fix log
│   ├── p11_200ut_passed.txt               # P11 all-green 200 UT log
│   └── p11_ut_failed.txt                  # P11 simulated failure log
│
├── docs/                                  # Project documentation
│   ├── KantinQ_Project_Specification.md   # Full feature specification
│   ├── HowToRun.md                        # Developer setup guide
│   ├── demo_guide.md                      # Demo walkthrough guide
│   ├── checklist_mvp.md                   # MVP acceptance checklist
│   ├── security_report.md                 # P8 security audit report
│   └── record_demo.py                     # Demo recording helper script
│
├── .github/workflows/ci-cd.yml            # (see above)
├── docker-compose.yml                     # Local full-stack Docker setup
├── package.json                           # Monorepo root: workspaces, shared scripts
├── tsconfig.base.json                     # Shared TypeScript base configuration
├── .env.example                           # Environment variable template
├── .gitignore
├── readme.md                              # Project overview & quick-start
└── ARCHITECTURE.md                        # ← This document
```

---

## 3. Layer Responsibilities & Dependency Flow

```
╔═══════════════════════════════════════════════════════════════════════╗
║                     apps/web — Frontend Layers                        ║
╠═══════════════════════════════════════════════════════════════════════╣
║                                                                       ║
║  ┌─────────────────────────────────────────────────────────────────┐  ║
║  │  LAYER 1 · pages/            Route-level screens / views        │  ║
║  │  CustomerOrderingPage, SellerDashboardPage, QueueMonitorPage…   │  ║
║  │  Responsibility: Compose components & hooks into full screens.  │  ║
║  │  Rule: NO direct API calls or raw DOM. Receives data via props. │  ║
║  └────────────────────────┬────────────────────────────────────────┘  ║
║                           │ uses                                      ║
║  ┌────────────────────────▼────────────────────────────────────────┐  ║
║  │  LAYER 2 · components/       Reusable UI widgets                │  ║
║  │  Badge, MenuList, Navbar, ErrorBoundary                         │  ║
║  │  Responsibility: Pure presentational React components.         │  ║
║  │  Rule: Stateless where possible; driven entirely by props.     │  ║
║  └────────────────────────┬────────────────────────────────────────┘  ║
║                           │ uses                                      ║
║  ┌────────────────────────▼────────────────────────────────────────┐  ║
║  │  LAYER 3 · hooks/            Stateful domain logic              │  ║
║  │  useCart, useOrderHistory, useLocalStorage                      │  ║
║  │  Responsibility: Manage derived state, business rules,          │  ║
║  │  quantity caps, localStorage persistence.                       │  ║
║  │  Rule: Framework-agnostic logic; no JSX or rendering concerns. │  ║
║  └────────────────────────┬────────────────────────────────────────┘  ║
║                           │ calls                                     ║
║  ┌────────────────────────▼────────────────────────────────────────┐  ║
║  │  LAYER 4 · services/         Data access / API client           │  ║
║  │  ApiClient (api.ts)                                             │  ║
║  │  Responsibility: HTTP REST calls to apps/api; falls back to     │  ║
║  │  localStorage offline store transparently.                      │  ║
║  │  Rule: Returns typed promises. No UI side-effects.             │  ║
║  └────────────────────────┬────────────────────────────────────────┘  ║
║                           │ uses                                      ║
║  ┌────────────────────────▼────────────────────────────────────────┐  ║
║  │  LAYER 5 · utils/            Pure helper functions              │  ║
║  │  validation.ts (validators + formatters + sanitizers)           │  ║
║  │  logger.ts (secure PII-masked structured logger)               │  ║
║  │  Responsibility: Side-effect-free, deterministic functions.    │  ║
║  │  Rule: Zero imports from layers above; no React, no fetch.     │  ║
║  └─────────────────────────────────────────────────────────────────┘  ║
║                                                                       ║
║  ─────────────────── Cross-cutting: ───────────────────────────────  ║
║  packages/shared   Domain types & DTOs shared by web + api           ║
║  test/             Unit tests covering all layers (200 tests)         ║
╚═══════════════════════════════════════════════════════════════════════╝

Dependency Rule (Strict Acyclic):
  pages → components, hooks
  pages → utils (formatRupiah, etc.)
  hooks → services (ApiClient)
  hooks → utils (validation constants)
  services → packages/shared (types, DTOs)
  utils → (nothing — pure functions only)
  components → packages/shared (types)
  All layers → packages/shared (models, enums, DTOs)
```

---

## 4. Architectural Rationale (Alasan Pemilihan Arsitektur)

### 4.1 Separation of Concerns & Decoupling (Pemisahan Tanggung Jawab)

Setiap lapisan (`pages`, `components`, `hooks`, `services`, `utils`) memiliki **satu tanggung jawab yang jelas** dan tidak boleh melintasi batas lapisannya. `CustomerOrderingPage` tidak pernah memanggil `fetch()` secara langsung — ia mendelegasikan ke `useCart` (domain state) yang memanggil `ApiClient` (data access). Hal ini memastikan:

- **UI dapat diubah** tanpa menyentuh logika bisnis.
- **API dapat diganti** (REST → GraphQL, dsb.) tanpa mengubah komponen React.
- **Logika validasi** (`validation.ts`) dapat digunakan bersama oleh frontend dan dikompilasi ke backend tanpa modifikasi.

### 4.2 High Testability — 200 Deterministic Unit Tests

Pemisahan yang ketat membuat setiap lapisan dapat **diuji secara isolasi**:

| Layer | Strategi Pengujian | Jumlah Tes |
|---|---|---|
| `utils/validation.ts` | Pure function input/output dengan `it.each` tables | 65 tes |
| `hooks/useCart.ts` | `renderHook` + `act()`, tanpa mock API | 35 tes |
| `services/api.ts` | Offline localStorage fallback, tanpa server nyata | 30 tes |
| `components/` + `pages/` | `@testing-library/react` render + event simulation | 30 tes |
| `hooks/useOrderHistory.ts` | Persistence + boundary conditions | 21 tes |
| `utils/logger.ts` | PII masking, `vi.spyOn` pada console methods | 16 tes |
| `components/ErrorBoundary.tsx` | Render crash injection + fallback UI assertion | 3 tes |
| **Total** | | **200 tes** |

Semua tes berjalan **tanpa server backend**, berjalan dalam **< 40 detik**, dan bersifat **deterministik** (tidak ada dependensi waktu atau jaringan).

### 4.3 Scalability & Parallel Team Collaboration (Monorepo)

Struktur **npm Workspaces Monorepo** memungkinkan:

- `apps/api` dan `apps/web` dikembangkan dan di-deploy secara **independen** sambil berbagi kontrak tipe dari `packages/shared`.
- Tim backend dapat mengerjakan `apps/api/src/services/OrderService.ts` **secara paralel** dengan tim frontend yang mengerjakan `apps/web/src/pages/CustomerOrderingPage.tsx`, tanpa konflik.
- Paket `packages/shared` bertindak sebagai **kontrak API (type contract)** yang mendeteksi breaking changes pada saat kompilasi TypeScript, bukan pada saat runtime.
- Ketika aplikasi berkembang (misalnya menambahkan modul `apps/mobile`), cukup tambahkan satu workspace baru tanpa mengubah struktur yang sudah ada.

### 4.4 Maintainability & Developer Onboarding (Keterbacaan Kode)

Struktur folder yang **prediktif dan konvensional** memastikan:

- Developer baru dapat menemukan file yang relevan berdasarkan kategori (`pages/` = screens, `hooks/` = logic, `services/` = data) tanpa membaca dokumentasi terlebih dahulu.
- Penamaan file yang **konsisten** (satu komponen per file, nama file = nama export utama) mempercepat navigasi kode.
- Semua konfigurasi (`vite.config.ts`, `tsconfig.json`, `tailwind.config.js`) berada di root `apps/web/`, tidak tersebar di berbagai tempat.
- File `deployment/` menyimpan semua artefak CI/CD dan log verifikasi, terpisah dari kode sumber — auditor dan instruktur dapat langsung menemukan bukti pengujian tanpa menelusuri source code.

---

## 5. CI/CD Pipeline Architecture

```
Push ke v1.0_dev / V1.1
        │
        ▼
┌───────────────────┐    FAIL     ┌─────────────────────────────┐
│  Job: unit-test   │───────────▶ │  Pipeline BLOCKED           │
│  npm ci           │             │  build-and-deploy SKIPPED   │
│  npm test (200 UT)│             │  GitHub Pages: NO DEPLOY    │
└─────────┬─────────┘             └─────────────────────────────┘
          │ PASS (200/200)
          ▼
┌───────────────────────┐
│  Job: build-and-deploy│
│  needs: unit-test     │
│  npm run build:web    │
│  VITE_BASE_PATH="./"  │
│  upload-pages-artifact│
│  deploy-pages         │
└──────────┬────────────┘
           │
           ▼
     GitHub Pages LIVE
```

---

## 6. Release Branch Strategy

```
main ─────────────────────────────────────────────────► (latest stable)
  │                                                            ▲
  ├─── v1.0  (baseline release from main)                     │
  │      │                                                     │
  │      └── v1.0_dev (feature development branch)            │
  │               ├── feat: order note sanitization            │
  │               ├── feat: quantity cap (max 20)              │
  │               ├── feat: 200 unit tests                     │
  │               ├── test(ci): simulate failing UT            │
  │               └── fix(validation): resolve bug ────► V1.1 ┘
  │                                                      │
  └──────────────────────────────────────────────────────┘
              (V1.1 merged back into main)
```

---

## 7. Buyer vs Seller Layout & Route Separation

Antarmuka **Pembeli (Buyer)** dan **Penjual (Seller)** dipisahkan untuk menjaga kejelasan pengalaman pengguna:

* **Buyer / Public Layout (`/`)**:
  * `Navbar.tsx` hanya menampilkan tab pembeli/publik: **Pesan Menu**, **Pesanan Saya**, **Pantau Antrean**, dan **QR Kantin**.
  * Footer menyediakan tautan sekunder **Portal Penjual** untuk akses cepat ke halaman penjual.
* **Seller Layout (`/seller/login`, `/seller/dashboard`, `/seller/menu`)**:
  * Dilindungi oleh `ProtectedSellerRoute.tsx` dan sesi `sessionStorage` via `authService.ts` + `useSellerAuth.ts`.
  * Akses ke `/seller/dashboard` atau `/seller/menu` tanpa sesi aktif otomatis diarahkan ke `/seller/login` (`SellerLoginPage.tsx`).
  * `SellerNavbar.tsx` hanya menampilkan aksi penjual: **Dashboard Pesanan**, **Manajemen Menu**, **Lihat Pantau Antrean**, dan **Logout**.
  * Kredensial demo dapat dikonfigurasi via `VITE_SELLER_USERNAME` (default: `penjual`) dan `VITE_SELLER_PIN` (default: `1234`). Untuk produksi nyata, validasi autentikasi dan otorisasi wajib ditegakkan melalui middleware server-side di `apps/api`.

---

*Generated: 2026-11-25 | Assignment P12 — Rekayasa Perangkat Lunak (RPL)*

