import { createClient } from "@/lib/supabase/server";
import {
  demoCommunities,
  demoGames,
  demoPlayers,
  type Community,
  type Game,
  type CommunityComment,
  type CommunityPost,
  type Player,
} from "@/lib/demo-data";

export async function getGames(): Promise<Game[]> {
  const supabase = await createClient();
  if (!supabase) return demoGames;
  const { data, error } = await supabase.from("games").select("*").order("title");
  return error ? [] : (data as Game[]);
}

export async function getGameBySlug(slug: string): Promise<Game | null> {
  const supabase = await createClient();
  if (!supabase) return demoGames.find((game) => game.slug === slug) ?? null;
  const { data, error } = await supabase.from("games").select("*").eq("slug", slug).maybeSingle();
  return error || !data ? null : (data as Game);
}

export async function getCommunities(): Promise<Community[]> {
  const supabase = await createClient();
  if (!supabase) return demoCommunities;
  const [{ data, error }, { data: counts }] = await Promise.all([
    supabase.from("communities").select("*").order("created_at", { ascending: false }),
    supabase.from("community_member_counts").select("community_id, member_count"),
  ]);

  if (error || !data) return [];
  const memberCounts = new Map((counts ?? []).map((item) => [item.community_id, item.member_count]));
  return data.map((community) => ({
    ...community,
    member_count: memberCounts.get(community.id) ?? 0,
  })) as Community[];
}

export async function getPlayers(): Promise<Player[]> {
  const supabase = await createClient();
  if (!supabase) return demoPlayers;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, bio, avatar_url, favourite_games")
    .order("created_at", { ascending: false })
    .limit(24);
  return error ? [] : (data as Player[]);
}

export async function getPlayerById(id: string): Promise<Player | null> {
  const supabase = await createClient();
  if (!supabase) return demoPlayers.find((player) => player.id === id) ?? null;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, bio, avatar_url, favourite_games, platforms")
    .eq("id", id)
    .maybeSingle();
  return error || !data ? null : (data as Player);
}

export async function getCommunityBySlug(slug: string) {
  const supabase = await createClient();
  if (!supabase) return demoCommunities.find((community) => community.slug === slug) ?? null;

  const { data, error } = await supabase
    .from("communities")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  const { data: count } = await supabase
    .from("community_member_counts")
    .select("member_count")
    .eq("community_id", data.id)
    .maybeSingle();
  return {
    ...data,
    member_count: count?.member_count ?? 0,
  } as Community;
}

export async function getCommunityPosts(communityId: string) {
  const supabase = await createClient();
  if (!supabase) return [] as CommunityPost[];
  const { data, error } = await supabase
    .from("community_posts")
    .select("id, title, content, created_at, profiles(username)")
    .eq("community_id", communityId)
    .order("created_at", { ascending: false })
    .limit(30);
  if (error || !data?.length) return [];

  const postIds = data.map((post) => post.id);
  const [{ data: comments }, { data: reactions }] = await Promise.all([
    supabase
      .from("post_comments")
      .select("id, post_id, content, created_at, profiles(username)")
      .in("post_id", postIds)
      .order("created_at", { ascending: true }),
    supabase.from("post_reaction_counts").select("post_id, reaction_count").in("post_id", postIds),
  ]);
  const commentsByPost = new Map<string, CommunityComment[]>();
  for (const comment of comments ?? []) {
    const list = commentsByPost.get(comment.post_id) ?? [];
    list.push(comment as CommunityComment);
    commentsByPost.set(comment.post_id, list);
  }
  const reactionCounts = new Map((reactions ?? []).map((item) => [item.post_id, item.reaction_count]));

  return data.map((post) => ({
    ...post,
    comments: commentsByPost.get(post.id) ?? [],
    reaction_count: reactionCounts.get(post.id) ?? 0,
  })) as CommunityPost[];
}
