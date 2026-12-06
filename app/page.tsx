import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/icon";
import { getCommunities, getGames } from "@/lib/data";

export default async function HomePage() {
  const [games, communities] = await Promise.all([getGames(), getCommunities()]);
  const featured = games.slice(0, 3);

  return (
    <>
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> TON ESPACE GAMING</div>
          <h1>Le jeu est meilleur <span>ensemble.</span></h1>
          <p className="page-intro">Trouve tes prochains jeux, rencontre des joueurs et rejoins les communautés qui te ressemblent.</p>
        </div>
        <Link href="/communautes" className="button button-primary">
          Explorer les communautés <Icon name="arrow" size={17} />
        </Link>
      </section>

      <section className="hero-card">
        <div className="hero-art" role="img" aria-label="Illustration d'une arène de jeu vidéo" />
        <div className="hero-content">
          <span className="pill pill-live"><span className="live-dot" /> LA COMMUNAUTÉ T’ATTEND</span>
          <h2>Ta prochaine<br />aventure commence ici.</h2>
          <p>Un hub pour découvrir, partager et jouer à ta façon.</p>
          <Link className="button button-white" href="/connexion?inscription=1">Créer mon compte <Icon name="arrow" size={17} /></Link>
        </div>
        <div className="hero-decoration">UP<br />HUB</div>
        <div className="hero-glow" />
      </section>

      <div className="section-heading">
        <div><div className="eyebrow">À LA UNE</div><h2>Jeux populaires</h2></div>
        <Link className="text-link" href="/jeux">Voir tous les jeux <Icon name="arrow" size={16} /></Link>
      </div>
      <section className="game-grid home-game-grid" aria-label="Jeux populaires">
        {featured.map((game, index) => (
          <Link className="game-card" href={`/jeux/${game.slug}`} key={game.id} style={{ "--game-accent": game.accent } as CSSProperties}>
            <div className={`game-art game-art-${index + 1}`} style={{ backgroundImage: `linear-gradient(180deg, transparent 20%, rgba(12, 14, 24, .93) 100%), url("${game.image_url}")` }}>
              {game.status && <span className="game-status">{game.status}</span>}
              <span className="game-card-arrow"><Icon name="arrow" size={15} /></span>
              <div className="game-card-copy">
                <span className="game-genre">{game.genre}</span>
                <h3>{game.title}</h3>
                <div className="game-meta"><span>{game.players}</span><span className="meta-divider" /><span>{game.platforms.slice(0, 2).join(" · ")}</span></div>
              </div>
            </div>
          </Link>
        ))}
      </section>

      <div className="dashboard-grid">
        <section>
          <div className="section-heading compact-heading">
            <div><div className="eyebrow">TROUVE TON GROUPE</div><h2>Communautés à découvrir</h2></div>
            <Link className="text-link" href="/communautes">Tout voir <Icon name="arrow" size={16} /></Link>
          </div>
          <div className="community-list">
            {communities.slice(0, 3).map((community) => (
              <Link href={`/communautes/${community.slug}`} className="community-row" key={community.id}>
                <div className="community-avatar" style={{ backgroundImage: `linear-gradient(135deg, rgba(20,22,32,.08), rgba(20,22,32,.65)), url("${community.image_url}")` }}>
                  {community.name.slice(0, 1)}
                </div>
                <div className="community-details"><strong>{community.name}</strong><span>{community.description}</span></div>
                <div className="community-count"><Icon name="users" size={15} />{community.member_count.toLocaleString("fr-FR")}</div>
                <Icon name="chevron" size={17} className="row-chevron" />
              </Link>
            ))}
            {communities.length === 0 && <p className="empty-note">Aucune communauté pour le moment. La première pourrait être la tienne.</p>}
          </div>
        </section>
        <aside className="side-card next-card">
          <div className="card-kicker"><span className="card-kicker-icon"><Icon name="spark" size={16} /></span> BIENTÔT SUR UPHUB</div>
          <h3>Plus de jeu.<br /><span>Plus de liens.</span></h3>
          <p>Les événements, les tournois et les lives arrivent dans les prochaines étapes.</p>
          <Link className="text-link" href="/a-venir">Découvrir la suite <Icon name="arrow" size={16} /></Link>
          <div className="next-card-mark">U</div>
        </aside>
      </div>

      <footer className="page-footer"><span>© 2026 UpHub</span><span>Un projet pour les joueurs, par les joueurs.</span></footer>
    </>
  );
}
