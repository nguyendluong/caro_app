import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GameProvider, useGame } from './context/GameContext';
import { HomeScreen } from './screens/HomeScreen';
import { GameScreen } from './screens/GameScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { MultiplayerLobbyScreen } from './screens/MultiplayerLobbyScreen';
import { THEME_COLORS } from './styles';

function MainAppContent() {
  const { gameStatus } = useGame();

  const renderScreen = () => {
    switch (gameStatus) {
      case 'playing':
        return <GameScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'multiplayer_lobby':
        return <MultiplayerLobbyScreen />;
      case 'menu':
      default:
        return <HomeScreen />;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {renderScreen()}
    </View>
  );
}

export default function App() {
  return (
    <GameProvider>
      <MainAppContent />
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME_COLORS.background,
    // Add custom cursor/styles for web testing if needed
    ...Platform.select({
      web: {
        overflow: 'hidden',
        userSelect: 'none',
      },
    }),
  },
});
