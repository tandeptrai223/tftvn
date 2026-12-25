// One chased-gold corner, mirrored around the inner edge of the viewport.
export function CourtFrame() {
  return (
    <div className="court-rim" aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="rim-foil" x1=".1" x2=".45" y2="1">
            <stop stopColor="#ffedae" />
            <stop offset=".17" stopColor="#bd7328" />
            <stop offset=".36" stopColor="#ffe08e" />
            <stop offset=".54" stopColor="#ad5c21" />
            <stop offset=".73" stopColor="#ffe8a0" />
            <stop offset=".88" stopColor="#c68638" />
            <stop offset="1" stopColor="#7f3716" />
          </linearGradient>
          <g
            id="rim-scroll"
            fill="url(#rim-foil)"
            stroke="#5b280d"
            strokeWidth=".75"
            strokeLinejoin="round"
          >
            <path
              d="M0 0H135Q114 11 86 10Q104 20 122 15C107 29 87 25 76 18Q53 7 39 26Q16 31 10 49L5 94Q1 84 0 55Z"
              fill="#6e191b"
              stroke="#e0a353"
              strokeWidth="2"
            />
            <path d="M3 79Q1 23 24 12Q46 1 98 4L75 8Q60 11 51 17C65 13 70 14 83 21Q63 18 55 24Q38 35 28 27Q12 35 9 62Z" />
            <path d="M8 55Q11 25 41 17C39 28 59 25 57 16C55 6 42 11 48 17Q50 19 51 15C56 21 44 24 42 17C41 8 60 4 63 17C64 30 44 36 34 25Q20 27 8 55Z" />
            <path d="M54 12Q72 -2 93 14Q109 27 122 14Q116 31 96 24Q84 20 78 14Q68 5 54 12Z" />
            <path d="M77 9C65 6 63 20 72 21C79 22 78 14 73 16C77 11 84 18 79 23C73 31 60 22 63 13Q67 5 77 9Z" />
            <path d="M89 11Q102 -1 132 5Q118 7 107 13C101 20 93 18 89 11Z" />
            <path d="M122 11Q138 0 158 4L145 7L135 13L127 13Q133 9 137 8Z" />
            <path d="M19 9Q34 8 42 4Q35 20 20 22Q17 35 6 41Q9 24 5 16L4 4Z" />
            <path
              d="M9 9Q24 11 26 25Q14 26 9 9ZM24 9Q27 12 24 17L34 10ZM10 23Q14 26 17 23L9 33Z"
              fill="#fcdc83"
            />
            <path d="M13 13L21 16L24 24L16 21Z" fill="#0f756b" stroke="#ffe5a4" />
            <path
              d="M5 36Q8 7 49 6M12 43Q20 27 31 25M75 11Q85 13 96 22"
              fill="none"
              stroke="#fff0b6"
              strokeWidth="1.2"
            />
            <circle cx="8" cy="8" r="3" />
            <circle cx="91" cy="9" r="2.8" />
            <circle cx="161" cy="4" r="2" />
          </g>
        </defs>
      </svg>
      {['nw', 'ne', 'se', 'sw'].map((pos) => (
        <svg key={pos} className={'rim-curl ' + pos} viewBox="0 0 165 99">
          <use href="#rim-scroll" />
        </svg>
      ))}
      {['left', 'right'].map((s) => (
        <svg
          key={s}
          className={'rim-jewel ' + s}
          viewBox="0 0 36 180"
          fill="url(#rim-foil)"
          stroke="#713719"
        >
          <path d="M7 1Q12 43 20 62Q35 89 19 121Q11 139 7 179L1 90Z" />
          <path
            d="M9 32C10 57 39 64 17 78C10 78 11 66 18 70C9 56 5 49 9 32ZM9 148C10 123 39 116 17 102C10 102 11 114 18 110C9 124 5 131 9 148Z"
            fill="#70211e"
          />
          <path d="M15 74L27 90L15 106L3 90Z" fill="#521e1f" stroke="#f4c76d" strokeWidth="2" />
          <path d="M15 80L21 90L15 100L9 90Z" fill="#49c7ae" stroke="#fed27c" />
        </svg>
      ))}
    </div>
  );
}
