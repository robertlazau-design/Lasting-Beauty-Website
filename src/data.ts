/**
 * Lasting Beauty service menu (Dec 2026 menu: Curly, Braids, Silk Press, one add-on).
 *
 * Anything marked "ASK MARISSA" is a placeholder until she confirms it.
 * The full list of open questions is in the pull request that added this file.
 */

/* ── GlossGenius links ── */

/**
 * Marissa wants clients to see only the calendar in GlossGenius, never its list of services.
 *
 * Each link goes to one GlossGenius service with a single price and no options, so the client
 * lands right on the calendar. A service with options, or a link without a service, opens the list.
 * Keep name, price, time and deposit here the same as in GlossGenius.
 */
const gg = (token: string) => `https://lastingbeauty11.glossgenius.com/book?service_token=${token}`;

/**
 * Asks about braid designs on cornrows. On since Jan 1 2027, at Robert's request.
 * A GlossGenius link holds one service, so the booking itself doesn't carry the design, its price or
 * its time yet. Sort that out when Marissa's GlossGenius update is done.
 */
export const DESIGNS_OPEN: boolean = true;

/* ── Types ── */

export type Path = 'curls' | 'braids' | 'silk';
export type Visit = 'new' | 'returning';
export type CurlService = 'new-client' | 'returning' | 'wash-n-go' | 'dry-cut';
/** Thin and medium share a price. "sides" is sides shaved, long on top (men's pricing on Marissa's sheet). */
export type Thickness = 'thinMed' | 'thick' | 'sides';
export type BraidType = 'dutch' | 'cornrows';
export type CornrowStyle = 'full' | 'half' | 'singles';
export type DesignId = 'pop-smoke' | 'zigzag' | 'swirl' | 'cross-over' | 'heart';

/** Everything a client has answered so far. */
export interface Answers {
  path?: Path;
  visit?: Visit;
  curlService?: CurlService;
  thickness?: Thickness;
  braidType?: BraidType;
  cornrowStyle?: CornrowStyle;
  count?: string;
  design?: DesignId | 'none';
  deepWash?: boolean;
  mask?: boolean;
  beachy?: boolean;
}

/** One bookable GlossGenius service. */
export interface Bookable {
  name: string;
  price: number;
  /** Shows "$25+" when the final price can go up. */
  pricePlus?: boolean;
  /** Minutes. Leave out when Marissa hasn't given a time yet (the site hides it). */
  minutes?: number;
  deposit: number;
  /** Leave out until it has its own GlossGenius service. The site shows it as "Coming soon" until then. */
  bookingUrl?: string;
}

/** Braids cost the same for thick hair until `thick` is filled in. */
interface ByThickness {
  thinMed: Bookable;
  thick?: Bookable;
}

const forHair = (prices: ByThickness, t: Thickness) => (t === 'thick' && prices.thick) || prices.thinMed;

export interface AddOn {
  name: string;
  price: number;
  pricePlus?: boolean;
  minutes?: number;
}

/* ── Curls ── */

export interface CurlServiceInfo {
  id: CurlService;
  name: string;
  /** One line on the choice tile. */
  tagline: string;
  /** Full description on the appointment card. */
  description: string;
  visits: Visit[];
  /** How to arrive. */
  arrival: string;
  /** Shows "Coming soon" and stops booking, whatever its hair thickness. Delete the line to open it again. */
  comingSoon?: boolean;
}

const CURLY_ARRIVAL =
  'Please arrive with clean, fully detangled hair that has been air-dried or dried with a diffuser. Do not stretch or alter your natural curl pattern with a comb attachment, ponytail, bun, braid or other styling methods before your appointment. Please wear your hair down in its natural state.';

export const curlServices: CurlServiceInfo[] = [
  {
    id: 'new-client',
    name: 'New Client Curly Transformation',
    comingSoon: true, // Marissa, Jan 1 2027
    tagline: 'The full experience: consultation, curly cut, deep treatment, styling, and a PDF routine to take home.',
    description:
      "Your appointment begins with a full consultation, with education throughout, so you leave feeling confident about your curls and how to take care of them. You'll receive a curly cut, followed by a detox shampoo and a deep treatment for your hair's specific needs. Then we move on to styling, with products chosen for your desired look, and finish with a hooded dryer or diffuser. To wrap up, I'll send you a PDF blueprint of the new routine we created together, with links to all my product recommendations.",
    visits: ['new'],
    arrival: CURLY_ARRIVAL,
  },
  {
    id: 'returning',
    name: 'Returning Client Curly Transformation',
    comingSoon: true, // Marissa, Jan 1 2027
    tagline: 'Consultation, curly cut, deep treatment and styling.',
    description:
      "Your appointment begins with a full consultation, with education throughout, so you leave feeling confident about your curls and how to take care of them. You'll receive a curly cut, followed by a detox shampoo and a deep treatment for your hair's specific needs. Then we move on to styling, with products chosen for your desired look, and finish with a hooded dryer or diffuser.",
    visits: ['returning'],
    arrival: CURLY_ARRIVAL,
  },
  {
    id: 'wash-n-go',
    name: 'Wash n Go',
    tagline: 'A wash and style, no cut.',
    description:
      "Your appointment begins with a wash. Then we style with products chosen for your desired look and finish with a diffuser or hooded dryer.",
    visits: ['new', 'returning'],
    arrival: 'Please come with detangled hair.',
  },
  {
    id: 'dry-cut',
    name: 'Dry Cut',
    tagline: 'A quick shape-up. Cutting only, no wash or styling.',
    description:
      "The dry cut is exclusive to returning clients who want a quick refresh. It's great for maintaining your shape while being in and out of the salon. This service is cutting only, with no full wash, treatment or styling session.",
    visits: ['returning'],
    arrival: CURLY_ARRIVAL,
  },
];

const NEW_CURLY = 'New Client Curly Transformation';
const RETURNING_CURLY = 'Returning Client Curly Transformation';

// Anything below without a bookingUrl says "Coming soon" until Marissa gives its time and it's set up in GlossGenius.
const curlPrices: Record<CurlService, Record<Thickness, Bookable>> = {
  'new-client': {
    thinMed: { name: NEW_CURLY, price: 290, minutes: 210, deposit: 100, bookingUrl: gg('1000f-1de91401-5ced-428f-a399-4ea95a5df8db') },
    // ASK MARISSA: sheet says "4.2hr". GlossGenius books in 5-minute steps, so it's 4h 15m in both places.
    thick: { name: NEW_CURLY, price: 350, minutes: 255, deposit: 100, bookingUrl: gg('1000f-be0dc0db-b981-42eb-afa1-c68e2556bbdb') },
    sides: { name: NEW_CURLY, price: 200, minutes: 150, deposit: 100, bookingUrl: gg('1000f-a73a504d-3645-4b86-8d90-249a7aa53d2a') },
  },
  returning: {
    thinMed: { name: RETURNING_CURLY, price: 225, minutes: 180, deposit: 100, bookingUrl: gg('1000f-75411631-957c-4e8d-b014-8f64ac65e54a') },
    thick: { name: RETURNING_CURLY, price: 315, minutes: 230, deposit: 100, bookingUrl: gg('1000f-2afefd28-d2e0-4738-ab2a-9ff356dd2740') },
    sides: { name: RETURNING_CURLY, price: 150, minutes: 120, deposit: 100, bookingUrl: gg('1000f-66f9cf65-c76f-40e1-a1cd-048690d309f6') },
  },
  'wash-n-go': {
    thinMed: { name: 'Wash n Go', price: 150, minutes: 105, deposit: 50, bookingUrl: gg('1000f-f57055a4-1a57-4a26-8935-bf6ec74ee60e') },
    // Prices and times from Marissa, Jan 1 2027. GlossGenius only has the thin - medium one so far, so these two
    // open its calendar. Give each its own link once Marissa adds them there.
    thick: { name: 'Wash n Go', price: 175, minutes: 135, deposit: 50, bookingUrl: gg('1000f-f57055a4-1a57-4a26-8935-bf6ec74ee60e') },
    sides: { name: 'Wash n Go', price: 100, minutes: 90, deposit: 50, bookingUrl: gg('1000f-f57055a4-1a57-4a26-8935-bf6ec74ee60e') },
  },
  'dry-cut': {
    // ASK MARISSA: times.
    thinMed: { name: 'Dry Cut', price: 100, deposit: 50 },
    thick: { name: 'Dry Cut', price: 120, deposit: 50 },
    sides: { name: 'Dry Cut', price: 100, deposit: 50 },
  },
};

/* ── Braids ── */

export interface BraidTypeInfo {
  id: BraidType;
  name: string;
  tagline: string;
  description: string;
  image: string;
}

export const braidTypes: BraidTypeInfo[] = [
  {
    id: 'dutch',
    name: 'Dutch braids',
    tagline: 'Two braids close to the scalp, with gentle tension. Perfect for tender heads.',
    description:
      'Dutch braids are a classic protective hairstyle with 2 braids, braided close to the scalp. They are perfect for tender heads, with just the right amount of tension, not too tight or too loose. This service includes a shampoo and condition.',
    image: '/services/dutch-braids.webp',
  },
  {
    id: 'cornrows',
    name: 'Cornrows',
    tagline: 'Tight braids, close to the scalp. Braided in rows or a design.',
    description:
      'Cornrows are a versatile style braided close to the scalp, straight back or in your desired design. This service includes a shampoo, conditioning, and blow-dry.',
    image: '/services/cornrows.webp',
  },
];

export interface CornrowStyleInfo {
  id: CornrowStyle;
  name: string;
  tagline: string;
  description: string;
  image?: string;
  /** "How many?" choices for this style. */
  counts: { id: string; label: string; hint?: string }[];
  countQuestion: string;
}

export const cornrowStyles: CornrowStyleInfo[] = [
  {
    id: 'full',
    name: 'Full head',
    tagline: 'Full head braided in cornrows.',
    description:
      'Cornrows are a versatile style braided close to the scalp, straight back or in your desired design. This service includes a shampoo, conditioning, and blow-dry.',
    image: '/services/full-head.webp',
    countQuestion: 'How many braids are we doing?',
    counts: [
      { id: '4', label: '4 braids' },
      { id: '6', label: '6 braids' },
      { id: '8', label: '8 braids' },
    ],
  },
  {
    id: 'half',
    name: 'Half cornrows',
    tagline: 'Up to 10 cornrows on half your head, the rest left out natural.',
    description:
      'Half cornrows feature straight back or design braids, while the rest of your hair is left out and styled in its natural state. This service includes a shampoo and condition.',
    image: '/services/half-cornrows.webp',
    countQuestion: 'How many braids?',
    counts: [
      { id: '4-6', label: '4 - 6 braids' },
      { id: '8-10', label: '8 - 10 braids' },
    ],
  },
  {
    id: 'singles',
    name: 'Half cornrows into singles',
    tagline: 'Cornrows on one half, individual braids on the other.',
    description:
      'Cornrows braided on half the head, and individual braids with box-style parting on the other half. This service includes a shampoo and condition.',
    image: '/services/half-cornrows-singles.webp',
    countQuestion: 'What size would you like your single braids?',
    counts: [
      { id: 'smedium', label: 'Smedium singles', hint: 'Between small and medium' },
      { id: 'large', label: 'Large singles' },
    ],
  },
];

// ASK MARISSA: braid prices and times aren't in her Dec 22 notes. These are the site's numbers,
// and GlossGenius now matches them. Thick hair prices came on Jan 1 2027: Dutch braids from Robert,
// cornrows from Marissa.
// ASK MARISSA: large singles for thin - medium hair cost the same as for thick, and more than smedium ones.
// To give thick hair its own price, add `thick: { ...same fields }` next to `thinMed`.
const BRAID_DEPOSIT = 75;
const DUTCH_DEPOSIT = 30;

const dutchBraids: ByThickness = {
  thinMed: { name: 'Wash & Dutch Braids', price: 55, minutes: 45, deposit: DUTCH_DEPOSIT, bookingUrl: gg('1000f-6b9ffbe8-58eb-420e-ad8d-65f37b0087b3') },
  thick: { name: 'Wash & Dutch Braids', price: 75, minutes: 60, deposit: DUTCH_DEPOSIT, bookingUrl: gg('1000f-9441d7be-c297-4833-9ae4-bc34bdf7ae44') },
};

// Thick hair cornrows use the thin - medium links for now, so GlossGenius still shows the lower
// price and shorter time. Swap in their own links when Marissa has added them there.
const cornrowPrices: Record<CornrowStyle, Record<string, ByThickness>> = {
  full: {
    '4': {
      thinMed: { name: '4 Straight Back', price: 150, minutes: 135, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-bbb08f4e-6cdb-4c8e-bc93-12139dfbfb3b') },
      thick: { name: '4 Straight Back', price: 187, minutes: 150, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-bbb08f4e-6cdb-4c8e-bc93-12139dfbfb3b') },
    },
    '6': {
      thinMed: { name: '6 Straight Back', price: 187, minutes: 150, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-de17df46-bf67-4900-8b29-f20d696978a8') },
      thick: { name: '6 Straight Back', price: 225, minutes: 180, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-de17df46-bf67-4900-8b29-f20d696978a8') },
    },
    '8': {
      thinMed: { name: '8 Straight Back', price: 225, minutes: 180, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-4b449ca2-6ab7-4442-a30e-7e332d42ef44') },
      thick: { name: '8 Straight Back', price: 262, minutes: 210, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-4b449ca2-6ab7-4442-a30e-7e332d42ef44') },
    },
  },
  half: {
    '4-6': {
      thinMed: { name: '4-6 Half Cornrows', price: 187, minutes: 150, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-4e70da91-9313-4a77-8295-3d3ee0b45844') },
      thick: { name: '4-6 Half Cornrows', price: 225, minutes: 180, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-4e70da91-9313-4a77-8295-3d3ee0b45844') },
    },
    '8-10': {
      thinMed: { name: '8-10 Half Cornrows', price: 262, minutes: 210, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-44e4a4b2-f9a8-40cf-bf63-fa12c5ca416e') },
      thick: { name: '8-10 Half Cornrows', price: 262, minutes: 240, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-44e4a4b2-f9a8-40cf-bf63-fa12c5ca416e') },
    },
  },
  singles: {
    smedium: {
      thinMed: { name: '6 Half Cornrows > Smedium Singles', price: 300, minutes: 240, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-a657f1a0-ac9f-47f4-8a26-19c08a1522e8') },
      thick: { name: '6 Half Cornrows > Smedium Singles', price: 375, minutes: 300, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-a657f1a0-ac9f-47f4-8a26-19c08a1522e8') },
    },
    large: {
      thinMed: { name: '6 Half Cornrows > Large Singles', price: 337, minutes: 270, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-3ae1d673-3db3-48ad-9ed8-21b8e9c213aa') },
      thick: { name: '6 Half Cornrows > Large Singles', price: 337, minutes: 270, deposit: BRAID_DEPOSIT, bookingUrl: gg('1000f-3ae1d673-3db3-48ad-9ed8-21b8e9c213aa') },
    },
  },
};

/* ── Silk press ── */

export const silkPressInfo = {
  name: 'Silk Press',
  description:
    "Your appointment begins with a thorough consultation to assess the health of your hair and see what needs to be cut to maintain healthy ends. From there, we start with a detoxifying wash and conditioning treatment, followed by a pre-stretch blow-dry and your silk press. Once your hair is pressed, we set it under the dryer with a cool shot before your haircut. After your cut, you'll have the option to finish with loose, beachy curls for a soft, effortless look.",
  /** Shown on the "Yes, beachy curls" tile. */
  image: '/services/beachy-curls.webp',
};

// Sides shaved isn't offered here because her sheet has no silk press price for it.
const silkPress: Partial<Record<Thickness, Bookable>> = {
  thinMed: { name: 'Silk Press', price: 300, minutes: 240, deposit: 100, bookingUrl: gg('1000f-1d07be6f-8d46-44df-aeca-fcde6ad91f7a') },
  thick: { name: 'Silk Press', price: 375, minutes: 300, deposit: 100, bookingUrl: gg('1000f-bcfad8d7-f6a6-43a1-a3c8-062dfc69e5d8') },
};

/* ── Add-ons (prices from her Dec 22 notes, design times from her GlossGenius page, mask time from her Jan 1 edits) ── */

// Deep Wash and the Deep Conditioning Mask go with Dutch braids and cornrows only, never another service
// (Jan 1 2027). Like the designs, they aren't part of the GlossGenius booking yet.
export const deepWash: AddOn & { description: string } = {
  name: 'Deep Wash for Buildup',
  price: 40,
  minutes: 30,
  description:
    'This service includes a detoxifying steam treatment and is designed for clients that deal with excess, stubborn buildup. If this service is for you, please add it on to ensure clean braids.',
};

export const deepConditioning: AddOn & { description: string } = {
  name: 'Deep Conditioning Mask',
  price: 20,
  minutes: 15,
  description:
    'Give your hair an extra boost of moisture with a mask designed to add moisture and soften. It includes time under a heated dryer or steamer to help the treatment penetrate. Great before braids, especially if you struggle with dryness.',
};

/** The photos are close crops of the gallery ones, so the parting shows. */
export const designs: (AddOn & { id: DesignId; image: string })[] = [
  { id: 'pop-smoke', name: 'Pop Smoke', price: 10, minutes: 15, image: '/services/design-pop-smoke.webp' },
  { id: 'zigzag', name: 'Zig Zag', price: 40, minutes: 20, image: '/services/design-zigzag.webp' },
  { id: 'swirl', name: 'Swirl', price: 15, minutes: 20, image: '/services/design-swirl.webp' },
  { id: 'cross-over', name: 'Cross Over', price: 15, minutes: 20, image: '/services/design-cross-over.webp' },
  { id: 'heart', name: 'Heart', price: 15, minutes: 20, image: '/services/design-heart.webp' },
];

/* ── Main choices ── */

export const mainPaths: { id: Path; label: string; tagline: string; image: string }[] = [
  { id: 'curls', label: 'Curly Cut & Styling', tagline: 'Curly cuts, wash n gos and curl care', image: '/services/curls.webp' },
  { id: 'braids', label: 'Braids', tagline: 'Cornrows and Dutch braids, all hair types welcome', image: '/services/braids.webp' },
  { id: 'silk', label: 'Silk Press', tagline: 'Sleek & pressed OR beachy curls', image: '/services/silk-press.webp' },
];

/* ── Resolving answers to a booking ── */

export interface Resolved {
  service: Bookable;
  /** Short line shown under the service name (never hair thickness, at Marissa's request). */
  detail: string[];
  description: string;
  addOns: AddOn[];
  /** How to arrive. */
  arrival?: string;
}

/** The appointment for these answers, or null if it can't be booked yet. */
export function resolve(a: Answers): Resolved | null {
  const addOns: AddOn[] = [];
  if (a.path === 'braids' && a.deepWash) addOns.push(deepWash);
  if (a.path === 'braids' && a.mask) addOns.push(deepConditioning);
  const design = a.design && a.design !== 'none' ? designs.find((d) => d.id === a.design) : undefined;
  if (design) addOns.push(design);

  if (a.path === 'curls' && a.curlService && a.thickness) {
    const info = curlServices.find((s) => s.id === a.curlService)!;
    const service = curlPrices[a.curlService][a.thickness];
    if (info.comingSoon || !service.bookingUrl) return null;
    return {
      service,
      detail: [],
      description: info.description,
      addOns,
      arrival: info.arrival,
    };
  }

  if (a.path === 'braids' && a.braidType === 'dutch' && a.thickness) {
    const service = forHair(dutchBraids, a.thickness);
    if (!service.bookingUrl) return null;
    return {
      service,
      detail: [],
      description: braidTypes[0].description,
      addOns,
      arrival: 'Please arrive with detangled hair.',
    };
  }

  if (a.path === 'braids' && a.braidType === 'cornrows' && a.thickness && a.cornrowStyle && a.count) {
    const style = cornrowStyles.find((s) => s.id === a.cornrowStyle)!;
    const prices = cornrowPrices[a.cornrowStyle][a.count];
    if (!prices) return null;
    return {
      service: forHair(prices, a.thickness),
      detail: design ? [`${design.name} design`] : [],
      description: style.description,
      addOns,
      arrival: 'Please arrive with detangled hair.',
    };
  }

  if (a.path === 'silk' && a.thickness && a.beachy !== undefined) {
    const service = silkPress[a.thickness];
    if (!service) return null;
    return {
      service,
      detail: [a.beachy ? 'Finished with loose, beachy curls' : 'Sleek, straight finish'],
      description: silkPressInfo.description,
      addOns,
      arrival: 'Please arrive with fully detangled hair.',
    };
  }

  return null;
}

export function formatMinutes(min?: number): string | undefined {
  if (!min) return undefined;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h && m ? `${h}h ${m}m` : h ? `${h}h` : `${m}m`;
}

/* ── Links from the gallery, reviews and old shared URLs (?service=...) ── */

export const serviceLinks: Record<string, Answers> = {
  // Curls (including retired curly ids)
  curls: { path: 'curls' },
  'curl-transformation': { path: 'curls' },
  'curly-styling': { path: 'curls' },
  'consult-curly': { path: 'curls' },
  // These two and Dry Cut can't be booked yet, so their links open the list of curly services.
  'new-client-curly': { path: 'curls', visit: 'new' },
  'returning-client-curly': { path: 'curls', visit: 'returning' },
  'wash-n-go': { path: 'curls', curlService: 'wash-n-go' },
  'dry-cut': { path: 'curls', visit: 'returning' },
  // Braids
  braids: { path: 'braids' },
  'wash-dutch': { path: 'braids', braidType: 'dutch' },
  'dutch-braids': { path: 'braids', braidType: 'dutch' },
  cornrows: { path: 'braids', braidType: 'cornrows' },
  'straight-back': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'full' },
  'sb-4': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'full', count: '4' },
  'sb-6': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'full', count: '6' },
  'sb-8': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'full', count: '8' },
  'sb-10': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'full' },
  'half-cornrows': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'half' },
  'half-4-6': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'half', count: '4-6' },
  'half-8-10': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'half', count: '8-10' },
  'half-12-15': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'half' },
  'half-smedium': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'singles', count: 'smedium' },
  'half-large': { path: 'braids', braidType: 'cornrows', cornrowStyle: 'singles', count: 'large' },
  // Boho cornrows were retired; send those links to cornrows.
  'boho-cornrows': { path: 'braids', braidType: 'cornrows' },
  'boho-6': { path: 'braids', braidType: 'cornrows' },
  'boho-8': { path: 'braids', braidType: 'cornrows' },
  'boho-10': { path: 'braids', braidType: 'cornrows' },
  // Silk press
  silk: { path: 'silk' },
  'silk-press': { path: 'silk' },
  'silk-press-style': { path: 'silk' },
};

/** Old ?category= values from the previous service picker. */
export const categoryLinks: Record<string, Answers> = {
  cornrows: { path: 'braids' },
  'curls-silk-press': {},
};
