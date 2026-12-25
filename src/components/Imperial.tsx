// Layered tiled roofs, lacquered columns, cloud scrolls and hanging silk lanterns.
export function ImperialGate() {
  return (
    <svg
      className="imperial-gate"
      aria-hidden="true"
      viewBox="0 0 1440 860"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="hue-sky" x2="0" y2="1">
          <stop stopColor="#061926" />
          <stop offset=".55" stopColor="#21525a" />
          <stop offset="1" stopColor="#071820" />
        </linearGradient>
        <radialGradient id="hue-light">
          <stop stopColor="#ffd384" stopOpacity=".42" />
          <stop offset="1" stopColor="#f28b45" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hue-pillar">
          <stop stopColor="#320e13" />
          <stop offset=".34" stopColor="#aa3829" />
          <stop offset=".72" stopColor="#681f20" />
          <stop offset="1" stopColor="#330d15" />
        </linearGradient>
        <radialGradient id="hue-silk">
          <stop stopColor="#ffdd89" />
          <stop offset=".52" stopColor="#f38736" />
          <stop offset="1" stopColor="#a92220" />
        </radialGradient>
        <pattern
          id="hue-tile"
          width="7"
          height="20"
          patternUnits="userSpaceOnUse"
          patternTransform="skewX(-15)"
        >
          <rect width="7" height="20" fill="#184147" />
          <path d="M1 0V20M4 0V20" stroke="#428983" />
          <path d="M6 0V20" stroke="#081f2a" />
        </pattern>
        <pattern id="hue-window" width="31" height="42" patternUnits="userSpaceOnUse">
          <rect width="31" height="42" fill="#602222" />
          <path
            d="M2 1H29V40H2ZM9 2V39M22 2V39M2 12H29M2 27H29"
            stroke="#eaba6e"
            strokeWidth="1.4"
            fill="#391416"
          />
          <rect width="31" height="3" fill="#efc074" />
        </pattern>
        <g id="hue-lamp">
          <circle r="142" fill="url(#hue-light)" />
          <path d="M0 -280V86" stroke="#edbc68" strokeWidth="2" />
          <path
            d="M-18 -45Q-58 0 -18 45H18Q58 0 18 -45Z"
            fill="url(#hue-silk)"
            stroke="#f5b652"
            strokeWidth="2"
          />
          <path
            d="M-13 -45Q-34 0 -13 45M13 -45Q34 0 13 45M0 -45V45M-32 -22Q0 -14 32 -22M-32 22Q0 14 32 22"
            fill="none"
            stroke="#94211e"
            opacity=".65"
          />
          <path d="M-21 -45H21M-21 45H21M-6 60H6" stroke="#f1bc58" strokeWidth="7" />
          <path d="M-5 64H5L9 111H-9Z" fill="#c93823" />
          <path d="M-6 73H6M-8 102H8" stroke="#f6b94c" strokeWidth="3" />
        </g>
        <g id="hue-roof" stroke="#e2ae5c" strokeLinejoin="round">
          <path
            d="M-133 0Q-93 10 -72 -28H72Q93 10 133 0Q100 15 0 15T-133 0"
            fill="url(#hue-tile)"
            strokeWidth="3"
          />
          <path d="M-76 -32H76M-117 10Q0 31 117 10" fill="none" strokeWidth="3" />
          <path
            d="M-76 -32L-86 -42Q-64 -31 -48 -38L-57 -32M76 -32L86 -42Q64 -31 48 -38L57 -32M-130 0q-8 -1 -12 -15q10 10 25 12M130 0q8 -1 12 -15q-10 10 -25 12"
            fill="#c08740"
          />
          <circle cy="-39" r="6" fill="#ffce65" />
        </g>
        <g id="hue-tower">
          <rect x="-87" width="174" height="58" fill="url(#hue-window)" />
          <use href="#hue-roof" />
        </g>
        <g id="hue-cloud" stroke="#ffcf82" strokeWidth="1.5" fill="none">
          <path d="M0 40H234q25 0 25 -16c0 -18 -30 -16 -27 0q2 8 14 3M36 31h133c-28 -4 -23 -30 2 -28c16 -52 85 -42 86 1q28 -9 31 14q35 -4 37 21h78M106 48h165q26 0 24 -14q-2 -12 -17 -6M197 19c-27 -17 7 -39 23 -23q12 13 -3 19q-10 3 -10 -7M158 56h108" />
        </g>
        <g id="hue-side">
          <path d="M0 403L127 268 184 301 303 201 435 326 515 250 702 389V860H0" fill="#122f36" />
          <use href="#hue-cloud" transform="translate(154 163) scale(.98)" opacity=".4" />
          <use href="#hue-cloud" transform="translate(-68 332) scale(.94)" opacity=".42" />
          <use href="#hue-tower" transform="translate(232 488) scale(1.58)" />
          <use href="#hue-tower" transform="translate(452 436) scale(1.26)" />
          <rect y="532" width="729" height="320" fill="#0e2229" />
          <path d="M0 548H723M0 557H723M0 682H723M0 693H723" stroke="#a68048" strokeWidth="3" />
          <rect x="38" width="53" height="860" fill="url(#hue-pillar)" stroke="#b0894e" strokeWidth="3" />
          <path
            d="M30 38H100V140H30ZM30 631H100V724H30Z"
            fill="url(#hue-window)"
            stroke="#dba453"
            strokeWidth="4"
          />
          <use href="#hue-lamp" transform="translate(139 175)" />
          <use href="#hue-lamp" transform="translate(222 87) scale(.57)" />
          <use href="#hue-cloud" transform="translate(0 719) scale(1.1)" opacity=".51" />
        </g>
      </defs>
      <path fill="url(#hue-sky)" d="M0 0H1440V860H0Z" />
      <circle cx="720" cy="182" r="478" fill="url(#hue-light)" />
      <use href="#hue-side" />
      <use href="#hue-side" transform="translate(1440 0) scale(-1 1)" />
      <g opacity=".46">
        <use href="#hue-tower" transform="translate(720 384) scale(1.78)" />
        <use href="#hue-tower" transform="translate(720 314) scale(1.34)" />
      </g>
      <rect x="0" y="0" width="1440" height="860" fill="#041520" opacity=".34" />
    </svg>
  );
}
export function Pavilion() {
  return (
    <svg className="pavilion" viewBox="-210 -88 420 134" fill="none" aria-hidden="true">
      <circle cy="-17" r="58" fill="url(#hue-light)" stroke="#fbd38b" strokeOpacity=".52" />
      <circle cy="-17" r="49" fill="#fbc76c" />
      <use href="#hue-tower" transform="translate(-99 17) scale(.59)" />
      <use href="#hue-tower" transform="translate(99 17) scale(.59)" />
      <use href="#hue-tower" transform="translate(0 -14) scale(.86)" />
      <use href="#hue-roof" transform="translate(0 17) scale(1.06 .77)" />
      <path d="M-201 43H201M-175 38H175" stroke="#fed58c" strokeWidth="2" />
    </svg>
  );
}
