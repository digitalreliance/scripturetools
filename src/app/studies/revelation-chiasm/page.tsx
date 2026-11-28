import type { Metadata } from "next";
import { StudyIllustration } from "@/components/hub/illustrations";
import { getStudyOrThrow } from "@/studies/registry";
import { buildMirrorPayload } from "@/studies/revelation-chiasm/payload";
import { RevelationMirror } from "@/studies/revelation-chiasm/RevelationMirror";

const study = getStudyOrThrow("revelation-chiasm");

export const metadata: Metadata = {
  title: study.title,
  description: study.summary,
};

export default function RevelationChiasmPage() {
  // Read at build time; the client receives only Revelation and the structure.
  const payload = buildMirrorPayload();
  // The study's drawing, for its About, is rendered here so none of the set ships as script.
  const figure = <StudyIllustration id={study.illustration} palette={study.palette} className="block h-auto w-full" />;
  return <RevelationMirror payload={payload} study={study} figure={figure} />;
}
