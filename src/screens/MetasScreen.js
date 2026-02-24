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

const ICONOS_METAS = ['🏠', '✈️', '🚗', '💍', '👶', '🎓', '💻', '🏋️', '🎯', '💰', '🎁', '❤️'];

export default function MetasScreen() {
  const { metas, agregarMeta, actualizarProgresoMeta, eliminarMeta, pareja } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [nuevaMeta, setNuevaMeta] = useState({
    titulo: '',
    montoObjetivo: '',
    icono: '🎯',
  });
  // Estado para modal de aportación (reemplaza Alert.prompt que no funciona en Android)
  const [aportacionModal, setAportacionModal] = useState({ visible: false, meta: null, quien: null });
  const [montoAportacion, setMontoAportacion] = useState('');

  const handleAgregar = () => {
    if (!nuevaMeta.titulo.trim() || !nuevaMeta.montoObjetivo) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }
    agregarMeta(nuevaMeta.titulo, parseFloat(nuevaMeta.montoObjetivo), nuevaMeta.icono);
    setNuevaMeta({ titulo: '', montoObjetivo: '', icono: '🎯' });
    setModalVisible(false);
  };

  const handleAportacion = (meta, quien) => {
    setMontoAportacion('');
    setAportacionModal({ visible: true, meta, quien });
  };

  const confirmarAportacion = () => {
    const { meta, quien } = aportacionModal;
    if (montoAportacion && !isNaN(parseFloat(montoAportacion))) {
      actualizarProgresoMeta(meta.id, quien, parseFloat(montoAportacion));
    }
    setAportacionModal({ visible: false, meta: null, quien: null });
    setMontoAportacion('');
  };

  const calcularProgreso = (meta) => {
    const total = (meta.aportacionEl || 0) + (meta.aportacionElla || 0);
    return Math.min((total / meta.montoObjetivo) * 100, 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>🎯 Metas en Pareja</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.addButtonText}>+ Nueva</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {(!metas || metas.length === 0) ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎯</Text>
            <Text style={styles.emptyText}>¡Creen metas juntos!</Text>
            <Text style={styles.emptySubtext}>Viajes, casa, ahorro...</Text>
          </View>
        ) : (
          metas.map((meta) => {
            const progreso = calcularProgreso(meta);
            const total = (meta.aportacionEl || 0) + (meta.aportacionElla || 0);
            const completada = progreso >= 100;

            return (
              <View key={meta.id} style={[styles.metaCard, completada && styles.metaCompletada]}>
                <View style={styles.metaHeader}>
                  <Text style={styles.metaIcono}>{meta.icono}</Text>
                  <View style={styles.metaInfo}>
                    <Text style={styles.metaTitulo}>{meta.titulo}</Text>
                    <Text style={styles.metaMonto}>
                      ${total.toLocaleString()} / ${meta.montoObjetivo.toLocaleString()}
                    </Text>
                  </View>
                  {completada && <Text style={styles.checkmark}>✅</Text>}
                </View>

                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${progreso}%` }]} />
                  </View>
                  <Text style={styles.progressText}>{Math.round(progreso)}%</Text>
                </View>

                <View style={styles.aportaciones}>
                  <View style={styles.aportacionItem}>
                    <Text style={styles.aportacionNombre}>{pareja.el.emoji} {pareja.el.nombre}</Text>
                    <Text style={styles.aportacionMonto}>${(meta.aportacionEl || 0).toLocaleString()}</Text>
                    <TouchableOpacity
                      style={styles.aportarBtn}
                      onPress={() => handleAportacion(meta, 'el')}
                    >
                      <Text style={styles.aportarBtnText}>+ Aportar</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.aportacionItem}>
                    <Text style={styles.aportacionNombre}>{pareja.ella.emoji} {pareja.ella.nombre}</Text>
                    <Text style={styles.aportacionMonto}>${(meta.aportacionElla || 0).toLocaleString()}</Text>
                    <TouchableOpacity
                      style={[styles.aportarBtn, { backgroundColor: '#EC4899' }]}
                      onPress={() => handleAportacion(meta, 'ella')}
                    >
                      <Text style={styles.aportarBtnText}>+ Aportar</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => Alert.alert(
                    'Eliminar meta',
                    `¿Seguro que quieren eliminar "${meta.titulo}"?`,
                    [
                      { text: 'Cancelar', style: 'cancel' },
                      { text: 'Eliminar', style: 'destructive', onPress: () => eliminarMeta(meta.id) }
                    ]
                  )}
                >
                  <Text style={styles.deleteBtnText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Modal Nueva Meta */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>🎯 Nueva Meta</Text>

            <TextInput
              style={styles.input}
              placeholder="¿Qué quieren lograr?"
              value={nuevaMeta.titulo}
              onChangeText={(t) => setNuevaMeta({ ...nuevaMeta, titulo: t })}
              placeholderTextColor="#9CA3AF"
            />

            <TextInput
              style={styles.input}
              placeholder="Monto objetivo ($)"
              value={nuevaMeta.montoObjetivo}
              onChangeText={(t) => setNuevaMeta({ ...nuevaMeta, montoObjetivo: t })}
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.iconosLabel}>Icono:</Text>
            <View style={styles.iconosGrid}>
              {ICONOS_METAS.map((icono) => (
                <TouchableOpacity
                  key={icono}
                  style={[
                    styles.iconoOption,
                    nuevaMeta.icono === icono && styles.iconoSelected,
                  ]}
                  onPress={() => setNuevaMeta({ ...nuevaMeta, icono })}
                >
                  <Text style={styles.iconoText}>{icono}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleAgregar}>
                <Text style={styles.saveBtnText}>Crear Meta</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Aportación (reemplaza Alert.prompt que crashea en Android) */}
      <Modal visible={aportacionModal.visible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>
              💰 Aportación de {aportacionModal.quien === 'el' ? pareja.el.nombre : pareja.ella?.nombre}
            </Text>
            <Text style={{ color: '#6B7280', marginBottom: 12, textAlign: 'center' }}>
              {`¿Cuánto aporta para "${aportacionModal.meta?.titulo || ''}"?`}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Monto ($)"
              value={montoAportacion}
              onChangeText={setMontoAportacion}
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => {
                  setAportacionModal({ visible: false, meta: null, quien: null });
                  setMontoAportacion('');
                }}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={confirmarAportacion}>
                <Text style={styles.saveBtnText}>Aportar</Text>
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
    backgroundColor: '#F3F4F6',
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
    backgroundColor: '#6366F1',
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
    paddingTop: 100,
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
  metaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  metaCompletada: {
    borderWidth: 2,
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  metaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  metaIcono: {
    fontSize: 40,
    marginRight: 12,
  },
  metaInfo: {
    flex: 1,
  },
  metaTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  metaMonto: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  checkmark: {
    fontSize: 24,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressBar: {
    flex: 1,
    height: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    marginRight: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6366F1',
    borderRadius: 6,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
    width: 45,
    textAlign: 'right',
  },
  aportaciones: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  aportacionItem: {
    flex: 1,
    alignItems: 'center',
    padding: 8,
  },
  aportacionNombre: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  aportacionMonto: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  aportarBtn: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  aportarBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    padding: 4,
  },
  deleteBtnText: {
    fontSize: 16,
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
  },
  modalTitulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 12,
    color: '#1F2937',
  },
  iconosLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  iconosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  iconoOption: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    margin: 4,
    backgroundColor: '#F3F4F6',
  },
  iconoSelected: {
    backgroundColor: '#6366F1',
  },
  iconoText: {
    fontSize: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
    backgroundColor: '#6366F1',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
