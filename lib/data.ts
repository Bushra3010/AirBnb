// Seed data. Stands in for the database until /replica-backend runs.
// Every title, description and review here is written for this project.

export type PlaceType = "Flat" | "Home" | "Villa" | "Room";

export type Review = { author: string; rating: number; body: string; month: string };

export type Listing = {
  id: string;
  title: string;
  type: PlaceType;
  city: string;
  area: string;
  lat: number;
  lng: number;
  pricePerNight: number; // rupees
  cleaningFee: number;
  rating: number;
  reviewCount: number;
  topRated: boolean;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  amenities: string[];
  photos: string[];
  host: { name: string; since: number };
  description: string;
  reviews: Review[];
};

const CITIES = [
  { city: "Mumbai", lat: 19.076, lng: 72.877, base: 9500, areas: ["Bandra West", "Colaba", "Andheri", "Juhu", "Powai", "Worli", "Khar", "Versova"] },
  { city: "Goa", lat: 15.55, lng: 73.76, base: 6500, areas: ["Assagao", "Calangute", "Candolim", "Anjuna", "Siolim", "Morjim", "Panjim", "Vagator"] },
  { city: "Jaipur", lat: 26.912, lng: 75.787, base: 5200, areas: ["Civil Lines", "C-Scheme", "Bani Park", "Malviya Nagar", "Amer", "Vaishali Nagar", "Sodala", "Adarsh Nagar"] },
  { city: "Varanasi", lat: 25.317, lng: 82.973, base: 4200, areas: ["Assi Ghat", "Bhelupura", "Lanka", "Sigra", "Godowlia", "Nagwa", "Shivala", "Cantonment"] },
  { city: "Udaipur", lat: 24.585, lng: 73.712, base: 6000, areas: ["Lal Ghat", "Fateh Sagar", "Hathi Pol", "Ambamata", "Chandpole", "Sajjangarh", "Badi", "Bedla"] },
  { city: "Manali", lat: 32.243, lng: 77.189, base: 4800, areas: ["Old Manali", "Vashisht", "Aleo", "Simsa", "Naggar", "Burwa", "Prini", "Jagatsukh"] },
];

const TYPES: PlaceType[] = ["Flat", "Home", "Villa", "Room"];

const TITLES: Record<PlaceType, string[]> = {
  Flat: ["Bright two-room flat near the market", "Quiet flat with a balcony garden", "Top-floor flat with city views", "Compact studio for a work week"],
  Home: ["Family home with a shaded courtyard", "Old house, new kitchen, big veranda", "Lane-side home with a terrace", "Two-storey home near the old town"],
  Villa: ["Pool villa hidden behind palms", "Hillside villa with a long deck", "Whitewashed villa with a plunge pool", "Garden villa for a big group"],
  Room: ["Private room in a heritage house", "Rooftop room with a morning view", "Simple room, great host, great chai", "Corner room with its own entrance"],
};

const AMENITIES = ["Wifi", "Kitchen", "Air conditioning", "Free parking", "Washing machine", "Workspace", "Pool", "Balcony", "Breakfast", "Pets welcome", "Hot water", "Power backup"];

const HOSTS = ["Anika", "Rohan", "Meher", "Kabir", "Tara", "Dev", "Ira", "Sameer"];

const REVIEW_POOL = [
  "Exactly as pictured, and the check-in took two minutes. We would stay again.",
  "Spotless and calm. The host sent a list of places to eat that turned out to be the best part of the trip.",
  "Good location, a short walk to everything we wanted. Water pressure could be better.",
  "We came for two nights and wished we had booked four. The mornings here are lovely.",
  "Comfortable beds, fast wifi, and a kitchen that actually had what we needed to cook.",
  "A little hard to find the first time, but the host met us at the corner. Great stay.",
];

const REVIEWERS = ["Priya", "Arjun", "Nisha", "Vikram", "Sara", "Imran", "Leela", "Jay"];
const MONTHS = ["October 2026", "September 2026", "August 2026", "July 2026", "June 2026"];

// Small deterministic generator so the seed data is the same on every render.
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function build(): Listing[] {
  const out: Listing[] = [];
  CITIES.forEach((c, ci) => {
    c.areas.forEach((area, i) => {
      const s = ci * 100 + i;
      const type = TYPES[Math.floor(rand(s + 1) * 4)];
      const mult = type === "Villa" ? 2.4 : type === "Home" ? 1.5 : type === "Room" ? 0.45 : 1;
      const price = Math.round((c.base * mult * (0.75 + rand(s + 2) * 0.6)) / 50) * 50;
      const bedrooms = type === "Room" ? 1 : type === "Villa" ? 3 + Math.floor(rand(s + 3) * 3) : 1 + Math.floor(rand(s + 3) * 3);
      const id = `${c.city.toLowerCase()}-${i + 1}`;
      const amenities = AMENITIES.filter((a, ai) => ai < 3 || rand(s + 10 + ai) > 0.5 || (a === "Pool" && type === "Villa"));
      const rating = Math.round((4.6 + rand(s + 4) * 0.4) * 100) / 100;
      out.push({
        id,
        title: TITLES[type][Math.floor(rand(s + 5) * 4)],
        type,
        city: c.city,
        area,
        lat: c.lat + (rand(s + 6) - 0.5) * 0.12,
        lng: c.lng + (rand(s + 7) - 0.5) * 0.12,
        pricePerNight: price,
        cleaningFee: Math.round((price * 0.08) / 50) * 50,
        rating,
        reviewCount: 12 + Math.floor(rand(s + 8) * 180),
        topRated: rating >= 4.85,
        maxGuests: type === "Room" ? 2 : bedrooms * 2,
        bedrooms,
        beds: bedrooms + (rand(s + 9) > 0.6 ? 1 : 0),
        baths: Math.max(1, bedrooms - 1),
        amenities,
        photos: [0, 1, 2, 3, 4].map((n) => `https://picsum.photos/seed/sarai-${id}-${n}/960/720`),
        host: { name: HOSTS[Math.floor(rand(s + 20) * HOSTS.length)], since: 2016 + Math.floor(rand(s + 21) * 9) },
        description: `A ${type.toLowerCase()} in ${area}, ${c.city}, set up for guests who want to live like they belong here. Fresh linen, a stocked kitchen shelf and a host who answers quickly. The neighbourhood is walkable, with food and transport close by.`,
        reviews: [0, 1, 2, 3].map((n) => ({
          author: REVIEWERS[Math.floor(rand(s + 30 + n) * REVIEWERS.length)],
          rating: rand(s + 40 + n) > 0.25 ? 5 : 4,
          body: REVIEW_POOL[Math.floor(rand(s + 50 + n) * REVIEW_POOL.length)],
          month: MONTHS[n],
        })),
      });
    });
  });
  return out;
}

export const LISTINGS: Listing[] = build();
export const CITY_NAMES = CITIES.map((c) => c.city);
export const PLACE_TYPES = TYPES;

export function getListing(id: string) {
  return LISTINGS.find((l) => l.id === id);
}

export type SearchQuery = { where?: string; guests?: number; type?: string; max?: number };

export function searchListings(q: SearchQuery) {
  const where = q.where?.trim().toLowerCase();
  return LISTINGS.filter(
    (l) =>
      (!where || l.city.toLowerCase().includes(where) || l.area.toLowerCase().includes(where)) &&
      (!q.guests || l.maxGuests >= q.guests) &&
      (!q.type || l.type === q.type) &&
      (!q.max || l.pricePerNight <= q.max),
  );
}
