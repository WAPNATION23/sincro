import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

const TIPOS_FECHA = [
  { id: 'aniversario', emoji: '💍', nombre: 'Aniversario' },
  { id: 'cumple_el', emoji: '🎂', nombre: 'Su cumpleaños' },
  { id: 'cumple_ella', emoji: '🎂', nombre: 'Mi cumpleaños' },
  { id: 'primera_cita', emoji: '💕', nombre: 'Primera cita' },
  { id: 'primer_beso', emoji: '💋', nombre: 'Primer beso' },
  { id: 'viaje', emoji: '✈️', nombre: 'Viaje especial' },
  { id: 'compromiso', emoji: '💎', nombre: 'Compromiso' },
  { id: 'boda', emoji: '👰', nombre: 'Boda' },
  { id: 'otro', emoji: '⭐', nombre: 'Otro momento' },
];

export default function FechasScreen() {
  const { fechasEspeciales, agregarFechaEspecial, eliminarFechaEspecial, pareja } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [nuevaFecha, setNuevaFecha] = useState({
    tipo: 'aniversario',
    titulo: '',
    fecha: '',
    notas: '',
  });

  const handleAgregar = () => {
    if (!nuevaFecha.fecha) {
      Alert.alert('Error', 'Selecciona una fecha');
      return;
    }
    
    const tipoInfo = TIPOS_FECHA.find(t => t.id === nuevaFecha.tipo);
    agregarFechaEspecial({
      ...nuevaFecha,
      emoji: tipoInfo?.emoji || '⭐',
      nombreTipo: tipoInfo?.nombre || 'Fecha especial',
    });
    
    setNuevaFecha({ tipo: 'aniversario', titulo: '', fecha: '', notas: '' });
    setModalVisible(false);
  };

  const calcularDiasRestantes = (fecha) => {
    const hoy = new Date();
    const [year, month, day] = fecha.split('-').map(Number);
    
    // Próxima ocurrencia
    let proximaFecha = new Date(hoy.getFullYear(), month - 1, day);
    if (proximaFecha < hoy) {
      proximaFecha = new Date(hoy.getFullYear() + 1, month - 1, day);
    }
    
    const diffTime = proximaFecha - hoy;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  const calcularAnios = (fecha) => {
    const hoy = new Date();
    const [year] = fecha.split('-').map(Number);
    return hoy.getFullYear() - year;
  };

  const formatearFecha = (fecha) => {
    const [year, month, day] = fecha.split('-');
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${parseInt(day)} de ${meses[parseInt(month) - 1]}`;
  };

  // Ordenar por días restantes
  const fechasOrdenadas = [...(fechasEspeciales || [])].sort((a, b) => {
    return calcularDiasRestantes(a.fecha) - calcularDiasRestantes(b.fecha);
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>💕 Fechas Especiales</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.addButtonText}>+ Nueva</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {(!fechasEspeciales || fechasEspeciales.length === 0) ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>💕</Text>
            <Text style={styles.emptyText}>Guarden sus fechas especiales</Text>
            <Text style={styles.emptySubtext}>Aniversarios, cumpleaños, momentos...</Text>
          </View>
        ) : (
          fechasOrdenadas.map((fecha) => {
            const diasRestantes = calcularDiasRestantes(fecha.fecha);
            const anios = calcularAnios(fecha.fecha);
            const esHoy = diasRestantes === 0;
            const esPronto = diasRestantes <= 7 && diasRestantes > 0;

            return (
              <View 
                key={fecha.id} 
                style={[
                  styles.fechaCard,
                  esHoy && styles.fechaHoy,
                  esPronto && styles.fechaPronto,
                ]}
              >
                <View style={styles.fechaEmoji}>
                  <Text style={styles.emojiText}>{fecha.emoji}</Text>
                </View>
                
                <View style={styles.fechaInfo}>
                  <Text style={styles.fechaTipo}>{fecha.nombreTipo}</Text>
                  {fecha.titulo && (
                    <Text style={styles.fechaTitulo}>{fecha.titulo}</Text>
                  )}
                  <Text style={styles.fechaDate}>{formatearFecha(fecha.fecha)}</Text>
                  {fecha.notas && (
                    <Text style={styles.fechaNotas}>{fecha.notas}</Text>
                  )}
                </View>

                <View style={styles.countdown}>
                  {esHoy ? (
                    <>
                      <Text style={styles.countdownHoy}>¡HOY!</Text>
                      <Text style={styles.countdownAnios}>{anios} años 💕</Text>
                    </>
                  ) : (
                    <>
                      <Text style={[styles.countdownDias, esPronto && styles.countdownPronto]}>
                        {diasRestantes}
                      </Text>
                      <Text style={styles.countdownLabel}>días</Text>
                      {anios > 0 && (
                        <Text style={styles.countdownAnios}>Cumplirán {anios + 1}</Text>
                      )}
                    </>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => Alert.alert(
                    'Eliminar fecha',
                    '¿Seguro que quieren eliminar esta fecha especial?',
                    [
                      { text: 'Cancelar', style: 'cancel' },
                      { text: 'Eliminar', style: 'destructive', onPress: () => eliminarFechaEspecial(fecha.id) }
                    ]
                  )}
                >
                  <Text style={styles.deleteBtnText}>×</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}

        {/* Contador de amor */}
        {fechasEspeciales && fechasEspeciales.length > 0 && (
          <View style={styles.loveCounter}>
            <Text style={styles.loveCounterEmoji}>💑</Text>
            <Text style={styles.loveCounterText}>
              {pareja.el.nombre} & {pareja.ella.nombre}
            </Text>
            <Text style={styles.loveCounterSubtext}>
              Guardando sus momentos especiales ❤️
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Modal Nueva Fecha */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>💕 Nueva Fecha Especial</Text>

            <Text style={styles.label}>Tipo de fecha:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tiposScroll}>
              {TIPOS_FECHA.map((tipo) => (
                <TouchableOpacity
                  key={tipo.id}
                  style={[
                    styles.tipoBtn,
                    nuevaFecha.tipo === tipo.id && styles.tipoBtnActivo,
                  ]}
                  onPress={() => setNuevaFecha({ ...nuevaFecha, tipo: tipo.id })}
                >
                  <Text style={styles.tipoEmoji}>{tipo.emoji}</Text>
                  <Text style={[
                    styles.tipoText,
                    nuevaFecha.tipo === tipo.id && styles.tipoTextActivo,
                  ]}>
                    {tipo.nombre}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Fecha (YYYY-MM-DD):</Text>
            <TextInput
              style={styles.input}
              placeholder="2024-02-14"
              value={nuevaFecha.fecha}
              onChangeText={(t) => setNuevaFecha({ ...nuevaFecha, fecha: t })}
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.label}>Título (opcional):</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Nuestra boda en la playa"
              value={nuevaFecha.titulo}
              onChangeText={(t) => setNuevaFecha({ ...nuevaFecha, titulo: t })}
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.label}>Notas (opcional):</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Notas especiales sobre esta fecha..."
              value={nuevaFecha.notas}
              onChangeText={(t) => setNuevaFecha({ ...nuevaFecha, notas: t })}
              placeholderTextColor="#9CA3AF"
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleAgregar}>
                <Text style={styles.saveBtnText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDF2F8',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  addButton: {
    backgroundColor: '#EC4899',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyEmoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  fechaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  fechaHoy: {
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  fechaPronto: {
    borderWidth: 2,
    borderColor: '#EC4899',
  },
  fechaEmoji: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FDF2F8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  emojiText: {
    fontSize: 24,
  },
  fechaInfo: {
    flex: 1,
  },
  fechaTipo: {
    fontSize: 12,
    color: '#EC4899',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  fechaTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 2,
  },
  fechaDate: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  fechaNotas: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
    fontStyle: 'italic',
  },
  countdown: {
    alignItems: 'center',
    minWidth: 60,
  },
  countdownDias: {
    fontSize: 28,
    fontWeight: '700',
    color: '#6366F1',
  },
  countdownPronto: {
    color: '#EC4899',
  },
  countdownLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  countdownHoy: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F59E0B',
  },
  countdownAnios: {
    fontSize: 10,
    color: '#EC4899',
    marginTop: 2,
  },
  deleteBtn: {
    position: 'absolute',
    top: 4,
    right: 8,
    padding: 4,
  },
  deleteBtnText: {
    fontSize: 20,
    color: '#9CA3AF',
  },
  loveCounter: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  loveCounterEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  loveCounterText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#EC4899',
  },
  loveCounterSubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    maxHeight: '80%',
  },
  modalTitulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 12,
  },
  tiposScroll: {
    maxHeight: 110,
  },
  tipoBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    marginRight: 10,
    minWidth: 90,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  tipoBtnActivo: {
    backgroundColor: '#FDF2F8',
    borderColor: '#EC4899',
  },
  tipoEmoji: {
    fontSize: 32,
    marginBottom: 6,
  },
  tipoText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  tipoTextActivo: {
    color: '#EC4899',
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F2937',
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  modalBtn: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
  },
  cancelBtnText: {
    color: '#6B7280',
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: '#EC4899',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
