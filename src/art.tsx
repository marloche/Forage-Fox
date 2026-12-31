import type { ReactNode } from 'react';
import type { Kind } from './places';

/** The field behind everything. It scrolls away with the page, so text below it always sits on plain green. */
export const Scene = () => (
  <svg className="scene" viewBox="0 0 375 812" preserveAspectRatio="none" aria-hidden="true">
    <g fill="var(--cloud)" opacity=".85">
      <ellipse cx="66" cy="30" rx="44" ry="11" />
      <ellipse cx="92" cy="22" rx="26" ry="11" />
      <ellipse cx="318" cy="36" rx="38" ry="9" />
    </g>
    <path d="M0 300Q90 236 190 286T375 262V812H0Z" fill="var(--hill1)" />
    <path d="M0 342Q120 296 230 330T375 316V812H0Z" fill="var(--hill2)" />
    <path d="M0 372Q190 346 375 372V812H0Z" fill="var(--field)" />
    <linearGradient id="rows" x2="0" y2="1">
      <stop offset="0" stopColor="var(--row)" />
      <stop offset="1" stopColor="var(--field)" />
    </linearGradient>
    <path d="M176 366L-60 812H-40L180 366ZM184 364L62 812H80L188 364ZM190 364L180 812H200L194 364ZM198 364L302 812H320L202 364ZM206 366L430 812H450L210 366Z" fill="url(#rows)" />
  </svg>
);

const STRIPES = Array.from({ length: 11 }, (_, i) => i);

export const Awning = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 363 62" preserveAspectRatio="none" aria-hidden="true">
    <rect width="363" height="9" fill="var(--post2)" />
    {STRIPES.map((i) => (
      <path key={i} d={`M${i * 33} 6h33v38a16.500 16.500 0 0 1-33 0Z`} fill={i % 2 ? 'var(--stripe)' : 'var(--red)'} />
    ))}
  </svg>
);

export const Fox = () => (
  <svg className="fox" viewBox="0 0 140 135" aria-hidden="true">
    <path d="M22 135Q24 100 70 98Q116 100 118 135Z" fill="#d9692a" />
    <path d="M44 135V108h52v27Z" fill="#33617f" />
    <path d="M30 56L30 14Q46 20 62 40ZM110 56L110 14Q94 20 78 40Z" fill="#d9692a" />
    <path d="M36 46L36 24Q45 29 53 39ZM104 46L104 24Q95 29 87 39Z" fill="#4a2413" />
    <path d="M24 60Q28 38 70 36Q112 38 116 60Q112 84 70 110Q28 84 24 60Z" fill="#e67a34" />
    <path d="M24 60Q26 84 70 110Q66 86 52 76Q38 68 24 60ZM116 60Q114 84 70 110Q74 86 88 76Q102 68 116 60Z" fill="#fff" />
    <ellipse cx="51" cy="66" rx="5" ry="6" fill="#26160d" />
    <ellipse cx="89" cy="66" rx="5" ry="6" fill="#26160d" />
    <circle cx="53" cy="64" r="1.700" fill="#fff" />
    <circle cx="91" cy="64" r="1.700" fill="#fff" />
    <ellipse cx="70" cy="106" rx="7" ry="5" fill="#26160d" />
    <path d="M44 34Q46 8 70 8Q94 8 96 34Z" fill="#e8c65a" />
    <path d="M44 34Q70 42 96 34L95 27Q70 34 45 27Z" fill="#b23a2e" />
    <ellipse cx="70" cy="37" rx="46" ry="6.500" fill="#e8c65a" />
    <path d="M26 39Q70 50 114 39Q70 46 26 39Z" fill="#b8922f" />
  </svg>
);

export const Goods = () => (
  <svg className="goods" viewBox="0 0 130 38" aria-hidden="true">
    <circle cx="14" cy="26" r="11" fill="#d2402f" />
    <circle cx="33" cy="27" r="10" fill="#e25a3a" />
    <path d="M12 15l4-5 3 5zM31 17l3-5 4 5z" fill="#4f8a3a" />
    <g fill="#e9cfae">
      <ellipse cx="57" cy="25" rx="7" ry="9" />
      <ellipse cx="71" cy="25" rx="7" ry="9" />
      <ellipse cx="85" cy="25" rx="7" ry="9" />
    </g>
    <path d="M48 27h46v11H50Z" fill="#7f8a86" />
    <rect x="103" y="10" width="23" height="28" rx="4" fill="#e39a1f" />
    <rect x="105" y="4" width="19" height="7" fill="#f3efe2" />
    <rect x="103" y="18" width="23" height="10" fill="#fff" />
  </svg>
);

/** What sticks out of the top of each crate. */
const HEAP: Record<Kind | 'Fish', ReactNode> = {
  Meat: (
    <>
      <path d="M4 18Q8 2 28 5T56 18ZM44 18Q52 1 70 6T88 18Z" fill="#c2453a" />
      <path d="M14 13Q24 8 36 13M58 13Q66 8 76 13" stroke="#f6d9cf" strokeWidth="3" fill="none" />
    </>
  ),
  Fish: (
    <g fill="#6f9fb5">
      <path d="M8 18Q22 0 40 14L50 5V18ZM52 18Q64 3 78 14L86 7V18Z" />
      <circle cx="19" cy="12" r="1.800" fill="#142a33" />
      <circle cx="62" cy="13" r="1.800" fill="#142a33" />
    </g>
  ),
  Eggs: (
    <g fill="#e9cfae">
      {[15, 36, 57, 77].map((x) => (
        <ellipse key={x} cx={x} cy="14" rx="11" ry="12" />
      ))}
    </g>
  ),
  Dairy: <path d="M10 18V9l4-5V1h9v3l4 5v9ZM36 18V9l4-5V1h9v3l4 5v9ZM62 18V9l4-5V1h9v3l4 5v9Z" fill="#fff" stroke="#8aa3ad" />,
  Produce: (
    <>
      {['#d2402f', '#5d9c3c', '#e2a02c', '#d2402f'].map((c, i) => (
        <circle key={i} cx={14 + i * 21} cy="13" r="10" fill={c} />
      ))}
    </>
  ),
  Honey: (
    <>
      <path d="M10 4h18v16H10ZM36 4h18v16H36ZM62 4h18v16H62Z" fill="#e39a1f" />
      <path d="M11 0h16v5H11ZM37 0h16v5H37ZM63 0h16v5H63Z" fill="#fff" />
    </>
  ),
};

export const Crate = ({ kind, label }: { kind: Kind; label: string }) => (
  <li className="crate">
    <svg viewBox="0 0 90 18" aria-hidden="true">
      {HEAP[/fish/i.test(label) ? 'Fish' : kind]}
    </svg>
    <span>{label}</span>
  </li>
);
