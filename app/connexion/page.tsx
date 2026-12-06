import { AuthForm } from "@/components/auth-form";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ inscription?: string }> }) {
  const { inscription } = await searchParams;
  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-grid" />
        <div className="auth-orb auth-orb-one" />
        <div className="auth-orb auth-orb-two" />
        <div className="auth-visual-copy"><span className="eyebrow"><span className="eyebrow-line" /> BIENVENUE DANS TON HUB</span><h1>Les meilleures<br />parties se jouent<br /><span>ensemble.</span></h1><p>Rencontre des joueurs qui partagent tes jeux et tes envies.</p><div className="auth-player-stack"><span>L</span><span>N</span><span>M</span><span>+</span><small>Rejoins la communauté.</small></div></div>
        <span className="auth-visual-word">UPHUB</span>
      </div>
      <div className="auth-panel"><AuthForm initialMode={inscription ? "signup" : "signin"} /></div>
    </div>
  );
}
