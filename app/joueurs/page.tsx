import Link from "next/link";
import { Icon } from "@/components/icon";
import { PlayerDirectory } from "@/components/player-directory";
import { getPlayers } from "@/lib/data";

export default async function PlayersPage() {
  const players = await getPlayers();

  return (
    <>
      <div className="page-title-block">
        <div className="eyebrow"><span className="eyebrow-line" /> LA COMMUNAUTÉ</div>
        <h1>Les joueurs</h1>
        <p>Rencontre des passionnés et trouve tes prochains coéquipiers.</p>
      </div>
      <PlayerDirectory players={players} />
      <div className="inline-cta"><div><strong>Ta place est ici.</strong><span>Crée ton profil et partage tes jeux préférés.</span></div><Link className="button button-primary" href="/connexion?inscription=1">Créer mon profil <Icon name="arrow" size={16} /></Link></div>
    </>
  );
}
