
function shallowEqual(objA, objB) {
    if (objA === objB) return true;
    if (typeof objA !== 'object' || objA === null || typeof objB !== 'object' || objB === null) {
        return objA === objB;
    }
    
    const keysA = Object.keys(objA);
    const keysB = Object.keys(objB);
    
    if (keysA.length !== keysB.length) return false;
    
    for (let key of keysA) {
        if (!keysB.includes(key) || objA[key] !== objB[key]) {
            return false;
        }
    }
    
    return true;
}

export function createStore(initialState) {
    let state = initialState;
    const subscribers = new Set();

    function getState() {
        return state;
    }

    function setState(updater) {
        const prev = state;
        const next = typeof updater === 'function' ? updater(prev) : updater;
        // Performance optimization: prevent unnecessary updates with shallow equality
        if (next === prev || shallowEqual(next, prev)) return;
        state = next;
        subscribers.forEach((fn) => {
            try { fn(state, prev); } catch (e) { console.error('State subscriber error:', e); }
        });
    }

    function subscribe(listener) {
        subscribers.add(listener);
        return () => subscribers.delete(listener);
    }

    return { getState, setState, subscribe };
}

function createPersistentStore(key, initialState = {}) {
    // Load from localStorage
    let savedState = null;
    try {
        const item = localStorage.getItem(key);
        savedState = item ? JSON.parse(item) : null;
    } catch (e) { 
        console.warn(`Failed to load persisted state for '${key}':`, e.message);
    }
    
    const store = createStore(savedState || initialState);
    
    // Auto-save on changes
    store.subscribe((nextState) => {
        try {
            localStorage.setItem(key, JSON.stringify(nextState));
        } catch (e) { 
            console.warn(`Failed to persist state for '${key}':`, e.message);
        }
    });
    
    return store;
}

// Global context (shared store with persistence)
const globalStore = createPersistentStore('app-global-state', {});

export function getGlobalState() {
    return globalStore.getState();
}

export function setGlobalState(updater) {
    globalStore.setState(updater);
}

export function subscribeGlobal(listener) {
    return globalStore.subscribe(listener);
}

// Subscribe to a specific key only
export function subscribeGlobalKey(key, listener) {
    return globalStore.subscribe((next, prev) => {
        if (next[key] !== prev[key]) listener(next[key], prev[key], next, prev);
    });
}

// Helper to update a single key (merging for object state)
export function setGlobalKey(key, value) {
    setGlobalState(prev => ({ ...prev, [key]: value }));
}

export function initializeGlobalState(defaults = {}) {
    const current = getGlobalState();
    // Only set defaults for missing keys
    Object.keys(defaults).forEach(key => {
        if (!(key in current)) {
            setGlobalKey(key, defaults[key]);
        }
    });
}
