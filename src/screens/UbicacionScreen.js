import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  Animated,
  Linking,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

export default function UbicacionScreen({ navigation }) {
  const { pareja, isPremium, ubicacionPareja, actualizarUbicacion, detenerCompartirUbicacion } = useApp();
  const [miUbicacion, setMiUbicacion] = useState(null);
  const [compartiendo, setCompartiendo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [distancia, setDistancia] = useState(null);
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const watchSubscription = useRef(null);
  
  const nombrePareja = pareja?.persona1?.nombre || pareja?.el?.nombre || 'Tu pareja';

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    return () => {
      if (watchSubscription.current) {
        watchSubscription.current.remove();
      }
      if (detenerCompartirUbicacion) {
        detenerCompartirUbicacion();
      }
    };
  }, []);

  useEffect(() => {
    if (compartiendo) {
      startPulse();
      startWatchingLocation();
    } else {
      if (watchSubscription.current) {
        watchSubscription.current.remove();
        watchSubscription.current = null;
      }
    }
  }, [compartiendo]);

  useEffect(() => {
    if (miUbicacion && ubicacionPareja) {
      calcularDistancia();
    }
  }, [miUbicacion, ubicacionPareja]);

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  };

  const startWatchingLocation = async () => {
    setLoading(true);
    
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        '📍 Permisos necesarios',
        'Para compartir tu ubicación necesitamos acceso a tu GPS.',
        [
          { text: 'Cancelar', style: 'cancel', onPress: () => setCompartiendo(false) },
          { text: 'Configuración', onPress: () => Linking.openSettings() },
        ]
      );
      if (detenerCompartirUbicacion) {
        await detenerCompartirUbicacion();
      }
      setLoading(false);
      return;
    }

    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      
      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      
      setMiUbicacion(coords);
      
      if (actualizarUbicacion) {
        actualizarUbicacion(coords);
      }

      watchSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 30000,
          distanceInterval: 50,
        },
        async (newLocation) => {
          const newCoords = {
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude,
          };
          setMiUbicacion(newCoords);
          if (actualizarUbicacion) {
            actualizarUbicacion(newCoords);
          }
        }
      );
    } catch (error) {
      Alert.alert('Error', 'No pudimos obtener tu ubicación. Intenta de nuevo.');
      setCompartiendo(false);
      if (detenerCompartirUbicacion) {
        await detenerCompartirUbicacion();
      }
    }
    
    setLoading(false);
  };

  const calcularDistancia = () => {
    if (!miUbicacion || !ubicacionPareja) return;
    
    const R = 6371;
    const dLat = (ubicacionPareja.latitude - miUbicacion.latitude) * Math.PI / 180;
    const dLon = (ubicacionPareja.longitude - miUbicacion.longitude) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(miUbicacion.latitude * Math.PI / 180) * 
      Math.cos(ubicacionPareja.latitude * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c;
    
    if (d < 1) {
      setDistancia(`${Math.round(d * 1000)} metros`);
    } else {
      setDistancia(`${d.toFixed(1)} km`);
    }
  };

  const toggleCompartir = async () => {
    if (!isPremium) {
      Alert.alert(
        '👑 Función Premium',
        'La ubicación en tiempo real es exclusiva para Premium.\n\n¿Quieres desbloquearla?',
        [
          { text: 'Ahora no', style: 'cancel' },
          { text: 'Ver Premium', onPress: () => navigation.navigate('Config') },
        ]
      );
      return;
    }
    if (compartiendo) {
      setCompartiendo(false);
      if (detenerCompartirUbicacion) {
        await detenerCompartirUbicacion();
      }
      return;
    }

    setCompartiendo(true);
  };

  const abrirMapa = () => {
    if (!ubicacionPareja) return;
    
    const url = Platform.select({
      ios: `maps://app?daddr=${ubicacionPareja.latitude},${ubicacionPareja.longitude}`,
      android: `google.navigation:q=${ubicacionPareja.latitude},${ubicacionPareja.longitude}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${ubicacionPareja.latitude},${ubicacionPareja.longitude}`,
    });
    
    Linking.openURL(url).catch(() => {
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${ubicacionPareja.latitude},${ubicacionPareja.longitude}`);
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LinearGradient colors={['#0F172A', '#1E293B', '#334155']} style={styles.gradient}>
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Text style={styles.backIcon}>←</Text>
              </TouchableOpacity>
              <View style={styles.headerCenter}>
                <Text style={styles.headerEmoji}>📍</Text>
                <Text style={styles.title}>¿Dónde Estás?</Text>
              </View>
              <View style={styles.placeholder} />
            </View>

            {/* Premium Badge */}
            <View style={styles.premiumBadgeContainer}>
              <LinearGradient
                colors={['rgba(139, 92, 246, 0.2)', 'rgba(236, 72, 153, 0.2)']}
                style={styles.premiumBadge}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.premiumBadgeEmoji}>👑</Text>
                <Text style={styles.premiumBadgeText}>Función Premium</Text>
              </LinearGradient>
            </View>

            {/* Mi ubicación */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardEmoji}>👤</Text>
                <Text style={styles.cardTitle}>Tu ubicación</Text>
              </View>
              
              <View style={styles.cardContent}>
                <Animated.View 
                  style={[
                    styles.locationCircle,
                    compartiendo && styles.locationCircleActive,
                    compartiendo && { transform: [{ scale: pulseAnim }] }
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator size="large" color="#6366F1" />
                  ) : (
                    <Text style={styles.locationEmoji}>📍</Text>
                  )}
                </Animated.View>
                
                <View style={[styles.statusBadge, compartiendo && styles.statusBadgeActive]}>
                  <View style={[styles.statusDot, compartiendo && styles.statusDotActive]} />
                  <Text style={[styles.statusText, compartiendo && styles.statusTextActive]}>
                    {compartiendo ? 'Compartiendo' : 'No compartiendo'}
                  </Text>
                </View>
                
                <TouchableOpacity
                  style={styles.shareButton}
                  onPress={toggleCompartir}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={compartiendo ? ['#EF4444', '#DC2626'] : ['#6366F1', '#8B5CF6']}
                    style={styles.shareButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.shareButtonIcon}>{compartiendo ? '⏹️' : '▶️'}</Text>
                    <Text style={styles.shareButtonText}>
                      {compartiendo ? 'Dejar de compartir' : 'Compartir ubicación'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>

            {/* Ubicación de pareja */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardEmoji}>💕</Text>
                <Text style={styles.cardTitle}>Ubicación de {nombrePareja}</Text>
              </View>
              
              <View style={styles.cardContent}>
                {ubicacionPareja ? (
                  <>
                    <View style={[styles.locationCircle, styles.locationCirclePartner]}>
                      <Text style={styles.locationEmoji}>💑</Text>
                    </View>
                    
                    <View style={[styles.statusBadge, styles.statusBadgeActive]}>
                      <View style={styles.statusDotActive} />
                      <Text style={styles.statusTextActive}>En línea</Text>
                    </View>
                    
                    {distancia && (
                      <View style={styles.distanciaContainer}>
                        <Text style={styles.distanciaLabel}>Están a</Text>
                        <Text style={styles.distanciaValue}>{distancia}</Text>
                        <Text style={styles.distanciaLabel}>de distancia</Text>
                      </View>
                    )}
                    
                    <TouchableOpacity style={styles.mapButton} onPress={abrirMapa} activeOpacity={0.8}>
                      <Text style={styles.mapButtonIcon}>🗺️</Text>
                      <Text style={styles.mapButtonText}>Cómo llegar</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <View style={[styles.locationCircle, styles.locationCircleInactive]}>
                      <Text style={styles.locationEmoji}>❓</Text>
                    </View>
                    
                    <View style={styles.statusBadge}>
                      <View style={styles.statusDot} />
                      <Text style={styles.statusText}>Sin conexión</Text>
                    </View>
                    
                    <Text style={styles.hint}>{nombrePareja} no está compartiendo su ubicación</Text>
                  </>
                )}
              </View>
            </View>

            {/* Info de seguridad */}
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>🔒 Privacidad y Seguridad</Text>
              <View style={styles.infoItem}>
                <Text style={styles.infoCheck}>✓</Text>
                <Text style={styles.infoText}>Solo tu pareja puede ver tu ubicación</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoCheck}>✓</Text>
                <Text style={styles.infoText}>Puedes dejar de compartir en cualquier momento</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoCheck}>✓</Text>
                <Text style={styles.infoText}>La ubicación se actualiza cada 30 segundos</Text>
              </View>
            </View>

            <View style={{ height: 40 }} />
          </ScrollView>
        </Animated.View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  gradient: { flex: 1 },
  content: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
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
  backIcon: { fontSize: 20, color: '#FFFFFF', fontWeight: '600' },
  headerCenter: { flexDirection: 'row', alignItems: 'center' },
  headerEmoji: { fontSize: 24, marginRight: 8 },
  title: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  placeholder: { width: 44 },
  premiumBadgeContainer: { alignItems: 'center', marginBottom: 20 },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  premiumBadgeEmoji: { fontSize: 16, marginRight: 6 },
  premiumBadgeText: { color: '#C4B5FD', fontSize: 13, fontWeight: '600' },
  card: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  cardEmoji: { fontSize: 20, marginRight: 10 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  cardContent: { padding: 24, alignItems: 'center' },
  locationCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  locationCircleActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.5)',
  },
  locationCirclePartner: {
    backgroundColor: 'rgba(236, 72, 153, 0.15)',
    borderColor: 'rgba(236, 72, 153, 0.4)',
  },
  locationCircleInactive: {
    backgroundColor: 'rgba(107, 114, 128, 0.15)',
    borderColor: 'rgba(107, 114, 128, 0.3)',
  },
  locationEmoji: { fontSize: 48 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(107, 114, 128, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  statusBadgeActive: { backgroundColor: 'rgba(16, 185, 129, 0.2)' },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6B7280',
    marginRight: 8,
  },
  statusDotActive: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 8,
  },
  statusText: { color: '#9CA3AF', fontSize: 14, fontWeight: '600' },
  statusTextActive: { color: '#10B981' },
  shareButton: { borderRadius: 16, overflow: 'hidden', width: '100%' },
  shareButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  shareButtonIcon: { fontSize: 18, marginRight: 10 },
  shareButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  distanciaContainer: { alignItems: 'center', marginBottom: 20 },
  distanciaLabel: { color: '#94A3B8', fontSize: 14 },
  distanciaValue: { color: '#FFFFFF', fontSize: 32, fontWeight: '800', marginVertical: 4 },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  mapButtonIcon: { fontSize: 20, marginRight: 10 },
  mapButtonText: { color: '#10B981', fontSize: 16, fontWeight: '700' },
  hint: { fontSize: 14, color: '#9CA3AF', textAlign: 'center', lineHeight: 20 },
  infoCard: {
    marginHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  infoTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginBottom: 16, textAlign: 'center' },
  infoItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  infoCheck: { fontSize: 16, color: '#10B981', marginRight: 12, width: 24, textAlign: 'center' },
  infoText: { flex: 1, color: '#94A3B8', fontSize: 14, lineHeight: 20 },
});
