import { useHistory } from './history';
import { navigate } from './nav';

export function HomeScreen({ hasRun }: { hasRun: boolean }) {
  const games = useHistory().length;
  return (
    <div className="home">
      <header className="top">
        <h1>
          Legendary <span>Randomizer</span>
        </h1>
        <p className="subtitle">Universe: Legendary DC</p>
      </header>

      <nav className="menu">
        <button className="menu-btn run" onClick={() => navigate('run')}>
          <span className="menu-title">New Run</span>
          <span className="menu-sub">{hasRun ? 'Draw a setup or resume the last one' : 'Draw a random setup'}</span>
        </button>
        <button className="menu-btn history" onClick={() => navigate('history')}>
          <span className="menu-title">History</span>
          <span className="menu-sub">
            {games === 0 ? 'No game logged yet' : `${games} game${games === 1 ? '' : 's'} logged`}
          </span>
        </button>
        <button className="menu-btn universe" disabled aria-disabled="true">
          <span className="menu-title">Change Universe</span>
          <span className="menu-sub">Coming soon: more Legendary boxes</span>
        </button>
      </nav>
    </div>
  );
}
