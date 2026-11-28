import type { Metadata } from "next";
import { SourcesPage } from "@/components/sources/SourcesPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sources and licences",
  description: `Every text, dataset and chart ${SITE.name} uses, study by study, with its licence.`,
};

export default function Sources() {
  return <SourcesPage />;
}
