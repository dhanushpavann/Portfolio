# Dhanush Pavan · Portfolio

A responsive, single-page portfolio for an AI/ML and MLOps engineer based in Hyderabad. It runs as static HTML, CSS, and JavaScript without a build step.

## Preview locally

Open `index.html` in a browser. For a local server, run `python3 -m http.server 8080 --bind 127.0.0.1` in this directory and open [the local preview](http://127.0.0.1:8080).

## Editing

- `index.html` contains the copy, links, and project order.
- `style.css` defines typography, breakpoints, motion preferences, and the screenshot viewer.
- `app.js` controls the navigation, Hyderabad clock, section reveals, and keyboard-accessible galleries.
- `sculpture.js` draws the hero in WebGL. It pauses off screen and respects reduced motion. A static image covers browsers without WebGL.
- `assets/` contains the DP mark, Geist font and license, WebP screenshots, and small card previews. Full-size screenshots load when a gallery opens.

## Project images

The [stock predictor notebook](https://github.com/dhanushpavann/Stock-Sentiment-Analysis-using-News-Headlines/blob/main/Stock_Sentiment_Analysis.ipynb) supplies the three confusion matrices. The other galleries use screenshots from [Vehicle Insurance](https://github.com/dhanushpavann/Vehicle-Insurance-Project/tree/main/screenshots), [AI-LAD](https://github.com/dhanushpavann/AI-LAD-Lightweight-Log-Anomaly-Detection-System-with-Hybrid-Detection-and-LLM---Assisted-Analysis/tree/main/assets/ss), and [Title Genie](https://github.com/dhanushpavann/TitleGenie/tree/main/yt/app1/static/css/assests).

## Production

[Portfolio website](https://dhanushpavann.netlify.app/)

Run `npm run build` with Node.js 18 or later to copy the site and its assets into `dist/`. The Netlify build settings are in `netlify.toml`. The published folder contains only the static site.
