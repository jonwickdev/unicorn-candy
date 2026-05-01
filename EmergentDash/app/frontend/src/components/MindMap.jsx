
Action: file_editor create / app / frontend / src / components / MindMap.jsx--file - text "import React from \"react\";

/**
 * Mind-map with pan + zoom + clickable leaf nodes.
 * Pure SVG, no deps.
 *
 * Props:
 *   graph        — { root: string, branches: Record<string, Node[]> }
 *   onLeafClick  — (branchName, node) => void
 */
export default function MindMap({ graph, onLeafClick }) {
    const containerRef = React.useRef(null);
    const svgRef = React.useRef(null);
    const [size, setSize] = React.useState({ w: 760, h: 480 });

    // pan + zoom
    const [view, setView] = React.useState({ tx: 0, ty: 0, s: 1 });
    const dragRef = React.useRef(null);

    React.useEffect(() => {
        if (!containerRef.current) return;
        const ro = new ResizeObserver((entries) => {
            const cr = entries[0].contentRect;
            setSize({ w: Math.max(560, cr.width), h: Math.max(420, cr.height) });
        });
        ro.observe(containerRef.current);
        return () => ro.disconnect();
    }, []);

    // Reset transform whenever graph changes
    React.useEffect(() => { setView({ tx: 0, ty: 0, s: 1 }); }, [graph?.root]);

    const onWheel = (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.08 : 1 / 1.08;
        setView(v => {
            const ns = Math.min(2.5, Math.max(0.55, v.s * factor));
            return { ...v, s: ns };
        });
    };

    const onMouseDown = (e) => {
        if (e.target.closest(\"[data-leaf]\")) return; // let leaf clicks pass
    dragRef.current = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty };
    };
    const onMouseMove = (e) => {
        if (!dragRef.current) return;
        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        setView(v => ({ ...v, tx: dragRef.current.tx + dx, ty: dragRef.current.ty + dy }));
    };
    const onMouseUp = () => { dragRef.current = null; };

    const resetView = () => setView({ tx: 0, ty: 0, s: 1 });

    if (!graph || !graph.branches) {
        return (
            <div className=\"w-full h-full flex flex-col items-center justify-center gap-3\"
        style = {{
            color: \"var(--ink-mute)\" }} data-testid=\"mind-map\">
                < span className =\"mono\" style={{ fontSize: 10, letterSpacing: \".22em\" }}>FLOW NOT YET MAPPED</span>
                    < span className =\"serif\" style={{ fontSize: 14, color: \"var(--ink-dim)\", maxWidth: \"30ch\", textAlign: \"center\" }}>
          We are still tracing the connections for this bill.Check back shortly.
        </span >
      </div >
    );
        }

        const { w, h } = size;
        const branches = Object.entries(graph.branches);
        const ROOT_X = 80, BRANCH_X = w * 0.42, LEAF_X = w * 0.74;
        const padTop = 30, padBot = 30;
        const inner = h - padTop - padBot;
        const branchYs = branches.map((_, i) => padTop + ((i + 0.5) * inner) / branches.length);
        const rootY = h / 2;

        const branchData = branches.map(([name, nodes], bi) => {
            const cy = branchYs[bi];
            const localPad = 10;
            const localInner = (inner / branches.length) - localPad * 2;
            const leafYs = nodes.map((_, j) =>
                cy - (localInner / 2) + ((j + 0.5) * localInner) / Math.max(1, nodes.length)
            );
            return { name, nodes, cy, leafYs };
        });

        const NodeBox = ({
            x, y, label, sub, kind = \"default\", branch, node, leaf }) => {
    const wBox = sub ? 168 : 130;
            const hBox = sub ? 44 : 30;
            const cls =
                kind === \"root\" ? \"flow-node flow-node-root\" :
      kind === \"leaf\" ? \"flow-node flow-node-leaf\" : \"flow-node\";
    return(
      <g
        data- leaf= {
            leaf?\"1\" : undefined}
        style = {{ cursor: leaf ?\"pointer\" : \"default\" }}
        onClick = { leaf?(e) => { e.stopPropagation(); onLeafClick && onLeafClick(branch, node); } : undefined
    }
      >
        <rect x={x - wBox / 2} y={y - hBox / 2} width={wBox} height={hBox} rx=\"4\" className={cls} />
            < text x = { x } y = { sub? y - 4 : y + 4
} textAnchor =\"middle\"
style = {{
    fill: \"var(--ink)\", fontSize: 11, fontFamily: \"'Geist', sans-serif\", pointerEvents: \"none\" }}>
    { label }
        </text >
        { sub && (
            <text x={x} y={y + 12} textAnchor=\"middle\"
    style = {{
        fill: \"var(--ink-mute)\", fontSize: 9, fontFamily: \"'JetBrains Mono', monospace\", pointerEvents: \"none\" }}>
        { sub }
          </text >
        )
    }
      </g >
    );
};

const curve = (x1, y1, x2, y2) => {
    const mx = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
};

return (
    <div ref={containerRef} className=\"w-full h-full relative\" data-testid=\"mind-map\">
        < svg
ref = { svgRef }
width = { w } height = { h } viewBox = {`0 0 ${w} ${h}`}
style = {{
    display: \"block\", cursor: dragRef.current ? \"grabbing\" : \"grab\", userSelect: \"none\" }}
    onWheel = { onWheel }
    onMouseDown = { onMouseDown }
    onMouseMove = { onMouseMove }
    onMouseUp = { onMouseUp }
    onMouseLeave = { onMouseUp }
        >
        <g transform={`translate(${view.tx} ${view.ty}) scale(${view.s})`}>
            {branchData.map((b, i) => (
                <path key={`r-${i}`} d={curve(ROOT_X + 90, rootY, BRANCH_X - 70, b.cy)} className=\"flow-edge\" />
          ))}
            {branchData.map((b, i) =>
                b.leafYs.map((ly, j) => (
                    <path key={`b-${i}-${j}`} d={curve(BRANCH_X + 70, b.cy, LEAF_X - 90, ly)} className=\"flow-edge\" />
            ))
          )}
            <NodeBox x={ROOT_X + 30} y={rootY} label={graph.root} sub=\"Parent bill\" kind=\"root\" />
            {branchData.map((b, i) => (
                <NodeBox key={`bn-${i}`} x={BRANCH_X} y={b.cy} label={b.name} kind=\"default\" />
          ))}
            {branchData.map((b, i) =>
                b.nodes.map((n, j) => (
                    <NodeBox
                        key={`ln-${i}-${j}`}
                        x={LEAF_X}
                        y={b.leafYs[j]}
                        label={n.label}
                        sub={n.sub}
                        kind=\"leaf\"
            leaf
            branch={b.name}
            node={n}
              />
            ))
          )}
        </g>
      </svg >

        {/* Floating zoom controls */ }
        < div className =\"absolute top-2 right-2 flex flex-col gap-1\" data-testid=\"mindmap-controls\">
            < button
    className =\"btn btn-quiet\"
    style = {{
        padding: \"4px 8px\", fontSize: 12 }}
        onClick = {() => setView(v => ({ ...v, s: Math.min(2.5, v.s * 1.15) }))
    }
    data - testid=\"mindmap-zoom-in\"
    aria - label=\"Zoom in\"
        > +</button >
            <button
                className=\"btn btn-quiet\"
    style = {{
        padding: \"4px 8px\", fontSize: 12 }}
        onClick = {() => setView(v => ({ ...v, s: Math.max(0.55, v.s / 1.15) }))
    }
    data - testid=\"mindmap-zoom-out\"
    aria - label=\"Zoom out\"
        >−</button >
            <button
                className=\"btn btn-quiet\"
    style = {{
        padding: \"4px 6px\", fontSize: 9, letterSpacing: \".15em\" }}
        onClick = { resetView }
        data - testid=\"mindmap-reset\"
        aria - label=\"Reset view\"
            > RESET</button >
      </div >

            <div className=\"absolute bottom-2 left-3 mono\"
        style = {{
            fontSize: 9, letterSpacing: \".18em\", color: \"var(--ink-faint)\", pointerEvents: \"none\" }}>
        DRAG TO PAN · SCROLL TO ZOOM · CLICK A LEAF TO TRACE
      </div >
    </div >
  );
        }
        "
        Observation: Overwrite successful: /app/frontend / src / components / MindMap.jsx