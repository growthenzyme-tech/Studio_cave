import BlogManagerPage from "@/components/admin/BlogManagerPage";

export default async function NewAdminBlogPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  return <BlogManagerPage view="editor" editSlug={edit} />;
}
