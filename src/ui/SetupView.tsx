import type { RerollTarget, Pick, Setup } from '../generator/generate';
import { STARTING_KNIGHTS, STARTING_PAWNS } from '../generator/rules';

interface Props {
  setup: Setup;
  onReroll: (target: RerollTarget) => void;
}

export function SetupView({ setup, onReroll }: Props) {
  const { counts } = setup;
  return (
    <div className="result">
      <Card title="Mastermind" accent="mastermind">
        <Row name={setup.mastermind.name} onReroll={() => onReroll({ kind: 'mastermind' })} />
      </Card>

      <Card title="Scheme" accent="scheme">
        <Row name={setup.scheme.name} onReroll={() => onReroll({ kind: 'scheme' })} />
      </Card>

      <Card title={`Villain Groups (${setup.villainGroups.length})`} accent="villain">
        <PickList picks={setup.villainGroups} onReroll={(id) => onReroll({ kind: 'villainGroups', id })} />
      </Card>

      {setup.sideDeck && (
        <Card
          title={`${setup.sideDeck.name} deck (${setup.sideDeck.villainGroups.length} groups + ${setup.sideDeck.bystanders} Bystanders)`}
          accent="villain"
        >
          <PickList
            picks={setup.sideDeck.villainGroups}
            onReroll={(id) => onReroll({ kind: 'sideVillainGroups', id })}
          />
        </Card>
      )}

      <Card title={henchmenTitle(setup)} accent="villain">
        <PickList picks={setup.henchmen} onReroll={(id) => onReroll({ kind: 'henchmen', id })} />
      </Card>

      <Card title={`Heroes (${setup.heroes.length} × ${counts.cardsPerHero} cards)`} accent="hero">
        <PickList picks={setup.heroes} onReroll={(id) => onReroll({ kind: 'heroes', id })} />
      </Card>

      <Card title="Setup" accent="neutral">
        <dl className="counts">
          <dt>Scheme Twists</dt><dd>{counts.twists ?? 'see card'}</dd>
          <dt>Bystanders (Villain Deck)</dt><dd>{counts.bystanders}</dd>
          <dt>Master Strikes</dt><dd>{counts.masterStrikes}</dd>
          {counts.wounds !== undefined && (<><dt>Wounds</dt><dd>{counts.wounds}</dd></>)}
          <dt>Starting deck (each player)</dt><dd>{STARTING_PAWNS} Pawns + {STARTING_KNIGHTS} Knights</dd>
        </dl>
        {setup.notes.length > 0 && (
          <ul className="notes">
            {setup.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function henchmenTitle({ henchmen, counts }: Setup) {
  if (counts.henchmenInCity > 0) {
    return `Henchmen (${counts.henchmanCardsPerGroup} in deck + ${counts.henchmenInCity} in city)`;
  }
  return `Henchmen (${henchmen.length} × ${counts.henchmanCardsPerGroup} cards)`;
}

function Card({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <section className={`card ${accent}`}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function PickList<T extends { id: string; name: string }>({
  picks,
  onReroll,
}: {
  picks: Pick<T>[];
  onReroll: (id: string) => void;
}) {
  return (
    <ul className="picks">
      {picks.map((p) => (
        <li key={p.item.id}>
          <Row name={p.item.name} requiredBy={p.requiredBy} onReroll={() => onReroll(p.item.id)} />
        </li>
      ))}
    </ul>
  );
}

function Row({ name, requiredBy, onReroll }: { name: string; requiredBy?: string; onReroll: () => void }) {
  return (
    <div className="row">
      <div>
        <span className="name">{name}</span>
        {requiredBy && <span className="tag">{requiredBy}</span>}
      </div>
      {!requiredBy && (
        <button className="reroll" onClick={onReroll} aria-label={`Reroll ${name}`} title="Reroll">
          ↻
        </button>
      )}
    </div>
  );
}
