"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Community, Game } from "@/lib/demo-data";

function makeSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function CommunityBrowser({ communities, games }: { communities: Community[]; games: Game[] }) {
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const demoMode = !isSupabaseConfigured();

  async function createCommunity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const gameId = String(form.get("game_id") ?? "");
    const supabase = createClient();

    if (!supabase) {
      setMessage("Configure Supabase pour créer une communauté.");
      return;
    }

    setBusy(true);
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      router.push("/connexion");
      return;
    }

    const { error } = await supabase.from("communities").insert({
      name,
      slug: makeSlug(name),
      description,
      game_id: gameId || null,
      owner_id: user.id,
    });
    setBusy(false);
    if (error) {
      setMessage(error.code === "23505" ? "Ce nom de communauté est déjà utilisé." : error.message);
      return;
    }
    setShowForm(false);
    setMessage("Communauté créée !");
    router.refresh();
  }

  async function joinCommunity(communityId: string) {
    const supabase = createClient();
    if (!supabase) {
      setMessage("Configure Supabase et connecte-toi pour rejoindre cette communauté.");
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/connexion");
      return;
    }
    const { error } = await supabase.from("community_members").upsert(
      { community_id: communityId, user_id: user.id },
      { onConflict: "community_id,user_id", ignoreDuplicates: true },
    );
    setMessage(error ? error.message : "Tu as rejoint la communauté !");
  }

  return (
    <>
      <div className="community-toolbar">
        <p>{communities.length} communautés</p>
        <button className="button button-primary" disabled={demoMode} onClick={() => setShowForm((value) => !value)}><Icon name="plus" size={17} /> Créer une communauté</button>
      </div>
      {showForm && (
        <form className="create-community-form" onSubmit={createCommunity}>
          <div className="form-heading"><div><strong>Créer un espace de jeu</strong><span>Les autres joueurs pourront le découvrir et le rejoindre.</span></div><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Fermer"><Icon name="close" size={17} /></button></div>
          <div className="form-row">
            <label>Nom de la communauté<input required name="name" minLength={3} maxLength={50} placeholder="Ex. Les aventuriers du dimanche" /></label>
            <label>Jeu associé<select name="game_id"><option value="">Tous les jeux</option>{games.map((game) => <option value={game.id} key={game.id}>{game.title}</option>)}</select></label>
          </div>
          <label>Présentation<textarea required name="description" minLength={10} maxLength={300} placeholder="Qu'est-ce qui rassemble votre communauté ?" /></label>
          <div className="form-actions"><span className="form-message">{message}</span><button className="button button-primary" disabled={busy}>{busy ? "Création..." : "Créer la communauté"}</button></div>
        </form>
      )}
      {!showForm && message && <p className="form-message community-message">{message}</p>}
      <div className="community-grid">
        {communities.map((community, index) => (
          <article className="community-card" key={community.id}>
            <Link href={`/communautes/${community.slug}`} className={`community-cover community-cover-${(index % 3) + 1}`} style={{ backgroundImage: `linear-gradient(180deg, rgba(14, 16, 25, .1), rgba(14, 16, 25, .72)), url("${community.image_url}")` }}>
              <span className="community-cover-icon">{community.name.slice(0, 1)}</span>
              <span className="cover-arrow"><Icon name="arrow" size={16} /></span>
            </Link>
            <div className="community-card-body">
              <div className="community-card-title"><h2><Link href={`/communautes/${community.slug}`}>{community.name}</Link></h2><span className="community-activity">À découvrir</span></div>
              <p>{community.description}</p>
              <div className="community-card-meta"><span><Icon name="users" size={15} />{community.member_count.toLocaleString("fr-FR")} membres</span><span>{games.find((game) => game.id === community.game_id)?.title ?? "Communauté gaming"}</span></div>
              <button className="button button-outline join-button" disabled={demoMode} onClick={() => joinCommunity(community.id)}>Rejoindre <Icon name="arrow" size={15} /></button>
            </div>
          </article>
        ))}
        {communities.length === 0 && <div className="empty-state"><Icon name="usersRound" size={24} /><strong>Aucune communauté ici, pour l’instant.</strong><span>Crée la première et rassemble tes coéquipiers.</span></div>}
      </div>
    </>
  );
}
