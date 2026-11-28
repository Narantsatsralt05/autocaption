import { Hono } from "hono";
import type { AppEnv } from "./env";
import { requireClient } from "./auth";
import { media } from "./media";
import { projects } from "./projects";

const app = new Hono<AppEnv>().basePath("/api");

app.get("/health", (c) => c.json({ ok: true }));
app.route("/media", media);
app.use("/projects/*", requireClient);
app.use("/projects", requireClient);
app.route("/projects", projects);

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: err.message }, 500);
});

export default app;
