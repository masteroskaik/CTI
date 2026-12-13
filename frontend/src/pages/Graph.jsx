import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { EmptyState, ErrorNote, Loading, ScoreChip, TYPE_LABELS, entityPath, useDebounced } from "../ui";

const W = 820, H = 620;
const COLORS = { ioc: "var(--brand)", vulnerability: "var(--sev-high)", malware: "var(--signal)", threat_actor: "#7c4dbd", technique: "#4a6fa5", asset: "var(--ok)", event: "var(--ink-3)", campaign: "#b0407a" };

/** Disposition radiale : le centre, puis un anneau par niveau de voisinage. */
function layout(graph) {
  const depth = { [graph.center]: 0 };
  const adj = {};
  graph.edges.forEach((e) => { (adj[e.from] ||= []).push(e.to); (adj[e.to] ||= []).push(e.from); });
  const queue = [graph.center];
  while (queue.length) {
    const n = queue.shift();
    (adj[n] || []).forEach((m) => { if (!(m in depth)) { depth[m] = depth[n] + 1; queue.push(m); } });
  }
  const rings = {};
  graph.nodes.forEach((n) => (rings[depth[n.id] ?? 3] ||= []).push(n));
  const pos = {};
  Object.entries(rings).forEach(([d, nodes]) => {
    const radius = Number(d) === 0 ? 0 : 150 + (Number(d) - 1) * 130;
    nodes.forEach((n, i) => {
      const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2 + Number(d) * 0.4;
      pos[n.id] = { x: W / 2 + radius * Math.cos(angle), y: H / 2 + radius * Math.sin(angle) };
    });
  });
  return pos;
}

export default function Graph() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const type = params.get("type"), id = params.get("id");
  const depth = Number(params.get("depth") || 1);
  const [graph, setGraph] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);
  const [term, setTerm] = useState("");
  const q = useDebounced(term);
  const [found, setFound] = useState([]);

  useEffect(() => {
    if (q.trim().length < 2) return setFound([]);
    api("/graph/search", { params: { q } }).then(setFound).catch(() => setFound([]));
  }, [q]);

  useEffect(() => {
    if (!type || !id) return;
    setGraph(null); setSelected(null); setError(null);
    api("/graph", { params: { type, id, depth } }).then(setGraph).catch(setError);
  }, [type, id, depth]);

  const pos = useMemo(() => (graph ? layout(graph) : {}), [graph]);
  const node = graph?.nodes.find((n) => n.id === selected);
  const edgesOfNode = graph && selected ? graph.edges.filter((e) => e.from === selected || e.to === selected) : [];
  const byId = Object.fromEntries((graph?.nodes || []).map((n) => [n.id, n]));

  return (
    <>
      <div className="page-head"><div><h1>Graphe de menaces</h1><p>Les liens pleins sont confirmés, les pointillés sont supposés. Cliquez sur un nœud pour lire la justification de chaque lien.</p></div></div>
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="filters">
          <label className="grow">Chercher une entité (CVE, indicateur, malware, actif, technique)<input type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="CVE-2021-44228, 203.0.113.99, Emotet…" /></label>
          <label>Profondeur<select value={depth} onChange={(e) => setParams({ type, id, depth: e.target.value })} disabled={!type}><option value="1">1 niveau</option><option value="2">2 niveaux</option></select></label>
        </div>
        {found.length > 0 && <div className="body chips">{found.map((f) => <button key={`${f.type}${f.id}`} className="chip" onClick={() => { setTerm(""); setParams({ type: f.type, id: f.id, depth: 1 }); }}><strong>{TYPE_LABELS[f.type]}</strong> {f.label}</button>)}</div>}
      </section>
      <ErrorNote error={error} />
      {!type && <div className="panel"><EmptyState title="Choisissez une entité de départ">Recherchez ci-dessus, ou ouvrez le graphe depuis une alerte, un indicateur ou une vulnérabilité.</EmptyState></div>}
      {type && !graph && !error && <Loading />}
      {graph && (
        <div className="graph-wrap">
          <div>
            <svg className="graph-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Graphe des relations">
              {graph.edges.map((e) => pos[e.from] && pos[e.to] && (
                <line key={e.id} className={`g-edge ${e.status}`} x1={pos[e.from].x} y1={pos[e.from].y} x2={pos[e.to].x} y2={pos[e.to].y}><title>{`${e.relation_type} (${e.status === "confirmed" ? "confirmée" : "supposée"}) : ${e.justification}`}</title></line>))}
              {graph.nodes.map((n) => pos[n.id] && (
                <g key={n.id} className={`g-node t-${n.type} ${selected === n.id ? "selected" : ""}`} transform={`translate(${pos[n.id].x},${pos[n.id].y})`} onClick={() => setSelected(n.id)} tabIndex={0} role="button" onKeyDown={(e) => e.key === "Enter" && setSelected(n.id)}>
                  <circle r={n.id === graph.center ? 20 : 14} /><text y={n.id === graph.center ? 36 : 30}>{n.label.length > 26 ? `${n.label.slice(0, 25)}…` : n.label}</text>
                </g>))}
            </svg>
            <div className="legend">{Object.entries(TYPE_LABELS).map(([t, l]) => <span key={t} style={{ "--c": COLORS[t] }}>{l}</span>)}</div>
          </div>
          <aside className="panel">
            <header><h2>{node ? node.label : "Détails"}</h2></header>
            <div className="body stack">
              {!node && <p className="muted">{graph.nodes.length} nœuds, {graph.edges.length} liens. Sélectionnez un nœud.</p>}
              {node && (<>
                <div className="row gap-sm wrap"><span className="badge off">{TYPE_LABELS[node.type]}</span>{node.score != null && <ScoreChip score={node.score} />}</div>
                <div className="row gap-sm wrap">
                  {node.id !== graph.center && <button className="btn" onClick={() => navigate(`/graph?type=${node.type}&id=${node.entity_id}`)}>Recentrer ici</button>}
                  {["ioc", "vulnerability", "technique"].includes(node.type) && <Link to={entityPath({ type: node.type, id: node.entity_id, label: node.label.split(" ")[0], sub: node.label.split(" ")[0] })}>Ouvrir la fiche</Link>}
                </div>
                <ul className="rels">{edgesOfNode.map((e) => (
                  <li key={e.id}><div className="row gap-sm wrap"><span className={`badge ${e.status === "confirmed" ? "status-success" : "status-partial"}`}>{e.status === "confirmed" ? "Confirmée" : "Supposée"}</span>
                    <span className="muted">{byId[e.from]?.label} {e.relation_type} {byId[e.to]?.label}</span></div><div className="why">{e.justification}</div></li>))}</ul>
              </>)}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
