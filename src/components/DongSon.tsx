import { memo } from 'react';

// Engraved bands on a fourteen-ray Đông Sơn drum, projected onto the floor.
export const DongSon = memo(function DongSon() {
  const repeat = (n: number, id: string) =>
    Array.from({ length: n }, (_, i) => (
      <use key={i} href={'#dong-' + id} transform={'rotate(' + (360 * i) / n + ')'} />
    ));
  const sun = Array.from({ length: 28 }, (_, i) => {
    const angle = (i * Math.PI) / 14,
      r = i % 2 ? 66 : 116;
    return [r * Math.sin(angle), -r * Math.cos(angle)].join(',');
  }).join(' ');
  return (
    <svg role="img" aria-label="Trống đồng Đông Sơn" viewBox="-202 -202 404 404" preserveAspectRatio="none">
      <defs>
        <linearGradient id="dong-bronze" x1="0" y1="0" x2=".7" y2="1">
          <stop stopColor="#80502a" />
          <stop offset=".24" stopColor="#ffd98d" />
          <stop offset=".45" stopColor="#bc7a38" />
          <stop offset=".72" stopColor="#ffdf92" />
          <stop offset="1" stopColor="#98532b" />
        </linearGradient>
        <radialGradient id="dong-patina">
          <stop stopColor="#a56630" />
          <stop offset=".52" stopColor="#572e1a" />
          <stop offset=".76" stopColor="#183932" />
          <stop offset="1" stopColor="#49251a" />
        </radialGradient>
        <g id="dong-bird">
          <path d="M-48 -149 L-20 -152 Q-14 -161 -5 -152 L6 -152 L-5 -174 L6 -173 L26 -153 L47 -161 L32 -148 L49 -145 L20 -141 L4 -126 L-5 -126 L4 -143 L-9 -148 L-19 -148Z" />
          <circle cx="-12" cy="-153" r="1.9" fill="#412518" />
          <path
            d="M3 -170 L17 -153 M-1 -170 L10 -153 M14 -146 L35 -149 M4 -130 L13 -143"
            fill="none"
            stroke="#4e341f"
            strokeWidth="1.8"
          />
        </g>
        <path id="dong-tooth" d="M-7 -197 L0 -183 L7 -197 L0 -190Z" />
        <path
          id="dong-ray"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.7"
          d="M-14 -110 L0 -77 L14 -110 M-7 -110 L0 -92 L7 -110"
        />
        <g id="dong-bead" fill="none" stroke="currentColor" strokeWidth="2.4">
          <circle cy="-122" r="4.5" />
          <path d="M4 -122h8" />
        </g>
        <g id="dong-wave" fill="none" stroke="#cc9551" strokeWidth="1.35">
          <path d="M-8 -116L0 -127L8 -116M-4 -116L0 -121L4 -116" />
          <circle cy="-133" r="3.8" />
          <path d="M4 -133H14" />
        </g>
      </defs>
      <circle r="200" fill="#123337" />
      <g opacity=".7">
        <g fill="none" stroke="url(#dong-bronze)" strokeWidth="1.5">
          {[199, 182, 178, 140, 128, 114].map(r => <circle key={r} r={r} />)}
        </g>
        <g fill="#e0ad62">{repeat(72, 'tooth')}</g>
        <g fill="#c59151" opacity=".8">
          {Array.from({length: 12}, (_, i) =>
            <use key={i} href="#dong-bird" transform={`rotate(${30*i}) translate(0 -52) scale(.68)`} />
          )}
        </g>
        {repeat(48, 'wave')}
      </g>
      <g transform="scale(.56)">
      <circle r="200" fill="url(#dong-patina)" />
      <g fill="none" stroke="url(#dong-bronze)" strokeWidth="3">
        {[199, 181, 176, 130, 115, 60].map((r) => (
          <circle key={r} r={r} />
        ))}
      </g>
      <g fill="#dfae5f" color="#d99a51">
        {repeat(72, 'tooth')}
        {repeat(8, 'bird')}
        {repeat(48, 'bead')}
        <g transform="rotate(12.857)">{repeat(14, 'ray')}</g>
      </g>
      <polygon points={sun} fill="url(#dong-bronze)" stroke="#ffde96" strokeWidth="1.5" />
      <circle r="57" fill="#231a15" stroke="url(#dong-bronze)" strokeWidth="4" />
      </g>
    </svg>
  );
});
