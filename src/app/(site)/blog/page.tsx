import { BlogDirectory } from "@/components/blog/blog-directory";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ category?: string; tag?: string; q?: string; view?: string }>;
};

export default function BlogPage({ searchParams }: Props) {
  return (
    <BlogDirectory
      searchParams={searchParams}
      basePath="/blog"
      eyebrow="Blog & insights"
      title="Ideas for a fairer Canada"
      description="Analysis, explainers, and stories grounded in community experience."
    />
  );
}
