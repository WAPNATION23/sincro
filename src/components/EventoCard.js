import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';

const COLORES_TIPO = {
  el: { bg: '#DBEAFE', text: '#1D4ED8', label: 'Él' },
  ella: { bg: '#FCE7F3', text: '#BE185D', label: 'Ella' },
  casa: { bg: '#D1FAE5', text: '#047857', label: 'Casa' },
  ambos: { bg: '#E0E7FF', text: '#4338CA', label: 'Ambos' },
};

export default function EventoCard({ evento, compact = false }) {
  const { pareja } = useApp();
  const colorInfo = COLORES_TIPO[evento.tipo] || COLORES_TIPO.ambos;

  const formatearFecha = (fecha) => {
    const date = new Date(fecha + 'T00:00:00');
    const opciones = { weekday: 'short', day: 'numeric', month: 'short' };
    return date.toLocaleDateString('es-ES', opciones);
  };

  if (compact) {
    return (
      <View style={[styles.compactContainer, { borderLeftColor: colorInfo.text }]}>
        <Text style={styles.compactTitulo} numberOfLines={1}>{evento.titulo}</Text>
        <Text style={styles.compactFecha}>{formatearFecha(evento.fecha)} • {evento.hora}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.badge, { backgroundColor: colorInfo.bg }]}>
        <Text style={[styles.badgeText, { color: colorInfo.text }]}>
          {colorInfo.label}
        </Text>
      </View>
      <View style={styles.contenido}>
        <Text style={styles.titulo}>{evento.titulo}</Text>
        <Text style={styles.fecha}>{formatearFecha(evento.fecha)} • {evento.hora}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  contenido: {
    flex: 1,
  },
  titulo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  fecha: {
    fontSize: 13,
    color: '#6B7280',
  },
  // Compact styles
  compactContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    borderLeftWidth: 4,
  },
  compactTitulo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  compactFecha: {
    fontSize: 12,
    color: '#6B7280',
  },
});
