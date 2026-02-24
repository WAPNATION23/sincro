import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useApp } from '../context/AppContext';

export default function VinculacionScreen() {
  const { crearPareja, unirseAPareja } = useApp();
  const [modo, setModo] = useState(null); // 'crear' | 'unirse'
  const [codigo, setCodigo] = useState('');
  const [codigoGenerado, setCodigoGenerado] = useState('');
  const [cargando, setCargando] = useState(false);
  const [esperando, setEsperando] = useState(false);

  const normalizarEntradaCodigo = (valor = '') =>
    valor.toUpperCase().replace(/\s+/g, '').replace(/[^A-Z0-9-]/g, '');

  const handleCrearPareja = async () => {
    setCargando(true);
    try {
      const nuevoCodigo = await crearPareja();
      setCodigoGenerado(nuevoCodigo);
      setEsperando(true);
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear la pareja. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  const handleUnirsePareja = async () => {
    const codigoLimpio = normalizarEntradaCodigo(codigo);

    if (!codigoLimpio) {
      Alert.alert('Código requerido', 'Ingresa el código que te compartió tu pareja');
      return;
    }

    setCargando(true);
    try {
      await unirseAPareja(codigoLimpio);
      Alert.alert('¡Conectados! 💕', 'Se han vinculado exitosamente');
    } catch (error) {
      Alert.alert('Error', error.message || 'Código no encontrado o expirado');
    } finally {
      setCargando(false);
    }
  };

  const handleCopiarCodigo = async () => {
    try {
      await Clipboard.setStringAsync(codigoGenerado);
      Alert.alert('📋 Código copiado', 'Compártelo con tu pareja: ' + codigoGenerado);
    } catch {
      Alert.alert('📋 Tu código', codigoGenerado);
    }
  };

  // Pantalla inicial: Elegir rol
  if (!modo) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>💕</Text>
          <Text style={styles.titulo}>Sincro</Text>
          <Text style={styles.subtitulo}>Conecta con tu pareja</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.pregunta}>¿Quién eres?</Text>
          
          <TouchableOpacity 
            style={[styles.botonRol, styles.botonCrear]}
            onPress={() => setModo('crear')}
          >
            <Text style={styles.botonRolEmoji}>👑</Text>
            <View style={styles.botonRolInfo}>
              <Text style={styles.botonRolTitulo}>Crear pareja</Text>
              <Text style={styles.botonRolDesc}>
                Genera un código para compartir
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.botonRol, styles.botonUnirse]}
            onPress={() => setModo('unirse')}
          >
            <Text style={styles.botonRolEmoji}>🔗</Text>
            <View style={styles.botonRolInfo}>
              <Text style={styles.botonRolTitulo}>Unirme a pareja</Text>
              <Text style={styles.botonRolDesc}>
                Tengo un código de mi pareja
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerTexto}>
            Solo necesitan hacer esto una vez.{'\n'}
            Después, todo se sincroniza automáticamente ✨
          </Text>
        </View>
      </View>
    );
  }

  // Modo: Crear pareja
  if (modo === 'crear') {
    if (esperando) {
      return (
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.logo}>⏳</Text>
            <Text style={styles.titulo}>Esperando...</Text>
            <Text style={styles.subtitulo}>Tu pareja debe ingresar el código</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.codigoCard}>
              <Text style={styles.codigoLabel}>Tu código de pareja:</Text>
              <Text style={styles.codigoTexto}>{codigoGenerado}</Text>
              <TouchableOpacity 
                style={styles.copiarBtn}
                onPress={handleCopiarCodigo}
              >
                <Text style={styles.copiarBtnTexto}>📋 Copiar código</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.instrucciones}>
              <Text style={styles.instruccionesTitulo}>Pasos:</Text>
              <Text style={styles.instruccionItem}>1. Comparte este código con tu pareja</Text>
              <Text style={styles.instruccionItem}>2. Tu pareja debe abrir Sincro</Text>
              <Text style={styles.instruccionItem}>3. Seleccionar Unirme a pareja</Text>
              <Text style={styles.instruccionItem}>4. Ingresar el código</Text>
            </View>

            <ActivityIndicator size="large" color="#6366F1" style={{ marginTop: 24 }} />
            <Text style={styles.esperandoTexto}>
              Esperando conexión...
            </Text>
          </View>

          <TouchableOpacity 
            style={styles.volverBtn}
            onPress={() => { setModo(null); setEsperando(false); }}
          >
            <Text style={styles.volverBtnTexto}>← Volver</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>👑</Text>
          <Text style={styles.titulo}>Crear Pareja</Text>
          <Text style={styles.subtitulo}>Genera un código único de 6 caracteres</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.infoCard}>
            <Text style={styles.infoTexto}>
              Al crear la pareja, obtendrás un código único que tu pareja 
              deberá ingresar en su dispositivo para sincronizarse.
            </Text>
          </View>

          <TouchableOpacity 
            style={styles.crearBtn}
            onPress={handleCrearPareja}
            disabled={cargando}
          >
            {cargando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.crearBtnTexto}>Generar Código 🎲</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.volverBtn}
          onPress={() => setModo(null)}
        >
          <Text style={styles.volverBtnTexto}>← Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Modo: Unirse a pareja
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>🔗</Text>
        <Text style={styles.titulo}>Unirme</Text>
        <Text style={styles.subtitulo}>Ingresa el código de tu pareja</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Código de pareja (6 caracteres)</Text>
          <TextInput
            style={styles.input}
            value={codigo}
            onChangeText={(text) => setCodigo(normalizarEntradaCodigo(text))}
            placeholder="ABC123"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={12}
          />
        </View>

        <TouchableOpacity 
          style={[styles.crearBtn, !normalizarEntradaCodigo(codigo) && styles.btnDisabled]}
          onPress={handleUnirsePareja}
          disabled={cargando || !normalizarEntradaCodigo(codigo)}
        >
          {cargando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.crearBtnTexto}>Conectar 💕</Text>
          )}
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <Text style={styles.infoTexto}>
            Pídele a tu pareja que abra Sincro, seleccione Crear pareja 
            y te comparta el código generado.
          </Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.volverBtn}
        onPress={() => setModo(null)}
      >
        <Text style={styles.volverBtnTexto}>← Volver</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
    backgroundColor: '#6366F1',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  logo: {
    fontSize: 64,
    marginBottom: 16,
  },
  titulo: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 16,
    color: '#E0E7FF',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  pregunta: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 24,
  },
  botonRol: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  botonCrear: {
    borderColor: '#C7D2FE',
  },
  botonUnirse: {
    borderColor: '#FBCFE8',
  },
  botonRolEmoji: {
    fontSize: 36,
    marginRight: 16,
  },
  botonRolInfo: {
    flex: 1,
  },
  botonRolTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  botonRolDesc: {
    fontSize: 14,
    color: '#6B7280',
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
  },
  footerTexto: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
  },
  infoCard: {
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  infoTexto: {
    fontSize: 14,
    color: '#4338CA',
    lineHeight: 20,
    textAlign: 'center',
  },
  crearBtn: {
    backgroundColor: '#6366F1',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginBottom: 24,
  },
  btnDisabled: {
    backgroundColor: '#D1D5DB',
  },
  crearBtnTexto: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  volverBtn: {
    padding: 20,
    alignItems: 'center',
  },
  volverBtnTexto: {
    fontSize: 16,
    color: '#6366F1',
    fontWeight: '600',
  },
  codigoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 24,
  },
  codigoLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  codigoTexto: {
    fontSize: 36,
    fontWeight: '800',
    color: '#6366F1',
    letterSpacing: 2,
    marginBottom: 16,
  },
  copiarBtn: {
    backgroundColor: '#EEF2FF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  copiarBtnTexto: {
    fontSize: 14,
    color: '#6366F1',
    fontWeight: '600',
  },
  instrucciones: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
  },
  instruccionesTitulo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#166534',
    marginBottom: 8,
  },
  instruccionItem: {
    fontSize: 14,
    color: '#15803D',
    marginBottom: 4,
    paddingLeft: 4,
  },
  esperandoTexto: {
    textAlign: 'center',
    color: '#6B7280',
    marginTop: 12,
    fontSize: 14,
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    fontSize: 24,
    fontWeight: '700',
    color: '#6366F1',
    textAlign: 'center',
    letterSpacing: 2,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
});
