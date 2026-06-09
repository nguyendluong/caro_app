import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text, ScrollView } from 'react-native';
import { THEME_COLORS } from '../styles';
import { Position } from '../utils/gameLogic';

interface BoardProps {
  board: (string | null)[][];
  boardSize: number;
  makeMove: (row: number, col: number) => void;
  winningLine: Position[] | null;
  currentPlayer: 'X' | 'O';
  player1Element: string;
  player2Element: string;
  zoomScale?: number;
  lastMove?: { r: number; c: number } | null;
}

export const Board: React.FC<BoardProps> = ({
  board,
  boardSize,
  makeMove,
  winningLine,
  currentPlayer,
  player1Element,
  player2Element,
  zoomScale = 1.0,
  lastMove = null,
}) => {
  // Determine cell size based on board size and zoom scale
  const cellSize = boardSize === 3 ? 80 : Math.round(38 * zoomScale);
  const boardWidth = boardSize * cellSize;

  // Helper to check if a cell is part of the winning line
  const isWinningCell = (r: number, c: number) => {
    if (!winningLine) return false;
    return winningLine.some((pos) => pos.r === r && pos.c === c);
  };

  // Helper to check if a cell is the last placed move
  const isLastMoveCell = (r: number, c: number) => {
    if (!lastMove) return false;
    return lastMove.r === r && lastMove.c === c;
  };

  const renderCell = (r: number, c: number) => {
    const value = board[r]?.[c] ?? null;
    const isWon = isWinningCell(r, c);
    const isLast = isLastMoveCell(r, c);

    // Choose styling for X and O
    const isX = value === 'X';
    const isO = value === 'O';

    return (
      <TouchableOpacity
        key={`${r}-${c}`}
        style={[
          styles.cell,
          { width: cellSize, height: cellSize },
          isWon && styles.winningCell,
          isLast && !isWon && styles.lastMoveCell,
          boardSize === 3 && styles.cellBig,
        ]}
        onPress={() => makeMove(r, c)}
        disabled={value !== null || winningLine !== null}
        activeOpacity={0.7}
      >
        {value && (
          <Text
            style={[
              styles.cellText,
              boardSize === 3 ? styles.textBig : styles.textSmall,
              isX && {
                color: THEME_COLORS.xColor,
                textShadowColor: THEME_COLORS.xGlow,
                textShadowRadius: 8,
              },
              isO && {
                color: THEME_COLORS.oColor,
                textShadowColor: THEME_COLORS.oGlow,
                textShadowRadius: 8,
              },
              isWon && styles.winningText,
              isLast && !isWon && styles.lastMoveText,
            ]}
          >
            {value}
          </Text>
        )}
        {/* Small dot indicator at corner for last move */}
        {isLast && !isWon && (
          <View style={styles.lastMoveMarker} pointerEvents="none" />
        )}
      </TouchableOpacity>
    );
  };

  const renderBoardGrid = () => {
    const rows = [];
    for (let r = 0; r < boardSize; r++) {
      const cells = [];
      for (let c = 0; c < boardSize; c++) {
        cells.push(renderCell(r, c));
      }
      rows.push(
        <View key={r} style={styles.row}>
          {cells}
        </View>
      );
    }
    return <View style={[styles.grid, { width: boardWidth }]}>{rows}</View>;
  };

  if (boardSize === 3) {
    // 3x3 Tic Tac Toe fits on screen, no scroll needed
    return <View style={styles.centerContainer}>{renderBoardGrid()}</View>;
  }

  // 15x15 / 20x20 Caro needs two-way scroll (pan)
  return (
    <View style={styles.scrollContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalScrollContent}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.verticalScrollContent}
        >
          <View style={styles.boardWrapper}>{renderBoardGrid()}</View>
        </ScrollView>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  scrollContainer: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.2)',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(10, 13, 20, 0.4)',
    marginHorizontal: 12,
    marginVertical: 12,
  },
  horizontalScrollContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  verticalScrollContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardWrapper: {
    padding: 16,
  },
  grid: {
    backgroundColor: 'rgba(20, 26, 42, 0.7)',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME_COLORS.boardGridActive,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: THEME_COLORS.boardGrid,
    backgroundColor: 'transparent',
  },
  cellBig: {
    borderWidth: 1.5,
    borderColor: THEME_COLORS.boardGridActive,
  },
  winningCell: {
    backgroundColor: 'rgba(245, 158, 11, 0.25)',
    borderColor: THEME_COLORS.accent,
    borderWidth: 1.5,
  },
  // Highlight for the most recently placed stone
  lastMoveCell: {
    backgroundColor: 'rgba(56, 189, 248, 0.13)',
    borderColor: 'rgba(56, 189, 248, 0.75)',
    borderWidth: 1.5,
  },
  // Small glowing dot in bottom-right corner
  lastMoveMarker: {
    position: 'absolute',
    bottom: 3,
    right: 3,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(56, 189, 248, 0.95)',
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
    elevation: 4,
  },
  cellText: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  textBig: {
    fontSize: 42,
  },
  textSmall: {
    fontSize: 20,
  },
  winningText: {
    color: '#ffffff',
    textShadowColor: THEME_COLORS.accent,
    textShadowRadius: 15,
  },
  lastMoveText: {
    textShadowRadius: 14,
  },
});
