import { HomePage, homeMetadata } from "@/components/hub/HomePage";

export const metadata = homeMetadata("es");

export default function Inicio() {
  return <HomePage locale="es" />;
}
