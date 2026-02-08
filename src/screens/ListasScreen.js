import React, { useState } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  TextInput,
  StyleSheet,
  Keyboard,
  Alert,
  ScrollView
} from 'react-native';
import { useApp } from '../context/AppContext';

export default function ListasScreen() {
  const { listas, agregarItemLista, toggleItemLista, eliminarItemLista, limpiarListaCompletados } = useApp();
  const [listaActiva, setListaActiva] = useState('super');
  const [nuevoItem, setNuevoItem] = useState('');
  const [mostrarInput, setMostrarInput] = useState(false);

  const listaActual = listas[listaActiva];
  const items = listaActual?.items || [];
  const itemsCompletados = items.filter(i => i.completado).length;
  const totalItems = items.length;

  const handleAgregar = () => {
    if (nuevoItem.trim()) {
      agregarItemLista(listaActiva, nuevoItem.trim());
      setNuevoItem('');
      setMostrarInput(false);
      Keyboard.dismiss();
    }
  };

  const handleEliminarItem = (itemId, nombre) => {
    Alert.alert(
      'Eliminar item',
      `¿Eliminar "${nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => eliminarItemLista(listaActiva, itemId) }
      ]
    );
  };

  const handleLimpiarCompletados = () => {
    if (itemsCompletados === 0) return;
    Alert.alert(
      'Limpiar completados',
      `¿Eliminar los ${itemsCompletados} items completados?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Limpiar', style: 'destructive', onPress: () => limpiarListaCompletados(listaActiva) }
      ]
    );
  };

  const renderHeader = () => (
    <>
      <View style={styles.header}>
        <Text style={styles.titulo}>📋 Listas</Text>
        <Text style={styles.subtitulo}>Organiza tus pendientes</Text>
      </View>

      {/* Tabs de listas */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.tabsContainer}
        contentContainerStyle={styles.tabsContent}
      >
        {Object.entries(listas).map(([key, lista]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.tab,
              listaActiva === key && styles.tabActiva
            ]}
            onPress={() => setListaActiva(key)}
          >
            <Text style={[
              styles.tabText,
              listaActiva === key && styles.tabTextActiva
            ]}>
              {lista.nombre}
            </Text>
            {lista.items.length > 0 && (
              <View style={[
                styles.tabBadge,
                listaActiva === key && styles.tabBadgeActiva
              ]}>
                <Text style={[
                  styles.tabBadgeText,
                  listaActiva === key && styles.tabBadgeTextActiva
                ]}>
                  {lista.items.filter(i => !i.completado).length}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Barra de progreso */}
      <View style={styles.progresoContainer}>
        <View style={styles.progresoInfo}>
          <Text style={styles.progresoTexto}>
            {itemsCompletados} de {totalItems} completados
          </Text>
          {itemsCompletados > 0 && (
            <TouchableOpacity onPress={handleLimpiarCompletados}>
              <Text style={styles.limpiarBtn}>Limpiar ✓</Text>
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.progresoBar}>
          <View 
            style={[
              styles.progresoFill, 
              { width: `${totalItems > 0 ? (itemsCompletados / totalItems) * 100 : 0}%` }
            ]} 
          />
        </View>
      </View>

      {/* Input para agregar */}
      {mostrarInput ? (
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nuevo item..."
            value={nuevoItem}
            onChangeText={setNuevoItem}
            autoFocus
            onSubmitEditing={handleAgregar}
            returnKeyType="done"
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity 
            style={styles.agregarBtn}
            onPress={handleAgregar}
          >
            <Text style={styles.agregarBtnText}>Agregar</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.cancelarBtn}
            onPress={() => { setMostrarInput(false); setNuevoItem(''); }}
          >
            <Text style={styles.cancelarBtnText}>✕</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity 
          style={styles.nuevoItemBtn}
          onPress={() => setMostrarInput(true)}
        >
          <Text style={styles.nuevoItemPlus}>+</Text>
          <Text style={styles.nuevoItemText}>Agregar item</Text>
        </TouchableOpacity>
      )}
    </>
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.itemContainer}
      onPress={() => toggleItemLista(listaActiva, item.id)}
      onLongPress={() => handleEliminarItem(item.id, item.nombre)}
      delayLongPress={500}
      activeOpacity={0.7}
    >
      <View style={[
        styles.checkbox,
        item.completado && styles.checkboxActivo
      ]}>
        {item.completado && <Text style={styles.checkmark}>✓</Text>}
      </View>
      <Text style={[
        styles.itemNombre,
        item.completado && styles.itemNombreTachado
      ]}>
        {item.nombre}
      </Text>
    </TouchableOpacity>
  );

  const itemsOrdenados = [...items].sort((a, b) => {
    if (a.completado === b.completado) return 0;
    return a.completado ? 1 : -1;
  });

  return (
    <View style={styles.container}>
      <FlatList
        data={itemsOrdenados}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📝</Text>
            <Text style={styles.emptyText}>Lista vacía</Text>
            <Text style={styles.emptySubtext}>Agrega items tocando el botón +</Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 100 }} />}
        showsVerticalScrollIndicator={false}
      />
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
  tabsContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
  tabsContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    gap: 6,
  },
  tabActiva: {
    backgroundColor: '#6366F1',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  tabTextActiva: {
    color: '#FFFFFF',
  },
  tabBadge: {
    backgroundColor: '#E5E7EB',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  tabBadgeActiva: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  tabBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
  },
  tabBadgeTextActiva: {
    color: '#FFFFFF',
  },
  progresoContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 16,
  },
  progresoInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progresoTexto: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  limpiarBtn: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
  },
  progresoBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progresoFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  nuevoItemBtn: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: '#E0E7FF',
    borderStyle: 'dashed',
  },
  nuevoItemPlus: {
    fontSize: 20,
    color: '#6366F1',
    fontWeight: 'bold',
  },
  nuevoItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
  },
  inputContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#6366F1',
    color: '#1F2937',
  },
  agregarBtn: {
    backgroundColor: '#6366F1',
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  agregarBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  cancelarBtn: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  cancelarBtnText: {
    color: '#6B7280',
    fontSize: 18,
  },
  itemContainer: {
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
  checkmark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  itemNombre: {
    fontSize: 16,
    color: '#1F2937',
    flex: 1,
  },
  itemNombreTachado: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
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
});
