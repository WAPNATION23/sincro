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

const ICONOS_GASTO = ['💡', '💧', '🛒', '📺', '🔥', '📶', '🏠', '🚗', '💊', '🎮', '👶', '💰', '🍽️', '👗', '🎁', '✈️'];

export default function FinanzasScreen() {
  const { gastos, pareja, calcularFinanzas, agregarGasto, eliminarGasto, limpiarGastos } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [nuevoGasto, setNuevoGasto] = useState({
    concepto: '',
    monto: '',
    pagadoPor: 'el',
    icono: '💰',
  });

  const finanzas = calcularFinanzas();

  const handleAgregarGasto = () => {
    if (nuevoGasto.concepto && nuevoGasto.monto) {
      agregarGasto(
        nuevoGasto.concepto,
        nuevoGasto.monto,
        nuevoGasto.pagadoPor,
        nuevoGasto.icono
      );
      setNuevoGasto({ concepto: '', monto: '', pagadoPor: 'el', icono: '💰' });
      setModalVisible(false);
    }
  };

  const handleEliminarGasto = (id, concepto) => {
    Alert.alert(
      'Eliminar gasto',
      `¿Eliminar "${concepto}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => eliminarGasto(id) }
      ]
    );
  };

  const handleLimpiarTodo = () => {
    Alert.alert(
      'Limpiar gastos',
      '¿Eliminar TODOS los gastos? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Limpiar todo', style: 'destructive', onPress: limpiarGastos }
      ]
    );
  };

  const renderGastoItem = ({ item }) => {
    const pagador = item.pagadoPor === 'el' ? pareja.el : pareja.ella;
    
    return (
      <TouchableOpacity 
        style={styles.gastoItem}
        onLongPress={() => handleEliminarGasto(item.id, item.concepto)}
        delayLongPress={500}
        activeOpacity={0.7}
      >
        <View style={styles.gastoIconoContainer}>
          <Text style={styles.gastoIcono}>{item.icono}</Text>
        </View>
        <View style={styles.gastoInfo}>
          <Text style={styles.gastoConcepto}>{item.concepto}</Text>
          <Text style={styles.gastoPagador}>Pagó: {pagador.emoji} {pagador.nombre}</Text>
        </View>
        <Text style={styles.gastoMonto}>${item.monto.toLocaleString()}</Text>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <>
      <View style={styles.header}>
        <Text style={styles.titulo}>💰 Finanzas</Text>
        <Text style={styles.subtitulo}>Control de gastos compartidos</Text>
      </View>

      <View style={styles.resumenContainer}>
        <View style={styles.resumenCard}>
          <Text style={styles.resumenLabel}>Total Gastado</Text>
          <Text style={styles.resumenTotal}>${finanzas.total.toLocaleString()}</Text>
        </View>

        <View style={styles.detalleContainer}>
          <View style={styles.detalleItem}>
            <Text style={styles.detalleNombre}>{pareja.el.emoji} {pareja.el.nombre}</Text>
            <Text style={styles.detalleMonto}>${finanzas.totalEl.toLocaleString()}</Text>
          </View>
          <View style={styles.detalleDivider} />
          <View style={styles.detalleItem}>
            <Text style={styles.detalleNombre}>{pareja.ella.emoji} {pareja.ella.nombre}</Text>
            <Text style={styles.detalleMonto}>${finanzas.totalElla.toLocaleString()}</Text>
          </View>
        </View>

        {finanzas.diferencia > 0 && (
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Para estar parejos:</Text>
            <Text style={styles.balanceTexto}>
              {finanzas.quienDebe === 'el' ? pareja.el.nombre : pareja.ella.nombre} debe pagar{' '}
              ${finanzas.diferencia.toLocaleString()} a {finanzas.quienDebe === 'el' ? pareja.ella.nombre : pareja.el.nombre}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.seccionHeader}>
        <Text style={styles.seccionTitulo}>Gastos Recientes</Text>
        {gastos.length > 0 && (
          <TouchableOpacity onPress={handleLimpiarTodo}>
            <Text style={styles.limpiarBtn}>Limpiar todo</Text>
          </TouchableOpacity>
        )}
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={gastos}
        keyExtractor={item => item.id.toString()}
        renderItem={renderGastoItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>💸</Text>
            <Text style={styles.emptyText}>No hay gastos registrados</Text>
            <Text style={styles.emptySubtext}>Toca el + para agregar uno</Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 100 }} />}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Nuevo Gasto</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Icono</Text>
            <View style={styles.iconosContainer}>
              {ICONOS_GASTO.map(icono => (
                <TouchableOpacity
                  key={icono}
                  style={[
                    styles.iconoBtn,
                    nuevoGasto.icono === icono && styles.iconoBtnActivo
                  ]}
                  onPress={() => setNuevoGasto(prev => ({ ...prev, icono }))}
                >
                  <Text style={styles.iconoTexto}>{icono}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Concepto</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Luz, Agua, Super..."
              value={nuevoGasto.concepto}
              onChangeText={text => setNuevoGasto(prev => ({ ...prev, concepto: text }))}
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.inputLabel}>Monto</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="numeric"
              value={nuevoGasto.monto}
              onChangeText={text => setNuevoGasto(prev => ({ ...prev, monto: text }))}
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.inputLabel}>¿Quién pagó?</Text>
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  nuevoGasto.pagadoPor === 'el' && styles.toggleBtnActivo
                ]}
                onPress={() => setNuevoGasto(prev => ({ ...prev, pagadoPor: 'el' }))}
              >
                <Text style={[
                  styles.toggleText,
                  nuevoGasto.pagadoPor === 'el' && styles.toggleTextActivo
                ]}>
                  {pareja.el.emoji} {pareja.el.nombre}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  nuevoGasto.pagadoPor === 'ella' && styles.toggleBtnActivo
                ]}
                onPress={() => setNuevoGasto(prev => ({ ...prev, pagadoPor: 'ella' }))}
              >
                <Text style={[
                  styles.toggleText,
                  nuevoGasto.pagadoPor === 'ella' && styles.toggleTextActivo
                ]}>
                  {pareja.ella.emoji} {pareja.ella.nombre}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.guardarBtn}
              onPress={handleAgregarGasto}
            >
              <Text style={styles.guardarBtnText}>Agregar Gasto</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { 
    paddingHorizontal: 20, 
    paddingTop: 60, 
    paddingBottom: 20, 
    backgroundColor: '#6366F1', 
    borderBottomLeftRadius: 30, 
    borderBottomRightRadius: 30 
  },
  titulo: { fontSize: 28, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 },
  subtitulo: { fontSize: 16, color: '#E0E7FF' },
  resumenContainer: { marginHorizontal: 16, marginTop: -20, marginBottom: 20 },
  resumenCard: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 16, 
    padding: 20, 
    alignItems: 'center', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 12, 
    elevation: 4, 
    marginBottom: 12 
  },
  resumenLabel: { fontSize: 14, color: '#6B7280', marginBottom: 4 },
  resumenTotal: { fontSize: 36, fontWeight: '800', color: '#1F2937' },
  detalleContainer: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 16, 
    padding: 16, 
    flexDirection: 'row', 
    marginBottom: 12 
  },
  detalleItem: { flex: 1, alignItems: 'center' },
  detalleNombre: { fontSize: 14, color: '#6B7280', marginBottom: 4 },
  detalleMonto: { fontSize: 20, fontWeight: '700', color: '#1F2937' },
  detalleDivider: { width: 1, backgroundColor: '#E5E7EB', marginHorizontal: 16 },
  balanceCard: { 
    backgroundColor: '#FEF3C7', 
    borderRadius: 12, 
    padding: 16, 
    alignItems: 'center' 
  },
  balanceLabel: { fontSize: 13, color: '#92400E', marginBottom: 4 },
  balanceTexto: { fontSize: 15, color: '#78350F', textAlign: 'center' },
  seccionHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 8,
  },
  seccionTitulo: { fontSize: 18, fontWeight: '700', color: '#1F2937' },
  limpiarBtn: { fontSize: 14, color: '#EF4444', fontWeight: '600' },
  gastoItem: {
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
  gastoIconoContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  gastoIcono: { fontSize: 22 },
  gastoInfo: { flex: 1 },
  gastoConcepto: { fontSize: 16, fontWeight: '600', color: '#1F2937', marginBottom: 2 },
  gastoPagador: { fontSize: 13, color: '#6B7280' },
  gastoMonto: { fontSize: 18, fontWeight: '700', color: '#1F2937' },
  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#6B7280', marginBottom: 4 },
  emptySubtext: { fontSize: 14, color: '#9CA3AF' },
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
    elevation: 8 
  },
  fabText: { color: '#FFFFFF', fontSize: 32, fontWeight: '300' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { 
    backgroundColor: '#FFFFFF', 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24, 
    padding: 24, 
    paddingBottom: Platform.OS === 'ios' ? 40 : 24 
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitulo: { fontSize: 22, fontWeight: '700', color: '#1F2937' },
  closeBtn: { fontSize: 24, color: '#6B7280', padding: 4 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#F3F4F6', borderRadius: 12, padding: 16, fontSize: 16, color: '#1F2937' },
  iconosContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  iconoBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  iconoBtnActivo: { backgroundColor: '#E0E7FF', borderWidth: 2, borderColor: '#6366F1' },
  iconoTexto: { fontSize: 20 },
  toggleContainer: { flexDirection: 'row', gap: 12 },
  toggleBtn: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: '#F3F4F6', alignItems: 'center' },
  toggleBtnActivo: { backgroundColor: '#6366F1' },
  toggleText: { fontSize: 15, fontWeight: '600', color: '#6B7280' },
  toggleTextActivo: { color: '#FFFFFF' },
  guardarBtn: { backgroundColor: '#10B981', borderRadius: 12, padding: 18, alignItems: 'center', marginTop: 24 },
  guardarBtnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
});
