# RateNest — UI/UX Design Guidelines

## 1. Brand Identity
- **Logo:** Custom SVG combining a location pin, a storefront awning, and a five-point star, paired with the `RateNest` wordmark.
- **Icon-only variant:** Used for compact sidebar headers and `favicon.svg`.

## 2. Colour Palette
- **Primary Teal:** `#0F766E` (hover `#0D645D`, active `#0B534D`)
- **Subtle Teal Surface:** `#E8F5F2`
- **Main Background:** `#F7F8FA`
- **Card / Surface:** `#FFFFFF`
- **Main Text:** `#17202A`
- **Secondary Text:** `#64748B`
- **Border:** `#E5E7EB`
- **Semantic:** Success `#15803D`, Warning/Star `#D97706`, Danger `#DC2626`

## 3. Typography
- **Font Family:** `Inter`, system-ui, `-apple-system`, `Segoe UI`, sans-serif.
- **Scale:** Crisp SaaS hierarchy (`14px` base body, `12px` labels/metadata, `20px–24px` page titles, `36px–48px` landing hero).

## 4. Layout & Navigation
- **Authenticated Shell:** Fixed 240px desktop sidebar (collapsible drawer on `< 768px`), sticky 64px topbar with breadcrumb/page title and user badge, main content area (`max-w-7xl`).
- **Consistency:** All three roles share the same layout shell, spacing tokens, card borders, and table styling.

## 5. Components & States
- **Forms:** Every field has an explicit `<label>`, live inline Zod validation messages, and character counters on Name (`20–60`) and Address (`max 400`).
- **Tables & Mobile:** Desktop uses `DataTable` with sortable column headers and pagination; mobile (`< 768px`) renders responsive cards or horizontally-safe stacked rows without page-level horizontal overflow.
- **Feedback:** Every async view provides `LoadingSkeleton`, `EmptyState`, and `ErrorState`. Mutations provide `Toast` feedback.
- **Motion:** Subtle 150ms fade/translate-Y transitions (`prefers-reduced-motion: reduce` disables motion).
