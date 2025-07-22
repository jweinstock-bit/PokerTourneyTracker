import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isPremiumHand } from "@/lib/poker-utils";
import type { Hand } from "@shared/schema";

interface HandHistoryProps {
  tournamentId: number;
  recentHands: Hand[];
}

interface HandHistoryResponse {
  hands: Hand[];
  totalHands: number;
  currentPage: number;
  totalPages: number;
}

export default function HandHistory({ tournamentId, recentHands }: HandHistoryProps) {
  const [showFullHistory, setShowFullHistory] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const { data: historyData } = useQuery<HandHistoryResponse>({
    queryKey: ["/api/tournaments", tournamentId, "hands", { page: currentPage, limit: 20 }],
    enabled: showFullHistory,
  });

  const getResultColor = (result: string) => {
    switch (result) {
      case "won":
        return "text-green-600";
      case "lost":
        return "text-red-600";
      case "folded":
        return "text-gray-600";
      default:
        return "text-gray-600";
    }
  };

  const getResultVariant = (result: string) => {
    switch (result) {
      case "won":
        return "default";
      case "lost":
        return "destructive";
      case "folded":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const getActionAbbreviations = (actions: string | null) => {
    if (!actions) return "";
    return actions.split(", ").map(action => {
      switch (action.toLowerCase()) {
        case "check": return "X";
        case "raise": return "R";
        case "call": return "C";
        case "fold": return "F";
        case "bet": return "B";
        default: return action.charAt(0).toUpperCase();
      }
    }).join("");
  };

  if (showFullHistory && historyData) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Hand History</h3>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowFullHistory(false)}
              className="text-xs text-poker-green hover:underline"
            >
              Back to Recent
            </Button>
          </div>
          
          <div className="space-y-2 mb-4">
            {historyData.hands.map((hand) => (
              <div key={hand.id} className="flex items-center justify-between py-2 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  <Badge 
                    variant="outline"
                    className={`w-8 h-6 text-xs font-bold flex items-center justify-center ${
                      isPremiumHand(hand.cards) ? 'poker-gold text-white border-none' : ''
                    }`}
                  >
                    {hand.cards}
                  </Badge>
                  <span className="text-xs text-gray-600 font-mono">{hand.position}</span>
                  <span className="text-xs text-gray-500 font-mono">
                    {getActionAbbreviations(hand.preflopAction)}
                    {hand.flopAction && `/${getActionAbbreviations(hand.flopAction)}`}
                    {hand.turnAction && `/${getActionAbbreviations(hand.turnAction)}`}
                    {hand.riverAction && `/${getActionAbbreviations(hand.riverAction)}`}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={getResultVariant(hand.result)}
                    className="text-xs font-medium"
                  >
                    {hand.result.charAt(0).toUpperCase() + hand.result.slice(1)}
                  </Badge>
                  <span className="text-xs text-gray-500">#{hand.handNumber}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {historyData.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              
              <span className="text-sm text-gray-600">
                Page {currentPage} of {historyData.totalPages}
              </span>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(historyData.totalPages, currentPage + 1))}
                disabled={currentPage === historyData.totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Last 10 Hands</h3>
          {recentHands.length > 0 && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowFullHistory(true)}
              className="text-xs text-poker-green hover:underline"
            >
              View All
            </Button>
          )}
        </div>
        
        {recentHands.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="text-sm">No hands played yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentHands.slice(0, 10).map((hand) => (
              <div key={hand.id} className="flex items-center justify-between py-2 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  <Badge 
                    variant="outline"
                    className={`w-8 h-6 text-xs font-bold flex items-center justify-center ${
                      isPremiumHand(hand.cards) ? 'poker-gold text-white border-none' : ''
                    }`}
                  >
                    {hand.cards}
                  </Badge>
                  <span className="text-xs text-gray-600 font-mono">{hand.position}</span>
                  <span className="text-xs text-gray-500 font-mono">
                    {getActionAbbreviations(hand.preflopAction)}
                    {hand.flopAction && `/${getActionAbbreviations(hand.flopAction)}`}
                    {hand.turnAction && `/${getActionAbbreviations(hand.turnAction)}`}
                    {hand.riverAction && `/${getActionAbbreviations(hand.riverAction)}`}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={getResultVariant(hand.result)}
                    className="text-xs font-medium"
                  >
                    {hand.result.charAt(0).toUpperCase() + hand.result.slice(1)}
                  </Badge>
                  <span className="text-xs text-gray-500">#{hand.handNumber}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {recentHands.length > 0 && !showFullHistory && (
          <Button 
            variant="outline" 
            className="w-full mt-4 text-sm text-poker-green border-poker-green hover:bg-green-50"
            onClick={() => setShowFullHistory(true)}
          >
            View Hand History
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
