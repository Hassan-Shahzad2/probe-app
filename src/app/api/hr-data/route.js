import { n8nHeaders, rejectUnlessRecruiter } from "@/lib/serverAuth";

const BASE = process.env.N8N_WEBHOOK_BASE;

// Candidate names, emails, CV text, answers and scores: recruiters only.
export async function GET(req) {
  try {
    const rejected = await rejectUnlessRecruiter(req);
    if (rejected) return rejected;
    const r = await fetch(`${BASE}/hr-data`, { headers: n8nHeaders(), cache: "no-store" });
    if (!r.ok) return Response.json({ error: "Could not reach the interview service." }, { status: 502 });
    let raw = await r.text();
    if (raw.startsWith("=")) raw = raw.slice(1);
    return new Response(raw, {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
    });
  } catch (e) {
    return Response.json({ error: "Could not reach the interview service." }, { status: 502 });
  }
}
