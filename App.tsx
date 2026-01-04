
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, Player, Question, LeaderboardEntry, Badge, ViewTab } from './types';
import { CATEGORIES, MOCK_AVATARS, INITIAL_LEADERBOARD, DAILY_CHALLENGE, WEEKLY_GAUNTLET, BADGES } from './constants';
import { generateMemeQuestions } from './services/geminiService';

// --- Sound Utility ---
const playSound = (type: 'correct' | 'incorrect' | 'start' | 'win' | 'lose' | 'click', muted: boolean) => {
  if (muted) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    switch (type) {
      case 'click':
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.05, now);
        osc.start(now); osc.stop(now + 0.05);
        break;
      case 'correct':
        osc.frequency.setValueAtTime(523, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        osc.start(now); osc.stop(now + 0.2);
        break;
      case 'incorrect':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        gain.gain.setValueAtTime(0.1, now);
        osc.start(now); osc.stop(now + 0.3);
        break;
      case 'win':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(659, now);
        gain.gain.setValueAtTime(0.1, now);
        osc.start(now); osc.stop(now + 0.5);
        break;
    }
  } catch(e) {}
};

// --- Sub-Components ---

const AuraBadge: React.FC<{ aura: number }> = ({ aura }) => (
  <div className="flex items-center gap-1.5 px-3 py-1 bg-yellow-400/10 border border-yellow-400/20 rounded-full">
    <span className="text-yellow-400 text-[10px] font-black italic">AURA</span>
    <span className="text-white text-xs font-bold">+{aura}</span>
  </div>
);

const BadgePill: React.FC<{ badge: Badge }> = ({ badge }) => (
  <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r ${badge.color} text-[8px] font-black uppercase tracking-tighter shadow-sm border border-white/10`}>
    <span>{badge.icon}</span>
    <span>{badge.label}</span>
  </div>
);

// --- Main App ---

export default function App() {
  const [muted, setMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<ViewTab>('HOME');
  const [gameState, setGameState] = useState<GameState>({
    status: 'LOBBY',
    currentQuestionIndex: 0,
    questions: [],
    players: [],
    timer: 15,
  });
  
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const timerRef = useRef<number | null>(null);

  // User Mock Profile
  const [userProfile, setUserProfile] = useState<Player>({
    id: 'me',
    name: 'Sigma_User',
    avatar: MOCK_AVATARS[0],
    score: 0,
    isReady: true,
    streak: 5,
    badges: [BADGES.SIGMA],
    aura: 1250
  });

  const startMatchmaking = async (category: string, type: 'RANKED' | 'DAILY' | 'WEEKLY' = 'RANKED') => {
    setIsLoading(true);
    setGameState(prev => ({ ...prev, status: 'MATCHMAKING', year: category, gameType: type }));
    
    const theme = type === 'DAILY' ? DAILY_CHALLENGE.theme : type === 'WEEKLY' ? WEEKLY_GAUNTLET.theme : category;
    const qs = await generateMemeQuestions(theme);
    
    setTimeout(() => {
      const opponentAvatar = MOCK_AVATARS[Math.floor(Math.random() * MOCK_AVATARS.length)];
      const opponent: Player = { 
        id: 'bot', 
        name: 'Rival_' + Math.floor(Math.random()*99), 
        avatar: opponentAvatar, 
        score: 0, 
        isReady: true, 
        streak: 0, 
        badges: [], 
        aura: 800 
      };

      setGameState({
        status: 'BATTLE',
        currentQuestionIndex: 0,
        questions: qs,
        players: [userProfile, opponent],
        timer: 15,
        year: category,
        gameType: type
      });
      setIsLoading(false);
      playSound('start', muted);
    }, 2000);
  };

  const handleAnswer = useCallback((optionIndex: number) => {
    if (selectedOption !== null || revealed) return;
    setSelectedOption(optionIndex);
    playSound('click', muted);

    setTimeout(() => {
      setRevealed(true);
      const isCorrect = optionIndex === gameState.questions[gameState.currentQuestionIndex].correctAnswer;
      const points = isCorrect ? Math.round(gameState.timer * 100) : 0;
      playSound(isCorrect ? 'correct' : 'incorrect', muted);

      setGameState(prev => {
        const newPlayers = [...prev.players];
        newPlayers[0].score += points;
        newPlayers[1].score += (Math.random() > 0.5 ? 500 : 0);
        return { ...prev, players: newPlayers };
      });

      setTimeout(() => {
        setGameState(prev => {
          const nextIndex = prev.currentQuestionIndex + 1;
          if (nextIndex >= prev.questions.length) {
            const won = prev.players[0].score > prev.players[1].score;
            if(won) setUserProfile(u => ({...u, aura: u.aura + 50}));
            setTimeout(() => playSound(won ? 'win' : 'lose', muted), 200);
            return { ...prev, status: 'RESULTS' };
          }
          setSelectedOption(null);
          setRevealed(false);
          return { ...prev, currentQuestionIndex: nextIndex, timer: 15 };
        });
      }, 1500);
    }, 1500);
  }, [gameState, selectedOption, revealed, muted, userProfile]);

  useEffect(() => {
    if (gameState.status === 'BATTLE' && selectedOption === null && !revealed) {
      timerRef.current = window.setInterval(() => {
        setGameState(prev => {
          if (prev.timer <= 1) { handleAnswer(-1); return { ...prev, timer: 0 }; }
          return { ...prev, timer: prev.timer - 1 };
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gameState.status, selectedOption, revealed, handleAnswer]);

  return (
    <div className="flex flex-col h-screen max-w-screen-sm mx-auto overflow-hidden">
      
      {/* Dynamic Header */}
      {gameState.status === 'LOBBY' && (
        <header className="pt-[env(safe-area-inset-top)] px-6 py-4 flex justify-between items-center z-50">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-yellow-400 rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-400/20 rotate-3">
              <span className="text-2xl">💀</span>
            </div>
            <div>
              <h1 className="bungee text-xl leading-none">MEMEIQ</h1>
              <AuraBadge aura={userProfile.aura} />
            </div>
          </div>
          <button onClick={() => setMuted(!muted)} className="glass w-11 h-11 rounded-2xl flex items-center justify-center text-xl">
            {muted ? '🔇' : '🔊'}
          </button>
        </header>
      )}

      {/* Main View Port */}
      <main className="flex-1 relative overflow-y-auto px-5 pb-32 custom-scrollbar">
        {gameState.status === 'LOBBY' && (
          <div className="animate-in fade-in duration-500">
            {activeTab === 'HOME' && (
              <div className="space-y-8 mt-4">
                {/* Featured Quests */}
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-5 px-5">
                   {[DAILY_CHALLENGE, WEEKLY_GAUNTLET].map((q, i) => (
                     <button key={i} onClick={() => startMatchmaking('DAILY', i === 0 ? 'DAILY' : 'WEEKLY')} className="flex-shrink-0 w-72 h-44 rounded-[32px] p-1 bg-gradient-to-br from-yellow-400 to-orange-600">
                        <div className="bg-[#0f0c29]/90 h-full w-full rounded-[28px] p-5 flex flex-col justify-between items-start text-left relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-4 text-7xl opacity-10">{q.icon}</div>
                          <span className="bg-yellow-400 text-black text-[9px] font-black px-2 py-1 rounded-full uppercase tracking-widest">{i === 0 ? 'Daily' : 'Weekly'} Quest</span>
                          <h3 className="bungee text-2xl leading-tight">{q.title}</h3>
                          <div className="flex items-center gap-2">
                             <span className="text-white/40 text-xs font-bold">REWARD:</span>
                             <BadgePill badge={q.reward} />
                          </div>
                        </div>
                     </button>
                   ))}
                </div>

                {/* Arena Selection */}
                <div className="space-y-4">
                   <h2 className="bungee text-xl px-1 italic">SELECT ARENA</h2>
                   <div className="grid grid-cols-2 gap-4">
                      {CATEGORIES.map(cat => (
                        <button key={cat.id} onClick={() => startMatchmaking(cat.id)} className="h-44 rounded-3xl glass border-white/5 relative overflow-hidden group active:scale-95 transition-all">
                           <div className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-40 group-hover:opacity-60`}></div>
                           <div className="relative z-10 h-full flex flex-col items-center justify-center gap-2">
                              <span className="text-5xl floating">{cat.icon}</span>
                              <span className="bungee text-sm tracking-tighter">{cat.label}</span>
                              <div className="text-[9px] font-black bg-black/40 px-2 py-0.5 rounded-full">{Math.floor(Math.random()*500+100)} LIVE</div>
                           </div>
                        </button>
                      ))}
                   </div>
                </div>
              </div>
            )}

            {activeTab === 'LEADERBOARD' && (
              <div className="mt-6 space-y-4">
                 <h2 className="bungee text-2xl text-center">TOP SIGMAS</h2>
                 <div className="space-y-3">
                    {INITIAL_LEADERBOARD.map((entry, idx) => (
                      <div key={idx} className={`glass p-4 rounded-3xl flex items-center gap-4 ${idx === 0 ? 'border-yellow-400/50 bg-yellow-400/5' : ''}`}>
                         <span className="bungee text-lg w-6 text-white/20">{idx+1}</span>
                         <img src={entry.avatar} className="w-12 h-12 rounded-2xl border-2 border-white/10" alt="" />
                         <div className="flex-1">
                            <p className="font-bold text-sm">{entry.name}</p>
                            <div className="flex gap-1 mt-1">
                               {entry.badges.map(b => <BadgePill key={b.id} badge={b} />)}
                            </div>
                         </div>
                         <div className="text-right">
                            <p className="bungee text-sm text-yellow-400">{entry.score}</p>
                            <p className="text-[10px] text-white/40 uppercase">XP</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
            )}

            {activeTab === 'PROFILE' && (
              <div className="mt-10 flex flex-col items-center gap-8">
                 <div className="relative">
                    <div className="w-40 h-40 rounded-[40px] border-4 border-yellow-400 p-2 rotate-6">
                       <img src={userProfile.avatar} className="w-full h-full rounded-[30px] object-cover" alt="me" />
                    </div>
                    <div className="absolute -bottom-4 -right-4 bg-yellow-400 text-black bungee p-2 rounded-xl text-xl shadow-xl">LV. 42</div>
                 </div>
                 <div className="text-center">
                    <h2 className="bungee text-3xl italic">{userProfile.name}</h2>
                    <p className="text-white/40 font-bold uppercase tracking-widest text-xs mt-1">Meme Enthusiast • {userProfile.streak} Day Streak</p>
                 </div>
                 <div className="grid grid-cols-2 gap-4 w-full">
                    <div className="glass p-5 rounded-3xl text-center">
                       <p className="bungee text-2xl text-yellow-400">{userProfile.aura}</p>
                       <p className="text-[10px] font-black text-white/40 uppercase">Aura Points</p>
                    </div>
                    <div className="glass p-5 rounded-3xl text-center">
                       <p className="bungee text-2xl text-green-400">88%</p>
                       <p className="text-[10px] font-black text-white/40 uppercase">Win Rate</p>
                    </div>
                 </div>
                 <div className="w-full space-y-3">
                    <p className="bungee text-xs px-2 opacity-40">COLLECTED BADGES</p>
                    <div className="flex flex-wrap gap-2">
                       {Object.values(BADGES).map(b => <div key={b.id} className="scale-125 origin-left px-2"><BadgePill badge={b} /></div>)}
                    </div>
                 </div>
              </div>
            )}
          </div>
        )}

        {gameState.status === 'MATCHMAKING' && (
          <div className="h-[70vh] flex flex-col items-center justify-center gap-10">
             <div className="relative w-48 h-48">
                <div className="absolute inset-0 border-8 border-dashed border-yellow-400 rounded-full animate-spin-slow"></div>
                <div className="absolute inset-4 border-4 border-dashed border-white/20 rounded-full animate-spin-slow reverse-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-6xl">🤖</div>
             </div>
             <div className="text-center space-y-2">
                <h2 className="bungee text-3xl animate-pulse italic">SCANNING...</h2>
                <p className="text-white/40 font-bold text-xs">Finding someone with same brainrot level</p>
             </div>
             <button onClick={() => setGameState(p => ({...p, status: 'LOBBY'}))} className="glass px-10 py-4 rounded-full bungee text-sm text-white/40">CANCEL</button>
          </div>
        )}

        {gameState.status === 'BATTLE' && (
          <div className="flex flex-col h-full gap-4 mt-2">
             <div className="glass p-4 rounded-[32px] flex justify-between items-center shadow-2xl relative">
                <div className="flex items-center gap-3">
                   <img src={gameState.players[0].avatar} className="w-14 h-14 rounded-2xl border-2 border-yellow-400" alt="" />
                   <p className="bungee text-xl text-yellow-400">{gameState.players[0].score}</p>
                </div>
                <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2">
                   <div className="w-14 h-14 rounded-full border-4 border-yellow-400 flex items-center justify-center bg-[#0f0c29]">
                      <span className="bungee text-lg">{gameState.timer}</span>
                   </div>
                </div>
                <div className="flex items-center gap-3 flex-row-reverse">
                   <img src={gameState.players[1].avatar} className="w-14 h-14 rounded-2xl border-2 border-white/10" alt="" />
                   <p className="bungee text-xl text-white/30">{gameState.players[1].score}</p>
                </div>
             </div>

             <div className="flex-1 flex flex-col justify-center gap-6">
                <div className="glass p-8 rounded-[40px] text-center min-h-[140px] flex items-center justify-center relative overflow-hidden">
                   <div className="absolute top-0 left-0 p-4 text-7xl opacity-5 bungee select-none">QUIZ</div>
                   <h3 className="text-2xl font-black leading-tight z-10">{gameState.questions[gameState.currentQuestionIndex].question}</h3>
                </div>

                <div className="grid grid-cols-1 gap-3">
                   {gameState.questions[gameState.currentQuestionIndex].options.map((opt, idx) => {
                      let color = "glass hover:bg-white/5 border-white/10";
                      if(selectedOption === idx) color = "border-yellow-400 bg-yellow-400/10 scale-[1.02]";
                      if(revealed) {
                        if(idx === gameState.questions[gameState.currentQuestionIndex].correctAnswer) color = "bg-green-500 border-green-400 shadow-[0_0_30px_rgba(34,197,94,0.4)]";
                        else if(selectedOption === idx) color = "bg-red-500 border-red-400 opacity-50";
                        else color = "opacity-20 glass border-white/5";
                      }
                      return (
                        <button key={idx} disabled={selectedOption !== null} onClick={() => handleAnswer(idx)} className={`p-6 rounded-[24px] border-2 text-left font-bold text-lg transition-all active:scale-95 ${color}`}>
                           {opt}
                        </button>
                      )
                   })}
                </div>
             </div>
          </div>
        )}

        {gameState.status === 'RESULTS' && (
          <div className="h-full flex flex-col items-center justify-center gap-8 py-10 animate-in zoom-in-95">
             <div className="text-center">
                <h1 className="bungee text-7xl italic leading-none">{gameState.players[0].score > gameState.players[1].score ? 'W RIZZ' : 'L RATIO'}</h1>
                <p className="text-yellow-400 font-black mt-2 tracking-widest">+50 AURA EARNED</p>
             </div>
             
             <div className="w-full glass p-8 rounded-[48px] border-white/10 flex justify-between items-center">
                <div className="text-center">
                   <img src={gameState.players[0].avatar} className="w-20 h-20 rounded-3xl border-4 border-yellow-400 mb-2" alt="" />
                   <p className="bungee text-2xl">{gameState.players[0].score}</p>
                </div>
                <div className="bungee text-white/10 text-4xl">VS</div>
                <div className="text-center opacity-40">
                   <img src={gameState.players[1].avatar} className="w-20 h-20 rounded-3xl border-4 border-white/10 mb-2" alt="" />
                   <p className="bungee text-2xl">{gameState.players[1].score}</p>
                </div>
             </div>

             <button onClick={() => setGameState(p => ({...p, status: 'LOBBY'}))} className="w-full bg-yellow-400 text-black bungee p-6 rounded-3xl text-xl shadow-2xl shadow-yellow-400/20 active:scale-95 transition-all">PLAY AGAIN</button>
             <button className="w-full glass p-6 rounded-3xl bungee text-lg border-white/10">SHARE RESULTS</button>
          </div>
        )}
      </main>

      {/* Mobile Navigation Bar */}
      {gameState.status === 'LOBBY' && (
        <nav className="fixed bottom-0 left-0 right-0 h-24 bg-black/80 backdrop-blur-3xl border-t border-white/5 flex justify-around items-center px-6 pb-[env(safe-area-inset-bottom)] z-[60]">
           {[
             { id: 'HOME', icon: '🏠', label: 'Play' },
             { id: 'LEADERBOARD', icon: '🏆', label: 'Tops' },
             { id: 'SOCIAL', icon: '🤝', label: 'Friends' },
             { id: 'PROFILE', icon: '👤', label: 'You' }
           ].map(tab => (
             <button key={tab.id} onClick={() => setActiveTab(tab.id as ViewTab)} className={`flex flex-col items-center gap-1 transition-all relative ${activeTab === tab.id ? 'tab-active' : 'text-white/40'}`}>
                <span className="text-2xl">{tab.icon}</span>
                <span className="text-[10px] font-black uppercase tracking-tighter">{tab.label}</span>
             </button>
           ))}
        </nav>
      )}

    </div>
  );
}
