---
name: Luxury inquiry and finish board
overview: Rebuild the contact form as an animated multi-step inquiry with photo uploads to Vercel Blob, and add a standalone /finish-board page whose boards are saved in the browser, shareable by URL, and sent into the inquiry.
todos:
  - id: schema
    content: Extend inquiry schema (clean budget tiers, new optional fields, photoUrls, finishBoard, INQUIRY_STEPS) and server-side finish id validation
    status: completed
  - id: blob
    content: Set up Vercel Blob and /api/inquiry-uploads client-upload route with type/size limits and rate limiting
    status: completed
  - id: motion-primitives
    content: 'Build motion primitives: SteelProgressRail, SelectionCard, TextGenerateHeading, FloatingLabelField, FileUploadDropzone, MultiStepLoader, button variant of MovingBorderButton'
    status: completed
  - id: wizard
    content: Build InquiryWizard with five animated steps, per-step validation, sessionStorage draft, review step, and animated success state; wire into /contact with ?board= support
    status: completed
  - id: finish-data
    content: Create finishes catalog, codec, and useFinishBoard hook (localStorage + URL sync)
    status: completed
  - id: finish-page
    content: Build /finish-board page and FinishBoardStudio (tabs, focus-card swatches, shared-layout board, reorder, share and send actions, mobile sheet)
    status: completed
  - id: discovery
    content: Add finish board to sitemap, footer, and CraftDetailsSection CTA
    status: completed
  - id: verify
    content: Typecheck, lint, and browser-test the full board-to-inquiry flow including reduced motion and mobile
    status: completed
isProject: false
---

# Luxury Multi-Step Inquiry and Finish Board

## How the pieces connect

```mermaid
flowchart LR
  FinishBoardPage["/finish-board page"] -->|"localStorage draft"| BoardState[useFinishBoard]
  BoardState -->|"Share: ?b=encoded ids"| ShareUrl[Shareable URL]
  BoardState -->|"Send this board"| ContactPage["/contact?board=..."]
  ContactPage --> InquiryWizard[InquiryWizard]
  InquiryWizard -->|"client upload"| BlobRoute["/api/inquiry-uploads"]
  BlobRoute --> VercelBlob[Vercel Blob]
  InquiryWizard -->|"trpc.inquiry.submit"| InquiryRouter[inquiry router]
  InquiryRouter --> Gateway[inquiry-gateway]
```

## Part A: Multi-step inquiry (idea 2)

### Schema and server

- In [src/features/contact/schema.ts](src/features/contact/schema.ts):
  - Fix `BUDGET_RANGES`. `$75k – $150k` is out of order and overlaps other bands. Replace it with clean tiers: `$50k–$100k`, `$100k–$250k`, `$250k–$500k`, `$500k–$1M`, `$1M+`, plus "To be discussed".
  - Add optional fields: `neighborhood`, `propertyType` (single-family, estate, condo, commercial), `designStatus` (no designer, working with a designer, plans drawn), `photoUrls` (max 8, each must be on `*.blob.vercel-storage.com`), and `finishBoard` (array of finish ids, max 24).
  - Export a `INQUIRY_STEPS` map listing the fields each step owns, so each step can validate only its own fields.
- In [src/server/api/routers/inquiry.ts](src/server/api/routers/inquiry.ts), check `finishBoard` ids against the catalog on the server and drop unknown ids. Keep the honeypot and rate limit as they are.
- Pass the new fields through in [src/server/integrations/inquiry-gateway.ts](src/server/integrations/inquiry-gateway.ts). Email and CRM delivery stay unconfigured, as they are today.

### Photo uploads (Vercel Blob)

- Load the `vercel-storage` skill before implementing. Install `@vercel/blob`, connect a Blob store to the project, and pull the env vars with `vercel env pull`.
- New route [src/app/api/inquiry-uploads/route.ts](src/app/api/inquiry-uploads/route.ts) using `handleUpload`. It accepts images only (jpeg, png, webp, heic), up to 10 MB each, with a pathname prefix of `inquiries/` and the rate limiter from `src/lib/rate-limit.ts`.
- Store the photos privately if client uploads support that; check this against the installed package docs first. Inquiry photos of people's homes should not be publicly listable.

### Wizard UI (client)

- Replace [src/components/forms/ProjectInquiryForm.tsx](src/components/forms/ProjectInquiryForm.tsx) with `src/components/forms/inquiry/`:
  - `InquiryWizard.tsx`: one `useForm` instance across all steps. "Continue" calls `trigger(INQUIRY_STEPS[step])`. The draft is saved to `sessionStorage`, so a page refresh doesn't lose answers.
  - Steps:
    1. **Scope**: large image-backed option cards for project type.
    2. **Place**: market, neighborhood (suggestions from `src/content/neighborhoods.ts`), property type.
    3. **Investment and timeline**: pill selectors for budget, timeline and design status.
    4. **Vision**: description, photo dropzone, and the attached finish board preview if one was passed in.
    5. **Contact and review**: name, email and phone, plus an editable summary of every answer.
  - Read `?board=` from the URL on [src/app/contact/page.tsx](src/app/contact/page.tsx) and pre-attach the decoded board.

### Luxury motion layer (motion/react, Aceternity adaptations in `src/components/aceternity/`)

Everything stays in the existing monochrome steel and ivory palette and respects `useReducedMotion`.

- **Step transitions**: `AnimatePresence mode="wait"` with a direction-aware slide, a blur from 8px to 0, and a slight scale. Spring settings match `DraggableMaterialDeck` (stiffness 260, damping 24).
- **`SteelProgressRail.tsx`**: a thin steel line that draws between numbered steps (`[01]` to `[05]`). The active step marker slides between positions using a shared `layoutId`.
- **`SelectionCard.tsx`**: extend `BentoCardSpotlight` so the cursor sheen shows on hover. Selecting a card draws a moving-border glint around it, and a checkmark draws in as an SVG path.
- **`TextGenerateHeading.tsx`** (adapted from Aceternity Text Generate Effect): each step title fades in word by word.
- **`FloatingLabelField.tsx`**: inputs whose labels float up on focus, with an animated underline in place of boxed fields. Errors shake gently and fade in.
- **`FileUploadDropzone.tsx`** (adapted from Aceternity File Upload): a grid-pattern dropzone that lifts when a file is dragged over it. Thumbnails stagger in, and each shows upload progress as a ring.
- **`MovingBorderButton`**: add a `<button>` variant (today it only renders a `Link`) and use it for "Submit Inquiry".
- **Submit and success**: `MultiStepLoader.tsx` (adapted from Aceternity Multi Step Loader) shows the stages "Validating brief", "Securing photos", "Routing to principals". The success screen draws a checkmark, the reference ID reveals character by character, and `SpotlightBeams` fades in behind it.
- **Page backdrop**: a subtle `SpotlightBeams` behind the wizard on `/contact`.

## Part B: Standalone finish board (idea 3)

### Data

- New file [src/content/finishes.ts](src/content/finishes.ts): a typed catalog of about 30 finishes in six categories (cabinetry, stone, metals and hardware, plumbing fixtures, lighting, flooring). Each finish has a stable short `id`, `code` (in the `MAT-01` style), name, finish note and image.
- Image gap: today the only images are room photos in `public/images/demo`. The first version will use crops of those plus CSS texture fallbacks. The real fix is swatch photography in `public/images/finishes/`, which is flagged as a content task.
- New file [src/features/finish-board/](src/features/finish-board/), containing:
  - `catalog.ts` with lookup helpers.
  - `codec.ts`, which encodes and decodes ids to a compact base64url string for `?b=`, ignoring invalid ids.
  - `useFinishBoard.ts`, a reducer for add, remove, reorder, clear and naming the board, synced to `localStorage` and to the URL.

### Page `/finish-board`

- [src/app/finish-board/page.tsx](src/app/finish-board/page.tsx): a server page with `buildPageMetadata`, JSON-LD, and an intro hero, rendering a client `FinishBoardStudio`.
- `FinishBoardStudio` layout:
  - **Category tabs**: the active underline moves between tabs with `layoutId`.
  - **Swatch grid**: adapted from Aceternity Focus Cards (the existing `FocusProjectCards`). When one swatch is hovered, the others blur and dim. Adding a swatch makes it fly into the board through a shared `layoutId`.
  - **Board canvas**: a pinned composition, styled like the existing `DraggableMaterialDeck` boards. Pieces can be dragged to reorder (motion `Reorder.Group`). The board shows its name, a count, and a "Clear" button.
  - **Action bar**: "Share board" copies the URL with `?b=`, with a toast. "Send this board to BLACKSTEEL" goes to `/contact?board=<encoded>` using `MovingBorderButton`.
  - **Mobile**: the board becomes a bottom sheet that springs open.
- Discovery:
  - Add the page to [src/app/sitemap.ts](src/app/sitemap.ts) and the footer `practice` column in [src/content/site.ts](src/content/site.ts).
  - Add a "Build your finish board" call to action under the deck in `CraftDetailsSection`.

## Verification

- Run `npm run typecheck` and `npm run lint`.
- Walk through the full flow in the browser: build a board, share the URL, open it in a fresh tab, send it to contact, upload photos, and submit. Also check per-step validation errors, reduced-motion mode, keyboard-only navigation, and the mobile layout.
