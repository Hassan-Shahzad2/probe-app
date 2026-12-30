import { adminClient } from "@/lib/serverAuth";

// Tells a site whether its live demo can run right now. Returns only true or false.
//   /api/status               Probe: needs the n8n engine and the database
//   /api/status?for=resume    Resume Screening portal
//   /api/status?for=feedback  Feedback Autoreply
// The two portals are static pages. A browser can't get a clear answer from n8n, so they ask here.
export const dynamic = "force-dynamic";

const TIMEOUT = 4000;
const KEEP = 30 * 1000;
const n8nCloud = "https://hassan115.app.n8n.cloud/webhook";

const get = (url) =>
  fetch(url, { headers: { "ngrok-skip-browser-warning": "true" }, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT) });

async function engineUp() {
  const { origin } = new URL(process.env.N8N_WEBHOOK_BASE);
  const r = await get(`${origin}/healthz`);
  return r.ok && (await r.json()).status === "ok";
}

async function databaseUp() {
  const { error } = await adminClient().from("jobs").select("id").limit(1).abortSignal(AbortSignal.timeout(TIMEOUT));
  return !error;
}

// These webhooks only accept POST, so a GET never runs the workflow. An active one
// answers that it isn't registered for GET; an inactive one says it isn't registered at all.
async function workflowOn(path) {
  const r = await get(`${n8nCloud}/${path}`);
  return /not registered for GET/i.test(await r.text());
}

const CHECKS = {
  probe: () => Promise.all([engineUp(), databaseUp()]),
  resume: () => Promise.all([workflowOn("HR")]),
  feedback: () => Promise.all([workflowOn("feedback")]),
};
const last = {};

export async function GET(req) {
  const name = new URL(req.url).searchParams.get("for") || "probe";
  if (!Object.hasOwn(CHECKS, name)) return Response.json({ error: "Unknown site." }, { status: 400 });
  if (!last[name] || Date.now() - last[name].at > KEEP) {
    const live = await CHECKS[name]().then((r) => r.every(Boolean)).catch(() => false);
    last[name] = { at: Date.now(), live };
  }
  return Response.json(
    { live: last[name].live },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=30", "Access-Control-Allow-Origin": "*" } }
  );
}
