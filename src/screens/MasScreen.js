import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

const OPCIONES = [
  { 
    id: 'metas', 
    emoji: '🎯', 
    titulo: 'Metas en Pareja', 
    descripcion: 'Ahorren juntos para sus sueños', 
    screen: 'Metas',
    color: '#6366F1',
    bgLight: '#EEF2FF',
  },
  { 
    id: 'fechas', 
    emoji: '💕', 
    titulo: 'Fechas Especiales', 
    descripcion: 'Nunca olviden un aniversario', 
    screen: 'Fechas',
    color: '#EC4899',
    bgLight: '#FDF2F8',
  },
  { 
    id: 'ruleta', 
    emoji: '🎲', 
    titulo: '¿Qué Hacemos?', 
    descripcion: 'Ruleta para decidir juntos', 
    screen: 'Ruleta',
    color: '#10B981',
    bgLight: '#ECFDF5',
  },
  { 
    id: 'escucha', 
    emoji: '🎵', 
    titulo: 'Escucha Juntos', 
    descripcion: 'Música sincronizada en tiempo real', 
    screen: 'EscuchaJuntos',
    color: '#8B5CF6',
    bgLight: '#F5F3FF',
    premium: true,
  },
  { 
    id: 'album', 
    emoji: '📸', 
    titulo: 'Nuestro Álbum', 
    descripcion: 'Fotos de sus momentos especiales', 
    screen: 'Album',
    color: '#F59E0B',
    bgLight: '#FFFBEB',
  },
  { 
    id: 'ubicacion', 
    emoji: '📍', 
    titulo: '¿Dónde Estás?', 
    descripcion: 'Ubicación en tiempo real', 
    screen: 'Ubicacion',
    color: '#EF4444',
    bgLight: '#FEF2F2',
    premium: true,
  },
  { 
    id: 'minijuegos', 
    emoji: '🎮', 
    titulo: 'Mini Juegos', 
    descripcion: '¡Jueguen juntos en tiempo real!', 
    screen: 'MiniJuegos',
    color: '#10B981',
    bgLight: '#ECFDF5',
    nuevo: true,
  },
];

export default function MasScreen({ navigation }) {
  const { pareja } = useApp();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.titulo}>✨ Más Funciones</Text>
        <Text style={styles.subtitulo}>Herramientas extra para su relación</Text>
      </View>
      
      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {OPCIONES.map((opcion, index) => (
          <TouchableOpacity
            key={opcion.id}
            style={[styles.opcionCard, { backgroundColor: opcion.bgLight }]}
            onPress={() => navigation.navigate(opcion.screen)}
            activeOpacity={0.7}
          >
            <View style={[styles.emojiContainer, { backgroundColor: opcion.color }]}>
              <Text style={styles.opcionEmoji}>{opcion.emoji}</Text>
            </View>
            <View style={styles.opcionInfo}>
              <View style={styles.titleRow}>
                <Text style={styles.opcionTitulo}>{opcion.titulo}</Text>
                {opcion.premium && (
                  <View style={styles.premiumBadge}>
                    <Text style={styles.premiumText}>✨</Text>
                  </View>
                )}
                {opcion.nuevo && (
                  <View style={[styles.premiumBadge, { backgroundColor: '#10B981' }]}>
                    <Text style={styles.premiumText}>🆕</Text>
                  </View>
                )}
              </View>
              <Text style={styles.opcionDesc}>{opcion.descripcion}</Text>
            </View>
            <View style={styles.arrowContainer}>
              <Text style={[styles.arrow, { color: opcion.color }]}>→</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Configuración */}
        <TouchableOpacity
          style={[styles.opcionCard, { backgroundColor: '#F3F4F6' }]}
          onPress={() => navigation.navigate('Config')}
          activeOpacity={0.7}
        >
          <View style={[styles.emojiContainer, { backgroundColor: '#6B7280' }]}>
            <Text style={styles.opcionEmoji}>⚙️</Text>
          </View>
          <View style={styles.opcionInfo}>
            <Text style={styles.opcionTitulo}>Configuración</Text>
            <Text style={styles.opcionDesc}>Nombres, emojis y más</Text>
          </View>
          <View style={styles.arrowContainer}>
            <Text style={[styles.arrow, { color: '#6B7280' }]}>→</Text>
          </View>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerCard}>
            <Text style={styles.footerEmoji}>💑</Text>
            <Text style={styles.footerNames}>
              {pareja.el.emoji} {pareja.el.nombre} & {pareja.ella.emoji} {pareja.ella.nombre}
            </Text>
            <View style={styles.footerDivider} />
            <Text style={styles.footerBrand}>Sincro</Text>
            <Text style={styles.footerTagline}>Sincronizando su amor ❤️</Text>
          </View>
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
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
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
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  opcionCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  emojiContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  opcionEmoji: {
    fontSize: 28,
  },
  opcionInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumBadge: {
    backgroundColor: '#6366F1',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  premiumText: {
    fontSize: 10,
    color: '#FFFFFF',
  },
  opcionTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  opcionDesc: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  arrowContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    fontSize: 20,
    fontWeight: '600',
  },
  proximamente: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginTop: 8,
    marginBottom: 16,
  },
  proximamenteTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 16,
    textAlign: 'center',
  },
  proximamenteItems: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  proximamenteItem: {
    alignItems: 'center',
    opacity: 0.5,
  },
  proximamenteEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  proximamenteText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  footer: {
    marginTop: 8,
    marginBottom: 20,
  },
  footerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  footerEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  footerNames: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  footerDivider: {
    width: 60,
    height: 3,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    marginBottom: 12,
  },
  footerBrand: {
    fontSize: 24,
    fontWeight: '800',
    color: '#6366F1',
    letterSpacing: 1,
  },
  footerTagline: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 4,
    fontWeight: '500',
  },
});
