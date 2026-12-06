"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { createClient } from "@/lib/supabase/client";
import type { CommunityPost } from "@/lib/demo-data";

export function CommunityForum({ communityId, posts }: { communityId: string; posts: CommunityPost[] }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    let active = true;
    async function loadReactions() {
      if (!supabase || posts.length === 0) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !active) return;
      const { data } = await supabase
        .from("post_reactions")
        .select("post_id")
        .eq("user_id", user.id)
        .in("post_id", posts.map((post) => post.id));
      if (active && data) setLikedPosts(new Set(data.map((item) => item.post_id)));
    }
    void loadReactions();
    return () => { active = false; };
  }, [posts, supabase]);

  async function submitPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get("title") ?? "").trim();
    const content = String(formData.get("content") ?? "").trim();
    if (!supabase) {
      setMessage("Configure Supabase pour publier dans une communauté.");
      return;
    }
    setBusy(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      router.push("/connexion");
      return;
    }
    const { error } = await supabase.from("community_posts").insert({
      community_id: communityId,
      author_id: user.id,
      title,
      content,
    });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    form.reset();
    setMessage("Publication ajoutée.");
    router.refresh();
  }

  async function addComment(event: FormEvent<HTMLFormElement>, postId: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const content = String(new FormData(form).get("content") ?? "").trim();
    if (!supabase) {
      setMessage("Configure Supabase pour commenter.");
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/connexion");
      return;
    }
    const { error } = await supabase.from("post_comments").insert({
      post_id: postId,
      author_id: user.id,
      content,
    });
    if (error) {
      setMessage(error.message);
      return;
    }
    form.reset();
    setMessage("Commentaire ajouté.");
    router.refresh();
  }

  async function toggleReaction(postId: string) {
    if (!supabase) {
      setMessage("Configure Supabase pour réagir à une publication.");
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/connexion");
      return;
    }
    const liked = likedPosts.has(postId);
    const result = liked
      ? await supabase.from("post_reactions").delete().eq("post_id", postId).eq("user_id", user.id)
      : await supabase.from("post_reactions").insert({ post_id: postId, user_id: user.id });
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    setLikedPosts((current) => {
      const next = new Set(current);
      if (liked) next.delete(postId);
      else next.add(postId);
      return next;
    });
    router.refresh();
  }

  return (
    <div className="forum-layout">
      <section className="forum-posts">
        <div className="section-heading compact-heading"><div><div className="eyebrow">LE SALON</div><h2>Dernières discussions</h2></div><span className="small-tag">{posts.length} sujets</span></div>
        {posts.length ? posts.map((post) => (
          (() => {
            const profile = Array.isArray(post.profiles) ? post.profiles[0] : post.profiles;
            return (
              <article className="forum-post" key={post.id}>
                <div className="post-avatar">{profile?.username?.slice(0, 1).toUpperCase() ?? "U"}</div>
                <div className="post-content">
                  <div className="post-meta"><strong>{profile?.username ?? "Joueur UpHub"}</strong><span>{new Date(post.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span></div>
                  <h3>{post.title}</h3><p>{post.content}</p>
                  <div className="post-actions">
                    <button className={`post-action${likedPosts.has(post.id) ? " liked" : ""}`} type="button" disabled={!supabase} onClick={() => toggleReaction(post.id)}><Icon name="heart" size={15} />{post.reaction_count} J’aime</button>
                    <details className="comment-details">
                      <summary><Icon name="message" size={15} />{post.comments.length} réponse{post.comments.length === 1 ? "" : "s"}</summary>
                      <div className="comment-list">
                        {post.comments.map((comment) => {
                          const commentAuthor = Array.isArray(comment.profiles) ? comment.profiles[0] : comment.profiles;
                          return <div className="forum-comment" key={comment.id}><strong>{commentAuthor?.username ?? "Joueur UpHub"}</strong><p>{comment.content}</p></div>;
                        })}
                        <form className="comment-form" onSubmit={(event) => addComment(event, post.id)}>
                          <input name="content" required minLength={2} maxLength={1000} placeholder="Écris une réponse..." aria-label="Écris une réponse" disabled={!supabase} />
                          <button className="icon-button" aria-label="Envoyer la réponse" disabled={!supabase}><Icon name="arrow" size={15} /></button>
                        </form>
                      </div>
                    </details>
                  </div>
                </div>
              </article>
            );
          })()
        )) : <div className="empty-state forum-empty"><Icon name="message" size={23} /><strong>La discussion commence avec toi.</strong><span>Sois le premier à lancer un sujet dans le salon.</span></div>}
      </section>
      <aside className="forum-compose">
        <div className="eyebrow">LANCER UN SUJET</div>
        <h2>La parole est à toi.</h2>
        <p>Partage un conseil, pose une question ou propose une partie.</p>
        <form onSubmit={submitPost}>
          <label>Titre<input required name="title" minLength={3} maxLength={100} placeholder="De quoi veux-tu parler ?" disabled={!supabase} /></label>
          <label>Message<textarea required name="content" minLength={3} maxLength={2000} placeholder="Écris ton message..." disabled={!supabase} /></label>
          {message && <p className="form-message">{message}</p>}
          <button className="button button-primary" disabled={busy || !supabase}>{busy ? "Publication..." : "Publier"} <Icon name="arrow" size={16} /></button>
        </form>
      </aside>
      {message && <p className="form-message forum-message" role="status">{message}</p>}
    </div>
  );
}
