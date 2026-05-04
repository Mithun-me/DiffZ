import { createContext, useContext, useReducer, ReactNode } from 'react';
import type { FileData, DiffResult, DiffOptions, HistoryEntry, DiffSearchState, DiffNavigationState } from '../types';

interface DiffState {
  originalFile: FileData | null;
  modifiedFile: FileData | null;
  diffResult: DiffResult | null;
  isComparing: boolean;
  options: DiffOptions;
  history: HistoryEntry[];
  search: DiffSearchState;
  navigation: DiffNavigationState;
}

type DiffAction =
  | { type: 'SET_ORIGINAL'; payload: FileData }
  | { type: 'SET_MODIFIED'; payload: FileData }
  | { type: 'SET_DIFF_RESULT'; payload: DiffResult }
  | { type: 'SET_COMPARING'; payload: boolean }
  | { type: 'UPDATE_OPTIONS'; payload: Partial<DiffOptions> }
  | { type: 'ADD_HISTORY'; payload: HistoryEntry }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'UPDATE_SEARCH'; payload: Partial<DiffSearchState> }
  | { type: 'UPDATE_NAVIGATION'; payload: Partial<DiffNavigationState> }
  | { type: 'RESET' };

const initialSearch: DiffSearchState = {
  query: '',
  isOpen: false,
  currentMatch: 0,
  totalMatches: 0,
  changesOnly: false,
};

const initialNavigation: DiffNavigationState = {
  currentHunkIndex: 0,
  totalHunks: 0,
};

const initialState: DiffState = {
  originalFile: null,
  modifiedFile: null,
  diffResult: null,
  isComparing: false,
  options: {
    ignoreWhitespace: false,
    ignoreCase: false,
    contextLines: 3,
    viewMode: 'monaco',
    lineWrap: false,
  },
  history: JSON.parse(localStorage.getItem('diffz-history') || '[]'),
  search: initialSearch,
  navigation: initialNavigation,
};

function diffReducer(state: DiffState, action: DiffAction): DiffState {
  switch (action.type) {
    case 'SET_ORIGINAL':
      return { ...state, originalFile: action.payload, diffResult: null };
    case 'SET_MODIFIED':
      return { ...state, modifiedFile: action.payload, diffResult: null };
    case 'SET_DIFF_RESULT':
      return { ...state, diffResult: action.payload, isComparing: false };
    case 'SET_COMPARING':
      return { ...state, isComparing: action.payload };
    case 'UPDATE_OPTIONS':
      return { ...state, options: { ...state.options, ...action.payload } };
    case 'ADD_HISTORY': {
      const history = [action.payload, ...state.history].slice(0, 50);
      localStorage.setItem('diffz-history', JSON.stringify(history));
      return { ...state, history };
    }
    case 'CLEAR_HISTORY':
      localStorage.removeItem('diffz-history');
      return { ...state, history: [] };
    case 'UPDATE_SEARCH':
      return { ...state, search: { ...state.search, ...action.payload } };
    case 'UPDATE_NAVIGATION':
      return { ...state, navigation: { ...state.navigation, ...action.payload } };
    case 'RESET':
      return { ...initialState, history: state.history, options: state.options, search: initialSearch, navigation: initialNavigation };
    default:
      return state;
  }
}

interface DiffContextType {
  state: DiffState;
  dispatch: React.Dispatch<DiffAction>;
}

const DiffContext = createContext<DiffContextType | undefined>(undefined);

export function DiffProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(diffReducer, initialState);

  return (
    <DiffContext.Provider value={{ state, dispatch }}>
      {children}
    </DiffContext.Provider>
  );
}

export function useDiff() {
  const context = useContext(DiffContext);
  if (!context) throw new Error('useDiff must be used within DiffProvider');
  return context;
}
