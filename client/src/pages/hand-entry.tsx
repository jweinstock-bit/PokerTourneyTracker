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
import { POSITIONS, formatBlindLevel, getNextPosition, isPremiumHand } from "@/lib/poker-utils";
import type { Tournament, Hand, InsertHand } from "@shared/schema";

export default function HandEntry() {
  const [, params] = useRoute("/tournaments/:id/hands");
  const tournamentId = parseInt(params?.id || "0");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedCards, setSelectedCards] = useState<string>("");
  const [position, setPosition] = useState<string>("BTN");
  const [blindLevel, setBlindLevel] = useState<number>(1);
  const [preflopActions, setPreflopActions] = useState<string[]>([]);
  const [flopActions, setFlopActions] = useState<string[]>([]);
  const [turnActions, setTurnActions] = useState<string[]>([]);
  const [riverActions, setRiverActions] = useState<string[]>([]);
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
      setPreflopActions([]);
      setFlopActions([]);
      setTurnActions([]);
      setRiverActions([]);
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
    if (!selectedCards || preflopActions.length === 0) {
      toast({
        title: "Missing information",
        description: "Please select cards and at least one preflop action",
        variant: "destructive",
      });
      return;
    }

    const handData: InsertHand = {
      tournamentId,
      cards: selectedCards,
      position,
      blindLevel,
      preflopAction: preflopActions.join(", "),
      flopAction: flopActions.length > 0 ? flopActions.join(", ") : null,
      turnAction: turnActions.length > 0 ? turnActions.join(", ") : null,
      riverAction: riverActions.length > 0 ? riverActions.join(", ") : null,
      result,
      isPremium: isPremiumHand(selectedCards),
    };

    saveHandMutation.mutate(handData);
  };

  const addAction = (street: 'preflop' | 'flop' | 'turn' | 'river', action: string) => {
    switch (street) {
      case 'preflop':
        setPreflopActions([...preflopActions, action]);
        if (action === 'fold') setResult('folded');
        break;
      case 'flop':
        setFlopActions([...flopActions, action]);
        if (action === 'fold') setResult('folded');
        break;
      case 'turn':
        setTurnActions([...turnActions, action]);
        if (action === 'fold') setResult('folded');
        break;
      case 'river':
        setRiverActions([...riverActions, action]);
        if (action === 'fold') setResult('folded');
        break;
    }
  };

  const removeAction = (street: 'preflop' | 'flop' | 'turn' | 'river', index: number) => {
    switch (street) {
      case 'preflop':
        const newPreflopActions = [...preflopActions];
        newPreflopActions.splice(index, 1);
        setPreflopActions(newPreflopActions);
        break;
      case 'flop':
        const newFlopActions = [...flopActions];
        newFlopActions.splice(index, 1);
        setFlopActions(newFlopActions);
        break;
      case 'turn':
        const newTurnActions = [...turnActions];
        newTurnActions.splice(index, 1);
        setTurnActions(newTurnActions);
        break;
      case 'river':
        const newRiverActions = [...riverActions];
        newRiverActions.splice(index, 1);
        setRiverActions(newRiverActions);
        break;
    }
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

              {/* Card Selection */}
              <div className="mb-6">
                <CardSelector 
                  selectedCards={selectedCards}
                  onCardSelect={setSelectedCards}
                />
              </div>

              {/* Header with Position & Blind Level in upper right */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">New Hand Entry</h3>
                <div className="flex items-center space-x-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Position</label>
                    <select 
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      className="px-3 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-poker-green"
                    >
                      {POSITIONS.map((pos) => (
                        <option key={pos} value={pos}>{pos}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Blind Level</label>
                    <select 
                      value={blindLevel}
                      onChange={(e) => setBlindLevel(parseInt(e.target.value))}
                      className="px-3 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-poker-green"
                    >
                      {Array.from({ length: 25 }, (_, i) => i + 1).map(level => (
                        <option key={level} value={level}>Level {level}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Action Tracking */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">Actions</label>
                <div className="space-y-4">
                  
                  {/* Preflop Actions */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">Preflop</h4>
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => addAction('preflop', 'raise')}
                          className="text-xs"
                        >
                          Raise
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => addAction('preflop', 'call')}
                          className="text-xs"
                        >
                          Call
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => addAction('preflop', 'check')}
                          className="text-xs"
                        >
                          Check
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => addAction('preflop', 'fold')}
                          className="text-xs"
                        >
                          Fold
                        </Button>
                      </div>
                    </div>
                    
                    {/* Display selected preflop actions */}
                    {preflopActions.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {preflopActions.map((action, index) => (
                          <div key={index} className="flex items-center space-x-1 bg-white px-2 py-1 rounded border">
                            <span className="text-sm">{action}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeAction('preflop', index)}
                              className="h-4 w-4 p-0 text-gray-400 hover:text-gray-600"
                            >
                              ×
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Flop Actions */}
                  {preflopActions.length > 0 && !preflopActions.includes("fold") && (
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">Flop</h4>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => addAction('flop', 'bet')}
                            className="text-xs"
                          >
                            Bet
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => addAction('flop', 'call')}
                            className="text-xs"
                          >
                            Call
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => addAction('flop', 'check')}
                            className="text-xs"
                          >
                            Check
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => addAction('flop', 'fold')}
                            className="text-xs"
                          >
                            Fold
                          </Button>
                        </div>
                      </div>
                      
                      {/* Display selected flop actions */}
                      {flopActions.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {flopActions.map((action, index) => (
                            <div key={index} className="flex items-center space-x-1 bg-white px-2 py-1 rounded border">
                              <span className="text-sm">{action}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeAction('flop', index)}
                                className="h-4 w-4 p-0 text-gray-400 hover:text-gray-600"
                              >
                                ×
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Turn Actions */}
                  {flopActions.length > 0 && !flopActions.includes("fold") && (
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">Turn</h4>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => addAction('turn', 'bet')}
                            className="text-xs"
                          >
                            Bet
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => addAction('turn', 'call')}
                            className="text-xs"
                          >
                            Call
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => addAction('turn', 'check')}
                            className="text-xs"
                          >
                            Check
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => addAction('turn', 'fold')}
                            className="text-xs"
                          >
                            Fold
                          </Button>
                        </div>
                      </div>
                      
                      {/* Display selected turn actions */}
                      {turnActions.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {turnActions.map((action, index) => (
                            <div key={index} className="flex items-center space-x-1 bg-white px-2 py-1 rounded border">
                              <span className="text-sm">{action}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeAction('turn', index)}
                                className="h-4 w-4 p-0 text-gray-400 hover:text-gray-600"
                              >
                                ×
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* River Actions */}
                  {turnActions.length > 0 && !turnActions.includes("fold") && (
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">River</h4>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => addAction('river', 'bet')}
                            className="text-xs"
                          >
                            Bet
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => addAction('river', 'call')}
                            className="text-xs"
                          >
                            Call
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => addAction('river', 'check')}
                            className="text-xs"
                          >
                            Check
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => addAction('river', 'fold')}
                            className="text-xs"
                          >
                            Fold
                          </Button>
                        </div>
                      </div>
                      
                      {/* Display selected river actions */}
                      {riverActions.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {riverActions.map((action, index) => (
                            <div key={index} className="flex items-center space-x-1 bg-white px-2 py-1 rounded border">
                              <span className="text-sm">{action}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeAction('river', index)}
                                className="h-4 w-4 p-0 text-gray-400 hover:text-gray-600"
                              >
                                ×
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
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
