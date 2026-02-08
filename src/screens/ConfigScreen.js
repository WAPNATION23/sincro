import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  StyleSheet,
  Alert,
  Platform
} from 'react-native';
import { useApp } from '../context/AppContext';

const EMOJIS_DISPONIBLES = ['👨', '👩', '🧔', '👱', '👨‍🦰', '👩‍🦰', '👨‍🦱', '👩‍🦱', '🧑', '👧', '👦', '🐱', '🐶', '🦊', '🐻', '🐼', '💙', '💗', '❤️', '💜'];

export default function ConfigScreen() {
  const { pareja, actualizarPareja, resetearTodo } = useApp();
  const [editando, setEditando] = useState(null);
  const [nombreTemp, setNombreTemp] = useState('');

  const handleEditarNombre = (quien) => {
    setNombreTemp(pareja[quien].nombre);
    setEditando(quien);
  };

  const handleGuardarNombre = () => {
    if (nombreTemp.trim()) {
      actualizarPareja(editando, { nombre: nombreTemp.trim() });
    }
    setEditando(null);
    setNombreTemp('');
  };

  const handleCambiarEmoji = (quien, emoji) => {
    actualizarPareja(quien, { emoji });
  };

  const handleResetear = () => {
    Alert.alert(
      '⚠️ Resetear todo',
      'Esto eliminará TODOS los datos: eventos, gastos, listas y configuración. ¿Estás seguro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Resetear', 
          style: 'destructive', 
          onPress: () => {
            resetearTodo();
            Alert.alert('✅ Listo', 'Todos los datos han sido eliminados');
          }
        }
      ]
    );
  };

  const renderPersonaConfig = (quien, titulo) => (
    <View style={styles.personaCard}>
      <Text style={styles.personaTitulo}>{titulo}</Text>
      
      <View style={styles.campoContainer}>
        <Text style={styles.campoLabel}>Nombre</Text>
        {editando === quien ? (
          <View style={styles.editarContainer}>
            <TextInput
              style={styles.input}
              value={nombreTemp}
              onChangeText={setNombreTemp}
              autoFocus
              placeholder="Nombre..."
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity style={styles.guardarBtn} onPress={handleGuardarNombre}>
              <Text style={styles.guardarBtnText}>✓</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity 
            style={styles.valorContainer}
            onPress={() => handleEditarNombre(quien)}
          >
            <Text style={styles.valorTexto}>{pareja[quien].nombre}</Text>
            <Text style={styles.editarIcon}>✏️</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.campoContainer}>
        <Text style={styles.campoLabel}>Avatar</Text>
        <View style={styles.emojisGrid}>
          {EMOJIS_DISPONIBLES.map(emoji => (
            <TouchableOpacity
              key={emoji}
              style={[
                styles.emojiBtn,
                pareja[quien].emoji === emoji && styles.emojiBtnActivo
              ]}
              onPress={() => handleCambiarEmoji(quien, emoji)}
            >
              <Text style={styles.emojiTexto}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.previewContainer}>
        <Text style={styles.previewLabel}>Vista previa:</Text>
        <View style={styles.previewCard}>
          <Text style={styles.previewEmoji}>{pareja[quien].emoji}</Text>
          <Text style={styles.previewNombre}>{pareja[quien].nombre}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.titulo}>⚙️ Configuración</Text>
        <Text style={styles.subtitulo}>Personaliza tu app</Text>
      </View>

      <View style={styles.seccion}>
        <Text style={styles.seccionTitulo}>👫 La Pareja</Text>
        {renderPersonaConfig('el', '💙 Persona 1')}
        {renderPersonaConfig('ella', '💗 Persona 2')}
      </View>

      <View style={styles.seccion}>
        <Text style={styles.seccionTitulo}>🔗 Tu Código de Pareja</Text>
        <View style={styles.codigoCard}>
          <Text style={styles.codigoLabel}>Comparte este código con tu pareja:</Text>
          <View style={styles.codigoBox}>
            <Text style={styles.codigoTexto}>Vinculado ✅</Text>
          </View>
          <Text style={styles.codigoHint}>Tu pareja puede unirse con este código desde la pantalla de vinculación</Text>
        </View>
      </View>

      <View style={styles.seccion}>
        <Text style={styles.seccionTitulo}>📊 Estadísticas</Text>
        <View style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statEmoji}>💕</Text>
            <View style={styles.statInfo}>
              <Text style={styles.statLabel}>Su historia juntos</Text>
              <Text style={styles.statValue}>{pareja.el.nombre} & {pareja.ella.nombre}</Text>
            </View>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statRow}>
            <Text style={styles.statEmoji}>☁️</Text>
            <View style={styles.statInfo}>
              <Text style={styles.statLabel}>Sincronización</Text>
              <Text style={styles.statValue}>Firebase Realtime</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.seccion}>
        <Text style={styles.seccionTitulo}>📞 Soporte</Text>
        <TouchableOpacity style={styles.supportBtn}>
          <Text style={styles.supportEmoji}>💌</Text>
          <View style={styles.supportInfo}>
            <Text style={styles.supportTitle}>¿Necesitas ayuda?</Text>
            <Text style={styles.supportSubtitle}>Escríbenos y te ayudamos</Text>
          </View>
          <Text style={styles.supportArrow}>→</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.seccion}>
        <Text style={styles.seccionTitulo}>🗑️ Zona de peligro</Text>
        <TouchableOpacity style={styles.resetBtn} onPress={handleResetear}>
          <Text style={styles.resetBtnText}>Borrar todos los datos</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerEmoji}>💕</Text>
        <Text style={styles.footerTexto}>Sincro</Text>
        <Text style={styles.footerVersion}>Hecho con amor para ustedes</Text>
        <Text style={styles.footerVersion}>Navidad 2025 🎄</Text>
      </View>

      <View style={{ height: 120 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20,
    backgroundColor: '#6366F1', borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  titulo: { fontSize: 28, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 },
  subtitulo: { fontSize: 16, color: '#E0E7FF' },
  seccion: { marginTop: 24, paddingHorizontal: 16 },
  seccionTitulo: { fontSize: 18, fontWeight: '700', color: '#1F2937', marginBottom: 12, marginLeft: 4 },
  personaCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  personaTitulo: { fontSize: 16, fontWeight: '700', color: '#6366F1', marginBottom: 16 },
  campoContainer: { marginBottom: 20 },
  campoLabel: { fontSize: 13, fontWeight: '600', color: '#6B7280', marginBottom: 8 },
  valorContainer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#F3F4F6', borderRadius: 12, padding: 14,
  },
  valorTexto: { fontSize: 16, color: '#1F2937', fontWeight: '500' },
  editarIcon: { fontSize: 16 },
  editarContainer: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1, backgroundColor: '#F3F4F6', borderRadius: 12, padding: 14,
    fontSize: 16, color: '#1F2937', borderWidth: 2, borderColor: '#6366F1',
  },
  guardarBtn: { backgroundColor: '#10B981', borderRadius: 12, paddingHorizontal: 18, justifyContent: 'center' },
  guardarBtnText: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
  emojisGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  emojiBtnActivo: { backgroundColor: '#E0E7FF', borderWidth: 2, borderColor: '#6366F1' },
  emojiTexto: { fontSize: 22 },
  previewContainer: { marginTop: 8 },
  previewLabel: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  previewCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F9FAFB', borderRadius: 12, padding: 16 },
  previewEmoji: { fontSize: 32 },
  previewNombre: { fontSize: 18, fontWeight: '600', color: '#1F2937' },
  statsCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  statsTexto: { fontSize: 14, color: '#6B7280', lineHeight: 22 },
  resetBtn: { backgroundColor: '#FEE2E2', borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#FECACA' },
  resetBtnText: { color: '#DC2626', fontSize: 16, fontWeight: '600' },
  footer: { alignItems: 'center', paddingVertical: 40 },
  footerEmoji: { fontSize: 48, marginBottom: 8 },
  footerTexto: { fontSize: 24, fontWeight: '700', color: '#6366F1', marginBottom: 4 },
  footerVersion: { fontSize: 14, color: '#9CA3AF' },
});
