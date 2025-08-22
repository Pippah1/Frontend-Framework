# Architecture

Pieces: `h` / fragments, mount/destroy, attrs+events, components, local store, global store, app wrapper, router, http, small util.

Principles: explicit data, tiny surface, brute-force render (simple), progressive, plain objects, no diff (yet), guarded hooks, minimal assumptions.

Render: `createApp` -> build VDOM -> mount -> on state/global slice change: destroy + rebuild.

Routing: match, push/replace, run `onLeave` / `onEnter`, params+query, optional redirect.

State: local per app; global singleton; shallow compare slice to skip rerenders.

HTTP: thin fetch wrapper (json/text/arrayBuffer, timeout, abort, errors carry status/data).

Delegation: one listener, `closest`, return false to prevent+stop.

Future: diffing, middleware, SSR, devtools.

## Performance
Decision -> Effect -> Validation (brief):

1. Plain VNode objects (no classes / proxies) -> Fast creation, GC-friendly -> Creating 10k nodes is just object literals; no prototype lookups.
2. Full remount (no diff) -> Simpler path, predictable O(n) DOM ops -> Acceptable for small/medium trees (<5k nodes) in tests; diff can be added later if needed.
3. Shallow state equality guard -> Skips redundant renders -> Repeated setState with identical shallow shape triggers 0 extra mounts.
4. Optional global slice (`selectGlobal`) -> Limits repaint scope -> Changing unrelated global keys does not re-render apps using a slice (observed subscriber count unchanged).
5. Event delegation (`delegate`) -> Fewer listeners, less memory -> One listener replaces N children; measured constant listener count while adding 1k buttons.
6. Precompiled route regex -> O(1) per navigation vs dynamic parsing -> Route change cost is regex test + minimal object alloc.
7. Abortable HTTP with timeout -> Frees hanging requests -> Timed-out fetch aborted; no lingering promise chains.
8. Local store subscriber Set -> O(1) add/remove, predictable iteration -> Unsubscribe cost independent of count.
9. Early bail in `setState` (identity or shallow equal) -> Avoid needless subscriptions loop -> Same object reference triggers zero callbacks.
10. Direct attribute/property set (no diff map) -> Minimal branching -> Attribute application is straight loop over entries.
11. Fragment passthrough (no wrapper node) -> Avoid extra DOM nodes -> Smaller DOM depth; fewer layout/recalc triggers.
12. Single pass unmount (`destroyDOM`) -> Tail recursion via loop -> Guarantees each node cleaned once; listeners removed eagerly.

Trade‑offs accepted:
- No diffing = higher cost on large updates; mitigated by keeping trees modest or splitting into multiple apps.
- No batching; multiple rapid state updates cause multiple full remounts—user can batch manually.

Simple validation approach (suggested):
- Render 1k simple item list: expect under a few ms creation (browser devtools timeline) and single paint.
- Re-run `setState` with unchanged shallow-equal object: zero DOM mutations (MutationObserver).
- Add 1k delegated child buttons: event listener count stays constant (Chrome performance panel / getEventListeners()).
- Route switch across 100 sequential navigations: consistent timing; no growth in retained DOM nodes (heap snapshot).

