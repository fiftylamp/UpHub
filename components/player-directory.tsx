"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import type { Player } from "@/lib/demo-data";

const colors = ["#8575fa", "#ff8c70", "#54bea2", "#e8b44e", "#6aabea"];

export function PlayerDirectory({ players }: { players: Player[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return players;
    return players.filter((player) =>
      [player.username, player.bio, ...(player.favourite_games ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [players, query]);

  return (
    <>
      <div className="players-toolbar">
        <div>{filtered.length} joueurs à découvrir</div>
        <label className="player-search"><Icon name="search" size={16} /><input placeholder="Rechercher un joueur ou un jeu" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      </div>
      {filtered.length ? (
        <section className="player-grid">
          {filtered.map((player, index) => (
            <Link href={`/joueurs/${player.id}`} className="player-card" key={player.id}>
              <div className="player-card-top">
                <div className="player-avatar" style={{ backgroundColor: colors[index % colors.length] }}>
                  {player.username.slice(0, 1).toUpperCase()}
                </div>
                <span className="icon-button" aria-hidden="true"><Icon name="arrow" size={16} /></span>
              </div>
              <h2>{player.username}</h2>
              <p>{player.bio || "Aucune présentation pour le moment."}</p>
              <div className="player-games">
                {(player.favourite_games ?? []).slice(0, 3).map((game) => <span className="small-tag" key={game}>{game}</span>)}
                {!player.favourite_games?.length && <span className="small-tag">Nouveau joueur</span>}
              </div>
              <div className="player-card-footer"><span><Icon name="game" size={15} /> Joueur UpHub</span><span className="player-arrow"><Icon name="arrow" size={16} /></span></div>
            </Link>
          ))}
        </section>
      ) : <div className="empty-state"><Icon name="users" size={24} /><strong>{players.length ? "Aucun joueur trouvé" : "Pas encore de profils publics"}</strong><span>{players.length ? "Essaie un autre pseudo ou jeu favori." : "Crée ton profil pour ouvrir la voie."}</span></div>}
    </>
  );
}
