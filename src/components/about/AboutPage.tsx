import { SiteFooter } from "@/components/hub/SiteFooter";
import { SiteNav } from "@/components/hub/SiteNav";
import { AboutSection, CONTAINER } from "./kit";
import { Opening } from "./Opening";
import { RunningHead } from "./RunningHead";
import { ABOUT_SECTIONS } from "./sections";

/** The opening's place in the running head and the Sections menu. */
const OPENING = { id: "top", title: "The whole Bible" };

/**
 * The About page: the site's navigation over the opening (every verse of the
 * KJV taking shape as the reader scrolls), then each section of ABOUT_SECTIONS
 * in turn, numbered, and the site's footer. The running head names the section
 * being read once the navigation has scrolled away.
 */
export function AboutPage() {
  return (
    <>
      <RunningHead sections={[OPENING, ...ABOUT_SECTIONS.map(({ id, title }, i) => ({ id, title, number: i + 1 }))]} after="about-nav" />
      <main>
        <section
          id={OPENING.id}
          aria-label={OPENING.title}
          data-about-section=""
          data-tone="cover"
          className="theme-cover relative isolate bg-cover text-cover-ink"
        >
          <div aria-hidden className="grain pointer-events-none absolute inset-0 -z-10 opacity-70 mix-blend-soft-light" />
          {/* The navigation scrolls away over the pinned opening. */}
          <div id="about-nav" className="absolute inset-x-0 top-0 z-20">
            <div className={CONTAINER}>
              <SiteNav page="about" />
            </div>
          </div>
          <Opening />
        </section>

        {ABOUT_SECTIONS.map(({ id, title, tone, Body }, i) => (
          <AboutSection key={id} id={id} title={title} tone={tone}>
            <Body id={id} number={i + 1} title={title} tone={tone} />
          </AboutSection>
        ))}
      </main>
      <SiteFooter page="about" top={OPENING.id} />
    </>
  );
}
