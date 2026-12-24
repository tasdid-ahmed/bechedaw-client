/** Rubber-stamp mark for approved sellers. Decorative, so the text next to it must say the same. */
export function VerifiedStamp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className} fill="none" stroke="currentColor">
      <defs>
        <path id="stamp-circle" d="M100 100m-70 0a70 70 0 1 1 140 0a70 70 0 1 1-140 0" />
      </defs>
      <circle cx="100" cy="100" r="95" strokeWidth="5" />
      <circle cx="100" cy="100" r="56" strokeWidth="2.5" />
      <text fill="currentColor" stroke="none" className="font-heading font-bold" fontSize="21">
        <textPath href="#stamp-circle" textLength="432">
          Verified seller * Verified seller *
        </textPath>
      </text>
      <path d="M74 102l18 18 36-40" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
