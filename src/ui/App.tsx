import { useEffect, useState } from 'react';
import { ALL_SETS } from '../data';
import { generateSetup, reroll, SetupError, type RerollTarget, type Setup } from '../generator/generate';
import { HistoryScreen } from './HistoryScreen';
import type { HistoryEntry } from './history';
import { HomeScreen } from './HomeScreen';
import { navigate, useRoute } from './nav';
import { RunScreen } from './RunScreen';
import { load, rebuildSetup, save, type Settings } from './storage';

export function App() {
  const route = useRoute();
  const [initial] = useState(load);
  const [settings, setSettings] = useState<Settings>(initial.settings);
  const [setup, setSetup] = useState<Setup | undefined>(initial.setup);
  const [error, setError] = useState<string>();
  /** History entry already logged for the setup on screen (so it is updated, not duplicated). */
  const [loggedId, setLoggedId] = useState<string>();

  useEffect(() => save(settings, setup), [settings, setup]);

  const run = (fn: () => Setup) => {
    try {
      setSetup(fn());
      setLoggedId(undefined);
      setError(undefined);
    } catch (e) {
      setError(e instanceof SetupError ? e.message : String(e));
    }
  };

  const draw = () => run(() => generateSetup({ ...settings, catalogue: ALL_SETS }));
  const onReroll = (target: RerollTarget) => setup && run(() => reroll(setup, target, ALL_SETS));

  const openEntry = (entry: HistoryEntry) => {
    const s: Settings = { players: entry.players, setIds: entry.setIds };
    try {
      setSetup(rebuildSetup(s, entry.keep));
      setSettings(s);
      setLoggedId(entry.id);
      setError(undefined);
      navigate('run');
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="app">
      {route === 'home' && <HomeScreen hasRun={!!setup} />}
      {route === 'run' && (
        <RunScreen
          settings={settings}
          setSettings={setSettings}
          setup={setup}
          error={error}
          loggedId={loggedId}
          setLoggedId={setLoggedId}
          onDraw={draw}
          onReroll={onReroll}
        />
      )}
      {route === 'history' && <HistoryScreen onOpen={openEntry} />}
    </div>
  );
}
