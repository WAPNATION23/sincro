// ============================================
// UTILIDADES DE SEGURIDAD - SINCRO APP
// ============================================
// Funciones para validar y sanitizar datos de entrada

/**
 * Sanitiza un string removiendo caracteres potencialmente peligrosos
 * @param {string} input - Texto a sanitizar
 * @param {number} maxLength - Longitud máxima permitida
 * @returns {string} - Texto sanitizado
 */
export const sanitizeString = (input, maxLength = 500) => {
  if (typeof input !== 'string') return '';
  
  return input
    .trim()
    .slice(0, maxLength)
    // Remover caracteres de control
    .replace(/[\x00-\x1F\x7F]/g, '')
    // Escapar caracteres HTML básicos
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
};

/**
 * Valida que un email tenga formato correcto
 * @param {string} email - Email a validar
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return typeof email === 'string' && emailRegex.test(email);
};

/**
 * Valida que un monto sea un número válido y positivo
 * @param {number} monto - Monto a validar
 * @param {number} max - Monto máximo permitido
 * @returns {boolean}
 */
export const isValidMonto = (monto, max = 10000000) => {
  return typeof monto === 'number' && 
         !isNaN(monto) && 
         monto >= 0 && 
         monto <= max;
};

/**
 * Valida que una fecha sea válida
 * @param {Date|string} fecha - Fecha a validar
 * @returns {boolean}
 */
export const isValidDate = (fecha) => {
  const date = new Date(fecha);
  return date instanceof Date && !isNaN(date);
};

/**
 * Valida un código de vinculación (6 caracteres alfanuméricos)
 * @param {string} codigo - Código a validar
 * @returns {boolean}
 */
export const isValidCodigo = (codigo) => {
  const codigoRegex = /^[A-Z0-9]{6}$/;
  return typeof codigo === 'string' && codigoRegex.test(codigo);
};

/**
 * Genera un código de vinculación seguro
 * @returns {string} - Código de 6 caracteres
 */
export const generarCodigoSeguro = () => {
  const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Sin I, O, 0, 1 para evitar confusión
  let codigo = '';
  
  // Usar crypto si está disponible (más seguro)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint32Array(6);
    crypto.getRandomValues(array);
    for (let i = 0; i < 6; i++) {
      codigo += caracteres[array[i] % caracteres.length];
    }
  } else {
    // Fallback a Math.random
    for (let i = 0; i < 6; i++) {
      codigo += caracteres[Math.floor(Math.random() * caracteres.length)];
    }
  }
  
  return codigo;
};

/**
 * Valida un objeto de evento antes de guardarlo
 * @param {object} evento - Evento a validar
 * @returns {{valid: boolean, errors: string[]}}
 */
export const validarEvento = (evento) => {
  const errors = [];
  
  if (!evento.titulo || evento.titulo.trim().length === 0) {
    errors.push('El título es requerido');
  }
  if (evento.titulo && evento.titulo.length > 200) {
    errors.push('El título no puede exceder 200 caracteres');
  }
  if (!evento.fecha || !isValidDate(evento.fecha)) {
    errors.push('La fecha no es válida');
  }
  
  return { valid: errors.length === 0, errors };
};

/**
 * Valida un objeto de gasto antes de guardarlo
 * @param {object} gasto - Gasto a validar
 * @returns {{valid: boolean, errors: string[]}}
 */
export const validarGasto = (gasto) => {
  const errors = [];
  
  if (!gasto.concepto || gasto.concepto.trim().length === 0) {
    errors.push('El concepto es requerido');
  }
  if (gasto.concepto && gasto.concepto.length > 200) {
    errors.push('El concepto no puede exceder 200 caracteres');
  }
  if (!isValidMonto(gasto.monto)) {
    errors.push('El monto debe ser un número válido entre 0 y 10,000,000');
  }
  if (!gasto.pagadoPor || !['el', 'ella'].includes(gasto.pagadoPor)) {
    errors.push('Debe indicar quién pagó');
  }
  
  return { valid: errors.length === 0, errors };
};

/**
 * Valida un mensaje de chat antes de enviarlo
 * @param {object} mensaje - Mensaje a validar
 * @returns {{valid: boolean, errors: string[]}}
 */
export const validarMensaje = (mensaje) => {
  const errors = [];
  
  if (!mensaje.texto || mensaje.texto.trim().length === 0) {
    errors.push('El mensaje no puede estar vacío');
  }
  if (mensaje.texto && mensaje.texto.length > 5000) {
    errors.push('El mensaje no puede exceder 5000 caracteres');
  }
  
  return { valid: errors.length === 0, errors };
};

/**
 * Rate limiter simple para prevenir spam
 */
class RateLimiter {
  constructor(maxRequests = 10, windowMs = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = [];
  }
  
  canMakeRequest() {
    const now = Date.now();
    // Limpiar requests viejas
    this.requests = this.requests.filter(time => now - time < this.windowMs);
    
    if (this.requests.length >= this.maxRequests) {
      return false;
    }
    
    this.requests.push(now);
    return true;
  }
  
  reset() {
    this.requests = [];
  }
}

// Exportar instancias de rate limiters
export const chatRateLimiter = new RateLimiter(30, 60000); // 30 mensajes por minuto
export const apiRateLimiter = new RateLimiter(100, 60000); // 100 requests por minuto

export default {
  sanitizeString,
  isValidEmail,
  isValidMonto,
  isValidDate,
  isValidCodigo,
  generarCodigoSeguro,
  validarEvento,
  validarGasto,
  validarMensaje,
  chatRateLimiter,
  apiRateLimiter,
};
