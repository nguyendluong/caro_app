import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { ArrowLeft, Save, Trash2, HelpCircle } from 'lucide-react-native';
import { useGame } from '../context/GameContext';
import { THEME_COLORS, GLOBAL_STYLES } from '../styles';

export const SettingsScreen: React.FC = () => {
  const {
    boardSize,
    setBoardSize,
    gameMode,
    botDifficulty,
    setBotDifficulty,
    rule,
    setRule,
    soundEnabled,
    toggleSound,
    hapticsEnabled,
    toggleHaptics,
    player1Name,
    setPlayer1Name,
    player2Name,
    setPlayer2Name,
    clearStats,
    setGameStatus,
  } = useGame();

  const handleClearStats = () => {
    // Platform-agnostic confirmation
    const confirm = () => {
      clearStats();
      Alert.alert('Thành Công', 'Đã xoá hết lịch sử thành tích!');
    };

    Alert.alert(
      'Xác Nhận Xoá',
      'Bạn có chắc chắn muốn xoá tất cả dữ liệu thống kê thắng thua?',
      [
        { text: 'Huỷ', style: 'cancel' },
        { text: 'Xoá Hết', style: 'destructive', onPress: confirm },
      ]
    );
  };

  return (
    <SafeAreaView style={GLOBAL_STYLES.safeArea}>
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => setGameStatus('menu')}>
          <ArrowLeft size={20} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CÀI ĐẶT CẤU HÌNH</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Customs */}
        <View style={GLOBAL_STYLES.glassCard}>
          <Text style={styles.cardHeader}>TÊN NGƯỜI CHƠI</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Người Chơi 1:</Text>
            <TextInput
              style={styles.textInput}
              value={player1Name}
              onChangeText={setPlayer1Name}
              placeholder="Nhập tên..."
              placeholderTextColor="#64748b"
            />
          </View>
          {gameMode === 'pass-and-play' && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Người Chơi 2:</Text>
              <TextInput
                style={styles.textInput}
                value={player2Name}
                onChangeText={setPlayer2Name}
                placeholder="Nhập tên..."
                placeholderTextColor="#64748b"
              />
            </View>
          )}
        </View>

        {/* Board Config */}
        <View style={GLOBAL_STYLES.glassCard}>
          <Text style={styles.cardHeader}>KÍCH THƯỚC BÀN CỜ</Text>
          <View style={styles.optionRow}>
            {[3, 15, 20].map((sz) => {
              const label = sz === 3 ? '3x3 (Tic-Tac-Toe)' : `${sz}x${sz} (Caro)`;
              return (
                <TouchableOpacity
                  key={sz}
                  style={[
                    styles.optionButton,
                    boardSize === sz && styles.optionSelected,
                  ]}
                  onPress={() => setBoardSize(sz)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      boardSize === sz && styles.optionTextSelected,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Game Rules */}
        <View style={GLOBAL_STYLES.glassCard}>
          <Text style={styles.cardHeader}>LUẬT THẮNG BÀN CỜ (CHỈ CHO CARO)</Text>
          <View style={styles.optionRowVertical}>
            <TouchableOpacity
              style={[
                styles.optionButtonVertical,
                rule === 'standard' && styles.optionSelected,
              ]}
              onPress={() => setRule('standard')}
            >
              <View>
                <Text
                  style={[
                    styles.optionTitleText,
                    rule === 'standard' && styles.optionTextSelected,
                  ]}
                >
                  Luật Tự Do (Standard)
                </Text>
                <Text style={styles.optionSubText}>
                  Đủ 5 quân cờ liên tiếp ngang, dọc, chéo là thắng.
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.optionButtonVertical,
                rule === 'double-blocked' && styles.optionSelected,
              ]}
              onPress={() => setRule('double-blocked')}
            >
              <View>
                <Text
                  style={[
                    styles.optionTitleText,
                    rule === 'double-blocked' && styles.optionTextSelected,
                  ]}
                >
                  Luật Chặn 2 Đầu (Caro VN)
                </Text>
                <Text style={styles.optionSubText}>
                  Nếu hàng 5 quân cờ bị chặn ở cả 2 đầu bởi đối phương sẽ KHÔNG tính thắng.
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bot Config */}
        <View style={GLOBAL_STYLES.glassCard}>
          <Text style={styles.cardHeader}>ĐỘ KHÓ AI (CHƠI VỚI MÁY)</Text>
          <View style={styles.optionRow}>
            {(['easy', 'hard'] as const).map((diff) => {
              const label = diff === 'easy' ? 'Bot Tập Sự (Dễ)' : 'Bot Siêu Cấp Lvl 10 (Khó)';
              return (
                <TouchableOpacity
                  key={diff}
                  style={[
                    styles.optionButton,
                    botDifficulty === diff && styles.optionSelected,
                  ]}
                  onPress={() => setBotDifficulty(diff)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      botDifficulty === diff && styles.optionTextSelected,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Audio & Haptic Switches */}
        <View style={GLOBAL_STYLES.glassCard}>
          <Text style={styles.cardHeader}>HIỆU ỨNG & PHẢN HỒI</Text>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Âm thanh hiệu ứng</Text>
            <Switch
              value={soundEnabled}
              onValueChange={toggleSound}
              trackColor={{ false: '#1e293b', true: THEME_COLORS.water }}
              thumbColor={soundEnabled ? THEME_COLORS.accent : '#64748b'}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Rung phản hồi xúc giác</Text>
            <Switch
              value={hapticsEnabled}
              onValueChange={toggleHaptics}
              trackColor={{ false: '#1e293b', true: THEME_COLORS.water }}
              thumbColor={hapticsEnabled ? THEME_COLORS.accent : '#64748b'}
            />
          </View>
        </View>

        {/* Clean Memory */}
        <TouchableOpacity
          style={[styles.dangerButton]}
          onPress={handleClearStats}
          activeOpacity={0.8}
        >
          <Trash2 size={18} color="#ffffff" style={{ marginRight: 6 }} />
          <Text style={styles.dangerButtonText}>XOÁ SẠCH THÀNH TÍCH</Text>
        </TouchableOpacity>

        {/* Confirm Action */}
        <TouchableOpacity
          style={[GLOBAL_STYLES.buttonPrimary, styles.saveButton]}
          onPress={() => setGameStatus('menu')}
          activeOpacity={0.8}
        >
          <Save size={18} color="#000000" style={{ marginRight: 6 }} />
          <Text style={GLOBAL_STYLES.buttonTextPrimary}>LƯU VÀ QUAY LẠI</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  cardHeader: {
    color: THEME_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 12,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  inputLabel: {
    color: '#ffffff',
    fontSize: 13,
    width: 95,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#0a0d14',
    borderColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderRadius: 8,
    color: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionButton: {
    flex: 1,
    backgroundColor: '#0a0d14',
    borderColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionSelected: {
    borderColor: THEME_COLORS.water,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
  },
  optionText: {
    color: THEME_COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  optionTextSelected: {
    color: THEME_COLORS.water,
    fontWeight: 'bold',
  },
  optionRowVertical: {
    gap: 8,
  },
  optionButtonVertical: {
    backgroundColor: '#0a0d14',
    borderColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  optionTitleText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  optionSubText: {
    color: THEME_COLORS.textSecondary,
    fontSize: 11,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  switchLabel: {
    color: '#ffffff',
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 10,
  },
  dangerButton: {
    flexDirection: 'row',
    backgroundColor: '#ef4444',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  dangerButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  saveButton: {
    marginTop: 8,
  },
});
