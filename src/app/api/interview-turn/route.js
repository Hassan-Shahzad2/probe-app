import { interviewFromPass, n8nHeaders, noPass } from "@/lib/serverAuth";

const BASE = process.env.N8N_WEBHOOK_BASE;
const text = (v, max) => (typeof v === "string" ? v.slice(0, max) : undefined);

export async function POST(request) {
  try {
    const interview_id = interviewFromPass(request);
    if (!interview_id) return noPass();

    const body = await request.json();
    const r = await fetch(`${BASE}/interview-turn`, {
      method: "POST",
      headers: n8nHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        interview_id,
        last_question: text(body.last_question, 2000),
        candidate_answer: text(body.candidate_answer, 12000),
      }),
    });
    if (!r.ok) return Response.json({ error: "Turn failed." }, { status: 502 });
    let raw = await r.text();
    if (raw.startsWith("=")) raw = raw.slice(1);
    return new Response(raw, { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (e) {
    return Response.json({ error: "Turn failed." }, { status: 502 });
  }
}
