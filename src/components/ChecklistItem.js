import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function ChecklistItem({ item, onToggle }) {
  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={() => onToggle(item.id)}
      activeOpacity={0.7}
    >
      <View style={[
        styles.checkbox,
        item.completado && styles.checkboxActivo
      ]}>
        {item.completado ? (
          <Text style={{color: '#FFFFFF', fontSize: 14, fontWeight: 'bold'}}>✓</Text>
        ) : (
          <Text style={{color: '#D1D5DB', fontSize: 14}}>○</Text>
        )}
      </View>
      <Text style={[
        styles.nombre,
        item.completado && styles.nombreTachado
      ]}>
        {item.nombre}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  checkboxActivo: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  nombre: {
    fontSize: 16,
    color: '#1F2937',
    flex: 1,
  },
  nombreTachado: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
});
