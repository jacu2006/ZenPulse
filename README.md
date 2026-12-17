<p align="center">
  <img src="docs/screenshots/Logo.png" alt="ZenPulse Logo" width="120" />
</p>

<h1 align="center">ZenPulse</h1>

<p align="center">
  <strong>Gestor de energía personal, enfoque y bienestar para Android.</strong><br />
  Organiza tus tareas según tu nivel de energía, mantén sesiones de concentración y recarga cuando lo necesites.
</p>

<p align="center">
  <a href="https://zenpulseapp.netlify.app/"><strong>Descargar la app desde la Landing Page</strong></a>
</p>

---

## Descarga

Puedes descargar la aplicación directamente desde su página oficial:
**[https://zenpulseapp.netlify.app/](https://zenpulseapp.netlify.app/)**

## ¿Qué hace ZenPulse?

ZenPulse te ayuda a gestionar tu productividad diaria sin agotarte, adaptando tu flujo de trabajo a tu estado físico y mental:

- **Panel de Energía (Dashboard):** Visualiza tu estado actual, progreso diario y nivel.
- **Modo Enfoque (Focus View & Focus Card):** Sesiones de concentración dedicadas para avanzar en tus tareas prioritarias.
- **Registro de Ánimo (Mood Check):** Monitorea cómo te sientes para ajustar tu carga de trabajo.
- **Modo Recarga (Recharge Mode):** Espacios guiados para descansar y recuperar energía.
- **Depósito de Tareas (Task Deposit):** Guarda y organiza pendientes según la energía que requieren.
- **Resumen y Niveles (Summary & Level Details):** Revisa tu historial, logros y evolución.
- **Notificaciones Locales y Háptica:** Recordatorios nativos en Android y retroalimentación táctil.
- **Tema Claro y Oscuro:** Interfaz adaptable para usarla cómodamente a cualquier hora.

## Capturas de pantalla

### Modo Claro
<p align="center">
  <img src="docs/screenshots/claro_1.jpg" alt="ZenPulse Modo Claro 1" width="250" />
  <img src="docs/screenshots/claro_2.jpg" alt="ZenPulse Modo Claro 2" width="250" />
  <img src="docs/screenshots/claro_3.jpg" alt="ZenPulse Modo Claro 3" width="250" />
</p>

### Modo Oscuro
<p align="center">
  <img src="docs/screenshots/oscuro_1.jpg" alt="ZenPulse Modo Oscuro 1" width="250" />
  <img src="docs/screenshots/oscuro_2.jpg" alt="ZenPulse Modo Oscuro 2" width="250" />
  <img src="docs/screenshots/oscuro_3.jpg" alt="ZenPulse Modo Oscuro 3" width="250" />
</p>

## Stack Tecnológico

- **Frontend:** React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons
- **Móvil (Android):** Capacitor 8 (`@capacitor/android`, `@capacitor/local-notifications`, `@capacitor/haptics`, `@capacitor/status-bar`)

## Desarrollo local

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo (web)
npm run dev

# Compilar para producción y sincronizar con Android
npm run build
npx cap sync android
```
