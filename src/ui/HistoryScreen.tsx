import { useEffect, useRef, useState } from 'react';
import { artFor } from './art';
import { exportBackup, importBackup } from './backup';
import { Emblem } from './Emblem';
import { removeEntry, upsertEntry, useHistory, type HistoryEntry } from './history';
import { requestPersistentStorage } from './persist';
import { ScreenHeader } from './ScreenHeader';

export function HistoryScreen({ onOpen }: { onOpen: (entry: HistoryEntry) => void }) {
  const history = useHistory();
  const wins = history.filter((e) => e.result === 'win').length;
  const losses = history.filter((e) => e.result === 'loss').length;
  const rate = wins + losses > 0 ? Math.round((wins / (wins + losses)) * 100) : undefined;

  return (
    <>
      <ScreenHeader title="History" />

      <div className="stats">
        <Stat value={history.length} label="Games" />
        <Stat value={wins} label="Heroes won" />
        <Stat value={rate === undefined ? '–' : `${rate}%`} label="Win rate" />
      </div>

      {history.length === 0 ? (
        <p className="empty">No game yet. After a run, tap the result under the setup to log it here.</p>
      ) : (
        <ul className="history-list">
          {history.map((e) => (
            <HistoryItem key={e.id} entry={e} onOpen={() => onOpen(e)} />
          ))}
        </ul>
      )}

      <BackupPanel />
    </>
  );
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

const DATE = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

function HistoryItem({ entry, onOpen }: { entry: HistoryEntry; onOpen: () => void }) {
  const art = artFor(entry.keep.mastermind ?? '', 'mastermind');
  const style = { '--c1': art.c1, '--c2': art.c2 } as React.CSSProperties;

  const toggleResult = () => upsertEntry({ ...entry, result: entry.result === 'win' ? 'loss' : 'win' });
  const remove = () => confirm('Delete this game from History?') && removeEntry(entry.id);

  return (
    <li className="history-item" style={style}>
      <div className="history-emblem">
        <Emblem name={art.emblem} />
      </div>
      <div className="history-body">
        <div className="history-meta">
          {DATE.format(new Date(entry.date))} · {entry.players} player{entry.players === 1 ? '' : 's'}
        </div>
        <div className="history-title">{entry.names.mastermind}</div>
        <div className="history-scheme">{entry.names.scheme}</div>
        <div className="history-heroes">{entry.names.heroes.join(' · ')}</div>
        <div className="history-actions">
          <button className={`badge ${entry.result ?? 'none'}`} onClick={toggleResult} title="Change result">
            {entry.result === 'win' ? 'Heroes won' : entry.result === 'loss' ? 'Mastermind won' : 'No result'}
          </button>
          <button className="small-btn" onClick={onOpen}>
            Open
          </button>
          <button className="small-btn danger" onClick={remove} aria-label="Delete game">
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}

function BackupPanel() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string>();
  const [persistent, setPersistent] = useState<boolean>();

  useEffect(() => {
    requestPersistentStorage().then(setPersistent);
  }, []);

  return (
    <section className="panel backup">
      <h2>Backup</h2>
      <p className="backup-text">
        History and card pictures are stored only on this device. Export a backup file to keep them safe or to move
        them to another phone.
      </p>
      <div className="backup-buttons">
        <button className="small-btn" onClick={() => exportBackup().catch((e) => setMessage(String(e)))}>
          Export backup
        </button>
        <button className="small-btn" onClick={() => fileInput.current?.click()}>
          Import backup
        </button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            setMessage(await importBackup(file));
          } catch (err) {
            setMessage(err instanceof Error ? err.message : String(err));
          }
        }}
      />
      {message && <p className="backup-message">{message}</p>}
      {persistent !== undefined && (
        <p className="backup-status">
          {persistent
            ? '✓ Persistent storage: the browser will not clear this data to free space.'
            : 'Storage is not marked persistent by this browser: add the app to your home screen and export backups regularly.'}
        </p>
      )}
    </section>
  );
}
