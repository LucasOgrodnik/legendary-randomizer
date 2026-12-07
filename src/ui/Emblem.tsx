import type { EmblemName } from './art';

/** Original, simple emblem shapes drawn in a 64×64 box, filled with currentColor. */
const SHAPES: Record<EmblemName, React.ReactNode> = {
  bat: (
    <path d="M32 22c-2 0-3-4-4-6l-2 6c-6-1-13-5-22-4 5 3 7 8 6 14 4-3 9-2 12 2 2-4 6-4 9 1l1 4 1-4c3-5 7-5 9-1 3-4 8-5 12-2-1-6 1-11 6-14-9-1-16 3-22 4l-2-6c-1 2-2 6-4 6z" />
  ),
  bolt: <path d="M38 4 14 36h14l-4 24 26-34H36z" />,
  trident: (
    <path d="M30 60V26l-8-6v8h-4V10l4 4v2l8 6V8l-3 3 5-7 5 7-3-3v14l8-6v-2l4-4v18h-4v-8l-8 6v34z" />
  ),
  ring: (
    <>
      <path d="M32 6a20 20 0 1 0 0 40 20 20 0 0 0 0-40zm0 8a12 12 0 1 1 0 24 12 12 0 0 1 0-24z" />
      <rect x="10" y="50" width="44" height="6" rx="2" />
      <rect x="22" y="44" width="20" height="8" />
    </>
  ),
  star: <path d="m32 4 8 18 20 2-15 13 4 20-17-10-17 10 4-20L4 24l20-2z" />,
  arrow: <path d="M54 6 34 12l6 4L8 48l-2 10 10-2 32-32 4 6zM6 48l4-8 4 4zM16 58l8-4-4-4z" />,
  wings: (
    <path d="M32 50 26 40C16 42 8 34 4 18c8 6 14 8 20 6-6-4-8-10-8-16 6 8 12 12 16 12 4 0 10-4 16-12 0 6-2 12-8 16 6 2 12 0 20-6-4 16-12 24-22 22z" />
  ),
  sonic: (
    <>
      <circle cx="12" cy="32" r="6" />
      <path d="M22 18a20 20 0 0 1 0 28l-4-4a14 14 0 0 0 0-20zM32 10a32 32 0 0 1 0 44l-4-4a26 26 0 0 0 0-36zM42 2a44 44 0 0 1 0 60l-4-4a38 38 0 0 0 0-52z" />
    </>
  ),
  cyber: (
    <>
      <path d="M32 6a26 26 0 1 0 0 52 26 26 0 0 0 0-52zm0 6a20 20 0 1 1 0 40 20 20 0 0 1 0-40z" />
      <circle cx="32" cy="32" r="8" />
      <path d="M29 2h6v12h-6zM29 50h6v12h-6zM2 29h12v6H2zM50 29h12v6H50z" />
    </>
  ),
  eye: (
    <path d="M32 14C18 14 8 24 2 32c6 8 16 18 30 18s24-10 30-18c-6-8-16-18-30-18zm-12 14 12 4 12-4-4 10H24z" />
  ),
  sun: (
    <>
      <path d="M32 18 46 26v14L32 50 18 40V26z" />
      <path d="M30 2h4v10h-4zM30 52h4v10h-4zM2 30h10v4H2zM52 30h10v4H52zM9 12l3-3 7 7-3 3zM45 48l3-3 7 7-3 3zM9 52l7-7 3 3-7 7zM45 16l7-7 3 3-7 7z" />
    </>
  ),
  tiara: <path d="M4 44c8-10 18-16 28-16s20 6 28 16l-6 4c-6-6-14-10-22-10s-16 4-22 10zM32 8l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" />,
  bird: <path d="M32 30 2 14c4 12 12 20 22 22l-6 10 14-6 14 6-6-10c10-2 18-10 22-22z" />,
  hat: (
    <>
      <path d="M18 8h28v34H18z" />
      <path d="M6 44h52v6H6z" />
      <path d="M44 52 58 62l2-3-14-9z" opacity=".8" />
    </>
  ),
  snowflake: (
    <path d="M29 2h6v12l6-6 4 4-10 10v6l5-3 4-13 5 2-3 9 10-6 3 5-10 6 9 3-2 5-13-4-5 3 5 3 13-4 2 5-9 3 10 6-3 5-10-6 3 9-5 2-4-13-5-3v6l10 10-4 4-6-6v12h-6V50l-6 6-4-4 10-10v-6l-5 3-4 13-5-2 3-9-10 6-3-5 10-6-9-3 2-5 13 4 5-3-5-3-13 4-2-5 9-3-10-6 3-5 10 6-3-9 5-2 4 13 5 3v-6L19 12l4-4 6 6z" />
  ),
  potion: (
    <path d="M26 4h12v4h-2v14c10 3 18 12 18 23 0 10-9 17-22 17S10 55 10 45c0-11 8-20 18-23V8h-2zm-8 40c0 6 6 10 14 10s14-4 14-10z" />
  ),
  crosshair: (
    <>
      <path d="M32 6a26 26 0 1 0 0 52 26 26 0 0 0 0-52zm0 6a20 20 0 1 1 0 40 20 20 0 0 1 0-40z" />
      <path d="M30 2h4v22h-4zM30 40h4v22h-4zM2 30h22v4H2zM40 30h22v4H40z" />
      <circle cx="32" cy="32" r="3" />
    </>
  ),
  grin: (
    <path d="M32 4a28 28 0 1 0 0 56 28 28 0 0 0 0-56zM20 18l8 6-8 4zm24 0v10l-8-4zM10 32c10 6 34 6 44 0-2 12-10 20-22 20S12 44 10 32zm8 4 2 6h4v-5zm10 1v6h4v-6zm8 0v6h4l2-6z" />
  ),
  hex: (
    <path d="M32 2 58 17v30L32 62 6 47V17zm0 10L15 22v20l17 10 17-10V22z M32 22l9 5v10l-9 5-9-5V27z" />
  ),
  skull: (
    <path d="M32 4C18 4 8 14 8 28c0 8 4 14 10 18v10h28V46c6-4 10-10 10-18C56 14 46 4 32 4zM22 24a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm20 0a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM32 38l4 6h-8zM24 50h4v6h-4zm12 0h4v6h-4z" />
  ),
  mask: (
    <path d="M2 22c10-2 20 0 30 4 10-4 20-6 30-4 0 14-6 22-16 22-6 0-10-4-14-8-4 4-8 8-14 8C8 44 2 36 2 22zm12 8c2 4 6 6 10 4l2-6c-4-2-8-2-12 2zm36 0c-4-4-8-4-12-2l2 6c4 2 8 0 10-4z" />
  ),
  fist: (
    <path d="M14 26c0-3 2-5 5-5h2v-5c0-3 2-5 5-5s5 2 5 5v-3c0-3 2-5 5-5s5 2 5 5v3c0-2 2-4 5-4s5 2 5 5v20c0 10-8 18-18 18H28C20 55 14 49 14 41z" />
  ),
  robot: (
    <path d="M30 2h4v8h8a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V18a8 8 0 0 1 8-8h8zM22 22v8h8v-8zm12 0v8h8v-8zM22 36v4h20v-4zM10 48h44l4 14H6z" />
  ),
  paw: (
    <>
      <path d="M32 30c-10 0-18 10-18 20 0 6 4 10 10 10 4 0 5-2 8-2s4 2 8 2c6 0 10-4 10-10 0-10-8-20-18-20z" />
      <ellipse cx="14" cy="24" rx="6" ry="8" />
      <ellipse cx="26" cy="12" rx="6" ry="8" />
      <ellipse cx="38" cy="12" rx="6" ry="8" />
      <ellipse cx="50" cy="24" rx="6" ry="8" />
    </>
  ),
  hazard: (
    <path d="M32 4 62 58H2zm-3 18v20h6V22zm0 24v6h6v-6z" fillRule="evenodd" />
  ),
};

export function Emblem({ name, className }: { name: EmblemName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" fillRule="evenodd">
      {SHAPES[name]}
    </svg>
  );
}
