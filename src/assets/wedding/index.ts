// Registre central des visuels du faire-part.
//
// Tous les fichiers vivent dans /public/assets/wedding/ et sont référencés ici
// par chemin statique (pas d'import bundlé) : pour remplacer un visuel, il
// suffit de déposer le nouveau fichier au même chemin, ou de changer le `src`
// ci-dessous — aucun composant à toucher.

export type WeddingAsset = {
  src: string;
  alt: string;
};

export const WEDDING_ASSETS = {
  envelopeClosed: {
    src: "/assets/wedding/envelope-closed.png",
    alt: "Enveloppe",
  },
  // Enveloppe ouverte : 4 calques exportés sur le même plan de travail (mêmes dimensions),
  // superposés dans cet ordre : dos → photomaton → lettre → devant.
  envelopeOpenBack: {
    src: "/assets/wedding/envelope-back.png",
    alt: "",
  },
  letter: {
    src: "/assets/wedding/letter.png",
    alt: "Save the date",
  },
  photobooth: {
    src: "/assets/wedding/photobooth.png",
    alt: "Bande photomaton",
  },
  envelopeOpenFront: {
    src: "/assets/wedding/envelope-front.png",
    alt: "",
  },
} as const satisfies Record<string, WeddingAsset>;
