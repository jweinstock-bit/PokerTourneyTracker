import { tournaments, hands, type Tournament, type InsertTournament, type Hand, type InsertHand } from "@shared/schema";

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

export class MemStorage implements IStorage {
  private tournaments: Map<number, Tournament>;
  private hands: Map<number, Hand>;
  private currentTournamentId: number;
  private currentHandId: number;

  constructor() {
    this.tournaments = new Map();
    this.hands = new Map();
    this.currentTournamentId = 1;
    this.currentHandId = 1;
  }

  async getTournament(id: number): Promise<Tournament | undefined> {
    return this.tournaments.get(id);
  }

  async getAllTournaments(): Promise<Tournament[]> {
    return Array.from(this.tournaments.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createTournament(insertTournament: InsertTournament): Promise<Tournament> {
    const id = this.currentTournamentId++;
    const tournament: Tournament = {
      ...insertTournament,
      id,
      handsPlayed: 0,
      createdAt: new Date(),
    };
    this.tournaments.set(id, tournament);
    return tournament;
  }

  async updateTournament(id: number, updates: Partial<Tournament>): Promise<Tournament | undefined> {
    const tournament = this.tournaments.get(id);
    if (!tournament) return undefined;
    
    const updated = { ...tournament, ...updates };
    this.tournaments.set(id, updated);
    return updated;
  }

  async getHand(id: number): Promise<Hand | undefined> {
    return this.hands.get(id);
  }

  async getHandsByTournament(tournamentId: number): Promise<Hand[]> {
    return Array.from(this.hands.values())
      .filter(hand => hand.tournamentId === tournamentId)
      .sort((a, b) => b.handNumber - a.handNumber);
  }

  async getRecentHands(tournamentId: number, limit: number): Promise<Hand[]> {
    const hands = await this.getHandsByTournament(tournamentId);
    return hands.slice(0, limit);
  }

  async createHand(insertHand: InsertHand): Promise<Hand> {
    const id = this.currentHandId++;
    
    // Get current tournament to determine hand number
    const tournament = await this.getTournament(insertHand.tournamentId);
    if (!tournament) throw new Error("Tournament not found");
    
    const handNumber = tournament.handsPlayed + 1;
    
    const hand: Hand = {
      ...insertHand,
      id,
      handNumber,
      createdAt: new Date(),
    };
    
    this.hands.set(id, hand);
    
    // Update tournament hands played count
    await this.updateTournament(insertHand.tournamentId, {
      handsPlayed: handNumber
    });
    
    return hand;
  }

  async updateHand(id: number, updates: Partial<Hand>): Promise<Hand | undefined> {
    const hand = this.hands.get(id);
    if (!hand) return undefined;
    
    const updated = { ...hand, ...updates };
    this.hands.set(id, updated);
    return updated;
  }

  async getTournamentStats(tournamentId: number): Promise<{
    vpip: number;
    pfr: number;
    premiumHands: number;
    winRate: number;
  }> {
    const hands = await this.getHandsByTournament(tournamentId);
    
    if (hands.length === 0) {
      return { vpip: 0, pfr: 0, premiumHands: 0, winRate: 0 };
    }
    
    const playedHands = hands.filter(h => h.played);
    const preflopRaises = hands.filter(h => h.preflopAction?.includes('raise') || h.preflopAction?.includes('bet'));
    const premiumHands = hands.filter(h => h.isPremium).length;
    const wonHands = hands.filter(h => h.result === 'won').length;
    
    return {
      vpip: Math.round((playedHands.length / hands.length) * 100),
      pfr: Math.round((preflopRaises.length / hands.length) * 100),
      premiumHands,
      winRate: playedHands.length > 0 ? Math.round((wonHands / playedHands.length) * 100) : 0,
    };
  }
}

export const storage = new MemStorage();
