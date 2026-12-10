// Beta access request storage.
// TODO: swap localStorage for a real backend (Supabase / Firebase / a tiny Express API)
// once you want submissions to land somewhere you can read them.

export type AccessRequest = {
  name: string;
  email: string;
  phone?: string;
  city: string;
  zodiac: string;
  rising?: string;
  mbti?: string;
  vibe: string;
  dealCategories: string[];
  budget: string;
  spiritCompany: string;
  hotTake: string;
  submittedAt: string;
};

const KEY = "hagglr.accessRequests";

export function listAccessRequests(): AccessRequest[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export async function submitAccessRequest(
  req: Omit<AccessRequest, "submittedAt">,
): Promise<{ position: number }> {
  // Fake latency so it feels like the "AI" is thinking.
  await new Promise((r) => setTimeout(r, 1600));
  const all = listAccessRequests();
  all.push({ ...req, submittedAt: new Date().toISOString() });
  localStorage.setItem(KEY, JSON.stringify(all));
  console.info("[shady-bid] access request", req);
  // Make the waitlist position feel exclusive but attainable.
  return { position: 37 + all.length * 3 };
}
