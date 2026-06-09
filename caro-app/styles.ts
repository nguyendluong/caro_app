import { StyleSheet, Dimensions, Platform, StatusBar } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Colors based on "Ngũ Hành" (Five Elements)
export const THEME_COLORS = {
  // Core theme
  background: '#0a0d14', // Deep space dark blue
  cardBg: 'rgba(20, 26, 42, 0.75)', // Glassmorphism card background
  cardBorder: 'rgba(255, 255, 255, 0.08)',
  text: '#ffffff',
  textSecondary: '#94a3b8',
  accent: '#f59e0b', // Yellow/Gold
  accentGlow: 'rgba(245, 158, 11, 0.4)',
  
  // Element colors
  fire: '#f97316', // Orange/Red
  fireGlow: 'rgba(249, 115, 22, 0.5)',
  water: '#38bdf8', // Cyan/Sky Blue
  waterGlow: 'rgba(56, 189, 248, 0.5)',
  earth: '#d97706', // Amber/Brown
  earthGlow: 'rgba(217, 119, 6, 0.5)',
  wood: '#22c55e', // Emerald Green
  woodGlow: 'rgba(34, 197, 94, 0.5)',
  metal: '#cbd5e1', // Silver/Gray
  metalGlow: 'rgba(203, 213, 225, 0.5)',

  // Piece Colors
  xColor: '#ff4b4b', // Neon Fire Red for X
  xGlow: 'rgba(255, 75, 75, 0.6)',
  oColor: '#00d2ff', // Neon Water Blue for O
  oGlow: 'rgba(0, 210, 255, 0.6)',
  
  // Neutral
  success: '#10b981',
  danger: '#ef4444',
  warning: '#f59e0b',
  info: '#3b82f6',
  boardGrid: 'rgba(56, 189, 248, 0.12)', // Subtle neon grid
  boardGridActive: 'rgba(56, 189, 248, 0.25)',
};

export const ELEMENT_THEMES = {
  FIRE: {
    name: 'Hỏa (Fire)',
    color: THEME_COLORS.fire,
    glow: THEME_COLORS.fireGlow,
    bgGradient: ['#451a03', '#0a0d14'],
    desc: 'Tấn Công & Bộc Phá',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60', // Placeholder or custom SVG later
  },
  WATER: {
    name: 'Thủy (Water)',
    color: THEME_COLORS.water,
    glow: THEME_COLORS.waterGlow,
    bgGradient: ['#0c4a6e', '#0a0d14'],
    desc: 'Uyển Chuyển & Sâu Sắc',
    avatar: 'https://images.unsplash.com/photo-1618005198143-e52834643503?w=150&auto=format&fit=crop&q=60',
  },
  EARTH: {
    name: 'Thổ (Earth)',
    color: THEME_COLORS.earth,
    glow: THEME_COLORS.earthGlow,
    bgGradient: ['#422006', '#0a0d14'],
    desc: 'Vững Chãi & Kiên Nhẫn',
  },
  WOOD: {
    name: 'Mộc (Wood)',
    color: THEME_COLORS.wood,
    glow: THEME_COLORS.woodGlow,
    bgGradient: ['#064e3b', '#0a0d14'],
    desc: 'Sinh Sôi & Bền Bỉ',
  },
  METAL: {
    name: 'Kim (Metal)',
    color: THEME_COLORS.metal,
    glow: THEME_COLORS.metalGlow,
    bgGradient: ['#1e293b', '#0a0d14'],
    desc: 'Sắc Bén & Bất Biến',
  }
};

export const GLOBAL_STYLES = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.background,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  glassCard: {
    backgroundColor: THEME_COLORS.cardBg,
    borderColor: THEME_COLORS.cardBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonPrimary: {
    backgroundColor: THEME_COLORS.accent,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: THEME_COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonTextPrimary: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1.5,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  buttonTextSecondary: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  glowText: {
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    color: THEME_COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
  }
});
