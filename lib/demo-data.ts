export type Game = {
  id: string;
  slug: string;
  title: string;
  genre: string;
  platforms: string[];
  description: string;
  image_url: string;
  accent: string;
  players: string;
  status?: string;
};

export type Community = {
  id: string;
  slug: string;
  name: string;
  description: string;
  game_id: string | null;
  image_url: string;
  member_count: number;
};

export type Player = {
  id: string;
  username: string;
  bio: string;
  avatar_url: string | null;
  favourite_games: string[];
  platforms?: string[];
};

export type CommunityComment = {
  id: string;
  content: string;
  created_at: string;
  profiles: { username: string } | { username: string }[] | null;
};

export type CommunityPost = {
  id: string;
  title: string;
  content: string;
  created_at: string;
  profiles: { username: string } | { username: string }[] | null;
  comments: CommunityComment[];
  reaction_count: number;
};

export const demoGames: Game[] = [
  {
    id: "game-valorant",
    slug: "valorant",
    title: "VALORANT",
    genre: "Tir tactique",
    platforms: ["PC"],
    description: "Un jeu de tir tactique en 5 contre 5 où précision et stratégie font la différence.",
    image_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=85",
    accent: "#fc5964",
    players: "5v5",
    status: "Tendance",
  },
  {
    id: "game-elden-ring",
    slug: "elden-ring",
    title: "ELDEN RING",
    genre: "Action-RPG",
    platforms: ["PC", "PlayStation", "Xbox"],
    description: "Explorez l'Entre-terre et écrivez votre propre légende dans un monde ouvert mystérieux.",
    image_url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=85",
    accent: "#d4a557",
    players: "1 joueur",
  },
  {
    id: "game-apex",
    slug: "apex-legends",
    title: "APEX LEGENDS",
    genre: "Battle royale",
    platforms: ["PC", "PlayStation", "Xbox", "Switch"],
    description: "Formez votre escouade de légendes et décrochez la victoire dans l'arène.",
    image_url: "https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=1200&q=85",
    accent: "#fb654e",
    players: "3 joueurs",
    status: "Populaire",
  },
  {
    id: "game-league",
    slug: "league-of-legends",
    title: "LEAGUE OF LEGENDS",
    genre: "MOBA",
    platforms: ["PC"],
    description: "Choisissez votre champion et faites équipe pour dominer la Faille de l'invocateur.",
    image_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=85",
    accent: "#7a9cf5",
    players: "5v5",
  },
  {
    id: "game-minecraft",
    slug: "minecraft",
    title: "MINECRAFT",
    genre: "Aventure / Sandbox",
    platforms: ["PC", "PlayStation", "Xbox", "Switch", "Mobile"],
    description: "Construisez, explorez et survivez dans un univers entièrement fait de blocs.",
    image_url: "https://images.unsplash.com/photo-1607513746994-51f730a44832?auto=format&fit=crop&w=1200&q=85",
    accent: "#7dcc91",
    players: "1–8 joueurs",
    status: "Populaire",
  },
  {
    id: "game-rocket-league",
    slug: "rocket-league",
    title: "ROCKET LEAGUE",
    genre: "Sport / Arcade",
    platforms: ["PC", "PlayStation", "Xbox", "Switch"],
    description: "Du football, des voitures propulsées et des buts spectaculaires.",
    image_url: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=85",
    accent: "#79b7ff",
    players: "3v3",
  },
];

export const demoCommunities: Community[] = [
  {
    id: "community-valorant",
    slug: "valorant-fr",
    name: "Valorant France",
    description: "Strats, agents et parties classées. La communauté francophone des joueurs tactiques.",
    game_id: "game-valorant",
    image_url: demoGames[0].image_url,
    member_count: 2480,
  },
  {
    id: "community-souls",
    slug: "les-tarnished",
    name: "Les Sans-éclat",
    description: "Guides, builds et entraide pour tous les Sans-éclat de l'Entre-terre.",
    game_id: "game-elden-ring",
    image_url: demoGames[1].image_url,
    member_count: 1320,
  },
  {
    id: "community-builders",
    slug: "les-batisseurs",
    name: "Les Bâtisseurs",
    description: "Partagez vos créations et retrouvez des joueurs pour votre prochain projet.",
    game_id: "game-minecraft",
    image_url: demoGames[4].image_url,
    member_count: 964,
  },
];

export const demoPlayers: Player[] = [
  { id: "player-1", username: "Lunae", bio: "Support le jour, stratège la nuit ✨", avatar_url: null, favourite_games: ["VALORANT", "Overwatch 2"] },
  { id: "player-2", username: "Nox_47", bio: "À la recherche de coéquipiers chill.", avatar_url: null, favourite_games: ["Elden Ring", "Apex Legends"] },
  { id: "player-3", username: "Mira", bio: "Exploratrice de mondes ouverts 🎮", avatar_url: null, favourite_games: ["Minecraft", "Genshin Impact"] },
  { id: "player-4", username: "Kiro", bio: "Un dernier match et j'arrête.", avatar_url: null, favourite_games: ["Rocket League", "VALORANT"] },
];
