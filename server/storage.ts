import { tournaments, hands, type Tournament, type InsertTournament, type Hand, type InsertHand } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Tournament methods
  getTournament(id: number): Promise<Tournament | undefined>;
  getAllTournaments(): Promise<Tournament[]>;
  createTournament(tournament: InsertTournament): Promise<Tournament>;
  updateTournament(id: number, updates: Partial<Tournament>): Promise<Tournament | undefined>;
  
  // Hand methods
  getHand(id: number): Promise<Hand | undefined>;
  getHandsByTournament(tournamentId: number): Promise<Hand[]>;
  getRecentHands(tournamentId: number, limit: number): Promise<Hand[]>;
  createHand(hand: InsertHand): Promise<Hand>;
  updateHand(id: number, updates: Partial<Hand>): Promise<Hand | undefined>;
  
  // Statistics methods
  getTournamentStats(tournamentId: number): Promise<{
    vpip: number;
    pfr: number;
    premiumHands: number;
    winRate: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getTournament(id: number): Promise<Tournament | undefined> {
    const [tournament] = await db.select().from(tournaments).where(eq(tournaments.id, id));
    return tournament || undefined;
  }

  async getAllTournaments(): Promise<Tournament[]> {
    return await db.select().from(tournaments).orderBy(desc(tournaments.createdAt));
  }

  async createTournament(insertTournament: InsertTournament): Promise<Tournament> {
    const [tournament] = await db.insert(tournaments).values(insertTournament).returning();
    return tournament;
  }

  async updateTournament(id: number, updates: Partial<Tournament>): Promise<Tournament | undefined> {
    const [tournament] = await db
      .update(tournaments)
      .set(updates)
      .where(eq(tournaments.id, id))
      .returning();
    return tournament || undefined;
  }

  async getHand(id: number): Promise<Hand | undefined> {
    const [hand] = await db.select().from(hands).where(eq(hands.id, id));
    return hand || undefined;
  }

  async getHandsByTournament(tournamentId: number): Promise<Hand[]> {
    return await db
      .select()
      .from(hands)
      .where(eq(hands.tournamentId, tournamentId))
      .orderBy(desc(hands.handNumber));
  }

  async getRecentHands(tournamentId: number, limit: number): Promise<Hand[]> {
    return await db
      .select()
      .from(hands)
      .where(eq(hands.tournamentId, tournamentId))
      .orderBy(desc(hands.handNumber))
      .limit(limit);
  }

  async createHand(insertHand: InsertHand): Promise<Hand> {
    // Get current tournament to determine hand number
    const tournament = await this.getTournament(insertHand.tournamentId);
    if (!tournament) throw new Error("Tournament not found");
    
    const handNumber = tournament.handsPlayed + 1;
    
    // Create the hand with the calculated hand number
    const [hand] = await db
      .insert(hands)
      .values({ ...insertHand, handNumber })
      .returning();
    
    // Update tournament hands played count
    await this.updateTournament(insertHand.tournamentId, {
      handsPlayed: handNumber
    });
    
    return hand;
  }

  async updateHand(id: number, updates: Partial<Hand>): Promise<Hand | undefined> {
    const [hand] = await db
      .update(hands)
      .set(updates)
      .where(eq(hands.id, id))
      .returning();
    return hand || undefined;
  }

  async getTournamentStats(tournamentId: number): Promise<{
    vpip: number;
    pfr: number;
    premiumHands: number;
    winRate: number;
  }> {
    const tournamentHands = await this.getHandsByTournament(tournamentId);
    
    if (tournamentHands.length === 0) {
      return { vpip: 0, pfr: 0, premiumHands: 0, winRate: 0 };
    }
    
    // VPIP: hands where voluntary chips were put in (not folded preflop without action)
    const vpipHands = tournamentHands.filter(h => {
      // If folded preflop, only count if there was a voluntary action like call or raise
      if (h.result === 'folded' && h.preflopAction) {
        return h.preflopAction.includes('call') || h.preflopAction.includes('raise') || h.preflopAction.includes('bet');
      }
      // All non-folded hands count as VPIP (they saw flop/turn/river)
      return h.result !== 'folded';
    });
    
    const preflopRaises = tournamentHands.filter(h => h.preflopAction?.includes('raise') || h.preflopAction?.includes('bet'));
    const premiumHands = tournamentHands.filter(h => h.isPremium).length;
    const playedHands = tournamentHands.filter(h => h.result !== 'folded');
    const wonHands = tournamentHands.filter(h => h.result === 'won').length;
    
    return {
      vpip: Math.round((vpipHands.length / tournamentHands.length) * 100),
      pfr: Math.round((preflopRaises.length / tournamentHands.length) * 100),
      premiumHands,
      winRate: playedHands.length > 0 ? Math.round((wonHands / playedHands.length) * 100) : 0,
    };
  }
}

export const storage = new DatabaseStorage();
