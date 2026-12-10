// All partners are fictional. Any resemblance to real companies is purely vibes-based.
export type Partner = {
  slug: string;
  name: string;
  emoji: string;
  category: string;
  tagline: string;
  blurb: string;
  sampleDeal: string;
  discount: string;
  vibeMatch: string[];
};

export const partners: Partner[] = [
  {
    slug: "hotel-delight",
    name: "Hotel Delight",
    emoji: "🏨",
    category: "Last-minute hotels",
    tagline: "Tonight's empty rooms, tonight's insane prices.",
    blurb:
      "Hotel Delight lists boutique rooms that would otherwise sit empty. Instead of letting a perfectly good king suite go to waste, they push it through Shady Bid's agentic matching engine to someone whose vibe fits the property.",
    sampleDeal: "Rooftop suite w/ hot tub, downtown — 1 night",
    discount: "-87%",
    vibeMatch: ["Spontaneous", "Fire signs", "Main character energy"],
  },
  {
    slug: "oyoyo-rooms",
    name: "OYOYO Rooms",
    emoji: "🛏️",
    category: "Budget stays",
    tagline: "Clean sheets. Questionable art. Unbeatable prices.",
    blurb:
      "OYOYO Rooms operates 40,000+ rooms across places you've definitely heard of and some you definitely haven't. They use Shady Bid to fill weeknight inventory with travelers whose risk tolerance matches the neighborhood.",
    sampleDeal: "3 nights, 'city-adjacent' location, free breakfast (allegedly)",
    discount: "-74%",
    vibeMatch: ["Chaotic neutral", "Sagittarius", "Will sleep anywhere"],
  },
  {
    slug: "turnip",
    name: "Turnip",
    emoji: "🚗",
    category: "Peer-to-peer car rental",
    tagline: "Rent the car your neighbor never uses.",
    blurb:
      "Turnip lets people rent out their idle cars. Hosts with dead-week calendars drop surplus days into Shady Bid auctions, and our model matches the car's personality to yours. A Miata does not go to a Capricorn. We have rules.",
    sampleDeal: "Convertible, full weekend, unlimited miles",
    discount: "-81%",
    vibeMatch: ["Road-trip brained", "Gemini", "Has an aux cord opinion"],
  },
  {
    slug: "flybynight-air",
    name: "FlyByNight Air",
    emoji: "✈️",
    category: "Unsold airline seats",
    tagline: "Red-eyes for people with zero plans and full hearts.",
    blurb:
      "FlyByNight Air releases unsold seats 6–48 hours before departure. Shady Bid's agent bids on your behalf so you wake up in Lisbon with no memory of booking it.",
    sampleDeal: "Round trip, mystery European city, departs in 31 hours",
    discount: "-92%",
    vibeMatch: ["Impulsive", "Aries", "Owns a neck pillow"],
  },
  {
    slug: "couchella",
    name: "Couchella",
    emoji: "🛋️",
    category: "Luxury home stays",
    tagline: "Mansions between bookings. Yours for a weekend.",
    blurb:
      "Couchella manages high-end vacation homes. When a villa has a gap between celebrity bookings, it goes straight to Shady Bid's highest-vibe users first.",
    sampleDeal: "6-bed villa w/ infinity pool, Tue–Thu",
    discount: "-79%",
    vibeMatch: ["Leo", "Group-chat organizer", "Wears linen unironically"],
  },
  {
    slug: "sushi-sensei",
    name: "Sushi Sensei",
    emoji: "🍣",
    category: "Restaurant surplus",
    tagline: "Omakase at closing time. The fish is still fresh, we promise.",
    blurb:
      "Sushi Sensei drops end-of-night omakase seats and surplus platters to Shady Bid. Our model ensures only people with sufficiently refined palates (and a confirmed water sign) get first dibs.",
    sampleDeal: "18-course omakase for 2, 9:45pm seating",
    discount: "-68%",
    vibeMatch: ["Pisces", "Foodie", "Says 'umami' in conversation"],
  },
];

export const getPartner = (slug: string | undefined) =>
  partners.find((p) => p.slug === slug);
