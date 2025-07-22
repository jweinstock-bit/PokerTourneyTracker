import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, DollarSign, PlayIcon } from "lucide-react";
import type { Tournament } from "@shared/schema";

interface TournamentCardProps {
  tournament: Tournament;
  onClick: () => void;
}

export default function TournamentCard({ tournament, onClick }: TournamentCardProps) {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "completed":
        return "secondary";
      case "active":
        return "default";
      case "busted":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-800 bg-green-100";
      case "active":
        return "text-yellow-800 bg-yellow-100";
      case "busted":
        return "text-red-800 bg-red-100";
      default:
        return "text-gray-800 bg-gray-100";
    }
  };

  const getResultColor = (result: number) => {
    if (result > 0) return "text-green-600";
    if (result < 0) return "text-red-600";
    return "text-gray-600";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Card 
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-4 mb-2">
              <h3 className="font-semibold text-gray-900">{tournament.name}</h3>
              <Badge className={`text-xs font-medium ${getStatusColor(tournament.status)}`}>
                {tournament.status === "completed" ? "Completed" : 
                 tournament.status === "active" ? "In Progress" : "Busted"}
              </Badge>
              {tournament.result !== null && tournament.result !== 0 && (
                <Badge variant={tournament.result > 0 ? "default" : "destructive"} className="poker-gold text-white">
                  {tournament.result > 0 ? "+" : ""}${tournament.result}
                </Badge>
              )}
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <span className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                {formatDate(tournament.date)}
              </span>
              <span className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {tournament.location}
              </span>
              <span className="flex items-center">
                <DollarSign className="w-4 h-4 mr-1" />
                ${tournament.buyIn} Buy-in
              </span>
              <span className="flex items-center">
                <PlayIcon className="w-4 h-4 mr-1" />
                {tournament.handsPlayed} Hands
              </span>
            </div>
          </div>
          <div className="text-right">
            {tournament.status === "active" ? (
              <>
                <div className="text-lg font-bold text-blue-600">Active</div>
                <div className="text-sm text-gray-500">{tournament.currentChips.toLocaleString()} chips</div>
              </>
            ) : (
              <>
                <div className={`text-lg font-bold ${getResultColor(tournament.result || 0)}`}>
                  {tournament.result && tournament.result !== 0 ? 
                    `${tournament.result > 0 ? "+" : ""}$${tournament.result}` : 
                    "$0"}
                </div>
                <div className="text-sm text-gray-500">
                  {tournament.status === "completed" ? "Finished" : "Eliminated"}
                </div>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
