import type { RerollTarget, Pick, Setup } from '../generator/generate';

interface Props {
  setup: Setup;
  onReroll: (target: RerollTarget) => void;
}

export function SetupView({ setup, onReroll }: Props) {
  const { counts } = setup;
  return (
    <div className="result">
      <Card title="Cerveau" accent="mastermind">
        <Row name={setup.mastermind.name} onReroll={() => onReroll({ kind: 'mastermind' })} />
      </Card>

      <Card title="Manigance" accent="scheme">
        <Row name={setup.scheme.name} onReroll={() => onReroll({ kind: 'scheme' })} />
      </Card>

      <Card title={`Vilains (${setup.villainGroups.length})`} accent="villain">
        <PickList picks={setup.villainGroups} onReroll={(id) => onReroll({ kind: 'villainGroups', id })} />
      </Card>

      <Card title={`Sbires (${setup.henchmen.length} × ${counts.henchmanCardsPerGroup} cartes)`} accent="villain">
        <PickList picks={setup.henchmen} onReroll={(id) => onReroll({ kind: 'henchmen', id })} />
      </Card>

      <Card title={`Héros (${setup.heroes.length})`} accent="hero">
        <PickList picks={setup.heroes} onReroll={(id) => onReroll({ kind: 'heroes', id })} />
      </Card>

      <Card title="Mise en place" accent="neutral">
        <dl className="counts">
          <dt>Rebondissements</dt><dd>{counts.twists}</dd>
          <dt>Témoins (paquet Vilains)</dt><dd>{counts.bystanders}</dd>
          <dt>Coups du Cerveau</dt><dd>{counts.masterStrikes}</dd>
          <dt>Blessures</dt><dd>{counts.wounds}</dd>
          <dt>Agents du S.H.I.E.L.D.</dt><dd>{counts.shieldOfficers}</dd>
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
        <button className="reroll" onClick={onReroll} aria-label={`Relancer ${name}`} title="Relancer">
          ↻
        </button>
      )}
    </div>
  );
}
