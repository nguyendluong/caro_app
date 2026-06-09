import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Dimensions } from 'react-native';
import { Play, Users, Settings, Award, Flame, Droplet, Leaf, Mountain, Shield, Wifi } from 'lucide-react-native';
import { useGame } from '../context/GameContext';
import { THEME_COLORS, GLOBAL_STYLES, ELEMENT_THEMES } from '../styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const HomeScreen: React.FC = () => {
  const {
    scores,
    setGameStatus,
    setGameMode,
    player1Element,
    setPlayer1Element,
    player1Name,
  } = useGame();

  const handleStartGame = (mode: 'vs-bot' | 'pass-and-play') => {
    setGameMode(mode);
    setGameStatus('playing');
  };

  const handleStartMultiplayer = () => {
    setGameMode('multiplayer');
    setGameStatus('multiplayer_lobby');
  };

  const elements = [
    { key: 'FIRE', icon: <Flame size={SCREEN_WIDTH < 380 ? 16 : 20} color="#ffffff" fill="#ffffff" />, color: THEME_COLORS.fire },
    { key: 'WATER', icon: <Droplet size={SCREEN_WIDTH < 380 ? 16 : 20} color="#ffffff" fill="#ffffff" />, color: THEME_COLORS.water },
    { key: 'WOOD', icon: <Leaf size={SCREEN_WIDTH < 380 ? 16 : 20} color="#ffffff" fill="#ffffff" />, color: THEME_COLORS.wood },
    { key: 'EARTH', icon: <Mountain size={SCREEN_WIDTH < 380 ? 16 : 20} color="#ffffff" fill="#ffffff" />, color: THEME_COLORS.earth },
    { key: 'METAL', icon: <Shield size={SCREEN_WIDTH < 380 ? 16 : 20} color="#ffffff" fill="#ffffff" />, color: THEME_COLORS.metal },
  ];

  return (
    <SafeAreaView style={GLOBAL_STYLES.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Title Section */}
        <View style={styles.header}>
          <Text style={styles.appTitle}>CARO MOBI</Text>
          <View style={styles.capsule}>
            <Text style={styles.capsuleText}>CHIẾN THUẬT NGŨ HÀNH</Text>
          </View>
          <Text style={styles.tagline}>Thách thức trí tuệ - Chơi mọi lúc mọi nơi!</Text>
        </View>

        {/* Quick Stats Panel */}
        <View style={[GLOBAL_STYLES.glassCard, styles.statsCard]}>
          <View style={styles.statsHeader}>
            <Award size={18} color={THEME_COLORS.accent} />
            <Text style={styles.statsTitle}>THÀNH TÍCH CỦA BẠN</Text>
          </View>
          
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{scores.playerWins}</Text>
              <Text style={styles.statLabel}>Thắng Máy</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{scores.pvpP1Wins + scores.pvpP2Wins}</Text>
              <Text style={styles.statLabel}>Thắng PVP</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{scores.botWins}</Text>
              <Text style={styles.statLabel}>Thua Máy</Text>
            </View>
          </View>
        </View>

        {/* Element Selection */}
        <View style={styles.elementSection}>
          <Text style={styles.sectionTitle}>CHỌN HỆ BẢN MỆNH</Text>
          <View style={styles.elementRow}>
            {elements.map((el) => {
              const isSelected = player1Element === el.key;
              const nameVN = (ELEMENT_THEMES as any)[el.key].name.split(' ')[0];
              return (
                <TouchableOpacity
                  key={el.key}
                  style={[
                    styles.elementButton,
                    { backgroundColor: el.color },
                    isSelected && styles.elementSelected,
                  ]}
                  onPress={() => setPlayer1Element(el.key)}
                  activeOpacity={0.8}
                >
                  {el.icon}
                  <Text style={styles.elementText}>{nameVN}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.elementDesc}>
            {(ELEMENT_THEMES as any)[player1Element].desc}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.menuButtons}>
          <TouchableOpacity
            style={[GLOBAL_STYLES.buttonPrimary, styles.playButton]}
            onPress={() => handleStartGame('vs-bot')}
            activeOpacity={0.8}
          >
            <Play size={20} color="#000" fill="#000" style={styles.buttonIcon} />
            <Text style={GLOBAL_STYLES.buttonTextPrimary}>CHƠI VỚI MÁY (VS BOT)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={GLOBAL_STYLES.buttonSecondary}
            onPress={() => handleStartGame('pass-and-play')}
            activeOpacity={0.8}
          >
            <Users size={20} color="#fff" style={styles.buttonIcon} />
            <Text style={GLOBAL_STYLES.buttonTextSecondary}>CHƠI 2 NGƯỜI (PASS & PLAY)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={GLOBAL_STYLES.buttonSecondary}
            onPress={handleStartMultiplayer}
            activeOpacity={0.8}
          >
            <Wifi size={20} color="#fff" style={styles.buttonIcon} />
            <Text style={GLOBAL_STYLES.buttonTextSecondary}>CHƠI 2 NGƯỜI (CÙNG WI-FI)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={GLOBAL_STYLES.buttonSecondary}
            onPress={() => setGameStatus('settings')}
            activeOpacity={0.8}
          >
            <Settings size={20} color="#fff" style={styles.buttonIcon} />
            <Text style={GLOBAL_STYLES.buttonTextSecondary}>CÀI ĐẶT CẤU HÌNH</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footerText}>Phiên bản 1.0.0 - Caro Mobi Việt Nam</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: SCREEN_WIDTH < 380 ? 14 : 24,
    alignItems: 'stretch',
    flexGrow: 1,
    justifyContent: 'center',
    gap: SCREEN_WIDTH < 380 ? 16 : 24,
  },
  header: {
    alignItems: 'center',
    marginTop: SCREEN_WIDTH < 380 ? 10 : 20,
  },
  appTitle: {
    fontSize: SCREEN_WIDTH < 380 ? 32 : 42,
    fontWeight: '900',
    color: THEME_COLORS.accent,
    textShadowColor: THEME_COLORS.accentGlow,
    textShadowRadius: 12,
    letterSpacing: 2,
    textAlign: 'center',
  },
  capsule: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: THEME_COLORS.water,
    borderWidth: 1.5,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: SCREEN_WIDTH < 380 ? 10 : 16,
    marginTop: 6,
    shadowColor: THEME_COLORS.water,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
  },
  capsuleText: {
    color: THEME_COLORS.water,
    fontWeight: 'bold',
    fontSize: SCREEN_WIDTH < 380 ? 10 : 12,
    letterSpacing: 1.5,
  },
  tagline: {
    color: THEME_COLORS.textSecondary,
    fontSize: SCREEN_WIDTH < 380 ? 11 : 13,
    marginTop: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  statsCard: {
    paddingVertical: 14,
  },
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 12,
  },
  statsTitle: {
    color: THEME_COLORS.textSecondary,
    fontSize: SCREEN_WIDTH < 380 ? 10 : 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statVal: {
    color: '#ffffff',
    fontSize: SCREEN_WIDTH < 380 ? 18 : 22,
    fontWeight: 'bold',
  },
  statLabel: {
    color: THEME_COLORS.textSecondary,
    fontSize: SCREEN_WIDTH < 380 ? 8 : 10,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  elementSection: {
    alignItems: 'center',
  },
  sectionTitle: {
    color: THEME_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  elementRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SCREEN_WIDTH < 380 ? 4 : 8,
    width: '100%',
  },
  elementButton: {
    flex: 1,
    paddingVertical: SCREEN_WIDTH < 380 ? 6 : 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SCREEN_WIDTH < 380 ? 2 : 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  elementSelected: {
    borderColor: '#ffffff',
    transform: [{ scale: 1.05 }],
    shadowColor: '#ffffff',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  elementText: {
    color: '#ffffff',
    fontSize: SCREEN_WIDTH < 380 ? 8 : 10,
    fontWeight: 'bold',
  },
  elementDesc: {
    color: THEME_COLORS.accent,
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 10,
  },
  menuButtons: {
    gap: 12,
  },
  playButton: {
    paddingVertical: SCREEN_WIDTH < 380 ? 12 : 14,
  },
  buttonIcon: {
    marginRight: 8,
  },
  footerText: {
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.25)',
    fontSize: 10,
    marginTop: 10,
  },
});
