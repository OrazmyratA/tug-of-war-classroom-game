import { GameSettings } from "./game-settings";
import { Team } from "./team";

// ADD 'draw' to the GameStatus type
export type GameStatus = 'setup' | 'ready' | 'running' | 'paused' | 'leftWin' | 'rightWin' | 'draw';

export type GifType = 'playing' | 'leftWin' | 'rightWin';

export interface GameState {
  status: GameStatus;
  currentGif: GifType;
  gifPosition: number; // percentage from left (0-100)
  gifWidth: number; // percentage (fixed at 60%)
  leftTeam: Team;
  rightTeam: Team;
  settings: GameSettings;
  timerRemaining: number; // seconds
  showSettings: boolean;
}