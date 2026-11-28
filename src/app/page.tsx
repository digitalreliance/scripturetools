import { HomePage, homeMetadata } from "@/components/hub/HomePage";

export const metadata = homeMetadata("en");

export default function Home() {
  return <HomePage locale="en" />;
}
