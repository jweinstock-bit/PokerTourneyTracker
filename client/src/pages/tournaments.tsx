import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Filter, Download, Calendar, MapPin, DollarSign, PlayIcon } from "lucide-react";
import TournamentForm from "@/components/tournament-form";
import TournamentCard from "@/components/tournament-card";
import type { Tournament } from "@shared/schema";

export default function Tournaments() {
  const [, setLocation] = useLocation();
  const [showForm, setShowForm] = useState(false);

  const { data: tournaments = [], isLoading } = useQuery<Tournament[]>({
    queryKey: ["/api/tournaments"],
  });

  const handleTournamentCreated = (tournament: Tournament) => {
    setShowForm(false);
    setLocation(`/tournaments/${tournament.id}/hands`);
  };

  const handleTournamentSelect = (tournament: Tournament) => {
    setLocation(`/tournaments/${tournament.id}/hands`);
  };

  // Calculate summary statistics
  const totalTournaments = tournaments.length;
  const netProfit = tournaments.reduce((sum, t) => sum + (t.result || 0), 0);
  const completedTournaments = tournaments.filter(t => t.status === 'completed');
  const avgBuyIn = totalTournaments > 0 ? tournaments.reduce((sum, t) => sum + t.buyIn, 0) / totalTournaments : 0;

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse space-y-8">
          <div className="bg-white rounded-xl h-64"></div>
          <div className="bg-white rounded-xl h-96"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Create Tournament Section */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Create New Tournament</h2>
              <p className="text-gray-600 mt-1">Start tracking hands for a new poker tournament</p>
            </div>
            <Button 
              onClick={() => setShowForm(!showForm)}
              className="poker-green hover:poker-green-light text-white px-6 py-3"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Tournament
            </Button>
          </div>

          {showForm && (
            <div className="border-t pt-6">
              <TournamentForm onSuccess={handleTournamentCreated} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tournament History */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Tournament History</h2>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {tournaments.length === 0 ? (
            <div className="text-center py-12">
              <PlayIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No tournaments yet</h3>
              <p className="text-gray-600">Create your first tournament to start tracking hands</p>
            </div>
          ) : (
            <div className="space-y-4 mb-8">
              {tournaments.map((tournament) => (
                <TournamentCard
                  key={tournament.id}
                  tournament={tournament}
                  onClick={() => handleTournamentSelect(tournament)}
                />
              ))}
            </div>
          )}

          {/* Statistics Summary */}
          {tournaments.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{totalTournaments}</div>
                <div className="text-sm text-gray-600">Total Tournaments</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <div className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {netProfit >= 0 ? '+' : ''}${netProfit}
                </div>
                <div className="text-sm text-gray-600">Net Profit</div>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {completedTournaments.length > 0 
                    ? Math.round((completedTournaments.filter(t => (t.result || 0) > 0).length / completedTournaments.length) * 100)
                    : 0}%
                </div>
                <div className="text-sm text-gray-600">ITM Rate</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">${Math.round(avgBuyIn)}</div>
                <div className="text-sm text-gray-600">Avg Buy-in</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
