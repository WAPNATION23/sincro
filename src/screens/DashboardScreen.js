import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext';
import SemaforoEmocional from '../components/SemaforoEmocional';
import EventoCard from '../components/EventoCard';
import DibujoOverlay, { BotonPlumon } from '../components/DibujoOverlay';

export default function DashboardScreen() {
  const { 
    pareja, 
    getProximoEvento, 
    getQuienPagaHoy, 
    calcularFinanzas,
    dibujosDashboard,
    actualizarDibujosDashboard,
    fechasEspeciales,
  } = useApp();
  
  const [modoDibujo, setModoDibujo] = useState(false);
  const proximoEvento = getProximoEvento();
  const quienPagaHoy = getQuienPagaHoy();
  const finanzas = calcularFinanzas();

  // Calcular próxima fecha especial
  const getProximaFechaEspecial = () => {
    if (!fechasEspeciales || fechasEspeciales.length === 0) return null;
    
    const hoy = new Date();
    let proximaFecha = null;
    let diasMinimos = Infinity;

    fechasEspeciales.forEach(fecha => {
      const [year, month, day] = fecha.fecha.split('-').map(Number);
      let proximaOcurrencia = new Date(hoy.getFullYear(), month - 1, day);
      
      if (proximaOcurrencia < hoy) {
        proximaOcurrencia = new Date(hoy.getFullYear() + 1, month - 1, day);
      }
      
      const diffDays = Math.ceil((proximaOcurrencia - hoy) / (1000 * 60 * 60 * 24));
      
      if (diffDays < diasMinimos) {
        diasMinimos = diffDays;
        proximaFecha = { ...fecha, diasRestantes: diffDays };
      }
    });

    return proximaFecha;
  };

  const proximaFechaEspecial = getProximaFechaEspecial();

  const getHoraDelDia = () => {
    const hora = new Date().getHours();
    if (hora < 12) return 'Buenos días';
    if (hora < 19) return 'Buenas tardes';
    return 'Buenas noches';
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header con saludo */}
        <View style={styles.header}>
          <Text style={styles.saludo}>{getHoraDelDia()} 👋</Text>
          <Text style={styles.nombres}>
            {pareja.el.emoji} {pareja.el.nombre} & {pareja.ella.emoji} {pareja.ella.nombre}
          </Text>
        </View>

        {/* Cuenta regresiva para fecha especial */}
        {proximaFechaEspecial && (
          <View style={styles.cuentaRegresiva}>
            <View style={styles.cuentaRegresivaContent}>
              <Text style={styles.cuentaRegresivaEmoji}>{proximaFechaEspecial.emoji}</Text>
              <View style={styles.cuentaRegresivaTextos}>
                <Text style={styles.cuentaRegresivaTitulo}>
                  {proximaFechaEspecial.diasRestantes === 0 ? '¡Es hoy!' : `Faltan ${proximaFechaEspecial.diasRestantes} días`}
                </Text>
                <Text style={styles.cuentaRegresivaSubtitulo}>
                  {proximaFechaEspecial.nombreTipo || proximaFechaEspecial.titulo}
                </Text>
              </View>
              <Text style={styles.cuentaRegresivaCorazon}>💕</Text>
            </View>
          </View>
        )}

        {/* Tarjetas de resumen */}
        <View style={styles.tarjetasContainer}>
          {/* Quién paga hoy */}
          <View style={[styles.tarjeta, styles.tarjetaPago]}>
            <Text style={styles.tarjetaTitulo}>💳 Hoy le toca a...</Text>
            <Text style={styles.tarjetaValor}>
              {quienPagaHoy || 'Sin pagos hoy'}
            </Text>
          </View>

          {/* Balance rápido */}
          <View style={[styles.tarjeta, styles.tarjetaBalance]}>
            <Text style={styles.tarjetaTitulo}>⚖️ Balance</Text>
            <Text style={styles.tarjetaValorSmall}>
              {finanzas.quienDebe === 'el' ? pareja.el.nombre : pareja.ella.nombre} debe
            </Text>
            <Text style={styles.tarjetaValor}>
              ${finanzas.diferencia.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Próximo evento */}
        <View style={styles.seccion}>
          <Text style={styles.seccionTitulo}>📅 Próximo Evento</Text>
          {proximoEvento ? (
            <EventoCard evento={proximoEvento} compact />
          ) : (
            <View style={styles.sinEventos}>
              <Text style={styles.sinEventosTexto}>No hay eventos próximos</Text>
            </View>
          )}
        </View>

        {/* Semáforo Emocional */}
        <SemaforoEmocional />

        {/* Nota de dibujo si hay */}
        {dibujosDashboard && dibujosDashboard.length > 0 && !modoDibujo && (
          <View style={styles.notaDibujo}>
            <Text style={styles.notaDibujoTexto}>
              ✏️ Tu pareja te dejó un mensaje dibujado arriba
            </Text>
          </View>
        )}

        {/* Mensaje de bienvenida */}
        <View style={styles.mensajeBienvenida}>
          <Text style={styles.mensajeBienvenidaTexto}>
            💕 Sincro
          </Text>
          <Text style={styles.mensajeBienvenidaSub}>
            Tu agenda de pareja sincronizada
          </Text>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Overlay de dibujo - siempre visible para mostrar trazos */}
      <DibujoOverlay
        visible={modoDibujo}
        onClose={() => setModoDibujo(false)}
        trazos={dibujosDashboard || []}
        onTrazosChange={actualizarDibujosDashboard}
        mostrarControles={modoDibujo}
      />

      {/* Botón para activar modo dibujo */}
      {!modoDibujo && (
        <BotonPlumon onPress={() => setModoDibujo(true)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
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
  saludo: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  nombres: {
    fontSize: 18,
    color: '#E0E7FF',
    fontWeight: '500',
  },
  tarjetasContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: -20,
    gap: 12,
  },
  tarjeta: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  tarjetaPago: {
    borderTopWidth: 4,
    borderTopColor: '#10B981',
  },
  tarjetaBalance: {
    borderTopWidth: 4,
    borderTopColor: '#F59E0B',
  },
  tarjetaTitulo: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
    fontWeight: '500',
  },
  tarjetaValor: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  tarjetaValorSmall: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 2,
  },
  seccion: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  seccionTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    marginLeft: 4,
  },
  sinEventos: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  sinEventosTexto: {
    color: '#9CA3AF',
    fontSize: 15,
  },
  notaDibujo: {
    backgroundColor: '#FEF3C7',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  notaDibujoTexto: {
    fontSize: 14,
    color: '#92400E',
    fontWeight: '500',
  },
  mensajeBienvenida: {
    backgroundColor: '#EEF2FF',
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#C7D2FE',
  },
  mensajeBienvenidaTexto: {
    fontSize: 24,
    marginBottom: 4,
  },
  mensajeBienvenidaSub: {
    fontSize: 14,
    color: '#6366F1',
    textAlign: 'center',
  },
  cuentaRegresiva: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: -10,
    backgroundColor: '#FDF2F8',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#FBCFE8',
  },
  cuentaRegresivaContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cuentaRegresivaEmoji: {
    fontSize: 36,
    marginRight: 12,
  },
  cuentaRegresivaTextos: {
    flex: 1,
  },
  cuentaRegresivaTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#BE185D',
  },
  cuentaRegresivaSubtitulo: {
    fontSize: 14,
    color: '#9D174D',
    marginTop: 2,
  },
  cuentaRegresivaCorazon: {
    fontSize: 24,
  },
});
