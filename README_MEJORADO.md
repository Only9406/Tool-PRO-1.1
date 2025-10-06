# CryptoBot Pro - Bot de Trading de Criptomonedas Mejorado

![CryptoBot Pro](https://via.placeholder.com/800x400?text=CryptoBot+Pro+Dashboard)

Un bot de trading de criptomonedas completo con interfaz moderna, análisis en tiempo real y asistente de IA impulsado por inteligencia artificial.

## 🚀 **Características Principales**

### **Nuevas Funcionalidades Mejoradas**

#### 🤖 **Asistente de IA Integrado**
- Chat interactivo con asistente de trading
- Análisis de portafolio en tiempo real
- Recomendaciones personalizadas
- Interpretación de señales y alertas
- Gestión de riesgo inteligente

#### 📱 **Telegram Scraper Avanzado**
- Monitoreo de canales y grupos de Telegram
- Detección de señales de trading automáticas
- Configuración de filtros personalizados
- Integración con estrategias de compra/venta
- Panel de control en tiempo real

#### 🔑 **Gestión Centralizada de APIs**
- Configuración visual de todas las APIs
- Pruebas de conexión en vivo
- Monitoreo de límites y cuotas
- Gestión segura de credenciales
- Soporte para múltiples servicios

#### 🌐 **Análisis Web Inteligente**
- Análisis de sitios crypto con IA
- Evaluación de relevancia y riesgos
- Generación de informes ejecutivos
- Comparativa de servicios
- Recomendaciones de integración

### **Funcionalidades Existentes**

#### 📊 **Dashboard Principal**
- Métricas en tiempo real
- TOP10 tokens con scoring
- Estado general del bot
- Indicadores de rendimiento

#### 🎯 **Snipers & Copy Trading**
- Seguimiento de traders top
- Réplicas de estrategias
- Análisis de rendimiento
- Historial de operaciones

#### 🧪 **Simulador Avanzado**
- Simulación de estrategias sin riesgo
- Backtesting con datos históricos
- Reportes detallados
- Análisis de winrate y drawdown

#### 📈 **Análisis y Métricas**
- Gráficos interactivos
- Análisis de rendimiento
- Métricas de riesgo
- Optimización de estrategias

#### 🚨 **Sistema de Alertas**
- Alertas personalizadas
- Notificaciones en tiempo real
- Integración con múltiples canales
- Filtrado avanzado

#### 📝 **Logging Avanzado**
- Logs estructurados y filtrables
- Búsqueda avanzada
- Exportación de datos
- Monitoreo de sistema

## 🛠 **Instalación y Configuración**

### **Requisitos Previos**
- Node.js 18+ 
- npm o yarn
- API keys de los servicios (ver sección abajo)

### **Paso 1: Clonar el Repositorio**
```bash
git clone <repositorio>
cd crypto-bot-pro
```

### **Paso 2: Instalar Dependencias**
```bash
npm install
# o
yarn install
```

### **Paso 3: Configurar Variables de Entorno**
```bash
cp .env.example .env.local
```

Edita `.env.local` con tus API keys reales:

```env
COINGECKO_API_KEY=tu-api-key-de-coingecko-aqui
GMGN_API_KEY=tu-api-key-de-gmgn-aqui
SOLSCAN_API_KEY=tu-api-key-de-solscan-aqui
TWITTER_API_KEY=tu-twitter-api-key-aqui
TWITTER_BEARER_TOKEN=tu-twitter-bearer-token-aqui
TELEGRAM_BOT_TOKEN=tu-telegram-bot-token-aqui
```

### **Paso 4: Iniciar el Servidor**
```bash
npm run dev
# o
yarn dev
```

### **Paso 5: Acceder al Dashboard**
Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 🔑 **Obtención de API Keys**

### **CoinGecko API**
1. Visita [https://www.coingecko.com/api/documentation](https://www.coingecko.com/api/documentation)
2. Regístra una cuenta
3. Obtén tu API key gratuita o de pago
4. Añádela a `.env.local`

### **GMGN API**
1. Visita [https://docs.gmgn.ai/](https://docs.gmgn.ai/)
2. Regístra para acceso a la API de cooperación
3. Obtén tu API key
4. Configúrala en el dashboard

### **Solscan API**
1. Visita [https://pro-api.solscan.io/](https://pro-api.solscan.io/)
2. Regístra una cuenta pro
3. Obtén tu API key
4. Configura los límites de tasa

### **Twitter API**
1. Visita [https://developer.twitter.com/](https://developer.twitter.com/)
2. Crea una aplicación de desarrollador
3. Obtén API Key, Secret y Bearer Token
4. Configura permisos de lectura

### **Telegram Bot**
1. Habla con [BotFather](https://t.me/BotFather) en Telegram
2. Crea un nuevo bot
3. Obtén el token del bot
4. Configura los webhooks si es necesario

## 📊 **Guía de Uso**

### **Configuración Inicial**
1. **Configurar APIs**: Ve a "Config API" y añade todas tus keys
2. **Probar Conexiones**: Usa el botón "Probar Conexión" para cada API
3. **Habilitar Servicios**: Activa los servicios que quieras usar
4. **Configurar Telegram Scraper**: Crea tareas de monitoreo con filtros personalizados

### **Usando el Asistente de IA**
1. **Chat Interactivo**: Haz preguntas sobre trading, análisis o tu portafolio
2. **Acciones Rápidas**: Usa los botones predefinidos para consultas comunes
3. **Análisis Personalizado**: El asistente analiza tus datos y da recomendaciones

### **Telegram Scraper**
1. **Crear Tarea**: Define canales, palabras clave y filtros
2. **Configurar Trading**: Establece slippage, monto máximo y stop-loss
3. **Monitorear**: Observa las señales detectadas en tiempo real
4. **Ejecutar**: Activa las tareas para empezar a escanear

### **Análisis Web**
1. **Analizar Sitios**: Usa "Analizar Sitios" para evaluar servicios crypto
2. **Revisar Resultados**: Consulta el análisis de relevancia y riesgos
3. **Generar Informes**: Obtén resúmenes ejecutivos con recomendaciones

## 🏗 **Arquitectura del Sistema**

```
Frontend (Next.js 15)
├── Dashboard Principal
├── Asistente de IA
├── Telegram Scraper
├── Análisis Web
├── Configuración de APIs
└── Componentes UI (Shadcn/ui)

Backend (FastAPI/Node.js)
├── API Routes
├── WebSocket Server
├── Database (SQLite)
└── File System

Integraciones Externas
├── CoinGecko API
├── GMGN API
├── Solscan API
├── Twitter API
├── Telegram API
└── DEXScreener API
```

## 🔧 **Configuración Avanzada**

### **Variables de Entorno Opcionales**
```env
# Configuración de Base de Datos
DATABASE_URL="file:./dev.db"

# Configuración del Servidor
PORT=3000
NODE_ENV=development

# Logging
LOG_LEVEL=info

# WebSocket
WS_PORT=3001
```

### **Personalización del Dashboard**
- Edita `tailwind.config.ts` para colores y temas
- Modifica `src/components/ui/` para componentes personalizados
- Ajusta `src/lib/` para lógica de negocio

### **Extensión de Funcionalidades**
- Añade nuevos componentes en `src/components/`
- Crea nuevas API routes en `src/app/api/`
- Extiende los servicios en `src/lib/`

## 🚨 **Consideraciones de Seguridad**

### **Protección de API Keys**
- Nunca commits `.env.local` al repositorio
- Usa variables de entorno para todas las keys
- Rota las keys regularmente
- Monitoriza el uso de las APIs

### **Seguridad de Trading**
- Empieza siempre en modo simulación
- Usa stop-loss y límites de monto
- Diversifica tus inversiones
- Nunca inviertas más de lo que puedes perder

### **Mejores Prácticas**
- Mantén el software actualizado
- Usa 2FA en todas las cuentas
- Haz backups regulares
- Monitoriza los logs del sistema

## 🐛 **Solución de Problemas**

### **Problemas Comunes**
1. **API no responde**: Verifica las keys y límites de tasa
2. **Telegram Scraper no funciona**: Revisa token y permisos del bot
3. **Asistente de IA lento**: Comprueba conexión a internet
4. **Dashboard no carga**: Verifica que el puerto 3000 esté libre

### **Logs y Diagnóstico**
- Revisa `dev.log` para errores del servidor
- Usa la consola del navegador para errores de frontend
- Monitoriza las pestañas de red en el dashboard

### **Soporte**
- Revisa la documentación de cada API
- Consulta los logs del sistema
- Abre un issue en el repositorio

## 📈 **Roadmap de Desarrollo**

### **Phase 1 - Funcionalidades Básicas** ✅
- [x] Dashboard principal
- [x] Simulador de trading
- [x] Snipers y copy trading
- [x] Sistema de alertas
- [x] Logging avanzado

### **Phase 2 - Mejoras de IA** ✅
- [x] Asistente de IA conversacional
- [x] Análisis de portafolio inteligente
- [x] Recomendaciones personalizadas
- [x] Detección de patrones

### **Phase 3 - Integración Social** ✅
- [x] Telegram Scraper avanzado
- [x] Análisis de sentimiento Twitter
- [x] Monitoreo de redes sociales
- [x] Detección de señales

### **Phase 4 - Análisis Avanzado** ✅
- [x] Análisis web de APIs
- [x] Evaluación de servicios
- [x] Informes ejecutivos
- [x] Recomendaciones de integración

### **Phase 5 - Futuras Mejoras** 🔄
- [ ] Soporte para más blockchains
- [ ] Integración con DEXs
- [ ] Móvil app
- [ ] Trading automatizado real
- [ ] Advanced analytics con ML

## 📄 **Licencia**

Este proyecto es para fines educativos y de investigación. El trading de criptomonedas conlleva riesgos significativos. Usa este software bajo tu propio riesgo.

## 🤝 **Contribuciones**

Las contribuciones son bienvenidas. Por favor:
1. Fork el repositorio
2. Crea una feature branch
3. Commit tus cambios
4. Push a la branch
5. Abre un Pull Request

## 📞 **Contacto**

Para soporte o preguntas:
- Abre un issue en el repositorio
- Revisa la documentación
- Contacta al desarrollador

---

**⚠️ Advertencia**: Este software es para fines educativos. El trading de criptomonedas es extremadamente arriesgado. Nunca inviertas más de lo que puedes permitirte perder.