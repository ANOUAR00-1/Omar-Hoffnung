// neon.ts — minimal config, declares nothing extra so env pull lands what's on the linked branch
// This project already has its own backend; we just need DATABASE_URL wired in.
import { defineConfig } from '@neon/config/v1'

export default defineConfig({
  // No services declared beyond the default (Lakebase Postgres),
  // so neon env pull writes DATABASE_URL and friends into .env.local
})