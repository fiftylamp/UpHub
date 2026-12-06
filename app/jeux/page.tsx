import { getGames } from "@/lib/data";
import { GameBrowser } from "@/components/game-browser";

export default async function GamesPage() {
  const games = await getGames();

  return (
    <>
      <div className="page-title-block">
        <div className="eyebrow"><span className="eyebrow-line" /> L’ENCYCLOPÉDIE</div>
        <h1>À quoi tu joues ?</h1>
        <p>Explore les jeux, trouve ton prochain coup de cœur et repère les communautés associées.</p>
      </div>
      <GameBrowser games={games} />
    </>
  );
}
