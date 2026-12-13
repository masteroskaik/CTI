import { Bell, Bug, Crosshair, Database, FileText, LayoutDashboard, LogOut, MessagesSquare, Network, ScrollText, Server, Share2, Shield, Target, Users } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { ROLE_LABELS, useAuth } from "./auth";

export function BrandMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="2" opacity="0.35" />
      <circle cx="16" cy="16" r="7" stroke="currentColor" strokeWidth="2" opacity="0.6" />
      <path d="M16 16 L27 9" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2.4" fill="currentColor" />
    </svg>
  );
}

const NAV = [
  { group: "Analyse" },
  { to: "/", label: "Tableau de bord", icon: LayoutDashboard, end: true },
  { to: "/alerts", label: "Alertes", icon: Bell },
  { to: "/vulnerabilities", label: "Vulnérabilités", icon: Bug },
  { to: "/iocs", label: "Indicateurs", icon: Target },
  { to: "/graph", label: "Graphe", icon: Network },
  { to: "/mitre", label: "MITRE ATT&CK", icon: Shield },
  { to: "/hunting", label: "Chasse", icon: Crosshair },
  { to: "/assistant", label: "Assistant IA", icon: MessagesSquare },
  { to: "/reports", label: "Rapports", icon: FileText },
  { group: "Données" },
  { to: "/sources", label: "Sources et collectes", icon: Database },
  { to: "/assets", label: "Actifs et journaux", icon: Server, roles: ["admin", "cti_analyst", "soc_analyst"] },
  { to: "/exchange", label: "STIX / TAXII", icon: Share2, roles: ["admin", "cti_analyst", "soc_analyst"] },
  { group: "Administration", roles: ["admin"] },
  { to: "/users", label: "Utilisateurs", icon: Users, roles: ["admin"] },
  { to: "/audit", label: "Journal d'audit", icon: ScrollText, roles: ["admin"] },
];

export default function Layout() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <BrandMark />
          <span>
            Plateforme CTI
            <small>Veille sur les menaces</small>
          </span>
        </div>
        <nav className="nav" aria-label="Navigation principale">
          {NAV.filter((item) => !item.roles || hasRole(...item.roles)).map(({ group, to, label, icon: Icon, end }) =>
            group ? (
              <div key={group} className="nav-title">{group}</div>
            ) : (
              <NavLink key={to} to={to} end={end}>
                <Icon aria-hidden="true" />
                {label}
              </NavLink>
            ),
          )}
        </nav>
        <div className="me">
          <div>
            <strong>{user.full_name}</strong>
            <span className="muted">{ROLE_LABELS[user.role] || user.role}</span>
          </div>
          <button
            className="btn"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            <LogOut aria-hidden="true" /> Se déconnecter
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
