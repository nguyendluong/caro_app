import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, SafeAreaView, ActivityIndicator, Dimensions } from 'react-native';
import { ArrowLeft, Wifi, UserPlus, Play, AlertCircle } from 'lucide-react-native';
import { useGame } from '../context/GameContext';
import { THEME_COLORS, GLOBAL_STYLES } from '../styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const MultiplayerLobbyScreen: React.FC = () => {
  const {
    roomCode,
    multiplayerStatus,
    multiplayerError,
    player1Name,
    boardSize,
    rule,
    hostMultiplayerGame,
    joinMultiplayerGame,
    leaveMultiplayerGame,
  } = useGame();

  const [mode, setMode] = useState<'select' | 'host' | 'join'>('select');
  const [inputCode, setInputCode] = useState<string>('');

  const handleHost = () => {
    setMode('host');
    hostMultiplayerGame();
  };

  const handleJoin = () => {
    if (inputCode.trim().length === 4) {
      joinMultiplayerGame(inputCode.trim());
    }
  };

  const handleBack = () => {
    if (mode === 'select') {
      leaveMultiplayerGame();
    } else {
      leaveMultiplayerGame();
      setMode('select');
      setInputCode('');
    }
  };

  return (
    <SafeAreaView style={GLOBAL_STYLES.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <ArrowLeft size={24} color="#ffffff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>CHƠI QUA WI-FI</Text>
        </View>

        <View style={styles.content}>
          {mode === 'select' && (
            <View style={styles.selectionCard}>
              <Wifi size={54} color={THEME_COLORS.water} style={styles.iconMain} />
              
              <Text style={styles.title}>Kết Nối Cùng Mạng</Text>
              <Text style={styles.desc}>
                Đảm bảo cả 2 thiết bị di động đều kết nối vào chung một mạng Wi-Fi hoặc điểm phát sóng di động.
              </Text>

              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={[GLOBAL_STYLES.buttonPrimary, styles.actionBtn]}
                  onPress={handleHost}
                  activeOpacity={0.8}
                >
                  <Play size={20} color="#000000" fill="#000000" style={styles.btnIcon} />
                  <Text style={GLOBAL_STYLES.buttonTextPrimary}>TẠO PHÒNG MỚI</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[GLOBAL_STYLES.buttonSecondary, styles.actionBtn]}
                  onPress={() => setMode('join')}
                  activeOpacity={0.8}
                >
                  <UserPlus size={20} color="#ffffff" style={styles.btnIcon} />
                  <Text style={GLOBAL_STYLES.buttonTextSecondary}>VÀO PHÒNG ĐÃ TẠO</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {mode === 'host' && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>ĐANG ĐỢI NGƯỜI CHƠI KẾT NỐI</Text>
              
              {multiplayerStatus === 'creating' ? (
                <View style={styles.statusBox}>
                  <ActivityIndicator size="large" color={THEME_COLORS.accent} />
                  <Text style={styles.statusText}>Đang tạo phòng trên máy chủ...</Text>
                </View>
              ) : (
                <View style={styles.codeContainer}>
                  <Text style={styles.codeLabel}>MÃ SỐ PHÒNG</Text>
                  <Text style={styles.codeText}>{roomCode}</Text>
                  
                  <View style={styles.configSummary}>
                    <Text style={styles.configText}>Bản cờ: {boardSize}x{boardSize}</Text>
                    <Text style={styles.configText}>Luật: {rule === 'double-blocked' ? 'Chặn 2 đầu' : 'Tự do'}</Text>
                  </View>
                  
                  <View style={styles.waitingContainer}>
                    <ActivityIndicator size="small" color={THEME_COLORS.water} />
                    <Text style={styles.waitingText}>
                      Đọc mã số này cho đối thủ kết nối cùng mạng...
                    </Text>
                  </View>
                </View>
              )}

              {multiplayerStatus === 'error' && (
                <View style={styles.errorContainer}>
                  <AlertCircle size={20} color={THEME_COLORS.danger} />
                  <Text style={styles.errorText}>{multiplayerError}</Text>
                </View>
              )}
            </View>
          )}

          {mode === 'join' && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>VÀO PHÒNG CỦA ĐỐI THỦ</Text>
              <Text style={styles.inputLabel}>Nhập mã 4 chữ số hiển thị trên máy Host:</Text>

              <TextInput
                style={styles.codeInput}
                placeholder="0000"
                placeholderTextColor="rgba(255,255,255,0.2)"
                keyboardType="number-pad"
                maxLength={4}
                value={inputCode}
                onChangeText={(text) => setInputCode(text.replace(/[^0-9]/g, ''))}
                editable={multiplayerStatus !== 'joining'}
              />

              {multiplayerStatus === 'joining' ? (
                <View style={styles.statusBox}>
                  <ActivityIndicator size="small" color={THEME_COLORS.accent} />
                  <Text style={styles.statusText}>Đang kết nối tới phòng {inputCode}...</Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={[GLOBAL_STYLES.buttonPrimary, styles.submitBtn, inputCode.length !== 4 && styles.disabledBtn]}
                  onPress={handleJoin}
                  disabled={inputCode.length !== 4}
                  activeOpacity={0.8}
                >
                  <Text style={GLOBAL_STYLES.buttonTextPrimary}>KẾT NỐI NGAY</Text>
                </TouchableOpacity>
              )}

              {multiplayerStatus === 'error' && (
                <View style={styles.errorContainer}>
                  <AlertCircle size={20} color={THEME_COLORS.danger} />
                  <Text style={styles.errorText}>{multiplayerError}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  selectionCard: {
    alignItems: 'center',
    backgroundColor: THEME_COLORS.cardBg,
    borderColor: THEME_COLORS.cardBorder,
    borderWidth: 1,
    borderRadius: 20,
    padding: 30,
    gap: 16,
  },
  iconMain: {
    marginBottom: 8,
  },
  title: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  desc: {
    color: THEME_COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 10,
  },
  buttonGroup: {
    width: '100%',
    gap: 12,
  },
  actionBtn: {
    width: '100%',
  },
  btnIcon: {
    marginRight: 8,
  },
  card: {
    backgroundColor: THEME_COLORS.cardBg,
    borderColor: THEME_COLORS.cardBorder,
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    gap: 16,
  },
  sectionTitle: {
    color: THEME_COLORS.water,
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
    textAlign: 'center',
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
  },
  statusText: {
    color: THEME_COLORS.textSecondary,
    fontSize: 13,
  },
  codeContainer: {
    alignItems: 'center',
    width: '100%',
    gap: 8,
  },
  codeLabel: {
    color: THEME_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  codeText: {
    color: THEME_COLORS.accent,
    fontSize: 54,
    fontWeight: '900',
    letterSpacing: 4,
    textShadowColor: THEME_COLORS.accentGlow,
    textShadowRadius: 20,
  },
  configSummary: {
    flexDirection: 'row',
    gap: 16,
    marginVertical: 6,
  },
  configText: {
    color: '#94a3b8',
    fontSize: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  waitingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.05)',
    padding: 10,
    borderRadius: 12,
    borderColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
  },
  waitingText: {
    color: THEME_COLORS.water,
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
  },
  inputLabel: {
    color: '#cbd5e1',
    fontSize: 13,
    textAlign: 'center',
  },
  codeInput: {
    width: '60%',
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1.5,
    borderRadius: 16,
    color: '#ffffff',
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 10,
    letterSpacing: 8,
    marginVertical: 10,
  },
  submitBtn: {
    width: '100%',
  },
  disabledBtn: {
    opacity: 0.5,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
    width: '100%',
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 12,
    flex: 1,
  },
});
