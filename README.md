# Internshala Internship Search Clone

A pixel-close replica of [Internshala's internship search page](https://internshala.com/internships/) built with **React + Vite**. Internship data is fetched from the public Internshala hiring API and all filtering happens entirely in the frontend — no additional network requests are made when a filter changes.

---

## Live Demo

> Deployed on Vercel → _add your URL here after deployment_

---

## Features

- **Live data** — fetches internships from `https://internshala.com/hiring/search` via a Vercel serverless proxy that bypasses browser CORS restrictions.
- **Four frontend filters** — Profile, Location, Duration (max months), and Stipend (minimum ₹/month).
- **Keyword search** — searches across role title, company name, location, skills, and description.
- **Quick filters** — Work-from-home toggle and Part-time toggle.
- **Active filter chips** — each applied filter shows as a removable chip; one click clears it.
- **Fallback data** — 8 curated sample listings displayed if the live API is unreachable.
- **Skeleton loading** — animated placeholder cards while data loads.
- **Responsive layout** — desktop sidebar, mobile slide-in filter drawer with backdrop.
- **Accessible** — proper `aria-label`, `aria-hidden`, and semantic HTML throughout.

---

## Tech Stack

| Tool | Purpose |
|---|---|
| React 18 | UI library |
| Vite 5 | Dev server & production bundler |
| Lucide React | Icon set |
| Plain CSS (per-component) | Styling |
| Vercel Serverless Functions | API proxy (`api/internships.js`) |

---

## Project Structure

```
internshala-internship-search-clone/
├── api/
│   └── internships.js          # Vercel serverless proxy — avoids CORS
├── src/
│   ├── components/             # UI components (one responsibility each)
│   │   ├── ActiveFilters.jsx   # Removable chips for every applied filter
│   │   ├── EmptyState.jsx      # No-results placeholder
│   │   ├── FiltersPanel.jsx    # Sidebar / mobile-drawer filter form
│   │   ├── InternshipCard.jsx  # Single internship listing card
│   │   ├── SearchBar.jsx       # Keyword search input
│   │   └── TopNav.jsx          # Sticky navigation bar
│   ├── data/
│   │   ├── constants.js        # Shared magic numbers & default values
│   │   └── fallbackInternships.js  # Curated sample data
│   ├── hooks/
│   │   ├── useInternships.js         # Data-fetching hook
│   │   └── useFilteredInternships.js # Pure client-side filter logic
│   ├── services/
│   │   └── internshipService.js  # API call + response normalisation
│   ├── styles/
│   │   ├── global.css          # Design tokens, resets, shared utilities
│   │   ├── TopNav.css
│   │   ├── SearchBar.css
│   │   ├── FiltersPanel.css
│   │   ├── InternshipCard.css
│   │   ├── ActiveFilters.css
│   │   ├── EmptyState.css
│   │   └── SearchPage.css      # Page-level layout (strips & shell grid)
│   ├── App.jsx                 # Root component — wires hooks & components
│   └── main.jsx                # Entry point — mounts React, imports CSS
├── index.html
├── package.json
├── vite.config.js
├── vercel.json                 # Vercel SPA + API rewrite rules
└── README.md
```

---

## Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open **http://127.0.0.1:5173** in your browser.

---

## Build for Production

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build locally
```

---

## Deploy to Vercel

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Leave all settings at their defaults — Vercel auto-detects Vite.
4. Click **Deploy**.

The `api/internships.js` serverless function proxies the Internshala API, so the live data fetch works in production without CORS issues.

---

## Coding Practices

- **Custom hooks** (`useInternships`, `useFilteredInternships`) separate data logic from UI components.
- **Single-responsibility components** — each file does one thing.
- **Constants file** — no magic numbers scattered across components.
- **Per-component CSS** — styles are co-located and easy to change without side effects.
- **Accessible markup** — `aria-label`, `aria-hidden`, semantic `<article>`, `<aside>`, `<header>`, `<main>`, `<nav>` used throughout.
