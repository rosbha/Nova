import { useCallback, useEffect, useRef, useState } from "react";
import type { SaveStatus } from "../../documents/types/document";

interface UseAutosaveOptions<T> {
  onSave: (payload: T) => Promise<void>;
  debounceMs?: number;
}

/**
 * Manages debounced asynchronous autosaves with monotonic revision tracking
 * so older in-flight saves never overwrite newer edits or mark newer edits as saved.
 */
export function useAutosave<T>({ onSave, debounceMs = 500 }: UseAutosaveOptions<T>) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const latestRevisionRef = useRef(0);
  const savedRevisionRef = useRef(0);
  const pendingPayloadRef = useRef<T | null>(null);
  const timerRef = useRef<number | null>(null);
  const onSaveRef = useRef(onSave);

  onSaveRef.current = onSave;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const executeSave = useCallback(async (payload: T, revision: number) => {
    setStatus("saving");
    setErrorMessage(null);

    try {
      await onSaveRef.current(payload);
      // Only mark as saved if no newer edits occurred while saving
      if (revision >= savedRevisionRef.current) {
        savedRevisionRef.current = revision;
      }
      if (latestRevisionRef.current === revision) {
        setStatus("saved");
        setLastSavedAt(new Date().toISOString());
      } else {
        setStatus("unsaved");
      }
    } catch (error) {
      if (latestRevisionRef.current === revision) {
        setStatus("error");
        setErrorMessage(error instanceof Error ? error.message : "Failed to save document");
      }
    }
  }, []);

  const scheduleSave = useCallback(
    (payload: T) => {
      latestRevisionRef.current += 1;
      const revision = latestRevisionRef.current;
      pendingPayloadRef.current = payload;
      setStatus("unsaved");
      setErrorMessage(null);

      clearTimer();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        if (pendingPayloadRef.current !== null) {
          void executeSave(pendingPayloadRef.current, revision);
        }
      }, debounceMs);
    },
    [clearTimer, debounceMs, executeSave]
  );

  const flushSave = useCallback(async () => {
    clearTimer();
    if (
      pendingPayloadRef.current !== null &&
      latestRevisionRef.current > savedRevisionRef.current
    ) {
      await executeSave(pendingPayloadRef.current, latestRevisionRef.current);
    }
  }, [clearTimer, executeSave]);

  const reset = useCallback(
    (initialSavedAt?: string) => {
      clearTimer();
      pendingPayloadRef.current = null;
      latestRevisionRef.current = 0;
      savedRevisionRef.current = 0;
      setStatus("saved");
      setErrorMessage(null);
      setLastSavedAt(initialSavedAt ?? null);
    },
    [clearTimer]
  );

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return {
    status,
    errorMessage,
    lastSavedAt,
    scheduleSave,
    flushSave,
    reset,
  };
}
