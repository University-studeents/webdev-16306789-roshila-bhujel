# WellBeingHub

A community wellbeing website that helps local people find support services, join events, read real stories and get in touch. It is built with plain HTML, CSS and JavaScript, with no frameworks and no build step.

Coursework for module 505IT (student ID 16306789).

## Features

- **Welcome screen**: a short intro animation that plays once per visit. Click or press any key to skip it.
- **Single-page navigation**: Home, Services, Events, Stories and Contact are views inside `index.html`, switched through the URL hash (`#services`, `#events` and so on). The browser back button works between views.
- **Animated sky background**: each page has its own time of day, from dawn to night, with drifting clouds and stars.
- **Services**: a rotating carousel you can search and filter by topic. Each service opens in a detail panel.
- **Events**: a monthly calendar with month and year pickers. Pick a day to filter events, then book a place through a step-by-step booking form.
- **Stories**: experiences shared by people who used the services.
- **Contact form**: checks each field in the browser and shows a confirmation message.
- **Accessibility**:
  - a "big text" toggle, remembered between visits
  - full keyboard navigation, with focus kept inside open dialogs
  - visible focus outlines and screen-reader headings
  - the `prefers-reduced-motion` setting is respected
- **Responsive layout** with a burger menu on mobile.

## Project structure

```
index.html          All page content and markup
style.css           Styles, layout and responsive rules
script.js           Interactivity (navigation, carousel, calendar, forms)
photos/             Images for services and events
logo.jpg, mind-icon.png, rishma.jpg   Site images
netlify.toml        Netlify deployment config
wireframe.jpeg      Wireframe
framework.jpeg      Design framework diagram
*.fig               Figma design files (desktop and mobile)
mobile layout/      Mobile layout designs
16306789_505IT_CW_Report.docx   Coursework report
```

## Running locally

No installation is needed. Do one of the following:

- Open `index.html` in a browser, or
- Serve the folder with any static server, for example:

  ```bash
  npx serve .
  # or
  python -m http.server 8000
  ```

  Then open `http://localhost:8000`. If you use `npx serve`, open the address it prints instead.

You need an internet connection for the Google Fonts (Fraunces and Outfit). Without one, the site falls back to system fonts.

## Deployment

The site is set up for [Netlify](https://www.netlify.com/). `netlify.toml` publishes the repository root as it is, with no build command. Connect the repository to Netlify, or drag the folder into Netlify Drop.

## Notes

- Forms only run in the browser. Booking and contact submissions show a confirmation, but nothing is sent to a server.
- `localStorage` stores the big-text setting. `sessionStorage` records that the welcome screen has already played during this visit.
- The sky background uses [Canvallax.js](https://github.com/shshaw/Canvallax.js) v1.2.1, which is included inside `script.js`.

## Author

Roshila Bhujel (16306789)
