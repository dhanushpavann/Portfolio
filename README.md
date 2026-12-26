# Dhanush Pavan · AI/ML & MLOps

[Live portfolio](https://dhanushpavann.netlify.app/) · [Version history](https://github.com/dhanushpavann/Portfolio/tags) · [MIT license](LICENSE)

My portfolio runs on HTML, CSS and JavaScript. WebGL draws the particle field, and Canvas animates the intro, neural network and robotic arm. Tap, scroll or press a key to skip the intro. The site also respects reduced motion.

## Run locally

```sh
git clone https://github.com/dhanushpavann/Portfolio.git
cd Portfolio
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [localhost:8080](http://127.0.0.1:8080). You can also open `index.html` directly without installing anything.

## Make it yours

Fork the repo and clone your fork if you plan to publish your own version.

| What to change | Where to edit |
| --- | --- |
| Name, metadata, bio, skills, projects and social links | [index.html](index.html) |
| Colors, typography and responsive layout | [style.css](style.css), starting with `:root` |
| Local clock and gallery captions | [app.js](app.js), under `timeFormat`, `showTime` and `galleries` |
| Logo, particles and diagrams | [assets/mark.svg](assets/mark.svg) and [sculpture.js](sculpture.js) |

**Intro branding** — The animated name and role are vector outlines in `entrancePainter` in `app.js`. To skip the personalized intro, remove the canvas with `id="arrival"` from `index.html`. The DP monogram on the About chip is drawn separately in `sculpture.js`.

**Project images** — Match the card’s `data-gallery` value to its key in `galleries`. For example, `insurance` uses `assets/insurance1-thumb.webp` for the cover and `assets/insurance1.webp`, `assets/insurance2.webp` for the slides. Add one caption per slide, in order.

## Deploy on Netlify

Import your fork into Netlify and select `main` as the production branch. [netlify.toml](netlify.toml) runs `npm run build` and publishes `dist/`. Push changes to that branch to redeploy. Edit the source files because each build replaces `dist/`.

## Credits

Screenshots come from [Vehicle Insurance](https://github.com/dhanushpavann/Vehicle-Insurance-Project/tree/main/screenshots), [AI-LAD](https://github.com/dhanushpavann/AI-LAD-Lightweight-Log-Anomaly-Detection-System-with-Hybrid-Detection-and-LLM---Assisted-Analysis/tree/main/assets/ss) and [Title Genie](https://github.com/dhanushpavann/TitleGenie/tree/main/yt/app1/static/css/assests). Keep the [license](LICENSE), [Geist license](assets/geist-license.txt) and [icon notices](assets/icon-notices.txt) with your copy.
