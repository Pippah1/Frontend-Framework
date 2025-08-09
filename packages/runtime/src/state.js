export function createStore(initialState) {
    let state = initialState;
    const subscribers = new Set();

    function getState() {
        return state;
    }

    function setState(updater) {
        const prev = state;
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (next === prev) return;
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

// Global context (shared store)
const globalStore = createStore({});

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
    setGlobalState(prev => ({ ...(typeof prev === 'object' && prev !== null ? prev : {}), [key]: value }));
}

export { globalStore };
