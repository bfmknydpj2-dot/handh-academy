# H&H Academy website

- `src/pages/` – the words on each page
- `src/site.json` – page titles, search descriptions and share pictures
- `src/teachers.json` – teacher profiles
- `src/build.js` – builds the finished site into `public/` (run `node src/build.js`)
- `api/` – enquiry form (sends to Telegram) and email check

Edit files in `src/`, never in `public/`, then rebuild. Vercel publishes `public/` from the `main` branch.
