import { CommunityBrowser } from "@/components/community-browser";
import { getCommunities, getGames } from "@/lib/data";

export default async function CommunitiesPage() {
  const [communities, games] = await Promise.all([getCommunities(), getGames()]);

  return (
    <>
      <div className="page-title-block">
        <div className="eyebrow"><span className="eyebrow-line" /> JOUER ENSEMBLE</div>
        <h1>Trouve ta communauté.</h1>
        <p>Des joueurs qui partagent tes jeux, tes envies et tes prochaines aventures.</p>
      </div>
      <CommunityBrowser communities={communities} games={games} />
    </>
  );
}
