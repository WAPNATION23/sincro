# 🚀 Pasos para Subir Sincro a Google Play (Testing Cerrado)

## Prerrequisitos

1. **Cuenta de Google Play Console** ($25 USD una vez)
2. **EAS CLI instalado:** `npm install -g eas-cli`
3. **Logueado en Expo:** `eas login`

---

## 📦 PASO 1: Construir el App Bundle

```powershell
# Navegar al proyecto
cd c:\Users\micha\sincro

# Construir para testing cerrado (genera .aab para Play Store)
eas build --platform android --profile closed-testing
```

Esto toma ~10-15 minutos. Al finalizar recibirás un link para descargar el `.aab`

---

## 📱 PASO 2: Configurar Google Play Console

### A. Crear la App (si es primera vez)
1. Ve a [Google Play Console](https://play.google.com/console)
2. Click "Crear aplicación"
3. Nombre: **Sincro - Agenda de Pareja**
4. Idioma: Español
5. App/Juego: App
6. Gratis/Pago: Gratis

### B. Completar Ficha de la Tienda
- **Descripción corta:** La app perfecta para parejas 💕
- **Descripción completa:** (copiar de APP_STORE_GUIDE.md)
- **Icono:** 512x512 (assets/icon.png escalado)
- **Gráfico de funciones:** 1024x500
- **Screenshots:** Mínimo 2 (teléfono)

### C. Clasificación de Contenido
1. Ir a "Política" → "Clasificación de contenido"
2. Completar cuestionario IARC
3. Nuestra app debería ser: **Todos** o **+3**

### D. Público Objetivo
- Rango de edad: 18+
- No es para niños

---

## 🧪 PASO 3: Configurar Testing Cerrado

### A. Crear Track de Testing Cerrado
1. Ir a "Pruebas" → "Pruebas cerradas"
2. Click "Crear pista"
3. Nombre: "Alpha Testers"

### B. Añadir los 20 Testers
1. Click "Administrar testers"
2. Crear lista de correo: "Fundadores Sincro"
3. Añadir emails de los 19 panas + tú:

```
tester1@gmail.com
tester2@gmail.com
tester3@gmail.com
... (añadir los 20 emails)
```

### C. Subir el App Bundle
1. Click "Crear nueva versión"
2. Subir el archivo `.aab` de EAS
3. Añadir notas de versión:
```
🎉 Primera versión de testing
- Dashboard con semáforo emocional
- Chat en tiempo real
- Calendario compartido
- Finanzas de pareja
- 🆕 Mini Juego Gusano Battle
- Y mucho más...
```
4. Click "Guardar" → "Revisar versión" → "Iniciar lanzamiento"

---

## 📧 PASO 4: Invitar a los Testers

### Cada tester debe:
1. Recibir email de invitación de Google Play
2. Aceptar la invitación (link en el email)
3. Descargar desde Play Store (puede tardar 1-2 horas)

### Link de Opt-in (compartir con testers):
El link aparece en "Pruebas cerradas" → "Administrar testers"
```
https://play.google.com/apps/testing/com.waapnation.sincro
```

---

## 🔧 PASO 5: Para Próximas Actualizaciones

```powershell
# Incrementar versión automáticamente y construir
eas build --platform android --profile closed-testing --auto-submit
```

O manualmente:
1. Construir nuevo `.aab`
2. Subir a la misma pista de testing cerrado
3. Los testers recibirán actualización automática

---

## 📋 Checklist Final

```
[ ] Cuenta de Google Play Console activa
[ ] App creada en la consola
[ ] Ficha de tienda completa
[ ] Clasificación de contenido completada  
[ ] Política de privacidad publicada (PRIVACY_POLICY.md → URL pública)
[ ] App Bundle (.aab) subido
[ ] Lista de 20 testers creada
[ ] Versión de testing publicada
[ ] Link de opt-in compartido con testers
```

---

## ⚠️ Notas Importantes

1. **Tiempo de revisión:** Google puede tardar 1-3 días en aprobar incluso testing cerrado
2. **Mínimo testers:** Para publicar a producción necesitas al menos 20 testers durante 14 días
3. **Política de privacidad:** OBLIGATORIA - debe estar en una URL pública

### URL de Política de Privacidad
Puedes usar GitHub Pages:
```
https://waapnation.github.io/sincro/privacy
```

O crear una página simple en tu hosting.

---

## 🆘 Problemas Comunes

### "App rechazada"
- Revisar que tengas todos los permisos justificados
- Verificar política de privacidad
- Asegurar que no haya contenido prohibido

### "Los testers no pueden ver la app"
- Verificar que aceptaron la invitación
- Esperar 1-2 horas después de publicar
- Revisar que el email sea el correcto

### "Build falla"
```powershell
# Limpiar caché
eas build:configure
eas build --platform android --profile closed-testing --clear-cache
```

---

## 🎯 Meta: 20 Testers por 14 días

Para pasar a producción en Google Play:
- ✅ 20 testers activos
- ✅ 14 días de testing continuo
- ✅ Formulario de seguridad de datos completado
- ✅ Sin crashes críticos

---

¡Éxito con el lanzamiento! 🚀💕

*WaapNation Team*
