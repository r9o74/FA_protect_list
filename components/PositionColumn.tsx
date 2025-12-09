import React from 'react';
import { Player, Position } from '../types';
import { PlayerCard } from './PlayerCard';

interface PositionColumnProps {
  title: string;
  position: Position;
  players: Player[];
  protectedIds: Set<string>;
  onToggle: (id: string) => void;
}

export const PositionColumn: React.FC<PositionColumnProps> = ({ 
  title, 
  players, 
  protectedIds, 
  onToggle 
}) => {
  // Sort players by number
  const sortedPlayers = [...players].sort((a, b) => a.number - b.number);
  const protectedCount = sortedPlayers.filter(p => protectedIds.has(p.id)).length;

  return (
    <div className="flex flex-col gap-1 mb-2">
      <div className="flex items-center justify-between px-2 py-1 bg-slate-100 rounded text-slate-700 border-l-4 border-slate-400">
        <h2 className="text-xs font-bold">{title}</h2>
        <span className="text-[10px] font-medium bg-white border border-slate-200 px-1.5 rounded-full text-slate-500">
          {protectedCount}/{sortedPlayers.length}
        </span>
      </div>
      
      {/* 
         Mobile: grid-cols-4 (Requested n rows x 4 cols)
      */}
      <div className="grid grid-cols-4 gap-1">
        {sortedPlayers.length > 0 ? (
          sortedPlayers.map(player => (
            <PlayerCard 
              key={player.id} 
              player={player} 
              isProtected={protectedIds.has(player.id)}
              onToggle={onToggle}
            />
          ))
        ) : (
          <div className="col-span-full p-2 text-center text-slate-400 text-xs italic bg-slate-50 rounded border border-slate-100 border-dashed">
            なし
          </div>
        )}
      </div>
    </div>
  );
};