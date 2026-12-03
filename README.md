<p align="center">
  <img src="public/logo/haze.svg" width="48" height="48" alt="Haze" />
  &nbsp;&nbsp;&nbsp;
  <img src="public/logo/nocturne.svg" width="48" height="48" alt="Nocturne" />
  &nbsp;&nbsp;&nbsp;
  <img src="public/logo/etude.svg" width="48" height="48" alt="Étude" />
</p>

<h1 align="center">Nova</h1>

<p align="center">
  <strong>A calm place to focus, unwind, or just take a breath.</strong><br />
  Free, in the browser, no account needed.
</p>

<p align="center">
  <a href="https://nova.brunoaseff2.workers.dev"><strong>Open Nova →</strong></a>
</p>

<p align="center">
  <img src="docs/readme/hero.webp" alt="Nova's Home space: a large clock and a quote over a warm bedroom lit by a bedside lamp" />
</p>

Nova turns a browser tab into a quiet room. Pick a scene, start a focus session, put on the sound of rain or a crackling fireplace, and leave it running on a second screen while you study or work. Everything you need to stay in the zone sits on one screen, with nothing you have to install and nothing to sign up for.

## Why Nova

- **Made to stay open.** Nova is meant to live on a second monitor, a laptop beside you, or a tablet on the desk. Hide the controls and it goes full screen, keeps the screen awake, and looks good from across the room.
- **Calm by design.** No feeds, no badges, no streaks. Soft materials, slow motion and hand-picked photos instead of dashboards.
- **Yours from the first second.** No account and no setup. Your spaces, phrases and preferences are saved in your browser, and nothing about you is sent to a server.

## What's inside

### Focus sessions that keep time

A pomodoro timer built on the clock, not on ticks. It stays exact in a background tab and picks up where it left off after a reload. Name what you're working on, set the focus length, let the next phase start on its own if you like, and choose how the end of a session sounds: eight alarms, from a soft bell to a gong, played once, twice or three times. Working in another window? Nova can send a quiet notification when a phase ends.

### Sounds that never cut

Twelve ambient loops: Rain, Tropical Rain, Ocean Waves, Beach, River, Forest, Fireplace, Café, Underwater, Wind & Snow, Space and Brown Noise. Every loop is cut where its end matches its beginning and crossfaded as it repeats, so there's no click or gap to pull you out of focus. Switching sounds fades one into the other.

### Breathing, guided

When you need a pause, a breathing orb paces you through **Box breathing**, **4‑7‑8**, **Alternate nostril** or **Wim Hof**, step by step.

<p align="center">
  <img src="docs/readme/breathing.webp" alt="The breathing exercise in the Nocturne atmosphere, over a cherry blossom canal" />
</p>

### A clock and words to keep in mind

A big, readable clock (12 or 24 hours) with the date, and a short quote to settle the mood. Prefer your own words? Write phrases of gratitude, motivation, affirmation or mindset, and the quote shows yours, or alternates them with the quote of the day.

### Spaces for every mood

Nova starts with three spaces: **Home**, **Focus** and **Relax**. Each one has its own scene, its own widgets and its own layout. Create more, pick from 44 photographs (libraries, cabins under the aurora, rainy Kyoto, cafés at night…), and arrange the widgets anywhere on the screen in three sizes.

<p align="center">
  <img src="docs/readme/settings.webp" alt="The settings panel open over the Focus space: background choices, then each widget with its own options" />
</p>

## Three atmospheres

The same space can feel completely different. An atmosphere changes the typography, the material and the shape of the timer, while your scene and layout stay exactly where you put them. Each one comes in light and dark, and each has its own logo, which the browser tab follows.

<table>
  <tr>
    <td width="33%"><img src="docs/readme/atmosphere-haze.webp" alt="Haze: frosted glass timer" /></td>
    <td width="33%"><img src="docs/readme/atmosphere-nocturne.webp" alt="Nocturne: serif timer with a moon" /></td>
    <td width="33%"><img src="docs/readme/atmosphere-etude.webp" alt="Étude: session card with a dial" /></td>
  </tr>
  <tr>
    <td valign="top"><img src="public/logo/haze.svg" width="20" height="20" alt="" /> <strong>Haze</strong><br />Frosted glass, soft lavender, fluid motion. The default, and the most airy.</td>
    <td valign="top"><img src="public/logo/nocturne.svg" width="20" height="20" alt="" /> <strong>Nocturne</strong><br />An elegant serif, a moon that fills as the session goes, and motion so slow it barely moves.</td>
    <td valign="top"><img src="public/logo/etude.svg" width="20" height="20" alt="" /> <strong>Étude</strong><br />A study card with a dial, the week number, a ruler of the day and quotes set like footnotes.</td>
  </tr>
</table>

## Take it anywhere

Nova installs like an app on your computer, phone or tablet (use your browser's **Install** or **Add to Home Screen**), opens without the browser bar, and keeps working offline after your first visit.

## Keyboard shortcuts

| Key       | Action                                   |
| --------- | ---------------------------------------- |
| `Space`   | Start, pause or resume the focus session |
| `M`       | Play or pause the ambient sound          |
| `1` – `8` | Jump to a space                          |
| `E`       | Arrange the widgets (`Esc` to finish)    |
| `F`       | Hide the controls and go full screen     |
| `,`       | Open settings                            |

## Credits

Photographs from [Pexels](https://www.pexels.com). Sounds from [Mixkit](https://mixkit.co) and [Pixabay](https://pixabay.com). Illustrations from [Notioly](https://www.notioly.com). Logos designed by hand for Nova.

---

## Running it locally

Nova is a static frontend: no backend, no database.

**Stack:** Vite · React 19 (with React Compiler) · TypeScript · Tailwind CSS 4 · [Arc UI](https://uiarc.dev) · Motion · Zustand · Biome · Vitest. Deployed as static assets on Cloudflare Workers, backgrounds and sounds included.

Requires Node 26+ and pnpm (the version is pinned in `package.json`).

```bash
pnpm install
pnpm dev
```

| Script                      | What it does                                 |
| --------------------------- | -------------------------------------------- |
| `pnpm dev`                  | Dev server.                                  |
| `pnpm build`                | Typecheck and production build into `dist/`. |
| `pnpm lint` / `pnpm format` | Biome check / fix.                           |
| `pnpm test`                 | Vitest in watch mode.                        |
| `pnpm check`                | Everything CI runs.                          |
| `pnpm deploy`               | Build and deploy with Wrangler.              |

> v2 is a frontend-only rewrite. The original Next.js + Prisma version lives on the `v1-legacy` tag.

## License

MIT
