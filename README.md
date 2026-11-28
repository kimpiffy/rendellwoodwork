# Rendell Wood & Craft

A lightweight, responsive single-page website built with semantic HTML, CSS and vanilla JavaScript. No build step or dependencies are required.

## Run locally

From the project directory, start a static server:

```sh
python3 -m http.server 8000
```

Open port 8000 in a browser or Codespaces.

## Files and assets

- `index.html` contains the animated SVG hero and the editable page content.
- `styles.css` preserves the approved hero styling.
- `site.css` contains the brand system, responsive layouts and scroll-reveal styles.
- `hero.js` controls the one-time hero animation and its accessible skip action.
- `site.js` manages mobile navigation and scroll reveals.
- `assets/timber.webp` is the approved timber image used by the hero.
- `assets/bryce.jpeg` is the supplied photograph of Bryce at work, shown beside the opening brand statement.
- `assets/logo.png` is the supplied square Rendell emblem used beside the text logo in the header and footer.
- `assets/original-log.png` is the original source image retained for editing.
- `assets/brand/emblem.svg` is the geometric emblem favicon and footer mark.
- `assets/images/clients/` contains all 12 supplied transparent client-logo PNGs (six charcoal and six linen). The page uses the charcoal variants on linen; the linen versions are available for a future dark-background treatment.

## Content status

Bryce's working photograph is shown in the opening statement. The four service cards use the supplied project images. Project-gallery content is not currently included.

## Before publication

- Replace all clearly marked contact, location and social-media placeholders with verified details. Add `tel:` and `mailto:` links only when the correct contact information is available.
- Confirm supplied project photography is approved for publication.
- Add genuine, approved testimonials before enabling the currently hidden testimonial section.
- Confirm each client relationship and permission to display the supplied logos.
- Refine the service-area and SEO copy once the business location is confirmed.

The hero animation plays on a visitor's first visit, then holds its final linen composition on later visits. Reduced-motion preferences show the completed state immediately. The scroll cue hides while scrolling down and returns while scrolling up within the hero.
