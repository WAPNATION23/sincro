import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { auth, db, storage } from '../config/firebase';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  doc,
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  updateDoc,
  runTransaction,
  query,
  orderBy,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { sanitizeString, isValidMonto, generarCodigoSeguro, chatRateLimiter } from '../utils/security';

const AppContext = createContext();

// Datos por defecto
const PAREJA_DEFAULT = {
  el: { nombre: 'Él', emoji: '👨' },
  ella: { nombre: 'Ella', emoji: '👩' },
};

const LISTAS_DEFAULT = {
  super: { nombre: '🛒 Supermercado', items: [] },
  farmacia: { nombre: '💊 Farmacia', items: [] },
  pendientes: { nombre: '📝 Pendientes', items: [] },
};

// Key para guardar el ID de la pareja localmente
const PAREJA_ID_KEY = '@sincro_pareja_id';
const USUARIO_KEY = '@sincro_usuario'; // 'el' o 'ella'

export function AppProvider({ children }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [parejaId, setParejaId] = useState(null);
  const [usuarioActual, setUsuarioActual] = useState(null); // 'el' o 'ella'
  const [vinculado, setVinculado] = useState(false);

  // Datos sincronizados
  const [pareja, setPareja] = useState(PAREJA_DEFAULT);
  const [eventos, setEventos] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [listas, setListas] = useState(LISTAS_DEFAULT);
  const [mensajes, setMensajes] = useState([]);
  const [dibujosDashboard, setDibujosDashboard] = useState([]);
  const [dibujosChat, setDibujosChat] = useState([]);
  const [estadoEmocional, setEstadoEmocional] = useState({
    el: 'verde',
    ella: 'verde',
  });
  // Nuevas features
  const [metas, setMetas] = useState([]);
  const [fechasEspeciales, setFechasEspeciales] = useState([]);
  const [ruletaPersonalizada, setRuletaPersonalizada] = useState(null);
  
  // Escucha Juntos - Sincronización de música
  const [sesionMusica, setSesionMusica] = useState(null);
  const [album, setAlbum] = useState([]); // Álbum de fotos compartido
  const [isPremium, setIsPremium] = useState(false); // Estado premium
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(true); // Por defecto true para no mostrar a usuarios existentes
  const [ubicacionPareja, setUbicacionPareja] = useState(null); // Ubicación de la pareja

  // ID único del usuario para saber quién es DJ
  const miId = user?.uid || null;

  // Cargar estado de onboarding
  useEffect(() => {
    const checkOnboarding = async () => {
      const seen = await AsyncStorage.getItem('@sincro_onboarding');
      setHasSeenOnboarding(seen === 'true');
    };
    checkOnboarding();
  }, []);

  const handleSetHasSeenOnboarding = async (value) => {
    await AsyncStorage.setItem('@sincro_onboarding', value ? 'true' : 'false');
    setHasSeenOnboarding(value);
  };

  // ====== AUTENTICACIÓN ======
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        // Verificar si ya está vinculado
        const savedParejaId = await AsyncStorage.getItem(PAREJA_ID_KEY);
        const savedUsuario = await AsyncStorage.getItem(USUARIO_KEY);
        
        if (savedParejaId) {
          setParejaId(savedParejaId);
          setUsuarioActual(savedUsuario || 'el');
          setVinculado(true);
        }
      } else {
        // Login anónimo automático
        try {
          await signInAnonymously(auth);
        } catch (error) {
          Alert.alert('Error de conexión', 'No pudimos conectar con el servidor. Revisa tu internet.');
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // ====== LISTENER PARA DETECTAR CUANDO LA PAREJA SE COMPLETA ======
  useEffect(() => {
    // Si ya está vinculado o no hay parejaId, no necesitamos este listener
    if (vinculado || !parejaId) return;

    // Escuchar cambios en el documento de pareja para detectar cuando se une el otro
    const parejaRef = doc(db, 'parejas', parejaId);
    const unsubscribe = onSnapshot(parejaRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        // Si la pareja está completa, marcar como vinculado
        if (data.completa === true) {
          setVinculado(true);
        }
      }
    }, (error) => {
      // Error silencioso en listener de vinculación
    });

    return () => unsubscribe();
  }, [parejaId, vinculado]);

  // ====== LISTENERS DE FIRESTORE ======
  useEffect(() => {
    if (!parejaId || !vinculado) return;

    const unsubscribers = [];

    // Listener para datos de pareja
    const parejaRef = doc(db, 'parejas', parejaId);
    unsubscribers.push(
      onSnapshot(parejaRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.pareja) setPareja(data.pareja);
          if (data.estadoEmocional) setEstadoEmocional(data.estadoEmocional);
          if (data.listas) setListas(data.listas);
          if (data.dibujosDashboard) setDibujosDashboard(data.dibujosDashboard);
          if (data.dibujosChat) setDibujosChat(data.dibujosChat);
          if (data.metas) setMetas(data.metas);
          if (data.fechasEspeciales) setFechasEspeciales(data.fechasEspeciales);
          if (data.ruletaPersonalizada) setRuletaPersonalizada(data.ruletaPersonalizada);
          if (data.sesionMusica) setSesionMusica(data.sesionMusica);
          if (data.album) setAlbum(data.album);
          if (data.isPremium) setIsPremium(data.isPremium);
          // Ubicación: leer la del otro usuario
          const otraUbicacion =
            usuarioActual === 'el'
              ? data.ubicacion_ella
              : usuarioActual === 'ella'
                ? data.ubicacion_el
                : null;
          setUbicacionPareja(otraUbicacion || null);
        }
      }, (error) => {
        Alert.alert('Error de sincronización', 'Hubo un problema cargando los datos. Reinicia la app.');
      })
    );

    // Listener para eventos
    const eventosRef = collection(db, 'parejas', parejaId, 'eventos');
    const eventosQuery = query(eventosRef, orderBy('fecha', 'asc'));
    unsubscribers.push(
      onSnapshot(eventosQuery, (snapshot) => {
        const eventosData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setEventos(eventosData);
      }, () => {})
    );

    // Listener para gastos
    const gastosRef = collection(db, 'parejas', parejaId, 'gastos');
    const gastosQuery = query(gastosRef, orderBy('fecha', 'desc'));
    unsubscribers.push(
      onSnapshot(gastosQuery, (snapshot) => {
        const gastosData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setGastos(gastosData);
      }, () => {})
    );

    // Listener para mensajes del chat
    const mensajesRef = collection(db, 'parejas', parejaId, 'mensajes');
    const mensajesQuery = query(mensajesRef, orderBy('timestamp', 'asc'));
    unsubscribers.push(
      onSnapshot(mensajesQuery, (snapshot) => {
        const mensajesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setMensajes(mensajesData);
      }, () => {})
    );

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [parejaId, vinculado, usuarioActual]);

  // ====== VINCULACIÓN ======
  const normalizarCodigoVinculacion = (codigo = '') =>
    codigo.toString().toUpperCase().trim().replace(/[^A-Z0-9-]/g, '');

  const generarCodigo = () => {
    const codigoSeguro = generarCodigoSeguro();
    return codigoSeguro.toUpperCase();
  };

  const crearPareja = async () => {
    if (!user) throw new Error('No autenticado');

    let codigo = null;
    let nuevaParejaId = null;
    const maxIntentos = 10;

    for (let intento = 0; intento < maxIntentos; intento += 1) {
      const codigoCandidato = generarCodigo();
      const parejaRef = doc(collection(db, 'parejas'));
      const codigoRef = doc(db, 'codigos', codigoCandidato);

      try {
        await runTransaction(db, async (transaction) => {
          const codigoSnap = await transaction.get(codigoRef);
          if (codigoSnap.exists()) {
            throw new Error('CODIGO_OCUPADO');
          }

          transaction.set(parejaRef, {
            pareja: PAREJA_DEFAULT,
            estadoEmocional: { el: 'verde', ella: 'verde' },
            listas: LISTAS_DEFAULT,
            creadoEn: serverTimestamp(),
            usuarios: {
              el: user.uid,
              ella: null
            },
            completa: false, // La pareja no está completa hasta que se una el otro
          });

          transaction.set(codigoRef, {
            parejaId: parejaRef.id,
            creadoPor: user.uid,
            creadoEn: serverTimestamp(),
            usado: false
          });
        });

        codigo = codigoCandidato;
        nuevaParejaId = parejaRef.id;
        break;
      } catch (error) {
        if (error?.message === 'CODIGO_OCUPADO') {
          continue;
        }
        throw error;
      }
    }

    if (!codigo || !nuevaParejaId) {
      throw new Error('No se pudo generar un código único. Intenta de nuevo.');
    }

    // Guardar localmente pero NO marcar como vinculado aún
    await AsyncStorage.setItem(PAREJA_ID_KEY, nuevaParejaId);
    await AsyncStorage.setItem(USUARIO_KEY, 'el');

    setParejaId(nuevaParejaId);
    setUsuarioActual('el');
    // NO setVinculado(true) aquí - esperamos a que la pareja esté completa

    return codigo;
  };
  // Función para confirmar vinculación (cuando la pareja se une)
  const confirmarVinculacion = async () => {
    setVinculado(true);
  };

  const unirseAPareja = async (codigo) => {
    if (!user) throw new Error('No autenticado');

    const codigoInput = normalizarCodigoVinculacion(codigo);
    if (!codigoInput) {
      throw new Error('Código no válido');
    }

    const codigoCandidatos = Array.from(new Set([
      codigoInput,
      codigoInput.replace(/-/g, ''),
    ])).filter(Boolean);

    let parejaDestinoId = null;
    let ultimoError = null;

    const intentarVinculacion = async (codigoDocId) => {
      let parejaIdTransaccion = null;

      await runTransaction(db, async (transaction) => {
        const codigoRef = doc(db, 'codigos', codigoDocId);
        const codigoSnap = await transaction.get(codigoRef);

        if (!codigoSnap.exists()) {
          throw new Error('CODIGO_NO_ENCONTRADO');
        }

        const codigoData = codigoSnap.data();
        if (codigoData.usado) {
          throw new Error('CODIGO_USADO');
        }

        const parejaRef = doc(db, 'parejas', codigoData.parejaId);
        const parejaSnap = await transaction.get(parejaRef);

        if (!parejaSnap.exists()) {
          throw new Error('PAREJA_NO_ENCONTRADA');
        }

        const parejaData = parejaSnap.data();
        if (parejaData?.usuarios?.el === user.uid) {
          throw new Error('MISMO_USUARIO');
        }

        if (parejaData?.completa === true || parejaData?.usuarios?.ella) {
          throw new Error('PAREJA_COMPLETA');
        }

        transaction.update(codigoRef, {
          usado: true,
          usadoPor: user.uid,
          usadoEn: serverTimestamp(),
        });

        transaction.update(parejaRef, {
          'usuarios.ella': user.uid,
          completa: true,
        });

        parejaIdTransaccion = codigoData.parejaId;
      });

      return parejaIdTransaccion;
    };

    for (const codigoDocId of codigoCandidatos) {
      try {
        parejaDestinoId = await intentarVinculacion(codigoDocId);
        break;
      } catch (error) {
        if (error?.message === 'CODIGO_NO_ENCONTRADO') {
          ultimoError = error;
          continue;
        }
        ultimoError = error;
        break;
      }
    }

    if (!parejaDestinoId) {
      if (ultimoError?.message === 'CODIGO_USADO' || ultimoError?.message === 'PAREJA_COMPLETA') {
        throw new Error('Este código ya fue usado');
      }
      if (ultimoError?.message === 'MISMO_USUARIO') {
        throw new Error('Este código fue generado en este mismo dispositivo. Usa el código en el otro celular.');
      }
      throw new Error('Código no encontrado');
    }

    // Guardar localmente
    await AsyncStorage.setItem(PAREJA_ID_KEY, parejaDestinoId);
    await AsyncStorage.setItem(USUARIO_KEY, 'ella');

    setParejaId(parejaDestinoId);
    setUsuarioActual('ella');
    setVinculado(true);

    return true;
  };
  // ====== PAREJA ======
  const actualizarPareja = async (quien, datos) => {
    try {
      const nuevaPareja = {
        ...pareja,
        [quien]: { ...pareja[quien], ...datos }
      };
      setPareja(nuevaPareja);

      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), {
          pareja: nuevaPareja
        });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el perfil. Intenta de nuevo.');
    }
  };

  // ====== FINANZAS ======
  const calcularFinanzas = () => {
    const totalEl = gastos
      .filter(g => g.pagadoPor === 'el')
      .reduce((sum, g) => sum + g.monto, 0);
    const totalElla = gastos
      .filter(g => g.pagadoPor === 'ella')
      .reduce((sum, g) => sum + g.monto, 0);
    const total = totalEl + totalElla;
    const diferencia = Math.abs(totalEl - totalElla) / 2;
    const quienDebe = totalEl > totalElla ? 'ella' : 'el';

    return { totalEl, totalElla, total, diferencia, quienDebe };
  };

  const agregarGasto = async (concepto, monto, pagadoPor, icono = '💰') => {
    try {
      const montoNum = parseFloat(monto);
      const conceptoLimpio = sanitizeString(concepto, 200);
      
      if (!conceptoLimpio) {
        Alert.alert('Error', 'El concepto es requerido');
        return;
      }
      if (!isValidMonto(montoNum)) {
        Alert.alert('Error', 'El monto debe ser un número válido');
        return;
      }

      const nuevoGasto = {
        concepto: conceptoLimpio,
        monto: montoNum,
        pagadoPor,
        fecha: new Date().toISOString().split('T')[0],
        icono,
        creadoEn: serverTimestamp(),
      };

      if (parejaId) {
        await addDoc(collection(db, 'parejas', parejaId, 'gastos'), nuevoGasto);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el gasto. Intenta de nuevo.');
    }
  };

  const eliminarGasto = async (id) => {
    try {
      if (parejaId) {
        await deleteDoc(doc(db, 'parejas', parejaId, 'gastos', id));
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar el gasto.');
    }
  };

  const limpiarGastos = async () => {
    try {
      if (parejaId) {
        const batch = writeBatch(db);
        gastos.forEach(gasto => {
          batch.delete(doc(db, 'parejas', parejaId, 'gastos', gasto.id));
        });
        await batch.commit();
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudieron limpiar los gastos.');
    }
  };

  // ====== EVENTOS ======
  const agregarEvento = async (titulo, fecha, hora, tipo) => {
    try {
      const tituloLimpio = sanitizeString(titulo, 200);
      if (!tituloLimpio) {
        Alert.alert('Error', 'El título es requerido');
        return;
      }

      const nuevoEvento = {
        titulo: tituloLimpio,
        fecha,
        hora,
        tipo,
        creadoEn: serverTimestamp(),
      };

      if (parejaId) {
        await addDoc(collection(db, 'parejas', parejaId, 'eventos'), nuevoEvento);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el evento.');
    }
  };

  const eliminarEvento = async (id) => {
    try {
      if (parejaId) {
        await deleteDoc(doc(db, 'parejas', parejaId, 'eventos', id));
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar el evento.');
    }
  };

  const getProximoEvento = () => {
    const hoy = new Date().toISOString().split('T')[0];
    const proximos = eventos
      .filter(e => e.fecha >= hoy)
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
    return proximos[0] || null;
  };

  const getQuienPagaHoy = () => {
    const hoy = new Date().toISOString().split('T')[0];
    const eventoHoy = eventos.find(e => e.fecha === hoy && e.tipo !== 'ambos' && e.tipo !== 'casa');
    if (eventoHoy) {
      return eventoHoy.tipo === 'el' ? pareja.el.nombre : pareja.ella.nombre;
    }
    return null;
  };

  // ====== LISTAS ======
  const actualizarListas = async (nuevasListas) => {
    try {
      setListas(nuevasListas);
      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), {
          listas: nuevasListas
        });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar la lista.');
    }
  };

  const agregarItemLista = async (listaKey, nombre) => {
    const nuevoItem = {
      id: Date.now(),
      nombre,
      completado: false,
    };
    const nuevasListas = {
      ...listas,
      [listaKey]: {
        ...listas[listaKey],
        items: [nuevoItem, ...listas[listaKey].items]
      }
    };
    await actualizarListas(nuevasListas);
  };

  const toggleItemLista = async (listaKey, itemId) => {
    const nuevasListas = {
      ...listas,
      [listaKey]: {
        ...listas[listaKey],
        items: listas[listaKey].items.map(item =>
          item.id === itemId ? { ...item, completado: !item.completado } : item
        )
      }
    };
    await actualizarListas(nuevasListas);
  };

  const eliminarItemLista = async (listaKey, itemId) => {
    const nuevasListas = {
      ...listas,
      [listaKey]: {
        ...listas[listaKey],
        items: listas[listaKey].items.filter(item => item.id !== itemId)
      }
    };
    await actualizarListas(nuevasListas);
  };

  const limpiarListaCompletados = async (listaKey) => {
    const nuevasListas = {
      ...listas,
      [listaKey]: {
        ...listas[listaKey],
        items: listas[listaKey].items.filter(item => !item.completado)
      }
    };
    await actualizarListas(nuevasListas);
  };

  // ====== EMOCIONAL ======
  const cambiarEstadoEmocional = async (quien, estado) => {
    try {
      const nuevoEstado = { ...estadoEmocional, [quien]: estado };
      setEstadoEmocional(nuevoEstado);

      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), {
          estadoEmocional: nuevoEstado
        });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el estado emocional.');
    }
  };

  // ====== METAS ======
  const agregarMeta = async (titulo, montoObjetivo, icono) => {
    try {
      const tituloLimpio = sanitizeString(titulo, 200);
      if (!tituloLimpio || !isValidMonto(montoObjetivo)) {
        Alert.alert('Error', 'Datos inválidos para la meta');
        return;
      }
      const nuevaMeta = {
        id: Date.now(),
        titulo: tituloLimpio,
        montoObjetivo,
        icono,
        aportacionEl: 0,
        aportacionElla: 0,
        creadoEn: new Date().toISOString(),
      };
      const nuevasMetas = [...metas, nuevaMeta];
      setMetas(nuevasMetas);
      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), { metas: nuevasMetas });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear la meta.');
    }
  };

  const actualizarProgresoMeta = async (metaId, quien, monto) => {
    try {
      const montoNum = typeof monto === 'number' ? monto : parseFloat(monto);
      if (!isValidMonto(montoNum)) {
        Alert.alert('Error', 'Monto inválido');
        return;
      }
      const nuevasMetas = metas.map(meta => {
        if (meta.id === metaId) {
          return {
            ...meta,
            [quien === 'el' ? 'aportacionEl' : 'aportacionElla']:
              (meta[quien === 'el' ? 'aportacionEl' : 'aportacionElla'] || 0) + montoNum,
          };
        }
        return meta;
      });
      setMetas(nuevasMetas);
      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), { metas: nuevasMetas });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo registrar la aportación.');
    }
  };

  const eliminarMeta = async (metaId) => {
    try {
      const nuevasMetas = metas.filter(m => m.id !== metaId);
      setMetas(nuevasMetas);
      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), { metas: nuevasMetas });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar la meta.');
    }
  };

  // ====== FECHAS ESPECIALES ======
  const agregarFechaEspecial = async (fechaData) => {
    try {
      const nuevaFecha = {
        id: Date.now(),
        ...fechaData,
        titulo: sanitizeString(fechaData.titulo || '', 200),
        creadoEn: new Date().toISOString(),
      };
      const nuevasFechas = [...fechasEspeciales, nuevaFecha];
      setFechasEspeciales(nuevasFechas);
      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), { fechasEspeciales: nuevasFechas });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la fecha especial.');
    }
  };

  const eliminarFechaEspecial = async (fechaId) => {
    try {
      const nuevasFechas = fechasEspeciales.filter(f => f.id !== fechaId);
      setFechasEspeciales(nuevasFechas);
      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), { fechasEspeciales: nuevasFechas });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar la fecha especial.');
    }
  };

  // ====== RULETA ======
  const actualizarRuletaPersonalizada = async (nuevaRuleta) => {
    try {
      setRuletaPersonalizada(nuevaRuleta);
      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), { ruletaPersonalizada: nuevaRuleta });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar la ruleta.');
    }
  };

  // ====== CHAT ======
  const enviarMensaje = async (texto, imagenLocal = null) => {
    try {
      if (!parejaId || !usuarioActual) return;

      if (!chatRateLimiter.canMakeRequest()) {
        Alert.alert('Espera', 'Estás enviando mensajes muy rápido. Espera un momento.');
        return;
      }

      const textoLimpio = sanitizeString(texto, 5000);
      if (!textoLimpio && !imagenLocal) return;

      const mensajeData = {
        texto: textoLimpio,
        de: usuarioActual,
        timestamp: serverTimestamp(),
        leido: false,
      };

      if (imagenLocal) {
        let finalUri = imagenLocal;
        if (finalUri && !finalUri.startsWith('http')) {
          const response = await fetch(finalUri);
          const blob = await response.blob();
          const filename = `chat_images/${parejaId}/${Date.now()}_${Math.random().toString(36).substring(7)}`;
          const fileRef = ref(storage, filename);
          await uploadBytes(fileRef, blob);
          finalUri = await getDownloadURL(fileRef);
        }
        mensajeData.imagenLocal = finalUri;
      }

      await addDoc(collection(db, 'parejas', parejaId, 'mensajes'), mensajeData);
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar el mensaje.');
    }
  };

  const enviarFoto = async (imageUri) => {
    try {
      if (!parejaId || !usuarioActual) return;

      // Subir imagen a Firebase Storage
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const filename = `chat_images/${parejaId}/${Date.now()}_${Math.random().toString(36).substring(7)}`;
      const fileRef = ref(storage, filename);
      await uploadBytes(fileRef, blob);
      const downloadURL = await getDownloadURL(fileRef);

      await addDoc(collection(db, 'parejas', parejaId, 'mensajes'), {
        texto: '',
        de: usuarioActual,
        timestamp: serverTimestamp(),
        leido: false,
        imagenLocal: downloadURL, // Guardamos la URL remota en lugar de la local
      });
    } catch (error) {
      console.error("Error al enviar foto:", error);
      Alert.alert('Error', 'No se pudo enviar la foto.');
    }
  };

  // ====== ESCUCHA JUNTOS - SINCRONIZACIÓN DE MÚSICA ======
  const iniciarSesionMusica = async (sesionData) => {
    try {
      if (!parejaId) return;
      setSesionMusica(sesionData);
      await updateDoc(doc(db, 'parejas', parejaId), { sesionMusica: sesionData });
    } catch (error) {
      Alert.alert('Error', 'No se pudo iniciar la sesión de música.');
    }
  };

  const actualizarSesionMusica = async (updates) => {
    try {
      if (!parejaId || !sesionMusica) return;
      const nuevaSesion = { ...sesionMusica, ...updates };
      setSesionMusica(nuevaSesion);
      await updateDoc(doc(db, 'parejas', parejaId), { sesionMusica: nuevaSesion });
    } catch (error) {
      // Silent error for music updates
    }
  };

  const salirSesionMusica = async () => {
    try {
      if (!parejaId) return;
      setSesionMusica(null);
      await updateDoc(doc(db, 'parejas', parejaId), { sesionMusica: null });
    } catch (error) {
      Alert.alert('Error', 'No se pudo cerrar la sesión de música.');
    }
  };

  // ====== ÁLBUM DE FOTOS COMPARTIDO ======
  const agregarFotoAlbum = async (fotoData) => {
    try {
      let finalUri = fotoData.uri;
      
      // Si es una URI local, la subimos a Storage
      if (finalUri && !finalUri.startsWith('http')) {
        const response = await fetch(finalUri);
        const blob = await response.blob();
        const filename = `album_images/${parejaId || 'local'}/${Date.now()}_${Math.random().toString(36).substring(7)}`;
        const fileRef = ref(storage, filename);
        await uploadBytes(fileRef, blob);
        finalUri = await getDownloadURL(fileRef);
      }

      const nuevaFotoData = { ...fotoData, uri: finalUri };
      const nuevoAlbum = [...album, nuevaFotoData];
      setAlbum(nuevoAlbum);
      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), { album: nuevoAlbum });
      }
    } catch (error) {
      console.error("Error al guardar foto en álbum:", error);
      Alert.alert('Error', 'No se pudo guardar la foto en el álbum.');
    }
  };

  const eliminarFotoAlbum = async (fotoId) => {
    try {
      const nuevoAlbum = album.filter(f => f.id !== fotoId);
      setAlbum(nuevoAlbum);
      if (parejaId) {
        await updateDoc(doc(db, 'parejas', parejaId), { album: nuevoAlbum });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar la foto.');
    }
  };

  // ====== UBICACIÓN ======
  const actualizarUbicacion = async (coords) => {
    try {
      if (!parejaId || !usuarioActual) return;
      await updateDoc(doc(db, 'parejas', parejaId), {
        [`ubicacion_${usuarioActual}`]: {
          ...coords,
          timestamp: serverTimestamp(),
        }
      });
    } catch (error) {
      // Silent error for location updates
    }
  };

  const detenerCompartirUbicacion = async () => {
    try {
      if (!parejaId || !usuarioActual) return;
      await updateDoc(doc(db, 'parejas', parejaId), {
        [`ubicacion_${usuarioActual}`]: null,
      });
    } catch (error) {
      // Silent error for location updates
    }
  };

  // ====== RESET ======
  const resetearTodo = async () => {
    try {
      await AsyncStorage.multiRemove([PAREJA_ID_KEY, USUARIO_KEY]);
      setParejaId(null);
      setUsuarioActual(null);
      setVinculado(false);
      setPareja(PAREJA_DEFAULT);
      setEventos([]);
      setGastos([]);
      setListas(LISTAS_DEFAULT);
      setMensajes([]);
      setDibujosDashboard([]);
      setDibujosChat([]);
      setEstadoEmocional({ el: 'verde', ella: 'verde' });
      setMetas([]);
      setFechasEspeciales([]);
      setRuletaPersonalizada(null);
      setSesionMusica(null);
      setAlbum([]);
      setUbicacionPareja(null);
      setIsPremium(false);
    } catch (error) {
      Alert.alert('Error', 'No se pudo resetear la app.');
    }
  };

  const value = {
    isLoading,
    user,
    parejaId,
    usuarioActual,
    vinculado,
    // Vinculación
    crearPareja,
    unirseAPareja,
    confirmarVinculacion,
    // Pareja
    pareja,
    actualizarPareja,
    // Finanzas
    gastos,
    calcularFinanzas,
    agregarGasto,
    eliminarGasto,
    limpiarGastos,
    // Eventos
    eventos,
    agregarEvento,
    eliminarEvento,
    getProximoEvento,
    getQuienPagaHoy,
    // Listas
    listas,
    agregarItemLista,
    toggleItemLista,
    eliminarItemLista,
    limpiarListaCompletados,
    // Emocional
    estadoEmocional,
    cambiarEstadoEmocional,
    // Chat
    mensajes,
    enviarMensaje,
    enviarFoto,
    // Metas
    metas,
    agregarMeta,
    actualizarProgresoMeta,
    eliminarMeta,
    // Fechas especiales
    fechasEspeciales,
    agregarFechaEspecial,
    eliminarFechaEspecial,
    // Ruleta
    ruletaPersonalizada,
    actualizarRuletaPersonalizada,
    // Escucha Juntos
    sesionMusica,
    iniciarSesionMusica,
    actualizarSesionMusica,
    salirSesionMusica,
    miId,
    // Álbum de fotos
    album,
    agregarFotoAlbum,
    eliminarFotoAlbum,
    // Ubicación
    ubicacionPareja,
    actualizarUbicacion,
    detenerCompartirUbicacion,
    // Premium
    isPremium,
    // Onboarding
    hasSeenOnboarding,
    setHasSeenOnboarding: handleSetHasSeenOnboarding,
    // Dibujos overlay
    dibujosDashboard,
    dibujosChat,
    actualizarDibujosDashboard: async (nuevosTrazos) => {
      try {
        setDibujosDashboard(nuevosTrazos);
        if (parejaId) {
          await updateDoc(doc(db, 'parejas', parejaId), {
            dibujosDashboard: nuevosTrazos
          });
        }
      } catch (error) {
        Alert.alert('Error', 'No se pudo guardar el dibujo.');
      }
    },
    actualizarDibujosChat: async (nuevosTrazos) => {
      try {
        setDibujosChat(nuevosTrazos);
        if (parejaId) {
          await updateDoc(doc(db, 'parejas', parejaId), {
            dibujosChat: nuevosTrazos
          });
        }
      } catch (error) {
        Alert.alert('Error', 'No se pudo guardar el dibujo.');
      }
    },
    // Reset
    resetearTodo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp debe usarse dentro de AppProvider');
  }
  return context;
}

