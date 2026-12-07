import { useRef, type CSSProperties, type ReactNode } from 'react';
import type { RerollTarget, Pick, Setup } from '../generator/generate';
import { STARTING_KNIGHTS, STARTING_PAWNS } from '../generator/rules';
import { artFor, type CardKind } from './art';
import { clearCustomArt, setCustomArt, useCustomArt } from './customArt';
import { Emblem } from './Emblem';

interface Props {
  setup: Setup;
  onReroll: (target: RerollTarget) => void;
}

export function SetupView({ setup, onReroll }: Props) {
  const { counts } = setup;
  return (
    <div className="result">
      <div className="villains-row">
        <GameCard
          kind="mastermind"
          id={setup.mastermind.id}
          name={setup.mastermind.name}
          label="Mastermind"
          size="big"
          onReroll={() => onReroll({ kind: 'mastermind' })}
        />
        <GameCard
          kind="scheme"
          id={setup.scheme.id}
          name={setup.scheme.name}
          label="Scheme"
          size="big"
          extra={`${counts.twists ?? '?'} Scheme Twists`}
          onReroll={() => onReroll({ kind: 'scheme' })}
        />
      </div>

      <Section title="Villain Groups" count={setup.villainGroups.length} accent="villain">
        <CardGrid kind="villain" picks={setup.villainGroups} onReroll={(id) => onReroll({ kind: 'villainGroups', id })} />
      </Section>

      {setup.sideDeck && (
        <Section
          title={`${setup.sideDeck.name} deck`}
          count={`${setup.sideDeck.villainGroups.length} groups + ${setup.sideDeck.bystanders} Bystanders`}
          accent="villain"
        >
          <CardGrid
            kind="villain"
            picks={setup.sideDeck.villainGroups}
            onReroll={(id) => onReroll({ kind: 'sideVillainGroups', id })}
          />
        </Section>
      )}

      <Section title="Henchmen" count={henchmenCount(setup)} accent="henchmen">
        <CardGrid kind="henchmen" picks={setup.henchmen} onReroll={(id) => onReroll({ kind: 'henchmen', id })} />
      </Section>

      <Section title="Heroes" count={`${setup.heroes.length} × ${counts.cardsPerHero} cards`} accent="hero">
        <CardGrid
          kind="hero"
          picks={setup.heroes}
          extra={(h) => (h.transformed ? '+ Transformed' : undefined)}
          onReroll={(id) => onReroll({ kind: 'heroes', id })}
        />
      </Section>

      <Section title="Setup" accent="neutral">
        <div className="stats">
          <Stat value={counts.twists ?? '?'} label="Scheme Twists" />
          <Stat value={counts.bystanders} label="Bystanders" />
          <Stat value={counts.masterStrikes} label="Master Strikes" />
          {counts.wounds !== undefined && <Stat value={counts.wounds} label="Wounds" />}
        </div>
        <p className="deck">
          Starting deck (each player): <b>{STARTING_PAWNS} Pawns + {STARTING_KNIGHTS} Knights</b>
        </p>
        {setup.notes.length > 0 && (
          <ul className="notes">
            {setup.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

function henchmenCount({ henchmen, counts }: Setup) {
  if (counts.henchmenInCity > 0) return `${counts.henchmanCardsPerGroup} in deck + ${counts.henchmenInCity} in city`;
  return `${henchmen.length} × ${counts.henchmanCardsPerGroup} cards`;
}

function Section({
  title,
  count,
  accent,
  children,
}: {
  title: string;
  count?: ReactNode;
  accent: string;
  children: ReactNode;
}) {
  return (
    <section className={`section ${accent}`}>
      <h3 className="caption">
        {title}
        {count !== undefined && <span className="count">{count}</span>}
      </h3>
      {children}
    </section>
  );
}

function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function CardGrid<T extends { id: string; name: string }>({
  kind,
  picks,
  extra,
  onReroll,
}: {
  kind: CardKind;
  picks: Pick<T>[];
  extra?: (item: T) => string | undefined;
  onReroll: (id: string) => void;
}) {
  return (
    <ul className="grid">
      {picks.map((p) => (
        <li key={p.item.id}>
          <GameCard
            kind={kind}
            id={p.item.id}
            name={p.item.name}
            requiredBy={p.requiredBy}
            extra={extra?.(p.item)}
            onReroll={() => onReroll(p.item.id)}
          />
        </li>
      ))}
    </ul>
  );
}

function GameCard({
  kind,
  id,
  name,
  label,
  requiredBy,
  extra,
  size,
  onReroll,
}: {
  kind: CardKind;
  id: string;
  name: string;
  label?: string;
  requiredBy?: string;
  extra?: string;
  size?: 'big';
  onReroll: () => void;
}) {
  const art = artFor(id, kind);
  const photo = useCustomArt(id);
  const fileInput = useRef<HTMLInputElement>(null);
  const style = { '--c1': art.c1, '--c2': art.c2 } as CSSProperties;

  const onPhoto = () => {
    if (photo) {
      if (confirm(`Remove your picture for ${name}?`)) clearCustomArt(id);
    } else {
      fileInput.current?.click();
    }
  };

  return (
    <article className={`game-card ${kind} ${size ?? ''} ${photo ? 'has-photo' : ''}`} style={style}>
      <div className="art">
        {photo ? <img src={photo} alt="" /> : <Emblem name={art.emblem} className="emblem" />}
      </div>
      {label && <span className="kind-label">{label}</span>}
      {requiredBy && <span className="ribbon">{requiredBy}</span>}
      <div className="banner">
        <span className="card-name">{name}</span>
        {extra && <span className="card-extra">{extra}</span>}
      </div>
      <button
        className="icon-btn photo-btn"
        onClick={onPhoto}
        aria-label={photo ? `Remove picture of ${name}` : `Add a picture of ${name}`}
        title={photo ? 'Remove picture' : 'Add picture'}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M9 4 7.2 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.2L15 4zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
        </svg>
      </button>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            await setCustomArt(id, file);
          } catch (err) {
            alert(err instanceof Error ? err.message : String(err));
          }
        }}
      />
      {!requiredBy && (
        <button className="icon-btn reroll" onClick={onReroll} aria-label={`Reroll ${name}`} title="Reroll">
          ↻
        </button>
      )}
    </article>
  );
}
