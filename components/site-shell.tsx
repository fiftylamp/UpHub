"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icon";

const links = [
  { href: "/", label: "Accueil", icon: "home" as const },
  { href: "/jeux", label: "Jeux", icon: "game" as const },
  { href: "/joueurs", label: "Joueurs", icon: "users" as const },
  { href: "/communautes", label: "Communautés", icon: "usersRound" as const },
];

export function SiteShell({
  children,
  demoMode,
}: {
  children: React.ReactNode;
  demoMode: boolean;
}) {
  const pathname = usePathname();

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="UpHub, accueil">
          <span className="brand-mark">U</span>
          <span>up<span className="brand-light">hub</span></span>
        </Link>
        <div className="sidebar-caption">MENU PRINCIPAL</div>
        <nav className="side-nav" aria-label="Navigation principale">
          {links.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                className={`side-link${active ? " active" : ""}`}
                href={link.href}
                key={link.href}
                aria-current={active ? "page" : undefined}
              >
                <Icon name={link.icon} size={19} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-caption explore-caption">À DÉCOUVRIR</div>
        <Link className="side-link muted-link" href="/a-venir">
          <Icon name="compass" size={19} />
          <span>Explorer UpHub</span>
        </Link>
        <div className="sidebar-spacer" />
        <div className="sidebar-promo">
          <div className="promo-orb"><Icon name="spark" size={20} /></div>
          <strong>La suite arrive</strong>
          <p>Les tournois et le streaming se préparent.</p>
          <Link href="/a-venir" className="promo-link">Voir la feuille de route <Icon name="arrow" size={15} /></Link>
        </div>
        <Link className={`side-link${pathname === "/profil" ? " active" : ""}`} href="/profil">
          <Icon name="settings" size={19} />
          <span>Mon profil</span>
        </Link>
        <div className="sidebar-foot">
          <span className="status-dot" />
          {demoMode ? "Données de démonstration" : "Supabase configuré"}
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="mobile-brand">
            <Link className="brand" href="/">
              <span className="brand-mark">U</span>
              <span>up<span className="brand-light">hub</span></span>
            </Link>
          </div>
          <div className="breadcrumbs">
            <span>UpHub</span><Icon name="chevron" size={14} />
            <span className="breadcrumb-current">{links.find((item) => item.href === pathname)?.label ?? (pathname === "/profil" ? "Mon profil" : "Découvrir")}</span>
          </div>
          <div className="top-actions">
            <Link className="top-search" href="/jeux"><Icon name="search" size={17} /><span>Explorer les jeux...</span></Link>
            <span className="top-divider" />
            <Link href="/connexion" className="button button-outline button-small">Connexion</Link>
            <Link href="/connexion?inscription=1" className="button button-primary button-small">Rejoindre</Link>
          </div>
        </header>
        {demoMode && (
          <div className="demo-banner" role="status">
            <strong>Mode démonstration — lecture seule.</strong>
            <span>Les données sont fictives et les modifications ne sont pas enregistrées.</span>
          </div>
        )}
        <div className="content-wrap">{children}</div>
        <nav className="mobile-nav" aria-label="Navigation mobile">
          {links.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link href={link.href} key={link.href} className={active ? "active" : ""}>
                <Icon name={link.icon} size={20} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
