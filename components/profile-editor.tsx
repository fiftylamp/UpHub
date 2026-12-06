"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  username: string;
  bio: string | null;
  avatar_url: string | null;
  favourite_games: string[] | null;
  platforms: string[] | null;
};

const platforms = ["PC", "PlayStation", "Xbox", "Switch", "Mobile"];

export function ProfileEditor() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const supabase = createClient();

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (active) {
        setProfile(data as Profile | null);
        setLoading(false);
      }
    }
    void loadProfile();
    return () => { active = false; };
  }, [supabase]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !profile) return;
    const form = new FormData(event.currentTarget);
    const updates = {
      username: String(form.get("username") ?? "").trim(),
      bio: String(form.get("bio") ?? "").trim(),
      favourite_games: String(form.get("favourite_games") ?? "").split(",").map((item) => item.trim()).filter(Boolean).slice(0, 8),
      platforms: platforms.filter((platform) => form.getAll("platforms").includes(platform)),
    };
    setBusy(true);
    const { error } = await supabase.from("profiles").update(updates).eq("id", profile.id);
    setBusy(false);
    setMessage(error ? error.message : "Ton profil a été mis à jour.");
    if (!error) setProfile({ ...profile, ...updates });
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
    setMessage("Tu es déconnecté.");
  }

  if (loading) return <div className="profile-state">Chargement du profil...</div>;
  if (!supabase) return <div className="profile-empty"><div className="profile-empty-icon"><Icon name="users" size={24} /></div><h2>Un profil à ton image.</h2><p>Connecte Supabase pour créer un compte, conserver ton profil et retrouver tes communautés.</p><Link className="button button-primary" href="/connexion?inscription=1">Créer un compte <Icon name="arrow" size={16} /></Link></div>;
  if (!profile) return <div className="profile-empty"><div className="profile-empty-icon"><Icon name="users" size={24} /></div><h2>Ta place t’attend.</h2><p>Connecte-toi ou crée un compte pour personnaliser ton profil joueur.</p><Link className="button button-primary" href="/connexion">Connexion <Icon name="arrow" size={16} /></Link></div>;

  return (
    <div className="profile-layout">
      <aside className="profile-preview">
        <div className="profile-preview-cover" />
        <div className="profile-big-avatar">{profile.username.slice(0, 1).toUpperCase()}</div>
        <h2>{profile.username}</h2><span className="profile-role">MEMBRE UPHUB</span>
        <p>{profile.bio || "Aucune présentation pour le moment."}</p>
        <div className="preview-section"><span>PLATEFORMES</span><div className="player-games">{(profile.platforms ?? []).map((platform) => <span className="small-tag" key={platform}>{platform}</span>)}</div></div>
        <button className="text-button" onClick={signOut}><Icon name="logout" size={16} /> Se déconnecter</button>
      </aside>
      <form className="profile-form" onSubmit={saveProfile}>
        <div className="form-heading"><div><strong>Informations du joueur</strong><span>Ces informations seront visibles sur ton profil public.</span></div></div>
        <label>Pseudonyme<input name="username" required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" defaultValue={profile.username} /></label>
        <label>À propos de toi<textarea name="bio" maxLength={280} defaultValue={profile.bio ?? ""} placeholder="Quels jeux te passionnent ? Qu'aimes-tu faire en équipe ?" /></label>
        <label>Jeux favoris <span className="label-note">Séparés par une virgule</span><input name="favourite_games" defaultValue={(profile.favourite_games ?? []).join(", ")} placeholder="VALORANT, Minecraft..." /></label>
        <fieldset><legend>Mes plateformes</legend><div className="platform-options">{platforms.map((platform) => <label key={platform}><input type="checkbox" name="platforms" value={platform} defaultChecked={profile.platforms?.includes(platform)} /><span>{platform}</span></label>)}</div></fieldset>
        {message && <p className="form-message" role="status">{message}</p>}
        <div className="form-actions"><span className="form-message">Les changements sont enregistrés dans ton compte.</span><button className="button button-primary" disabled={busy}>{busy ? "Enregistrement..." : "Enregistrer le profil"}</button></div>
      </form>
    </div>
  );
}
