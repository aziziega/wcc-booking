# DESIGN.md — WCC Studio Visual Direction

- **Identity:** Editorial wedding studio management tool & client booking portal for Indonesian Wedding Content Creators.
- **Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 1`
- **Visual Language:** Warm editorial studio — calm stone-and-ivory canvas with crisp ink typography and a single restrained rose accent for primary wedding booking actions.

## Palette
- **Base Canvas:** `#FAF8F5` (warm ivory) and `#FFFFFF` (surface cards)
- **Ink:** `#1C1917` (stone-900 primary text), `#44403C` (stone-700 secondary), `#57534E` (stone-600 muted labels — verified >= 4.5:1 WCAG AA on white/ivory)
- **Borders:** `#E7E5E4` (stone-200) and `#D6D3D1` (stone-300)
- **Primary Accent:** `#BE123C` (rose-700, hover `#9F1239` rose-800 — >= 4.5:1 contrast with white text) used strictly for focal CTAs, active nav indicator, and wedding highlights
- **Semantic Status:** Emerald (Confirmed / Paid), Amber (Inquiry / Pending), Orange (In Progress), Sky (Done), Red (Cancelled / Error)

## Typography
- **Body & UI:** `Plus Jakarta Sans` (`--font-sans`)
- **Display Headings:** `Cormorant Garamond` (`--font-serif`) for editorial warmth on studio/booking titles
- **Mono:** System monospace only for short booking codes

## Layout & Affordances
- **Elevation:** Flat bordered cards (`1px solid #E7E5E4`) as default; reserve subtle shadow only for floating modals and primary public wizard card.
- **Focus & Cursors:** Visible `2px` rose-700 focus-visible ring on every interactive control; native `<button>` and `<a href>` elements with explicit `cursor: pointer`.
- **Icons:** Consistent `lucide-react` stroke icons; zero decorative emojis in UI controls or headings.
