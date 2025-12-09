import React, { useState, useCallback, useMemo } from 'react';
import { 
  Copy, 
  ShieldCheck, 
  Wand2, 
  RefreshCw,
  AlertTriangle,
  Trash2
} from 'lucide-react';
import { teams, TeamId } from './data/mockData';
import { Player, Team, Position } from './types';
import { generateProtectionList } from './services/geminiService';
import { PositionColumn } from './components/PositionColumn';

const MAX_PROTECTED = 28;

export default function App() {
  const [selectedTeamId, setSelectedTeamId] = useState<TeamId>('tigers');
  const [protectedPlayerIds, setProtectedPlayerIds] = useState<Set<string>>(new Set());
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const currentTeam: Team = teams[selectedTeamId];

  // Group players by position
  const playersByPosition = useMemo(() => {
    const grouped: Record<Position, Player[]> = {
      [Position.PITCHER]: [],
      [Position.CATCHER]: [],
      [Position.INFIELDER]: [],
      [Position.OUTFIELDER]: [],
    };
    currentTeam.players.forEach(p => {
      grouped[p.position].push(p);
    });
    return grouped;
  }, [currentTeam]);

  // Handlers
  const toggleProtection = useCallback((playerId: string) => {
    setProtectedPlayerIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(playerId)) {
        newSet.delete(playerId);
      } else {
        if (newSet.size >= MAX_PROTECTED) {
          setMessage({ text: `上限（${MAX_PROTECTED}名）です`, type: 'error' });
          return prev;
        }
        newSet.add(playerId);
      }
      return newSet;
    });
    // Clear error message if successful
    setMessage(null);
  }, []);

  const handleAiAutoSelect = useCallback(async () => {
    if (!process.env.API_KEY) {
      setMessage({ text: "APIキー未設定", type: 'error' });
      return;
    }
    
    setIsAiLoading(true);
    setMessage({ text: "AI選出中...", type: 'info' });
    
    try {
      const suggestedIds = await generateProtectionList(currentTeam.players);
      setProtectedPlayerIds(new Set(suggestedIds));
      setMessage({ text: "完了しました", type: 'success' });
    } catch (error) {
      console.error(error);
      setMessage({ text: "AIエラー", type: 'error' });
    } finally {
      setIsAiLoading(false);
    }
  }, [currentTeam]);

  const handleCopyList = useCallback(() => {
    const protectedList = currentTeam.players
      .filter(p => protectedPlayerIds.has(p.id))
      .sort((a, b) => {
        // Sort by position then number
        const posOrder = { [Position.PITCHER]: 1, [Position.CATCHER]: 2, [Position.INFIELDER]: 3, [Position.OUTFIELDER]: 4 };
        if (posOrder[a.position] !== posOrder[b.position]) return posOrder[a.position] - posOrder[b.position];
        return a.number - b.number;
      });

    const text = `【${currentTeam.name} プロテクトリスト (${protectedList.length}名)】\n\n` +
      protectedList.map(p => `${p.position} #${p.number} ${p.name}`).join('\n');

    navigator.clipboard.writeText(text).then(() => {
      setMessage({ text: "コピー完了", type: 'success' });
      setTimeout(() => setMessage(null), 2000);
    });
  }, [currentTeam, protectedPlayerIds]);

  const resetSelection = useCallback(() => {
    // window.confirm removed to ensure functionality
    setProtectedPlayerIds(new Set());
    setMessage({ text: "リセットしました", type: 'info' });
    setTimeout(() => setMessage(null), 2000);
  }, []);

  const protectedCount = protectedPlayerIds.size;
  const isOverLimit = protectedCount > MAX_PROTECTED;
  const isFull = protectedCount === MAX_PROTECTED;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-10">
      {/* Header */}
      <header className="bg-baseball-dark text-white p-2 shadow z-20 sticky top-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-hidden">
            <ShieldCheck className="w-5 h-5 text-green-400 flex-shrink-0" />
            <h1 className="text-sm md:text-xl font-bold tracking-tight truncate">FAプロテクトリストメーカー</h1>
          </div>
          
          <select 
            className="bg-slate-700 text-white text-sm border border-slate-600 rounded px-2 py-1 max-w-[140px] md:max-w-none focus:outline-none"
            value={selectedTeamId}
            onChange={(e) => {
              setSelectedTeamId(e.target.value as TeamId);
              setProtectedPlayerIds(new Set());
              setMessage(null);
            }}
          >
            {Object.entries(teams).map(([key, team]) => (
              <option key={key} value={key}>{team.name}</option>
            ))}
          </select>
        </div>
      </header>

      {/* Sticky Status Bar */}
      <div className="sticky top-[44px] md:top-[56px] z-10 bg-white/95 backdrop-blur shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-2 py-2 flex items-center justify-between gap-2">
          
          {/* Counter */}
          <div className="flex items-center gap-2">
            <div className={`text-xl font-bold ${isOverLimit ? 'text-red-600' : isFull ? 'text-green-600' : 'text-slate-700'}`}>
              {protectedCount}
              <span className="text-xs font-normal text-slate-400">/{MAX_PROTECTED}</span>
            </div>
            {/* Mini Progress Bar */}
            <div className="h-1.5 w-16 bg-slate-200 rounded-full overflow-hidden hidden xs:block">
              <div 
                className={`h-full transition-all duration-300 ${isOverLimit ? 'bg-red-500' : 'bg-green-500'}`}
                style={{ width: `${Math.min((protectedCount / MAX_PROTECTED) * 100, 100)}%` }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button 
              onClick={handleAiAutoSelect}
              disabled={isAiLoading}
              className="p-1.5 md:px-3 md:py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs font-medium transition disabled:opacity-50"
              title="AI自動選出"
            >
              {isAiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <div className="flex items-center gap-1"><Wand2 className="w-3 h-3" /><span className="hidden md:inline">AI選出</span><span className="md:hidden">AI</span></div>}
            </button>
            <button 
              onClick={resetSelection}
              className="p-1.5 md:px-3 md:py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-xs font-medium transition"
              title="リセット（全解除）"
            >
              <Trash2 className="w-3 h-3" />
            </button>
            <button 
              onClick={handleCopyList}
              className="p-1.5 md:px-3 md:py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition"
              title="コピー"
            >
              <Copy className="w-3 h-3" />
            </button>
          </div>
        </div>
        
        {/* Messages */}
        {message && (
          <div className={`px-2 py-1 text-center text-xs font-medium animate-in fade-in slide-in-from-top-1
            ${message.type === 'error' ? 'bg-red-100 text-red-800' : 
              message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
             {message.type === 'error' && <AlertTriangle className="w-3 h-3 inline mr-1 -mt-0.5" />}
             {message.text}
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-1 md:p-4">
        {/* Grid Layout: Single column on mobile (dense internal grid), 4 columns on desktop (list internal grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4">
          <PositionColumn 
            title="投手" 
            position={Position.PITCHER} 
            players={playersByPosition[Position.PITCHER]} 
            protectedIds={protectedPlayerIds}
            onToggle={toggleProtection}
          />
          <PositionColumn 
            title="捕手" 
            position={Position.CATCHER} 
            players={playersByPosition[Position.CATCHER]} 
            protectedIds={protectedPlayerIds}
            onToggle={toggleProtection}
          />
          <PositionColumn 
            title="内野手" 
            position={Position.INFIELDER} 
            players={playersByPosition[Position.INFIELDER]} 
            protectedIds={protectedPlayerIds}
            onToggle={toggleProtection}
          />
          <PositionColumn 
            title="外野手" 
            position={Position.OUTFIELDER} 
            players={playersByPosition[Position.OUTFIELDER]} 
            protectedIds={protectedPlayerIds}
            onToggle={toggleProtection}
          />
        </div>
      </main>
      
      {/* Footer Info */}
      <footer className="text-center text-slate-300 text-[10px] py-4 px-2">
      </footer>
    </div>
  );
}