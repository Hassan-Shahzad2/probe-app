import { interviewFromPass, n8nHeaders, noPass } from "@/lib/serverAuth";

const BASE = process.env.N8N_WEBHOOK_BASE;

export async function POST(request) {
  try {
    const interview_id = interviewFromPass(request);
    if (!interview_id) return noPass();
    const r = await fetch(`${BASE}/finalize-interview`, {
      method: "POST",
      headers: n8nHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ interview_id }),
    });
    return Response.json({ success: r.ok }, { status: r.ok ? 200 : 502 });
  } catch (e) {
    return Response.json({ success: false }, { status: 502 });
  }
}
