import type { MetadataRoute } from "next";
import { caseStudies } from "@/content/work";
import { studyPath } from "@/lib/portfolio";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...caseStudies.map(studyPath), "/ask", "/evals"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
