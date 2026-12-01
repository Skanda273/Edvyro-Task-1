# InternBoard — Responsive Internship Board

An accessible, framework-free internship listing interface built with **semantic HTML5**, **responsive CSS3** (mobile, tablet, and desktop), and **vanilla ES6+ JavaScript**.

- **Repository:** https://github.com/Skanda273/Edvyro-Task-1
- **Live Preview (GitHub Pages):** `https://skanda273.github.io/Edvyro-Task-1/` *(enable GitHub Pages from Settings → Pages → `main` branch)*

---

## Features & Task Checklist

- **Semantic HTML Structure:** Uses `<header>`, `<main>`, `<section>`, `<article>`, `<dl>`, `<footer>`, native `<dialog>`, and a skip-to-content link.
- **Zero Frameworks:** Pure HTML, CSS, and vanilla JavaScript with dynamic DOM rendering from `data/internships.json`.
- **Responsive Layouts:**
  - **Mobile (`< 640px`):** Single-column layout with full-width controls and 44px+ touch targets.
  - **Tablet (`640px – 1023px`):** Two-column card grid and compact filter layout.
  - **Desktop (`>= 1024px`):** Three-column card grid within a centered `1200px` container.
- **Search, Domain & Work Mode Filtering:**
  - Instant search across role titles, companies, locations, summaries, and skills.
  - Synchronized Domain dropdown and quick-filter chips (`aria-pressed`), Work Mode filter (`Remote`, `Hybrid`, `On-site`), sorting, and a **Saved only** bookmark filter persisted in `localStorage`.
- **Empty, Validation & Error States:**
  - **Empty State:** Shown when filters/search return 0 roles, with a one-click **Clear all filters** action.
  - **Input Validation State:** Flags unsupported special symbols in the search bar using an accessible `role="alert"` banner.
  - **Fetch Error State:** Handles JSON loading failures cleanly with a `role="alert"` card and **Retry loading** recovery button (plus a **Test error state** button in the footer for quick testing).
- **Accessibility & Keyboard Navigation:**
  - Explicit `<label>` associations for all inputs and selects.
  - Polite `aria-live="polite"` status announcements for filtered result counts and demo application confirmation.
  - Keyboard shortcut `/` focuses search; `Tab` / `Shift+Tab` navigates controls; `Escape` closes the details `<dialog>` and restores focus to the triggering button.
  - Respects `prefers-reduced-motion`.

---

## Project Structure

```text
Edvyro-Task-1/
├── index.html                   # Semantic HTML page & accessible details dialog
├── css/
│   └── styles.css               # Mobile-first responsive CSS & WCAG AA color tokens
├── js/
│   └── app.js                   # State management, filtering, DOM rendering & modal logic
├── data/
│   ├── internships.json         # Reusable internship seed dataset (12 records)
│   └── internships-fallback.js  # Fallback when opened directly via file://
├── .gitignore
└── README.md
```

---

## Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/Skanda273/Edvyro-Task-1.git
   cd Edvyro-Task-1
   ```
2. Open with any static server (recommended so `fetch('./data/internships.json')` runs over HTTP):
   ```bash
   npx serve .
   # or with Python:
   python -m http.server 8000
   ```
   *(You can also double-click `index.html` directly in your browser.)*

---

## Screenshots

> **Before submitting:** Take screenshots of the live site on Desktop (`1280px`), Tablet (`768px`), and Mobile (`375px`) using Chrome/Edge DevTools (`F12` → Toggle Device Toolbar) and save them inside a `screenshots/` folder, then uncomment the links below:

<!--
### Desktop View
![Desktop View](screenshots/desktop.png)

### Tablet View
![Tablet View](screenshots/tablet.png)

### Mobile View
![Mobile View](screenshots/mobile.png)
-->
