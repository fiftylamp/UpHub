import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { getPlayerById } from "@/lib/data";

export default async function PlayerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const player = await getPlayerById(id);
  if (!player) notFound();

  return (
    <>
      <Link href="/joueurs" className="back-link"><Icon name="chevron" size={16} /> Tous les joueurs</Link>
      <section className="public-profile-card">
        <div className="public-profile-cover" />
        <div className="public-profile-main">
          <div className="public-profile-avatar">{player.username.slice(0, 1).toUpperCase()}</div>
          <div className="public-profile-name"><div className="eyebrow"><span className="eyebrow-line" /> PROFIL JOUEUR</div><h1>{player.username}</h1><p>{player.bio || "Ce joueur n'a pas encore ajouté de présentation."}</p></div>
        </div>
      </section>
      <div className="profile-info-grid">
        <section className="profile-info-card"><div className="eyebrow">JEUX FAVORIS</div><div className="profile-tag-list">{(player.favourite_games ?? []).map((game) => <span className="small-tag" key={game}>{game}</span>)}{!player.favourite_games?.length && <p className="quiet-label">Aucun jeu favori renseigné.</p>}</div></section>
        <section className="profile-info-card"><div className="eyebrow">PLATEFORMES</div><div className="profile-tag-list">{(player.platforms ?? []).map((platform) => <span className="small-tag" key={platform}>{platform}</span>)}{!player.platforms?.length && <p className="quiet-label">Aucune plateforme renseignée.</p>}</div></section>
      </div>
      <p className="data-note">Les profils affichent uniquement les informations publiques renseignées par leur propriétaire.</p>
    </>
  );
}
