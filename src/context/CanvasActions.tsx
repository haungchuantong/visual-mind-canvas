import { createContext, useContext } from 'react';
import type { CanvasNodeData } from '../types';

type CanvasActions = {
  beginChange: () => void;
  updateNodeData: (id: string, patch: Partial<CanvasNodeData>, record?: boolean) => void;
  duplicateNode: (id: string) => void;
  deleteNode: (id: string) => void;
};

export const CanvasActionsContext = createContext<CanvasActions | null>(null);

export function useCanvasActions() {
  const actions = useContext(CanvasActionsContext);
  if (!actions) {
    throw new Error('Canvas actions are unavailable outside the canvas provider.');
  }
  return actions;
}
