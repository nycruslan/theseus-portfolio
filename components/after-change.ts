import { useEffect, useRef } from "react";

/**
 * Runs `act` when `value` changes, and only then. Next keeps a page's state when the visitor leaves
 * and runs its plain effects again on Back, which would pull them away from where they were.
 */
export function useAfterChange(value: unknown, act: () => void) {
  const before = useRef(value);
  useEffect(() => {
    if (before.current === value) return;
    before.current = value;
    act();
  });
}
