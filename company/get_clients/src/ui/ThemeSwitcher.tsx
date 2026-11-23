import type { ThemeState } from './theme';

interface Props {
  theme: ThemeState;
  onToggleFamily: () => void;
  onToggleMode: () => void;
}

export function ThemeSwitcher({ theme, onToggleFamily, onToggleMode }: Props) {
  return (
    <div className="themebar" aria-label="Appearance">
      <button className="btn ghost" onClick={onToggleFamily} title="Switch between Hybrid and Screenshot clone">
        Look: {theme.family === 'hybrid' ? 'Hybrid' : 'Screenshot'}
      </button>
      <button className="btn ghost" onClick={onToggleMode} title="Switch dark and light mode">
        Mode: {theme.mode === 'dark' ? 'Dark' : 'Light'}
      </button>
    </div>
  );
}
