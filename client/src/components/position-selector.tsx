import { Button } from "@/components/ui/button";
import { POSITIONS } from "@/lib/poker-utils";

interface PositionSelectorProps {
  selectedPosition: string;
  onPositionSelect: (position: string) => void;
}

export default function PositionSelector({ selectedPosition, onPositionSelect }: PositionSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Position</label>
      <div className="grid grid-cols-3 gap-1">
        {POSITIONS.map((position) => (
          <Button
            key={position}
            variant={selectedPosition === position ? "default" : "outline"}
            size="sm"
            className={`text-sm font-medium ${
              selectedPosition === position 
                ? 'poker-green text-white' 
                : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
            }`}
            onClick={() => onPositionSelect(position)}
          >
            {position}
          </Button>
        ))}
      </div>
    </div>
  );
}
