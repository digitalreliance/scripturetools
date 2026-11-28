import type { Metadata } from "next";
import { AboutPage } from "@/components/about/AboutPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `What ${SITE.name} is, the principles it keeps with the King James text, how it is built, and how to help.`,
};

export default function About() {
  return <AboutPage />;
}
