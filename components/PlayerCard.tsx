import React from 'react';
import { Player, Position } from '../types';
import { Shield } from 'lucide-react';

interface PlayerCardProps {
  player: Player;
  isProtected: boolean;
  onToggle: (id: string) => void;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({ player, isProtected, onToggle }) => {
  // Determine border color based on handedness (independent of protected status)
  // handedness format: "Throw/Bat" (e.g., "右/右", "右/左", "右/左右")
  const parts = (player.handedness || '右/右').split('/');
  const throwSide = parts[0];
  const batSide = parts[1];

  let borderColorClass = '';

  if (player.position === Position.PITCHER) {
    // Pitcher: Color by Throwing Arm (Left side of string)
    // "右" -> Red, "左" -> Blue
    borderColorClass = throwSide.includes('右') ? 'border-red-500' : 'border-blue-500';
  } else {
    // Fielder: Color by Batting Side (Right side of string)
    // "左右" -> Green (Switch), "左" -> Blue, "右" -> Red
    if (batSide && batSide.includes('左右')) {
      borderColorClass = 'border-green-600';
    } else if (batSide && batSide.includes('左')) {
      borderColorClass = 'border-blue-500';
    } else {
      borderColorClass = 'border-red-500';
    }
  }

  // Background and Text Color based on Protected Status
  // Background changes to indicate protection, but border color remains based on handedness
  const bgClass = isProtected ? 'bg-green-100' : 'bg-white hover:bg-slate-50';
  const textNumClass = isProtected ? 'text-green-800 font-bold' : 'text-slate-500';
  const textNameClass = isProtected ? 'text-green-900' : 'text-slate-800';

  return (
    <div 
      onClick={() => onToggle(player.id)}
      className={`
        relative flex items-center justify-start pl-1 pr-3.5 rounded border cursor-pointer select-none transition-all duration-100 min-h-[24px] overflow-hidden
        ${borderColorClass}
        ${bgClass}
      `}
    >
      {/* Number */}
      <span className={`text-[10px] font-mono mr-1.5 flex-shrink-0 ${textNumClass}`}>
        {player.number}
      </span>
      
      {/* Name */}
      <span className={`text-[10px] font-bold truncate leading-none pt-[1px] ${textNameClass}`}>
        {player.name}
      </span>

      {/* Tiny Selection Indicator */}
      {isProtected && (
        <div className="absolute right-0.5 top-1/2 -translate-y-1/2 text-green-700">
          <Shield className="w-3 h-3 fill-current" />
        </div>
      )}
    </div>
  );
};