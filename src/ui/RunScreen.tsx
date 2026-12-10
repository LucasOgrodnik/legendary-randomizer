import { useRef, type Dispatch, type SetStateAction } from 'react';
import { ALL_SETS, type PlayerCount } from '../data';
import type { RerollTarget, Setup } from '../generator/generate';
import { entryFromSetup, upsertEntry, useHistory, type GameResult } from './history';
import { navigate } from './nav';
import { ScreenHeader } from './ScreenHeader';
import { SetupView } from './SetupView';
import type { Settings } from './storage';

const PLAYER_COUNTS: PlayerCount[] = [1, 2, 3, 4, 5];

interface Props {
  settings: Settings;
  setSettings: Dispatch<SetStateAction<Settings>>;
  setup?: Setup;
  error?: string;
  loggedId?: string;
  setLoggedId: (id: string) => void;
  onDraw: () => void;
  onReroll: (target: RerollTarget) => void;
}

export function RunScreen({ settings, setSettings, setup, error, loggedId, setLoggedId, onDraw, onReroll }: Props) {
  const toggleSet = (id: string) =>
    setSettings((s) => ({
      ...s,
      setIds: s.setIds.includes(id) ? s.setIds.filter((x) => x !== id) : [...s.setIds, id],
    }));

  const stale = setup && setup.players !== settings.players;

  return (
    <>
      <ScreenHeader title="New Run" />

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

      <button className="draw" onClick={onDraw}>
        {setup ? 'New setup' : 'Generate setup'}
      </button>

      {error && <p className="error">{error}</p>}
      {stale && <p className="hint">Player count changed: generate a new setup.</p>}
      {setup && (
        <>
          <SetupView setup={setup} onReroll={onReroll} />
          <LogGame setup={setup} loggedId={loggedId} setLoggedId={setLoggedId} />
        </>
      )}
    </>
  );
}

function LogGame({ setup, loggedId, setLoggedId }: { setup: Setup; loggedId?: string; setLoggedId: (id: string) => void }) {
  const history = useHistory();
  const logged = loggedId ? history.find((e) => e.id === loggedId) : undefined;
  const dialog = useRef<HTMLDialogElement>(null);

  const log = (result: GameResult) => {
    const entry = logged ? { ...logged, result } : entryFromSetup(setup, result);
    try {
      upsertEntry(entry);
      setLoggedId(entry.id);
      dialog.current?.close();
      navigate('history', { replace: true });
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <section className="log-game">
      <button className="game-over" onClick={() => dialog.current?.showModal()}>
        Game over
      </button>
      {logged && <p className="log-status">✓ Saved in History ({logged.result === 'win' ? 'Heroes won' : 'Mastermind won'})</p>}

      <dialog
        ref={dialog}
        className="modal"
        aria-labelledby="game-over-title"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <h3 id="game-over-title">Who won?</h3>
        <div className="result-buttons">
          <button className={`win ${logged?.result === 'win' ? 'active' : ''}`} onClick={() => log('win')}>
            Heroes win
          </button>
          <button className={`loss ${logged?.result === 'loss' ? 'active' : ''}`} onClick={() => log('loss')}>
            Mastermind wins
          </button>
        </div>
        <button className="small-btn" onClick={() => dialog.current?.close()}>
          Cancel
        </button>
      </dialog>
    </section>
  );
}
