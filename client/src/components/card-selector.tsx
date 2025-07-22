import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { isPremiumHand } from "@/lib/poker-utils";

interface CardSelectorProps {
  selectedCards: string;
  onCardSelect: (cards: string) => void;
}

export default function CardSelector({ selectedCards, onCardSelect }: CardSelectorProps) {
  const ranks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
  
  // Parse current selection to individual components
  const parseCards = (cards: string) => {
    if (!cards) return { card1: '', card2: '', suited: true };
    
    if (cards.length === 1) {
      // Single card selected (temporary state)
      return { card1: cards[0], card2: '', suited: true };
    } else if (cards.length === 2 && cards[0] === cards[1]) {
      // Pair (e.g., "AA", "KK")
      return { card1: cards[0], card2: cards[0], suited: true };
    } else if (cards.length === 3) {
      // Non-pair with suit indicator (e.g., "AKs", "72o")
      const suited = cards[2] === 's';
      return { card1: cards[0], card2: cards[1], suited };
    }
    
    return { card1: '', card2: '', suited: true };
  };

  const { card1, card2, suited } = parseCards(selectedCards);

  const buildCardString = (c1: string, c2: string, isSuited: boolean) => {
    if (!c1 && !c2) return '';
    if (c1 && !c2) return ''; // Need both cards for a valid hand
    if (!c1 && c2) return ''; // Need both cards for a valid hand
    if (c1 === c2) return c1 + c1; // Pairs don't need suit indicator
    return c1 + c2 + (isSuited ? 's' : 'o');
  };

  const handleCard1Select = (rank: string) => {
    // If clicking the same card, deselect it
    if (card1 === rank) {
      onCardSelect('');
      return;
    }
    
    // If we have a second card, build the combination
    if (card2) {
      const newCards = buildCardString(rank, card2, suited);
      onCardSelect(newCards);
    } else {
      // Just store the first card selection temporarily
      // We'll build the full string when second card is selected
      onCardSelect(rank);
    }
  };

  const handleCard2Select = (rank: string) => {
    // If clicking the same card, deselect it
    if (card2 === rank && card1 !== rank) {
      if (card1) {
        onCardSelect(card1); // Keep only first card
      } else {
        onCardSelect('');
      }
      return;
    }
    
    // If we have a first card, build the combination
    if (card1) {
      const newCards = buildCardString(card1, rank, suited);
      onCardSelect(newCards);
    } else {
      // Store as first card if no first card selected
      onCardSelect(rank);
    }
  };

  const handleSuitToggle = () => {
    if (card1 && card2 && card1 !== card2) {
      const newCards = buildCardString(card1, card2, !suited);
      onCardSelect(newCards);
    }
  };

  const clearSelection = () => {
    onCardSelect('');
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">Select Cards</label>
      
      <div className="space-y-4">
        {/* Card 1 Selection */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">First Card</label>
          <div className="flex flex-wrap gap-1">
            {ranks.map((rank) => (
              <Button
                key={rank}
                variant={card1 === rank ? "default" : "outline"}
                size="sm"
                className={`h-8 w-8 text-sm font-bold card-button ${
                  card1 === rank ? 'poker-green text-white ring-2 ring-poker-green' : ''
                }`}
                onClick={() => handleCard1Select(rank)}
              >
                {rank}
              </Button>
            ))}
          </div>
        </div>

        {/* Card 2 Selection */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">Second Card</label>
          <div className="flex flex-wrap gap-1">
            {ranks.map((rank) => (
              <Button
                key={rank}
                variant={card2 === rank ? "default" : "outline"}
                size="sm"
                className={`h-8 w-8 text-sm font-bold card-button ${
                  card2 === rank ? 'poker-green text-white ring-2 ring-poker-green' : ''
                }`}
                onClick={() => handleCard2Select(rank)}
              >
                {rank}
              </Button>
            ))}
          </div>
        </div>

        {/* Suited/Offsuit Toggle */}
        {card1 && card2 && card1 !== card2 && (
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Suit</label>
            <div className="flex space-x-2">
              <Button
                variant={suited ? "default" : "outline"}
                size="sm"
                className={`px-4 py-2 text-sm font-medium ${
                  suited ? 'poker-green text-white' : ''
                }`}
                onClick={() => handleSuitToggle()}
              >
                Suited (s)
              </Button>
              <Button
                variant={!suited ? "default" : "outline"}
                size="sm"
                className={`px-4 py-2 text-sm font-medium ${
                  !suited ? 'poker-green text-white' : ''
                }`}
                onClick={() => handleSuitToggle()}
              >
                Offsuit (o)
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Current Selection Display */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Selected: </span>
          {selectedCards ? (
            <Badge className={`px-3 py-1 font-bold text-lg ${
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
              onClick={clearSelection}
              className="text-xs text-poker-green hover:underline"
            >
              Clear
            </Button>
          )}
        </div>
        
        {selectedCards && isPremiumHand(selectedCards) && (
          <Badge variant="outline" className="text-poker-gold border-poker-gold font-medium">
            Premium Hand
          </Badge>
        )}
      </div>
    </div>
  );
}
