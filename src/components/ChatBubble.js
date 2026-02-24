import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  FlatList,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const { width, height } = Dimensions.get('window');

export default function ChatBubble() {
  const { pareja, mensajes = [], enviarMensaje, usuarioActual } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [textoMensaje, setTextoMensaje] = useState('');
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const flatListRef = useRef();

  // Animación de pulso para la burbuja
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const handlePress = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start(() => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    });
    setIsOpen(true);
  };

  const handleEnviar = () => {
    if (textoMensaje.trim() && enviarMensaje) {
      enviarMensaje(textoMensaje.trim());
      setTextoMensaje('');
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const handleCall = (tipo) => {
    setShowOptions(false);
    // En producción esto abriría una videollamada real
    // Por ahora abrimos la app de teléfono o mostramos mensaje
    Alert.alert(
      tipo === 'video' ? '📹 Videollamada' : '🎤 Llamada de voz',
      'Esta función requiere integración con servicios como Twilio, Agora o WebRTC.\n\n¿Quieres abrir FaceTime/WhatsApp mientras tanto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Abrir WhatsApp', onPress: () => Linking.openURL('whatsapp://') },
        { text: 'Abrir FaceTime', onPress: () => Linking.openURL('facetime://') },
      ]
    );
  };

  const formatearHora = (timestamp) => {
    if (!timestamp) return '';
    const fecha = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return fecha.toLocaleTimeString('es-MX', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const ultimos5Mensajes = mensajes.slice(-20);

  const renderMensaje = ({ item: mensaje }) => {
    const esMio = mensaje.de === usuarioActual;
    const personaInfo = mensaje.de === 'el' ? pareja.el : pareja.ella;

    return (
      <View style={[
        styles.mensajeRow,
        esMio ? styles.mensajeMio : styles.mensajeOtro
      ]}>
        {!esMio && (
          <Text style={styles.miniAvatar}>{personaInfo.emoji}</Text>
        )}
        <View style={[
          styles.burbujaMensaje,
          esMio ? styles.burbujaMia : styles.burbujaOtra
        ]}>
          {mensaje.imagenLocal || mensaje.fotoUrl ? (
            <Text style={[
              styles.mensajeTexto,
              esMio && styles.mensajeTextoMio,
              { fontStyle: 'italic' }
            ]}>
              📷 Foto compartida
            </Text>
          ) : null}
          {mensaje.texto ? (
            <Text style={[
              styles.mensajeTexto,
              esMio && styles.mensajeTextoMio
            ]}>
              {mensaje.texto}
            </Text>
          ) : null}
          <Text style={styles.horaTexto}>{formatearHora(mensaje.timestamp)}</Text>
        </View>
      </View>
    );
  };

  return (
    <>
      {/* Burbuja flotante */}
      <Animated.View 
        style={[
          styles.bubbleContainer,
          { 
            transform: [
              { scale: scaleAnim },
            ] 
          }
        ]}
      >
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
            <LinearGradient
              colors={['#EC4899', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bubble}
            >
              <Text style={styles.bubbleEmoji}>💬</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
        
        {/* Indicador de mensajes no leídos */}
        {(() => {
          const noLeidos = mensajes.filter(m => !m.leido && m.de !== usuarioActual).length;
          return noLeidos > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {noLeidos > 99 ? '99+' : noLeidos}
              </Text>
            </View>
          ) : null;
        })()}
      </Animated.View>

      {/* Modal del mini chat */}
      <Modal
        visible={isOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContent}
          >
            {/* Header del mini chat */}
            <LinearGradient
              colors={['#6366F1', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.chatHeader}
            >
              <View style={styles.headerInfo}>
                <Text style={styles.headerEmoji}>💕</Text>
                <View>
                  <Text style={styles.headerTitle}>Chat Rápido</Text>
                  <Text style={styles.headerSubtitle}>
                    {pareja.el.emoji} {pareja.el.nombre} & {pareja.ella.emoji} {pareja.ella.nombre}
                  </Text>
                </View>
              </View>
              
              <View style={styles.headerActions}>
                <TouchableOpacity 
                  style={styles.callBtn}
                  onPress={() => setShowOptions(!showOptions)}
                >
                  <Text style={styles.callEmoji}>📞</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.closeBtn}
                  onPress={() => setIsOpen(false)}
                >
                  <Text style={styles.closeText}>✕</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>

            {/* Opciones de llamada */}
            {showOptions && (
              <View style={styles.callOptions}>
                <TouchableOpacity 
                  style={styles.callOption}
                  onPress={() => handleCall('voice')}
                >
                  <Text style={styles.callOptionEmoji}>🎤</Text>
                  <Text style={styles.callOptionText}>Llamada de voz</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.callOption}
                  onPress={() => handleCall('video')}
                >
                  <Text style={styles.callOptionEmoji}>📹</Text>
                  <Text style={styles.callOptionText}>Videollamada</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Lista de mensajes */}
            <FlatList
              ref={flatListRef}
              data={ultimos5Mensajes}
              renderItem={renderMensaje}
              keyExtractor={(item, index) => item.id || index.toString()}
              style={styles.messagesList}
              contentContainerStyle={styles.messagesContent}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
              ListEmptyComponent={
                <View style={styles.emptyChat}>
                  <Text style={styles.emptyChatEmoji}>💌</Text>
                  <Text style={styles.emptyChatText}>
                    ¡Envíale un mensaje a tu amor!
                  </Text>
                </View>
              }
            />

            {/* Input de mensaje */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Escribe un mensaje..."
                placeholderTextColor="#9CA3AF"
                value={textoMensaje}
                onChangeText={setTextoMensaje}
                multiline
                maxLength={500}
              />
              <TouchableOpacity 
                style={[
                  styles.sendBtn,
                  !textoMensaje.trim() && styles.sendBtnDisabled
                ]}
                onPress={handleEnviar}
                disabled={!textoMensaje.trim()}
              >
                <Text style={styles.sendEmoji}>💕</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bubbleContainer: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    zIndex: 1000,
  },
  bubble: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  bubbleEmoji: {
    fontSize: 28,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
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
    height: height * 0.6,
    overflow: 'hidden',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 16,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerEmoji: {
    fontSize: 32,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callEmoji: {
    fontSize: 20,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  callOptions: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  callOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  callOptionEmoji: {
    fontSize: 20,
  },
  callOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  messagesList: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  messagesContent: {
    padding: 12,
    paddingBottom: 20,
  },
  emptyChat: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyChatEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyChatText: {
    fontSize: 16,
    color: '#6B7280',
  },
  mensajeRow: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-end',
  },
  mensajeMio: {
    justifyContent: 'flex-end',
  },
  mensajeOtro: {
    justifyContent: 'flex-start',
  },
  miniAvatar: {
    fontSize: 20,
    marginRight: 6,
  },
  burbujaMensaje: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  burbujaMia: {
    backgroundColor: '#6366F1',
    borderBottomRightRadius: 4,
  },
  burbujaOtra: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  mensajeTexto: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 20,
  },
  mensajeTextoMio: {
    color: '#FFFFFF',
  },
  horaTexto: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    color: '#1F2937',
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#D1D5DB',
  },
  sendEmoji: {
    fontSize: 20,
  },
});
