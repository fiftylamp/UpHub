create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,24}$'),
  bio text not null default '' check (char_length(bio) <= 280),
  avatar_url text check (avatar_url is null or avatar_url ~ '^https?://'),
  favourite_games text[] not null default '{}' check (cardinality(favourite_games) <= 8),
  platforms text[] not null default '{}' check (
    cardinality(platforms) <= 5
    and platforms <@ array['PC', 'PlayStation', 'Xbox', 'Switch', 'Mobile']::text[]
  ),
  created_at timestamptz not null default now()
);

create unique index profiles_username_lower_idx on public.profiles (lower(username));

create table public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  genre text not null,
  platforms text[] not null default '{}',
  description text not null default '',
  image_url text not null default '',
  accent text not null default '#8b78ff',
  players text not null default '',
  status text,
  created_at timestamptz not null default now()
);

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 3 and 50),
  description text not null check (char_length(description) between 10 and 300),
  game_id uuid references public.games(id) on delete set null,
  image_url text not null default '',
  owner_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member', 'moderator')),
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 100),
  content text not null check (char_length(content) between 3 and 2000),
  created_at timestamptz not null default now()
);

create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) between 2 and 1000),
  created_at timestamptz not null default now()
);

create table public.post_reactions (
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index communities_game_id_idx on public.communities (game_id);
create index community_members_user_id_idx on public.community_members (user_id);
create index community_posts_community_created_idx on public.community_posts (community_id, created_at desc);
create index post_comments_post_created_idx on public.post_comments (post_id, created_at);

create view public.community_member_counts as
  select community_id, count(*)::integer as member_count
  from public.community_members
  group by community_id;

grant select on public.community_member_counts to anon, authenticated;

create view public.post_reaction_counts as
  select post_id, count(*)::integer as reaction_count
  from public.post_reactions
  group by post_id;

grant select on public.post_reaction_counts to anon, authenticated;

create or replace function public.is_uphub_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'moderator'), false);
$$;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_username text;
  candidate text;
begin
  base_username := lower(regexp_replace(
    coalesce(new.raw_user_meta_data ->> 'username', split_part(coalesce(new.email, ''), '@', 1)),
    '[^A-Za-z0-9_]', '', 'g'
  ));
  if char_length(base_username) < 3 then
    base_username := 'joueur_' || left(replace(new.id::text, '-', ''), 8);
  end if;
  base_username := left(base_username, 17);
  candidate := base_username;
  if exists (select 1 from public.profiles where lower(username) = lower(candidate)) then
    candidate := base_username || '_' || left(replace(new.id::text, '-', ''), 6);
  end if;

  insert into public.profiles (id, username)
  values (new.id, candidate)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

create or replace function public.add_community_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.owner_id is not null then
    insert into public.community_members (community_id, user_id, role)
    values (new.id, new.owner_id, 'owner')
    on conflict (community_id, user_id) do nothing;
  end if;
  return new;
end;
$$;

create trigger on_community_created
  after insert on public.communities
  for each row execute procedure public.add_community_owner();

alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.community_posts enable row level security;
alter table public.post_comments enable row level security;
alter table public.post_reactions enable row level security;

create policy "Profiles are publicly readable"
  on public.profiles for select using (true);
create policy "Players update their own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "UpHub administrators manage profiles"
  on public.profiles for all using (public.is_uphub_admin()) with check (public.is_uphub_admin());

create policy "Games are publicly readable"
  on public.games for select using (true);
create policy "UpHub administrators manage games"
  on public.games for all using (public.is_uphub_admin()) with check (public.is_uphub_admin());

create policy "Communities are publicly readable"
  on public.communities for select using (true);
create policy "Authenticated players create communities"
  on public.communities for insert with check (auth.uid() = owner_id);
create policy "Community owners update their communities"
  on public.communities for update using (auth.uid() = owner_id or public.is_uphub_admin())
  with check (auth.uid() = owner_id or public.is_uphub_admin());
create policy "Community owners and admins delete communities"
  on public.communities for delete using (auth.uid() = owner_id or public.is_uphub_admin());

create policy "Players and community owners can read memberships"
  on public.community_members for select using (
    auth.uid() = user_id
    or public.is_uphub_admin()
    or exists (
      select 1 from public.communities
      where communities.id = community_id and communities.owner_id = auth.uid()
    )
  );
create policy "Players join as members"
  on public.community_members for insert with check (auth.uid() = user_id and role = 'member');
create policy "Players leave communities"
  on public.community_members for delete using (
    auth.uid() = user_id
    or public.is_uphub_admin()
    or exists (
      select 1 from public.communities
      where communities.id = community_id and communities.owner_id = auth.uid()
    )
  );

create policy "Community posts are publicly readable"
  on public.community_posts for select using (true);
create policy "Members publish in their communities"
  on public.community_posts for insert with check (
    auth.uid() = author_id
    and exists (
      select 1 from public.community_members
      where community_members.community_id = community_posts.community_id
        and community_members.user_id = auth.uid()
    )
  );
create policy "Authors and admins manage community posts"
  on public.community_posts for update using (auth.uid() = author_id or public.is_uphub_admin())
  with check (
    public.is_uphub_admin()
    or (
      auth.uid() = author_id
      and exists (
        select 1 from public.community_members
        where community_members.community_id = community_posts.community_id
          and community_members.user_id = auth.uid()
      )
    )
  );
create policy "Authors and admins delete community posts"
  on public.community_posts for delete using (auth.uid() = author_id or public.is_uphub_admin());

create policy "Comments are publicly readable"
  on public.post_comments for select using (true);
create policy "Community members comment on posts"
  on public.post_comments for insert with check (
    auth.uid() = author_id
    and exists (
      select 1 from public.community_posts
      join public.community_members on community_members.community_id = community_posts.community_id
      where community_posts.id = post_id and community_members.user_id = auth.uid()
    )
  );
create policy "Comment authors and admins delete comments"
  on public.post_comments for delete using (auth.uid() = author_id or public.is_uphub_admin());

create policy "Players read their own reactions"
  on public.post_reactions for select using (auth.uid() = user_id);
create policy "Community members react to posts"
  on public.post_reactions for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.community_posts
      join public.community_members on community_members.community_id = community_posts.community_id
      where community_posts.id = post_id and community_members.user_id = auth.uid()
    )
  );
create policy "Players remove their own reactions"
  on public.post_reactions for delete using (auth.uid() = user_id);

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.games, public.communities, public.community_posts, public.post_comments to anon, authenticated;
grant insert, update, delete on public.profiles to authenticated;
grant insert, update, delete on public.games to authenticated;
grant insert, update, delete on public.communities to authenticated;
grant select, insert, delete on public.community_members to authenticated;
grant insert, update, delete on public.community_posts to authenticated;
grant insert, delete on public.post_comments to authenticated;
grant select, insert, delete on public.post_reactions to authenticated;
grant execute on function public.is_uphub_admin() to anon, authenticated;
