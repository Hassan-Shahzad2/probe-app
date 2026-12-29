import { adminClient, isId, rejectUnlessRecruiter } from "@/lib/serverAuth";

// Returns signed links to an interview's recordings, valid for one hour. Recruiters only.
// This lets the "recordings" bucket be private.
export async function POST(req) {
  try {
    const rejected = await rejectUnlessRecruiter(req);
    if (rejected) return rejected;

    const interview_id = String((await req.json()).interview_id ?? "");
    if (!isId(interview_id)) return Response.json({ error: "Missing interview." }, { status: 400 });

    const link = async (kind) => {
      const { data } = await adminClient().storage
        .from("recordings")
        .createSignedUrl(`${interview_id}/${kind}.webm`, 3600);
      return data?.signedUrl || null;
    };
    const [camera, screen] = await Promise.all([link("camera"), link("screen")]);
    return Response.json({ camera, screen });
  } catch {
    return Response.json({ error: "Could not load the recordings." }, { status: 500 });
  }
}
