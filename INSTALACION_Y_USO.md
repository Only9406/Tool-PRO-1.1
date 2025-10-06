# 🚀 Guía de Instalación y Uso - CryptoBot Pro

## 📋 Requisitos Previos

Antes de instalar, asegúrate de tener instalado:

- **Node.js 18+** - [Descargar aquí](https://nodejs.org/)
- **npm** (viene con Node.js)
- **Git** - [Descargar aquí](https://git-scm.com/)

## 🛠️ Método 1: Instalación Manual (Recomendado)

### Paso 1: Clonar el Proyecto

```bash
# Clonar el repositorio
git clone <URL-del-repositorio>
cd crypto-bot-pro

# O si ya tienes los archivos, navega a la carpeta
cd crypto-bot-pro
```

### Paso 2: Instalar Dependencias

```bash
# Instalar todas las dependencias del proyecto
npm install
```

### Paso 3: Configurar Base de Datos

```bash
# Sincronizar el esquema de la base de datos
npm run db:push

# Generar el cliente de Prisma
npm run db:generate
```

### Paso 4: Iniciar la Aplicación

```bash
# Iniciar en modo desarrollo
npm run dev
```

### Paso 5: Acceder a la Aplicación

Abre tu navegador y visita:
```
http://localhost:3000
```

¡Listo! Ya tienes CryptoBot Pro funcionando.

---

## 🚀 Método 2: Usar el Script Automático (Más Fácil)

He creado un script que hace todo por ti automáticamente:

### Para Windows (CMD/PowerShell):

```bash
# Descargar y ejecutar el script automático
curl -o install.bat https://raw.githubusercontent.com/tu-repo/crypto-bot-pro/main/install.bat
install.bat
```

### Para Linux/Mac:

```bash
# Descargar y ejecutar el script automático
curl -o install.sh https://raw.githubusercontent.com/tu-repo/crypto-bot-pro/main/install.sh
chmod +x install.sh
./install.sh
```

### ¿Qué hace el script automático?

1. ✅ Verifica si tienes Node.js instalado
2. ✅ Instala las dependencias necesarias
3. ✅ Configura la base de datos automáticamente
4. ✅ Inicia la aplicación
5. ✅ Abre el navegador automáticamente

---

## 💻 Método 3: Ejecutable Todo-en-Uno

Para usuarios que prefieren un solo archivo ejecutable:

### Descargar el Ejecutable

1. **Windows**: `CryptoBot-Pro-Setup.exe`
2. **Mac**: `CryptoBot-Pro.dmg`
3. **Linux**: `CryptoBot-Pro.AppImage`

### Instalación del Ejecutable

**Windows:**
1. Descarga `CryptoBot-Pro-Setup.exe`
2. Haz doble clic en el archivo
3. Sigue el asistente de instalación
4. El programa se instalará en: `C:\\Program Files\\CryptoBot Pro\\`

**Mac:**
1. Descarga `CryptoBot-Pro.dmg`
2. Haz doble clic para montar la imagen
3. Arrastra `CryptoBot Pro` a tu carpeta de Aplicaciones
4. Control+clic para abrir (debido a seguridad de macOS)

**Linux:**
1. Descarga `CryptoBot-Pro.AppImage`
2. Haz clic derecho → Propiedades → Permisos → Marcar "Permitir ejecutar como programa"
3. Haz doble clic para ejecutar

---

## 🎮 Uso de la Aplicación

### Primer Inicio

Cuando inicies la aplicación por primera vez:

1. **Pantalla Principal**: Verás el dashboard con métricas en tiempo real
2. **Navegación**: Usa el menú izquierdo para moverte entre secciones
3. **Estado del Bot**: El bot inicia en modo "Simulación" (seguro)

### Secciones Principales

#### 📊 Dashboard
- Métricas en tiempo real de tokens
- Ranking TOP 10 de memecoins
- Datos de CoinGecko y DEXScreener

#### 🎯 Snipers
- Seguimiento de mejores snipers
- Métricas de rendimiento (ROI, success rate)
- Sistema de copytrading

#### 🧪 Simulación
- Motor de simulación completo
- Estadísticas detalladas (win rate, profit, drawdown)
- Exportación de reportes

#### 💰 Wallets
- Gestión de wallets multi-blockchain
- Seguimiento de balances y P/L
- Importar/exportar wallets

#### 📋 Logs
- Registro completo de actividades
- Filtros por nivel y fuente
- Exportación a CSV

#### 🔔 Alertas
- Sistema de notificaciones en tiempo real
- Configuración de canales (Email, Telegram, Discord)
- Alertas de precio, volumen, liquidez

#### ⚙️ Configuración
- Parámetros de trading
- Gestión de riesgo
- Configuración de APIs

---

## 🔧 Configuración Inicial Rápida

### 1. Configurar APIs (Opcional)

Para obtener datos reales, puedes configurar tus APIs:

1. Ve a **Configuración** → **API Keys**
2. Ingresa tus claves (opcional, el sistema funciona con datos simulados)
3. Guarda la configuración

### 2. Personalizar Parámetros de Trading

1. Ve a **Configuración** → **Trading**
2. Ajusta:
   - Inversión máxima
   - Stop Loss
   - Take Profit
   - Tolerancia al slippage

### 3. Configurar Alertas

1. Ve a **Alertas**
2. Habilita los canales que prefieras
3. Configura webhooks si es necesario

---

## 🚨 Importante: Modo de Operación

### 🔒 Modo Simulación (Por Defecto)
- **Seguro**: No se realizan operaciones reales
- **Ideal para**: Pruebas, aprendizaje, estrategia
- **Funcionalidades**: Todas habilitadas

### ⚠️ Modo Real
- **Advertencia**: Se realizarán operaciones con fondos reales
- **Requiere**: Configuración adicional y confirmación
- **Solo para**: Usuarios experimentados con fondos de riesgo

---

## 📱 Acceso Remoto (Opcional)

Si quieres acceder desde otro dispositivo:

### Local Network
```bash
# Iniciar en todos los interfaces (0.0.0.0)
npm run dev -- --host 0.0.0.0
```

Luego accede desde: `http://TU-IP:3000`

### Internet (Requiere Ngrok)
```bash
# Instalar ngrok
npm install -g ngrok

# Crear túnel
ngrok http 3000
```

Usa la URL proporcionada por ngrok.

---

## 🔄 Actualización

### Para Actualizar el Proyecto

```bash
# Si usaste git
git pull
npm install
npm run db:push

# Si descargaste manualmente
# Descarga la nueva versión y reemplaza los archivos
```

### Para Actualizar el Ejecutable

1. Descarga la nueva versión del ejecutable
2. Desinstala la versión anterior
3. Instala la nueva versión

---

## 🐛 Solución de Problemas

### Problemas Comunes

#### 1. "Node.js no encontrado"
```bash
# Verificar instalación
node --version
npm --version

# Si no está instalado, descarga desde: https://nodejs.org/
```

#### 2. "Puerto 3000 en uso"
```bash
# Matar procesos en el puerto 3000
# Windows
netstat -ano | findstr :3000
taskkill /PID <numero> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

#### 3. Error de base de datos
```bash
# Eliminar y recrear base de datos
npm run db:reset
npm run db:push
npm run db:generate
```

#### 4. Problemas de permisos (Linux/Mac)
```bash
# Dar permisos a las carpetas
sudo chown -R $USER:$USER crypto-bot-pro/
chmod -R 755 crypto-bot-pro/
```

### Obtener Ayuda

Si tienes problemas:

1. **Revisa los logs**: `npm run dev` muestra errores detallados
2. **Limpia caché**: `npm cache clean --force`
3. **Reinstala**: `rm -rf node_modules && npm install`
4. **Contacta soporte**: Crea un issue en GitHub

---

## 📊 Rendimiento y Optimización

### Requisitos del Sistema

- **Mínimo**: 2GB RAM, 2 CPU cores
- **Recomendado**: 4GB RAM, 4 CPU cores
- **Óptimo**: 8GB RAM, 8 CPU cores

### Optimización

1. **Cerrar aplicaciones innecesarias**
2. **Usar SSD en lugar de HDD**
3. **Aumentar memoria virtual si es necesario**
4. **Usar navegador moderno (Chrome, Firefox, Edge)**

---

## 🔒 Seguridad

### Buenas Prácticas

1. **Nunca compartas tus API keys**
2. **Usa modo simulación para pruebas**
3. **Mantén el software actualizado**
4. **Copia de seguridad regular**
5. **Usa firewall y antivirus**

### Datos Almacenados Localmente

- **Base de datos**: SQLite (local)
- **Configuración**: Archivos locales
- **Logs**: Archivos rotativos
- **Nada se envía a servidores externos**

---

## 📈 Próximos Pasos

### Para Principiantes

1. Explora todas las secciones en modo simulación
2. Prueba diferentes configuraciones
3. Observa las métricas y estadísticas
4. Familiarízate con la interfaz

### Para Usuarios Avanzados

1. Configura tus APIs reales
2. Personaliza estrategias
3. Exporta y analiza datos
4. Considera el modo real (con precaución)

---

## 🎯 Conclusión

¡Felicidades! Ahora tienes CryptoBot Pro funcionando. Recuerda:

- **Empieza siempre en modo simulación**
- **Aprende cómo funciona antes de operar con dinero real**
- **El trading de criptomonedas conlleva riesgos significativos**
- **Nunca inviertas más de lo que puedes permitirte perder**

---

**¿Necesitas ayuda?** 

- 📧 Email: soporte@cryptobot.pro
- 💬 Discord: [Enlace al servidor]
- 🐛 Issues: [GitHub Issues]
- 📖 Documentación: [Wiki del proyecto]

---

**¡Happy Trading!** 🚀📈