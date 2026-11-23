export interface ThemeState {
  family: 'hybrid' | 'screenshot';
  mode: 'dark' | 'light';
}

export type ThemeAction =
  | { type: 'INIT' }
  | { type: 'TOGGLE_FAMILY' }
  | { type: 'TOGGLE_MODE' }
  | { type: 'RESTORE'; value: ThemeState };

export const initialTheme: ThemeState = { family: 'hybrid', mode: 'dark' };

export function themeReducer(state: ThemeState, action: ThemeAction): ThemeState {
  switch (action.type) {
    case 'TOGGLE_FAMILY':
      return { ...state, family: state.family === 'hybrid' ? 'screenshot' : 'hybrid' };
    case 'TOGGLE_MODE':
      return { ...state, mode: state.mode === 'dark' ? 'light' : 'dark' };
    case 'RESTORE':
      return action.value;
    default:
      return state;
  }
}
