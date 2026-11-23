import { useCallback, useEffect, useReducer, useState } from 'react';
import { Dashboard } from './ui/Dashboard';
import { ManagerChat } from './ui/ManagerChat';
import { ThemeSwitcher } from './ui/ThemeSwitcher';
import { initialTheme, themeReducer } from './ui/theme';
import type { AppEvent, Lead, StoreStats, WorkerStatus } from './lib/types';

const STORAGE_KEY = 'runkilo-outreach-theme';

export function App() {
  const [theme, dispatch] = useReducer(themeReducer, initialTheme);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<StoreStats | null>(null);
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [workers, setWorkers] = useState<WorkerStatus[]>([]);

  const refresh = useCallback(async () => {
    const [l, s, e, w] = await Promise.all([
      fetch('/api/leads'), fetch('/api/stats'), fetch('/api/events'), fetch('/api/workers'),
    ]);
    setLeads(await l.json());
    setStats(await s.json());
    setEvents(await e.json());
    setWorkers(await w.json());
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { dispatch({ type: 'RESTORE', value: JSON.parse(saved) }); } catch { /* ignore bad saved theme */ }
    }
    void refresh();
  }, [refresh]);

  useEffect(() => {
    document.documentElement.dataset.family = theme.family;
    document.documentElement.dataset.mode = theme.mode;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
  }, [theme]);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">Run<span>Kilo</span> Outreach</div>
        <ThemeSwitcher
          theme={theme}
          onToggleFamily={() => dispatch({ type: 'TOGGLE_FAMILY' })}
          onToggleMode={() => dispatch({ type: 'TOGGLE_MODE' })}
        />
        <div className="sidebar-foot">Internal tool · RunKilo UG<br />Frankfurt + 50 km</div>
      </aside>
      {stats ? <Dashboard leads={leads} stats={stats} events={events} workers={workers} onRefresh={() => void refresh()} /> : <main className="main">Loading…</main>}
      <ManagerChat onAction={() => void refresh()} />
    </div>
  );
}
