import { seoMetadata } from "@/app/_lib/seo";
import { notFound } from "next/navigation";

/** Any unknown path inside a language shows that language's 404 page. */
export async function generateMetadata({ params }: PageProps<"/[lang]/[...missing]">) {
  const { missing } = await params;
  return seoMetadata("/[...missing]", "/" + missing.map(encodeURIComponent).join("/"));
}

export default function Missing() {
  notFound();
}
