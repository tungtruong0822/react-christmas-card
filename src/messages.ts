import type { HolidayPhase } from './season';

// Text may use {year} (the New Year being greeted) and {lastYear} (the year ending).

export interface GreetingMessage {
  id: string;
  /** Used when no recipientName is given, e.g. "Dear friend,". */
  salutation: string;
  lines: string[];
  closing: string;
}

export interface GreetingPhaseCopy {
  /** Script title on the inside page. */
  headline: string;
  /** Serif line under the title. */
  subheadline: string;
  /** Caption under the tree on the front cover. */
  coverCaption: string;
}

export const DEFAULT_COPY: Record<HolidayPhase, GreetingPhaseCopy> = {
  christmas: {
    headline: 'Merry Christmas',
    subheadline: '& a Happy New Year',
    coverCaption: 'Joy · Peace · Love',
  },
  'new-year': {
    headline: 'Happy New Year',
    subheadline: 'with warm wishes for the year ahead',
    coverCaption: 'Cheers to {year}',
  },
};

export const DEFAULT_INSIDE_QUOTE = ['May your home be warm,', 'your heart be light,', 'and every day ahead be bright.'];

export const DEFAULT_MESSAGES: GreetingMessage[] = [
  {
    id: 'grateful',
    salutation: 'Dear friend,',
    lines: [
      'Thank you for the kindness, patience and good humour you brought to {lastYear}.',
      'The small things you did, often without anyone asking, made the days lighter for the people around you.',
      'May this season give some of that warmth back to you, with rest, good company and a peaceful start to {year}.',
    ],
    closing: 'With sincere gratitude,',
  },
  {
    id: 'home',
    salutation: 'Warmest greetings,',
    lines: [
      'You spent so much of {lastYear} looking after everyone else.',
      'Now it is your turn to slow down, share long meals and enjoy unhurried time with the people you love.',
      'Whether home is across the table or a warm call away, we hope your holidays feel close, cosy and full of laughter.',
    ],
    closing: 'With warmest wishes,',
  },
  {
    id: 'rest',
    salutation: 'Dear friend,',
    lines: [
      'A full year of busy days deserves a gentle pause, a deep breath and a little extra stillness.',
      'May the lights of the season bring quiet peace to your evenings and leave you rested and renewed.',
      'Here is to a calm, bright beginning for {year}.',
    ],
    closing: 'Wishing you peace,',
  },
  {
    id: 'health',
    salutation: 'Dear friend,',
    lines: [
      'As {lastYear} draws to a close, we are grateful for you and for everything you carried this year.',
      'We wish you strong health, safe journeys home and steady ground beneath your feet.',
      'May {year} be kind to you and to everyone you hold dear.',
    ],
    closing: 'Stay safe and well,',
  },
  {
    id: 'fresh-start',
    salutation: "Season's greetings,",
    lines: [
      'As we turn the page on {lastYear}, thank you for the heart you brought to every day.',
      'Every problem solved and every helping hand built something stronger for the year ahead.',
      'May {year} open with fresh energy, clear skies and plenty of reasons to smile.',
    ],
    closing: 'Cheers to what lies ahead,',
  },
  {
    id: 'small-joys',
    salutation: 'Hello there,',
    lines: [
      'Sometimes the best part of a busy year is the quiet kindness people share along the way.',
      'We hope your holidays are full of small joys: a warm drink, easy laughter and moments that make you smile.',
      'May that same gentle warmth stay with you through every week of {year}.',
    ],
    closing: 'With warm regards,',
  },
];

export function fillYear(text: string, year: number): string {
  return text.replace(/\{year\}/g, String(year)).replace(/\{lastYear\}/g, String(year - 1));
}

export function pickMessage(messages: GreetingMessage[], random: () => number = Math.random): GreetingMessage {
  return messages[Math.floor(random() * messages.length) % messages.length];
}
