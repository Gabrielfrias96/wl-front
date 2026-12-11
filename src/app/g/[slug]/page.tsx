import GroupWishlistClient from "@/components/GroupWishlistClient";

export default async function GroupPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <GroupWishlistClient slug={slug} />;
}
