import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const ESTADOS = {
  verde: {
    color: '#10B981',
    gradiente: ['#34D399', '#10B981'],
    emoji: '😊',
    titulo: '¡Genial!',
    descripcion: 'Todo bien, disponible para ti 💕',
    mensajePareja: 'está de buen humor',
  },
  amarillo: {
    color: '#F59E0B',
    gradiente: ['#FBBF24', '#F59E0B'],
    emoji: '😐',
    titulo: 'Regular',
    descripcion: 'Dame un poco de espacio',
    mensajePareja: 'necesita un poco de espacio',
  },
  rojo: {
    color: '#EF4444',
    gradiente: ['#F87171', '#EF4444'],
    emoji: '😔',
    titulo: 'Mal día',
    descripcion: 'Necesito tu apoyo hoy',
    mensajePareja: 'te necesita hoy',
  },
};

export default function SemaforoEmocional() {
  const { pareja, estadoEmocional, cambiarEstadoEmocional } = useApp();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const renderEstadoCard = (quien, nombre, emoji) => {
    const estadoActual = estadoEmocional[quien];
    const infoEstado = ESTADOS[estadoActual] || ESTADOS.verde;

    return (
      <View style={styles.personaCard}>
        {/* Header con nombre */}
        <View style={styles.personaHeader}>
          <Text style={styles.personaEmoji}>{emoji}</Text>
          <Text style={styles.personaNombre}>{nombre}</Text>
        </View>

        {/* Estado actual con gradiente */}
        {estadoActual && (
          <LinearGradient
            colors={infoEstado.gradiente}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.estadoActualCard}
          >
            <Text style={styles.estadoEmoji}>{infoEstado.emoji}</Text>
            <View style={styles.estadoTextos}>
              <Text style={styles.estadoTitulo}>{infoEstado.titulo}</Text>
              <Text style={styles.estadoDescripcion}>{infoEstado.descripcion}</Text>
            </View>
          </LinearGradient>
        )}

        {/* Botones de selección */}
        <View style={styles.botonesContainer}>
          {Object.entries(ESTADOS).map(([key, estado]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.botonEstado,
                { backgroundColor: estado.color + '20' },
                estadoActual === key && styles.botonActivo,
                estadoActual === key && { borderColor: estado.color },
              ]}
              onPress={() => cambiarEstadoEmocional(quien, key)}
              activeOpacity={0.7}
            >
              <View 
                style={[
                  styles.botonCirculo,
                  { backgroundColor: estado.color },
                  estadoActual === key && styles.botonCirculoActivo,
                ]}
              >
                <Text style={styles.botonEmoji}>{estado.emoji}</Text>
              </View>
              <Text style={[
                styles.botonLabel,
                { color: estado.color },
                estadoActual === key && styles.botonLabelActivo,
              ]}>
                {estado.titulo}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  // Mensaje de la pareja
  const renderMensajePareja = () => {
    const estadoEl = estadoEmocional.el;
    const estadoElla = estadoEmocional.ella;
    
    if (!estadoEl && !estadoElla) return null;

    const mensajes = [];
    if (estadoEl && ESTADOS[estadoEl]) {
      mensajes.push(`${pareja.el.emoji} ${pareja.el.nombre} ${ESTADOS[estadoEl].mensajePareja}`);
    }
    if (estadoElla && ESTADOS[estadoElla]) {
      mensajes.push(`${pareja.ella.emoji} ${pareja.ella.nombre} ${ESTADOS[estadoElla].mensajePareja}`);
    }

    if (mensajes.length === 0) return null;

    return (
      <View style={styles.mensajePareja}>
        <Text style={styles.mensajeParejaIcon}>💝</Text>
        <Text style={styles.mensajeParejaTexto}>
          {mensajes.join(' • ')}
        </Text>
      </View>
    );
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
      {/* Header del componente */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerEmoji}>💚</Text>
          <View>
            <Text style={styles.titulo}>Semáforo Emocional</Text>
            <Text style={styles.subtitulo}>¿Cómo se sienten hoy?</Text>
          </View>
        </View>
        <View style={styles.heartsContainer}>
          <Text style={styles.heartIcon}>💕</Text>
        </View>
      </View>

      {/* Mensaje de cómo está la pareja */}
      {renderMensajePareja()}

      {/* Semáforos de cada persona */}
      <View style={styles.semaforosWrapper}>
        {renderEstadoCard('el', pareja.el.nombre, pareja.el.emoji)}
        {renderEstadoCard('ella', pareja.ella.nombre, pareja.ella.emoji)}
      </View>

      {/* Tip de amor */}
      <View style={styles.tipContainer}>
        <Text style={styles.tipIcon}>💡</Text>
        <Text style={styles.tipText}>
          Actualiza tu estado para que tu pareja sepa cómo te sientes
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerEmoji: {
    fontSize: 28,
  },
  titulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  subtitulo: {
    fontSize: 13,
    color: '#6B7280',
  },
  heartsContainer: {
    flexDirection: 'row',
  },
  heartIcon: {
    fontSize: 24,
  },
  mensajePareja: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F8',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  mensajeParejaIcon: {
    fontSize: 20,
  },
  mensajeParejaTexto: {
    flex: 1,
    fontSize: 13,
    color: '#BE185D',
    fontWeight: '500',
  },
  semaforosWrapper: {
    gap: 16,
  },
  personaCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
  },
  personaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  personaEmoji: {
    fontSize: 24,
  },
  personaNombre: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
  },
  estadoActualCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    gap: 12,
  },
  estadoEmoji: {
    fontSize: 32,
  },
  estadoTextos: {
    flex: 1,
  },
  estadoTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  estadoDescripcion: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 2,
  },
  botonesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  botonEstado: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  botonActivo: {
    borderWidth: 2,
  },
  botonCirculo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  botonCirculoActivo: {
    transform: [{ scale: 1.1 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  botonEmoji: {
    fontSize: 20,
  },
  botonLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  botonLabelActivo: {
    fontWeight: '700',
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    gap: 8,
  },
  tipIcon: {
    fontSize: 16,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    fontWeight: '500',
  },
  check: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
