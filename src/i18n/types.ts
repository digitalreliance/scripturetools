/**
 * A surface's messages: strings, nested by where they appear.
 *
 *   export const en = { cover: { tagline: "See how the Bible fits together." } } as const satisfies Messages;
 *
 * `{name}` in a string is a placeholder (`fill`), `<b>…</b>` a span a component
 * renders (`rich`). Keep every word a reader sees in the messages, never in
 * the component, once a surface is translated.
 */
export type Messages = { readonly [key: string]: string | Messages };

/**
 * A translation of English messages `T`: exactly the same keys, any wording.
 * TypeScript then fails on a missing or extra key.
 *
 *   export const es: Translation<typeof en> = { cover: { tagline: "Descubre cómo encaja la Biblia." } };
 */
export type Translation<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : Translation<T[K]>;
};
