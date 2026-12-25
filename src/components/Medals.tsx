import {
  Coins,
  Dices,
  BookOpenCheck,
  ShieldPlus,
  UsersRound,
  Anvil,
  Bird,
  Castle,
  Flower2,
  BookHeart,
  Waves,
  MountainSnow,
  Skull,
  Sun,
  Landmark,
  FlagTriangleRight,
  Sprout,
  Shield,
  Flame,
  Axe,
  Origami,
  Citrus,
  Feather,
  HeartPulse,
  Drum,
  Droplets,
} from 'lucide-react';
import { augments } from '../data/augments';
import { useId } from 'react';

export const boons = ['Bền chí', 'Trống trận', 'Mạch nguồn'];
function Whale() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    >
      <path d="M2 14C2 6 12 6 14 12Q20 15 20 8Q16 8 15 4L20 5 23 2Q24 7 21 9C23 22 4 24 2 14ZM2 14Q7 17 10 14M6 11v2M9 6V2M6 5 4 3M12 5 14 3" />
    </svg>
  );
}
const art = [
  Coins,
  Dices,
  BookOpenCheck,
  ShieldPlus,
  UsersRound,
  Anvil,
  Whale,
  Bird,
  Castle,
  Flower2,
  BookHeart,
  Waves,
  MountainSnow,
  Skull,
  Sun,
  Landmark,
  FlagTriangleRight,
  Sprout,
  Shield,
  Flame,
  Axe,
  Origami,
  Citrus,
  Feather,
  HeartPulse,
  Drum,
  Droplets,
];
export function Medal({ id, size = 22 }: { id: number; size?: number }) {
  const Icon = art[id],
    key = useId(),
    tier = augments[id]?.tier;
  const [bright, dark, gem] =
    tier === 'Bạc'
      ? ['#e5f7ff', '#526797', '#87e8ff']
      : tier === 'Kim Cương'
        ? ['#c3fcff', '#8443c7', '#ffa8f8']
        : ['#ffe99b', '#aa5525', '#ff9358'];
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 80 80" className="core-art">
      <defs>
        <linearGradient id={key} x2=".4" y2="1">
          <stop stopColor={bright} />
          <stop offset=".46" stopColor={dark} />
          <stop offset="1" stopColor={bright} />
        </linearGradient>
      </defs>
      <path
        d="M40 2 71 20 74 56 40 78 6 56 9 20Z"
        fill={'url(#' + key + ')'}
        stroke={bright}
        strokeWidth="1.3"
      />
      <path d="M40 8 66 23 69 54 40 71 11 54 14 23Z" fill="#121e34" stroke={bright} />
      <circle
        cx="40"
        cy="40"
        r="23"
        fill={dark}
        fillOpacity=".36"
        stroke={gem}
        strokeDasharray="1 3"
        strokeWidth="2"
      />
      <g transform="translate(21 21) scale(1.58)" color={bright}>
        <Icon strokeWidth={1.8} />
      </g>
      <path d="M40 3 45 10 40 16 35 10ZM40 64 45 70 40 77 35 70Z" fill={gem} stroke="#fff6cf" />
    </svg>
  );
}
