import { checkWin, Position } from './gameLogic';

/**
 * Get the bot's move based on board size, game rules, and difficulty.
 */
export function getBotMove(
  board: (string | null)[][],
  botPlayer: 'X' | 'O',
  boardSize: number,
  difficulty: 'easy' | 'hard',
  rule: 'standard' | 'double-blocked'
): Position {
  const humanPlayer = botPlayer === 'X' ? 'O' : 'X';

  // 1. If Tic-Tac-Toe (3x3), use Minimax for Hard, random/simple for Easy
  if (boardSize === 3) {
    if (difficulty === 'easy' && Math.random() < 0.4) {
      return getRandomMove(board);
    }
    return getMinimaxMove(board, botPlayer);
  }

  // 2. For Caro (15x15 / 20x20)
  if (difficulty === 'easy') {
    // Easy bot: 70% random, 30% heuristic
    if (Math.random() < 0.7) {
      const defensiveMove = findImmediateThreat(board, humanPlayer, boardSize, rule);
      if (defensiveMove && Math.random() < 0.5) return defensiveMove;
      return getRandomMove(board);
    }
  }

  // Hard bot (Level 10) / Heuristic Bot for Caro
  return getHeuristicMove(board, botPlayer, humanPlayer, boardSize, rule);
}

/**
 * Finds a random valid move on the board
 */
function getRandomMove(board: (string | null)[][]): Position {
  const emptyCells: Position[] = [];
  const size = board.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === null) {
        emptyCells.push({ r, c });
      }
    }
  }
  // If no empty cells, return first cell (should not happen in normal gameplay)
  if (emptyCells.length === 0) return { r: 0, c: 0 };
  
  // Prefer center area slightly for random moves
  const center = Math.floor(size / 2);
  emptyCells.sort((a, b) => {
    const distA = Math.abs(a.r - center) + Math.abs(a.c - center);
    const distB = Math.abs(b.r - center) + Math.abs(b.c - center);
    return distA - distB;
  });
  
  // Take a random one from the top 5 closest to center
  const poolSize = Math.min(emptyCells.length, 5);
  return emptyCells[Math.floor(Math.random() * poolSize)];
}

/**
 * Checks if there's an immediate winning move or immediate block needed (4-in-a-row)
 */
function findImmediateThreat(
  board: (string | null)[][],
  player: string,
  boardSize: number,
  rule: 'standard' | 'double-blocked'
): Position | null {
  const size = board.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === null) {
        // Try placing the piece
        board[r][c] = player;
        const isWin = checkWin(board, r, c, player, boardSize, rule);
        board[r][c] = null; // revert
        if (isWin) {
          return { r, c };
        }
      }
    }
  }
  return null;
}

/**
 * Minimax algorithm for Tic-Tac-Toe (3x3)
 */
function getMinimaxMove(board: (string | null)[][], botPlayer: 'X' | 'O'): Position {
  const humanPlayer = botPlayer === 'X' ? 'O' : 'X';
  let bestScore = -Infinity;
  let bestMove: Position = { r: 0, c: 0 };

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (board[r][c] === null) {
        board[r][c] = botPlayer;
        const score = minimax(board, 0, false, botPlayer, humanPlayer);
        board[r][c] = null;
        if (score > bestScore) {
          bestScore = score;
          bestMove = { r, c };
        }
      }
    }
  }
  return bestMove;
}

function minimax(
  board: (string | null)[][],
  depth: number,
  isMaximizing: boolean,
  botPlayer: string,
  humanPlayer: string
): number {
  // Check terminal states
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (board[r][c] !== null) {
        const win = checkWin(board, r, c, board[r][c]!, 3, 'standard');
        if (win) {
          return board[r][c] === botPlayer ? 10 - depth : depth - 10;
        }
      }
    }
  }

  // Draw check
  let isDraw = true;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (board[r][c] === null) isDraw = false;
    }
  }
  if (isDraw) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (board[r][c] === null) {
          board[r][c] = botPlayer;
          const score = minimax(board, depth + 1, false, botPlayer, humanPlayer);
          board[r][c] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (board[r][c] === null) {
          board[r][c] = humanPlayer;
          const score = minimax(board, depth + 1, true, botPlayer, humanPlayer);
          board[r][c] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
    }
    return bestScore;
  }
}

/**
 * Heuristic move selection for large Caro boards.
 * Evaluates empty cells within a range of active cells (cells with pieces around them)
 * to prevent scanning the entire empty board and speed up calculation.
 */
function getHeuristicMove(
  board: (string | null)[][],
  botPlayer: 'X' | 'O',
  humanPlayer: 'X' | 'O',
  boardSize: number,
  rule: 'standard' | 'double-blocked'
): Position {
  // 1. Quick checks for immediate wins or blocks
  const botWinMove = findImmediateThreat(board, botPlayer, boardSize, rule);
  if (botWinMove) return botWinMove;

  const humanWinMove = findImmediateThreat(board, humanPlayer, boardSize, rule);
  if (humanWinMove) return humanWinMove;

  // 2. Scan and score candidate moves
  const size = board.length;
  let bestScore = -1;
  let bestMoves: Position[] = [];

  // Determine active zone: only consider cells that are within distance of 2 from any existing piece.
  // This reduces search space from 225 cells to ~30-50 cells.
  const hasPieces = board.some(row => row.some(cell => cell !== null));
  if (!hasPieces) {
    // If first move, play near the center
    const center = Math.floor(size / 2);
    return { r: center, c: center };
  }

  const isNearExistingPiece = (r: number, c: number): boolean => {
    const checkDist = 2;
    for (let dr = -checkDist; dr <= checkDist; dr++) {
      for (let dc = -checkDist; dc <= checkDist; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          if (board[nr][nc] !== null) return true;
        }
      }
    }
    return false;
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === null && isNearExistingPiece(r, c)) {
        // Calculate cell score
        const score = evaluateCell(board, r, c, botPlayer, humanPlayer, size);
        
        if (score > bestScore) {
          bestScore = score;
          bestMoves = [{ r, c }];
        } else if (score === bestScore) {
          bestMoves.push({ r, c });
        }
      }
    }
  }

  // If no moves evaluated (fallback), play random
  if (bestMoves.length === 0) {
    return getRandomMove(board);
  }

  // Choose a random move from the best scoring ones
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

/**
 * Score a cell based on how beneficial it is to attack or defend.
 */
function evaluateCell(
  board: (string | null)[][],
  row: number,
  col: number,
  botPlayer: string,
  humanPlayer: string,
  boardSize: number
): number {
  const directions = [
    [0, 1],   // Horizontal
    [1, 0],   // Vertical
    [1, 1],   // Diagonal down-right
    [-1, 1],  // Diagonal up-right
  ];

  let totalScore = 0;

  for (const [dr, dc] of directions) {
    // Score for bot (offensive) and player (defensive) in this direction
    const botLine = evaluateLine(board, row, col, dr, dc, botPlayer, humanPlayer, boardSize);
    const humanLine = evaluateLine(board, row, col, dr, dc, humanPlayer, botPlayer, boardSize);

    // Bot attack is weighted slightly higher than defense, unless opponent has a critical threat
    totalScore += botLine * 1.1 + humanLine;
  }

  // Add small value for cells closer to center
  const center = Math.floor(boardSize / 2);
  const distToCenter = Math.abs(row - center) + Math.abs(col - center);
  totalScore += (boardSize * 2 - distToCenter) * 0.1;

  return totalScore;
}

/**
 * Evaluate a single direction line for a player.
 * Checks consecutive pieces and open ends to return a heuristic score.
 */
function evaluateLine(
  board: (string | null)[][],
  row: number,
  col: number,
  dr: number,
  dc: number,
  player: string,
  opponent: string,
  boardSize: number
): number {
  let count = 0;
  let openEnds = 0;

  // Check positive direction
  let r = row + dr;
  let c = col + dc;
  while (r >= 0 && r < boardSize && c >= 0 && c < boardSize) {
    if (board[r][c] === player) {
      count++;
    } else {
      if (board[r][c] === null) {
        openEnds++;
      }
      break;
    }
    r += dr;
    c += dc;
  }

  // Check negative direction
  r = row - dr;
  c = col - dc;
  while (r >= 0 && r < boardSize && c >= 0 && c < boardSize) {
    if (board[r][c] === player) {
      count++;
    } else {
      if (board[r][c] === null) {
        openEnds++;
      }
      break;
    }
    r -= dr;
    c -= dc;
  }

  // Scoring table based on Gomoku patterns
  if (count >= 4) {
    return openEnds >= 1 ? 10000 : 2000; // Live 4 (10k) or blocked 4 (2k)
  }
  if (count === 3) {
    return openEnds === 2 ? 3000 : openEnds === 1 ? 800 : 0; // Live 3 (3k) or blocked 3 (800)
  }
  if (count === 2) {
    return openEnds === 2 ? 400 : openEnds === 1 ? 100 : 0; // Live 2 (400) or blocked 2 (100)
  }
  if (count === 1) {
    return openEnds === 2 ? 50 : openEnds === 1 ? 10 : 0; // Live 1 (50)
  }

  return 0;
}
