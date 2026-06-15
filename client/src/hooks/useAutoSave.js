import { useEffect, useRef } from 'react';
import { useResumeStore } from '../store/useResumeStore';

export const useAutoSave = (delay = 2000) => {
  const activeResume = useResumeStore((state) => state.activeResume);
  const saveResume = useResumeStore((state) => state.saveResume);
  const timerRef = useRef(null);
  const previousStateRef = useRef(null);

  useEffect(() => {
    if (!activeResume) {
      previousStateRef.current = null;
      return;
    }

    // Skip on first mount or when load sets activeResume
    if (previousStateRef.current === null) {
      previousStateRef.current = JSON.stringify(activeResume);
      return;
    }

    const currentStateStr = JSON.stringify(activeResume);

    // Only save if the data has actually changed
    if (previousStateRef.current !== currentStateStr) {
      previousStateRef.current = currentStateStr;

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        console.log('[AutoSave] Saving resume modifications...');
        saveResume();
      }, delay);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [activeResume, saveResume, delay]);
};
export default useAutoSave;
