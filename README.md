# Sky Atlas

An interactive globe and star chart for Tingxuan Huang’s personal homepage. The public portfolio links point to the existing GitHub Pages site. No changes to that repository are required to view the preview.

## Run locally

Serve the contents of dist with any static HTTP server. For example, run `python3 -m http.server 8000 --directory dist` and open http://localhost:8000/. ES modules and local catalog requests require HTTP. No API keys, npm packages, sign-in or build step are needed for the app itself.

The files under dist use relative paths and can run under a GitHub Pages subpath. The app uses hash URLs so deep links work without a server rewrite. The existing About, Research, Writing, Travel and RSS targets must be kept when moving to the homepage.

## Edit the atlas

- Change the short introduction and navigation in dist/index.html and the layout in dist/style.css.
- Edit dist/data/atlas.js for the seven places, signature dates, per-section priority lists, star stories and optional personal notes keyed by Hipparcos number. A place includes its IANA time zone and UTC offset on the August signature night.
- Add entries to dist/data/posts.js with a unique URL-safe ID. Order matters. The first entry gets the brightest eligible star for the section. Travel gives priority to the location being explored. Photos may use a path relative to dist. Add original links in the url field.
- New post in the sky view saves to IndexedDB on this device and origin. It accepts one optional cover image. Edit or export the result from its article page. Export produces a JSON record with the image embedded as a data URL. To make that record a permanent entry, place it in the posts array and remove its local and saved fields. A small local asset path can replace the image data. A new personal entry is given priority over built-in samples. Other visitors cannot see local posts. Browser storage may be cleared, so keep an export.
- The sample entries are editorial demo adaptations of the existing public material. Review the wording before any public release.

## Engine

- dist/js/geometry.js handles orthographic Earth coordinates, precession, sidereal time, horizon projection and the visibility test. At least 65 percent of the figure, its brightest star and at least four member stars must clear 18 degrees. Ties use the configured section order. A visible figure with a high bright star serves as a fallback. This chart is for visualization, with the limitations described in dist/data/credits.txt.
- dist/js/globe.js renders the shaded sphere and clickable geographical points. Clicking an unlabeled point uses its longitude and latitude, a signature night near local solar midnight and UTC display time.
- dist/js/chart.js draws the Milky Way on the galactic plane, the compass and star chart, and handles proximity selection. dist/js/paint.js contains common canvas and pointer utilities.
- dist/js/app.js manages the routes, sky date, controls and previews. dist/js/notebook.js contains the article reader and local editor.
- The data schema in dist/data/sky.json stores each star as a compact row of HIP, RA in degrees, declination in degrees, apparent visual magnitude, B−V color index, constellation, proper name and designation. Figure paths reference HIP numbers.
- Source credits and license files ship with dist. The Earth texture is already included. tools/bake-texture.mjs documents the optional process of creating it from NASA surface and night imagery and a cloud map.

Run `node tools/test.mjs` on Node 22.12 or later to check the catalog, projections, headings, bundled posts and section assignments across the sky.
