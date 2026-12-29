// Server-only access checks for the API routes. Never import this from a page.
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const ID = /^[A-Za-z0-9_-]{1,64}$/; // no dots or slashes, so an id can never escape its storage folder
const PASS_HOURS = 6;

export const isId = (v) => typeof v === "string" && ID.test(v);

let client;
export function adminClient() {
  if (!client) client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  return client;
}

/* ---------- recruiters: a real Supabase login with the HR or admin role ---------- */

// Returns null when the caller is allowed in, otherwise the Response to send back.
export async function rejectUnlessRecruiter(req) {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return Response.json({ error: "Not signed in." }, { status: 401 });
  const { data, error } = await adminClient().auth.getUser(token);
  if (error || !data?.user) return Response.json({ error: "Not signed in." }, { status: 401 });
  const role = data.user.app_metadata?.role; // set on the server, users can't change it
  if (role !== "hr" && role !== "admin") return Response.json({ error: "Not allowed." }, { status: 403 });
  return null;
}

/* ---------- candidates: a signed pass for one interview, issued after the CAPTCHA ---------- */

function sign(interviewId, expires) {
  const secret = process.env.INTERVIEW_PASS_SECRET || process.env.SUPABASE_SERVICE_KEY;
  if (!secret) throw new Error("No secret configured for interview passes.");
  return createHmac("sha256", secret).update(`probe-interview:${interviewId}:${expires}`).digest("hex");
}

export function createPass(interviewId) {
  const expires = Date.now() + PASS_HOURS * 3600 * 1000;
  return `${interviewId}.${expires}.${sign(interviewId, expires)}`;
}

// Returns the interview id the pass was issued for, or null if it is missing, forged or expired.
export function interviewFromPass(req) {
  const [id, expires, sig, extra] = (req.headers.get("x-interview-pass") || "").split(".");
  if (extra !== undefined || !isId(id) || !/^\d{13}$/.test(expires || "") || !/^[0-9a-f]{64}$/.test(sig || "")) return null;
  if (Number(expires) < Date.now()) return null;
  return timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(sign(id, expires), "hex")) ? id : null;
}

export const noPass = () => Response.json({ error: "This interview session is not valid. Please start again." }, { status: 401 });

/* ---------- n8n: prove to the webhooks that the call comes from Probe ---------- */

export function n8nHeaders(extra = {}) {
  const key = process.env.N8N_WEBHOOK_KEY;
  return { "ngrok-skip-browser-warning": "true", ...(key ? { "X-Probe-Key": key } : {}), ...extra };
}
