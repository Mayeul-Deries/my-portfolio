import { useId } from "react";

// Inline copy of public/brand/mascot-hover-v2.svg: the logo turns into a little robot and back (4.5 s).
// SMIL because Safari cannot animate `d` in CSS. It plays once on load (4.5 s, under WCAG 2.2.2's 5 s), then rests on the logo,
// and once more on each hover. With reduced motion, only the static logo is shown.
const M_LOGO = "M11.75 47.5L11.75 16.5L22.75 33L33.75 16.5L38.25 16.5";
const M_LEGS = "M25 51L25 38L32 39.5L39 38L39 51";
const D_LOGO = "M3 -15.5A15.5 15.5 0 0 1 3 15.5L0 15.5L0 -15.5";
const D_HEAD = "M0 -15A15 15 0 0 1 0 15L0 15L0 -15";
const EYES_OPEN = "M7.5 -5V-5M7.5 5V5";
const EYES_WIDE = "M8.5 -5H6.5M8.5 5H6.5";

// logo, logo, 5 mascot keyframes, logo, logo
const poses = (logo: string, mascot: string) => [logo, logo, mascot, mascot, mascot, mascot, mascot, logo, logo].join(";");

export function Mascot({ className = "size-40", label }: { className?: string; label?: string }) {
  // SMIL parses "id.mouseenter": keep only characters that cannot be read as an offset or a separator.
  const id = `mascot${useId().replace(/\W/g, "")}`;
  const timing = { dur: "4.5s", begin: `0s;${id}.mouseenter`, restart: "whenNotActive" as const };
  const motion = {
    ...timing,
    fill: "freeze",
    calcMode: "spline" as const,
    keyTimes: "0;0.22;0.37;0.44;0.52;0.6;0.66;0.8;1",
    keySplines:
      "0.42 0 0.58 1;0.3 0 0.2 1;0.4 0 0.5 1;0.2 0.6 0.4 1;0.6 0 0.8 0.4;0.3 0 0.6 1;0.42 0 0.58 1;0 0 1 1",
  };
  // Corners are sharp in the logo and round in the mascot: swapped mid-motion.
  const swap = { ...timing, calcMode: "discrete" as const, keyTimes: "0;0.25;0.76" };
  const stroke = {
    fill: "none",
    strokeWidth: 7,
    strokeLinejoin: "miter" as const,
    strokeMiterlimit: 2,
  };
  const colors = "stroke-highlight dark:stroke-highlight-foreground";

  return (
    <svg viewBox="0 0 64 64" role={label ? "img" : undefined} aria-label={label} aria-hidden={!label || undefined} className={className}>
      <rect id={id} width="64" height="64" rx="14" className="fill-highlight-foreground dark:fill-highlight" />
      {/* pointer-events-none: the strokes must not steal the hover from the tile underneath */}
      <g {...stroke} className={`pointer-events-none motion-reduce:hidden ${colors}`}>
        <animate attributeName="stroke-linejoin" values="miter;round;miter" {...swap} />
        <animate attributeName="stroke-linecap" values="butt;round;butt" {...swap} />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 0;0 0;0 -5;0 0;0 0;0 0;0 0" {...motion} />
          <path d={M_LOGO}>
            <animate attributeName="d" values={poses(M_LOGO, M_LEGS)} {...motion} />
          </path>
          <g transform="translate(33.75 32)">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="33.75 32;33.75 32;32 33;32 34;32 34;32 34;32 34;33.75 32;33.75 32"
              {...motion}
            />
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0;0;-99;-90;-90;-90;-90;0;0" {...motion} />
              <path d={D_LOGO}>
                <animate attributeName="d" values={poses(D_LOGO, D_HEAD)} {...motion} />
              </path>
              <g opacity="0" strokeLinecap="round" strokeWidth="3.5">
                <animate attributeName="opacity" values="0;0;1;1;0;0" {...timing} keyTimes="0;0.33;0.38;0.68;0.72;1" />
                <path d={EYES_OPEN}>
                  <animate
                    attributeName="d"
                    values={[EYES_OPEN, EYES_OPEN, EYES_WIDE, EYES_WIDE].join(";")}
                    {...timing}
                    keyTimes="0;0.33;0.4;1"
                  />
                </path>
              </g>
            </g>
          </g>
        </g>
      </g>
      <g {...stroke} className={`pointer-events-none hidden motion-reduce:inline ${colors}`}>
        <path d={M_LOGO} />
        <path transform="translate(33.75 32)" d={D_LOGO} />
      </g>
    </svg>
  );
}
