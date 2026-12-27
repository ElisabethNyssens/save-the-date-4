import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { WEDDING_ASSETS } from "../assets/wedding";

type EnvelopeSceneProps = {
  onContinue: () => void;
};

// Hauteur vide sous l'enveloppe dans les PNG, en % de l'image (le bas de
// l'enveloppe est à ~86 %)
const ENVELOPE_BOTTOM_GAP = 14;

// Distance de départ de la lettre et du photomaton, en % de leur hauteur.
const SLIDE_DISTANCE = 12;

// Zone rectangulaire dans les PNG, en % de l'image.
type Area = { left: number; top: number; width: number; height: number };
type FocusItem = "card" | "photobooth";

// Éléments qu'on peut agrandir au premier plan. À ajuster si les PNG sont ré-exportés.
// - area : rectangle englobant l'élément dans son PNG (centre et taille de l'agrandissement).
// - hitArea : zone cliquable. Pour le photomaton, seulement sa partie visible
//   (en haut à gauche), le reste étant caché par la carte et la poche.
// - tilt : inclinaison dans le PNG, en degrés (positif = penché vers la droite),
//   compensée à l'agrandissement pour le redresser.
const FOCUS_ITEMS: Record<FocusItem, { area: Area; hitArea: Area; tilt: number; label: string }> = {
  card: {
    area: { left: 27, top: 13.5, width: 71, height: 77.5 },
    hitArea: { left: 27, top: 13.5, width: 71, height: 77.5 },
    tilt: 10.83,
    label: "Lire la carte",
  },
  photobooth: {
    area: { left: 3, top: 11, width: 44, height: 82 },
    hitArea: { left: 3, top: 11, width: 25, height: 45 },
    tilt: -13.08,
    label: "Voir les photos",
  },
};

// Agrandissement maximal au premier plan, et part maximale de l'écran que
// l'élément peut occuper (largeur, hauteur).
const FOCUS_MAX_SCALE = 2;
const FOCUS_MAX_SCREEN = { width: 0.92, height: 0.88 };

const areaStyle = ({ left, top, width, height }: Area) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
});

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Enveloppe fermée → au clic, fondu vers l'enveloppe ouverte (4 calques
// superposés), puis la lettre et le photomaton sortent de l'enveloppe.
// Les calques sont exportés sur le même plan de travail : ils s'empilent avec `inset: 0`.
export function EnvelopeScene({ onContinue }: EnvelopeSceneProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isOpeningRef = useRef(false);
  const introRef = useRef<gsap.core.Timeline | null>(null);

  const sceneRef = useRef<HTMLDivElement>(null);
  const teaserRef = useRef<HTMLParagraphElement>(null);
  const closedRef = useRef<HTMLButtonElement>(null);
  const closedImageRef = useRef<HTMLImageElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const envelopeRef = useRef<HTMLDivElement>(null);
  const photoboothRef = useRef<HTMLImageElement>(null);
  const letterRef = useRef<HTMLImageElement>(null);
  const linkRef = useRef<HTMLButtonElement>(null);
  const cardHintRef = useRef<HTMLParagraphElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const [focused, setFocused] = useState<FocusItem | null>(null);
  const focusTimelineRef = useRef<gsap.core.Timeline | null>(null);

  // 0. Arrivée sur la page : l'enveloppe apparaît, se balance à gauche puis à
  //    droite, puis le reste apparaît et l'enveloppe se met à flotter.
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      introRef.current = gsap
        .timeline()
        // Apparaît en grandissant un peu au-delà de sa taille. Pivot en bas de
        // l'enveloppe dès le départ (le changer en cours de route la ferait sauter).
        .fromTo(
          closedRef.current,
          { opacity: 0, y: 30, scale: 0.94, transformOrigin: "40% 100%" },
          { opacity: 1, y: 0, scale: 1.08, duration: 0.5, ease: "power1.out" },
        )
        // Balancement de plus en plus faible, enchaîné sans pause ("-=0.1" :
        // démarre juste avant la fin du grossissement).
        .to(
          closedRef.current,
          {
            keyframes: [
              { rotate: -6, duration: 0.4 },
              { rotate: 5, duration: 0.4 },
              { rotate: -2.5, duration: 0.35 },
              { rotate: 0, duration: 0.3 },
            ],
            ease: "sine.inOut",
          },
          "-=0.1",
        )
        // Puis retour à la taille normale.
        .to(closedRef.current, { scale: 1, duration: 0.4, ease: "power2.inOut" })
        .from(
          [teaserRef.current, hintRef.current],
          { opacity: 0, y: 10, duration: 0.6, stagger: 0.15, ease: "power2.out" },
          "-=0.15",
        )
        .from(".flowers-bl, .flowers-br", { opacity: 0, duration: 0.9, ease: "power1.out" }, "<")
        // Flottement en boucle, sur l'image (et non le bouton) pour ne pas gêner
        // le fondu de sortie au clic.
        .to(closedImageRef.current, {
          y: -8,
          rotate: 1,
          duration: 2.2,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
    }, sceneRef);

    return () => ctx.revert();
  }, []);

  // 1. Fondu de sortie de l'enveloppe fermée, puis bascule vers l'enveloppe ouverte.
  function handleOpen() {
    if (isOpeningRef.current) return;
    isOpeningRef.current = true;
    // Le clic peut arriver pendant l'intro : on l'arrête pour éviter qu'elle
    // se batte avec le fondu de sortie.
    introRef.current?.kill();

    gsap.to([teaserRef.current, closedRef.current, hintRef.current], {
      opacity: 0,
      duration: prefersReducedMotion() ? 0 : 0.35,
      ease: "power1.out",
      onComplete: () => setIsOpen(true),
    });
  }

  // 2. Fondu d'entrée de l'enveloppe ouverte, puis le photomaton et la lettre
  //    remontent hors de l'enveloppe. useLayoutEffect : les états de départ sont
  //    posés avant le premier affichage, donc rien ne « saute ».
  useLayoutEffect(() => {
    if (!isOpen) return;

    // Chaque élément part de plus bas *dans l'axe de son inclinaison* : le
    // décalage « vers le bas » est tourné du même angle que l'élément dans son PNG.
    const sliding = (["photobooth", "card"] as const).map((item) => {
      const layer = item === "card" ? letterRef.current : photoboothRef.current;
      const angle = (FOCUS_ITEMS[item].tilt * Math.PI) / 180;
      const distance = ((layer?.offsetHeight ?? 0) * SLIDE_DISTANCE) / 100;
      return {
        layer,
        x: -Math.sin(angle) * distance,
        y: Math.cos(angle) * distance,
        // Part verticale du décalage, en % de la hauteur (pour le rognage).
        drop: Math.cos(angle) * SLIDE_DISTANCE,
      };
    });
    const slidingLayers = sliding.map((s) => s.layer);

    const ctx = gsap.context(() => {
      gsap.set(envelopeRef.current, { opacity: 0 });
      gsap.set([cardHintRef.current, linkRef.current], { opacity: 0 });
      // Décalés vers le bas, et rognés d'autant en bas : leur bord visible reste
      // calé sur le bas de l'enveloppe pendant toute la montée.
      sliding.forEach(({ layer, x, y, drop }) =>
        gsap.set(layer, {
          opacity: 0,
          x,
          y,
          clipPath: `inset(0% 0% ${ENVELOPE_BOTTOM_GAP + drop}% 0%)`,
        }),
      );

      const timeline = gsap
        .timeline()
        .to(envelopeRef.current, { opacity: 1, duration: 0.5, ease: "power1.out" })
        // Le photomaton et la lettre apparaissent en fondu, encore au fond de l'enveloppe...
        .to(slidingLayers, { opacity: 1, duration: 0.4, ease: "power1.out" }, "-=0.5")
        // ...et commencent à en sortir pendant le fondu.
        .to(
          slidingLayers,
          {
            x: 0,
            y: 0,
            clipPath: `inset(0% 0% ${ENVELOPE_BOTTOM_GAP}% 0%)`,
            duration: 1.4,
            ease: "power2.out",
          },
          "<0.5",
        )
        .to(
          [cardHintRef.current, linkRef.current],
          { opacity: 1, duration: 0.4, stagger: 0.15, ease: "power1.out" },
          "-=0.3",
        );

      if (prefersReducedMotion()) timeline.progress(1);
    });

    return () => ctx.revert();
  }, [isOpen]);

  // 3. Clic sur la carte ou le photomaton : il passe au premier plan, centré,
  //    agrandi et redressé, devant un fond assombri.
  function focusItem(item: FocusItem) {
    const layer = item === "card" ? letterRef.current : photoboothRef.current;
    if (focused || !layer || !envelopeRef.current) return;
    const { area, tilt } = FOCUS_ITEMS[item];

    // Position de l'élément à l'écran (calculée depuis la boîte de l'enveloppe),
    // et agrandissement qui le garde dans l'écran.
    const box = envelopeRef.current.getBoundingClientRect();
    const width = (box.width * area.width) / 100;
    const height = (box.height * area.height) / 100;
    const left = box.left + (box.width * area.left) / 100;
    const top = box.top + (box.height * area.top) / 100;
    const scale = Math.min(
      FOCUS_MAX_SCALE,
      (window.innerWidth * FOCUS_MAX_SCREEN.width) / width,
      (window.innerHeight * FOCUS_MAX_SCREEN.height) / height,
    );
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    setFocused(item);
    const duration = prefersReducedMotion() ? 0 : 0.6;

    focusTimelineRef.current = gsap
      .timeline({
        // Au retour, l'élément reprend sa place dans la pile des calques.
        onReverseComplete: () => {
          gsap.set(layer, { zIndex: "" });
          setFocused(null);
        },
      })
      .set(layer, {
        zIndex: 11,
        // Hors de l'enveloppe, l'élément ne doit plus être rogné à son bas
        // (rognage remis automatiquement au retour, quand la timeline s'inverse).
        clipPath: "none",
        transformOrigin: `${area.left + area.width / 2}% ${area.top + area.height / 2}%`,
      })
      .to(overlayRef.current, { autoAlpha: 1, duration: duration * 0.7, ease: "power1.out" }, 0)
      .to(
        layer,
        {
          x: centerX - (left + width / 2),
          y: centerY - (top + height / 2),
          scale,
          rotate: -tilt,
          duration,
          ease: "power3.out",
        },
        0,
      );
  }

  // 4. Clic n'importe où (fond assombri ou élément agrandi, qui laisse passer
  //    les clics vers le fond) ou touche Échap : retour dans l'enveloppe.
  function unfocus() {
    focusTimelineRef.current?.reverse();
  }

  useEffect(() => {
    if (!focused) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && unfocus();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focused]);

  return (
    <div className="scene envelope-scene" ref={sceneRef}>
      <img
        className="flowers-bl"
        src={`${import.meta.env.BASE_URL}assets/wedding/flowers/flowers1.png`}
        alt=""
        aria-hidden="true"
      />
      <img
        className="flowers-br"
        src={`${import.meta.env.BASE_URL}assets/wedding/flowers/flowers2.png`}
        alt=""
        aria-hidden="true"
      />

      {!isOpen && (
        <>
          <p className="envelope-teaser" ref={teaserRef}>
            On a quelque chose à te dire…
          </p>

          <button
            type="button"
            ref={closedRef}
            className="envelope-closed"
            onClick={handleOpen}
            aria-label="Ouvrir l'enveloppe"
          >
            {/* 3 niveaux, chacun son transform : le bouton (intro GSAP), ce span
                (agrandissement au survol, en CSS) et l'image (flottement GSAP). */}
            <span className="envelope-closed-hover">
              <img ref={closedImageRef} src={WEDDING_ASSETS.envelopeClosed.src} alt="" />
            </span>
          </button>
        </>
      )}

      {/* Toujours dans la page (masquée tant que l'enveloppe est fermée) pour que
          les images soient déjà chargées au moment du clic. */}
      <div
        className={`envelope${focused ? " is-item-focused" : ""}`}
        ref={envelopeRef}
        hidden={!isOpen}
      >
        <img
          className="envelope-layer envelope-layer--back"
          src={WEDDING_ASSETS.envelopeOpenBack.src}
          alt=""
        />
        <img
          ref={photoboothRef}
          className="envelope-layer envelope-layer--photobooth"
          src={WEDDING_ASSETS.photobooth.src}
          alt={WEDDING_ASSETS.photobooth.alt}
        />
        <img
          ref={letterRef}
          className="envelope-layer envelope-layer--letter"
          src={WEDDING_ASSETS.letter.src}
          alt={WEDDING_ASSETS.letter.alt}
        />
        <img
          className="envelope-layer envelope-layer--front"
          src={WEDDING_ASSETS.envelopeOpenFront.src}
          alt=""
        />

        {/* Zones cliquables invisibles. Celle de la carte vient après : là où
            elles se chevauchent, c'est la carte (au-dessus) qui reçoit le clic. */}
        {(["photobooth", "card"] as const).map((item) => (
          <button
            key={item}
            type="button"
            className="focus-hit-area"
            style={areaStyle(FOCUS_ITEMS[item].hitArea)}
            onClick={() => focusItem(item)}
            aria-label={FOCUS_ITEMS[item].label}
          />
        ))}

        {/* Fond assombri derrière l'élément agrandi ; un clic n'importe où le referme. */}
        <div className="card-overlay" ref={overlayRef} onClick={unfocus} />
      </div>

      {isOpen ? (
        <>
          <p className="envelope-hint" ref={cardHintRef}>
            Touche la carte pour la lire
          </p>
          <button type="button" ref={linkRef} className="address-link" onClick={onContinue}>
            Où t'envoyer l'invitation ? →
          </button>
        </>
      ) : (
        <p className="envelope-hint" ref={hintRef}>
          Touche l'enveloppe pour l'ouvrir
        </p>
      )}
    </div>
  );
}
