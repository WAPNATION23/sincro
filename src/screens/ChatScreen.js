import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../context/AppContext';
import DibujoOverlay from '../components/DibujoOverlay';

export default function ChatScreen() {
  const { 
    pareja, 
    mensajes = [], 
    enviarMensaje,
    enviarFoto,
    usuarioActual,
    dibujosChat,
    actualizarDibujosChat,
  } = useApp();
  const [textoMensaje, setTextoMensaje] = useState('');
  const [modoDibujo, setModoDibujo] = useState(false);
  const [mostrarOpciones, setMostrarOpciones] = useState(false);
  const [imagenSeleccionada, setImagenSeleccionada] = useState(null);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [imagenAmpliada, setImagenAmpliada] = useState(null);
  const scrollViewRef = useRef();

  // Auto-scroll al final cuando lleguen mensajes nuevos
  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [mensajes]);

  const handleEnviar = () => {
    if (textoMensaje.trim() && enviarMensaje) {
      enviarMensaje(textoMensaje.trim());
      setTextoMensaje('');
    }
  };

  const seleccionarImagen = async (usarCamara = false) => {
    setMostrarOpciones(false);
    
    // Pedir permisos
    if (usarCamara) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso denegado', 'Necesitamos acceso a la cámara para tomar fotos');
        return;
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso denegado', 'Necesitamos acceso a tus fotos');
        return;
      }
    }

    const opciones = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    };

    let resultado;
    if (usarCamara) {
      resultado = await ImagePicker.launchCameraAsync(opciones);
    } else {
      resultado = await ImagePicker.launchImageLibraryAsync(opciones);
    }

    if (!resultado.canceled && resultado.assets[0]) {
      setImagenSeleccionada(resultado.assets[0]);
    }
  };

  const handleEnviarFoto = async () => {
    if (!imagenSeleccionada) return;
    
    setEnviandoFoto(true);
    try {
      if (enviarFoto) {
        await enviarFoto(imagenSeleccionada.uri);
      } else {
        // Fallback: enviar como mensaje con referencia local
        if (enviarMensaje) {
          enviarMensaje('📷 [Foto compartida]', imagenSeleccionada.uri);
        }
      }
      setImagenSeleccionada(null);
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar la foto');
    }
    setEnviandoFoto(false);
  };

  const formatearHora = (timestamp) => {
    if (!timestamp) return '';
    const fecha = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return fecha.toLocaleTimeString('es-MX', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatearFecha = (timestamp) => {
    if (!timestamp) return '';
    const fecha = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const hoy = new Date();
    const ayer = new Date(hoy);
    ayer.setDate(ayer.getDate() - 1);
    
    if (fecha.toDateString() === hoy.toDateString()) {
      return 'Hoy';
    } else if (fecha.toDateString() === ayer.toDateString()) {
      return 'Ayer';
    } else {
      return fecha.toLocaleDateString('es-MX', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'short' 
      });
    }
  };

  // Agrupar mensajes por fecha
  const mensajesAgrupados = mensajes.reduce((grupos, mensaje) => {
    const fechaKey = mensaje.timestamp 
      ? (mensaje.timestamp.toDate ? mensaje.timestamp.toDate() : new Date(mensaje.timestamp)).toDateString()
      : 'Sin fecha';
    
    if (!grupos[fechaKey]) {
      grupos[fechaKey] = [];
    }
    grupos[fechaKey].push(mensaje);
    return grupos;
  }, {});

  const renderMensaje = (mensaje, index) => {
    const esMio = mensaje.de === usuarioActual;
    const esEl = mensaje.de === 'el';
    const personaInfo = esEl ? pareja.el : pareja.ella;
    const tieneFoto = mensaje.fotoUrl || mensaje.imagenLocal;

    return (
      <View 
        key={mensaje.id || index} 
        style={[
          styles.mensajeContainer,
          esMio ? styles.mensajeMio : styles.mensajeOtro
        ]}
      >
        {!esMio && (
          <View style={styles.avatarContainer}>
            <Text style={styles.avatar}>{personaInfo.emoji}</Text>
          </View>
        )}
        
        <View style={[
          styles.burbuja,
          esMio ? styles.burbujaMia : styles.burbujaOtra,
          esEl ? styles.burbujaEl : styles.burbujaElla,
          tieneFoto && styles.burbujaConFoto
        ]}>
          {/* Mostrar imagen si existe */}
          {tieneFoto && (
            <TouchableOpacity 
              onPress={() => setImagenAmpliada(mensaje.fotoUrl || mensaje.imagenLocal)}
              activeOpacity={0.9}
            >
              <Image 
                source={{ uri: mensaje.fotoUrl || mensaje.imagenLocal }}
                style={styles.imagenMensaje}
                resizeMode="cover"
              />
            </TouchableOpacity>
          )}
          
          {/* Texto del mensaje */}
          {mensaje.texto && !mensaje.texto.includes('[Foto compartida]') && (
            <Text style={[
              styles.mensajeTexto,
              esMio && styles.mensajeTextoMio
            ]}>
              {mensaje.texto}
            </Text>
          )}
          
          <Text style={[
            styles.mensajeHora,
            esMio && styles.mensajeHoraMia
          ]}>
            {formatearHora(mensaje.timestamp)}
            {esMio && (mensaje.leido ? ' ✓✓' : ' ✓')}
          </Text>
        </View>

        {esMio && (
          <View style={styles.avatarContainer}>
            <Text style={styles.avatar}>{personaInfo.emoji}</Text>
          </View>
        )}
      </View>
    );
  };

  // Si no hay Firebase configurado aún
  if (!enviarMensaje) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.titulo}>💬 Chat</Text>
          <Text style={styles.subtitulo}>Mensajes privados</Text>
        </View>
        
        <View style={styles.pendienteContainer}>
          <Text style={styles.pendienteEmoji}>🔒</Text>
          <Text style={styles.pendienteTitulo}>Chat en preparación</Text>
          <Text style={styles.pendienteTexto}>
            Esta función estará disponible cuando conectemos Firebase.
            {'\n\n'}
            Los mensajes se sincronizarán en tiempo real entre ambos dispositivos.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <View style={styles.header}>
        <Text style={styles.titulo}>💬 Chat</Text>
        <Text style={styles.subtitulo}>
          {pareja.el.emoji} {pareja.el.nombre} & {pareja.ella.emoji} {pareja.ella.nombre}
        </Text>
      </View>

      <ScrollView 
        ref={scrollViewRef}
        style={styles.mensajesContainer}
        contentContainerStyle={styles.mensajesContent}
        showsVerticalScrollIndicator={false}
      >
        {Object.entries(mensajesAgrupados).map(([fechaKey, msgs]) => (
          <View key={fechaKey}>
            <View style={styles.fechaSeparador}>
              <Text style={styles.fechaTexto}>
                {formatearFecha(msgs[0]?.timestamp)}
              </Text>
            </View>
            {msgs.map((mensaje, index) => renderMensaje(mensaje, index))}
          </View>
        ))}
        
        {mensajes.length === 0 && (
          <View style={styles.sinMensajes}>
            <Text style={styles.sinMensajesEmoji}>💌</Text>
            <Text style={styles.sinMensajesTexto}>
              ¡Envía el primer mensaje!
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Preview de imagen seleccionada */}
      {imagenSeleccionada && (
        <View style={styles.previewImagenContainer}>
          <Image 
            source={{ uri: imagenSeleccionada.uri }}
            style={styles.previewImagen}
          />
          <View style={styles.previewBotones}>
            <TouchableOpacity 
              style={styles.previewCancelar}
              onPress={() => setImagenSeleccionada(null)}
            >
              <Text style={styles.previewCancelarTexto}>✕ Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.previewEnviar}
              onPress={handleEnviarFoto}
              disabled={enviandoFoto}
            >
              {enviandoFoto ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.previewEnviarTexto}>📤 Enviar</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.inputContainer}>
        {/* Botón de foto/cámara */}
        <TouchableOpacity 
          style={styles.fotoBtn}
          onPress={() => setMostrarOpciones(true)}
        >
          <Text style={styles.fotoBtnTexto}>📷</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          value={textoMensaje}
          onChangeText={setTextoMensaje}
          placeholder="Escribe un mensaje..."
          placeholderTextColor="#9CA3AF"
          multiline
          maxLength={500}
        />
        
        <TouchableOpacity 
          style={styles.dibujarBtn}
          onPress={() => setModoDibujo(true)}
        >
          <Text style={styles.dibujarBtnTexto}>✏️</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.enviarBtn,
            !textoMensaje.trim() && styles.enviarBtnDisabled
          ]}
          onPress={handleEnviar}
          disabled={!textoMensaje.trim()}
        >
          <Text style={styles.enviarBtnTexto}>📤</Text>
        </TouchableOpacity>
      </View>

      {/* Modal de opciones de imagen */}
      <Modal
        visible={mostrarOpciones}
        transparent
        animationType="slide"
        onRequestClose={() => setMostrarOpciones(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMostrarOpciones(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>📷 Enviar imagen</Text>
            
            <TouchableOpacity 
              style={styles.modalOpcion}
              onPress={() => seleccionarImagen(true)}
            >
              <Text style={styles.modalOpcionEmoji}>📸</Text>
              <Text style={styles.modalOpcionTexto}>Tomar foto</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.modalOpcion}
              onPress={() => seleccionarImagen(false)}
            >
              <Text style={styles.modalOpcionEmoji}>🖼️</Text>
              <Text style={styles.modalOpcionTexto}>Elegir de galería</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.modalCancelar}
              onPress={() => setMostrarOpciones(false)}
            >
              <Text style={styles.modalCancelarTexto}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Modal para imagen ampliada */}
      <Modal
        visible={!!imagenAmpliada}
        transparent
        animationType="fade"
        onRequestClose={() => setImagenAmpliada(null)}
      >
        <TouchableOpacity 
          style={styles.imagenAmpliadaOverlay}
          activeOpacity={1}
          onPress={() => setImagenAmpliada(null)}
        >
          <Image 
            source={{ uri: imagenAmpliada }}
            style={styles.imagenAmpliadaImg}
            resizeMode="contain"
          />
          <TouchableOpacity 
            style={styles.cerrarAmpliada}
            onPress={() => setImagenAmpliada(null)}
          >
            <Text style={styles.cerrarAmpliadaTexto}>✕</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Overlay de dibujo sobre el chat */}
      <DibujoOverlay
        visible={modoDibujo}
        onClose={() => setModoDibujo(false)}
        trazos={dibujosChat || []}
        onTrazosChange={actualizarDibujosChat}
        mostrarControles={modoDibujo}
      />
    </KeyboardAvoidingView>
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
  mensajesContainer: {
    flex: 1,
  },
  mensajesContent: {
    padding: 16,
    paddingBottom: 20,
  },
  fechaSeparador: {
    alignItems: 'center',
    marginVertical: 16,
  },
  fechaTexto: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  mensajeContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  mensajeMio: {
    justifyContent: 'flex-end',
  },
  mensajeOtro: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  avatar: {
    fontSize: 18,
  },
  burbuja: {
    maxWidth: '70%',
    padding: 12,
    paddingBottom: 8,
    borderRadius: 18,
  },
  burbujaMia: {
    borderBottomRightRadius: 4,
  },
  burbujaOtra: {
    borderBottomLeftRadius: 4,
  },
  burbujaEl: {
    backgroundColor: '#DBEAFE',
  },
  burbujaElla: {
    backgroundColor: '#FCE7F3',
  },
  burbujaConFoto: {
    padding: 4,
    paddingBottom: 8,
  },
  imagenMensaje: {
    width: 200,
    height: 150,
    borderRadius: 14,
    marginBottom: 4,
  },
  mensajeTexto: {
    fontSize: 15,
    color: '#1F2937',
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  mensajeTextoMio: {
    color: '#1F2937',
  },
  mensajeHora: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 4,
    alignSelf: 'flex-end',
    paddingHorizontal: 8,
  },
  mensajeHoraMia: {
    color: '#6B7280',
  },
  sinMensajes: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  sinMensajesEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  sinMensajesTexto: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  // Preview de imagen
  previewImagenContainer: {
    backgroundColor: 'rgba(0,0,0,0.9)',
    padding: 16,
    alignItems: 'center',
  },
  previewImagen: {
    width: 200,
    height: 150,
    borderRadius: 12,
  },
  previewBotones: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  previewCancelar: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  previewCancelarTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  previewEnviar: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 100,
    alignItems: 'center',
  },
  previewEnviarTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  // Input container
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    paddingBottom: 34,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    color: '#1F2937',
  },
  fotoBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  fotoBtnTexto: {
    fontSize: 20,
  },
  enviarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  enviarBtnDisabled: {
    backgroundColor: '#D1D5DB',
  },
  enviarBtnTexto: {
    fontSize: 20,
  },
  dibujarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  dibujarBtnTexto: {
    fontSize: 20,
  },
  // Modal de opciones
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
    paddingBottom: 40,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalOpcion: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    marginBottom: 12,
  },
  modalOpcionEmoji: {
    fontSize: 28,
    marginRight: 16,
  },
  modalOpcionTexto: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1F2937',
  },
  modalCancelar: {
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  modalCancelarTexto: {
    fontSize: 17,
    color: '#6B7280',
    fontWeight: '500',
  },
  // Imagen ampliada
  imagenAmpliadaOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagenAmpliadaImg: {
    width: '90%',
    height: '70%',
  },
  cerrarAmpliada: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cerrarAmpliadaTexto: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  // Estados pendientes
  pendienteContainer: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendienteEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  pendienteTitulo: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  pendienteTexto: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
});
