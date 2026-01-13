
import { GameState, Player, Tile, TileType, PlayerId } from '../types';
import { GRID_SIZE, INITIAL_STEPS, MAZE_LAYOUT_SEED } from '../constants';

/**
 * Since we can't provide a real Firebase setup here, we mock the real-time sync
 * using localStorage for shared state and the 'storage' event for cross-tab updates.
 */

const STORAGE_KEY = 'maze_quest_game_state';

const defaultMaze: Tile[][] = MAZE_LAYOUT_SEED.map((row, y) =>
  row.map((type, x) => ({
    x,
    y,
    type: Object.values(TileType)[type] as TileType
  }))
);

const initialState: GameState = {
  roomId: 'default-room',
  players: [],
  maze: defaultMaze,
  currentTurnPlayerId: '',
  status: 'LOBBY'
};

class GameService {
  private state: GameState;
  private listeners: ((state: GameState) => void)[] = [];

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    this.state = saved ? JSON.parse(saved) : initialState;

    // Listen for changes from other tabs
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        this.state = JSON.parse(event.newValue);
        this.notify();
      }
    });
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.notify();
  }

  private notify() {
    this.listeners.forEach(l => l({ ...this.state }));
  }

  subscribe(listener: (state: GameState) => void) {
    this.listeners.push(listener);
    listener({ ...this.state });
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  joinRoom(player: Player) {
    if (this.state.players.find(p => p.id === player.id)) return;
    if (this.state.players.length >= 6) return;
    
    this.state.players.push(player);
    this.save();
  }

  toggleReady(playerId: string) {
    const player = this.state.players.find(p => p.id === playerId);
    if (player) {
      player.isReady = !player.isReady;
      this.save();
    }
  }

  startGame() {
    if (this.state.players.length === 0) return;
    this.state.status = 'PLAYING';
    this.state.currentTurnPlayerId = this.state.players[0].id;
    this.state.players.forEach(p => {
      p.steps = INITIAL_STEPS;
      p.score = 0;
      const start = this.state.maze.flat().find(t => t.type === TileType.START);
      if (start) p.position = { x: start.x, y: start.y };
    });
    this.save();
  }

  movePlayer(playerId: string, dx: number, dy: number) {
    if (this.state.status !== 'PLAYING') return;
    if (this.state.currentTurnPlayerId !== playerId) return;

    const player = this.state.players.find(p => p.id === playerId);
    if (!player || player.steps <= 0) return;

    const newX = player.position.x + dx;
    const newY = player.position.y + dy;

    if (newX < 0 || newX >= GRID_SIZE || newY < 0 || newY >= GRID_SIZE) return;

    const targetTile = this.state.maze[newY][newX];
    if (targetTile.type === TileType.WALL) return;

    player.position = { x: newX, y: newY };
    player.steps -= 1;

    if (targetTile.type === TileType.FINISH) {
      this.state.status = 'FINISHED';
      this.state.winner = player;
    }

    if (player.steps === 0 && targetTile.type !== TileType.QUESTION) {
      this.nextTurn();
    }

    this.save();
    return targetTile;
  }

  updatePlayerQuizResult(playerId: string, correct: boolean) {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player) return;

    if (correct) {
      player.steps += 3;
      player.score += 2;
    } else {
      player.steps = 0;
      this.nextTurn();
    }
    this.save();
  }

  nextTurn() {
    const currentIndex = this.state.players.findIndex(p => p.id === this.state.currentTurnPlayerId);
    const nextIndex = (currentIndex + 1) % this.state.players.length;
    this.state.currentTurnPlayerId = this.state.players[nextIndex].id;
    
    const nextPlayer = this.state.players[nextIndex];
    if (nextPlayer) {
      nextPlayer.steps = INITIAL_STEPS;
    }
    
    this.save();
  }

  resetGame() {
    localStorage.removeItem(STORAGE_KEY);
    this.state = { ...initialState, players: [] };
    this.save();
  }
}

export const gameService = new GameService();
