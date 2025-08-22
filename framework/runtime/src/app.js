import { destroyDOM } from "./destroy-dom";
import { Dispatcher } from "./dispatcher";
import { mountDOM } from "./mount-dom";
import { createStore, getGlobalState, subscribeGlobal } from "./state";
import { patchDOM } from "./patch-dom";

export function createApp({ state, view, reducers = {}, useGlobal = false, selectGlobal = null }) {
    let parentEl = null;
    let vdom = null;
    let lastGlobalSlice = undefined;

    const store = createStore(state);
    const dispatcher = new Dispatcher();
    const actionUnsubscribes = [];

    // Re-render on local state change
    const unsubscribeRender = store.subscribe(() => { if (parentEl) renderApp(); });

    let unsubscribeGlobal = null;
    if (useGlobal || typeof selectGlobal === 'function') {
        unsubscribeGlobal = subscribeGlobal(() => { 
            if (parentEl) {
                const newSlice = getGlobalSlice();
                // Only re-render if global slice changed
                if (areStatesEqual(newSlice, lastGlobalSlice)) return;
                lastGlobalSlice = newSlice;
                renderApp(); 
            }
        });
    }

    function emit(eventName, payload) {
        dispatcher.dispatch(eventName, payload);
    }

    for (const actionName in reducers) {
        const reducer = reducers[actionName];
        const unsubscribe = dispatcher.subscribe(actionName, (payload) => {
            const prev = store.getState();
            const next = reducer(prev, payload);
            if (next !== prev) {
                store.setState(next); // triggers render via subscription
            }
        });
        actionUnsubscribes.push(unsubscribe);
    }

    function getGlobalSlice() {
        if (!(useGlobal || typeof selectGlobal === 'function')) return undefined;
        const fullGlobalState = getGlobalState();
        return selectGlobal ? selectGlobal(fullGlobalState) : fullGlobalState;
    }

    function renderApp() {
        const globalSlice = getGlobalSlice();
        const newVdom = view(store.getState(), emit, globalSlice);
        
        if (!vdom) {
          mountDOM(newVdom, parentEl);
        } else {
          patchDOM(vdom, newVdom, parentEl);
        }

        vdom = newVdom;
    }

    return {
        mount(_parentEl) {
            parentEl = _parentEl;
            const globalSlice = getGlobalSlice();
            vdom = view(store.getState(), emit, globalSlice);
            mountDOM(vdom, parentEl);
        },
        unmount() {
            if (vdom) destroyDOM(vdom);
            vdom = null;
            actionUnsubscribes.forEach((u) => u());
            unsubscribeRender();
            if (unsubscribeGlobal) unsubscribeGlobal();
        },
        getState() { return store.getState(); },
        setState(updater) { store.setState(updater); },
        subscribe(listener) { return store.subscribe(listener); },
    }
}

function areStatesEqual(stateA, stateB) {
    if (stateA === stateB) return true;
    if (!stateA || !stateB) return false;
    
    const keysA = Object.keys(stateA);
    const keysB = Object.keys(stateB);
    
    if (keysA.length !== keysB.length) return false;
    return keysA.every(key => stateA[key] === stateB[key]);
}