# Dhanush Pavan · Portfolio

A responsive, single-page portfolio for an AI/ML and MLOps engineer based in Hyderabad. It runs as static HTML, CSS, and JavaScript without a build step.

## Preview locally

Open `index.html` in a browser. For a local server, run `python3 -m http.server 8080 --bind 127.0.0.1` in this directory and open [the local preview](http://127.0.0.1:8080).

## Editing

- `index.html` contains the copy, links, and project order. The first slot is reserved for Capstone Project.
- `style.css` defines typography, breakpoints, motion preferences, and the screenshot viewer.
- `app.js` controls the navigation, Hyderabad clock, section reveals, and keyboard-accessible galleries.
- `sculpture.js` animates the WebGL particle field and the Canvas diagrams in Projects, About, Skills, Project experience and Contact. Animations respect reduced motion, the pause button and tab visibility.
- `assets/` contains the DP mark, Geist font and license, WebP screenshots, small card previews and icon license notices. Full-size screenshots load when a gallery opens.

## Project images

The galleries use screenshots from [Vehicle Insurance](https://github.com/dhanushpavann/Vehicle-Insurance-Project/tree/main/screenshots), [AI-LAD](https://github.com/dhanushpavann/AI-LAD-Lightweight-Log-Anomaly-Detection-System-with-Hybrid-Detection-and-LLM---Assisted-Analysis/tree/main/assets/ss), and [Title Genie](https://github.com/dhanushpavann/TitleGenie/tree/main/yt/app1/static/css/assests).

## Versions

Browse [v1.5](https://github.com/dhanushpavann/Portfolio/tree/v1.5), [v1.6](https://github.com/dhanushpavann/Portfolio/tree/v1.6), [v1.7](https://github.com/dhanushpavann/Portfolio/tree/v1.7) or [v1.8](https://github.com/dhanushpavann/Portfolio/tree/v1.8) on GitHub. To preview a version locally, download its ZIP, extract it and open the index.html file.

## Production

[Portfolio website](https://dhanushpavann.netlify.app/)

Run `npm run build` with Node.js 18 or later to copy the site and its assets into `dist/`. The Netlify build settings are in `netlify.toml`. The published folder contains only the static site.
