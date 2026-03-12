import { useEffect, useCallback, useRef } from 'react';

/**
 * Auto-save hook for checklist progress
 * Saves to localStorage with debouncing
 */
const useAutoSave = (key, data, options = {}) => {
  const { debounceMs = 1000, enabled = true } = options;
  const timeoutRef = useRef(null);
  const lastSavedRef = useRef(null);

  // Save function
  const save = useCallback((dataToSave) => {
    if (!enabled) return;

    try {
      const saveData = {
        data: dataToSave,
        timestamp: Date.now(),
        version: 1,
      };
      localStorage.setItem(key, JSON.stringify(saveData));
      lastSavedRef.current = Date.now();
      console.log(`[AutoSave] Saved ${key}`);
    } catch (error) {
      console.error('[AutoSave] Save failed:', error);
    }
  }, [key, enabled]);

  // Debounced save effect
  useEffect(() => {
    if (!enabled || !data) return;

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout for debounced save
    timeoutRef.current = setTimeout(() => {
      save(data);
    }, debounceMs);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [data, debounceMs, save, enabled]);

  // Load saved data
  const load = useCallback(() => {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return null;

      const parsed = JSON.parse(saved);

      // Check if data is too old (24 hours)
      const age = Date.now() - parsed.timestamp;
      if (age > 24 * 60 * 60 * 1000) {
        localStorage.removeItem(key);
        return null;
      }

      console.log(`[AutoSave] Loaded ${key}`);
      return parsed.data;
    } catch (error) {
      console.error('[AutoSave] Load failed:', error);
      return null;
    }
  }, [key]);

  // Clear saved data
  const clear = useCallback(() => {
    try {
      localStorage.removeItem(key);
      lastSavedRef.current = null;
      console.log(`[AutoSave] Cleared ${key}`);
    } catch (error) {
      console.error('[AutoSave] Clear failed:', error);
    }
  }, [key]);

  // Force immediate save
  const saveNow = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    save(data);
  }, [data, save]);

  return {
    load,
    clear,
    saveNow,
    lastSaved: lastSavedRef.current,
  };
};

/**
 * Get all saved checklist drafts
 */
export const getSavedChecklists = () => {
  const saved = [];
  const prefix = 'checklist_draft_';

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix)) {
        const data = JSON.parse(localStorage.getItem(key));
        saved.push({
          key,
          type: key.replace(prefix, ''),
          timestamp: data.timestamp,
          data: data.data,
        });
      }
    }
  } catch (error) {
    console.error('[AutoSave] Error getting saved checklists:', error);
  }

  return saved.sort((a, b) => b.timestamp - a.timestamp);
};

/**
 * Check if there's a saved draft for a checklist type
 */
export const hasSavedDraft = (type) => {
  try {
    const key = `checklist_draft_${type}`;
    const saved = localStorage.getItem(key);
    if (!saved) return false;

    const parsed = JSON.parse(saved);
    const age = Date.now() - parsed.timestamp;

    // Draft is valid for 24 hours
    return age < 24 * 60 * 60 * 1000;
  } catch (error) {
    return false;
  }
};

export default useAutoSave;
