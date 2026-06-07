# Biovector Innovations — Website Source

Pure HTML/CSS/JS source code for [biovectorafrica.com](https://biovectorafrica.com) — a science-led vector control and biosecurity company based in Nairobi, Kenya.

## Pages

| File | Description |
|---|---|
| `index.html` | Homepage — hero slideshow, insights preview, photo rail, services, pilot CTA, contact |
| `capabilities.html` | Why Biovector — NGO & government panel, farm & agribusiness panel, how we work |
| `insights.html` | Insights hub + 3 full articles on dengue surveillance, blood safety, and entomology |
| `gallery.html` | Field photography — masonry grid with filter bar and lightbox |
| `privacy.html` | Privacy policy |
| `terms.html` | Terms of use |

## Structure

```
biovector-website/
├── index.html
├── capabilities.html
├── insights.html
├── gallery.html
├── privacy.html
├── terms.html
├── css/
│   ├── global.css        # Design system, nav, footer, modal, forms
│   ├── home.css          # Homepage-specific styles
│   ├── capabilities.css  # Capabilities page styles
│   ├── insights.css      # Article layout, TOC, callout blocks
│   ├── gallery.css       # Masonry grid, filter bar, lightbox
│   └── legal.css         # Privacy & terms typography
└── js/
    └── main.js           # Nav, modal, forms, slideshow, scroll-reveal
```

## Tech Stack

- **Pure HTML5 / CSS3 / Vanilla JS** — zero frameworks, zero dependencies
- Google Fonts (Cormorant Garamond + DM Sans + DM Mono)
- All images served from `assets.biovectorafrica.com`

## Features

- Animated hero image slideshow
- Partner modal with multi-step form, real-time progress bar, and success state
- Scroll-reveal animations
- Responsive mobile hamburger nav
- Gallery filter + lightbox with keyboard navigation
- Contact form with validation
- Auto-hiding nav on scroll

## Live Site

[biovectorafrica.com](https://biovectorafrica.com)

---

© 2026 Biovector Innovations Ltd · Nairobi, Kenya
