import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PanResponder,
  Dimensions,
  Animated,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const COLORES = [
  '#EC4899', // Rosa
  '#EF4444', // Rojo
  '#F97316', // Naranja
  '#EAB308', // Amarillo
  '#22C55E', // Verde
  '#3B82F6', // Azul
  '#8B5CF6', // Morado
  '#FFFFFF', // Blanco
];

const GROSORES = [
  { id: 'fino', size: 3, label: 'S' },
  { id: 'medio', size: 6, label: 'M' },
  { id: 'grueso', size: 12, label: 'L' },
];

export default function DibujoOverlay({ 
  visible, 
  onClose, 
  trazos = [], 
  onTrazosChange,
  mostrarControles = true,
  onAnimarDibujo,
}) {
  const [colorActual, setColorActual] = useState(COLORES[0]);
  const [grosorActual, setGrosorActual] = useState(GROSORES[1]); // Medio por defecto
  const [trazoActual, setTrazoActual] = useState(null);
  const [modoActivo, setModoActivo] = useState(mostrarControles);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0, visible: false });
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  // Refs para acceder a valores actuales en el PanResponder
  const modoActivoRef = useRef(modoActivo);
  const mostrarControlesRef = useRef(mostrarControles);
  const colorActualRef = useRef(colorActual);
  const grosorActualRef = useRef(grosorActual);
  const trazoActualRef = useRef(trazoActual);
  const trazosRef = useRef(trazos);

  // Mantener refs sincronizados
  useEffect(() => { modoActivoRef.current = modoActivo; }, [modoActivo]);
  useEffect(() => { mostrarControlesRef.current = mostrarControles; }, [mostrarControles]);
  useEffect(() => { colorActualRef.current = colorActual; }, [colorActual]);
  useEffect(() => { grosorActualRef.current = grosorActual; }, [grosorActual]);
  useEffect(() => { trazoActualRef.current = trazoActual; }, [trazoActual]);
  useEffect(() => { trazosRef.current = trazos; }, [trazos]);
  
  // Animaciones para los dibujos
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const moveAnim = useRef(new Animated.Value(0)).current;
  const [animacionActiva, setAnimacionActiva] = useState(false);

  // Activar modo cuando se abre el overlay
  useEffect(() => {
    if (visible && mostrarControles) {
      setModoActivo(true);
      modoActivoRef.current = true;
    }
  }, [visible, mostrarControles]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: visible ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  // Animación de pulso (para corazones)
  useEffect(() => {
    if (animacionActiva) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
      
      // Animación de movimiento (para autos, etc)
      Animated.loop(
        Animated.sequence([
          Animated.timing(moveAnim, {
            toValue: 20,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(moveAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
      moveAnim.setValue(0);
    }
  }, [animacionActiva]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => modoActivoRef.current && mostrarControlesRef.current,
      onMoveShouldSetPanResponder: () => modoActivoRef.current && mostrarControlesRef.current,
      
      onPanResponderGrant: (evt) => {
        if (!modoActivoRef.current) return;
        const { locationX, locationY } = evt.nativeEvent;
        setCursorPos({ x: locationX, y: locationY, visible: true });
        const nuevoTrazo = {
          id: Date.now(),
          path: `M${locationX},${locationY}`,
          color: colorActualRef.current,
          strokeWidth: grosorActualRef.current.size,
        };
        setTrazoActual(nuevoTrazo);
        trazoActualRef.current = nuevoTrazo;
      },
      
      onPanResponderMove: (evt) => {
        if (!modoActivoRef.current || !trazoActualRef.current) return;
        const { locationX, locationY } = evt.nativeEvent;
        setCursorPos({ x: locationX, y: locationY, visible: true });
        setTrazoActual(prev => {
          if (!prev) return null;
          const updated = {
            ...prev,
            path: `${prev.path} L${locationX},${locationY}`
          };
          trazoActualRef.current = updated;
          return updated;
        });
      },
      
      onPanResponderRelease: () => {
        if (!modoActivoRef.current || !trazoActualRef.current) return;
        const nuevosTrazos = [...trazosRef.current, trazoActualRef.current];
        onTrazosChange?.(nuevosTrazos);
        setTrazoActual(null);
        trazoActualRef.current = null;
        setCursorPos(prev => ({ ...prev, visible: false }));
      },
    })
  ).current;

  const handleBorrar = () => {
    onTrazosChange?.([]);
    setAnimacionActiva(false);
  };

  const handleCerrar = () => {
    setModoActivo(false);
    setCursorPos(prev => ({ ...prev, visible: false }));
    onClose?.();
  };

  const handleAnimar = () => {
    setAnimacionActiva(!animacionActiva);
    onAnimarDibujo?.(!animacionActiva);
  };

  const handleDeshacer = () => {
    if (trazos.length > 0) {
      const nuevosTrazos = trazos.slice(0, -1);
      onTrazosChange?.(nuevosTrazos);
    }
  };

  if (!visible && trazos.length === 0) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={modoActivo ? 'auto' : 'box-none'}>
      {/* Capa de dibujo */}
      <Animated.View 
        style={[
          StyleSheet.absoluteFill,
          animacionActiva && { 
            transform: [
              { scale: pulseAnim },
              { translateX: moveAnim }
            ] 
          }
        ]} 
        pointerEvents={modoActivo ? 'auto' : 'none'}
        {...(modoActivo ? panResponder.panHandlers : {})}
      >
        <Svg style={StyleSheet.absoluteFill}>
          {/* Trazos guardados */}
          {trazos.map(trazo => (
            <Path
              key={trazo.id}
              d={trazo.path}
              stroke={trazo.color}
              strokeWidth={trazo.strokeWidth || 4}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
          
          {/* Trazo actual */}
          {trazoActual && (
            <Path
              d={trazoActual.path}
              stroke={trazoActual.color}
              strokeWidth={trazoActual.strokeWidth || 4}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}

          {/* Cursor del lápiz */}
          {cursorPos.visible && modoActivo && (
            <>
              {/* Círculo exterior - preview del grosor */}
              <Circle
                cx={cursorPos.x}
                cy={cursorPos.y}
                r={grosorActual.size + 8}
                stroke="rgba(255,255,255,0.5)"
                strokeWidth={2}
                fill="none"
              />
              {/* Círculo interior - color actual */}
              <Circle
                cx={cursorPos.x}
                cy={cursorPos.y}
                r={grosorActual.size / 2}
                fill={colorActual}
              />
            </>
          )}
        </Svg>
      </Animated.View>

      {/* Controles - solo si está en modo edición */}
      {mostrarControles && visible && (
        <Animated.View 
          style={[styles.controlesContainer, { opacity: fadeAnim }]}
          pointerEvents="box-none"
        >
          {/* Header con título */}
          <View style={styles.headerOverlay}>
            <Text style={styles.headerTitulo}>✏️ Modo Dibujo</Text>
          </View>

          {/* Botón cerrar */}
          <TouchableOpacity style={styles.cerrarBtn} onPress={handleCerrar}>
            <Text style={styles.cerrarBtnTexto}>✕</Text>
          </TouchableOpacity>

          {/* Panel lateral izquierdo - Colores + Grosor */}
          <View style={styles.panelIzquierdo}>
            {/* Selector de colores */}
            <View style={styles.coloresPanel}>
              <Text style={styles.panelLabel}>🎨</Text>
              {COLORES.map(color => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorBtn,
                    { backgroundColor: color },
                    colorActual === color && styles.colorBtnActivo
                  ]}
                  onPress={() => setColorActual(color)}
                />
              ))}
            </View>

            {/* Selector de grosor */}
            <View style={styles.grosorPanel}>
              <Text style={styles.panelLabel}>📏</Text>
              {GROSORES.map(grosor => (
                <TouchableOpacity
                  key={grosor.id}
                  style={[
                    styles.grosorBtn,
                    grosorActual.id === grosor.id && styles.grosorBtnActivo
                  ]}
                  onPress={() => setGrosorActual(grosor)}
                >
                  <View 
                    style={[
                      styles.grosorPreview,
                      { 
                        width: grosor.size * 2,
                        height: grosor.size * 2,
                        backgroundColor: colorActual,
                      }
                    ]} 
                  />
                  <Text style={styles.grosorLabel}>{grosor.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Preview del lápiz actual */}
          <View style={styles.previewContainer}>
            <View style={styles.previewBox}>
              <View 
                style={[
                  styles.previewCircle, 
                  { 
                    backgroundColor: colorActual,
                    width: grosorActual.size * 3,
                    height: grosorActual.size * 3,
                  }
                ]} 
              />
              <Text style={styles.previewTexto}>
                {grosorActual.label} • {colorActual === '#FFFFFF' ? 'Blanco' : 'Color'}
              </Text>
            </View>
          </View>

          {/* Botones de acción */}
          <View style={styles.accionesPanel}>
            <TouchableOpacity style={styles.accionBtn} onPress={handleDeshacer}>
              <Text style={styles.accionEmoji}>↩️</Text>
              <Text style={styles.accionTexto}>Deshacer</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.accionBtn} onPress={handleBorrar}>
              <Text style={styles.accionEmoji}>🗑️</Text>
              <Text style={styles.accionTexto}>Borrar</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.accionBtn, animacionActiva && styles.accionBtnAnimando]} 
              onPress={handleAnimar}
            >
              <Text style={styles.accionEmoji}>{animacionActiva ? '⏹️' : '✨'}</Text>
              <Text style={styles.accionTexto}>{animacionActiva ? 'Parar' : 'Animar'}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.accionBtn, styles.accionBtnPrimario]} 
              onPress={handleCerrar}
            >
              <Text style={styles.accionEmoji}>✓</Text>
              <Text style={[styles.accionTexto, { color: '#FFFFFF' }]}>Listo</Text>
            </TouchableOpacity>
          </View>

          {/* Instrucción */}
          <View style={styles.instruccionContainer}>
            <Text style={styles.instruccionTexto}>
              ✏️ Dibuja con el dedo • Tu pareja lo verá en tiempo real
            </Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

// Componente botón flotante para activar el modo dibujo
export function BotonPlumon({ onPress, style }) {
  return (
    <TouchableOpacity style={[styles.botonPlumon, style]} onPress={onPress}>
      <Text style={styles.botonPlumonEmoji}>✏️</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  controlesContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  headerOverlay: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  headerTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    backgroundColor: 'rgba(99, 102, 241, 0.9)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
  cerrarBtn: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  cerrarBtnTexto: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  panelIzquierdo: {
    position: 'absolute',
    left: 12,
    top: '25%',
    gap: 16,
  },
  coloresPanel: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 24,
    padding: 10,
    gap: 8,
    alignItems: 'center',
  },
  panelLabel: {
    fontSize: 16,
    marginBottom: 4,
  },
  colorBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorBtnActivo: {
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.2 }],
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  grosorPanel: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 24,
    padding: 10,
    gap: 8,
    alignItems: 'center',
  },
  grosorBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  grosorBtnActivo: {
    borderColor: '#6366F1',
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
  },
  grosorPreview: {
    borderRadius: 50,
  },
  grosorLabel: {
    fontSize: 10,
    color: '#FFFFFF',
    marginTop: 2,
    fontWeight: '600',
  },
  previewContainer: {
    position: 'absolute',
    top: 60,
    left: 80,
  },
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  previewCircle: {
    borderRadius: 50,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  previewTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  accionesPanel: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 20,
  },
  accionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  accionBtnPrimario: {
    backgroundColor: '#6366F1',
  },
  accionBtnAnimando: {
    backgroundColor: '#EC4899',
  },
  accionEmoji: {
    fontSize: 16,
  },
  accionTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  instruccionContainer: {
    position: 'absolute',
    bottom: 60,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  instruccionTexto: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    overflow: 'hidden',
  },
  // Botón flotante
  botonPlumon: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  botonPlumonEmoji: {
    fontSize: 24,
  },
});
