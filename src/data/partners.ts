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
    sampleDeal: "Corner suite, downtown, 2 nights",
    discount: "-36%",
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
    sampleDeal: "3 weeknights, design hotel, breakfast included",
    discount: "-37%",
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
    sampleDeal: "Tesla Model Y, 3-day weekend",
    discount: "-35%",
    vibeMatch: ["Road-trip brained", "Gemini", "Has an aux cord opinion"],
  },
  {
    slug: "flybynight-air",
    name: "FlyByNight Air",
    emoji: "✈️",
    category: "Unsold airline seats",
    tagline: "Red-eyes for people with zero plans and full hearts.",
    blurb:
      "FlyByNight Air releases unsold seats 6–48 hours before departure. Shady Bid's agent bids on your behalf so you land in Lisbon for about a third less than the person in 14C.",
    sampleDeal: "JFK ⇄ Lisbon round trip, unsold March seats",
    discount: "-33%",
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
    sampleDeal: "4-bed house w/ pool, 3 nights midweek",
    discount: "-38%",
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
    sampleDeal: "14-course omakase for 2, 9:45pm seating",
    discount: "-30%",
    vibeMatch: ["Pisces", "Foodie", "Says 'umami' in conversation"],
  },
];

export const getPartner = (slug: string | undefined) =>
  partners.find((p) => p.slug === slug);
