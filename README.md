# Civic Safe

**Verified Civic Issue Reporting & Municipal Resolution Platform**

Civic Safe is a full-stack municipal issue reporting system designed to connect citizens directly with local ward officers. Citizens can photograph street and public-infrastructure issues, attach verified GPS coordinates via an interactive map, and track resolution progress by reference ID (`ISS-YYYY-NNNN`). Every upload runs through an in-process ONNX computer-vision and forensic verification pipeline — with **zero external AI or geocoding API dependencies** — ensuring non-civic uploads and synthetic AI-generated images never enter the municipal queue.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Key Features](#key-features)
- [Local Verification Pipeline](#local-verification-pipeline)
- [Offline Location & Mapping](#offline-location--mapping)
- [Technology Stack](#technology-stack)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Repository Layout](#repository-layout)
- [Local Setup](#local-setup)
- [Demo Credentials](#demo-credentials)

---

## Architecture Overview

```
+-----------------------------------------------------------------------------+
|                           Client (Next.js 16 / React 19)                    |
|                                                                             |
|  Landing (#landing) · Feed (#feed) · Report (#report) · Track (#track)      |
|  Officer & Super Admin Portal (#admin) · Leaflet Interactive Maps           |
|  Client EXIF GPS extraction (JPEG APP1) + Browser Geolocation + localGeo    |
+--------------------------------------+--------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                        Next.js App Router API (Node.js)                     |
|                                                                             |
|  POST /api/detect   --->  [1] Xenova/siglip-base-patch16-224 (q8 ONNX)      |
|                           [2] C2PA / XMP / EXIF AI provenance scanner       |
|                           [3] CommunityForensics-DeepfakeDet-ViT (q8)       |
|                           [4] SMOGY-Ai-images-detector-ONNX (q8)            |
|                                                                             |
|  POST /api/upload   --->  public/uploads/issue-<hex>.<ext>                  |
|  POST /api/issues   --->  Server-side safeguard + SQLite via Prisma         |
+--------------------------------------+--------------------------------------+
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                      SQLite Database (db/custom.db)                         |
|   Issue · IssueTimeline · IssueLike · IssueComment · AdminUser · AIDetectionLog
+-----------------------------------------------------------------------------+
```

---

## Key Features

### Citizen Experience
- **Zero-Friction Reporting:** Citizens submit reports immediately using a persistent anonymous device identity (`#report`) without creating an account.
- **Automated Photo Screening:** Uploaded images are verified locally before posting to block non-civic scenes and synthetic AI renders, while auto-suggesting the matching issue category (`pothole`, `garbage`, `light`, `water`, `other`).
- **Community Feed & Explore:** Filter nearby reports by category, status (`pending`, `in_progress`, `resolved`), or search by address/ward/ID, upvote reports, and post comments.
- **Reference ID Tracking (`#track`):** Look up any report (`ISS-2026-0005`) to inspect its repair progress stepper, activity timeline, resolution notes, and mapped location pin.
- **Community Scoreboard:** Ranks contributors and wards (`+50 pts` report submitted, `+25 pts` verified real photo, `+100 pts` resolved issue, `+15 pts` comment).

### Officer & Super Admin Portal (`#admin`)
- **Integrated All-Ward Map (`IssuesMap`):** Displays color-coded interactive pins across all wards by default, with a ward selector (`All Wards`, assigned `My Ward`, or individual wards) and auto-refresh polling (`15s`).
- **Status & Resolution Workflow:** Officers inspect verified photos, mapped coordinates, and timelines, then transition issues across `pending`, `in_progress`, `resolved` (with resolution notes), or `rejected`.
- **Manual Review Queue:** Isolates uploads with borderline authenticity confidence (`uncertain`) for human inspection.
- **Super Admin Administration:** Ward performance bar charts and category breakdowns (`Recharts`), officer account provisioning/activation (`UserManagement`), and full verification audit trails (`AIDetectionLog`).

---

## Local Verification Pipeline

All vision inference executes in-process using `@huggingface/transformers` and `onnxruntime-node`. Pre-tokenized prompts and quantized (`q8`) ONNX weights keep inference self-contained with no external API keys or network inference calls.

| Stage | Implementation | Purpose | Outcome |
|---|---|---|---|
| **Pre-check** | `compressImageForDetection` (`src/lib/utils.ts`) | Preserves images under `4,500,000` base64 chars untouched; resizes larger files to `1280px` JPEG (`0.92`) | Keeps C2PA/EXIF headers and camera textures intact |
| **Civic Classification** | `classifyImageWithSiglip` (`src/lib/siglip.ts`) | Evaluates `Xenova/siglip-base-patch16-224` (`q8`) across `7` civic prompts vs. `7` non-civic classes | Assigns category (`pothole`, `garbage`, `light`, `water`, `other`) or blocks non-civic uploads (`HTTP 422`) |
| **Provenance Scan** | `checkEmbeddedAIMetadata` (`src/lib/aiDetector.ts`) | Scans head (`98 KB`) and tail (`32 KB`) bytes for C2PA `trainedAlgorithmicMedia`, `Google Generative AI`, and diffusion tool signatures | Immediately flags synthetic provenance (`0.99`) without flagging camera `digitalCapture` |
| **Pixel Ensemble** | `detectImageAuthenticityLocal` (`src/lib/aiDetector.ts`) | Combines `buildborderless/CommunityForensics-DeepfakeDet-ViT` (`q8`) and `onnx-community/SMOGY-Ai-images-detector-ONNX` (`q8` at `512px`) | Produces `real`, `uncertain` (officer review), or `ai_generated` (`HTTP 422` blocked) |

---

## Offline Location & Mapping

Location detection and reverse-geocoding operate **100% locally** in `src/lib/localGeo.ts` with no external geocoding APIs:

1. **JPEG EXIF GPS Extraction (`extractExifGpsFromFile`):** Parses TIFF/GPS IFD tags directly from uploaded camera photos in the browser.
2. **High-Accuracy Browser GPS:** Queries `navigator.geolocation` (`enableHighAccuracy: true, maximumAge: 0`) and draws the live accuracy radius (`±meters`) on the map.
3. **Offline Spatial Reverse-Geocoder (`reverseGeocodeLocal`):** Uses Haversine nearest-neighbor matching against `LOCAL_PLACES` (Chennai neighborhoods and municipal wards `Ward-03`, `Ward-08`, `Ward-12`, `Ward-15`, `Ward-21`, major Tamil Nadu cities, and major Indian metro hubs) and falls back cleanly to exact coordinates outside listed regions.
4. **Interactive Street-Level Picker (`LocationMapPicker`):** Renders a `zoom: 16` Leaflet map with OpenStreetMap raster background tiles, a draggable `#0F766E` pin, click-to-place coordinates, and offline area/city autocomplete (`searchLocalPlaces`).

---

## Technology Stack

| Layer | Packages / Tools |
|---|---|
| **Application Framework** | Next.js `16.1.1` (App Router, Turbopack), React `19`, TypeScript `5` |
| **UI & Styling** | Tailwind CSS `4`, shadcn/ui (Radix UI primitives), Lucide React, Sonner |
| **Database & ORM** | Prisma `6.11.1`, SQLite (`db/custom.db`) |
| **Local AI Inference** | `@huggingface/transformers` `^4.3.2`, `onnxruntime-node`, `sharp` `^0.34.3` |
| **Mapping & Visualization** | `leaflet` `^1.9.4`, `recharts` `^2.15.4` |

---

## API Reference

| Endpoint | Methods | Responsibility |
|---|---|---|
| `/api` | `GET` | Health / basic API response |
| `/api/detect` | `POST` | Runs local SigLIP civic check + C2PA/ONNX authenticity ensemble and logs to `AIDetectionLog` |
| `/api/upload` | `POST` | Decodes base64 image payloads and persists them to `public/uploads/` |
| `/api/issues` | `GET`, `POST` | Lists filtered issues with counts/timelines; enforces local verification (`422` on non-civic or AI) and creates new issues |
| `/api/issues/[id]` | `GET` | Fetches full issue record, timeline, and comments by `issueId` or internal `id` |
| `/api/issues/[id]/status` | `PATCH` | Updates issue status, resolution note, and appends an `IssueTimeline` entry |
| `/api/issues/[id]/like` | `POST` | Toggles per-device upvote on an issue |
| `/api/issues/[id]/comments` | `POST` | Adds a citizen comment to an issue |
| `/api/stats` | `GET` | Returns total, status, verification, resolution-time, type, and ward counts |
| `/api/leaderboard` | `GET` | Computes citizen and ward rankings from issue, verification, resolution, and comment totals |
| `/api/admin/login` | `POST` | Authenticates officer / super admin credentials against `AdminUser` |
| `/api/admin/analytics` | `GET` | Aggregates citywide resolution rates, ward performance, and category statistics |
| `/api/admin/users` | `GET`, `POST` | Lists and provisions municipal officer / super admin accounts |
| `/api/admin/users/[id]` | `PATCH`, `DELETE` | Activates/deactivates or removes municipal accounts |
| `/api/admin/ai-logs` | `GET` | Returns `AIDetectionLog` audit entries and verdict summaries |
| `/api/seed` | `POST`, `GET` | Database seed helper endpoints |
| `/api/seed/placeholders` | `GET` | Generates local SVG placeholder graphics for seeded categories |

---

## Database Schema

Defined in `prisma/schema.prisma` (SQLite):

- **`Issue`** — Core report record (`issueId`, `type`, `status`, `photoUrl`, `description`, `lat`, `lng`, `address`, `ward`, `authorName`, `authorAvatar`, `aiResult`, `aiConfidence`, `aiApiUsed`, `resolutionNote`, `resolvedAt`).
- **`IssueTimeline`** — Immutable audit trail of status transitions (`fromStatus`, `toStatus`, `note`, `actor`).
- **`IssueLike`** — Deduplicated per-device upvotes (`@@unique([issueId, deviceId])`).
- **`IssueComment`** — Community discussion entries linked to `Issue`.
- **`AdminUser`** — Municipal officer and super admin accounts (`role`: `admin` | `super_admin`, optional `ward`).
- **`AIDetectionLog`** — Audit log of every verification run (`result`, `confidence`, `apiUsed`, `reasoning`, optional `issueId`).

---

## Repository Layout

```text
Civic-Report-platform-main/
├── db/
│   └── custom.db                       # SQLite datastore
├── prisma/
│   └── schema.prisma                   # Prisma data model
├── public/
│   ├── logo.svg                        # Civic Safe brand icon
│   └── uploads/                        # Uploaded citizen photos & SVG placeholders
├── scripts/
│   └── seed.ts                         # CLI database seed script
├── src/
│   ├── app/
│   │   ├── api/                        # App Router REST endpoints
│   │   ├── globals.css                 # Design tokens & Leaflet CSS
│   │   ├── icon.svg                    # App favicon
│   │   ├── layout.tsx                  # Root layout & metadata
│   │   └── page.tsx                    # Hash-synced portal router
│   ├── components/
│   │   ├── admin/                      # AdminLogin, AdminDashboard, IssuesMap
│   │   ├── citizen/                    # CitizenHome, CivicFeed, CreatePostModal, LocationMapPicker, TrackPage, etc.
│   │   ├── superadmin/                 # SuperAdminAnalytics, UserManagement, AILogsPanel
│   │   └── ui/                         # shadcn/ui components
│   └── lib/
│       ├── aiDetector.ts               # C2PA + CommunityForensics + SMOGY ensemble
│       ├── db.ts                       # Prisma singleton client
│       ├── localGeo.ts                 # Offline spatial geocoder & JPEG EXIF GPS reader
│       ├── siglip.ts                   # SigLIP civic relevance & category classifier
│       ├── types.ts                    # Shared TypeScript interfaces & metadata maps
│       └── utils.ts                    # Utility helpers & pre-detection image handling
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Local Setup

### Prerequisites
- **Node.js 20+** and **npm**

### Installation & Startup

```bash
# 1. Install dependencies
npm install

# 2. Verify environment variable in .env
# DATABASE_URL="file:./db/custom.db"

# 3. Push Prisma schema to SQLite
npx prisma db push

# 4. Optional: seed sample reports and demo officer accounts
npx tsx scripts/seed.ts

# 5. Start the development server
npm run dev
```

Access the application at **http://localhost:3000**.

### Build & Type Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Demo Credentials

Available via quick-fill in the Officer Portal (`/#admin`):

| Role | Scope | Email | Password |
|---|---|---|---|
| **Ward Officer** | Assigned `Ward-12` (with All-Wards toggle) | `kumar@chennaicorp.gov.in` | `admin123` |
| **Super Admin** | Citywide analytics, users & verification logs | `priya@chennaicorp.gov.in` | `admin123` |
