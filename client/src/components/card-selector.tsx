import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { isPremiumHand } from "@/lib/poker-utils";

interface CardSelectorProps {
  selectedCards: string;
  onCardSelect: (cards: string) => void;
}

export default function CardSelector({ selectedCards, onCardSelect }: CardSelectorProps) {
  const ranks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
  
  const getCardCombination = (rank1: string, rank2: string, suited: boolean) => {
    if (rank1 === rank2) return rank1 + rank1;
    return rank1 + rank2 + (suited ? 's' : 'o');
  };

  const renderCardButton = (rank1: string, rank2: string) => {
    const isPair = rank1 === rank2;
    const suitedCards = isPair ? rank1 + rank1 : getCardCombination(rank1, rank2, true);
    const offsuitCards = isPair ? rank1 + rank1 : getCardCombination(rank1, rank2, false);
    
    // For pairs, just show one button
    if (isPair) {
      const isSelected = selectedCards === suitedCards;
      const premium = isPremiumHand(suitedCards);
      
      return (
        <Button
          key={suitedCards}
          variant={isSelected ? "default" : "outline"}
          size="sm"
          className={`h-8 w-8 text-xs font-bold card-button ${
            premium ? 'poker-gold text-white premium-hand' : ''
          } ${isSelected ? 'ring-2 ring-poker-green' : ''}`}
          onClick={() => onCardSelect(isSelected ? "" : suitedCards)}
        >
          {suitedCards}
        </Button>
      );
    }

    // For non-pairs, show suited version
    const isSelectedSuited = selectedCards === suitedCards;
    const premium = isPremiumHand(suitedCards);
    
    return (
      <Button
        key={suitedCards}
        variant={isSelectedSuited ? "default" : "outline"}
        size="sm"
        className={`h-8 w-8 text-xs font-bold card-button ${
          premium ? 'poker-gold text-white premium-hand' : ''
        } ${isSelectedSuited ? 'ring-2 ring-poker-green' : ''}`}
        onClick={() => onCardSelect(isSelectedSuited ? "" : suitedCards)}
      >
        {suitedCards}
      </Button>
    );
  };

  const renderOffsuitButton = (rank1: string, rank2: string) => {
    if (rank1 === rank2) return null; // No offsuit for pairs
    
    const offsuitCards = getCardCombination(rank1, rank2, false);
    const isSelectedOffsuit = selectedCards === offsuitCards;
    const premium = isPremiumHand(offsuitCards);
    
    return (
      <Button
        key={offsuitCards}
        variant={isSelectedOffsuit ? "default" : "outline"}
        size="sm"
        className={`h-8 w-8 text-xs font-bold card-button ${
          premium ? 'poker-gold text-white premium-hand' : ''
        } ${isSelectedOffsuit ? 'ring-2 ring-poker-green' : ''}`}
        onClick={() => onCardSelect(isSelectedOffsuit ? "" : offsuitCards)}
      >
        {offsuitCards}
      </Button>
    );
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">Select Cards</label>
      
      {/* Card Grid */}
      <div className="grid grid-cols-13 gap-1 mb-4">
        {/* Header row */}
        <div></div>
        {ranks.map(rank => (
          <div key={rank} className="text-xs text-center font-medium text-gray-500 py-2">
            {rank}
          </div>
        ))}
        
        {/* Card combinations */}
        {ranks.map((rank1, i) => (
          <div key={rank1} className="contents">
            {/* Row header */}
            <div className="text-xs text-center font-medium text-gray-500 py-2">
              {rank1}
            </div>
            
            {/* Card buttons */}
            {ranks.map((rank2, j) => {
              if (i === j) {
                // Diagonal - pairs
                return renderCardButton(rank1, rank2);
              } else if (i < j) {
                // Upper triangle - suited
                return renderCardButton(rank1, rank2);
              } else {
                // Lower triangle - offsuit
                return renderOffsuitButton(rank2, rank1);
              }
            })}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Selected: </span>
          {selectedCards ? (
            <Badge className={`px-3 py-1 font-bold ${
              isPremiumHand(selectedCards) ? 'poker-gold text-white' : 'poker-green text-white'
            }`}>
              {selectedCards}
            </Badge>
          ) : (
            <span className="text-gray-400">None</span>
          )}
          {selectedCards && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCardSelect("")}
              className="text-xs text-poker-green hover:underline"
            >
              Clear
            </Button>
          )}
        </div>
        
        {selectedCards && isPremiumHand(selectedCards) && (
          <Badge variant="outline" className="text-poker-gold border-poker-gold">
            Premium Hand
          </Badge>
        )}
      </div>
    </div>
  );
}
