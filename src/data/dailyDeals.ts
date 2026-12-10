// Deal-of-the-day pool for the scratch-off. One is picked per calendar day (same for everyone that day).
export type DailyDeal = {
  partnerSlug: string;
  emoji: string;
  partner: string;
  title: string;
  was: number;
  now: number;
  perk: string;
};

export const DAILY_DEALS: DailyDeal[] = [
  { partnerSlug: "hotel-delight", emoji: "🏨", partner: "Hotel Delight", title: "Penthouse suite w/ rooftop hot tub, 2 nights", was: 1840, now: 19, perk: "Late checkout + a robe you're allowed to keep" },
  { partnerSlug: "flybynight-air", emoji: "✈️", partner: "FlyByNight Air", title: "Round trip to a mystery European city", was: 1120, now: 7, perk: "Window seat guaranteed (we checked your profile)" },
  { partnerSlug: "turnip", emoji: "🚗", partner: "Turnip", title: "Porsche 911 convertible, full weekend", was: 960, now: 24, perk: "Unlimited miles, aux cord included" },
  { partnerSlug: "couchella", emoji: "🛋️", partner: "Couchella", title: "6-bed villa with infinity pool, Fri–Sun", was: 4200, now: 49, perk: "Bring your whole group chat" },
  { partnerSlug: "sushi-sensei", emoji: "🍣", partner: "Sushi Sensei", title: "18-course omakase for two", was: 640, now: 11, perk: "Chef will pretend to know you" },
  { partnerSlug: "oyoyo-rooms", emoji: "🛏️", partner: "OYOYO Rooms", title: "A full week, 'city-adjacent' location", was: 700, now: 3, perk: "Free breakfast (allegedly)" },
];

export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function dealOfTheDay(d = new Date()): DailyDeal {
  const dayIndex = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86_400_000);
  return DAILY_DEALS[dayIndex % DAILY_DEALS.length];
}
