export interface PhotoAsset {
  src: string | null;
  alt: string;
  width?: number;
  height?: number;
}

export interface GameItem {
  id: string;
  name: string;
  price: number;
  description: string;
  detail?: string;
  photo: PhotoAsset;
}

export interface PhoneContact {
  display: string;
  tel: string;
  wa: string;
}

export const BUSINESS = {
  name: 'XXL Houten Spellen',
  tagline: 'Handgemaakt in Eindhoven',
  slogan: 'Grote XXL houten & oud-Hollandse spellen huren',
  formspreeEndpoint: 'https://formspree.io/f/meakvzlz',
  email: 'xxlhoutenspellenverhuur@gmail.com',
  phones: [
    { display: '+31 6 20815877', tel: '+31620815877', wa: '31620815877' },
    { display: '+31 6 46565162', tel: '+31646565162', wa: '31646565162' },
  ] as PhoneContact[],
  pickup: 'Eindhoven, omgeving bedrijventerrein De Hurk',
};

export const PHOTOS: Record<'hero' | 'story' | 'jengaAction' | 'zenuwAction', PhotoAsset> = {
  hero: {
    src: './images/doolhof_2.webp',
    alt: 'Vrienden spelen samen met het XXL houten knikkerdoolhof op locatie',
    width: 1440,
    height: 959,
  },
  story: {
    src: './images/eric-timo.webp',
    alt: 'Eric en Timo, de makers achter XXL Houten Spellen in Eindhoven',
    width: 960,
    height: 1280,
  },
  jengaAction: {
    src: './images/jenga_2.webp',
    alt: 'Vrienden kijken gespannen naar de grote XXL Jenga-toren op een feest',
    width: 518,
    height: 603,
  },
  zenuwAction: {
    src: './images/zenuwspiraal_2.webp',
    alt: 'Een speler beweegt de ring voorzichtig langs de grote zenuwspiraal',
    width: 667,
    height: 1000,
  },
};

export const GAMES: GameItem[] = [
  {
    id: 'jenga',
    name: 'XXL Jenga',
    price: 12.5,
    description:
      'Bouw de toren steeds hoger, haal er voorzichtig een blok uit en probeer hem overeind te houden. Wie haalt de volgende zet zonder dat de toren omvalt?',
    detail: 'Torenhoogte tijdens het spelen: ongeveer 70 tot 150 cm',
    photo: {
      src: './images/jenga_1.webp',
      alt: 'Speler trekt voorzichtig een blok uit de XXL Jenga-toren',
      width: 445,
      height: 607,
    },
  },
  {
    id: 'zenuwspiraal',
    name: 'Zenuwspiraal',
    price: 17.5,
    description:
      'Heb jij een vaste hand en stalen zenuwen? Beweeg de ring van het ene uiteinde naar het andere zonder de bel te laten afgaan.',
    photo: {
      src: './images/zenuwspiraal_1.webp',
      alt: 'Speler concentreert zich op de handgemaakte grote zenuwspiraal',
      width: 450,
      height: 603,
    },
  },
  {
    id: 'doolhof',
    name: 'Houten knikkerdoolhof',
    price: 12.5,
    description:
      'Navigeer de knikker door het houten doolhof en probeer de juiste route naar de finish te vinden.',
    photo: {
      src: './images/doolhof_1.webp',
      alt: 'Het grote houten knikkerdoolhof wordt door twee spelers vastgehouden',
      width: 815,
      height: 602,
    },
  },
  {
    id: 'pittenzak',
    name: 'Pittenzak gooien',
    price: 12.5,
    description:
      'Richt, gooi en scoor! Daag elkaar uit met dit toegankelijke werpspel. Het spel bestaat uit twee houten platen.',
    photo: {
      src: './images/pittenzak.webp',
      alt: 'Handgemaakt houten bord met groene en gele pittenzakjes voor Pittenzak gooien',
      width: 1000,
      height: 750,
    },
  },
];

export const PACKAGE_DEAL = {
  id: 'pakket',
  name: 'Compleet XXL-pakket',
  price: 49,
};

export const INDIVIDUAL_TOTAL = GAMES.reduce((sum, item) => sum + item.price, 0);

export const FORM_GAME_OPTIONS = [
  ...GAMES.map((g) => ({ id: g.id, name: g.name })),
  { id: PACKAGE_DEAL.id, name: 'Het XXL-pakket' },
  { id: 'anders', name: 'Anders / weet ik nog niet' },
];

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: amount % 1 ? 2 : 0,
  }).format(amount);
}

export function whatsappUrl(wa: string): string {
  return `https://wa.me/${wa}`;
}
