import { pgTable, text, serial, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const tournaments = pgTable("tournaments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  buyIn: integer("buy_in").notNull(),
  location: text("location").notNull(),
  date: text("date").notNull(),
  startingChips: integer("starting_chips").notNull().default(10000),
  currentChips: integer("current_chips").notNull().default(10000),
  currentBlindLevel: integer("current_blind_level").notNull().default(1),
  status: text("status").notNull().default("active"), // active, completed, busted
  result: integer("result").default(0), // net profit/loss
  handsPlayed: integer("hands_played").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const hands = pgTable("hands", {
  id: serial("id").primaryKey(),
  tournamentId: integer("tournament_id").notNull(),
  handNumber: integer("hand_number").notNull(),
  cards: text("cards").notNull(), // e.g., "AA", "AKs", "72o"
  position: text("position").notNull(), // SB, BB, UTG, UTG+1, MP, LJ, HJ, CO, BTN
  blindLevel: integer("blind_level").notNull(),
  isPremium: boolean("is_premium").notNull().default(false),
  preflopAction: text("preflop_action"),
  flopAction: text("flop_action"),
  turnAction: text("turn_action"),
  riverAction: text("river_action"),
  result: text("result").notNull(), // won, lost, folded
  played: boolean("played").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTournamentSchema = createInsertSchema(tournaments).omit({
  id: true,
  createdAt: true,
  handsPlayed: true,
});

export const insertHandSchema = createInsertSchema(hands).omit({
  id: true,
  createdAt: true,
  handNumber: true,
});

export type Tournament = typeof tournaments.$inferSelect;
export type InsertTournament = z.infer<typeof insertTournamentSchema>;
export type Hand = typeof hands.$inferSelect;
export type InsertHand = z.infer<typeof insertHandSchema>;
