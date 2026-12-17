import { useEffect, useState } from 'react';
import { ChristmasCard, type HolidayPhase } from '../src';

const STORAGE_KEY = 'react-christmas-card-demo';

export function App() {
  const [name, setName] = useState('Jane Doe');
  const [signature, setSignature] = useState('The Acme Team');
  const [phase, setPhase] = useState<HolidayPhase | 'auto'>('christmas');
  const [musicSrc, setMusicSrc] = useState<string>();
  const [startAt, setStartAt] = useState(0);
  // Remount the card after a reset so it re-reads browser storage.
  const [mountKey, setMountKey] = useState(0);

  useEffect(() => () => {
    if (musicSrc) URL.revokeObjectURL(musicSrc);
  }, [musicSrc]);

  const resetVisit = () => {
    for (const k of ['dismissed', 'opened']) sessionStorage.removeItem(`${STORAGE_KEY}:${k}`);
    setMountKey((k) => k + 1);
  };

  return (
    <main className='demo'>
      <header>
        <h1>react-christmas-card</h1>
        <p>
          An animated Christmas &amp; New Year card for React. Click the envelope in the bottom-right corner to open
          it.
        </p>
      </header>

      <section className='demo-panel' aria-label='Card settings'>
        <label>
          Recipient name
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder='Leave empty for a generic greeting' />
        </label>
        <label>
          Signature
          <input value={signature} onChange={(e) => setSignature(e.target.value)} />
        </label>
        <label>
          Version
          <select value={phase} onChange={(e) => setPhase(e.target.value as HolidayPhase | 'auto')}>
            <option value='christmas'>Christmas</option>
            <option value='new-year'>New Year</option>
            <option value='auto'>By today's date (hidden outside 1 Dec - 8 Jan)</option>
          </select>
        </label>
        <label>
          Music (optional, your own file)
          <input
            type='file'
            accept='audio/*'
            onChange={(e) => {
              const file = e.target.files?.[0];
              setMusicSrc(file ? URL.createObjectURL(file) : undefined);
            }}
          />
        </label>
        <label>
          Start music at (seconds)
          <input type='number' min={0} step={0.5} value={startAt} onChange={(e) => setStartAt(Number(e.target.value) || 0)} />
        </label>
        <button type='button' onClick={resetVisit}>
          Reset visit (bring back the corner card and the "1")
        </button>
      </section>

      <pre className='demo-code'>{`import { ChristmasCard } from 'react-christmas-card';
import 'react-christmas-card/style.css';

<ChristmasCard
  recipientName=${JSON.stringify(name)}
  signature=${JSON.stringify(signature)}${phase === 'auto' ? '' : `\n  phase="${phase}"`}${
    musicSrc ? `\n  music={{ src: '/your-song.mp3', startAt: ${startAt} }}` : ''
  }
/>`}</pre>

      <ChristmasCard
        key={mountKey}
        recipientName={name}
        signature={signature}
        phase={phase === 'auto' ? undefined : phase}
        music={musicSrc ? { src: musicSrc, startAt } : undefined}
        storageKey={STORAGE_KEY}
      />
    </main>
  );
}
