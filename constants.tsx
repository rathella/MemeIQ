
import React from 'react';
import { Badge } from './types';

export const BADGES: Record<string, Badge> = {
  SIGMA: { id: 'sigma', label: 'Sigma', icon: '🗿', color: 'from-gray-400 to-gray-600' },
  RIZZLER: { id: 'rizzler', label: 'Rizzler', icon: '😏', color: 'from-blue-400 to-indigo-600' },
  MEMELORD: { id: 'memelord', label: 'Meme Lord', icon: '👑', color: 'from-yellow-400 to-orange-500' },
  OG: { id: 'og', label: '2016 OG', icon: '🦖', color: 'from-green-400 to-emerald-600' },
};

export const CATEGORIES = [
  { id: '2020', label: 'Lockdown Era', color: 'from-cyan-500 to-blue-500', icon: '😷' },
  { id: '2022', label: 'The Slap & More', color: 'from-orange-500 to-red-500', icon: '🤡' },
  { id: '2023', label: 'Barbenheimer', color: 'from-pink-400 to-rose-600', icon: '💅' },
  { id: '2024', label: 'Modern Brainrot', color: 'from-emerald-400 to-teal-600', icon: '💀' },
  { id: 'BRAINROT', label: 'Ultimate Chaos', color: 'from-yellow-400 to-orange-600', icon: '🤯' },
  { id: '2016', label: 'Golden Era', color: 'from-indigo-500 to-purple-600', icon: '🐒' },
];

export const DAILY_CHALLENGE = {
  id: 'DAILY_SKIBIDI',
  title: 'Skibidi Tuesday',
  theme: 'Skibidi Toilet & Ohio Lore',
  reward: BADGES.SIGMA,
  icon: '🚽'
};

export const WEEKLY_GAUNTLET = {
  id: 'WEEKLY_THROWBACK',
  title: 'Millennial Throwback',
  theme: '2010-2015 Classical Memes',
  reward: BADGES.OG,
  icon: '📅'
};

export const MOCK_AVATARS = [
  'https://picsum.photos/seed/meme1/200',
  'https://picsum.photos/seed/meme2/200',
  'https://picsum.photos/seed/meme3/200',
  'https://picsum.photos/seed/meme4/200',
  'https://picsum.photos/seed/meme5/200',
];

export const INITIAL_LEADERBOARD = [
  { name: 'SigmaMale_420', score: 9850, rank: 1, avatar: 'https://picsum.photos/seed/s1/50', badges: [BADGES.MEMELORD, BADGES.SIGMA], highlightColor: 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.5)]' },
  { name: 'SkibidiFan', score: 8700, rank: 2, avatar: 'https://picsum.photos/seed/s2/50', badges: [BADGES.RIZZLER], highlightColor: 'border-slate-300' },
  { name: 'KarenDestroyer', score: 7500, rank: 3, avatar: 'https://picsum.photos/seed/s3/50', badges: [BADGES.OG], highlightColor: 'border-amber-700' },
  { name: 'MemeLord', score: 6200, rank: 4, avatar: 'https://picsum.photos/seed/s4/50', badges: [] },
  { name: 'NoCapJustFacts', score: 5100, rank: 5, avatar: 'https://picsum.photos/seed/s5/50', badges: [] },
];
