import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

const JUEGOS = [
  {
    id: 'gusano',
    emoji: '🐍',
    titulo: 'Gusano Battle',
    descripcion: 'Estilo Agar.io - ¡El más grande gana!',
    screen: 'GusanoBattle',
    color: '#10B981',
    bgGradient: ['#064E3B', '#10B981'],
    jugadores: '2 jugadores',
    nuevo: true,
  },
  {
    id: 'trivia',
    emoji: '❓',
    titulo: 'Trivia de Pareja',
    descripcion: '¿Qué tanto se conocen?',
    screen: null, // Próximamente
    color: '#8B5CF6',
    bgGradient: ['#4C1D95', '#8B5CF6'],
    jugadores: '2 jugadores',
    proximamente: true,
  },
  {
    id: 'memoria',
    emoji: '🧠',
    titulo: 'Memoria',
    descripcion: 'Encuentra las parejas de cartas',
    screen: null,
    color: '#EC4899',
    bgGradient: ['#831843', '#EC4899'],
    jugadores: '1-2 jugadores',
    proximamente: true,
  },
  {
    id: 'ahorcado',
    emoji: '📝',
    titulo: 'Ahorcado',
    descripcion: 'Adivina la palabra de tu pareja',
    screen: null,
    color: '#F59E0B',
    bgGradient: ['#92400E', '#F59E0B'],
    jugadores: '2 jugadores',
    proximamente: true,
  },
  {
    id: 'piedrapapel',
    emoji: '✂️',
    titulo: 'Piedra, Papel o Tijera',
    descripcion: 'El clásico de siempre',
    screen: null,
    color: '#6366F1',
    bgGradient: ['#312E81', '#6366F1'],
    jugadores: '2 jugadores',
    proximamente: true,
  },
];

export default function MiniJuegosScreen({ navigation }) {
  const { pareja } = useApp();

  const handlePlayGame = (juego) => {
    if (juego.proximamente) {
      return; // No hacer nada si está próximamente
    }
    if (juego.screen) {
      navigation.navigate(juego.screen);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.titulo}>🎮 Mini Juegos</Text>
        <Text style={styles.subtitulo}>¡Diviértanse juntos!</Text>
      </View>

      {/* Banner de pareja */}
      <View style={styles.coupleBanner}>
        <View style={styles.coupleAvatars}>
          <View style={[styles.avatar, { backgroundColor: '#EEF2FF' }]}>
            <Text style={styles.avatarEmoji}>{pareja.el.emoji}</Text>
          </View>
          <Text style={styles.vsText}>VS</Text>
          <View style={[styles.avatar, { backgroundColor: '#FDF2F8' }]}>
            <Text style={styles.avatarEmoji}>{pareja.ella.emoji}</Text>
          </View>
        </View>
        <Text style={styles.coupleNames}>
          {pareja.el.nombre} & {pareja.ella.nombre}
        </Text>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {JUEGOS.map((juego, index) => (
          <TouchableOpacity
            key={juego.id}
            style={[
              styles.gameCard,
              { borderLeftColor: juego.color },
              juego.proximamente && styles.gameCardDisabled,
            ]}
            onPress={() => handlePlayGame(juego)}
            activeOpacity={juego.proximamente ? 1 : 0.7}
          >
            <View style={[styles.gameIconContainer, { backgroundColor: juego.color }]}>
              <Text style={styles.gameEmoji}>{juego.emoji}</Text>
            </View>
            
            <View style={styles.gameInfo}>
              <View style={styles.gameTitleRow}>
                <Text style={styles.gameTitle}>{juego.titulo}</Text>
                {juego.nuevo && (
                  <View style={styles.newBadge}>
                    <Text style={styles.newBadgeText}>NUEVO</Text>
                  </View>
                )}
                {juego.proximamente && (
                  <View style={styles.soonBadge}>
                    <Text style={styles.soonBadgeText}>PRONTO</Text>
                  </View>
                )}
              </View>
              <Text style={styles.gameDescription}>{juego.descripcion}</Text>
              <Text style={styles.gamePlayers}>👥 {juego.jugadores}</Text>
            </View>

            <View style={styles.playButtonContainer}>
              {juego.proximamente ? (
                <View style={styles.lockIcon}>
                  <Text style={styles.lockEmoji}>🔒</Text>
                </View>
              ) : (
                <View style={[styles.playIcon, { backgroundColor: juego.color }]}>
                  <Text style={styles.playEmoji}>▶️</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>🏆 Estadísticas</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>0</Text>
              <Text style={styles.statLabel}>Partidas</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>-</Text>
              <Text style={styles.statLabel}>Victorias {pareja.el.nombre}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>-</Text>
              <Text style={styles.statLabel}>Victorias {pareja.ella.nombre}</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            💕 ¡Más juegos próximamente!
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  backButton: {
    marginBottom: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#6366F1',
    fontWeight: '600',
  },
  titulo: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1F2937',
    letterSpacing: -0.5,
  },
  subtitulo: {
    fontSize: 15,
    color: '#6B7280',
    marginTop: 4,
    fontWeight: '500',
  },
  coupleBanner: {
    backgroundColor: '#6366F1',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  coupleAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 28,
  },
  vsText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginHorizontal: 16,
  },
  coupleNames: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginTop: 12,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  gameCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  gameCardDisabled: {
    opacity: 0.7,
  },
  gameIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameEmoji: {
    fontSize: 32,
  },
  gameInfo: {
    flex: 1,
    marginLeft: 16,
  },
  gameTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  gameTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginRight: 8,
  },
  newBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  soonBadge: {
    backgroundColor: '#9CA3AF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  soonBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  gameDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  gamePlayers: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 6,
  },
  playButtonContainer: {
    marginLeft: 12,
  },
  playIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playEmoji: {
    fontSize: 18,
  },
  lockIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockEmoji: {
    fontSize: 18,
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#6366F1',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E5E7EB',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});
