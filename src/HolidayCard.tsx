import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import FestiveCanvas from './FestiveCanvas';
import {
  DEFAULT_COPY,
  DEFAULT_INSIDE_QUOTE,
  DEFAULT_MESSAGES,
  fillYear,
  type GreetingMessage,
  type GreetingPhaseCopy,
  pickMessage,
} from './messages';
import { getGreetingYear, getHolidayPhase, type HolidayPhase, type HolidaySchedule } from './season';
import useCardMusic from './useCardMusic';
import './HolidayCard.scss';

export interface HolidayCardMusic {
  /** URL of an audio file. Nothing plays, and no sound button shows, without it. */
  src: string;
  /** Second to start from, and where each loop restarts (skip a silent intro). Default 0. */
  startAt?: number;
  /** Second to loop back from (skip a silent outro). Default: end of the file. */
  endAt?: number;
  /** 0..1. Default 0.35. */
  volume?: number;
}

export interface HolidayCardLabels {
  cornerNew: string;
  cornerSeen: string;
  openNewAria: string;
  openSeenAria: string;
  hideAria: string;
  closeAria: string;
  muteAria: string;
  unmuteAria: string;
  /** Text on the letter that rises from the envelope. */
  letter: string;
  /** Salutation when recipientName is given. */
  salutation: (name: string) => string;
}

export const DEFAULT_LABELS: HolidayCardLabels = {
  cornerNew: "You've got a card",
  cornerSeen: 'Read your card again',
  openNewAria: 'You have a holiday card. Open it',
  openSeenAria: 'Open your holiday card again',
  hideAria: 'Hide the holiday card for this visit',
  closeAria: 'Close card',
  muteAria: 'Mute music',
  unmuteAria: 'Play music',
  letter: 'Season’s Greetings',
  salutation: (name) => `Dear ${name},`,
};

export interface HolidayCardProps {
  /** Shown as "Dear <name>,". ALL-CAPS names are title-cased. */
  recipientName?: string;
  /** Line under the closing, e.g. "The Acme Team". */
  signature?: string;
  /** One is picked at random each time the card opens. Text may use {year} and {lastYear}. */
  messages?: GreetingMessage[];
  /** Override the headline, subheadline or cover caption of either version. */
  copy?: Partial<Record<HolidayPhase, Partial<GreetingPhaseCopy>>>;
  /** Lines on the inside of the cover. */
  insideQuote?: string[];
  labels?: Partial<HolidayCardLabels>;
  /** The New Year being greeted. Default: worked out from today's date. */
  year?: number;
  /** Force a version and show the card whatever the date (demos, previews). */
  phase?: HolidayPhase;
  /** When the card shows. Default: 1 Dec to 8 Jan, New Year version from 26 Dec. */
  schedule?: HolidaySchedule;
  music?: HolidayCardMusic;
  /** Load the two display fonts from Google Fonts when the card opens. Default true. */
  loadFonts?: boolean;
  /** Distance of the corner envelope from the bottom-right of the screen. Numbers are px. */
  position?: { right?: number | string; bottom?: number | string };
  /** Where the open card is rendered. Default document.body. */
  container?: Element | null;
  /** Prefix of the browser-storage keys that remember the visit state and mute choice. Default 'react-christmas-card'. */
  storageKey?: string;
  onOpen?: () => void;
  onClose?: () => void;
}

// Stages of the opening sequence.
// 0 closed, 1 envelope centred, 2 flap open, 3 letter rising, 4 book shown, 5 book open.
type Stage = 0 | 1 | 2 | 3 | 4 | 5;
// The cover takes ~900ms to swing open; message lines start fading in after it.
const TEXT_START_MS = 900;
const LINE_STEP_MS = 380;

const STAGE_TIMES: Array<[Stage, number]> = [
  [2, 650],
  [3, 1250],
  [4, 2150],
  [5, 2750],
];

const FONT_LINK_ID = 'react-christmas-card-fonts';
const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Great+Vibes&display=swap';

function safeGet(storage: () => Storage, key: string): string | null {
  try {
    return storage().getItem(key);
  } catch {
    return null;
  }
}

function safeSet(storage: () => Storage, key: string, value: string) {
  try {
    storage().setItem(key, value);
  } catch {
    // Private mode or storage disabled: the card still works, it just will not remember.
  }
}

function injectFonts() {
  if (document.getElementById(FONT_LINK_ID)) return;
  const link = document.createElement('link');
  link.id = FONT_LINK_ID;
  link.rel = 'stylesheet';
  link.href = FONT_HREF;
  document.head.appendChild(link);
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// "JANE DOE" -> "Jane Doe"; names that already have mixed case are kept as typed.
function displayName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const name = raw.trim().replace(/\s+/g, ' ');
  if (!name || name !== name.toUpperCase()) return name;
  return name.toLowerCase().replace(/(^|[\s'-])(\S)/g, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
}

const px = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v);

const FOCUSABLE = 'button, [href], [tabindex]:not([tabindex="-1"])';

const CornerEnvelope: React.FC = () => (
  <svg className='hgc-corner__art' viewBox='0 0 64 48' aria-hidden='true'>
    <defs>
      <linearGradient id='hgcEnvBody' x1='0' y1='0' x2='0' y2='1'>
        <stop offset='0' stopColor='#B83A35' />
        <stop offset='1' stopColor='#8E2522' />
      </linearGradient>
      <radialGradient id='hgcSeal' cx='0.4' cy='0.35' r='0.7'>
        <stop offset='0' stopColor='#FBE3A1' />
        <stop offset='0.55' stopColor='#E0A93B' />
        <stop offset='1' stopColor='#A9731C' />
      </radialGradient>
    </defs>
    <rect x='2' y='6' width='60' height='40' rx='4' fill='url(#hgcEnvBody)' />
    <path d='M2 44 L26 26 M62 44 L38 26' stroke='#7A1F1C' strokeWidth='1.2' fill='none' />
    <path d='M3 8 L32 30 L61 8' fill='#C9443E' stroke='#7A1F1C' strokeWidth='1.2' strokeLinejoin='round' />
    <circle cx='32' cy='29' r='7' fill='url(#hgcSeal)' />
    <path
      d='M32 24.5 V33.5 M28.1 26.75 L35.9 31.25 M28.1 31.25 L35.9 26.75'
      stroke='#8A5A12'
      strokeWidth='1.1'
      strokeLinecap='round'
    />
  </svg>
);

const CoverArt: React.FC = () => (
  <svg className='hgc-cover__art' viewBox='0 0 200 230' aria-hidden='true'>
    <defs>
      <linearGradient id='hgcGold' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stopColor='#FBE7B0' />
        <stop offset='0.5' stopColor='#E3B04B' />
        <stop offset='1' stopColor='#B98523' />
      </linearGradient>
    </defs>
    {/* Star */}
    <path
      className='hgc-cover__star'
      d='M100 8 L106 24 L123 24 L109 34 L114 51 L100 41 L86 51 L91 34 L77 24 L94 24 Z'
      fill='url(#hgcGold)'
    />
    {/* Tree, three tiers drawn as gold line art */}
    <g fill='none' stroke='url(#hgcGold)' strokeWidth='2.2' strokeLinejoin='round' strokeLinecap='round'>
      <path d='M100 56 L64 104 Q100 96 136 104 Z' />
      <path d='M100 86 L50 146 Q100 136 150 146 Z' />
      <path d='M100 120 L36 192 Q100 180 164 192 Z' />
      <path d='M92 194 L92 214 L108 214 L108 194' />
    </g>
    {/* Garland */}
    <g fill='none' stroke='#E2504C' strokeWidth='1.6' opacity='0.85'>
      <path d='M74 98 Q100 112 128 100' />
      <path d='M62 140 Q100 158 140 141' />
      <path d='M48 186 Q100 204 154 186' />
    </g>
    {/* Ornaments */}
    <g className='hgc-cover__baubles'>
      <circle cx='84' cy='106' r='4' fill='#E2504C' />
      <circle cx='116' cy='104' r='4' fill='#F5C451' />
      <circle cx='72' cy='148' r='4.5' fill='#F5C451' />
      <circle cx='100' cy='153' r='4.5' fill='#4CC38A' />
      <circle cx='128' cy='148' r='4.5' fill='#E2504C' />
      <circle cx='60' cy='192' r='5' fill='#4CC38A' />
      <circle cx='88' cy='198' r='5' fill='#E2504C' />
      <circle cx='114' cy='198' r='5' fill='#F5C451' />
      <circle cx='140' cy='192' r='5' fill='#E2504C' />
    </g>
  </svg>
);

const HollySprig: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox='0 0 80 40' aria-hidden='true'>
    <path d='M40 22 C30 6 14 8 4 14 C12 16 12 22 8 28 C18 24 22 30 24 36 C28 28 34 26 40 22 Z' fill='#2F7D55' />
    <path d='M40 22 C50 6 66 8 76 14 C68 16 68 22 72 28 C62 24 58 30 56 36 C52 28 46 26 40 22 Z' fill='#25694A' />
    <circle cx='36' cy='22' r='4.2' fill='#D63B36' />
    <circle cx='44' cy='22' r='4.2' fill='#E2504C' />
    <circle cx='40' cy='16' r='4.2' fill='#C8322E' />
  </svg>
);

const FAIRY_LIGHTS = Array.from({ length: 11 }, (_, i) => i);

export function HolidayCard({
  recipientName,
  signature,
  messages = DEFAULT_MESSAGES,
  copy: copyOverride,
  insideQuote = DEFAULT_INSIDE_QUOTE,
  labels: labelOverride,
  year: yearProp,
  phase: phaseProp,
  schedule,
  music: musicProp,
  loadFonts = true,
  position,
  container,
  storageKey = 'react-christmas-card',
  onOpen,
  onClose,
}: HolidayCardProps) {
  const dismissKey = `${storageKey}:dismissed`; // sessionStorage: corner hidden for this visit
  const openedKey = `${storageKey}:opened`; // sessionStorage: opened this visit; a new visit shows the "1" again

  // Read the calendar once per mount, so the card never switches version mid-visit.
  const [calendar] = useState(() => {
    const now = new Date();
    return { phase: getHolidayPhase(now, schedule), year: getGreetingYear(now) };
  });
  const phase = phaseProp ?? calendar.phase;
  const year = yearProp ?? calendar.year;
  const labels = { ...DEFAULT_LABELS, ...labelOverride };
  const name = displayName(recipientName);

  const [dismissed, setDismissed] = useState(() => safeGet(() => sessionStorage, dismissKey) === '1');
  const [openedBefore, setOpenedBefore] = useState(() => safeGet(() => sessionStorage, openedKey) === '1');
  const [stage, setStage] = useState<Stage>(0);
  const [closing, setClosing] = useState(false);
  const [message, setMessage] = useState(() => pickMessage(messages));

  const timers = useRef<number[]>([]);
  const restoreFocus = useRef(false);
  const cornerBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const clearTimers = useCallback(() => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const music = useCardMusic(musicProp?.src, {
    startAt: musicProp?.startAt,
    endAt: musicProp?.endAt,
    volume: musicProp?.volume,
    storageKey: `${storageKey}:muted`,
  });

  const open = useCallback(() => {
    if (loadFonts) injectFonts();
    music.start(); // inside the click handler, so the browser allows sound
    clearTimers();
    setClosing(false);
    setMessage(pickMessage(messages));
    if (!openedBefore) {
      safeSet(() => sessionStorage, openedKey, '1');
      setOpenedBefore(true);
    }
    onOpen?.();
    if (prefersReducedMotion()) {
      setStage(5);
      return;
    }
    setStage(1);
    for (const [s, ms] of STAGE_TIMES) {
      timers.current.push(window.setTimeout(() => setStage(s), ms));
    }
  }, [clearTimers, openedBefore, openedKey, messages, loadFonts, onOpen, music.start]);

  const close = useCallback(() => {
    clearTimers();
    music.stop();
    restoreFocus.current = true;
    onClose?.();
    if (prefersReducedMotion()) {
      setStage(0);
      return;
    }
    setClosing(true);
    timers.current.push(
      window.setTimeout(() => {
        setStage(0);
        setClosing(false);
      }, 420),
    );
  }, [clearTimers, onClose, music.stop]);

  // The corner button is unmounted while the card is open, so return focus once it is back.
  useEffect(() => {
    if (stage === 0 && restoreFocus.current) {
      restoreFocus.current = false;
      cornerBtnRef.current?.focus();
    }
  }, [stage]);

  const dismissCorner = (e: React.MouseEvent) => {
    e.stopPropagation();
    safeSet(() => sessionStorage, dismissKey, '1');
    setDismissed(true);
  };

  const isOpen = stage > 0;

  // Move focus into the dialog, trap Tab inside it, close on Escape.
  useEffect(() => {
    if (!isOpen) return undefined;
    closeBtnRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = Array.prototype.slice.call(dialogRef.current.querySelectorAll(FOCUSABLE)) as HTMLElement[];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, close]);

  // Lock page scroll behind the overlay.
  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const yearText = String(year);
  const yearDigits = useMemo(() => yearText.split(''), [yearText]);

  if (phase === 'hidden') return null;
  const copy = { ...DEFAULT_COPY[phase], ...copyOverride?.[phase] };
  const fill = (text: string) => fillYear(text, year);

  const cornerStyle = {
    '--hgc-right': px(position?.right),
    '--hgc-bottom': px(position?.bottom),
  } as React.CSSProperties;

  const corner = !dismissed && !isOpen && (
    <div className='hgc' style={cornerStyle}>
      <div className='hgc-corner'>
        <button
          ref={cornerBtnRef}
          type='button'
          className='hgc-corner__btn'
          onClick={open}
          aria-haspopup='dialog'
          aria-label={openedBefore ? labels.openSeenAria : labels.openNewAria}
        >
          <span className='hgc-corner__icon' aria-hidden='true'>
            <span className='hgc-corner__glow' />
            <CornerEnvelope />
            <span className='hgc-corner__spark hgc-corner__spark--1' />
            <span className='hgc-corner__spark hgc-corner__spark--2' />
            <span className='hgc-corner__spark hgc-corner__spark--3' />
            {!openedBefore && <span className='hgc-corner__badge'>1</span>}
          </span>
          <span className='hgc-corner__label' aria-hidden='true'>
            {openedBefore ? labels.cornerSeen : labels.cornerNew}
          </span>
        </button>
        <button type='button' className='hgc-corner__hide' onClick={dismissCorner} aria-label={labels.hideAria}>
          <svg viewBox='0 0 12 12' aria-hidden='true'>
            <path d='M3 3 L9 9 M9 3 L3 9' />
          </svg>
        </button>
      </div>
    </div>
  );

  const overlay = isOpen && (
    <div className='hgc'>
      <div
        className={`hgc-overlay hgc-stage-${stage}${closing ? ' hgc-closing' : ''}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <FestiveCanvas active={isOpen && !closing} fireworks={stage >= 5 && !closing} />
        <div
          ref={dialogRef}
          className='hgc-dialog'
          role='dialog'
          aria-modal='true'
          aria-labelledby='hgc-title'
          aria-describedby='hgc-body'
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          {musicProp?.src && (
            <button
              type='button'
              className='hgc-sound'
              onClick={music.toggleMute}
              aria-label={music.muted ? labels.unmuteAria : labels.muteAria}
              title={music.muted ? labels.unmuteAria : labels.muteAria}
            >
              <svg viewBox='0 0 24 24' aria-hidden='true'>
                <path className='hgc-sound__speaker' d='M4 9.5h3.5L12 5.5v13l-4.5-4H4z' />
                {music.muted ? (
                  <path d='M16 9.5l5 5M21 9.5l-5 5' />
                ) : (
                  <>
                    <path d='M15.5 9a4.2 4.2 0 0 1 0 6' />
                    <path d='M18 6.5a7.8 7.8 0 0 1 0 11' />
                  </>
                )}
              </svg>
            </button>
          )}
          <button ref={closeBtnRef} type='button' className='hgc-close' onClick={close} aria-label={labels.closeAria}>
            <svg viewBox='0 0 16 16' aria-hidden='true'>
              <path d='M4 4 L12 12 M12 4 L4 12' />
            </svg>
          </button>

          {/* Envelope: centred, flap opens, letter rises out */}
          <div className='hgc-envelope' aria-hidden='true'>
            <div className='hgc-envelope__back' />
            <div className='hgc-envelope__letter'>
              <span>{labels.letter}</span>
            </div>
            <div className='hgc-envelope__pocket' />
            <div className='hgc-envelope__flap' />
            <div className='hgc-envelope__seal' />
          </div>

          {/* Book: the cover swings open to reveal the message */}
          <div className='hgc-book'>
            <div className='hgc-page hgc-page--right'>
              <div className='hgc-lights' aria-hidden='true'>
                {FAIRY_LIGHTS.map((i) => (
                  <span key={i} className={`hgc-lights__bulb hgc-lights__bulb--${i % 4}`} />
                ))}
              </div>
              <h2 id='hgc-title' className='hgc-title'>
                <span className='hgc-title__script'>{fill(copy.headline)}</span>
                <span className='hgc-title__sub'>{fill(copy.subheadline)}</span>
                <span className='hgc-year' aria-label={yearText}>
                  {yearDigits.map((d, i) => (
                    <span
                      // Digits can repeat (2022), so the position is the key.
                      // eslint-disable-next-line react/no-array-index-key
                      key={i}
                      className='hgc-year__digit'
                      style={{ animationDelay: `${i * 90}ms` }}
                      aria-hidden='true'
                    >
                      {d}
                    </span>
                  ))}
                </span>
              </h2>
              <div id='hgc-body' className='hgc-body'>
                <p className='hgc-line hgc-line--salutation' style={{ transitionDelay: `${TEXT_START_MS}ms` }}>
                  {name ? labels.salutation(name) : fill(message.salutation)}
                </p>
                {message.lines.map((line, i) => (
                  <p key={line} className='hgc-line' style={{ transitionDelay: `${TEXT_START_MS + 250 + i * LINE_STEP_MS}ms` }}>
                    {fill(line)}
                  </p>
                ))}
                <p
                  className='hgc-line hgc-line--closing'
                  style={{ transitionDelay: `${TEXT_START_MS + 250 + message.lines.length * LINE_STEP_MS}ms` }}
                >
                  {fill(message.closing)}
                  {signature && <span className='hgc-signature'>{signature}</span>}
                </p>
              </div>
            </div>

            <div className='hgc-cover' aria-hidden='true'>
              <div className='hgc-cover__front'>
                <div className='hgc-cover__frame'>
                  <CoverArt />
                  <span className='hgc-cover__caption'>{fill(copy.coverCaption)}</span>
                </div>
              </div>
              <div className='hgc-cover__back'>
                <HollySprig className='hgc-inside__holly' />
                <p className='hgc-inside__quote'>
                  {insideQuote.map((line, i) => (
                    <span key={line}>
                      {i > 0 && <br />}
                      {fill(line)}
                    </span>
                  ))}
                </p>
                <div className='hgc-inside__ornament' />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const target = container ?? (typeof document !== 'undefined' ? document.body : null);

  return (
    <>
      {corner}
      {overlay && target && createPortal(overlay, target)}
    </>
  );
}

export default HolidayCard;
