import { getRedis } from "@/lib/redis";
import { getPhotoFrom } from "@/lib/sales-repo";

/** Serves a rep photo uploaded on /admin/sales. The ?v= version changes on every upload. */
export async function GET(_request: Request, ctx: RouteContext<"/sales-photo/[id]">) {
  const { id } = await ctx.params;
  let photo = null;
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    try {
      const client = await getRedis();
      photo = client ? await getPhotoFrom(client, id) : null;
    } catch {
      photo = null;
    }
  }
  if (!photo) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(new Uint8Array(photo.bytes), {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
