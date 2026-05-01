I'll implement both features in parallel.

    ** P1 plan **: persist seen - state per sector slug in `localStorage`.When user visits`/sectors/:slug`, mark all that sector's alerts as seen. Badge counts derive as `total - seen`. Add a small "Mark all unread" reset link on the sectors page.

        ** P2 plan **: wrap the mind - map's content in a transformable `<g>`, support pan (mouse drag) and zoom (wheel), and clicking a leaf node opens a side panel that traces the chain (clicking a Company leaf scrolls to/highlights matching contracts and trades; clicking a Sector leaf navigates to `/sectors/{slug}`).
Action: file_editor create / app / frontend / src / lib / seen.js--file - text "// Tiny localStorage helper for sector \"seen alerts\" persistence.
// We track per-slug count of alerts the user has acknowledged.
// Total alerts come from the backend; remaining = max(0, total - seen).

const KEY = \"flow.seenBySlug.v1\";

const read = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY) || \"{}\"); }
  catch { return {}; }
    };

    const write = (obj) => {
        try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch { }
        // notify listeners (same tab)
        window.dispatchEvent(new CustomEvent(\"flow:seen-changed\"));
};

    export const getSeen = (slug) => read()[slug] || 0;

    export const markSectorSeen = (slug, total) => {
        const map = read();
        if (map[slug] !== total) {
            map[slug] = total;
            write(map);
        }
    };

    export const resetAll = () => write({});

    // React hook — re-renders when seen state changes.
    import { useEffect, useState } from \"react\";

    export function useSeenMap() {
        const [map, setMap] = useState(read);
        useEffect(() => {
            const onChange = () => setMap(read());
            window.addEventListener(\"flow:seen-changed\", onChange);
    window.addEventListener(\"storage\", onChange);
    return () => {
                window.removeEventListener(\"flow:seen-changed\", onChange);
      window.removeEventListener(\"storage\", onChange);
    };
        }, []);
        return map;
    }

    export const remaining = (sector, seenMap) =>
        Math.max(0, (sector.alerts || 0) - (seenMap[sector.slug] || 0));
    "
    Observation: Create successful: /app/frontend / src / lib / seen.js