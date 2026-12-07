import { useEffect, useState } from 'react';
import { ALL_SETS, type PlayerCount } from '../data';
import { generateSetup, reroll, SetupError, type RerollTarget, type Setup } from '../generator/generate';
import { SetupView } from './SetupView';
import { load, save, type Settings } from './storage';

const PLAYER_COUNTS: PlayerCount[] = [1, 2, 3, 4, 5];

export function App() {
  const [initial] = useState(load);
  const [settings, setSettings] = useState<Settings>(initial.settings);
  const [setup, setSetup] = useState<Setup | undefined>(initial.setup);
  const [error, setError] = useState<string>();

  useEffect(() => save(settings, setup), [settings, setup]);

  const run = (fn: () => Setup) => {
    try {
      setSetup(fn());
      setError(undefined);
    } catch (e) {
      setError(e instanceof SetupError ? e.message : String(e));
    }
  };

  const draw = () => run(() => generateSetup({ ...settings, catalogue: ALL_SETS }));
  const onReroll = (target: RerollTarget) => setup && run(() => reroll(setup, target, ALL_SETS));

  const toggleSet = (id: string) =>
    setSettings((s) => ({
      ...s,
      setIds: s.setIds.includes(id) ? s.setIds.filter((x) => x !== id) : [...s.setIds, id],
    }));

  const stale = setup && setup.players !== settings.players;

  return (
    <div className="app">
      <header className="top">
        <h1>
          Legendary <span>Randomizer</span>
        </h1>
        <p className="subtitle">Random setup generator for Legendary DC</p>
      </header>

      <section className="panel">
        <h2>Players</h2>
        <div className="segmented" role="radiogroup" aria-label="Number of players">
          {PLAYER_COUNTS.map((n) => (
            <button
              key={n}
              role="radio"
              aria-checked={settings.players === n}
              className={settings.players === n ? 'active' : ''}
              onClick={() => setSettings((s) => ({ ...s, players: n }))}
            >
              {n}
            </button>
          ))}
        </div>

        <h2>Sets</h2>
        <div className="sets">
          {ALL_SETS.map((s) => (
            <label key={s.id} className="check">
              <input type="checkbox" checked={settings.setIds.includes(s.id)} onChange={() => toggleSet(s.id)} />
              {s.name}
            </label>
          ))}
        </div>
      </section>

      <button className="draw" onClick={draw}>
        {setup ? 'New setup' : 'Generate setup'}
      </button>

      {error && <p className="error">{error}</p>}
      {stale && <p className="hint">Player count changed: generate a new setup.</p>}
      {setup && <SetupView setup={setup} onReroll={onReroll} />}
    </div>
  );
}
