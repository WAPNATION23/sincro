import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';

export default function GastoItem({ gasto }) {
  const { pareja } = useApp();
  const pagador = gasto.pagadoPor === 'el' ? pareja.el : pareja.ella;

  return (
    <View style={styles.container}>
      <View style={styles.iconoContainer}>
        <Text style={styles.icono}>{gasto.icono}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.concepto}>{gasto.concepto}</Text>
        <Text style={styles.pagador}>Pagó: {pagador.nombre}</Text>
      </View>
      <Text style={styles.monto}>${gasto.monto.toLocaleString()}</Text>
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
  iconoContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icono: {
    fontSize: 22,
  },
  info: {
    flex: 1,
  },
  concepto: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  pagador: {
    fontSize: 13,
    color: '#6B7280',
  },
  monto: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
});
