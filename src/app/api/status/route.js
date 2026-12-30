import { adminClient } from "@/lib/serverAuth";

// Tells the site whether live interviews can run right now. They need both the
// n8n engine and the database. Returns only true or false, never an address.
export const dynamic = "force-dynamic";

const TIMEOUT = 4000;
const KEEP = 30 * 1000;
let last = { at: 0, live: false };

async function engineUp() {
  const { origin } = new URL(process.env.N8N_WEBHOOK_BASE);
  const r = await fetch(`${origin}/healthz`, {
    headers: { "ngrok-skip-browser-warning": "true" },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT),
  });
  return r.ok && (await r.json()).status === "ok";
}

async function databaseUp() {
  const { error } = await adminClient().from("jobs").select("id").limit(1).abortSignal(AbortSignal.timeout(TIMEOUT));
  return !error;
}

export async function GET() {
  if (Date.now() - last.at > KEEP) {
    const checks = await Promise.all([engineUp().catch(() => false), databaseUp().catch(() => false)]);
    last = { at: Date.now(), live: checks.every(Boolean) };
  }
  return Response.json({ live: last.live }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=30" } });
}
