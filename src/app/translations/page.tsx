import { TranslationsPage, translationsMetadata } from "@/components/translations/TranslationsPage";

export const metadata = translationsMetadata("en");

export default function Translations() {
  return <TranslationsPage locale="en" />;
}
