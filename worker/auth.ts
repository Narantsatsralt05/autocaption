import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "./env";

const DEVICE_ID = /^[a-zA-Z0-9-]{8,64}$/;

/** Requires an anonymous device id, and the app passcode when APP_PASSCODE is configured. */
export const requireClient: MiddlewareHandler<AppEnv> = async (c, next) => {
  const passcode = c.env.APP_PASSCODE;
  if (passcode && c.req.header("x-passcode") !== passcode) {
    return c.json({ error: "passcode_required" }, 401);
  }
  const owner = c.req.header("x-device-id") ?? "";
  if (!DEVICE_ID.test(owner)) return c.json({ error: "missing_device_id" }, 400);
  c.set("owner", owner);
  await next();
};
