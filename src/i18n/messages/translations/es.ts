import type { Translation } from "../../types";
import type { en } from "./en";

/** The Translations page in Spanish (see ./en.ts). */
export const es: Translation<typeof en> = {
  meta: {
    title: "Traducciones",
    description: "Qué páginas y estudios de {name} se pueden leer en cada idioma, y cómo ayudar a traducirlos.",
  },
  hero: {
    eyebrow: "Traducciones",
    title: "Cada página, en cada idioma",
    lede: "{name} se escribe primero en inglés. Después, cada página y cada estudio se traduce por separado, y cada traducción se compara con el inglés del que salió, para que ningún cambio en inglés se quede atrás.",
    languages: "Idiomas",
    translatedInto: "Traducido al {language}",
    ofTotal: "{done} de {total}",
    needsUpdate: "Por actualizar",
  },
  matrix: {
    title: "En qué punto está cada parte",
    lede: "Cada parte del sitio que tiene texto que traducir, y cuánto ha avanzado cada idioma. Una parte traducida enlaza a su página en ese idioma.",
    area: "Parte del sitio",
    legend: "Leyenda",
    groups: {
      pages: "Páginas",
      site: "En todo el sitio",
      studies: "Estudios",
    },
    status: {
      source: "Original",
      done: "Traducida",
      outdated: "Por actualizar",
      partial: "Traducida en parte",
      missing: "Sin empezar",
    },
    statusHint: {
      source: "Escrita primero en inglés",
      done: "Cada línea, comparada con el inglés actual",
      outdated: "El inglés cambió después de traducirse",
      partial: "Algunas líneas se ven en inglés hasta que se traduzcan",
      missing: "Por ahora se ve en inglés",
    },
    count: "{done} de {total}",
    open: "Abrir {area} en {language}",
    study: "Estudio",
  },
  surfaces: {
    index: { name: "Índice", note: "La portada, los estudios más nuevos y el índice" },
    about: { name: "Acerca de", note: "Qué es el proyecto y los principios que mantiene" },
    sources: { name: "Fuentes", note: "Las fuentes y licencias de cada estudio" },
    translations: { name: "Traducciones", note: "Esta página" },
    offline: { name: "Página sin conexión", note: "Lo que se ve, sin conexión, en una página que no está guardada" },
    notFound: { name: "Página no encontrada", note: "Adónde lleva un enlace roto" },
    site: { name: "Navegación y pie de página", note: "Los menús y enlaces que comparten todas las páginas" },
    catalogue: { name: "Nombres y resúmenes de los estudios", note: "Cómo el índice presenta cada estudio y categoría" },
    books: { name: "Nombres de los libros", note: "Los 66 libros, tal como los nombra la interfaz" },
    search: { name: "Búsqueda", note: "La paleta ⌘K" },
    studyFrame: { name: "Marco de los estudios", note: "La barra superior, los paneles, la hoja Acerca de y Compartir, comunes a todos los estudios" },
    deviceGate: { name: "Aviso para teléfonos", note: "Lo que ve un teléfono en lugar de un estudio" },
  },
  bibles: {
    title: "La Biblia en cada idioma",
    lede: "Cada página cita una sola Biblia de dominio público, instalada desde su fuente y comprobada con pruebas, nunca escrita a mano. Las dos comparten los mismos capítulos y números de versículo, así que una referencia señala el mismo lugar en cada una.",
    language: "Idioma",
    bible: "Biblia",
    licence: "Licencia",
    publicDomain: "Dominio público",
    verses: "Versículos",
    kjvNote: "El texto estándar de 1769, de {source}.",
    rv1909Note: "De {source}. La Reina-Valera 1960 tiene derechos de autor, así que el sitio usa la revisión de 1909 de la que nació. {empty} versículos quedan vacíos donde las Biblias en español numeran los versículos de otra manera; sus palabras están en el versículo de al lado.",
    readMore: "Cómo se instaló",
  },
  how: {
    title: "Cómo funciona la traducción",
    steps: {
      first: {
        title: "Primero en inglés",
        body: "Cada página y cada estudio nuevo se construye y se revisa en inglés. Su traducción es un trabajo aparte, así que un estudio nuevo nunca espera por ella.",
      },
      second: {
        title: "La traducción, un paso propio",
        body: "Un traductor, o alguien que colabora con la ayuda de un asistente de IA, traslada cada línea, cita la Biblia solo del texto instalado de ese idioma, y señala lo que sigue en inglés.",
      },
      third: {
        title: "Siempre al día",
        body: "Cada traducción guarda el inglés del que salió. Cuando ese inglés cambia, las pruebas enumeran cada línea que hay que actualizar, y esta página marca la parte “Por actualizar” hasta que se haga.",
      },
    },
  },
  help: {
    title: "Ayuda a traducir",
    lede: "No necesitas saber programar para ayudar. Señala una palabra que suena mal, ofrécete a revisar una página o propón un idioma nuevo.",
    guide: "Leer la guía de traducción",
    guideHint: "En inglés: cómo se traducen las páginas y qué palabras usamos en cada idioma",
    offer: "Ofrecer una traducción o una corrección",
    offerHint: "Abre un formulario breve en GitHub",
  },
};
