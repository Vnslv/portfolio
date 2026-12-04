// Original 8 by 8 pixel drawings (design brief): no operating system icons or artwork.
const BITS = {
  home: '0001100000111100011111101111111101111110011001100110011001100110',
  trophy: '1111111110111101101111010111111000111100000110000001100000111100',
  folder: '0000000011100000111111111000000110000001100000011000000111111111',
  link: '0000111100000011000001010000100111010000100000001000010011111100',
  doc: '0111110001000110010000100111101001000010011110100100001001111110',
  // Board squares: a checkerboard.
  board: '1100110011001100001100110011001111001100110011000011001100110011',
} as const;

export type IconName = keyof typeof BITS;

// The trophy shelf's original 12 by 12 drawings (design brief, AWARD-04): a cup for a champion, a
// medal for any other placement. k edge, G and g the metal, R and c the ribbon.
const TROPHIES = {
  cup: [
    '............',
    '.kkkkkkkkkk.',
    'kkGGGGGGGgkk',
    'k.kGGGGGgk.k',
    'k.kGGGGGgk.k',
    '.kkGGGGGgkk.',
    '...kGGGgk...',
    '....kGgk....',
    '.....kk.....',
    '....kggk....',
    '...kggggk...',
    '...kkkkkk...',
  ],
  medal: [
    '..kk....kk..',
    '..kRk..kck..',
    '...kRkkck...',
    '....kRck....',
    '....kkkk....',
    '...kGGGGk...',
    '..kGGggGGk..',
    '..kGgGGgGk..',
    '..kGgGGgGk..',
    '..kGGggGGk..',
    '...kGGGGk...',
    '....kkkk....',
  ],
} as const;

const INK: Record<string, string> = {
  k: 'var(--edge)',
  G: 'var(--gold)',
  g: 'var(--gold2)',
  R: 'var(--title2)',
  c: 'var(--badge)',
};

export type TrophyKind = keyof typeof TROPHIES;

export function Trophy({ kind, size = 54 }: { kind: TrophyKind; size?: number }) {
  const paths: Record<string, string> = {};
  TROPHIES[kind].forEach((row, y) =>
    [...row].forEach((mark, x) => {
      if (mark in INK) paths[mark] = `${paths[mark] ?? ''}M${x} ${y}h1v1h-1z`;
    }),
  );
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {Object.entries(paths).map(([mark, d]) => (
        <path key={mark} d={d} fill={INK[mark]} />
      ))}
    </svg>
  );
}

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const pixels = [...BITS[name]].flatMap((bit, i) =>
    bit === '1'
      ? [<rect key={i} x={i % 8} y={Math.floor(i / 8)} width="1.02" height="1.02" />]
      : [],
  );
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      {pixels}
    </svg>
  );
}

// The desktop's original 12 by 12 icons (design brief, Desktop). k edge, w paper, T and t the
// title colors, G and g the metal, b and m the terminal's screen and text, l and S the greys.
const DESK = {
  exe: [
    'kkkkkkkkkkkk',
    'kTTTTTTTtkwk',
    'kkkkkkkkkkkk',
    'kwwwwwwwwwwk',
    'kwkkkwwwwwwk',
    'kwwwwwwwwwwk',
    'kwkkkkkkwwwk',
    'kwwwwwwwwwwk',
    'kwkkkkkwwwwk',
    'kwwwwwwwwwwk',
    'kkkkkkkkkkkk',
    '............',
  ],
  folder: [
    '............',
    '.kkkkk......',
    'kGGGGGkkkkk.',
    'kGGGGGGGGGGk',
    'kkkkkkkkkkkk',
    'kGGGGGGGGGGk',
    'kGGGGGGGGGgk',
    'kGGGGGGGGGgk',
    'kGGGGGGGGGgk',
    'kGgggggggggk',
    'kkkkkkkkkkkk',
    '............',
  ],
  trophy: [...TROPHIES.cup],
  toolbox: [
    '............',
    '....kkkk....',
    '...k....k...',
    'kkkkkkkkkkkk',
    'kTTTTTTTTTtk',
    'kTTTTTTTTTtk',
    'kkkkkGGkkkkk',
    'kTTTTGGTTTtk',
    'kTTTTTTTTTtk',
    'kttttttttttk',
    'kkkkkkkkkkkk',
    '............',
  ],
  link: [
    '............',
    '......kkkk..',
    '.....kTTTTk.',
    '....kTkkkTk.',
    '....kTk.kTk.',
    '..kkkTkkTk..',
    '.kTTkkkTk...',
    'kTkkTkkk....',
    'kTk.kTk.....',
    'kTkkkTk.....',
    '.kTTTk......',
    '..kkk.......',
  ],
  term: [
    'kkkkkkkkkkkk',
    'kTTTTTTTTTTk',
    'kkkkkkkkkkkk',
    'kbbbbbbbbbbk',
    'kbmbbbbbbbbk',
    'kbbmbbbbbbbk',
    'kbmbbbbbbbbk',
    'kbbbbmmmbbbk',
    'kbbbbbbbbbbk',
    'kkkkkkkkkkkk',
    '............',
    '............',
  ],
  doc: [
    '..kkkkkkk...',
    '..kwwwwwkk..',
    '..kwlllwwkk.',
    '..kwwwwwwwk.',
    '..kwllllwwk.',
    '..kwwwwwwwk.',
    '..kwllllwwk.',
    '..kwwwwwwwk.',
    '..kwlllwwwk.',
    '..kwwwwwwwk.',
    '..kkkkkkkkk.',
    '............',
  ],
  bin: [
    '....kkkk....',
    'kkkkkkkkkkkk',
    'kSSSSSSSSSSk',
    'kkkkkkkkkkkk',
    '.kSlSlSlSlk.',
    '.kSlSlSlSlk.',
    '.kSlSlSlSlk.',
    '.kSlSlSlSlk.',
    '.kSlSlSlSlk.',
    '.kSlSlSlSlk.',
    '..kkkkkkkk..',
    '............',
  ],
} as const;

const DESK_INK: Record<string, string> = {
  b: 'var(--term)',
  m: 'var(--termText)',
  l: 'var(--lo)',
  S: 'var(--face)',
  k: 'var(--edge)',
  w: 'var(--field)',
  T: 'var(--title)',
  t: 'var(--title2)',
  G: 'var(--gold)',
  g: 'var(--gold2)',
};

export type DeskIconName = keyof typeof DESK;

export function DeskIcon({ name, size = 40 }: { name: DeskIconName; size?: number }) {
  const paths: Record<string, string> = {};
  DESK[name].forEach((row, y) =>
    [...row].forEach((mark, x) => {
      if (mark in DESK_INK) paths[mark] = `${paths[mark] ?? ''}M${x} ${y}h1v1h-1z`;
    }),
  );
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {Object.entries(paths).map(([mark, d]) => (
        <path key={mark} d={d} fill={DESK_INK[mark]} />
      ))}
    </svg>
  );
}
