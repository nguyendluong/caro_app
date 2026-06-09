import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Vibration, Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import Constants from 'expo-constants';
import { checkWin, checkDraw, Position } from '../utils/gameLogic';
import { getBotMove } from '../utils/bot';

export type GameMode = 'vs-bot' | 'pass-and-play' | 'multiplayer';
export type BotDifficulty = 'easy' | 'hard';
export type GameRule = 'standard' | 'double-blocked';
export type GameStatus = 'menu' | 'playing' | 'settings' | 'history_stats' | 'game_over' | 'multiplayer_lobby';

export interface Scores {
  playerWins: number;
  botWins: number;
  draws: number;
  pvpP1Wins: number;
  pvpP2Wins: number;
}

interface Move {
  r: number;
  c: number;
  player: 'X' | 'O';
}

interface GameContextType {
  boardSize: number;
  gameMode: GameMode;
  botDifficulty: BotDifficulty;
  rule: GameRule;
  board: (string | null)[][];
  currentPlayer: 'X' | 'O';
  winner: 'X' | 'O' | 'draw' | null;
  winningLine: Position[] | null;
  history: Move[];
  gameStatus: GameStatus;
  turnTimer: number;
  scores: Scores;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  player1Element: string;
  player2Element: string;
  player1Name: string;
  player2Name: string;
  botAvatar: string;
  botName: string;

  // Multiplayer States
  roomCode: string;
  multiplayerRole: 'host' | 'guest' | null;
  opponentName: string;
  opponentElement: string;
  multiplayerStatus: 'idle' | 'creating' | 'joining' | 'waiting' | 'ready' | 'disconnected' | 'error';
  multiplayerError: string;
  
  // Actions
  setGameStatus: (status: GameStatus) => void;
  setGameMode: (mode: GameMode) => void;
  setBotDifficulty: (diff: BotDifficulty) => void;
  setBoardSize: (size: number) => void;
  setRule: (rule: GameRule) => void;
  makeMove: (row: number, col: number, fromNetwork?: boolean) => void;
  undoMove: (fromNetwork?: boolean) => void;
  restartGame: (fromNetwork?: boolean) => void;
  toggleSound: () => void;
  toggleHaptics: () => void;
  setPlayer1Element: (elem: string) => void;
  setPlayer2Element: (elem: string) => void;
  setPlayer1Name: (name: string) => void;
  setPlayer2Name: (name: string) => void;
  clearStats: () => void;
  triggerSound: (type: 'place' | 'win' | 'lose' | 'timer') => void;
  
  // Multiplayer Actions
  hostMultiplayerGame: () => void;
  joinMultiplayerGame: (code: string) => void;
  leaveMultiplayerGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const STORAGE_KEYS = {
  GAME_STATE: 'caro_mobi_game_state',
  SCORES: 'caro_mobi_scores',
  SETTINGS: 'caro_mobi_settings',
};

// Web Audio Synth for Cross-platform sound effects (no file dependencies)
const playSynthSound = (type: 'place' | 'win' | 'lose' | 'timer') => {
  if (Platform.OS !== 'web') return; // Only web synthesizes sound using Web Audio API
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    if (type === 'place') {
      osc.frequency.setValueAtTime(440, ctx.currentTime); // A4
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'timer') {
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } else if (type === 'win') {
      // Happy major chord arpeggio
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const noteOsc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        noteOsc.connect(noteGain);
        noteGain.connect(ctx.destination);
        noteOsc.frequency.setValueAtTime(freq, now + idx * 0.1);
        noteGain.gain.setValueAtTime(0.1, now + idx * 0.1);
        noteGain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.1 + 0.3);
        noteOsc.start(now + idx * 0.1);
        noteOsc.stop(now + idx * 0.1 + 0.3);
      });
    } else if (type === 'lose') {
      // Sad minor slide down
      osc.frequency.setValueAtTime(220, ctx.currentTime); // A3
      osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.4); // A2
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    }
  } catch (e) {
    console.warn('Synth sound error:', e);
  }
};

const getHostIp = () => {
  if (Platform.OS === 'web') {
    return window.location.hostname || 'localhost';
  }
  const manifest = Constants.expoConfig || (Constants as any).manifest || (Constants as any).manifest2;
  const hostUri = manifest?.hostUri; // e.g. "192.168.1.15:8081"
  if (hostUri) {
    return hostUri.split(':')[0];
  }
  return 'localhost';
};

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Settings States
  const [boardSize, setBoardSizeState] = useState<number>(15);
  const [gameMode, setGameModeState] = useState<GameMode>('vs-bot');
  const [botDifficulty, setBotDifficultyState] = useState<BotDifficulty>('hard');
  const [rule, setRuleState] = useState<GameRule>('standard');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(true);
  
  // Customization States
  const [player1Name, setPlayer1NameState] = useState<string>('Phương Avatar 25');
  const [player2Name, setPlayer2NameState] = useState<string>('Người Chơi 2');
  const [player1Element, setPlayer1ElementState] = useState<string>('FIRE');
  const [player2Element, setPlayer2ElementState] = useState<string>('WATER');
  
  // Bot Customization (based on difficulty)
  const botName = botDifficulty === 'easy' ? 'Bot Tập Sự' : 'Bot Siêu Cấp Lvl 10';
  const botAvatar = botDifficulty === 'easy' 
    ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60' // Easy Bot
    : 'https://images.unsplash.com/photo-1618005198143-e52834643503?w=150&auto=format&fit=crop&q=60'; // Hard Bot

  // Game Play States
  const [board, setBoard] = useState<(string | null)[][]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<'X' | 'O'>('X');
  const [winner, setWinner] = useState<'X' | 'O' | 'draw' | null>(null);
  const [winningLine, setWinningLine] = useState<Position[] | null>(null);
  const [history, setHistory] = useState<Move[]>([]);
  const [gameStatus, setGameStatusState] = useState<GameStatus>('menu');
  const [turnTimer, setTurnTimer] = useState<number>(30);

  // Multiplayer States
  const [roomCode, setRoomCode] = useState<string>('');
  const [multiplayerRole, setMultiplayerRole] = useState<'host' | 'guest' | null>(null);
  const [opponentName, setOpponentName] = useState<string>('');
  const [opponentElement, setOpponentElement] = useState<string>('');
  const [multiplayerStatus, setMultiplayerStatus] = useState<
    'idle' | 'creating' | 'joining' | 'waiting' | 'ready' | 'disconnected' | 'error'
  >('idle');
  const [multiplayerError, setMultiplayerError] = useState<string>('');
  
  const wsRef = useRef<WebSocket | null>(null);

  // Keep refs in sync with state to avoid stale closures in WebSocket event listeners
  const boardRef = useRef(board);
  const currentPlayerRef = useRef(currentPlayer);
  const winnerRef = useRef(winner);
  const historyRef = useRef(history);
  const gameModeRef = useRef(gameMode);
  const multiplayerRoleRef = useRef(multiplayerRole);

  useEffect(() => { boardRef.current = board; }, [board]);
  useEffect(() => { currentPlayerRef.current = currentPlayer; }, [currentPlayer]);
  useEffect(() => { winnerRef.current = winner; }, [winner]);
  useEffect(() => { historyRef.current = history; }, [history]);
  useEffect(() => { gameModeRef.current = gameMode; }, [gameMode]);
  useEffect(() => { multiplayerRoleRef.current = multiplayerRole; }, [multiplayerRole]);
  
  const [scores, setScores] = useState<Scores>({
    playerWins: 0,
    botWins: 0,
    draws: 0,
    pvpP1Wins: 0,
    pvpP2Wins: 0,
  });

  const timerRef = useRef<any>(null);
  const isBotThinking = useRef<boolean>(false);

  // Initialize empty board helper
  const createEmptyBoard = (size: number) => {
    return Array(size).fill(null).map(() => Array(size).fill(null));
  };

  // Sound triggering helper
  const triggerSound = (type: 'place' | 'win' | 'lose' | 'timer') => {
    if (soundEnabled) {
      playSynthSound(type);
    }
  };

  // Haptics triggering helper
  const triggerHaptic = (type: 'light' | 'medium' | 'success' | 'warning' | 'error' = 'light') => {
    if (!hapticsEnabled) return;
    if (Platform.OS === 'web') {
      if (navigator.vibrate) {
        if (type === 'success') navigator.vibrate([100, 50, 100]);
        else if (type === 'error') navigator.vibrate([200, 100, 200]);
        else navigator.vibrate(40);
      }
    } else {
      try {
        if (type === 'success') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else if (type === 'error' || type === 'warning') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } else if (type === 'medium') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      } catch (e) {
        Vibration.vibrate(type === 'success' ? 150 : 50);
      }
    }
  };

  // Load scores & settings on startup
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const savedScores = await AsyncStorage.getItem(STORAGE_KEYS.SCORES);
        if (savedScores) {
          setScores(JSON.parse(savedScores));
        }

        const savedSettings = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
        if (savedSettings) {
          const settings = JSON.parse(savedSettings);
          if (settings.boardSize) setBoardSizeState(settings.boardSize);
          if (settings.gameMode) setGameModeState(settings.gameMode);
          if (settings.botDifficulty) setBotDifficultyState(settings.botDifficulty);
          if (settings.rule) setRuleState(settings.rule);
          if (settings.soundEnabled !== undefined) setSoundEnabled(settings.soundEnabled);
          if (settings.hapticsEnabled !== undefined) setHapticsEnabled(settings.hapticsEnabled);
          if (settings.player1Name) setPlayer1NameState(settings.player1Name);
          if (settings.player2Name) setPlayer2NameState(settings.player2Name);
          if (settings.player1Element) setPlayer1ElementState(settings.player1Element);
          if (settings.player2Element) setPlayer2ElementState(settings.player2Element);
        }

        // Try restoring last game
        const savedGame = await AsyncStorage.getItem(STORAGE_KEYS.GAME_STATE);
        if (savedGame) {
          const game = JSON.parse(savedGame);
          if (game.gameStatus === 'playing') {
            setBoard(game.board);
            setCurrentPlayer(game.currentPlayer);
            setWinner(game.winner);
            setWinningLine(game.winningLine);
            setHistory(game.history);
            setTurnTimer(game.turnTimer);
            setGameStatusState('playing');
          }
        }
      } catch (e) {
        console.warn('Failed to load settings/scores:', e);
      }
    };

    loadSavedData();
  }, []);

  // Sync settings helper
  const saveSettings = async (updates: any) => {
    try {
      const currentSettingsStr = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      const currentSettings = currentSettingsStr ? JSON.parse(currentSettingsStr) : {};
      const newSettings = { ...currentSettings, ...updates };
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(newSettings));
    } catch (e) {
      console.warn('Failed to save settings:', e);
    }
  };

  // Setters wrapped with persistence
  const setBoardSize = (size: number) => {
    setBoardSizeState(size);
    saveSettings({ boardSize: size });
  };
  const setGameMode = (mode: GameMode) => {
    setGameModeState(mode);
    saveSettings({ gameMode: mode });
  };
  const setBotDifficulty = (diff: BotDifficulty) => {
    setBotDifficultyState(diff);
    saveSettings({ botDifficulty: diff });
  };
  const setRule = (r: GameRule) => {
    setRuleState(r);
    saveSettings({ rule: r });
  };
  const toggleSound = () => {
    setSoundEnabled(prev => {
      const val = !prev;
      saveSettings({ soundEnabled: val });
      return val;
    });
  };
  const toggleHaptics = () => {
    setHapticsEnabled(prev => {
      const val = !prev;
      saveSettings({ hapticsEnabled: val });
      return val;
    });
  };
  const setPlayer1Name = (name: string) => {
    setPlayer1NameState(name);
    saveSettings({ player1Name: name });
  };
  const setPlayer2Name = (name: string) => {
    setPlayer2NameState(name);
    saveSettings({ player2Name: name });
  };
  const setPlayer1Element = (elem: string) => {
    setPlayer1ElementState(elem);
    saveSettings({ player1Element: elem });
  };
  const setPlayer2Element = (elem: string) => {
    setPlayer2ElementState(elem);
    saveSettings({ player2Element: elem });
  };

  const setGameStatus = (status: GameStatus) => {
    setGameStatusState(status);
    if (status === 'menu') {
      AsyncStorage.removeItem(STORAGE_KEYS.GAME_STATE); // Clear saved active game on return to menu
    }
  };

  // Save game state helper
  const saveGameState = async (
    b: (string | null)[][],
    p: 'X' | 'O',
    w: 'X' | 'O' | 'draw' | null,
    wl: Position[] | null,
    hist: Move[],
    timer: number
  ) => {
    if (gameStatus !== 'playing') return;
    try {
      const state = { board: b, currentPlayer: p, winner: w, winningLine: wl, history: hist, turnTimer: timer, gameStatus: 'playing' };
      await AsyncStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify(state));
    } catch (e) {
      console.warn('Failed to save game state:', e);
    }
  };

  // Turn Timer Counter logic
  useEffect(() => {
    if (gameStatus === 'playing' && !winner) {
      timerRef.current = setInterval(() => {
        setTurnTimer(prev => {
          if (prev <= 1) {
            // Time out! Opponent wins.
            const nextWinner = currentPlayer === 'X' ? 'O' : 'X';
            handleGameEnd(nextWinner, null);
            return 0;
          }
          if (prev <= 6) {
            triggerSound('timer'); // Warning beep
            triggerHaptic('light'); // Warn player with soft pulses
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus, currentPlayer, winner]);

  // Handle Game End (update scores and trigger sound)
  const handleGameEnd = (endWinner: 'X' | 'O' | 'draw', winLine: Position[] | null) => {
    setWinner(endWinner);
    setWinningLine(winLine);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Update Score State
    setScores(prev => {
      let nextScores = { ...prev };
      if (gameMode === 'vs-bot') {
        if (endWinner === 'draw') {
          nextScores.draws += 1;
          triggerHaptic('medium');
        } else {
          if (endWinner === 'X') {
            nextScores.playerWins += 1;
            triggerSound('win');
            triggerHaptic('success');
          } else {
            nextScores.botWins += 1;
            triggerSound('lose');
            triggerHaptic('error');
          }
        }
      } else {
        // PVP
        if (endWinner === 'draw') {
          nextScores.draws += 1;
          triggerHaptic('medium');
        } else if (endWinner === 'X') {
          nextScores.pvpP1Wins += 1;
          triggerSound('win');
          triggerHaptic('success');
        } else {
          nextScores.pvpP2Wins += 1;
          triggerSound('win');
          triggerHaptic('success');
        }
      }
      
      // Save updated scores
      AsyncStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(nextScores));
      return nextScores;
    });

    AsyncStorage.removeItem(STORAGE_KEYS.GAME_STATE); // Clear game state since game ended
  };

  // Make Move function
  const makeMove = (row: number, col: number, fromNetwork?: boolean) => {
    const currentBoard = boardRef.current;
    const currentWinner = winnerRef.current;
    const currentCP = currentPlayerRef.current;
    const currentHist = historyRef.current;
    const currentMode = gameModeRef.current;
    const currentRole = multiplayerRoleRef.current;

    // Check bounds & validity
    if (currentBoard.length === 0 || currentBoard[row] === undefined || currentBoard[row][col] !== null || currentWinner || isBotThinking.current) return;

    // Multiplayer Turn Verification
    if (currentMode === 'multiplayer' && !fromNetwork) {
      const ourSymbol = currentRole === 'host' ? 'X' : 'O';
      if (currentCP !== ourSymbol) return; // Not your turn!
    }

    triggerHaptic('light');
    triggerSound('place');

    const nextBoard = currentBoard.map((r, rIdx) => 
      r.map((c, cIdx) => (rIdx === row && cIdx === col ? currentCP : c))
    );
    const nextHistory = [...currentHist, { r: row, c: col, player: currentCP }];

    // Send move to opponent if we made it locally
    if (currentMode === 'multiplayer' && !fromNetwork && wsRef.current) {
      wsRef.current.send(JSON.stringify({
        type: 'move',
        payload: { row, col }
      }));
    }

    // Check Win
    const winPositions = checkWin(nextBoard, row, col, currentCP, boardSize, rule);
    
    if (winPositions) {
      setBoard(nextBoard);
      setHistory(nextHistory);
      handleGameEnd(currentCP, winPositions);
      return;
    }

    // Check Draw
    if (checkDraw(nextBoard)) {
      setBoard(nextBoard);
      setHistory(nextHistory);
      handleGameEnd('draw', null);
      return;
    }

    // Next turn
    const nextPlayer = currentCP === 'X' ? 'O' : 'X';
    setBoard(nextBoard);
    setHistory(nextHistory);
    setCurrentPlayer(nextPlayer);
    setTurnTimer(30);

    saveGameState(nextBoard, nextPlayer, null, null, nextHistory, 30);
  };

  // Undo Move
  const undoMove = (fromNetwork?: boolean) => {
    const currentHist = historyRef.current;
    const currentWinner = winnerRef.current;
    const currentBoard = boardRef.current;
    const currentMode = gameModeRef.current;

    if (currentHist.length === 0 || currentWinner) return;

    // Send undo to opponent if we requested it locally
    if (currentMode === 'multiplayer' && !fromNetwork && wsRef.current) {
      wsRef.current.send(JSON.stringify({ type: 'undo' }));
    }
    
    triggerHaptic('medium');
    
    let nextHistory = [...currentHist];
    let nextBoard = currentBoard.map(row => [...row]);
    
    if (currentMode === 'vs-bot') {
      // Undo both bot move and player move (requires at least 2 moves in history)
      if (nextHistory.length >= 2) {
        const lastBotMove = nextHistory.pop()!;
        const lastPlayerMove = nextHistory.pop()!;
        nextBoard[lastBotMove.r][lastBotMove.c] = null;
        nextBoard[lastPlayerMove.r][lastPlayerMove.c] = null;
        
        setBoard(nextBoard);
        setHistory(nextHistory);
        setCurrentPlayer('X'); // Always player's turn in VS Bot after undo
        setTurnTimer(30);
        saveGameState(nextBoard, 'X', null, null, nextHistory, 30);
      }
    } else {
      // Pass & Play / Multiplayer undo: undo exactly one move and switch current player back
      const lastMove = nextHistory.pop()!;
      nextBoard[lastMove.r][lastMove.c] = null;
      
      setBoard(nextBoard);
      setHistory(nextHistory);
      setCurrentPlayer(lastMove.player);
      setTurnTimer(30);
      saveGameState(nextBoard, lastMove.player, null, null, nextHistory, 30);
    }
  };

  // Restart Game
  const restartGame = (fromNetwork?: boolean) => {
    const currentMode = gameModeRef.current;
    
    // Send restart to opponent if we requested it locally
    if (currentMode === 'multiplayer' && !fromNetwork && wsRef.current) {
      wsRef.current.send(JSON.stringify({ type: 'restart' }));
    }

    triggerHaptic('medium');
    const emptyBoard = createEmptyBoard(boardSize);
    setBoard(emptyBoard);
    setCurrentPlayer('X');
    setWinner(null);
    setWinningLine(null);
    setHistory([]);
    setTurnTimer(30);
    isBotThinking.current = false;
    saveGameState(emptyBoard, 'X', null, null, [], 30);
  };

  // Clear statistics
  const clearStats = () => {
    const emptyScores = { playerWins: 0, botWins: 0, draws: 0, pvpP1Wins: 0, pvpP2Wins: 0 };
    setScores(emptyScores);
    AsyncStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(emptyScores));
  };

  // Multiplayer Actions
  const initializeWebSocket = (onConnect: (ws: WebSocket) => void) => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    const hostIp = getHostIp();
    const wsUrl = `ws://${hostIp}:8082`;
    console.log('Connecting to Local WebSocket server:', wsUrl);
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('Local WebSocket connected');
        onConnect(ws);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const { type, payload } = data;
          
          if (type === 'created') {
            setRoomCode(payload.code);
            setMultiplayerStatus('waiting');
          }
          
          else if (type === 'joined') {
            setOpponentName(payload.opponentName);
            setOpponentElement(payload.opponentElement);
            setMultiplayerStatus('ready');
            
            if (payload.role === 'host') {
              setMultiplayerRole('host');
              setGameStatusState('playing');
              setBoard(createEmptyBoard(boardSize));
              setCurrentPlayer('X');
              setWinner(null);
              setWinningLine(null);
              setHistory([]);
              setTurnTimer(30);
            } else {
              setMultiplayerRole('guest');
              setBoardSizeState(payload.boardSize);
              setRuleState(payload.rule);
              setGameStatusState('playing');
              setBoard(createEmptyBoard(payload.boardSize));
              setCurrentPlayer('X');
              setWinner(null);
              setWinningLine(null);
              setHistory([]);
              setTurnTimer(30);
            }
          }
          
          else if (type === 'move') {
            makeMove(payload.row, payload.col, true);
          }
          
          else if (type === 'undo') {
            undoMove(true);
          }
          
          else if (type === 'restart') {
            restartGame(true);
          }
          
          else if (type === 'opponent_left') {
            setMultiplayerStatus('disconnected');
            Alert.alert('Đối thủ đã thoát', 'Đối thủ của bạn đã rời khỏi phòng chơi.');
            leaveMultiplayerGame();
          }
          
          else if (type === 'error') {
            setMultiplayerError(payload);
            setMultiplayerStatus('error');
          }
        } catch (e) {
          console.error('[WS Client Error] Message handling failed:', e);
        }
      };

      ws.onerror = (e) => {
        console.warn('Local WebSocket error:', e);
        setMultiplayerError('Không thể kết nối tới máy chủ phòng!');
        setMultiplayerStatus('error');
      };

      ws.onclose = () => {
        console.log('Local WebSocket connection closed');
      };
    } catch (e) {
      console.error('Socket initialization error:', e);
      setMultiplayerError('Lỗi khởi tạo kết nối mạng!');
      setMultiplayerStatus('error');
    }
  };

  const hostMultiplayerGame = () => {
    setMultiplayerStatus('creating');
    setMultiplayerError('');
    setGameModeState('multiplayer');
    
    initializeWebSocket((ws) => {
      ws.send(JSON.stringify({
        type: 'create',
        payload: {
          playerName: player1Name,
          playerElement: player1Element,
          boardSize,
          rule
        }
      }));
    });
  };

  const joinMultiplayerGame = (code: string) => {
    setMultiplayerStatus('joining');
    setMultiplayerError('');
    setGameModeState('multiplayer');
    
    initializeWebSocket((ws) => {
      ws.send(JSON.stringify({
        type: 'join',
        payload: {
          code,
          playerName: player1Name,
          playerElement: player1Element
        }
      }));
    });
  };

  const leaveMultiplayerGame = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setRoomCode('');
    setMultiplayerRole(null);
    setOpponentName('');
    setOpponentElement('');
    setMultiplayerStatus('idle');
    setMultiplayerError('');
    setGameStatusState('menu');
  };

  // Trigger bot move automatically if it is bot's turn
  useEffect(() => {
    if (gameStatus === 'playing' && gameMode === 'vs-bot' && currentPlayer === 'O' && !winner && !isBotThinking.current) {
      isBotThinking.current = true;
      
      // Delay bot move slightly to make it feel natural (500ms - 1s)
      const botDelay = setTimeout(() => {
        try {
          const botMove = getBotMove(board, 'O', boardSize, botDifficulty, rule);
          
          isBotThinking.current = false;
          
          // Execute move
          triggerSound('place');
          triggerHaptic();

          const nextBoard = board.map((r, rIdx) => 
            r.map((c, cIdx) => (rIdx === botMove.r && cIdx === botMove.c ? 'O' : c))
          );
          const nextHistory = [...history, { r: botMove.r, c: botMove.c, player: 'O' as const }];

          const winPositions = checkWin(nextBoard, botMove.r, botMove.c, 'O', boardSize, rule);
          
          if (winPositions) {
            setBoard(nextBoard);
            setHistory(nextHistory);
            handleGameEnd('O', winPositions);
            return;
          }

          if (checkDraw(nextBoard)) {
            setBoard(nextBoard);
            setHistory(nextHistory);
            handleGameEnd('draw', null);
            return;
          }

          setBoard(nextBoard);
          setHistory(nextHistory);
          setCurrentPlayer('X');
          setTurnTimer(30);
          saveGameState(nextBoard, 'X', null, null, nextHistory, 30);
        } catch (e) {
          console.error('Bot calculation error:', e);
          isBotThinking.current = false;
        }
      }, 800);

      return () => clearTimeout(botDelay);
    }
  }, [gameStatus, gameMode, currentPlayer, winner, board]);

  // If status transitions to 'playing' and the board is empty, initialize it
  useEffect(() => {
    if (gameStatus === 'playing' && board.length === 0) {
      const emptyBoard = createEmptyBoard(boardSize);
      setBoard(emptyBoard);
      setCurrentPlayer('X');
      setWinner(null);
      setWinningLine(null);
      setHistory([]);
      setTurnTimer(30);
      saveGameState(emptyBoard, 'X', null, null, [], 30);
    }
  }, [gameStatus, boardSize]);

  return (
    <GameContext.Provider
      value={{
        boardSize,
        gameMode,
        botDifficulty,
        rule,
        board,
        currentPlayer,
        winner,
        winningLine,
        history,
        gameStatus,
        turnTimer,
        scores,
        soundEnabled,
        hapticsEnabled,
        player1Element,
        player2Element,
        player1Name,
        player2Name,
        botAvatar,
        botName,
        roomCode,
        multiplayerRole,
        opponentName,
        opponentElement,
        multiplayerStatus,
        multiplayerError,
        setGameStatus,
        setGameMode,
        setBotDifficulty,
        setBoardSize,
        setRule,
        makeMove,
        undoMove,
        restartGame,
        toggleSound,
        toggleHaptics,
        setPlayer1Element,
        setPlayer2Element,
        setPlayer1Name,
        setPlayer2Name,
        clearStats,
        triggerSound,
        hostMultiplayerGame,
        joinMultiplayerGame,
        leaveMultiplayerGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
