import { POSITIONS } from "@/lib/poker-utils";

interface PositionSelectorProps {
  selectedPosition: string;
  onPositionSelect: (position: string) => void;
}

export default function PositionSelector({ selectedPosition, onPositionSelect }: PositionSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Position</label>
      <select 
        value={selectedPosition}
        onChange={(e) => onPositionSelect(e.target.value)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-poker-green focus:border-poker-green"
      >
        {POSITIONS.map((position) => (
          <option key={position} value={position}>
            {position}
          </option>
        ))}
      </select>
    </div>
  );
}
