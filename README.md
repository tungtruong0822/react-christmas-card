# react-holiday-card

An animated Christmas & New Year greeting card for React.

A small envelope waits in the bottom-right corner of your page with a "1" badge. Clicking it opens the
card:

1. The envelope flies to the centre and its flap opens.
2. A letter rises out of it.
3. A book appears and its cover swings open to a warm message, with fairy lights, snow and fireworks.

Music is optional.

- **Two versions, picked by date:** Christmas until 25 Dec, then New Year from 26 Dec to 8 Jan.
- **Personal:** greets the visitor by name.
- **Accessible:** keyboard focus stays inside the open card, Esc closes it, and focus returns to the envelope. People who turn animations off in their system settings get the card without them.
- **Small:** about 11 kB of JavaScript and 4 kB of CSS (gzipped). It only needs React.

## Install

```sh
npm install react-holiday-card
```

## Usage

```tsx
import { HolidayCard } from 'react-holiday-card';
import 'react-holiday-card/style.css';

export function App() {
  return (
    <>
      {/* your app */}
      <HolidayCard recipientName={user.name} signature="The Acme Team" />
    </>
  );
}
```

Render it once, anywhere in your app. The corner envelope is fixed to the screen, and the open card is
rendered into `document.body`.

## Props

All props are optional.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `recipientName` | `string` | none | Shown as "Dear Jane Doe,". ALL-CAPS names are title-cased. Without it, the message's own salutation is used. |
| `signature` | `string` | none | Line under the closing, e.g. "The Acme Team". |
| `messages` | `GreetingMessage[]` | 6 built-in messages | One is picked at random each time the card opens. |
| `copy` | `{ christmas?, 'new-year'? }` | built in | Override `headline`, `subheadline` or `coverCaption` of either version. |
| `insideQuote` | `string[]` | 3 lines | Lines on the inside of the cover. |
| `labels` | `Partial<HolidayCardLabels>` | English | Every visible and screen-reader text, for translation. |
| `year` | `number` | from today's date | The New Year being greeted. |
| `phase` | `'christmas' \| 'new-year'` | from today's date | Force a version and show the card whatever the date. |
| `schedule` | `HolidaySchedule` | 1 Dec, 26 Dec, 9 Jan | When the card shows. See [Dates](#dates). |
| `music` | `{ src, startAt?, endAt?, volume? }` | none | Background music. See [Music](#music). |
| `loadFonts` | `boolean` | `true` | Load the two display fonts from Google Fonts when the card opens. |
| `position` | `{ right?, bottom? }` | `20`, `24` | Distance of the envelope from the bottom-right corner. Numbers are px. |
| `container` | `Element` | `document.body` | Where the open card is rendered. |
| `storageKey` | `string` | `'react-holiday-card'` | Prefix of the browser-storage keys it uses. |
| `onOpen`, `onClose` | `() => void` | none | Called when the card opens or closes. |

### Writing your own messages

```tsx
<HolidayCard
  messages={[
    {
      id: 'thanks',
      salutation: 'Dear customer,',
      lines: [
        'Thank you for being with us through {lastYear}.',
        'We wish you a joyful season and a wonderful {year}.',
      ],
      closing: 'Warm wishes,',
    },
  ]}
/>
```

`{year}` becomes the New Year being greeted, and `{lastYear}` the year that is ending. Both work in
`messages`, `copy` and `insideQuote`.

## Dates

By default the card only renders in the holiday season. It reads the visitor's local date once, when it
mounts:

| Dates | Version |
|---|---|
| 1 Dec to 25 Dec | Christmas: "Merry Christmas & a Happy New Year" |
| 26 Dec to 8 Jan | New Year: "Happy New Year" |
| 9 Jan to 30 Nov | nothing is rendered |

Change it with `schedule`, where months are 1 to 12:

```tsx
<HolidayCard
  schedule={{
    showFrom: { month: 12, day: 15 },
    newYearFrom: { month: 12, day: 27 },
    hideFrom: { month: 1, day: 15 },
  }}
/>
```

To preview it outside the season, pass `phase="christmas"` or `phase="new-year"`.

## Music

No music ships with the package. Pass your own file, and make sure you have the rights to play it on your
site:

```tsx
<HolidayCard music={{ src: '/audio/carol.mp3', startAt: 6, endAt: 131, volume: 0.35 }} />
```

- **When it plays:** only after the visitor clicks the envelope, so browsers allow it. It never autoplays on page load.
- **Download:** the file is only downloaded the first time the card opens.
- **Loop:** it fades in and loops. Use `startAt` and `endAt` to skip a silent intro or outro.
- **Sound button:** a button next to ✕ mutes it, and the choice is remembered.
- **Pausing and stopping:** it pauses while the tab is hidden, and fades out when the card closes.

## Behaviour

- **The "1" badge** shows on every new visit, meaning a new browser tab or window. Opening the card clears it for the rest of that visit.
- **The small ✕ on the envelope** hides it for the rest of the visit.
- **Closing the open card:** the ✕ button, Esc, or a click outside the card.

## Styling

All classes start with `hgc-` and are scoped under `.hgc`. To move the envelope, use the `position` prop,
or set `--hgc-right` and `--hgc-bottom` on a parent. Both levels of the card sit above almost everything
else on the page: the corner at `z-index: 2147483646` and the open card one above it.

## Fonts and privacy

The card uses Cormorant Garamond and Great Vibes, both licensed under the SIL Open Font License. By
default they load from Google Fonts when the card opens, which shares the visitor's IP address with
Google.

To avoid that, pass `loadFonts={false}` and host the two fonts yourself under the same family names. If
you don't, the card falls back to Georgia and a cursive system font.

## Browser support

Works in current versions of Chrome, Edge, Firefox and Safari.

Built for desktop and tablet screens. It works on phones, but the open card has not been tuned for small
screens yet.

## Development

```sh
pnpm install
pnpm dev        # demo page at http://localhost:5180
pnpm typecheck
pnpm build      # dist/: ESM, CommonJS, type definitions, index.css
```

## License

MIT
