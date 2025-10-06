# CryptoBot Pro - Bot de Trading de Criptomonedas

CryptoBot Pro es una aplicación moderna de trading de criptomonedas especializada en memecoins, con soporte para Solana y EVM. Incluye un dashboard intuitivo, sistema de simulación, seguimiento de snipers y análisis de mercado en tiempo real.

![CryptoBot Pro Logo](public/logo.png)

## 🚀 Características Principales

### ✅ Funcionalidades Implementadas

- **Dashboard Interactivo**: Interfaz moderna con tres paneles (navegación, contenido principal, controles)
- **Sistema de Ranking**: TOP 10 memecoins con métricas en tiempo real
- **Seguimiento de Snipers**: Monitoreo de los mejores snipers y copytrading
- **Simulador de Trading**: Motor de simulación completo con estadísticas detalladas
- **Diseño Moderno**: Interfaz gris con tonos verde manzana (#7CFC00) y azul claro (#8FD3FF)
- **Base de Datos**: SQLite con modelos para tokens, trades, wallets, snipers y configuración
- **API REST**: Endpoints para tokens, trades y configuración

### 🔮 Próximamente

- [ ] Integración con APIs reales (CoinGecko, DEXScreener, Solscan, GMGN)
- [ ] Gestión de wallets multi-blockchain
- [ ] Sistema de alertas y notificaciones
- [ ] Trading real con confirmación manual
- [ ] Análisis de sentimiento social (Twitter/X)
- [ ] Detección anti-scam avanzada
- [ ] Exportación de reportes en CSV/SQLite

## 🛠️ Tecnología

### Frontend
- **Next.js 15** con App Router
- **TypeScript** para tipado seguro
- **Tailwind CSS** para estilos personalizados
- **shadcn/ui** componentes premium
- **Lucide React** iconos
- **Framer Motion** animaciones

### Backend
- **Next.js API Routes** para el backend
- **Prisma ORM** con SQLite
- **Zod** para validación de datos
- **Socket.io** para comunicación en tiempo real

### Infraestructura
- **SQLite** base de datos local
- **Prisma Client** para acceso a datos
- **ESLint** para calidad de código
- **Nodemon** para desarrollo ágil

## 🎨 Diseño

### Paleta de Colores
- **Fondo**: `#0b0b0b` (negro suave)
- **Cards**: `#181818` (gris oscuro)
- **Primario**: `#7CFC00` (verde manzana)
- **Acento**: `#8FD3FF` (azul claro)
- **Texto**: `#ffffff` (blanco)
- **Bordes**: `#333333` (gris medio)

### Layout
- **Panel Izquierdo**: Navegación principal con logo y menú
- **Panel Central**: Contenido dinámico según la sección seleccionada
- **Panel Derecho**: Controles rápidos y configuración

## 📦 Instalación

### Requisitos Previos
- Node.js 18+ 
- npm o yarn

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd crypto-bot-pro
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar base de datos**
   ```bash
   npm run db:push
   npm run db:generate
   ```

4. **Iniciar servidor de desarrollo**
   ```bash
   npm run dev
   ```

5. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

## 🗂️ Estructura del Proyecto

```
crypto-bot-pro/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API Routes
│   │   │   ├── tokens/        # Gestión de tokens
│   │   │   ├── trades/        # Gestión de trades
│   │   │   └── config/        # Configuración
│   │   ├── globals.css        # Estilos globales
│   │   ├── layout.tsx         # Layout principal
│   │   └── page.tsx           # Página principal
│   ├── components/            # Componentes React
│   │   ├── ui/                # Componentes shadcn/ui
│   │   ├── DashboardLayout.tsx # Layout del dashboard
│   │   ├── DashboardContent.tsx # Contenido principal
│   │   ├── SnipersContent.tsx # Contenido de snipers
│   │   └── SimulationContent.tsx # Contenido de simulación
│   ├── hooks/                 # React hooks
│   └── lib/                   # Utilidades
│       ├── db.ts              # Cliente Prisma
│       ├── socket.ts          # Configuración Socket.io
│       └── utils.ts           # Utilidades varias
├── prisma/
│   └── schema.prisma          # Esquema de base de datos
├── public/                    # Archivos estáticos
│   ├── logo.png               # Logo de la app
│   └── favicon.ico            # Favicon
├── package.json               # Dependencias y scripts
└── README.md                  # Este archivo
```

## 📊 Modelos de Datos

### Tokens
- Información básica del token (símbolo, nombre, dirección)
- Chain (Solana, Ethereum, etc.)
- Decimales

### Trades
- Registro de operaciones (buy/sell)
- Monto, precio, estado
- Referencia a wallet y token
- Modo (simulación/real)

### Snipers
- Direcciones de snipers monitoreados
- Métricas de rendimiento (ROI, success rate)
- Estado de actividad

### Configuración
- Modo de operación (simulación/real)
- Límites de inversión y riesgo
- Preferencias de notificaciones

## 🔌 API Endpoints

### Tokens
- `GET /api/tokens` - Obtener lista de tokens
- `POST /api/tokens` - Crear nuevo token

### Trades
- `GET /api/trades` - Obtener historial de trades
- `POST /api/trades` - Registrar nuevo trade

### Configuración
- `GET /api/config` - Obtener configuración
- `PUT /api/config` - Actualizar configuración

## 🎮 Uso de la Aplicación

### Navegación
1. **Dashboard**: Vista principal con métricas y ranking
2. **Rankings**: TOP 10 memecoins con métricas detalladas
3. **Snipers**: Seguimiento de mejores snipers
4. **Simulación**: Motor de simulación con estadísticas
5. **Wallets**: Gestión de wallets (próximamente)
6. **Logs**: Registro de actividades (próximamente)
7. **Alertas**: Sistema de notificaciones (próximamente)
8. **Configuración**: Ajustes del bot (próximamente)

### Controles Rápidos
- **Modo de Operación**: Detener / Simular / Real
- **Límites**: Inversión máxima, Stop-Loss, Max Exposure
- **Exportar**: Generar reportes

## 🔧 Desarrollo

### Scripts Disponibles
```bash
npm run dev          # Iniciar servidor de desarrollo
npm run build        # Compilar para producción
npm run start        # Iniciar servidor de producción
npm run lint         # Verificar calidad de código
npm run db:push      # Sincronizar esquema con BD
npm run db:generate  # Generar cliente Prisma
npm run db:migrate   # Ejecutar migraciones
npm run db:reset     # Reiniciar base de datos
```

### Convenciones de Código
- **TypeScript**: Tipado estricto para todo el código
- **Componentes**: Usar componentes funcionales con hooks
- **Estilos**: Tailwind CSS con variables personalizadas
- **Nomenclatura**: camelCase para archivos y funciones, PascalCase para componentes

## 📝 Notas Importantes

### 🔒 Seguridad
- **Nunca** almacenar claves privadas en el código
- Usar variables de entorno para datos sensibles
- Implementar confirmación manual para operaciones reales
- Validar todos los datos de entrada

### ⚠️ Advertencia Legal
- Este software es para fines educativos y de investigación
- El trading de criptomonedas conlleva riesgos significativos
- Los memecoins son extremadamente volátiles y arriesgados
- Consulta con un asesor financiero antes de operar con dinero real

### 🔄 Estado Actual
- **Versión**: 1.0.0
- **Modo**: Simulación exclusivamente
- **APIs**: Datos simulados (no conectadas a servicios reales)
- **Trading**: Solo simulación, sin operaciones reales

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Hacer un fork del repositorio
2. Crear una rama para tu feature (`git checkout -b feature/amazing-feature`)
3. Commitear tus cambios (`git commit -m 'Add amazing feature'`)
4. Push a la rama (`git push origin feature/amazing-feature`)
5. Abrir un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🙏 Agradecimientos

- **Next.js** por el increíble framework
- **shadcn/ui** por los componentes premium
- **Tailwind CSS** por el sistema de estilos
- **Prisma** por el ORM moderno
- **Lucide** por los hermosos iconos

---

**Desarrollado con ❤️ para la comunidad de trading de criptomonedas**