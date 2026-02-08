import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Alert,
  Animated,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import YoutubePlayer from 'react-native-youtube-iframe';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

// Función para extraer ID de YouTube de cualquier URL (video o playlist)
const extractYouTubeInfo = (url) => {
  if (!url) return null;
  
  let videoId = null;
  let playlistId = null;
  
  // Extraer playlist ID si existe
  const playlistMatch = url.match(/[?&]list=([^&]+)/);
  if (playlistMatch) {
    playlistId = playlistMatch[1];
  }
  
  // youtube.com/watch?v=ID
  let match = url.match(/[?&]v=([^&]+)/);
  if (match) videoId = match[1];
  
  // youtu.be/ID
  if (!videoId) {
    match = url.match(/youtu\.be\/([^?&]+)/);
    if (match) videoId = match[1];
  }
  
  // youtube.com/embed/ID
  if (!videoId) {
    match = url.match(/embed\/([^?&]+)/);
    if (match) videoId = match[1];
  }
  
  // youtube.com/playlist?list=ID (solo playlist, sin video)
  if (!videoId && playlistId) {
    return { type: 'playlist', playlistId };
  }
  
  // Si ya es solo el ID de video (11 caracteres)
  if (!videoId && url.length === 11 && !url.includes('/') && !url.includes('.')) {
    videoId = url;
  }
  
  if (videoId) {
    return playlistId 
      ? { type: 'both', videoId, playlistId }
      : { type: 'video', videoId };
  }
  
  return null;
};

export default function EscuchaJuntosScreen({ navigation }) {
  const { pareja, sesionMusica, iniciarSesionMusica, actualizarSesionMusica, salirSesionMusica, miId } = useApp();
  
  const [urlInput, setUrlInput] = useState('');
  const [playing, setPlaying] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const playerRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const glowAnim = useRef(new Animated.Value(0.3)).current;
  const syncInterval = useRef(null);

  // Determinar si soy el DJ
  const soyDJ = sesionMusica?.djId === miId;
  const haySessionActiva = sesionMusica?.activa && (sesionMusica?.videoId || sesionMusica?.playlistId);
  const nombrePareja = pareja?.persona1?.nombre || pareja?.el?.nombre || 'Tu pareja';

  useEffect(() => {
    startAnimations();
    return () => {
      if (syncInterval.current) clearInterval(syncInterval.current);
    };
  }, []);

  useEffect(() => {
    if (haySessionActiva) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true }),
      ]).start();
    }
  }, [haySessionActiva]);

  // Sincronizar cuando cambia la sesión (para el que NO es DJ)
  useEffect(() => {
    if (!soyDJ && sesionMusica?.activa) {
      setPlaying(sesionMusica.playing || false);
      
      // Sincronizar posición si hay diferencia significativa (>3 segundos)
      if (sesionMusica.currentTime && Math.abs(currentTime - sesionMusica.currentTime) > 3) {
        playerRef.current?.seekTo(sesionMusica.currentTime, true);
        setSyncing(true);
        setTimeout(() => setSyncing(false), 1500);
      }
    }
  }, [sesionMusica?.playing, sesionMusica?.currentTime, soyDJ]);

  const startAnimations = () => {
    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    ).start();

    // Glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 0.8, duration: 1500, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.3, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  };

  const handlePegarURL = async () => {
    try {
      const content = await Clipboard.getStringAsync();
      if (content) {
        setUrlInput(content);
        if (Platform.OS !== 'web') Vibration.vibrate(50);
      }
    } catch (e) {
      // Clipboard no disponible
    }
  };

  const handleIniciarSesion = async () => {
    const ytInfo = extractYouTubeInfo(urlInput.trim());
    if (!ytInfo) {
      Alert.alert(
        '🎵 Link no válido',
        'Asegúrate de pegar un link de YouTube válido.\n\nEjemplos válidos:\n• youtube.com/watch?v=...\n• youtu.be/...\n• Playlist de YouTube',
        [{ text: 'Entendido' }]
      );
      return;
    }

    if (Platform.OS !== 'web') Vibration.vibrate(100);

    if (iniciarSesionMusica) {
      const sesionData = {
        djId: miId,
        playing: false,
        currentTime: 0,
        activa: true,
        iniciadoEn: new Date().toISOString(),
        tipo: ytInfo.type,
      };

      if (ytInfo.videoId) sesionData.videoId = ytInfo.videoId;
      if (ytInfo.playlistId) sesionData.playlistId = ytInfo.playlistId;

      await iniciarSesionMusica(sesionData);
    }
    setUrlInput('');
  };

  const handleSalir = async () => {
    Alert.alert(
      soyDJ ? '⏹️ Terminar sesión' : '👋 Salir de sesión',
      soyDJ 
        ? 'Si terminas la sesión, tu pareja también dejará de escuchar.'
        : '¿Seguro que quieres salir de la sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Confirmar', 
          style: 'destructive',
          onPress: async () => {
            if (salirSesionMusica) await salirSesionMusica();
            setPlaying(false);
            if (Platform.OS !== 'web') Vibration.vibrate(50);
          }
        },
      ]
    );
  };

  const onStateChange = useCallback(async (state) => {
    if (!soyDJ) return;

    if (state === 'playing') {
      setPlaying(true);
      if (actualizarSesionMusica) {
        const time = await playerRef.current?.getCurrentTime();
        actualizarSesionMusica({ playing: true, currentTime: time });
      }
    } else if (state === 'paused') {
      setPlaying(false);
      if (actualizarSesionMusica) {
        const time = await playerRef.current?.getCurrentTime();
        actualizarSesionMusica({ playing: false, currentTime: time });
      }
    }
  }, [soyDJ, actualizarSesionMusica]);

  // Sincronizar tiempo cada 5 segundos (solo DJ)
  useEffect(() => {
    if (soyDJ && playing) {
      syncInterval.current = setInterval(async () => {
        const time = await playerRef.current?.getCurrentTime();
        if (time && actualizarSesionMusica) {
          actualizarSesionMusica({ currentTime: time });
          setCurrentTime(time);
        }
      }, 5000);
    } else {
      if (syncInterval.current) clearInterval(syncInterval.current);
    }

    return () => {
      if (syncInterval.current) clearInterval(syncInterval.current);
    };
  }, [soyDJ, playing]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LinearGradient
        colors={['#0F172A', '#1E1B4B', '#312E81']}
        style={styles.gradient}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity 
                onPress={() => navigation.goBack()} 
                style={styles.backButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.backIcon}>←</Text>
              </TouchableOpacity>
              <View style={styles.headerCenter}>
                <Text style={styles.headerEmoji}>🎵</Text>
                <Text style={styles.title}>Escucha Juntos</Text>
              </View>
              <View style={styles.placeholder} />
            </View>

            {/* Status de conexión */}
            <View style={styles.statusWrapper}>
              <Animated.View 
                style={[
                  styles.statusContainer,
                  haySessionActiva && styles.statusContainerActive
                ]}
              >
                <Animated.View style={[styles.statusDot, { transform: [{ scale: pulseAnim }] }]}>
                  <View style={[styles.dot, haySessionActiva && styles.dotActive]} />
                </Animated.View>
                <Text style={styles.statusText}>
                  {haySessionActiva 
                    ? (soyDJ ? '🎧 Eres el DJ' : `🔗 Conectado con ${nombrePareja}`)
                    : '💤 Sin sesión activa'}
                </Text>
              </Animated.View>
            </View>

            {/* Si no hay sesión activa */}
            {!haySessionActiva && (
              <View style={styles.startContainer}>
                <View style={styles.heroSection}>
                  <View style={styles.heroEmojiContainer}>
                    <Animated.View style={{ opacity: glowAnim }}>
                      <Text style={styles.heroGlow}>✨</Text>
                    </Animated.View>
                    <Text style={styles.heroEmoji}>🎶</Text>
                    <Animated.View style={{ opacity: glowAnim }}>
                      <Text style={styles.heroGlow}>✨</Text>
                    </Animated.View>
                  </View>
                  <Text style={styles.heroTitle}>Música en Sincronía</Text>
                  <Text style={styles.heroSubtitle}>
                    Escuchen la misma canción al mismo tiempo, aunque estén lejos 💕
                  </Text>
                </View>

                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Pega un link de YouTube</Text>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.urlInput}
                      value={urlInput}
                      onChangeText={setUrlInput}
                      placeholder="youtube.com/watch?v=..."
                      placeholderTextColor="rgba(148, 163, 184, 0.6)"
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                    />
                    <TouchableOpacity
                      style={styles.pasteButton}
                      onPress={handlePegarURL}
                    >
                      <Text style={styles.pasteIcon}>📋</Text>
                    </TouchableOpacity>
                  </View>
                  
                  <TouchableOpacity
                    style={[styles.startButton, !urlInput.trim() && styles.startButtonDisabled]}
                    onPress={handleIniciarSesion}
                    disabled={!urlInput.trim()}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={urlInput.trim() ? ['#6366F1', '#8B5CF6'] : ['#374151', '#374151']}
                      style={styles.startButtonGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <Text style={styles.startButtonIcon}>▶️</Text>
                      <Text style={styles.startButtonText}>Iniciar Sesión</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>

                {/* Ideas de música */}
                <View style={styles.ideasContainer}>
                  <Text style={styles.ideasTitle}>💡 Ideas para escuchar juntos</Text>
                  <View style={styles.ideasGrid}>
                    <View style={styles.ideaChip}>
                      <Text style={styles.ideaEmoji}>📋</Text>
                      <Text style={styles.ideaText}>Playlist favorita</Text>
                    </View>
                    <View style={styles.ideaChip}>
                      <Text style={styles.ideaEmoji}>💕</Text>
                      <Text style={styles.ideaText}>Su canción</Text>
                    </View>
                    <View style={styles.ideaChip}>
                      <Text style={styles.ideaEmoji}>🎤</Text>
                      <Text style={styles.ideaText}>Concierto live</Text>
                    </View>
                    <View style={styles.ideaChip}>
                      <Text style={styles.ideaEmoji}>📚</Text>
                      <Text style={styles.ideaText}>Lo-fi estudio</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* Si hay sesión activa - Reproductor */}
            {haySessionActiva && (
              <Animated.View 
                style={[
                  styles.playerContainer,
                  { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
                ]}
              >
                {/* Badge de sesión */}
                <View style={styles.sessionBadge}>
                  <View style={styles.sessionBadgeInner}>
                    <Text style={styles.sessionBadgeEmoji}>
                      {sesionMusica.playlistId ? '📋' : '🎵'}
                    </Text>
                    <Text style={styles.sessionBadgeText}>
                      {sesionMusica.playlistId ? 'Playlist' : 'Video'}
                    </Text>
                    <View style={styles.sessionBadgeDivider} />
                    <Text style={styles.sessionBadgeEmoji}>🎧</Text>
                    <Text style={styles.sessionBadgeText}>
                      DJ: {soyDJ ? 'Tú' : nombrePareja}
                    </Text>
                  </View>
                </View>

                {/* Reproductor de YouTube */}
                <View style={styles.videoContainer}>
                  <View style={styles.videoFrame}>
                    <YoutubePlayer
                      ref={playerRef}
                      height={220}
                      width={width - 48}
                      videoId={sesionMusica.videoId}
                      playList={sesionMusica.playlistId}
                      play={playing}
                      onChangeState={onStateChange}
                      onReady={() => setSyncing(false)}
                      webViewProps={{
                        androidLayerType: 'hardware',
                      }}
                    />
                  </View>
                </View>

                {/* Indicador de sincronización */}
                {syncing && (
                  <View style={styles.syncingBanner}>
                    <Text style={styles.syncingText}>🔄 Sincronizando...</Text>
                  </View>
                )}

                {/* Controles y estado */}
                <View style={styles.controlsCard}>
                  {soyDJ ? (
                    <View style={styles.djControls}>
                      <Text style={styles.djIcon}>🎮</Text>
                      <View style={styles.djTextContainer}>
                        <Text style={styles.djTitle}>Tú controlas la música</Text>
                        <Text style={styles.djSubtitle}>
                          {nombrePareja} escucha contigo en tiempo real
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.listenerControls}>
                      <Text style={styles.listenerIcon}>🔗</Text>
                      <View style={styles.listenerTextContainer}>
                        <Text style={styles.listenerTitle}>Sincronizado</Text>
                        <Text style={styles.listenerSubtitle}>
                          {nombrePareja} controla la reproducción
                        </Text>
                      </View>
                    </View>
                  )}

                  {/* Corazón animado */}
                  <View style={styles.heartContainer}>
                    <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                      <Text style={styles.heartEmoji}>💕</Text>
                    </Animated.View>
                    <Text style={styles.heartText}>Escuchando juntos</Text>
                  </View>
                </View>

                {/* Botón de salir */}
                <TouchableOpacity 
                  style={styles.exitButton} 
                  onPress={handleSalir}
                  activeOpacity={0.8}
                >
                  <Text style={styles.exitButtonText}>
                    {soyDJ ? '⏹️ Terminar Sesión' : '👋 Salir de Sesión'}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* Cómo funciona */}
            <View style={styles.howItWorksCard}>
              <Text style={styles.howItWorksTitle}>¿Cómo funciona?</Text>
              <View style={styles.stepsList}>
                <View style={styles.step}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>1</Text>
                  </View>
                  <Text style={styles.stepText}>Uno de ustedes pega un link de YouTube</Text>
                </View>
                <View style={styles.step}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>2</Text>
                  </View>
                  <Text style={styles.stepText}>El DJ controla play, pause y posición</Text>
                </View>
                <View style={styles.step}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>3</Text>
                  </View>
                  <Text style={styles.stepText}>La música se sincroniza automáticamente</Text>
                </View>
                <View style={styles.step}>
                  <View style={[styles.stepNumber, styles.stepNumberHeart]}>
                    <Text style={styles.stepNumberText}>💕</Text>
                  </View>
                  <Text style={styles.stepText}>¡Escuchen juntos aunque estén lejos!</Text>
                </View>
              </View>
            </View>

            <View style={styles.bottomPadding} />
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  gradient: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 44,
  },
  statusWrapper: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  statusContainerActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  statusDot: {
    marginRight: 10,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#6B7280',
  },
  dotActive: {
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  startContainer: {
    paddingHorizontal: 20,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  heroEmojiContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  heroGlow: {
    fontSize: 28,
  },
  heroEmoji: {
    fontSize: 72,
    marginHorizontal: 8,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 24,
  },
  inputSection: {
    marginBottom: 28,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 10,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  urlInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    color: '#FFFFFF',
    fontSize: 16,
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  pasteButton: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  pasteIcon: {
    fontSize: 24,
  },
  startButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  startButtonDisabled: {
    opacity: 0.5,
  },
  startButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
  },
  startButtonIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  ideasContainer: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.25)',
  },
  ideasTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  ideasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  ideaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  ideaEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  ideaText: {
    fontSize: 13,
    color: '#E2E8F0',
    fontWeight: '500',
  },
  playerContainer: {
    paddingHorizontal: 20,
  },
  sessionBadge: {
    alignItems: 'center',
    marginBottom: 20,
  },
  sessionBadgeInner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.25)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.4)',
  },
  sessionBadgeEmoji: {
    fontSize: 18,
    marginRight: 6,
  },
  sessionBadgeText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '600',
  },
  sessionBadgeDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 12,
  },
  videoContainer: {
    marginBottom: 16,
  },
  videoFrame: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
    borderWidth: 2,
    borderColor: 'rgba(139, 92, 246, 0.4)',
  },
  syncingBanner: {
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  syncingText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  controlsCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  djControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  djIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  djTextContainer: {
    flex: 1,
  },
  djTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  djSubtitle: {
    fontSize: 14,
    color: '#94A3B8',
  },
  listenerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  listenerIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  listenerTextContainer: {
    flex: 1,
  },
  listenerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 2,
  },
  listenerSubtitle: {
    fontSize: 14,
    color: '#94A3B8',
  },
  heartContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(236, 72, 153, 0.15)',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 20,
  },
  heartEmoji: {
    fontSize: 24,
    marginRight: 10,
  },
  heartText: {
    color: '#F472B6',
    fontSize: 15,
    fontWeight: '600',
  },
  exitButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  exitButtonText: {
    color: '#FCA5A5',
    fontSize: 16,
    fontWeight: '700',
  },
  howItWorksCard: {
    margin: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  howItWorksTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  stepsList: {
    gap: 16,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  stepNumberHeart: {
    backgroundColor: 'rgba(236, 72, 153, 0.3)',
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    color: '#CBD5E1',
    fontSize: 15,
    lineHeight: 22,
  },
  bottomPadding: {
    height: 40,
  },
});
