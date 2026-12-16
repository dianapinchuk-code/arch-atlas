import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface InspectorState {
  autoRotate: boolean;
  explodedView: boolean;
  yawOffsetDeg: number;
  toast: ToastMessage | null;
}

type InspectorAction =
  | { type: 'TOGGLE_AUTO_ROTATE' }
  | { type: 'TOGGLE_EXPLODED_VIEW' }
  | { type: 'ROTATE_BY'; payload: number }
  | { type: 'RESET_VIEW' }
  | { type: 'SHOW_TOAST'; payload: Omit<ToastMessage, 'id'> }
  | { type: 'DISMISS_TOAST' };

const initialState: InspectorState = {
  autoRotate: true,
  explodedView: false,
  yawOffsetDeg: 0,
  toast: null,
};

function inspectorReducer(
  state: InspectorState,
  action: InspectorAction,
): InspectorState {
  switch (action.type) {
    case 'TOGGLE_AUTO_ROTATE':
      return { ...state, autoRotate: !state.autoRotate };
    case 'TOGGLE_EXPLODED_VIEW':
      return { ...state, explodedView: !state.explodedView };
    case 'ROTATE_BY':
      return {
        ...state,
        autoRotate: false,
        yawOffsetDeg: (state.yawOffsetDeg + action.payload) % 360,
      };
    case 'RESET_VIEW':
      return {
        ...state,
        autoRotate: true,
        explodedView: false,
        yawOffsetDeg: 0,
      };
    case 'SHOW_TOAST':
      return {
        ...state,
        toast: { id: Date.now(), ...action.payload },
      };
    case 'DISMISS_TOAST':
      return { ...state, toast: null };
    default:
      return state;
  }
}

interface InspectorContextValue {
  state: InspectorState;
  toggleAutoRotate: () => void;
  toggleExplodedView: () => void;
  rotateBy: (deg: number) => void;
  resetView: () => void;
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
}

const InspectorContext = createContext<InspectorContextValue | null>(null);

export function InspectorProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(inspectorReducer, initialState);

  useEffect(() => {
    if (!state.toast) return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'DISMISS_TOAST' });
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [state.toast]);

  const toggleAutoRotate = useCallback(
    () => dispatch({ type: 'TOGGLE_AUTO_ROTATE' }),
    [],
  );
  const toggleExplodedView = useCallback(
    () => dispatch({ type: 'TOGGLE_EXPLODED_VIEW' }),
    [],
  );
  const rotateBy = useCallback(
    (deg: number) => dispatch({ type: 'ROTATE_BY', payload: deg }),
    [],
  );
  const resetView = useCallback(() => dispatch({ type: 'RESET_VIEW' }), []);
  const dismissToast = useCallback(
    () => dispatch({ type: 'DISMISS_TOAST' }),
    [],
  );
  const notify = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'info') =>
      dispatch({ type: 'SHOW_TOAST', payload: { text, tone } }),
    [],
  );

  const value = useMemo<InspectorContextValue>(
    () => ({
      state,
      toggleAutoRotate,
      toggleExplodedView,
      rotateBy,
      resetView,
      notify,
      dismissToast,
    }),
    [
      state,
      toggleAutoRotate,
      toggleExplodedView,
      rotateBy,
      resetView,
      notify,
      dismissToast,
    ],
  );

  return (
    <InspectorContext.Provider value={value}>
      {children}
    </InspectorContext.Provider>
  );
}

export function useInspector(): InspectorContextValue {
  const ctx = useContext(InspectorContext);
  if (!ctx) {
    throw new Error('useInspector має використовуватися всередині InspectorProvider');
  }
  return ctx;
}