import { ProfileEditor } from "@/components/profile-editor";

export default function ProfilePage() {
  return (
    <>
      <div className="page-title-block">
        <div className="eyebrow"><span className="eyebrow-line" /> TON IDENTITÉ JOUEUR</div>
        <h1>Mon profil</h1>
        <p>Présente-toi aux joueurs et partage ce que tu aimes.</p>
      </div>
      <ProfileEditor />
    </>
  );
}
