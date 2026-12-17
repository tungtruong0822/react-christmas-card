import { useCallback, useEffect, useRef, useState } from 'react';

// Background music for the greeting card.
// - Starts only from the envelope click (a user gesture), so browsers allow it; never on page load.
// - Fades in softly, loops, fades out when the card closes, pauses while the tab is hidden.
// - The mute choice is remembered in localStorage.
// - The file is fetched the first time the card opens, not before.
// - Optional loop window (startAt/endAt, seconds) skips silence at the start and end of the file.

const DEFAULT_VOLUME = 0.35;
const FADE_IN_MS = 1500;
const FADE_OUT_MS = 400;
const FADE_STEP_MS = 40;

function readMuted(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeMuted(key: string, muted: boolean) {
  try {
    localStorage.setItem(key, muted ? '1' : '0');
  } catch {
    // Storage disabled: the choice just is not remembered.
  }
}

function playQuietly(audio: HTMLAudioElement) {
  const result = audio.play();
  // Blocked or failed playback stays silent; the card works without music.
  if (result && typeof result.catch === 'function') result.catch(() => undefined);
}

export interface CardMusicOptions {
  startAt?: number; // first second to play, and where each loop restarts
  endAt?: number; // jump back to startAt from here (defaults to the end of the file)
  volume?: number; // 0..1, default 0.35
  storageKey: string; // localStorage key that remembers the mute choice
}

// With no src the hook is inert: start/stop do nothing and the card shows no sound button.
export default function useCardMusic(
  src: string | undefined,
  { startAt = 0, endAt, volume = DEFAULT_VOLUME, storageKey }: CardMusicOptions,
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const wantedRef = useRef(false); // the card is open and wants music
  const [muted, setMuted] = useState(() => readMuted(storageKey));
  const mutedRef = useRef(muted);

  const stopFade = useCallback(() => {
    if (fadeRef.current !== null) {
      window.clearInterval(fadeRef.current);
      fadeRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (target: number, ms: number, done?: () => void) => {
      const audio = audioRef.current;
      if (!audio) return;
      stopFade();
      const from = audio.volume;
      const startedAt = Date.now();
      fadeRef.current = window.setInterval(() => {
        const k = Math.min(1, (Date.now() - startedAt) / ms);
        audio.volume = from + (target - from) * k;
        if (k >= 1) {
          stopFade();
          if (done) done();
        }
      }, FADE_STEP_MS);
    },
    [stopFade],
  );

  const play = useCallback(() => {
    if (!src) return;
    let audio = audioRef.current;
    if (!audio) {
      const el = new Audio(src);
      // Loop by hand so each round restarts at startAt, not at 0:00.
      const restart = () => {
        el.currentTime = startAt;
        playQuietly(el);
      };
      el.addEventListener('ended', restart);
      if (endAt !== undefined) {
        el.addEventListener('timeupdate', () => {
          if (el.currentTime >= endAt) restart();
        });
      }
      audioRef.current = el;
      audio = el;
    }
    if (audio.currentTime < startAt) audio.currentTime = startAt;
    audio.volume = 0;
    playQuietly(audio);
    fadeTo(volume, FADE_IN_MS);
  }, [src, startAt, endAt, volume, fadeTo]);

  // Call from the click that opens the card.
  const start = useCallback(() => {
    wantedRef.current = true;
    if (!mutedRef.current) play();
  }, [play]);

  // Call when the card closes; the next open starts the track from the beginning.
  const stop = useCallback(() => {
    wantedRef.current = false;
    const audio = audioRef.current;
    if (!audio) return;
    fadeTo(0, FADE_OUT_MS, () => {
      audio.pause();
      audio.currentTime = startAt;
    });
  }, [fadeTo, startAt]);

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    writeMuted(storageKey, next);
    const audio = audioRef.current;
    if (next) {
      if (audio) fadeTo(0, FADE_OUT_MS, () => audio.pause());
    } else if (wantedRef.current) {
      play();
    }
  }, [fadeTo, play, storageKey]);

  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) audio.pause();
      else if (wantedRef.current && !mutedRef.current) playQuietly(audio);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      stopFade();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
      audioRef.current = null;
    };
  }, [stopFade]);

  return { muted, toggleMute, start, stop };
}
