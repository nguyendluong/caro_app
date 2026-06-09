import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Star } from 'lucide-react-native';
import { THEME_COLORS, ELEMENT_THEMES } from '../styles';

interface PlayerCardProps {
  name: string;
  avatarUrl?: string;
  elementKey: string;
  pieceType: 'X' | 'O';
  isActive: boolean;
  timer: number;
  starsFilled?: number;
  subtext?: string;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({
  name,
  avatarUrl,
  elementKey,
  pieceType,
  isActive,
  timer,
  starsFilled = 2,
}) => {
  const elemTheme = (ELEMENT_THEMES as any)[elementKey] || ELEMENT_THEMES.FIRE;
  const avatarSource = avatarUrl ? { uri: avatarUrl } : null;

  // Render stars
  const renderStars = () => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          size={10}
          color={i < starsFilled ? '#fbbf24' : 'rgba(255, 255, 255, 0.2)'}
          fill={i < starsFilled ? '#fbbf24' : 'none'}
          style={styles.starIcon}
        />
      );
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };

  // Determine timer color
  const getTimerColor = () => {
    if (timer <= 5) return THEME_COLORS.danger;
    if (timer <= 10) return THEME_COLORS.warning;
    return THEME_COLORS.water;
  };

  return (
    <View
      style={[
        styles.card,
        isActive && {
          borderColor: pieceType === 'X' ? THEME_COLORS.xColor : THEME_COLORS.oColor,
          shadowColor: pieceType === 'X' ? THEME_COLORS.xGlow : THEME_COLORS.oGlow,
          shadowRadius: 8,
          elevation: 6,
        },
      ]}
    >
      {/* Avatar Section */}
      <View style={styles.avatarWrapper}>
        {avatarSource ? (
          <Image source={avatarSource} style={styles.avatar} />
        ) : (
          <View style={[styles.avatarPlaceholder, { backgroundColor: elemTheme.color }]}>
            <Text style={styles.avatarPlaceholderText}>{pieceType}</Text>
          </View>
        )}
        
        {/* Piece Badge */}
        <View
          style={[
            styles.pieceBadge,
            { backgroundColor: pieceType === 'X' ? THEME_COLORS.xColor : THEME_COLORS.oColor },
          ]}
        >
          <Text style={styles.pieceText}>{pieceType}</Text>
        </View>

        {/* Timer Badge (absolute overlay on avatar when active) */}
        {isActive && (
          <View style={[styles.timerBadge, { borderColor: getTimerColor() }]}>
            <Text style={[styles.timerText, { color: getTimerColor() }]}>{timer}</Text>
          </View>
        )}
      </View>

      {/* Info Section */}
      <View style={styles.infoWrapper}>
        <Text style={styles.nameText} numberOfLines={1}>
          {name}
        </Text>
        <Text style={[styles.elementTag, { color: elemTheme.color }]}>
          {elemTheme.name.split(' ')[0]}
        </Text>
        {renderStars()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20, 26, 42, 0.85)',
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    height: 122,
  },
  avatarWrapper: {
    position: 'relative',
    width: 44,
    height: 44,
    marginBottom: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  avatarPlaceholderText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  pieceBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#0a0d14',
    zIndex: 2,
  },
  pieceText: {
    color: '#000000',
    fontSize: 9,
    fontWeight: '900',
  },
  timerBadge: {
    position: 'absolute',
    top: -6,
    left: -6,
    backgroundColor: '#0a0d14',
    borderWidth: 1.5,
    borderRadius: 11,
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 3,
  },
  timerText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  infoWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  nameText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 11,
    textAlign: 'center',
    width: '95%',
  },
  elementTag: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 1,
    letterSpacing: 0.5,
  },
  starsContainer: {
    flexDirection: 'row',
    marginTop: 2,
    justifyContent: 'center',
  },
  starIcon: {
    marginHorizontal: 0.5,
  },
});
