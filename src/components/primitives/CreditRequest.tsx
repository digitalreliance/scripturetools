import { creditRequestUrl } from "@/lib/contribute";

/**
 * The one way the project asks for an unknown origin: "If you know who made it,
 * tell us so we can credit them.", with "tell us" linked to the Contribute
 * form. Pass the study when the credit belongs to one.
 */
export function CreditRequest({ study, className }: { study?: { slug: string; title: string }; className?: string }) {
  return (
    <span className={className}>
      If you know who made it,{" "}
      <a className="underline decoration-current/40 underline-offset-3 transition-colors hover:decoration-current" href={creditRequestUrl(study)}>
        tell us
      </a>{" "}
      so we can credit them.
    </span>
  );
}
