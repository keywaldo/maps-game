# Underfoot

A cozy location-based collecting game. Walk around your neighbourhood, spot the
small creatures living underfoot, and sketch them into a hand-drawn field journal.

There's no battling, trading or shop: you walk, look and collect.

## How it plays

- **Walk around.** Critters appear on the map around you. Ones you haven't found
  yet show as ink silhouettes.
- **Where you are matters.** The map knows if you're in **town**, a **meadow or park**,
  **woodland**, or by the **water**. Each habitat has its own species. The tag at the
  top of the screen shows where you are.
- **So does the time of day.** **Dawn**, **day**, **dusk** and **night** come from
  the real sun position where you're standing, so the night moths come out when it
  actually gets dark.
- **Get close and sketch.** When you're within about 25–35 m (the ring around you
  shows exactly how far; it's a little bigger when GPS is fuzzy), a critter gets a dashed
  red ring. Tap it, then **press and hold** to sketch it. Rarer critters take
  longer to draw.
- **Fill the journal.** There are 150 species in four rarities, from garden snails
  and pond fish to wilder things: pocket dragons, will-o'-the-wisps and a mouse in a
  top hat. Mythical creatures are marked ✦ in the journal. Seeing a species
  again improves its page: the first sighting is a pencil **sketch**, more
  sightings get it **painted** in watercolor, and eventually it's fully
  **studied**, which unlocks extra field notes.
- **Friends see the same critters.** Spawns are worked out from the map grid and
  the clock, so friends walking together see the same critters in the same places.
  No server or accounts are needed. Each critter stays for about 20 minutes.

Your journal is saved on your phone. Use **Save a backup** at the bottom of the
journal now and then. **Wander mode** (also in the journal) lets you tap the map
to move instead of walking, which is handy for trying it out from the sofa.

## Installing it on your phone

Once it's hosted (see below), open the link on your phone and:

- **iPhone:** in Safari, tap **Share**, then **Add to Home Screen**.
- **Android:** in Chrome, tap the **⋮** menu, then **Install app** (or **Add to Home screen**).

It then opens full-screen from its own icon, like a normal app, and updates
itself when you publish changes. Allow location access when it asks.

## Running it locally

```sh
npm install
npm run dev        # http://localhost:5173  (add ?wander to start in Wander mode)
npm test           # game logic tests
npm run build      # production build in dist/
```

Phones only share GPS with **https** sites, so to test real walking you need to
host it. On your computer, use Wander mode.

`/gallery.html` (in dev) shows every critter in all three drawing styles.

## Hosting it (free)

It's a static site: the build output is just files in `dist/`.

- **Netlify or Cloudflare Pages:** connect this GitHub repo, set the build command
  to `npm run build` and the output folder to `dist`. Both are free and work with
  private repos.
- **GitHub Pages:** `.github/workflows/deploy.yml` deploys on every push to `main`.
  Turn it on in **Settings → Pages → Source: GitHub Actions**. GitHub Pages needs
  the repo to be public, or a paid GitHub plan.

## Making it your own

- **Species** live in `src/species.ts`: names, habitats, active times, rarity,
  field notes and the drawing recipe.
- **Your own drawings:** put an image in `public/art/` (a transparent PNG about
  512 px square works well) and add `image: 'art/my-drawing.png'` to that species.
  It replaces the generated drawing everywhere.
- **Generated drawings** come from `src/art/`. Each critter is a body plan (beetle,
  moth, snail, slug, dragonfly, caterpillar, bee, mushroom, frog, newt, spider, crab,
  fish, worm, bird or owl, mouse or hedgehog, sprite, wisp, jellyfish, flower) plus
  colors and a few options, inked with a wobble filter and painted with a slightly
  offset wash. Mythical extras (horns, antlers, crowns, halos, hats, wings, crystals,
  sprouts, sparkles) can go on any of them. Run `npm run dev` and open
  `/gallery.html` to see every drawing; `?from=35&to=60` narrows it down.
- **Tuning:** `SPAWN_CHANCE` and `SPAWN_PERIOD_MS` in `src/spawns.ts` set how
  busy the map is. `REACH_M` in `src/main.ts` sets how close you need to be.
- **App icons:** `npm run icons` regenerates them from the ladybird drawing.

## Credits

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors,
vector tiles by [OpenFreeMap](https://openfreemap.org), and rendering by
[MapLibre](https://maplibre.org). Fonts: Caveat and IM Fell English (SIL Open Font License).
