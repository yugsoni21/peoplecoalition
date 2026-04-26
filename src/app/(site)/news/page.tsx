import { BlogDirectory } from "@/components/blog/blog-directory";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ category?: string; tag?: string; q?: string; view?: string }>;
};

export default function NewsPage({ searchParams }: Props) {
  return (
    <BlogDirectory
      searchParams={searchParams}
      basePath="/news"
      eyebrow="News"
      title="Latest news & analysis"
      description="Reporting, commentary, and updates from our coalition and partners."
    />
  );
}
