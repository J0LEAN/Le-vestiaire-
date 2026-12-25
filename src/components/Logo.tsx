// Logo « petit cintre » : le nom en minuscules (Bricolage Grotesque),
// le point du « i » de « cintre » est remplacé par un petit cintre plein vieux rose.
// Tout est en « em » : le logo suit la taille de texte qu'on lui donne.
export function Logo({ className = "", hangerClassName = "text-rose" }: { className?: string; hangerClassName?: string }) {
  return (
    <span
      className={`whitespace-nowrap font-serif font-bold lowercase ${className}`}
      style={{ letterSpacing: "-0.035em" }}
      aria-label="Petit cintre"
    >
      <span aria-hidden="true">
        petit c{"\u0131"}
        <span className="relative inline-block w-0" style={{ verticalAlign: "0.54em" }}>
          <svg
            viewBox="-16 -25 32 27"
            className={`absolute bottom-0 ${hangerClassName}`}
            style={{ left: "-0.229em", width: "0.32em" }}
          >
            <path d="M-14 0 0-10 14 0Z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
            <path d="M0-10v-2c0-2.2 4.4-2.8 4.4-6.2a4.4 4.4 0 0 0-8.8 0" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
          </svg>
        </span>
        ntre
      </span>
    </span>
  );
}
