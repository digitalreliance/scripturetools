import type { Translation } from "../../types";
import type { en } from "./en";

/** Words every page shares, in Spanish (see ./en.ts). */
export const es: Translation<typeof en> = {
  nav: {
    label: "Principal",
    studies: "Estudios",
    about: "Acerca de",
    contribute: "Colaborar",
    search: "Buscar estudios",
  },
  footer: {
    label: "Pie de página",
    backToTop: "{name}, volver arriba",
    allStudies: "Todos los estudios",
    about: "Acerca de",
    sources: "Fuentes",
    translations: "Traducciones",
    printouts: "Para imprimir",
    contribute: "Colaborar",
    reportMistake: "Reportar un error",
    xComingSoon: "{name} en X, próximamente",
    comingSoon: "Próximamente",
    xProfile: "@{handle} en X",
    github: "{name} en GitHub",
    copyright: "© {year} {name}. Libre y de código abierto.",
  },
  contribute: {
    heading: "{name} es libre y de código abierto",
    lede: "Su código y sus datos son públicos: cualquiera puede revisar el trabajo o ayudar a construirlo.",
    mistake: "Reportar un error",
    mistakeHint: "Un versículo, una referencia o una etiqueta equivocados",
    idea: "Sugerir un estudio",
    ideaHint: "Una idea para algo que dibujar",
    guide: "Leer la guía para colaborar",
    guideHint: "En inglés: qué aceptamos y cómo empezar",
    github: "Abrir el proyecto en GitHub",
    offline: "No tienes conexión. Estos enlaces abren GitHub, así que la necesitan.",
    newTab: "(abre GitHub en una pestaña nueva)",
  },
  dedication: "Solo a Dios sea la gloria",
  inEnglish: "En inglés",
};
