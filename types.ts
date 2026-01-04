
export interface Badge {
  id: string;
  label: string;
  icon: string;
  color: string;
}

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  score: number;
  isReady: boolean;
  streak: number;
  badges: Badge[];
  aura: number; // Progression system
}

export interface GameState {
  status: 'LOBBY' | 'MATCHMAKING' | 'BATTLE' | 'RESULTS';
  currentQuestionIndex: number;
  questions: Question[];
  players: Player[];
  timer: number;
  winner?: string;
  year?: string;
  gameType?: 'RANKED' | 'DAILY' | 'WEEKLY';
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  rank: number;
  avatar: string;
  badges: Badge[];
  highlightColor?: string;
}

export type ViewTab = 'HOME' | 'LEADERBOARD' | 'SOCIAL' | 'PROFILE';
