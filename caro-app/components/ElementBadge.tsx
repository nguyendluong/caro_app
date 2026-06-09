import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Flame, Droplet, Leaf, Mountain, Shield } from 'lucide-react-native';
import { ELEMENT_THEMES } from '../styles';

interface ElementBadgeProps {
  elementKey: string;
  showText?: boolean;
}

export const ElementBadge: React.FC<ElementBadgeProps> = ({ elementKey, showText = true }) => {
  const theme = (ELEMENT_THEMES as any)[elementKey] || ELEMENT_THEMES.FIRE;
  
  const renderIcon = () => {
    const iconSize = 16;
    const color = '#ffffff';
    switch (elementKey) {
      case 'WATER':
        return <Droplet size={iconSize} color={color} fill={color} />;
      case 'WOOD':
        return <Leaf size={iconSize} color={color} fill={color} />;
      case 'EARTH':
        return <Mountain size={iconSize} color={color} fill={color} />;
      case 'METAL':
        return <Shield size={iconSize} color={color} fill={color} />;
      case 'FIRE':
      default:
        return <Flame size={iconSize} color={color} fill={color} />;
    }
  };

  return (
    <View style={[styles.badge, { backgroundColor: theme.color, shadowColor: theme.glow }]}>
      {renderIcon()}
      {showText && <Text style={styles.badgeText}>{theme.name.split(' ')[0]}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
});
