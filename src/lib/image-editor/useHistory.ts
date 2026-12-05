import { useCallback, useState } from "react";

const MAX_STEPS = 50;

export function useHistory<T>(initial: T) {
  const [state, setState] = useState<{ past: T[]; present: T; future: T[] }>({
    past: [],
    present: initial,
    future: [],
  });

  const set = useCallback((next: T | ((prev: T) => T), record = true) => {
    setState((curr) => {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(curr.present) : next;
      if (resolved === curr.present) return curr;
      if (!record) return { ...curr, present: resolved };
      const past = [...curr.past, curr.present].slice(-MAX_STEPS);
      return { past, present: resolved, future: [] };
    });
  }, []);

  const undo = useCallback(() => {
    setState((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      if (previous === undefined) return curr;
      return {
        past: curr.past.slice(0, -1),
        present: previous,
        future: [curr.present, ...curr.future].slice(0, MAX_STEPS),
      };
    });
  }, []);

  const redo = useCallback(() => {
    setState((curr) => {
      if (curr.future.length === 0) return curr;
      const next = curr.future[0];
      if (next === undefined) return curr;
      return {
        past: [...curr.past, curr.present].slice(-MAX_STEPS),
        present: next,
        future: curr.future.slice(1),
      };
    });
  }, []);

  const reset = useCallback((value: T) => {
    setState({ past: [], present: value, future: [] });
  }, []);

  return {
    value: state.present,
    set,
    undo,
    redo,
    reset,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    isDirty: state.past.length > 0,
  };
}