import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

const COLORES_RULETA = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#85C1E9', '#F8B500', '#00CED1',
];

const CATEGORIAS_DEFAULT = {
  comida: {
    nombre: '🍕 ¿Qué comemos?',
    opciones: ['Pizza', 'Sushi', 'Tacos', 'Hamburguesa', 'Pasta', 'Ensalada', 'Comida china', 'Pollo'],
  },
  pelicula: {
    nombre: '🎬 ¿Qué vemos?',
    opciones: ['Comedia', 'Terror', 'Romance', 'Acción', 'Documental', 'Animación', 'Drama', 'Ciencia ficción'],
  },
  actividad: {
    nombre: '🎯 ¿Qué hacemos?',
    opciones: ['Pasear', 'Cine', 'Cocinar juntos', 'Juegos de mesa', 'Netflix', 'Ejercicio', 'Ir de compras', 'Noche romántica'],
  },
  lugar: {
    nombre: '📍 ¿A dónde vamos?',
    opciones: ['Parque', 'Centro comercial', 'Playa', 'Montaña', 'Cafetería', 'Museo', 'Restaurante', 'Casa de amigos'],
  },
};

export default function RuletaScreen() {
  const { ruletaPersonalizada, actualizarRuletaPersonalizada } = useApp();
  const [categoriaActual, setCategoriaActual] = useState('comida');
  const [resultado, setResultado] = useState(null);
  const [girando, setGirando] = useState(false);
  const [mostrarEditor, setMostrarEditor] = useState(false);
  const [nuevaOpcion, setNuevaOpcion] = useState('');
  
  const rotacion = useRef(new Animated.Value(0)).current;

  const categorias = ruletaPersonalizada || CATEGORIAS_DEFAULT;
  const opcionesActuales = categorias[categoriaActual]?.opciones || [];

  const girarRuleta = () => {
    if (girando || opcionesActuales.length === 0) return;

    setGirando(true);
    setResultado(null);

    // Elegir un índice ganador aleatorio
    const indiceGanador = Math.floor(Math.random() * opcionesActuales.length);
    
    // Calcular cuántos grados representa cada opción
    const anguloPorOpcion = 360 / opcionesActuales.length;
    
    // La aguja está arriba (posición 0 grados = 12 en punto)
    // Las opciones se dibujan empezando desde arriba en sentido horario
    // Para que el índice X quede arriba, necesitamos rotar: -X * anguloPorOpcion
    // Pero como giramos en positivo (horario), hacemos el inverso
    const vueltas = 5 + Math.floor(Math.random() * 3);
    
    // El ángulo donde la aguja apunta al centro de la opción ganadora
    // Como las opciones van de 0 a N-1, y la opción 0 está arriba
    // Para que la opción X quede arriba después del giro:
    const anguloParaOpcion = (opcionesActuales.length - indiceGanador) * anguloPorOpcion;
    const destinoFinal = vueltas * 360 + anguloParaOpcion;

    rotacion.setValue(0);
    
    Animated.timing(rotacion, {
      toValue: destinoFinal,
      duration: 4000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setGirando(false);
      setResultado(opcionesActuales[indiceGanador]);
    });
  };

  const spin = rotacion.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  const agregarOpcion = () => {
    if (!nuevaOpcion.trim()) return;
    
    const nuevasCategorias = {
      ...categorias,
      [categoriaActual]: {
        ...categorias[categoriaActual],
        opciones: [...opcionesActuales, nuevaOpcion.trim()],
      },
    };
    
    if (actualizarRuletaPersonalizada) {
      actualizarRuletaPersonalizada(nuevasCategorias);
    }
    setNuevaOpcion('');
  };

  const eliminarOpcion = (opcion) => {
    const nuevasCategorias = {
      ...categorias,
      [categoriaActual]: {
        ...categorias[categoriaActual],
        opciones: opcionesActuales.filter(o => o !== opcion),
      },
    };
    
    if (actualizarRuletaPersonalizada) {
      actualizarRuletaPersonalizada(nuevasCategorias);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>🎲 ¿Qué Hacemos Hoy?</Text>

      {/* Selector de categorías */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriasScroll}>
        {Object.entries(categorias).map(([key, cat]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.categoriaBtn,
              categoriaActual === key && styles.categoriaBtnActiva,
            ]}
            onPress={() => {
              setCategoriaActual(key);
              setResultado(null);
            }}
          >
            <Text style={[
              styles.categoriaBtnText,
              categoriaActual === key && styles.categoriaBtnTextActiva,
            ]}>
              {cat.nombre}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Ruleta */}
      <View style={styles.ruletaContainer}>
        <View style={styles.pointer}>
          <Text style={styles.pointerText}>▼</Text>
        </View>
        
        <Animated.View style={[styles.ruleta, { transform: [{ rotate: spin }] }]}>
          {opcionesActuales.map((opcion, index) => {
            const angulo = (360 / opcionesActuales.length) * index;
            return (
              <View
                key={index}
                style={[
                  styles.ruletaSeccion,
                  {
                    transform: [
                      { rotate: `${angulo}deg` },
                      { translateY: -75 },
                    ],
                    backgroundColor: COLORES_RULETA[index % COLORES_RULETA.length],
                  },
                ]}
              >
                <Text style={styles.ruletaTexto} numberOfLines={1}>
                  {opcion}
                </Text>
              </View>
            );
          })}
        </Animated.View>

        <TouchableOpacity
          style={[styles.botonGirar, girando && styles.botonGirarDisabled]}
          onPress={girarRuleta}
          disabled={girando}
        >
          <Text style={styles.botonGirarText}>
            {girando ? '🎰' : '¡GIRAR!'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Resultado */}
      {resultado && (
        <View style={styles.resultadoContainer}>
          <Text style={styles.resultadoLabel}>✨ ¡Han elegido! ✨</Text>
          <Text style={styles.resultadoTexto}>{resultado}</Text>
        </View>
      )}

      {/* Botón editar */}
      <TouchableOpacity
        style={styles.editarBtn}
        onPress={() => setMostrarEditor(!mostrarEditor)}
      >
        <Text style={styles.editarBtnText}>
          {mostrarEditor ? '❌ Cerrar editor' : '✏️ Personalizar opciones'}
        </Text>
      </TouchableOpacity>

      {/* Editor de opciones */}
      {mostrarEditor && (
        <View style={styles.editorContainer}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Nueva opción..."
              value={nuevaOpcion}
              onChangeText={setNuevaOpcion}
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity style={styles.addBtn} onPress={agregarOpcion}>
              <Text style={styles.addBtnText}>+</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.opcionesList} showsVerticalScrollIndicator={false}>
            {opcionesActuales.map((opcion, index) => (
              <View key={index} style={styles.opcionItem}>
                <Text style={styles.opcionText}>{opcion}</Text>
                <TouchableOpacity onPress={() => eliminarOpcion(opcion)}>
                  <Text style={styles.deleteText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  titulo: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  categoriasScroll: {
    maxHeight: 60,
    paddingHorizontal: 16,
  },
  categoriaBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  categoriaBtnActiva: {
    backgroundColor: '#6366F1',
  },
  categoriaBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  categoriaBtnTextActiva: {
    color: '#FFFFFF',
  },
  ruletaContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    height: 280,
  },
  pointer: {
    position: 'absolute',
    top: 0,
    zIndex: 10,
  },
  pointerText: {
    fontSize: 32,
    color: '#6366F1',
  },
  ruleta: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  ruletaSeccion: {
    position: 'absolute',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    minWidth: 60,
    alignItems: 'center',
  },
  ruletaTexto: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  botonGirar: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  botonGirarDisabled: {
    backgroundColor: '#9CA3AF',
  },
  botonGirarText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  resultadoContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  resultadoLabel: {
    fontSize: 16,
    color: '#6366F1',
    marginBottom: 8,
  },
  resultadoTexto: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
  },
  editarBtn: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
  },
  editarBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
  },
  editorContainer: {
    marginHorizontal: 20,
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    maxHeight: 200,
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  input: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    marginRight: 8,
    color: '#1F2937',
  },
  addBtn: {
    width: 44,
    height: 44,
    backgroundColor: '#6366F1',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  opcionesList: {
    maxHeight: 120,
  },
  opcionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  opcionText: {
    fontSize: 14,
    color: '#374151',
  },
  deleteText: {
    fontSize: 16,
  },
});
