"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import type { Game } from "@/lib/demo-data";

export function GameBrowser({ games }: { games: Game[] }) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("Tous");
  const genres = ["Tous", ...Array.from(new Set(games.map((game) => game.genre)))];
  const filtered = useMemo(
    () => games.filter((game) =>
      game.title.toLowerCase().includes(query.toLowerCase()) &&
      (genre === "Tous" || game.genre === genre),
    ),
    [games, genre, query],
  );

  return (
    <>
      <div className="catalog-tools">
        <label className="catalog-search">
          <Icon name="search" size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un jeu..." />
          <span>{filtered.length} jeux</span>
        </label>
        <div className="filter-list" aria-label="Filtrer par genre">
          {genres.map((item) => (
            <button type="button" className={`filter-chip${genre === item ? " selected" : ""}`} onClick={() => setGenre(item)} key={item}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="game-grid catalog-grid">
        {filtered.map((game, index) => (
          <Link className="game-card" href={`/jeux/${game.slug}`} id={game.slug} key={game.id} style={{ "--game-accent": game.accent } as CSSProperties}>
            <div className={`game-art game-art-${(index % 3) + 1}`} style={{ backgroundImage: `linear-gradient(180deg, transparent 12%, rgba(12, 14, 24, .95) 100%), url("${game.image_url}")` }}>
              {game.status && <span className="game-status">{game.status}</span>}
              <span className="game-card-arrow"><Icon name="arrow" size={15} /></span>
              <div className="game-card-copy">
                <span className="game-genre">{game.genre}</span>
                <h3>{game.title}</h3>
                <div className="game-meta"><span>{game.players}</span><span className="meta-divider" /><span>{game.platforms.join(" · ")}</span></div>
              </div>
            </div>
            <p className="catalog-description">{game.description}</p>
          </Link>
        ))}
        {filtered.length === 0 && <div className="empty-state"><Icon name="search" size={24} /><strong>Aucun jeu trouvé</strong><span>Essaie une autre recherche ou un autre genre.</span></div>}
      </div>
      <p className="data-note">Les fiches de jeux sont en lecture seule. La gestion du catalogue sera réservée à l’administration.</p>
    </>
  );
}
