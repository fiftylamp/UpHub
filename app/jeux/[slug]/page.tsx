import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { getCommunities, getGameBySlug } from "@/lib/data";

export default async function GameDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) notFound();

  const communities = (await getCommunities()).filter((community) => community.game_id === game.id);

  return (
    <>
      <Link href="/jeux" className="back-link"><Icon name="chevron" size={16} /> Tous les jeux</Link>
      <section className="game-detail-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(13, 15, 25, .97), rgba(13, 15, 25, .78), rgba(13, 15, 25, .28)), url("${game.image_url}")`, borderColor: `${game.accent}40` }}>
        <div className="game-detail-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> {game.genre.toUpperCase()}</div>
          <h1>{game.title}</h1>
          <p>{game.description}</p>
          <div className="game-facts"><span><Icon name="users" size={16} />{game.players}</span><span><Icon name="game" size={16} />{game.platforms.join(" · ")}</span></div>
        </div>
      </section>
      <div className="game-detail-columns">
        <section>
          <div className="section-heading compact-heading"><div><div className="eyebrow">JOUE ENSEMBLE</div><h2>Communautés associées</h2></div></div>
          {communities.length ? (
            <div className="community-list">
              {communities.map((community) => (
                <Link href={`/communautes/${community.slug}`} className="community-row" key={community.id}>
                  <div className="community-avatar" style={{ backgroundImage: `linear-gradient(135deg, rgba(20,22,32,.08), rgba(20,22,32,.65)), url("${community.image_url}")` }}>{community.name.slice(0, 1)}</div>
                  <div className="community-details"><strong>{community.name}</strong><span>{community.description}</span></div>
                  <Icon name="chevron" size={17} className="row-chevron" />
                </Link>
              ))}
            </div>
          ) : <p className="empty-note">Aucune communauté n’est associée à ce jeu pour le moment.</p>}
        </section>
        <aside className="game-info-card">
          <div className="eyebrow">INFORMATIONS</div>
          <div><span>Genre</span><strong>{game.genre}</strong></div>
          <div><span>Mode de jeu</span><strong>{game.players}</strong></div>
          <div><span>Plateformes</span><strong>{game.platforms.join(", ")}</strong></div>
          <p>Les avis, guides et évaluations de joueurs seront ajoutés dans une prochaine version.</p>
        </aside>
      </div>
    </>
  );
}
