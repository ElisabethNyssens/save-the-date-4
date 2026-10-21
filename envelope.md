# Enveloppe en PNG : positionnement des calques

Le principe : **une seule boîte de référence, et toutes les images posées dedans en position absolue, avec des valeurs en %.** Comme ça tout reste aligné quelle que soit la taille de l'écran.

## 1. Exporter les PNG sur le même plan de travail

Dans Figma (ou ton outil), place l'enveloppe fermée, le dos de l'enveloppe ouverte, le devant (la poche), le photobooth et la carte **sur un même cadre de taille fixe**, par exemple 1200×900. Exporte chaque calque **avec la taille du cadre entier** (fond transparent autour).

Résultat : tous les PNG ont exactement les mêmes dimensions, et en CSS il suffit de les empiler avec `inset: 0`. Tu n'as rien à calculer, c'est l'export qui porte le positionnement.

Pour le photobooth et la carte, exporte-les à leur position « rangée dans l'enveloppe ». L'animation les fera ensuite sortir.

## 2. La structure

L'ordre des calques fait l'effet « glissé dedans » :

```
.envelope (position: relative, aspect-ratio fixe)
 ├─ back.png        z-index 1   ← dos + rabat ouvert
 ├─ photobooth.png  z-index 2   ← entre les deux
 ├─ card.png        z-index 3
 ├─ front.png       z-index 4   ← la poche, qui cache le bas des cartes
 └─ closed.png      z-index 5   ← enveloppe fermée, masquée au clic
```

Tous les calques sont toujours présents dans le DOM. Au clic, on ajoute la classe `is-open` : l'enveloppe fermée disparaît et les transitions CSS font sortir les cartes.

```tsx
// EnvelopeScene.tsx (exemple)
import { useState } from 'react'
import closed from '../assets/wedding/envelope-closed.png'
import back from '../assets/wedding/envelope-back.png'
import front from '../assets/wedding/envelope-front.png'
import photobooth from '../assets/wedding/photobooth.png'
import card from '../assets/wedding/card.png'

export function EnvelopeScene() {
  const [open, setOpen] = useState(false)

  return (
    <div className={`envelope ${open ? 'is-open' : ''}`} onClick={() => setOpen(true)}>
      <img src={back} className="layer layer--back" alt="" />
      <img src={photobooth} className="layer layer--photobooth" alt="Photobooth" />
      <img src={card} className="layer layer--card" alt="Save the date" />
      <img src={front} className="layer layer--front" alt="" />
      <img src={closed} className="layer layer--closed" alt="Enveloppe" />
    </div>
  )
}
```

```css
.envelope {
  position: relative;
  width: min(90vw, 600px);
  aspect-ratio: 1200 / 900;   /* = dimensions de ton cadre d'export */
  margin: auto;
  cursor: pointer;
}

.layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
}

.layer--back       { z-index: 1; }
.layer--photobooth { z-index: 2; }
.layer--card       { z-index: 3; }
.layer--front      { z-index: 4; }
.layer--closed     { z-index: 5; }

/* Enveloppe fermée : disparaît au clic, sans animation */
.is-open .layer--closed { opacity: 0; }

/* Sortie des éléments : translate en % = proportionnel à la taille de l'image */
.layer--photobooth,
.layer--card {
  transition: transform 0.8s cubic-bezier(.2,.8,.2,1);
}
.is-open .layer--photobooth { transform: translate(-8%, -35%) rotate(-4deg); transition-delay: .2s; }
.is-open .layer--card       { transform: translate(6%, -45%) rotate(3deg);  transition-delay: .4s; }
```

Variante GSAP (déjà dans le projet) : au moment où `open` passe à `true`, lancer par exemple `gsap.to('.layer--card', { yPercent: -45, rotate: 3, delay: 0.4 })` au lieu des transitions CSS.

## 3. Points à surveiller

- **Les cartes qui dépassent en haut.** Quand elles sortent, elles débordent de la boîte. Ce n'est pas un problème tant que tu ne mets pas `overflow: hidden` sur `.envelope`, mais prévois de la marge au-dessus (`margin-top` ou un padding sur la scène).
- **Les clics.** Avec `pointer-events: none` sur les calques, c'est la boîte qui reçoit le clic. Si tu veux ensuite cliquer sur la carte (pour l'agrandir par exemple), remets `pointer-events: auto` sur ce calque-là. Attention : la zone cliquable sera alors tout le PNG, transparent compris. Dans ce cas, mieux vaut exporter la carte recadrée et la positionner à la main (voir ci-dessous).
- **Le poids des fichiers.** Les PNG plein cadre avec beaucoup de transparent restent légers, mais passe-les en WebP si possible. Comme tous les calques sont dans le DOM dès le départ, les images de l'enveloppe ouverte sont déjà chargées au moment du clic : pas de flash.
- **Si tu ne peux pas tout exporter au même format**, c'est-à-dire avec des images recadrées, positionne chaque élément en % de la boîte :

  ```css
  .layer--card { inset: auto; left: 18%; top: 22%; width: 64%; height: auto; }
  ```

  Pour obtenir les valeurs : `left = x_dans_figma / largeur_cadre × 100`, et pareil pour `top` et `width`.
