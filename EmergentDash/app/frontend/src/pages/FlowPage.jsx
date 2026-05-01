
Action: file_editor str_replace / app / frontend / src / pages / FlowPage.jsx--old - str "            {sectors.slice(0, 8).map(s => {
const cls = s.pulse > 0.5 ?\"tile-pos\" : s.pulse < -0.5 ? \"tile-neg\" : \"tile-mut\";
return (
    <Link key={s.slug} to={`/sectors/${s.slug}`} data-testid={`sector-tile-${s.slug}`}
        className={`${cls} rounded p-3 flex flex-col gap-1 transition`} style={{ minHeight: 76 }}>
        <div className=\"flex items-center justify-between\">
        <span className=\"mono\" style={{ fontSize: 10, letterSpacing: \".18em\", color: \"var(--ink-mute)\" }}>
        {s.name.toUpperCase()}
    </span>
                    {
    s.alerts > 0 && <span className=\"alert-badge\">{s.alerts}</span>}
                  </div > " --new-str "            {
        sectors.slice(0, 8).map(s => {
            const cls = s.pulse > 0.5 ?\"tile-pos\" : s.pulse < -0.5 ? \"tile-neg\" : \"tile-mut\";
            const rem = remainingFor(s, seenMap);
            return (
                <Link key={s.slug} to={`/sectors/${s.slug}`} data-testid={`sector-tile-${s.slug}`}
                    className={`${cls} rounded p-3 flex flex-col gap-1 transition`} style={{ minHeight: 76 }}>
                    <div className=\"flex items-center justify-between\">
                    <span className=\"mono\" style={{ fontSize: 10, letterSpacing: \".18em\", color: \"var(--ink-mute)\" }}>
                    {s.name.toUpperCase()}
                </span>
                    {
                rem > 0 && <span className=\"alert-badge\" data-testid={`tile-alert-${s.slug}`}>{rem}</span>}
                  </div > "
                Observation: Edit was successful.
                Now add the trace panel modal at the bottom of FlowPage, and wire seen - state into Sectors pages:
                Action: file_editor str_replace / app / frontend / src / pages / FlowPage.jsx--old - str "      {/* Explain modal */}
                {
                    explainOpen && (" --new-str "      {/* Explain modal */ } "
                    Observation: Edit was successful.
