import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions } from 'react-native';
import { Undo2, RotateCcw, Home, Trophy, Frown, Sparkles, ZoomIn, ZoomOut } from 'lucide-react-native';
import { useGame } from '../context/GameContext';
import { THEME_COLORS, GLOBAL_STYLES } from '../styles';
import { PlayerCard } from '../components/PlayerCard';
import { Board } from '../components/Board';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const GameScreen: React.FC = () => {
  const [zoomScale, setZoomScale] = React.useState(1.0);
  const {
    board,
    boardSize,
    gameMode,
    currentPlayer,
    winner,
    winningLine,
    turnTimer,
    history,
    player1Name,
    player2Name,
    player1Element,
    player2Element,
    botAvatar,
    botName,
    roomCode,
    multiplayerRole,
    opponentName,
    opponentElement,
    makeMove,
    undoMove,
    restartGame,
    setGameStatus,
    leaveMultiplayerGame,
  } = useGame();

  const getWinnerMessage = () => {
    if (winner === 'draw') {
      return {
        title: 'HOÀ CỜ',
        desc: 'Trận đấu kết thúc bất phân thắng bại!',
        icon: <Sparkles size={48} color={THEME_COLORS.accent} />,
      };
    }

    if (gameMode === 'multiplayer') {
      const weAreX = multiplayerRole === 'host';
      const didWeWin = (winner === 'X' && weAreX) || (winner === 'O' && !weAreX);
      if (didWeWin) {
        return {
          title: 'CHIẾN THẮNG',
          desc: 'Chúc mừng bạn đã xuất sắc đánh bại đối thủ!',
          icon: <Trophy size={48} color={THEME_COLORS.accent} />,
        };
      } else {
        return {
          title: 'THẤT BẠI',
          desc: `${opponentName || 'Đối thủ'} đã giành chiến thắng!`,
          icon: <Frown size={48} color={THEME_COLORS.danger} />,
        };
      }
    }
    
    if (winner === 'X') {
      return {
        title: 'CHIẾN THẮNG',
        desc: `Chúc mừng ${player1Name} đã giành thắng lợi!`,
        icon: <Trophy size={48} color={THEME_COLORS.accent} />,
      };
    }
    
    if (winner === 'O') {
      if (gameMode === 'vs-bot') {
        return {
          title: 'THẤT BẠI',
          desc: `${botName} đã đánh bại bạn! Hãy thử lại nào.`,
          icon: <Frown size={48} color={THEME_COLORS.danger} />,
        };
      }
      return {
        title: 'CHIẾN THẮNG',
        desc: `Chúc mừng ${player2Name} đã giành thắng lợi!`,
        icon: <Trophy size={48} color={THEME_COLORS.accent} />,
      };
    }
    
    return null;
  };

  const modalData = getWinnerMessage();

  return (
    <SafeAreaView style={GLOBAL_STYLES.safeArea}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity 
          style={styles.headerBtn} 
          onPress={() => {
            if (gameMode === 'multiplayer') {
              leaveMultiplayerGame();
            } else {
              setGameStatus('menu');
            }
          }}
        >
          <Home size={18} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {gameMode === 'vs-bot' 
            ? 'QUYẾT ĐẤU BOT AI' 
            : (gameMode === 'multiplayer' ? 'MẠNG CỤC BỘ (WI-FI)' : 'GIAO HỮU OFFLINE')}
        </Text>
        <TouchableOpacity style={styles.headerBtn} onPress={() => restartGame()}>
          <RotateCcw size={18} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Players Header */}
      <View style={styles.playersRow}>
        <PlayerCard
          name={gameMode === 'multiplayer' && multiplayerRole === 'guest' ? opponentName : player1Name}
          elementKey={gameMode === 'multiplayer' && multiplayerRole === 'guest' ? opponentElement : player1Element}
          pieceType="X"
          isActive={currentPlayer === 'X' && !winner}
          timer={turnTimer}
          starsFilled={2}
          subtext={gameMode === 'multiplayer' ? (multiplayerRole === 'host' ? 'Bạn' : 'Đối Thủ') : 'Tập Trung & Vui Vẻ'}
        />
        
        <View style={styles.vsBadge}>
          <Text style={styles.vsText}>VS</Text>
        </View>

        <PlayerCard
          name={gameMode === 'vs-bot' ? botName : (gameMode === 'multiplayer' && multiplayerRole === 'host' ? opponentName : player2Name)}
          avatarUrl={gameMode === 'vs-bot' ? botAvatar : undefined}
          elementKey={gameMode === 'vs-bot' ? 'WATER' : (gameMode === 'multiplayer' && multiplayerRole === 'host' ? opponentElement : player2Element)}
          pieceType="O"
          isActive={currentPlayer === 'O' && !winner}
          timer={turnTimer}
          starsFilled={2}
          subtext={gameMode === 'vs-bot' 
            ? 'Máy Siêu Vui - Siêu Nhanh' 
            : (gameMode === 'multiplayer' ? (multiplayerRole === 'guest' ? 'Bạn' : 'Đối Thủ') : 'Đối Thủ Đáng Gờm')}
        />
      </View>

      {/* Board Container */}
      <View style={styles.boardContainer}>
        <Board
          board={board}
          boardSize={boardSize}
          makeMove={makeMove}
          winningLine={winningLine}
          currentPlayer={currentPlayer}
          player1Element={player1Element}
          player2Element={player2Element}
          zoomScale={zoomScale}
          lastMove={history.length > 0 ? { r: history[history.length - 1].r, c: history[history.length - 1].c } : null}
        />
        
        {/* Floating Zoom Controls (only for Caro, not for 3x3) */}
        {boardSize > 3 && (
          <View style={styles.zoomControls}>
            <TouchableOpacity
              style={styles.zoomBtn}
              onPress={() => setZoomScale(prev => Math.min(1.6, prev + 0.15))}
              activeOpacity={0.8}
            >
              <ZoomIn size={18} color="#ffffff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.zoomBtn}
              onPress={() => setZoomScale(prev => Math.max(0.6, prev - 0.15))}
              activeOpacity={0.8}
            >
              <ZoomOut size={18} color="#ffffff" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Bottom Buttons */}
      <View style={styles.bottomControlBar}>
        <TouchableOpacity style={styles.controlButton} onPress={() => undoMove()} disabled={winner !== null}>
          <Undo2 size={20} color={winner !== null ? '#475569' : '#ffffff'} />
          <Text style={[styles.controlButtonText, winner !== null && styles.disabledText]}>Hoàn Tác</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlButton} onPress={() => restartGame()}>
          <RotateCcw size={20} color="#ffffff" />
          <Text style={styles.controlButtonText}>Chơi Lại</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.controlButton} 
          onPress={() => {
            if (gameMode === 'multiplayer') leaveMultiplayerGame();
            else setGameStatus('menu');
          }}
        >
          <Home size={20} color="#ffffff" />
          <Text style={styles.controlButtonText}>Trang Chủ</Text>
        </TouchableOpacity>
      </View>

      {/* Game Over Popup Modal */}
      {winner && modalData && (
        <View style={styles.overlay}>
          <View style={[GLOBAL_STYLES.glassCard, styles.modal]}>
            <View style={styles.modalIconWrapper}>{modalData.icon}</View>
            <Text style={styles.modalTitle}>{modalData.title}</Text>
            <Text style={styles.modalDesc}>{modalData.desc}</Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[GLOBAL_STYLES.buttonPrimary, styles.modalBtnPlay]}
                onPress={() => restartGame()}
              >
                <Text style={GLOBAL_STYLES.buttonTextPrimary}>CHƠI LẠI NGAY</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={GLOBAL_STYLES.buttonSecondary}
                onPress={() => {
                  if (gameMode === 'multiplayer') leaveMultiplayerGame();
                  else setGameStatus('menu');
                }}
              >
                <Text style={GLOBAL_STYLES.buttonTextSecondary}>TRỞ VỀ MENU</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  playersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SCREEN_WIDTH < 380 ? 6 : 12,
    paddingVertical: 10,
    gap: SCREEN_WIDTH < 380 ? 4 : 6,
  },
  vsBadge: {
    width: SCREEN_WIDTH < 380 ? 20 : 24,
    height: SCREEN_WIDTH < 380 ? 20 : 24,
    borderRadius: SCREEN_WIDTH < 380 ? 10 : 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
  },
  vsText: {
    color: THEME_COLORS.water,
    fontSize: SCREEN_WIDTH < 380 ? 8 : 9,
    fontWeight: 'bold',
  },
  boardContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  bottomControlBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SCREEN_WIDTH < 380 ? 10 : 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    backgroundColor: '#0a0d14',
  },
  controlButton: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  controlButtonText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
  },
  disabledText: {
    color: '#475569',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(10, 13, 20, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    zIndex: 10,
  },
  modal: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
    padding: 24,
    gap: 12,
    borderColor: THEME_COLORS.accent,
    shadowColor: THEME_COLORS.accent,
    shadowOpacity: 0.25,
    shadowRadius: 15,
  },
  modalIconWrapper: {
    marginBottom: 8,
  },
  modalTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  modalDesc: {
    color: THEME_COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 10,
  },
  modalButtons: {
    width: '100%',
    gap: 10,
  },
  modalBtnPlay: {
    width: '100%',
  },
  zoomControls: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    gap: 10,
    zIndex: 5,
  },
  zoomBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(20, 26, 42, 0.85)',
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
});
