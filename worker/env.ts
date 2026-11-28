export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  SPEECHMATICS_API_KEY: string;
  MEDIA_SIGNING_SECRET: string;
  APP_PASSCODE?: string;
}

export interface AppVariables {
  /** Anonymous device id that owns the projects (sent as `x-device-id`). */
  owner: string;
}

export interface AppEnv {
  Bindings: Env;
  Variables: AppVariables;
}
