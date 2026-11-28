/**
 * Every page in Spanish. The root layout's <html> says lang="en" in the
 * prerendered HTML; the boot script corrects it to "es" before the first
 * paint on these pages, and LocaleRoute keeps it right as the reader moves
 * between languages. This wrapper marks the page's own content as Spanish
 * for anything that reads the HTML without running scripts.
 */
export default function SpanishLayout({ children }: LayoutProps<"/es">) {
  return (
    <div lang="es" className="contents">
      {children}
    </div>
  );
}
