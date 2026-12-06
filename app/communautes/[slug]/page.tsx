import Link from "next/link";
import { notFound } from "next/navigation";
import { CommunityForum } from "@/components/community-forum";
import { Icon } from "@/components/icon";
import { getCommunityBySlug, getCommunityPosts } from "@/lib/data";

export default async function CommunityDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const community = await getCommunityBySlug(slug);
  if (!community) notFound();

  const posts = await getCommunityPosts(community.id);

  return (
    <>
      <Link href="/communautes" className="back-link"><Icon name="chevron" size={16} /> Toutes les communautés</Link>
      <section className="community-detail-banner" style={{ backgroundImage: `linear-gradient(90deg, rgba(13, 15, 25, .96), rgba(13, 15, 25, .63), rgba(13, 15, 25, .2)), url("${community.image_url}")` }}>
        <span className="community-cover-icon detail-cover-icon">{community.name.slice(0, 1)}</span>
        <div className="detail-banner-copy"><div className="eyebrow"><span className="eyebrow-line" /> COMMUNAUTÉ</div><h1>{community.name}</h1><p>{community.description}</p><div className="detail-banner-meta"><span><Icon name="users" size={16} />{community.member_count.toLocaleString("fr-FR")} membres</span><span><Icon name="game" size={16} />Espace de discussion</span></div></div>
      </section>
      <CommunityForum communityId={community.id} posts={posts} />
    </>
  );
}
