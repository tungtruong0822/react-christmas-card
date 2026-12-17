<div align="center">

# 🎄 react-christmas-card

**An animated Christmas card for your React app, ready in one line.**

A festive envelope pops up in the corner of your site. One click and it opens into a
Merry Christmas & Happy New Year card, with snow, fireworks and the visitor's name on it.

[![npm version](https://img.shields.io/npm/v/react-christmas-card?color=b83a35)](https://www.npmjs.com/package/react-christmas-card)
[![npm downloads](https://img.shields.io/npm/dm/react-christmas-card?color=e3b04b)](https://www.npmjs.com/package/react-christmas-card)
[![minzipped size](https://img.shields.io/bundlephobia/minzip/react-christmas-card?color=1f3d2e)](https://bundlephobia.com/package/react-christmas-card)
[![TypeScript](https://img.shields.io/badge/types-TypeScript-3178c6)](#props)
[![license](https://img.shields.io/npm/l/react-christmas-card?color=555)](./LICENSE)

<img src="./docs/demo.gif" alt="An envelope in the corner of a web page opens into a Merry Christmas card with snow and fireworks" width="800" />

</div>

## Why you'll like it

- 🎁 **One line to add.** Drop `<ChristmasCard />` anywhere in your app. No setup, no provider, no config.
- ✉️ **A real moment, not a banner.**
  1. The envelope flies to the centre and its flap opens.
  2. A letter rises out of it.
  3. A book swings open to a handwritten-style greeting, with fairy lights, snowfall and fireworks.
- 💌 **Personal.** Greets each visitor by name: *"Dear Jane,"*.
- 📅 **Seasonal on its own.**
  - It shows the Christmas card until 25 Dec, switches to a Happy New Year card on 26 Dec, and hides itself after 8 Jan.
  - The year is worked out automatically, so you never have to update it.
- 🎶 **Optional music** that starts softly when the card opens and never autoplays on page load.
- 🌍 **Fully customizable text.** Every word can be replaced, including the screen-reader labels, so it fits your brand or any language.
- ♿ **Accessible.**
  - **Keyboard:** focus is kept inside the open card, Esc closes it, and focus returns to the envelope.
  - **Reduced motion:** visitors who turn animations off in their system settings get the card without them.
- 🪶 **Light.** About 11 kB of JavaScript and 4 kB of CSS (gzipped), with zero dependencies besides React.
- 🧩 **Works everywhere React does:**
  - **Next.js:** App Router and Pages Router.
  - **Other tools:** Vite, Remix, Gatsby and Create React App.
  - **Code:** TypeScript and JavaScript.
  - **Rendering:** both client and server.

## Screenshots

| A little envelope waits in the corner | It opens with a letter inside |
|---|---|
| <img src="./docs/corner-closeup.png" alt="Red envelope with a 1 badge and the label You've got a card" width="420" /> | <img src="./docs/envelope.jpg" alt="Open red envelope with a Season's Greetings letter" width="420" /> |
| **Christmas version (until 25 Dec)** | **New Year version (26 Dec to 8 Jan)** |
| <img src="./docs/christmas.jpg" alt="Open card reading Merry Christmas and a Happy New Year 2027, Dear Jane Doe" width="420" /> | <img src="./docs/new-year.jpg" alt="Open card reading Happy New Year 2027, Dear Jane Doe" width="420" /> |

## Quick start

```sh
npm install react-christmas-card
# or: pnpm add react-christmas-card / yarn add react-christmas-card
```

```tsx
import { ChristmasCard } from 'react-christmas-card';
import 'react-christmas-card/style.css';

export default function App() {
  return (
    <>
      {/* ...your app... */}
      <ChristmasCard recipientName="Jane" signature="The Acme Team" />
    </>
  );
}
```

That's it. Visitors now see the envelope in the bottom-right corner from 1 December to 8 January.

> **Want to see it outside the season?** Add `phase="christmas"` or `phase="new-year"` to show it
> whatever the date.

## Recipes

### Greet signed-in users by name

```tsx
function Layout() {
  const user = useCurrentUser(); // your own auth hook
  return (
    <>
      <Outlet />
      {user && <ChristmasCard recipientName={user.name} signature="Everyone at Acme" />}
    </>
  );
}
```

ALL-CAPS names are tidied up automatically: `JANE DOE` shows as "Jane Doe".

### Next.js (App Router)

The card is a client component. It's marked `'use client'`, so you can render it straight from a
server layout:

```tsx
// app/layout.tsx
import { ChristmasCard } from 'react-christmas-card';
import 'react-christmas-card/style.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ChristmasCard signature="The Acme Team" />
      </body>
    </html>
  );
}
```

### Write your own greeting

```tsx
<ChristmasCard
  signature="The Acme Team"
  messages={[
    {
      id: 'customers',
      salutation: 'Dear customer,',
      lines: [
        'Thank you for choosing us in {lastYear}.',
        'Every order, review and kind word meant the world to our small team.',
        'We wish you a joyful season and a wonderful {year}.',
      ],
      closing: 'With gratitude,',
    },
  ]}
/>
```

Pass several messages and one is picked at random each time the card opens. `{year}` becomes the New
Year being greeted and `{lastYear}` the year that's ending. Both work in every text prop.

### Change every word

Every text on the card can be replaced: the corner label, the letter, the headlines, the inside quote,
the messages and the screen-reader labels. Use the same props to match your brand's voice or to
translate the card into any language.

```tsx
<ChristmasCard
  recipientName="Jane"
  signature="Your friends at Acme"
  labels={{
    cornerNew: 'A card for you',
    cornerSeen: 'Open your card again',
    openNewAria: 'There is a holiday card for you. Open it',
    openSeenAria: 'Open your holiday card again',
    hideAria: 'Hide the card for now',
    closeAria: 'Close the card',
    muteAria: 'Mute the music',
    unmuteAria: 'Play the music',
    letter: 'Happy Holidays',
    salutation: (name) => `Hi ${name},`,
  }}
  copy={{
    christmas: { headline: 'Happy Holidays', subheadline: 'from all of us at Acme', coverCaption: 'Warm wishes' },
    'new-year': { headline: 'Hello {year}', subheadline: 'here is to a bright new year', coverCaption: 'Cheers to {year}' },
  }}
  insideQuote={['Thank you for a wonderful year.', 'We could not have done it', 'without you.']}
  messages={[
    {
      id: 'team',
      salutation: 'Hi there,',
      lines: ['Thank you for being part of our story in {lastYear}.', 'We wish you a restful break and a fantastic {year}.'],
      closing: 'Cheers,',
    },
  ]}
/>
```

### Add background music

```tsx
<ChristmasCard music={{ src: '/audio/jingle.mp3', startAt: 6, volume: 0.35 }} />
```

- **Starts on open:** the music starts after the visitor clicks the envelope, so browsers allow it. It never plays on page load.
- **Loads on demand:** the file is only downloaded the first time someone opens the card.
- **Loop window:** `startAt` and `endAt` skip a silent intro or outro, and each loop goes back to `startAt`.
- **Mute button:** a button next to ✕ mutes the music, and the choice is remembered.
- **Pausing:** it pauses while the browser tab is hidden and fades out when the card closes.

No audio ships with the package. Use a track you have the rights to play; free Christmas music with a
commercial licence is easy to find on sites like Pixabay Music.

### Change the dates

```tsx
<ChristmasCard
  schedule={{
    showFrom: { month: 12, day: 15 },    // first day the card shows
    newYearFrom: { month: 12, day: 27 }, // first day of the New Year version
    hideFrom: { month: 1, day: 15 },     // first day it's hidden again
  }}
/>
```

The card reads the visitor's local date once, when it mounts, so it never switches version in the
middle of a visit.

### Move the envelope

```tsx
<ChristmasCard position={{ right: 24, bottom: 96 }} /> {/* sit above a chat bubble */}
```

## Props

Every prop is optional.

| Prop | Type | Default | Description |
|---|---|---|---|
| `recipientName` | `string` | none | Shown as "Dear Jane,". Without it, each message's own salutation is used. |
| `signature` | `string` | none | Line under the closing, e.g. "The Acme Team". |
| `messages` | `GreetingMessage[]` | 6 built-in | One is picked at random each time the card opens. |
| `copy` | `{ christmas?, 'new-year'? }` | built in | Override `headline`, `subheadline` or `coverCaption` of either version. |
| `insideQuote` | `string[]` | 3 lines | Lines on the inside of the cover. |
| `labels` | `Partial<HolidayCardLabels>` | English | Every visible and screen-reader text. |
| `year` | `number` | automatic | The New Year being greeted. |
| `phase` | `'christmas' \| 'new-year'` | from the date | Force a version and show the card whatever the date. |
| `schedule` | `HolidaySchedule` | 1 Dec, 26 Dec, 9 Jan | When the card shows and switches version. |
| `music` | `{ src, startAt?, endAt?, volume? }` | none | Background music while the card is open. |
| `loadFonts` | `boolean` | `true` | Load the two display fonts from Google Fonts when the card opens. |
| `position` | `{ right?, bottom? }` | `20`, `24` | Distance of the envelope from the bottom-right corner. Numbers are px. |
| `container` | `Element` | `document.body` | Where the open card is rendered. |
| `storageKey` | `string` | `'react-christmas-card'` | Prefix of the browser-storage keys it uses. |
| `onOpen` | `() => void` | none | Called when the card opens, e.g. for analytics. |
| `onClose` | `() => void` | none | Called when the card closes. |

The package also exports:
- `HolidayCard`: the same component under a season-neutral name.
- `DEFAULT_MESSAGES`, `DEFAULT_COPY` and `DEFAULT_LABELS`: the built-in texts, to extend rather than replace.
- `getHolidayPhase()` and `getGreetingYear()`: the date logic, if you need it elsewhere.

## How it behaves

- **The "1" badge:** a red "1" shows on every new visit, meaning a new tab or window. Opening the card clears it for the rest of that visit.
- **Hiding the envelope:** the small ✕ on the envelope hides it for the rest of the visit.
- **Closing the card:** the ✕ button, Esc, or a click outside the card.
- **Page scroll:** it's locked while the card is open and restored afterwards.

## FAQ

**Does it slow down my site?**
No. It adds about 15 kB gzipped and does nothing until it's clicked. The fonts, the music and the
snow and fireworks animation only load or start when the card opens.

**Does it work with server-side rendering?**
Yes. It renders the corner envelope on the server and does the rest in the browser. It never touches
`window` during render.

**Will it annoy my visitors?**
It's designed not to. It never opens by itself or plays sound uninvited, and visitors can hide the
envelope with one click.

**What about privacy and fonts?**
By default the two display fonts, Cormorant Garamond and Great Vibes, load from Google Fonts when the
card opens. If you need to avoid that, for example for GDPR:
1. Pass `loadFonts={false}`.
2. Self-host both fonts under the same family names, for example with `@fontsource/cormorant-garamond` and `@fontsource/great-vibes`.

Without the fonts, the card falls back to Georgia and a cursive system font.

**Does it work on phones?**
It works, but it's designed for desktop and tablet first. A layout tuned for small phone screens is on
the roadmap.

**Can I style it?**
- **Classes:** all start with `hgc-` and are scoped under `.hgc`, so they won't clash with your CSS.
- **Position:** set `--hgc-right` and `--hgc-bottom` on a parent element.
- **Layering:** the card sits above almost everything else on the page.

## Browser support

Current Chrome, Edge, Firefox and Safari. Needs React 17 or newer.

## Roadmap

- A layout tuned for phone screens
- More cover designs, such as a snowman, a wreath or a winter village
- Lunar New Year and other festival versions

Ideas and pull requests are welcome. [Open an issue](https://github.com/tungtruong0822/react-christmas-card/issues).

## Development

```sh
pnpm install
pnpm dev        # demo page at http://localhost:5180
pnpm typecheck
pnpm build      # dist/: ESM, CommonJS, type definitions, index.css
```

## License

MIT © Truong Van Tung

If this card made someone smile, a ⭐ on GitHub helps other people find it.
