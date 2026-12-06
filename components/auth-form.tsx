"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function AuthForm({ initialMode }: { initialMode: "signin" | "signup" }) {
  const [mode, setMode] = useState(initialMode);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const username = String(formData.get("username") ?? "").trim();
    const supabase = createClient();
    if (!supabase) {
      setMessage("L'authentification nécessite une configuration Supabase. Consulte le README.");
      return;
    }

    setBusy(true);
    setMessage("");
    const result = mode === "signup"
      ? await supabase.auth.signUp({ email, password, options: { data: { username } } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    if (mode === "signup" && !result.data.session) {
      setMessage("Compte créé. Vérifie ton adresse e-mail pour confirmer l'inscription.");
      return;
    }
    router.push("/profil");
    router.refresh();
  }

  return (
    <div className="auth-form-wrap">
      <Link href="/" className="back-link auth-back"><Icon name="chevron" size={16} /> Retour à l’accueil</Link>
      <div className="auth-heading"><div className="eyebrow">TON ESPACE GAMING</div><h2>{mode === "signup" ? "Rejoins la partie." : "Content de te revoir."}</h2><p>{mode === "signup" ? "Crée ton compte joueur en quelques secondes." : "Connecte-toi pour retrouver ta communauté."}</p></div>
      <div className="auth-tabs" role="tablist" aria-label="Connexion ou inscription">
        <button type="button" className={mode === "signin" ? "selected" : ""} onClick={() => { setMode("signin"); setMessage(""); }}>Connexion</button>
        <button type="button" className={mode === "signup" ? "selected" : ""} onClick={() => { setMode("signup"); setMessage(""); }}>Créer un compte</button>
      </div>
      <form className="auth-form" onSubmit={submit}>
        {mode === "signup" && <label>Pseudonyme<input name="username" required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" title="Lettres, chiffres et tirets bas uniquement." placeholder="Ton pseudo de joueur" autoComplete="username" /></label>}
        <label>Adresse e-mail<input name="email" type="email" required autoComplete="email" placeholder="toi@exemple.fr" /></label>
        <label>Mot de passe<input name="password" type="password" required minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="8 caractères minimum" /></label>
        {message && <p className="form-message auth-message" role="status">{message}</p>}
        <button type="submit" className="button button-primary auth-submit" disabled={busy || !isSupabaseConfigured()}>{busy ? "Un instant..." : mode === "signup" ? "Créer mon compte" : "Se connecter"} <Icon name="arrow" size={17} /></button>
      </form>
      <p className="auth-legal">En continuant, tu acceptes les conditions d’utilisation d’UpHub.</p>
      <div className="auth-secure"><Icon name="shield" size={16} /><span>Tes données restent protégées. Ton mot de passe n’est jamais stocké par UpHub.</span></div>
    </div>
  );
}
