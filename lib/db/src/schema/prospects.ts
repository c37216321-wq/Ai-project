import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const prospectsTable = pgTable("prospects", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull(),
  companyName: text("company_name").notNull(),
  industry: text("industry").notNull(),
  location: text("location").notNull(),
  companySize: text("company_size").notNull(),
  revenue: text("revenue"),
  fundingStage: text("funding_stage"),
  website: text("website"),
  description: text("description"),
  icpScore: integer("icp_score").notNull().default(0),
  icpMatchReasons: text("icp_match_reasons"),
  decisionMakers: text("decision_makers"),
  recommendation: text("recommendation"),
  status: text("status").notNull().default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertProspectSchema = createInsertSchema(prospectsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProspect = z.infer<typeof insertProspectSchema>;
export type Prospect = typeof prospectsTable.$inferSelect;
