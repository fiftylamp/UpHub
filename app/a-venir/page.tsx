import Link from "next/link";
import { Icon } from "@/components/icon";

const roadmap = [
  { title: "Accueil, jeux & communautés", state: "Disponible", detail: "Découvrir le catalogue, créer son profil et rejoindre ou lancer une communauté." },
  { title: "Profils joueurs enrichis", state: "En préparation", detail: "Statistiques, amis et progression personnalisée." },
  { title: "Streaming & créateurs", state: "À venir", detail: "Découvrir des streamers et accéder à leurs chaînes." },
  { title: "Tournois & événements", state: "À venir", detail: "Créer des compétitions, s'inscrire et suivre les résultats." },
];

export default function ComingSoonPage() {
  return (
    <>
      <div className="page-title-block">
        <div className="eyebrow"><span className="eyebrow-line" /> EN CONSTRUCTION</div>
        <h1>Le hub grandit.</h1>
        <p>UpHub se construit étape par étape. Voici ce qui est réellement disponible aujourd’hui.</p>
      </div>
      <section className="roadmap-list">{roadmap.map((item, index) => <article className="roadmap-item" key={item.title}><span className={`roadmap-number${index === 0 ? " done" : ""}`}>{index === 0 ? <Icon name="spark" size={17} /> : `0${index + 1}`}</span><div><h2>{item.title}</h2><p>{item.detail}</p></div><span className={`roadmap-state${index === 0 ? " done" : ""}`}>{item.state}</span></article>)}</section>
      <div className="inline-cta"><div><strong>Construisons les prochaines étapes ensemble.</strong><span>Commence par rejoindre ou créer une communauté.</span></div><Link className="button button-primary" href="/communautes">Découvrir les communautés <Icon name="arrow" size={16} /></Link></div>
    </>
  );
}
