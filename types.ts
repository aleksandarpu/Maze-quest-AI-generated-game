
export type PlayerId = string;

export interface Player {
  id: PlayerId;
  name: string;
  color: string;
  position: { x: number; y: number };
  steps: number;
  score: number;
  isReady: boolean;
  avatar: string;
}

export enum TileType {
  EMPTY = 'EMPTY',
  WALL = 'WALL',
  START = 'START',
  FINISH = 'FINISH',
  QUESTION = 'QUESTION'
}

export interface Tile {
  x: number;
  y: number;
  type: TileType;
}

export interface GameState {
  roomId: string;
  players: Player[];
  maze: Tile[][];
  currentTurnPlayerId: PlayerId;
  status: 'LOBBY' | 'PLAYING' | 'FINISHED';
  winner?: Player;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}
