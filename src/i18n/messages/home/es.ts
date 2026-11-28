import type { Translation } from "../../types";
import type { en } from "./en";

/** The index page in Spanish (see ./en.ts). */
export const es: Translation<typeof en> = {
  meta: {
    description:
      "Mapas, diagramas, cronologías y símbolos interactivos para estudiar la Biblia, sobre el texto de la Reina-Valera 1909 y de la King James.",
  },
  cover: {
    tagline: "Descubre cómo encaja la Biblia.",
    lede: "Mapas, diagramas, cronologías y símbolos interactivos, sobre el texto de la Biblia. Cada estudio es un pequeño instrumento para ver con claridad un patrón de las Escrituras.",
    open: "Abrir El espejo del Apocalipsis",
    browse: "Ver los estudios",
  },
  arcs: {
    whole: "Toda la Biblia",
    chapters: "Capítulos",
    crossReferences: "Referencias cruzadas",
    linksDrawn: "Enlaces entre capítulos",
    failed: "No se pudieron cargar las referencias cruzadas. Recarga la página para intentarlo de nuevo.",
    hintPointer: "Señala un libro, o selecciona la figura y usa las flechas del teclado, para seguir sus conexiones.",
    hintTouch: "Toca un libro, o desliza el dedo por ellos, para seguir sus conexiones.",
    verses: "Versículos",
    bookLinks: "Enlaces dibujados",
    strongest: "El enlace más fuerte: {a} y {b}, {n} referencias cruzadas.",
    none: "Ningún enlace es lo bastante fuerte para dibujarlo.",
    figure: "Referencias cruzadas en toda la Biblia. Usa las flechas izquierda y derecha para recorrer los libros.",
    caption: "Un diagrama de arcos con {links} enlaces entre los {chapters} capítulos de la Biblia, trazados a partir de {references} referencias cruzadas.",
    captionStrongest: "Los enlaces más fuertes: {list}.",
    captionPair: "{a} y {b} ({n})",
    captionLinks: "los más fuertes",
    captionReferences: "unas 340.000",
    groups: {
      law: "Ley",
      history: "Historia",
      wisdom: "Poesía y sabiduría",
      prophets: "Profetas",
      gospels: "Evangelios y Hechos",
      epistles: "Cartas",
      revelation: "Apocalipsis",
    },
  },
  carousel: {
    label: "Estudios nuevos y actualizados",
    updated: "Actualizado el {date}",
    added: "Publicado el {date}",
    open: "Abrir el estudio",
    pause: "Pausar la rotación",
    play: "Reanudar la rotación",
    tabs: "Estudios",
    position: "{n} de {count}",
  },
  contents: {
    title: "Índice",
    liveOne: "Uno ya está disponible",
    liveMany: "{n} ya están disponibles",
    summary: "Cada estudio, agrupado según lo que te ayuda a ver. {live} y {planned} más están previstos; los nuevos aparecen aquí a medida que se construyen.",
    untranslated: "Los estudios se traducen uno a uno: los que aún no están en español se abren en inglés.",
    allBooks: "Los {n} libros",
    live: "Disponible",
    planned: "Previsto",
    sections: "Secciones",
  },
};
