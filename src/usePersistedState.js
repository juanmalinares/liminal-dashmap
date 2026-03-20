import { useState, useCallback, useEffect, useRef } from 'react';
import { doc, getDoc, setDoc, onSnapshot, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebaseConfig';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'liminal_os_map_v2';

export function usePersistedState(defaultNodes, defaultConns) {
  const { user } = useAuth();
  
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          nodes: parsed.nodes || defaultNodes,
          conns: parsed.conns || defaultConns,
          isLight: !!parsed.isLight,
          isFirebaseLoaded: false,
        };
      }
    } catch (e) { /* ignore */ }
    return {
      nodes: JSON.parse(JSON.stringify(defaultNodes)),
      conns: JSON.parse(JSON.stringify(defaultConns)),
      isLight: false,
      isFirebaseLoaded: false,
    };
  });

  const toastRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const stateRef = useRef(state); // Keep latest state for Firebase writing without triggering effect updates
  stateRef.current = state;

  // Load from Firebase when user logs in
  useEffect(() => {
    if (!user) return;
    
    // Check if we need to migrate local data up
    const loadData = async () => {
      try {
        const docRef = doc(db, 'users', user.uid, 'dashmap', 'state');
        const snap = await getDoc(docRef);
        
        if (snap.exists()) {
          const fbData = snap.data();
          setState(prev => ({
            ...prev,
            nodes: fbData.nodes || prev.nodes,
            conns: fbData.conns || prev.conns,
            isLight: fbData.isLight !== undefined ? fbData.isLight : prev.isLight,
            isFirebaseLoaded: true
          }));
        } else {
          // Document doesn't exist, meaning this is a new user or first sign in. 
          // Upload local state to Firebase.
          await setDoc(docRef, {
            nodes: stateRef.current.nodes,
            conns: stateRef.current.conns,
            isLight: stateRef.current.isLight,
            updatedAt: serverTimestamp()
          });
          setState(prev => ({ ...prev, isFirebaseLoaded: true }));
        }
      } catch (err) {
        console.error("Error loading map from Firestore:", err);
      }
    };
    
    loadData();
    
    // Optional: Real-time sync across devices
    const unsubscribe = onSnapshot(doc(db, 'users', user.uid, 'dashmap', 'state'), (doc) => {
      if (doc.exists() && doc.metadata.hasPendingWrites === false) {
        // Only update if it came from the server, not our own local write cache
        const fbData = doc.data();
        setState(prev => ({
          ...prev,
          nodes: fbData.nodes || prev.nodes,
          conns: fbData.conns || prev.conns,
          isLight: fbData.isLight !== undefined ? fbData.isLight : prev.isLight
        }));
      }
    });

    return () => unsubscribe();
  }, [user]);

  const persist = useCallback((next) => {
    setState(prev => {
      const merged = typeof next === 'function' ? next(prev) : { ...prev, ...next };
      
      // 1. Save to local storage (always immediate fallback)
      try {
        const toSaveLocal = { ...merged };
        delete toSaveLocal.isFirebaseLoaded;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSaveLocal));
      } catch (e) { /* ignore */ }
      
      // 2. Debounced save to Firebase
      if (user) {
        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = setTimeout(async () => {
          try {
            const docRef = doc(db, 'users', user.uid, 'dashmap', 'state');
            await setDoc(docRef, {
              nodes: merged.nodes,
              conns: merged.conns,
              isLight: merged.isLight,
              updatedAt: serverTimestamp()
            }, { merge: true });
            
            // Add to change history (audit trail)
            const historyRef = collection(db, 'users', user.uid, 'dashmap', 'history', 'changes');
            await addDoc(historyRef, {
              timestamp: serverTimestamp(),
              action: "Auto-save",
              nodeCount: merged.nodes.length,
              connCount: merged.conns.length
            });
            
          } catch (err) {
            console.error("Error saving to Firestore:", err);
          }
        }, 1500); // 1.5s debounce
      }

      return merged;
    });
  }, [user]);

  const resetAll = useCallback(() => {
    if (!window.confirm('¿Resetear todo a la versión original? Se pierden los cambios.')) return;
    localStorage.removeItem(STORAGE_KEY);
    const fresh = {
      nodes: JSON.parse(JSON.stringify(defaultNodes)),
      conns: JSON.parse(JSON.stringify(defaultConns)),
      isLight: false,
      isFirebaseLoaded: user ? true : false,
    };
    setState(fresh);
    if (user) {
      persist(fresh);
    }
  }, [defaultNodes, defaultConns, user, persist]);

  return { ...state, persist, resetAll, toastRef };
}
