import path from "node:path"

import dotenv from "dotenv"

// Single source of truth for shared secrets/DB config: api/.env
// Next.js only auto-loads .env* from web/, so load the api env explicitly.
dotenv.config({ path: path.resolve(process.cwd(), "../api/.env") })
