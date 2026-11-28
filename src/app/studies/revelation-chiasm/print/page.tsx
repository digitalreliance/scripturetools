import type { Metadata } from "next";
import { getStudyOrThrow } from "@/studies/registry";
import { RevelationMirrorPrintout } from "@/studies/revelation-chiasm/print/Printout";

const study = getStudyOrThrow("revelation-chiasm");

export const metadata: Metadata = {
  // Also the name a browser gives the PDF when the printout is saved as one.
  title: `${study.title}, printout`,
  description: `${study.title}, set on pages to print and study beside your Bible: every pair in full, room for notes.`,
};

export default function RevelationChiasmPrintoutPage() {
  return <RevelationMirrorPrintout />;
}
