import type { CatalogueTranslation } from "../../catalogue";

/**
 * The catalogue in Spanish: every category, and the studies translated so far
 * (see src/i18n/catalogue.ts). Titles and summaries name passages as Spanish
 * Bibles do (Génesis 5, Apocalipsis 12:9–10).
 */
export const es: CatalogueTranslation = {
  categories: {
    text: {
      title: "El texto",
      tab: "Texto",
      description: "La Biblia misma, tal como la imprimieron: con sus cursivas, sus letras rojas y sus signos de párrafo.",
    },
    structure: {
      title: "Estructura",
      tab: "Estructura",
      description: "Cómo están construidos los libros: mitades en espejo, bosquejos y acrósticos.",
    },
    maps: {
      title: "Mapas y lugares",
      tab: "Mapas",
      description: "Viajes, fronteras y ciudades sobre la tierra que describen.",
    },
    time: {
      title: "Tiempo",
      tab: "Tiempo",
      description: "Reinados, vidas y acontecimientos sobre una misma escala.",
    },
    people: {
      title: "Personas",
      tab: "Personas",
      description: "Familias, tribus y los doce, seguidos a lo largo del texto.",
    },
    symbols: {
      title: "Símbolos",
      tab: "Símbolos",
      description: "Números, colores, criaturas y objetos, y cada lugar donde vuelven a aparecer.",
    },
    language: {
      title: "Lengua y tipografía",
      tab: "Lengua",
      description: "Letras hebreas y griegas, nombres, y la tipografía de la página de la King James.",
    },
    prophecy: {
      title: "Profecía",
      tab: "Profecía",
      description: "Visiones en secuencia: los reinos de Daniel, las setenta semanas, los sietes del Apocalipsis.",
    },
    connections: {
      title: "Conexiones",
      tab: "Conexiones",
      description: "Referencias cruzadas y citas que unen los dos testamentos.",
    },
  },
  studies: {
    reader: {
      title: "Lector de la Biblia",
      summary:
        "Los 66 libros con las cursivas de los traductores, las letras rojas y los signos de párrafo, y las referencias cruzadas de cada versículo.",
    },
    "word-explorer": {
      title: "Explorador de palabras",
      summary: "Cada palabra del texto, contada y graficada a lo largo de los 66 libros.",
    },
    "revelation-chiasm": {
      title: "El espejo del Apocalipsis",
      summary:
        "El Apocalipsis está construido como un espejo en torno a 12:9–10. Sigue 51 pasajes emparejados desde el primer versículo hasta el centro, y de vuelta.",
      facts: [
        { label: "Libro", value: "Apocalipsis" },
        { label: "Pares en espejo", value: "51" },
        { label: "Vistas", value: "Cuadro, arcos, simetría y texto" },
      ],
    },
    chiasms: {
      title: "Quiasmos en las Escrituras",
      summary: "El mismo diseño en espejo en el relato del diluvio, los Salmos y los Evangelios.",
    },
    "book-blueprints": {
      title: "Planos de los libros",
      summary: "El bosquejo de cada libro dibujado como un solo plano, que puedes ampliar de las secciones a los versículos.",
    },
    "pauls-journeys": {
      title: "Los viajes de Pablo",
      summary: "Cuatro viajes por el mundo romano, puerto por puerto, con los versículos de cada parada.",
    },
    "exodus-route": {
      title: "La ruta del Éxodo",
      summary: "De Ramesés a los campos de Moab, por los campamentos que enumera Números 33.",
    },
    "twelve-tribes": {
      title: "Las doce tribus",
      summary: "Los repartos de tierra de Josué 13–21, dibujados sobre la tierra que describen.",
    },
    jerusalem: {
      title: "Jerusalén a través del tiempo",
      summary: "Los muros, las puertas y el templo de la ciudad, desde David hasta el sitio romano.",
    },
    kings: {
      title: "Reyes de Israel y de Judá",
      summary: "Dos linajes de reyes lado a lado, con los profetas que hablaron a cada uno.",
    },
    patriarchs: {
      title: "Las largas vidas del Génesis",
      summary: "Las edades de Génesis 5 y 11 dibujadas a escala, mostrando qué vidas coincidieron.",
    },
    "last-week": {
      title: "La última semana",
      summary: "Cada día desde la entrada en Jerusalén hasta el sepulcro vacío, en los cuatro Evangelios.",
    },
    "adam-to-christ": {
      title: "De Adán a Cristo",
      summary: "Las genealogías de Génesis, Crónicas, Mateo y Lucas, unidas en un solo árbol.",
    },
    "the-twelve": {
      title: "Los doce",
      summary: "El nombre, la familia y el llamamiento de cada apóstol, y cada versículo que lo menciona.",
    },
    numbers: {
      title: "Los números en las Escrituras",
      summary: "Dónde vuelven a aparecer el tres, el siete, el doce y el cuarenta, y qué cuenta cada aparición.",
    },
    tabernacle: {
      title: "El tabernáculo",
      summary: "Éxodo 25–40 construido en tres dimensiones con las medidas en codos que da el texto, pieza por pieza.",
    },
    "revelation-imagery": {
      title: "Las imágenes del Apocalipsis",
      summary:
        "Colores, criaturas, metales y piedras del Apocalipsis, cada uno seguido hasta su fuente en el Antiguo Testamento.",
    },
    "alphabet-psalm": {
      title: "El salmo del alfabeto",
      summary: "Las veintidós estrofas del Salmo 119, cada una abierta por la siguiente letra del alfabeto hebreo.",
    },
    "kjv-page": {
      title: "Leer la página de la King James",
      summary: "Por qué algunas palabras van en cursiva, por qué LORD va en versalitas, y qué marca el ¶.",
    },
    names: {
      title: "Nombres y significados",
      summary: "Nombres hebreos y griegos, lo que significan, y todos los que los llevaron.",
    },
    "daniels-statue": {
      title: "La estatua de Daniel",
      summary: "Los cuatro metales de Daniel 2 junto a las cuatro bestias de Daniel 7.",
    },
    "seventy-weeks": {
      title: "Las setenta semanas",
      summary: "Daniel 9:24–27 como una línea de tiempo que puedes ajustar a cada una de las lecturas principales.",
    },
    sevens: {
      title: "Sellos, trompetas y copas",
      summary: "Los tres ciclos de siete del Apocalipsis, alineados para que veas qué se repite.",
    },
    "cross-references": {
      title: "Atlas de referencias cruzadas",
      summary: "Los enlaces de cada capítulo con el resto de la Biblia, filtrados por libro, capítulo o versículo.",
    },
    "old-in-new": {
      title: "El Antiguo en el Nuevo",
      summary: "Cada cita del Antiguo Testamento en el Nuevo, con los dos pasajes lado a lado.",
    },
  },
};
