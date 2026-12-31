// The starter list. Every entry was read on the place's own page (see `source`) on the `checked` date.
// Never guess: leave a field out when the source doesn't say. README.md explains how to recheck the list.

export type Kind = 'Meat' | 'Eggs' | 'Dairy' | 'Produce' | 'Honey';
export const KINDS: Kind[] = ['Meat', 'Eggs', 'Dairy', 'Produce', 'Honey'];

export interface Spot {
  lat: number;
  lon: number;
}

/** Days are 0 (Sunday) to 6 (Saturday). Times are Florida time, 24-hour. */
export interface Slot {
  days: number[];
  open: string;
  close: string;
}

export interface Hours {
  slots: Slot[];
  /** Which weeks of the month, for markets like "first and third Sunday". */
  weeks?: number[];
  /** "10-01" to "05-31" repeats every year. "2026-09-27" to "2027-05-02" is one season with published dates. */
  season?: { from: string; to: string };
}

export interface Good {
  kind: Kind;
  label: string;
  /** Unpasteurized dairy, which gets the Florida note. */
  raw?: boolean;
}

export interface Place {
  id: string;
  name: string;
  type: 'market' | 'shop' | 'farm' | 'delivery';
  address?: string;
  spot?: Spot;
  hours?: Hours;
  /** The same hours in words. */
  when: string;
  /** Something that decides whether "open" really holds, such as rain. Added after the closing time. */
  onlyIf?: string;
  sells: Good[];
  note?: string;
  /** What the source leaves open. */
  unsure?: string;
  phone?: string;
  website: string;
  source: string;
  checked: string;
}

const CHECKED = '2026-12-31';
const DAILY = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [1, 2, 3, 4, 5];

const chain = {
  type: 'shop' as const,
  sells: [
    { kind: 'Meat' as const, label: 'Grass-fed beef' },
    { kind: 'Eggs' as const, label: 'Pasture eggs' },
  ],
  unsure: "The chain sells these. This store's shelves weren't checked.",
  checked: CHECKED,
};

const wholeFoods = { ...chain, when: 'Every day, 8 AM to 10 PM', hours: { slots: [{ days: DAILY, open: '08:00', close: '22:00' }] } };
const sprouts = { ...chain, when: 'Every day, 7 AM to 10 PM', hours: { slots: [{ days: DAILY, open: '07:00', close: '22:00' }] } };

export const PLACES: Place[] = [
  {
    id: 'boca-farmers-market',
    name: 'Boca Farmers Market',
    type: 'market',
    address: '3701 FAU Blvd, Boca Raton, FL 33431',
    spot: { lat: 26.3845, lon: -80.09802 },
    hours: { slots: [{ days: [0], open: '09:00', close: '13:00' }] },
    when: 'Every Sunday, 9 AM to 1 PM, all year',
    sells: [
      { kind: 'Meat', label: 'Grass-fed beef' },
      { kind: 'Eggs', label: 'Pasture eggs' },
      { kind: 'Dairy', label: 'Raw dairy', raw: true },
      { kind: 'Produce', label: 'Local produce' },
      { kind: 'Honey', label: 'Raw honey' },
    ],
    note: 'At the Research Park at FAU. Look for the Raw Milk Boca booth.',
    unsure: "The honey is only mentioned in one of the market's posts.",
    website: 'https://www.bocafarmersmarket.com/',
    source: 'https://www.bocafarmersmarket.com/',
    checked: CHECKED,
  },
  {
    id: 'boca-green-market',
    name: 'Boca Green Market',
    type: 'market',
    address: '1954 NE 5th Ave, Boca Raton, FL 33431',
    spot: { lat: 26.3688, lon: -80.0767 },
    hours: { slots: [{ days: [0], open: '09:00', close: '13:00' }], season: { from: '2026-09-27', to: '2027-05-02' } },
    when: 'Sundays, 9 AM to 1 PM, until May 2, 2027',
    sells: [
      { kind: 'Produce', label: 'Produce' },
      { kind: 'Honey', label: 'Local honey' },
    ],
    note: 'At the 5th Ave Shops.',
    unsure: "It doesn't say if the produce is local or the honey is raw.",
    website: 'https://bocagreenmarket.com/',
    source: 'https://www.livingfla.com/2026/09/boca-green-market-at-5th-ave-shops-opens-sunday-sept-27/',
    checked: CHECKED,
  },
  {
    id: 'delray-greenmarket',
    name: 'Delray GreenMarket',
    type: 'market',
    address: '51 N Swinton Ave, Delray Beach, FL 33444',
    spot: { lat: 26.46257, lon: -80.07306 },
    hours: { slots: [{ days: [6], open: '09:00', close: '14:00' }], season: { from: '2026-10-24', to: '2027-05-22' } },
    when: 'Saturdays, 9 AM to 2 PM, until May 22, 2027',
    sells: [
      { kind: 'Meat', label: 'Grass-fed beef' },
      { kind: 'Eggs', label: 'Farm eggs' },
      { kind: 'Dairy', label: 'Raw milk, butter', raw: true },
      { kind: 'Produce', label: 'Local produce' },
    ],
    note: 'At Old School Square.',
    unsure: 'It skips some Saturdays for city events, so check its site first.',
    website: 'https://delraycra.org/green-market',
    source: 'https://downtowndelraybeach.com/do/delray-winter-greenmarket',
    checked: CHECKED,
  },
  {
    id: 'deerfield-beach-farmers-market',
    name: 'Deerfield Beach Market',
    type: 'market',
    address: '1015 S Federal Hwy, Deerfield Beach, FL 33441',
    spot: { lat: 26.30486, lon: -80.09305 },
    hours: { slots: [{ days: [6], open: '09:00', close: '13:00' }], season: { from: '10-01', to: '05-31' } },
    when: 'Saturdays, 9 AM to 1 PM, October to May',
    sells: [
      { kind: 'Meat', label: 'Grass-fed jerky' },
      { kind: 'Eggs', label: 'Farm eggs' },
      { kind: 'Dairy', label: 'Raw dairy', raw: true },
    ],
    note: 'Across from Target. Raw Milk Boca has a booth here.',
    website: 'https://www.covefarmersmarket.com/',
    source: 'https://www.covefarmersmarket.com/',
    checked: CHECKED,
  },
  {
    id: 'parkland-farmers-market',
    name: 'Parkland Market',
    type: 'market',
    address: '8350 Ranch Rd, Parkland, FL 33067',
    spot: { lat: 26.3095, lon: -80.23915 },
    hours: { slots: [{ days: [0], open: '09:00', close: '13:00' }], weeks: [1, 3], season: { from: '11-01', to: '04-30' } },
    when: 'First and third Sunday, 9 AM to 1 PM, November to April',
    sells: [
      { kind: 'Produce', label: 'Organic produce' },
      { kind: 'Honey', label: 'Honey' },
      { kind: 'Dairy', label: 'Cheese' },
    ],
    note: 'At the Equestrian Center.',
    unsure: "It doesn't say if the produce is local or the honey is raw.",
    website: 'https://www.cityofparkland.org/329/Farmers-Market',
    source: 'https://www.cityofparkland.org/329/Farmers-Market',
    checked: CHECKED,
  },
  {
    id: 'beauregards',
    name: "Beauregard's Fine Meats",
    type: 'shop',
    address: '497 NE 20th St, Boca Raton, FL 33431',
    spot: { lat: 26.36885, lon: -80.07847 },
    hours: { slots: [{ days: [2, 3, 4, 5, 6], open: '10:30', close: '18:00' }] },
    when: 'Tuesday to Saturday, 10:30 AM to 6 PM',
    sells: [{ kind: 'Meat', label: 'Grass-fed beef' }],
    note: 'A butcher that also sells tallow. Some of its beef is finished on grain, so ask for Providence Cattle.',
    phone: '561-409-4783',
    website: 'https://beauregardsfinemeats.com/',
    source: 'https://beauregardsfinemeats.com/meat/',
    checked: CHECKED,
  },
  {
    id: 'easy-meats',
    name: 'Easy Meats',
    type: 'shop',
    address: '8903 Glades Rd, Boca Raton, FL 33434',
    spot: { lat: 26.36795, lon: -80.18509 },
    hours: {
      slots: [
        { days: WEEKDAYS, open: '10:00', close: '19:30' },
        { days: [6], open: '09:00', close: '19:00' },
        { days: [0], open: '09:00', close: '16:00' },
      ],
    },
    when: 'Monday to Friday 10 AM to 7:30 PM, Saturday 9 AM to 7 PM, Sunday 9 AM to 4 PM',
    sells: [{ kind: 'Meat', label: 'Grass-fed ribeye' }],
    note: 'Unit L4. A butcher. The ribeye was the only grass-fed cut on its site.',
    phone: '561-617-1791',
    website: 'https://www.easymeats.com/',
    source: 'https://www.easymeats.com/shop-7',
    checked: CHECKED,
  },
  {
    id: 'wild-fork-boca',
    name: 'Wild Fork',
    type: 'shop',
    address: '2301 Glades Rd, Boca Raton, FL 33431',
    spot: { lat: 26.3683, lon: -80.12795 },
    hours: { slots: [{ days: DAILY, open: '08:00', close: '21:00' }] },
    when: 'Every day, 8 AM to 9 PM',
    sells: [{ kind: 'Meat', label: 'Grass-fed beef' }],
    note: 'Suite 100. Everything is frozen.',
    unsure: "The company sells grass-fed beef. This store's shelves weren't checked.",
    website: 'https://wildforkfoods.com/stores/boca-raton-fl-9037/',
    source: 'https://wildforkfoods.com/stores/boca-raton-fl-9037/',
    checked: CHECKED,
  },
  {
    id: 'captain-clay',
    name: 'Captain Clay & Sons',
    type: 'shop',
    address: '1319 N Federal Hwy, Delray Beach, FL 33483',
    spot: { lat: 26.47888, lon: -80.06639 },
    hours: {
      slots: [
        { days: WEEKDAYS, open: '10:00', close: '18:00' },
        { days: [6], open: '10:00', close: '17:00' },
        { days: [0], open: '10:00', close: '14:00' },
      ],
    },
    when: 'Monday to Friday 10 AM to 6 PM, Saturday 10 AM to 5 PM, Sunday 10 AM to 2 PM',
    sells: [{ kind: 'Meat', label: 'Local fish' }],
    note: 'Unit 1. A fish market.',
    phone: '561-266-2068',
    website: 'https://captainclaysseafood.com/',
    source: 'https://captainclaysseafood.com/',
    checked: CHECKED,
  },
  {
    id: 'bedners-delray',
    name: "Bedner's, Delray",
    type: 'shop',
    address: '381 NE 3rd Ave, Delray Beach, FL 33444',
    spot: { lat: 26.46879, lon: -80.07017 },
    hours: {
      slots: [
        { days: [1, 2, 3, 4, 5, 6], open: '09:00', close: '20:00' },
        { days: [0], open: '09:00', close: '19:00' },
      ],
    },
    when: 'Monday to Saturday 9 AM to 8 PM, Sunday 9 AM to 7 PM',
    sells: [{ kind: 'Produce', label: 'Local produce' }],
    phone: '561-501-5177',
    website: 'https://bedners.com/',
    source: 'https://bedners.com/',
    checked: CHECKED,
  },
  {
    id: 'bedners-farm',
    name: "Bedner's farm",
    type: 'farm',
    address: '10066 Lee Rd, Boynton Beach, FL 33473',
    spot: { lat: 26.49775, lon: -80.20615 },
    hours: { slots: [{ days: DAILY, open: '09:00', close: '18:00' }] },
    when: 'Every day, 9 AM to 6 PM',
    sells: [{ kind: 'Produce', label: 'Farm produce' }],
    note: 'Pick your own in season, except Tuesdays. Picking stops an hour before closing.',
    phone: '561-733-5490',
    website: 'https://bedners.com/',
    source: 'https://bedners.com/',
    checked: CHECKED,
  },
  {
    id: 'bee-healthy-honey',
    name: 'Bee Healthy Honey',
    type: 'farm',
    address: '7396 Skyline Dr, Delray Beach, FL 33446',
    spot: { lat: 26.46682, lon: -80.16217 },
    hours: {
      slots: [
        { days: [6], open: '09:00', close: '12:00' },
        { days: [0], open: '15:00', close: '17:00' },
      ],
    },
    when: 'Saturday 9 AM to noon, Sunday 3 PM to 5 PM',
    onlyIf: 'call first',
    sells: [{ kind: 'Honey', label: 'Raw honey' }],
    note: 'Honey from its own hives, inside a gated community. It asks you to call before you come.',
    phone: '561-921-1475',
    website: 'https://beehealthyhoneyfarms.com/',
    source: 'https://beehealthyhoneyfarms.com/hours.php',
    checked: CHECKED,
  },
  {
    id: 'jog-road-honey-stand',
    name: 'Honey stand, Jog Road',
    type: 'farm',
    address: 'Jog Rd at Flavor Pict Rd, Boynton Beach, FL 33437',
    spot: { lat: 26.48699, lon: -80.14721 },
    hours: { slots: [{ days: [1, 2, 3, 4, 5, 6], open: '09:30', close: '17:00' }] },
    when: 'Monday to Saturday, 9:30 AM to 5 PM',
    onlyIf: 'if it’s dry',
    sells: [{ kind: 'Honey', label: 'Raw honey' }],
    note: 'Florida Genuine Raw Honey, a roadside stand. Call if it might rain.',
    unsure: 'Other sites list shorter hours than its own.',
    phone: '561-229-2617',
    website: 'https://www.genuinerawhoney.com/',
    source: 'https://www.genuinerawhoney.com/contact-us/',
    checked: CHECKED,
  },
  {
    ...wholeFoods,
    id: 'whole-foods-boca',
    name: 'Whole Foods, Boca',
    address: '1400 Glades Rd, Boca Raton, FL 33431',
    spot: { lat: 26.36701, lon: -80.11337 },
    phone: '561-447-0000',
    website: 'https://www.wholefoodsmarket.com/stores/bocaraton',
    source: 'https://www.wholefoodsmarket.com/stores/bocaraton',
  },
  {
    ...wholeFoods,
    id: 'whole-foods-west-boca',
    name: 'Whole Foods, West Boca',
    address: '9560 Glades Rd, Boca Raton, FL 33434',
    spot: { lat: 26.36637, lon: -80.19561 },
    phone: '561-922-5977',
    website: 'https://www.wholefoodsmarket.com/stores/westbocaraton',
    source: 'https://www.wholefoodsmarket.com/stores/westbocaraton',
  },
  {
    ...wholeFoods,
    id: 'whole-foods-delray',
    name: 'Whole Foods, Delray',
    address: '680 Linton Blvd, Delray Beach, FL 33444',
    spot: { lat: 26.43964, lon: -80.07999 },
    phone: '561-639-5701',
    website: 'https://www.wholefoodsmarket.com/stores/delraybeach',
    source: 'https://www.wholefoodsmarket.com/stores/delraybeach',
  },
  {
    ...sprouts,
    id: 'sprouts-west-boca',
    name: 'Sprouts, West Boca',
    address: '9831 Glades Rd, Boca Raton, FL 33434',
    spot: { lat: 26.36794, lon: -80.20092 },
    phone: '561-880-9105',
    website: 'https://www.sprouts.com/store/fl/boca-raton/glades-rd/',
    source: 'https://www.sprouts.com/store/fl/boca-raton/glades-rd/',
  },
  {
    ...sprouts,
    id: 'sprouts-hillsboro',
    name: 'Sprouts, Hillsboro Blvd',
    address: '3701 W Hillsboro Blvd, Deerfield Beach, FL 33442',
    spot: { lat: 26.31921, lon: -80.15378 },
    phone: '754-346-6322',
    website: 'https://www.sprouts.com/store/fl/deerfield-beach/w-hillsboro-blvd/',
    source: 'https://www.sprouts.com/store/fl/deerfield-beach/w-hillsboro-blvd/',
  },
  {
    ...sprouts,
    id: 'sprouts-deerfield',
    name: 'Sprouts, Federal Hwy',
    address: '930 S Federal Hwy, Deerfield Beach, FL 33441',
    spot: { lat: 26.30598, lon: -80.09182 },
    phone: '954-363-2070',
    website: 'https://www.sprouts.com/store/fl/deerfield-beach/deerfield-beach/',
    source: 'https://www.sprouts.com/store/fl/deerfield-beach/deerfield-beach/',
  },
  {
    ...sprouts,
    id: 'sprouts-coconut-creek',
    name: 'Sprouts, Coconut Creek',
    address: '1019 Lyons Rd, Coconut Creek, FL 33063',
    spot: { lat: 26.24283, lon: -80.18651 },
    phone: '754-432-2050',
    website: 'https://www.sprouts.com/store/fl/coconut-creek/lyons-rd/',
    source: 'https://www.sprouts.com/store/fl/coconut-creek/lyons-rd/',
  },
  {
    id: 'florida-based',
    name: 'Florida Based',
    type: 'delivery',
    when: 'Delivers to Boca Raton, Monday to Friday',
    sells: [
      { kind: 'Meat', label: 'Grass-fed beef' },
      { kind: 'Eggs', label: 'Farm eggs' },
      { kind: 'Dairy', label: 'Raw milk, cheddar', raw: true },
    ],
    note: 'From Florida farms. $8.99 per delivery, $60 minimum order.',
    website: 'https://flbased.com/',
    source: 'https://flbased.com/pages/how-it-works',
    checked: CHECKED,
  },
];
