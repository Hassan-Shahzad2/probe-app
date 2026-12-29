import { adminClient, isId, rejectUnlessRecruiter } from "@/lib/serverAuth";

// Returns a short-lived signed download link for a candidate's stored CV. Recruiters only.
// The link expires in 60 seconds and forces a file download (not inline view).
export async function POST(req) {
  try {
    const rejected = await rejectUnlessRecruiter(req);
    if (rejected) return rejected;

    const { candidate_id: rawId, filename } = await req.json();
    const candidate_id = String(rawId ?? "");
    if (!isId(candidate_id)) {
      return Response.json({ error: "Missing candidate." }, { status: 400 });
    }

    const safe = String(filename || "candidate-cv").replace(/[^a-z0-9._-]+/gi, "_");
    const { data, error } = await adminClient().storage
      .from("resumes")
      .createSignedUrl(`${candidate_id}.pdf`, 60, { download: `${safe}.pdf` });

    if (error || !data || !data.signedUrl) {
      return Response.json({ error: "No CV file found for this candidate." }, { status: 404 });
    }
    return Response.json({ url: data.signedUrl });
  } catch {
    return Response.json({ error: "Could not get the CV." }, { status: 500 });
  }
}
