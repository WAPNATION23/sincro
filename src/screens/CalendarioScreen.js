import React, { useState } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  Modal,
  TextInput,
  StyleSheet,
  Platform,
  Alert
} from 'react-native';
import { useApp } from '../context/AppContext';
import EventoCard from '../components/EventoCard';

const TIPOS_EVENTO = [
  { key: 'el', label: 'Él', color: '#3B82F6' },
  { key: 'ella', label: 'Ella', color: '#EC4899' },
  { key: 'casa', label: 'Casa', color: '#10B981' },
  { key: 'ambos', label: 'Ambos', color: '#6366F1' },
];

export default function CalendarioScreen() {
  const { eventos, pareja, agregarEvento, eliminarEvento } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [nuevoEvento, setNuevoEvento] = useState({
    titulo: '',
    fecha: new Date().toISOString().split('T')[0],
    hora: '12:00',
    tipo: 'ambos',
  });

  const eventosOrdenados = [...eventos].sort((a, b) => 
    a.fecha.localeCompare(b.fecha)
  );

  const handleAgregar = () => {
    if (nuevoEvento.titulo.trim()) {
      agregarEvento(
        nuevoEvento.titulo.trim(),
        nuevoEvento.fecha,
        nuevoEvento.hora,
        nuevoEvento.tipo
      );
      setNuevoEvento({
        titulo: '',
        fecha: new Date().toISOString().split('T')[0],
        hora: '12:00',
        tipo: 'ambos',
      });
      setModalVisible(false);
    }
  };

  const handleEliminar = (id, titulo) => {
    Alert.alert(
      'Eliminar evento',
      `¿Eliminar "${titulo}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => eliminarEvento(id) }
      ]
    );
  };

  const renderHeader = () => (
    <>
      <View style={styles.header}>
        <Text style={styles.titulo}>📅 Calendario</Text>
        <Text style={styles.subtitulo}>Eventos de {pareja.el.nombre} & {pareja.ella.nombre}</Text>
      </View>

      <View style={styles.leyendaContainer}>
        {TIPOS_EVENTO.map(tipo => (
          <View key={tipo.key} style={styles.leyendaItem}>
            <View style={[styles.leyendaDot, { backgroundColor: tipo.color }]} />
            <Text style={styles.leyendaText}>
              {tipo.key === 'el' ? pareja.el.nombre : 
               tipo.key === 'ella' ? pareja.ella.nombre : tipo.label}
            </Text>
          </View>
        ))}
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={eventosOrdenados}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity 
            onLongPress={() => handleEliminar(item.id, item.titulo)}
            delayLongPress={500}
          >
            <EventoCard evento={item} />
          </TouchableOpacity>
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📅</Text>
            <Text style={styles.emptyText}>No hay eventos</Text>
            <Text style={styles.emptySubtext}>Toca el + para agregar uno</Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 100 }} />}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB para agregar */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Modal para nuevo evento */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Nuevo Evento</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Título del evento</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Cita médico, Cumpleaños..."
              value={nuevoEvento.titulo}
              onChangeText={text => setNuevoEvento(prev => ({ ...prev, titulo: text }))}
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.inputLabel}>Fecha</Text>
            <TextInput
              style={styles.input}
              placeholder="AAAA-MM-DD"
              value={nuevoEvento.fecha}
              onChangeText={text => setNuevoEvento(prev => ({ ...prev, fecha: text }))}
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.inputLabel}>Hora</Text>
            <TextInput
              style={styles.input}
              placeholder="HH:MM"
              value={nuevoEvento.hora}
              onChangeText={text => setNuevoEvento(prev => ({ ...prev, hora: text }))}
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.inputLabel}>¿Para quién es?</Text>
            <View style={styles.tiposContainer}>
              {TIPOS_EVENTO.map(tipo => (
                <TouchableOpacity
                  key={tipo.key}
                  style={[
                    styles.tipoBtn,
                    nuevoEvento.tipo === tipo.key && { backgroundColor: tipo.color }
                  ]}
                  onPress={() => setNuevoEvento(prev => ({ ...prev, tipo: tipo.key }))}
                >
                  <Text style={[
                    styles.tipoBtnText,
                    nuevoEvento.tipo === tipo.key && styles.tipoBtnTextActivo
                  ]}>
                    {tipo.key === 'el' ? pareja.el.nombre : 
                     tipo.key === 'ella' ? pareja.ella.nombre : tipo.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={styles.guardarBtn}
              onPress={handleAgregar}
            >
              <Text style={styles.guardarBtnText}>Agregar Evento</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#6366F1',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 16,
  },
  titulo: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitulo: {
    fontSize: 16,
    color: '#E0E7FF',
  },
  leyendaContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
  },
  leyendaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  leyendaDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  leyendaText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '300',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitulo: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
  },
  closeBtn: {
    fontSize: 24,
    color: '#6B7280',
    padding: 4,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F2937',
  },
  tiposContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tipoBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  tipoBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  tipoBtnTextActivo: {
    color: '#FFFFFF',
  },
  guardarBtn: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 24,
  },
  guardarBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
