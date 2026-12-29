import { adminClient, interviewFromPass, noPass } from "@/lib/serverAuth";

// Signs an upload for the caller's own interview. The interview comes from the
// signed pass, not from the request body, so nobody can write to another one.
export async function POST(req) {
  try {
    const interviewId = interviewFromPass(req);
    if (!interviewId) return noPass();

    const { kind } = await req.json();
    if (kind !== "camera" && kind !== "screen") {
      return Response.json({ error: "Missing kind." }, { status: 400 });
    }

    const { data, error } = await adminClient().storage
      .from("recordings")
      .createSignedUploadUrl(`${interviewId}/${kind}.webm`, { upsert: true });

    if (error) return Response.json({ error: "Could not sign upload." }, { status: 500 });
    return Response.json({ path: data.path, token: data.token });
  } catch (e) {
    return Response.json({ error: "Could not sign upload." }, { status: 500 });
  }
}
