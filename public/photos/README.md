# Bird Heritage — Photo Slots

Drop the 6 JPG photos into this folder (`public/photos/`) with these exact filenames:

1. `hero.jpg` — House + valley, wide (morning/evening light, house in lower third)
2. `room-deodar.jpg` — Deodar room bed + window view (natural window light, no flash)
3. `room-meadow.jpg` — Meadow room balcony/window + human detail (chai cup, shawl)
4. `room-loft.jpg` — Family loft / exterior showing wood structure honestly
5. `food.jpg` — Real thali / siddu (overhead or 45°, home table)
6. `valley.jpg` — Deodar / Shangarh surroundings (mist or golden hour)

Then open `app/lib/config.ts` and change:
```ts
photosEnabled: true
```

Until `photosEnabled` is `true` (or if any file fails to load), `PhotoFrame` automatically renders the corresponding hand-crafted SVG plate (`PLATE · 01` – `PLATE · 06`) with zero broken images.
