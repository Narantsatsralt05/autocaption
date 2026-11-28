import { Hono } from "hono";
import type { AppEnv } from "./env";
import { parseRange } from "./range";
import { verifyMediaSignature } from "./token";

/** Public, signature-protected media streaming with HTTP Range support. */
export const media = new Hono<AppEnv>();

media.get("/:id", async (c) => {
  const id = c.req.param("id");
  const ok = await verifyMediaSignature(c.env.MEDIA_SIGNING_SECRET, id, c.req.query("exp"), c.req.query("sig"));
  if (!ok) return c.text("Forbidden", 403);

  const row = await c.env.DB.prepare("SELECT video_key FROM projects WHERE id = ?")
    .bind(id)
    .first<{ video_key: string | null }>();
  if (!row?.video_key) return c.text("Not found", 404);

  const head = await c.env.MEDIA.head(row.video_key);
  if (!head) return c.text("Not found", 404);

  const headers = new Headers();
  head.writeHttpMetadata(headers);
  headers.set("etag", head.httpEtag);
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "private, max-age=3600");

  const range = parseRange(c.req.header("range"), head.size);
  if (range === "invalid") {
    headers.set("content-range", `bytes */${head.size}`);
    return new Response(null, { status: 416, headers });
  }

  const object = await c.env.MEDIA.get(row.video_key, range ? { range } : {});
  if (!object) return c.text("Not found", 404);

  if (range) {
    headers.set("content-range", `bytes ${range.offset}-${range.offset + range.length - 1}/${head.size}`);
    headers.set("content-length", String(range.length));
    return new Response(object.body, { status: 206, headers });
  }
  headers.set("content-length", String(head.size));
  return new Response(object.body, { status: 200, headers });
});
