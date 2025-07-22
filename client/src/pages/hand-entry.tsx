import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import CardSelector from "@/components/card-selector";
import PositionSelector from "@/components/position-selector";
import HandHistory from "@/components/hand-history";
import { apiRequest } from "@/lib/queryClient";
import { formatBlindLevel, getNextPosition, isPremiumHand } from "@/lib/poker-utils";
import type { Tournament, Hand, InsertHand } from "@shared/schema";

export default function HandEntry() {
  const [, params] = useRoute("/tournaments/:id/hands");
  const tournamentId = parseInt(params?.id || "0");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedCards, setSelectedCards] = useState<string>("");
  const [position, setPosition] = useState<string>("BTN");
  const [blindLevel, setBlindLevel] = useState<number>(1);
  const [preflopAction, setPreflopAction] = useState<string>("");
  const [flopAction, setFlopAction] = useState<string>("");
  const [turnAction, setTurnAction] = useState<string>("");
  const [riverAction, setRiverAction] = useState<string>("");
  const [result, setResult] = useState<string>("folded");

  const { data: tournament } = useQuery<Tournament>({
    queryKey: ["/api/tournaments", tournamentId],
  });

  const { data: recentHands = [] } = useQuery<Hand[]>({
    queryKey: ["/api/tournaments", tournamentId, "hands", "recent"],
  });

  const { data: stats } = useQuery<{
    vpip: number;
    pfr: number;
    premiumHands: number;
    winRate: number;
  }>({
    queryKey: ["/api/tournaments", tournamentId, "stats"],
  });

  const saveHandMutation = useMutation({
    mutationFn: async (handData: InsertHand) => {
      const response = await apiRequest("POST", `/api/tournaments/${tournamentId}/hands`, handData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Hand saved successfully",
        description: "Hand has been recorded and statistics updated",
      });
      
      // Reset form
      setSelectedCards("");
      setPreflopAction("");
      setFlopAction("");
      setTurnAction("");
      setRiverAction("");
      setResult("folded");
      
      // Auto-advance position
      setPosition(getNextPosition(position));
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments", tournamentId] });
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments", tournamentId, "hands"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments", tournamentId, "stats"] });
    },
    onError: () => {
      toast({
        title: "Error saving hand",
        description: "Failed to save hand. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveHand = () => {
    if (!selectedCards) {
      toast({
        title: "Please select cards",
        description: "You must select cards before saving the hand",
        variant: "destructive",
      });
      return;
    }

    const handData: InsertHand = {
      tournamentId,
      cards: selectedCards,
      position,
      blindLevel,
      isPremium: isPremiumHand(selectedCards),
      preflopAction,
      flopAction: result === "folded" && !flopAction ? null : flopAction,
      turnAction: result === "folded" && !turnAction ? null : turnAction,
      riverAction: result === "folded" && !riverAction ? null : riverAction,
      result,
      played: result !== "folded",
    };

    saveHandMutation.mutate(handData);
  };

  if (!tournament) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center">Loading tournament...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Tournament Context */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{tournament.name}</h2>
                <p className="text-sm text-gray-600">
                  ${tournament.buyIn} Buy-in • {tournament.date} • {tournament.location}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">{tournament.handsPlayed}</div>
                <div className="text-xs text-gray-600">Hands</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">{tournament.currentChips.toLocaleString()}</div>
                <div className="text-xs text-gray-600">Chips</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-poker-green">{formatBlindLevel(tournament.currentBlindLevel)}</div>
                <div className="text-xs text-gray-600">Blind Level</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Hand Entry Panel */}
        <div className="xl:col-span-2">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">New Hand Entry</h3>

              {/* Card Selection */}
              <div className="mb-6">
                <CardSelector 
                  selectedCards={selectedCards}
                  onCardSelect={setSelectedCards}
                />
              </div>

              {/* Position & Blind Level */}
              <div className="grid grid-cols-2 gap-6 mb-6">
                <PositionSelector 
                  selectedPosition={position}
                  onPositionSelect={setPosition}
                />
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Blind Level</label>
                  <div className="flex items-center space-x-2">
                    <select 
                      value={blindLevel}
                      onChange={(e) => setBlindLevel(parseInt(e.target.value))}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-poker-green"
                    >
                      {Array.from({ length: 25 }, (_, i) => i + 1).map(level => (
                        <option key={level} value={level}>Level {level}</option>
                      ))}
                    </select>
                    <Button variant="outline" size="sm">Auto</Button>
                  </div>
                </div>
              </div>

              {/* Action Tracking */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">Actions</label>
                <div className="space-y-4">
                  {/* Preflop */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">Preflop</h4>
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant={preflopAction.includes("raise") ? "default" : "outline"}
                          onClick={() => setPreflopAction("raise")}
                          className="text-xs"
                        >
                          Raise
                        </Button>
                        <Button 
                          size="sm" 
                          variant={preflopAction === "call" ? "default" : "outline"}
                          onClick={() => setPreflopAction("call")}
                          className="text-xs"
                        >
                          Call
                        </Button>
                        <Button 
                          size="sm" 
                          variant={preflopAction === "check" ? "default" : "outline"}
                          onClick={() => setPreflopAction("check")}
                          className="text-xs"
                        >
                          Check
                        </Button>
                        <Button 
                          size="sm" 
                          variant={preflopAction === "fold" ? "destructive" : "outline"}
                          onClick={() => {
                            setPreflopAction("fold");
                            setResult("folded");
                          }}
                          className="text-xs"
                        >
                          Fold
                        </Button>
                      </div>
                    </div>
                    <input 
                      type="text" 
                      value={preflopAction}
                      onChange={(e) => setPreflopAction(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-poker-green" 
                      placeholder="Action description..."
                    />
                  </div>

                  {/* Flop */}
                  {preflopAction && preflopAction !== "fold" && (
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">Flop</h4>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant={flopAction.includes("bet") || flopAction.includes("raise") ? "default" : "outline"}
                            onClick={() => setFlopAction("bet")}
                            className="text-xs"
                          >
                            Bet
                          </Button>
                          <Button 
                            size="sm" 
                            variant={flopAction === "call" ? "default" : "outline"}
                            onClick={() => setFlopAction("call")}
                            className="text-xs"
                          >
                            Call
                          </Button>
                          <Button 
                            size="sm" 
                            variant={flopAction === "check" ? "default" : "outline"}
                            onClick={() => setFlopAction("check")}
                            className="text-xs"
                          >
                            Check
                          </Button>
                          <Button 
                            size="sm" 
                            variant={flopAction === "fold" ? "destructive" : "outline"}
                            onClick={() => {
                              setFlopAction("fold");
                              setResult("lost");
                            }}
                            className="text-xs"
                          >
                            Fold
                          </Button>
                        </div>
                      </div>
                      <input 
                        type="text" 
                        value={flopAction}
                        onChange={(e) => setFlopAction(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-poker-green" 
                        placeholder="Action description..."
                      />
                    </div>
                  )}

                  {/* Turn */}
                  {flopAction && flopAction !== "fold" && (
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">Turn</h4>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant={turnAction.includes("bet") || turnAction.includes("raise") ? "default" : "outline"}
                            onClick={() => setTurnAction("bet")}
                            className="text-xs"
                          >
                            Bet
                          </Button>
                          <Button 
                            size="sm" 
                            variant={turnAction === "call" ? "default" : "outline"}
                            onClick={() => setTurnAction("call")}
                            className="text-xs"
                          >
                            Call
                          </Button>
                          <Button 
                            size="sm" 
                            variant={turnAction === "check" ? "default" : "outline"}
                            onClick={() => setTurnAction("check")}
                            className="text-xs"
                          >
                            Check
                          </Button>
                          <Button 
                            size="sm" 
                            variant={turnAction === "fold" ? "destructive" : "outline"}
                            onClick={() => {
                              setTurnAction("fold");
                              setResult("lost");
                            }}
                            className="text-xs"
                          >
                            Fold
                          </Button>
                        </div>
                      </div>
                      <input 
                        type="text" 
                        value={turnAction}
                        onChange={(e) => setTurnAction(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-poker-green" 
                        placeholder="Action description..."
                      />
                    </div>
                  )}

                  {/* River */}
                  {turnAction && turnAction !== "fold" && (
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">River</h4>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant={riverAction.includes("bet") || riverAction.includes("raise") ? "default" : "outline"}
                            onClick={() => setRiverAction("bet")}
                            className="text-xs"
                          >
                            Bet
                          </Button>
                          <Button 
                            size="sm" 
                            variant={riverAction === "call" ? "default" : "outline"}
                            onClick={() => setRiverAction("call")}
                            className="text-xs"
                          >
                            Call
                          </Button>
                          <Button 
                            size="sm" 
                            variant={riverAction === "check" ? "default" : "outline"}
                            onClick={() => setRiverAction("check")}
                            className="text-xs"
                          >
                            Check
                          </Button>
                          <Button 
                            size="sm" 
                            variant={riverAction === "fold" ? "destructive" : "outline"}
                            onClick={() => {
                              setRiverAction("fold");
                              setResult("lost");
                            }}
                            className="text-xs"
                          >
                            Fold
                          </Button>
                        </div>
                      </div>
                      <input 
                        type="text" 
                        value={riverAction}
                        onChange={(e) => setRiverAction(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-poker-green" 
                        placeholder="Action description..."
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Hand Result */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <label className="block text-sm font-medium text-gray-700">Result:</label>
                  <select 
                    value={result}
                    onChange={(e) => setResult(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-poker-green"
                  >
                    <option value="won">Won</option>
                    <option value="lost">Lost</option>
                    <option value="folded">Folded</option>
                  </select>
                </div>
                <Button 
                  onClick={handleSaveHand}
                  disabled={saveHandMutation.isPending}
                  className="poker-green hover:poker-green-light text-white px-6 py-2"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saveHandMutation.isPending ? "Saving..." : "Save Hand"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Hands & Stats Sidebar */}
        <div className="space-y-6">
          
          {/* Last 10 Hands */}
          <HandHistory 
            tournamentId={tournamentId}
            recentHands={recentHands}
          />

          {/* Quick Stats */}
          {stats && (
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-4">Session Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">VPIP</span>
                    <span className="text-sm font-medium">{stats.vpip}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">PFR</span>
                    <span className="text-sm font-medium">{stats.pfr}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Premium Hands</span>
                    <span className="text-sm font-medium text-poker-gold">{stats.premiumHands}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Win Rate</span>
                    <span className="text-sm font-medium text-green-600">{stats.winRate}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
}
