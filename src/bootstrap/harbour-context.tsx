import {
  createContext,
  useContext,
  type ReactNode,
} from 'react';
import type { HarbourDependencies } from './create-harbour-dependencies';

const HarbourContext = createContext<HarbourDependencies | null>(null);

export interface HarbourProviderProps {
  readonly dependencies: HarbourDependencies;
  readonly children: ReactNode;
}

export function HarbourProvider({
  dependencies,
  children,
}: HarbourProviderProps) {
  return (
    <HarbourContext.Provider value={dependencies}>
      {children}
    </HarbourContext.Provider>
  );
}

export function useHarbourDependencies(): HarbourDependencies {
  const value = useContext(HarbourContext);
  if (!value) {
    throw new Error('useHarbourDependencies must be used within HarbourProvider');
  }
  return value;
}
