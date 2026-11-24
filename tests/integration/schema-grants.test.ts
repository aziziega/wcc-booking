import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Database Schema Migration File", () => {
  it("contains all 6 tables and mandatory post-Oct 2026 grants", () => {
    const migrationPath = path.resolve(process.cwd(), "supabase/migrations/20261120000000_initial_schema.sql");
    expect(fs.existsSync(migrationPath)).toBe(true);

    const sql = fs.readFileSync(migrationPath, "utf-8");
    const requiredTables = [
      "profiles",
      "business_info",
      "packages",
      "clients",
      "bookings",
      "payments",
    ];

    requiredTables.forEach((table) => {
      expect(sql).toMatch(new RegExp(`create table (if not exists )?public\.${table}`));
      expect(sql).toContain(`grant select on public.${table} to anon;`);
      expect(sql).toContain(`grant select, insert, update, delete on public.${table} to authenticated;`);
      expect(sql).toContain(`grant select, insert, update, delete on public.${table} to service_role;`);
    });

    expect(sql).toContain("max_events_per_day");
    expect(sql).toContain("holding_expires_at");
    expect(sql).toContain("is_active");
  });
});
