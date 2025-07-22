import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTournamentSchema, insertHandSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Tournament routes
  app.get("/api/tournaments", async (req, res) => {
    try {
      const tournaments = await storage.getAllTournaments();
      res.json(tournaments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tournaments" });
    }
  });

  app.get("/api/tournaments/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const tournament = await storage.getTournament(id);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      res.json(tournament);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tournament" });
    }
  });

  app.post("/api/tournaments", async (req, res) => {
    try {
      const validatedData = insertTournamentSchema.parse(req.body);
      const tournament = await storage.createTournament(validatedData);
      res.status(201).json(tournament);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid tournament data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create tournament" });
    }
  });

  app.patch("/api/tournaments/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const tournament = await storage.updateTournament(id, req.body);
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      res.json(tournament);
    } catch (error) {
      res.status(500).json({ message: "Failed to update tournament" });
    }
  });

  // Hand routes
  app.get("/api/tournaments/:tournamentId/hands", async (req, res) => {
    try {
      const tournamentId = parseInt(req.params.tournamentId);
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      
      const allHands = await storage.getHandsByTournament(tournamentId);
      const startIndex = (page - 1) * limit;
      const hands = allHands.slice(startIndex, startIndex + limit);
      
      res.json({
        hands,
        totalHands: allHands.length,
        currentPage: page,
        totalPages: Math.ceil(allHands.length / limit),
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch hands" });
    }
  });

  app.get("/api/tournaments/:tournamentId/hands/recent", async (req, res) => {
    try {
      const tournamentId = parseInt(req.params.tournamentId);
      const limit = parseInt(req.query.limit as string) || 10;
      const hands = await storage.getRecentHands(tournamentId, limit);
      res.json(hands);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recent hands" });
    }
  });

  app.post("/api/tournaments/:tournamentId/hands", async (req, res) => {
    try {
      const tournamentId = parseInt(req.params.tournamentId);
      const handData = { ...req.body, tournamentId };
      const validatedData = insertHandSchema.parse(handData);
      const hand = await storage.createHand(validatedData);
      res.status(201).json(hand);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid hand data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create hand" });
    }
  });

  app.get("/api/tournaments/:tournamentId/stats", async (req, res) => {
    try {
      const tournamentId = parseInt(req.params.tournamentId);
      const stats = await storage.getTournamentStats(tournamentId);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tournament stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
