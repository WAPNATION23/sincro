import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth, db } from '../config/firebase';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Nota: Para SMS real necesitas expo-auth-session y firebase phone auth
// Para Google Sign-In necesitas expo-google-app-auth o expo-auth-session

export default function AuthScreen({ onAuthComplete }) {
  const [modo, setModo] = useState('inicio'); // 'inicio' | 'telefono' | 'email' | 'verificar'
  const [telefono, setTelefono] = useState('');
  const [codigoPais, setCodigoPais] = useState('+52'); // México por defecto
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [codigoOTP, setCodigoOTP] = useState(['', '', '', '', '', '']);
  const [cargando, setCargando] = useState(false);
  const [isRegistro, setIsRegistro] = useState(false);
  const [confirmacion, setConfirmacion] = useState(null);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const otpRefs = useRef([]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [modo]);

  // ====== EMAIL AUTH ======
  const handleEmailAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Ingresa email y contraseña');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setCargando(true);
    try {
      let userCredential;
      
      if (isRegistro) {
        // Crear cuenta
        userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        
        // Guardar perfil en Firestore
        await setDoc(doc(db, 'usuarios', userCredential.user.uid), {
          email: email.trim(),
          creadoEn: serverTimestamp(),
          metodoAuth: 'email',
        });

        // Enviar verificación por email
        await sendEmailVerification(userCredential.user);
        
        Alert.alert(
          '¡Cuenta creada! 📧',
          'Te enviamos un correo de verificación. Revisa tu bandeja de entrada.',
          [{ text: 'OK', onPress: () => onAuthComplete?.(userCredential.user) }]
        );
      } else {
        // Iniciar sesión
        userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
        onAuthComplete?.(userCredential.user);
      }
      
      await AsyncStorage.setItem('@sincro_auth_method', 'email');
    } catch (error) {
      let mensaje = 'Error al autenticar';
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          mensaje = 'Este email ya está registrado. Intenta iniciar sesión.';
          break;
        case 'auth/invalid-email':
          mensaje = 'Email inválido';
          break;
        case 'auth/wrong-password':
          mensaje = 'Contraseña incorrecta';
          break;
        case 'auth/user-not-found':
          mensaje = 'No existe una cuenta con este email. ¿Quieres registrarte?';
          setIsRegistro(true);
          break;
        case 'auth/weak-password':
          mensaje = 'La contraseña es muy débil';
          break;
        default:
          mensaje = error.message;
      }
      
      Alert.alert('Error', mensaje);
    } finally {
      setCargando(false);
    }
  };

  // ====== PHONE AUTH (Simulado - requiere configuración adicional) ======
  const handlePhoneAuth = async () => {
    if (!telefono.trim() || telefono.length < 10) {
      Alert.alert('Error', 'Ingresa un número de teléfono válido (10 dígitos)');
      return;
    }

    setCargando(true);
    
    // Nota: Para phone auth real en Expo, necesitas:
    // 1. expo-firebase-recaptcha
    // 2. Configurar SHA-1 en Firebase Console
    // 3. Habilitar Phone Auth en Firebase
    
    try {
      // Simulación de envío OTP (en producción usar Firebase Phone Auth)
      // const confirmation = await signInWithPhoneNumber(auth, `${codigoPais}${telefono}`);
      // setConfirmacion(confirmation);
      
      setModo('verificar');
      Alert.alert(
        '📱 Código enviado',
        `Enviamos un SMS al ${codigoPais} ${telefono}\n\n(En esta versión de prueba, usa el código: 123456)`
      );
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar el SMS. Intenta con email.');
    } finally {
      setCargando(false);
    }
  };

  // ====== VERIFICAR OTP ======
  const handleVerificarOTP = async () => {
    const codigo = codigoOTP.join('');
    
    if (codigo.length !== 6) {
      Alert.alert('Error', 'Ingresa el código completo de 6 dígitos');
      return;
    }

    setCargando(true);
    try {
      // En producción: await confirmacion.confirm(codigo);
      
      // Simulación para demo (código: 123456)
      if (codigo === '123456') {
        // Crear usuario en Firestore
        const telefonoCompleto = `${codigoPais}${telefono}`;
        
        // En producción, el uid vendría de auth.currentUser después de confirmar
        const mockUser = {
          uid: `phone_${telefonoCompleto.replace(/[^0-9]/g, '')}`,
          phoneNumber: telefonoCompleto,
        };

        await setDoc(doc(db, 'usuarios', mockUser.uid), {
          telefono: telefonoCompleto,
          creadoEn: serverTimestamp(),
          metodoAuth: 'telefono',
        }, { merge: true });

        await AsyncStorage.setItem('@sincro_auth_method', 'phone');
        await AsyncStorage.setItem('@sincro_user_phone', telefonoCompleto);
        
        onAuthComplete?.(mockUser);
      } else {
        Alert.alert('Código incorrecto', 'El código ingresado no es válido');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo verificar el código');
    } finally {
      setCargando(false);
    }
  };

  // ====== MANEJAR INPUT OTP ======
  const handleOTPChange = (text, index) => {
    const newOTP = [...codigoOTP];
    newOTP[index] = text;
    setCodigoOTP(newOTP);

    // Auto-focus al siguiente
    if (text && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOTPKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !codigoOTP[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  // ====== PANTALLA INICIO ======
  if (modo === 'inicio') {
    return (
      <SafeAreaView style={styles.container}>
        <Animated.View 
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.logo}>💕</Text>
            <Text style={styles.titulo}>Sincro</Text>
            <Text style={styles.subtitulo}>Tu agenda de pareja</Text>
          </View>

          <View style={styles.authOptions}>
            <Text style={styles.pregunta}>¿Cómo quieres iniciar?</Text>

            <TouchableOpacity
              style={[styles.authButton, styles.phoneButton]}
              onPress={() => setModo('telefono')}
            >
              <Text style={styles.authButtonEmoji}>📱</Text>
              <View style={styles.authButtonInfo}>
                <Text style={styles.authButtonTitle}>Con teléfono</Text>
                <Text style={styles.authButtonDesc}>Recibe un código SMS</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.authButton, styles.emailButton]}
              onPress={() => setModo('email')}
            >
              <Text style={styles.authButtonEmoji}>📧</Text>
              <View style={styles.authButtonInfo}>
                <Text style={styles.authButtonTitle}>Con email</Text>
                <Text style={styles.authButtonDesc}>Usa tu correo electrónico</Text>
              </View>
            </TouchableOpacity>

            {/* Google Sign-In - Requiere configuración adicional */}
            <TouchableOpacity
              style={[styles.authButton, styles.googleButton]}
              onPress={() => Alert.alert('Próximamente', 'Google Sign-In estará disponible pronto')}
            >
              <Text style={styles.authButtonEmoji}>🔷</Text>
              <View style={styles.authButtonInfo}>
                <Text style={styles.authButtonTitle}>Con Google</Text>
                <Text style={styles.authButtonDesc}>Inicia sesión con Gmail</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Al continuar, aceptas nuestros{'\n'}
              términos de servicio y privacidad
            </Text>
          </View>
        </Animated.View>
      </SafeAreaView>
    );
  }

  // ====== PANTALLA TELÉFONO ======
  if (modo === 'telefono') {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Animated.View 
            style={[
              styles.content,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
            ]}
          >
            <TouchableOpacity style={styles.backButton} onPress={() => setModo('inicio')}>
              <Text style={styles.backButtonText}>← Volver</Text>
            </TouchableOpacity>

            <View style={styles.formHeader}>
              <Text style={styles.formEmoji}>📱</Text>
              <Text style={styles.formTitle}>Tu número de teléfono</Text>
              <Text style={styles.formSubtitle}>Te enviaremos un código SMS para verificar</Text>
            </View>

            <View style={styles.phoneInputContainer}>
              <TouchableOpacity style={styles.countryCode}>
                <Text style={styles.countryCodeText}>{codigoPais}</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.phoneInput}
                placeholder="55 1234 5678"
                placeholderTextColor="#9CA3AF"
                keyboardType="phone-pad"
                value={telefono}
                onChangeText={setTelefono}
                maxLength={10}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, cargando && styles.submitButtonDisabled]}
              onPress={handlePhoneAuth}
              disabled={cargando}
            >
              {cargando ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitButtonText}>Enviar código →</Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // ====== PANTALLA VERIFICAR OTP ======
  if (modo === 'verificar') {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Animated.View 
            style={[
              styles.content,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
            ]}
          >
            <TouchableOpacity style={styles.backButton} onPress={() => setModo('telefono')}>
              <Text style={styles.backButtonText}>← Cambiar número</Text>
            </TouchableOpacity>

            <View style={styles.formHeader}>
              <Text style={styles.formEmoji}>🔐</Text>
              <Text style={styles.formTitle}>Código de verificación</Text>
              <Text style={styles.formSubtitle}>
                Ingresa el código enviado a{'\n'}{codigoPais} {telefono}
              </Text>
            </View>

            <View style={styles.otpContainer}>
              {codigoOTP.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => (otpRefs.current[index] = ref)}
                  style={[styles.otpInput, digit && styles.otpInputFilled]}
                  value={digit}
                  onChangeText={(text) => handleOTPChange(text.slice(-1), index)}
                  onKeyPress={(e) => handleOTPKeyPress(e, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                />
              ))}
            </View>

            <TouchableOpacity
              style={[styles.submitButton, cargando && styles.submitButtonDisabled]}
              onPress={handleVerificarOTP}
              disabled={cargando}
            >
              {cargando ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitButtonText}>Verificar ✓</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.resendButton} onPress={handlePhoneAuth}>
              <Text style={styles.resendButtonText}>¿No recibiste el código? Reenviar</Text>
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // ====== PANTALLA EMAIL ======
  if (modo === 'email') {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Animated.View 
            style={[
              styles.content,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
            ]}
          >
            <TouchableOpacity style={styles.backButton} onPress={() => setModo('inicio')}>
              <Text style={styles.backButtonText}>← Volver</Text>
            </TouchableOpacity>

            <View style={styles.formHeader}>
              <Text style={styles.formEmoji}>📧</Text>
              <Text style={styles.formTitle}>
                {isRegistro ? 'Crear cuenta' : 'Iniciar sesión'}
              </Text>
              <Text style={styles.formSubtitle}>
                {isRegistro ? 'Usa tu email para registrarte' : 'Ingresa con tu cuenta'}
              </Text>
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="tucorreo@ejemplo.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              <TextInput
                style={styles.input}
                placeholder="Contraseña"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, cargando && styles.submitButtonDisabled]}
              onPress={handleEmailAuth}
              disabled={cargando}
            >
              {cargando ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {isRegistro ? 'Crear cuenta →' : 'Entrar →'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.switchModeButton}
              onPress={() => setIsRegistro(!isRegistro)}
            >
              <Text style={styles.switchModeText}>
                {isRegistro 
                  ? '¿Ya tienes cuenta? Inicia sesión' 
                  : '¿No tienes cuenta? Regístrate'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#6366F1',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logo: {
    fontSize: 80,
    marginBottom: 16,
  },
  titulo: {
    fontSize: 48,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  subtitulo: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
  },
  authOptions: {
    marginBottom: 32,
  },
  pregunta: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 24,
  },
  authButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  phoneButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  emailButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#6366F1',
  },
  googleButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#EA4335',
  },
  authButtonEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  authButtonInfo: {
    flex: 1,
  },
  authButtonTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  authButtonDesc: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    lineHeight: 18,
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 0,
  },
  backButtonText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  formEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  formTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  formSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  countryCode: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginRight: 12,
    justifyContent: 'center',
  },
  countryCodeText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  phoneInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 18,
    color: '#1F2937',
    fontWeight: '500',
  },
  inputContainer: {
    marginBottom: 24,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 12,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 32,
    gap: 12,
  },
  otpInput: {
    width: 48,
    height: 56,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  otpInputFilled: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    color: '#1F2937',
    borderColor: '#10B981',
  },
  submitButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  resendButton: {
    marginTop: 24,
    alignItems: 'center',
  },
  resendButtonText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  switchModeButton: {
    marginTop: 24,
    alignItems: 'center',
  },
  switchModeText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
});
