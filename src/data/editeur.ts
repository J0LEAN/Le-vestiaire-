// Qui s'occupe du site : affiché dans « Mentions légales » et « Confidentialité ».
//
// Tant que le site ne rapporte rien, la loi permet à une personne de rester
// anonyme : seul l'hébergeur est affiché. Dès la première commission (liens
// affiliés), il faut remplir `identite` : nom, prénom, adresse et téléphone.
export const editeur: {
  /** Adresse e-mail pour écrire au site (choisie par Emilie, jamais son adresse privée sans son accord). */
  contact?: string;
  identite?: { nom: string; adresse: string; telephone: string; immatriculation?: string };
} = {};

// Adresse relevée sur vercel.com/legal/privacy-policy le 21/12/2026.
export const hebergeur = {
  nom: "Vercel Inc.",
  adresse: "440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis",
  site: "https://vercel.com",
};
