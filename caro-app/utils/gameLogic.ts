export interface Position {
  r: number;
  c: number;
}

/**
 * Checks if the last move results in a win.
 * Returns the winning positions if there is a win, otherwise null.
 */
export function checkWin(
  board: (string | null)[][],
  row: number,
  col: number,
  player: string,
  boardSize: number,
  rule: 'standard' | 'double-blocked'
): Position[] | null {
  const winCount = boardSize === 3 ? 3 : 5; // 3 for Tic-Tac-Toe, 5 for Caro

  // Directions to check: [rowOffset, colOffset]
  const directions = [
    [0, 1],   // Horizontal
    [1, 0],   // Vertical
    [1, 1],   // Diagonal down-right
    [-1, 1],  // Diagonal up-right
  ];

  for (const [dr, dc] of directions) {
    const line: Position[] = [{ r: row, c: col }];

    // Check positive direction
    let r = row + dr;
    let c = col + dc;
    let posBlocked = false;
    while (r >= 0 && r < boardSize && c >= 0 && c < boardSize) {
      if (board[r][c] === player) {
        line.push({ r, c });
      } else {
        if (board[r][c] !== null) {
          posBlocked = true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
    // If we reached the boundary of the board, consider it not blocked by opponent piece
    if (r < 0 || r >= boardSize || c < 0 || c >= boardSize) {
      // Boundary is not an opponent piece, but in some rules boundaries block.
      // Usually, double-blocked means blocked by OPPONENT pieces, not board borders.
    }

    // Check negative direction
    r = row - dr;
    c = col - dc;
    let negBlocked = false;
    while (r >= 0 && r < boardSize && c >= 0 && c < boardSize) {
      if (board[r][c] === player) {
        line.unshift({ r, c });
      } else {
        if (board[r][c] !== null) {
          negBlocked = true;
        }
        break;
      }
      r -= dr;
      c -= dc;
    }

    // Check if we have enough consecutive pieces
    if (line.length >= winCount) {
      // If board size is 3 (Tic-Tac-Toe), rules of double-blocking do not apply
      if (boardSize > 3 && rule === 'double-blocked') {
        // If the sequence is exactly 5 and blocked at BOTH ends, it is NOT a win.
        // If it's more than 5, it is a win (overline) or we check if it is blocked.
        // Standard double-blocked rule states: 5-in-a-row blocked at both ends is not a win.
        if (posBlocked && negBlocked) {
          continue; // Skip this direction, not a win
        }
      }
      return line; // Win found!
    }
  }

  return null;
}

/**
 * Checks if the board is completely full (Draw)
 */
export function checkDraw(board: (string | null)[][]): boolean {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      if (board[r][c] === null) {
        return false; // Found an empty cell, not a draw
      }
    }
  }
  return true;
}
