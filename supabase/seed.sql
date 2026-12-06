insert into public.games (slug, title, genre, platforms, description, image_url, accent, players, status)
values
  ('valorant', 'VALORANT', 'Tir tactique', array['PC'], 'Un jeu de tir tactique en 5 contre 5 où précision et stratégie font la différence.', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=85', '#fc5964', '5v5', 'Tendance'),
  ('elden-ring', 'ELDEN RING', 'Action-RPG', array['PC', 'PlayStation', 'Xbox'], 'Explorez l''Entre-terre et écrivez votre propre légende dans un monde ouvert mystérieux.', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=85', '#d4a557', '1 joueur', null),
  ('apex-legends', 'APEX LEGENDS', 'Battle royale', array['PC', 'PlayStation', 'Xbox', 'Switch'], 'Formez votre escouade de légendes et décrochez la victoire dans l''arène.', 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=1200&q=85', '#fb654e', '3 joueurs', 'Populaire'),
  ('league-of-legends', 'LEAGUE OF LEGENDS', 'MOBA', array['PC'], 'Choisissez votre champion et faites équipe pour dominer la Faille de l''invocateur.', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=85', '#7a9cf5', '5v5', null),
  ('minecraft', 'MINECRAFT', 'Aventure / Sandbox', array['PC', 'PlayStation', 'Xbox', 'Switch', 'Mobile'], 'Construisez, explorez et survivez dans un univers entièrement fait de blocs.', 'https://images.unsplash.com/photo-1607513746994-51f730a44832?auto=format&fit=crop&w=1200&q=85', '#7dcc91', '1–8 joueurs', 'Populaire'),
  ('rocket-league', 'ROCKET LEAGUE', 'Sport / Arcade', array['PC', 'PlayStation', 'Xbox', 'Switch'], 'Du football, des voitures propulsées et des buts spectaculaires.', 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=85', '#79b7ff', '3v3', null)
on conflict (slug) do update set
  title = excluded.title,
  genre = excluded.genre,
  platforms = excluded.platforms,
  description = excluded.description,
  image_url = excluded.image_url,
  accent = excluded.accent,
  players = excluded.players,
  status = excluded.status;

insert into public.communities (slug, name, description, game_id, image_url)
select 'valorant-fr', 'Valorant France', 'Strats, agents et parties classées. La communauté francophone des joueurs tactiques.', id, image_url
from public.games where slug = 'valorant'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  game_id = excluded.game_id,
  image_url = excluded.image_url;

insert into public.communities (slug, name, description, game_id, image_url)
select 'les-tarnished', 'Les Sans-éclat', 'Guides, builds et entraide pour tous les Sans-éclat de l''Entre-terre.', id, image_url
from public.games where slug = 'elden-ring'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  game_id = excluded.game_id,
  image_url = excluded.image_url;

insert into public.communities (slug, name, description, game_id, image_url)
select 'les-batisseurs', 'Les Bâtisseurs', 'Partagez vos créations et retrouvez des joueurs pour votre prochain projet.', id, image_url
from public.games where slug = 'minecraft'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  game_id = excluded.game_id,
  image_url = excluded.image_url;
