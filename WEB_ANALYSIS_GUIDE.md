# Guía de Análisis Web para CryptoBot Pro

## Descripción

El módulo de Análisis Web es una nueva funcionalidad que permite analizar sitios web y APIs relevantes para el trading de criptomonedas. Utiliza inteligencia artificial para proporcionar análisis detallados de sitios como GMGN, Solscan, DEXScreener y CoinGecko.

## Características Principales

### 1. Análisis Automático de Sitios Crypto
- **GMGN**: Análisis de API para trading y análisis de tokens
- **Solscan**: Explorador blockchain y API de transacciones
- **DEXScreener**: Datos de pares y métricas de tokens
- **CoinGecko**: Datos de mercado y precios

### 2. Análisis Personalizado
- Posibilidad de analizar URLs específicas
- Evaluación de relevancia para trading
- Detección de factores de riesgo
- Identificación de oportunidades

### 3. Informes Ejecutivos
- Resúmenes generados por IA
- Recomendaciones basadas en análisis
- Comparativa entre sitios
- Sugerencias de implementación

## Cómo Usar

### Interfaz Web
1. Inicia el dashboard de CryptoBot Pro
2. Navega a la pestaña **"Análisis Web"** en el panel izquierdo
3. Haz clic en el botón **"Analizar Sitios"** para iniciar el análisis automático
4. Espera a que se complete el análisis (puede tardar varios minutos)
5. Revisa los resultados en las pestañas:
   - **Resultados**: Análisis detallado de cada sitio
   - **Informe Ejecutivo**: Resumen y recomendaciones

### API Endpoints
Puedes usar los endpoints API para integrar el análisis en tus propias aplicaciones:

#### GET /api/web-analysis
Analiza los sitios crypto por defecto:
```bash
curl http://localhost:3000/api/web-analysis
```

#### GET /api/web-analysis?url=URL_ESPECIFICA
Analiza una URL específica:
```bash
curl "http://localhost:3000/api/web-analysis?url=docs.gmgn.ai"
```

#### POST /api/web-analysis
Analiza una URL específica usando POST:
```bash
curl -X POST http://localhost:3000/api/web-analysis \
  -H "Content-Type: application/json" \
  -d '{"url": "docs.dexscreener.com"}'
```

## Interpretación de Resultados

### Métricas de Análisis
- **Relevancia (0-100)**: Qué tan útil es el sitio para tu bot de trading
- **Sentimiento**: Actitud general del sitio (Positivo/Neutral/Negativo)
- **Puntos Clave**: Características principales del sitio
- **Factores de Riesgo**: Advertencias y precauciones
- **Oportunidades**: Ventajas y posibilidades de integración

### Colores de Indicadores
- **Verde**: Positivo / Bueno para integración
- **Amarillo**: Neutral / Requiere investigación adicional
- **Rojo**: Negativo / Precaución recomendada

## Casos de Uso

### 1. Evaluación de APIs
Antes de integrar una nueva API en tu bot:
- Analiza la documentación oficial
- Identifica limitaciones y riesgos
- Compara con alternativas

### 2. Investigación de Competencia
Analiza sitios de la competencia para:
- Identificar características faltantes
- Descubrir nuevas oportunidades
- Entender tendencias del mercado

### 3. Due Diligence
Antes de usar un servicio nuevo:
- Verifica la reputación del sitio
- Identifica posibles estafas
- Evalúa la calidad del servicio

## Seguridad y Privacidad

### Protección de Datos
- El análisis se realiza de forma anónima
- No se almacenan claves API o información sensible
- Los resultados son temporales

### Precauciones
- No ingreses URLs con información sensible
- Verifica la autenticidad de los sitios analizados
- Usa la información como referencia, no como consejo financiero

## Solución de Problemas

### Problemas Comunes
1. **"Error al analizar los sitios"**
   - Verifica tu conexión a internet
   - Espera unos minutos e intenta nuevamente
   - Revisa que los sitios estén accesibles

2. **"No se pudo generar el informe"**
   - Intenta analizar nuevamente
   - Verifica que haya resultados de análisis
   - Revisa la consola para errores detallados

3. **Análisis lento**
   - El análisis puede tardar 2-5 minutos
   - Esto es normal debido al procesamiento de IA
   - Sé paciente, los resultados son detallados

### Requisitos del Sistema
- Conexión a internet estable
- Acceso a los servicios de Z-AI
- Navegador moderno para la interfaz web

## Integración con el Bot

### Uso en Decisiones de Trading
Los resultados del análisis pueden ayudar a:
- Seleccionar las mejores APIs para datos de mercado
- Identificar fuentes confiables de información
- Evaluar la calidad de los servicios de trading

### Automatización
Puedes usar los endpoints API para:
- Análisis periódico de sitios
- Monitoreo de cambios en APIs
- Alertas cuando un sitio presenta problemas

## Futuras Mejoras

Próximas características planificadas:
- Análisis de redes sociales (Twitter, Discord)
- Monitoreo de uptime de APIs
- Integración con sistemas de alertas
- Análisis de contratos inteligentes
- Comparativa de fees y límites

## Soporte

Si encuentras problemas o tienes sugerencias:
1. Revisa los logs del sistema
2. Verifica la conexión a internet
3. Consulta la documentación oficial
4. Reporta el problema con detalles específicos

---

**Nota**: Esta herramienta es para fines de análisis e investigación. No constituye asesoramiento financiero. Siempre realiza tu propia investigación (DYOR) antes de tomar decisiones de inversión.