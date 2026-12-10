// Vercel serverless function: POST /api/chat
// Reads GEMINI_KEY (and optional GEMINI_MODEL) from the Vercel project's environment variables.
import { handleChat } from "../server/shady.js";

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }
  const { status, data } = await handleChat(body, process.env);
  return Response.json(data, { status });
}
