import { TranslationsPage, translationsMetadata } from "@/components/translations/TranslationsPage";

export const metadata = translationsMetadata("es");

export default function Traducciones() {
  return <TranslationsPage locale="es" />;
}
