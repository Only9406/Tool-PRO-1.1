# Sistema de Gestión de API Keys

## Descripción

A partir de ahora, las API keys se gestionan mediante un archivo local `api-keys.json` en lugar de la base de datos. Esto proporciona:

- **Mayor seguridad**: Las keys no están en la base de datos
- **Simplicidad**: Fácil de editar y mantener
- **Portabilidad**: Puedes copiar el archivo entre instalaciones
- **Control total**: Tú gestionas directamente las keys

## Estructura del Archivo

El archivo `api-keys.json` tiene la siguiente estructura:

```json
{
  "apiKeys": {
    "coingecko": "",
    "dexscreener": "",
    "solscan": "",
    "gmgn": "",
    "twitter": ""
  },
  "lastUpdated": null,
  "notes": "Este archivo contiene las API keys para el bot de trading. No compartas este archivo ni lo subas a repositorios públicos."
}
```

## Cómo Usar

### 1. Método Recomendado: Interfaz Web

1. Ve a la sección de Configuración (engranaje) en el dashboard
2. Ingresa tus API keys en los campos correspondientes
3. Haz clic en "Guardar Configuración"
4. Las keys se guardarán automáticamente en `api-keys.json`

### 2. Método Manual: Editar el Archivo Directamente

1. Abre el archivo `api-keys.json` en la raíz del proyecto
2. Ingresa tus API keys en los campos correspondientes:

```json
{
  "apiKeys": {
    "coingecko": "tu-api-key-de-coingecko",
    "dexscreener": "tu-api-key-de-dexscreener",
    "solscan": "tu-api-key-de-solscan",
    "gmgn": "tu-api-key-de-gmgn",
    "twitter": "tu-api-key-de-twitter"
  },
  "lastUpdated": "2024-01-01T00:00:00.000Z",
  "notes": "Este archivo contiene las API keys para el bot de trading. No compartas este archivo ni lo subas a repositorios públicos."
}
```

3. Guarda el archivo
4. Reinicia la aplicación si es necesario

## Seguridad

⚠️ **ADVERTENCIA IMPORTANTE** ⚠️

- **Nunca compartas** el archivo `api-keys.json`
- **No lo subas** a repositorios públicos (ya está en .gitignore)
- **Haz copias de seguridad** del archivo regularmente
- **Usa keys con permisos limitados** cuando sea posible
- **Revisa y rota** tus API keys periódicamente

## Obtener API Keys

### CoinGecko
1. Ve a [coingecko.com/api](https://www.coingecko.com/api)
2. Regístrate y obtén tu API key gratuita
3. Copia y pega en el campo correspondiente

### DEXScreener
1. Revisa la documentación en [dexscreener.com/docs](https://docs.dexscreener.com/)
2. Algunos endpoints pueden no requerir API key
3. Si la necesitas, regístrate y obtén tu key

### Solscan
1. Ve a [solscan.io](https://solscan.io/)
2. Regístrate y obtén tu API key
3. Copia y pega en el campo correspondiente

### GMGN
1. Revisa la documentación en [docs.gmgn.ai](https://docs.gmgn.ai/)
2. Regístrate y obtén tu API key
3. Copia y pega en el campo correspondiente

### Twitter/X
1. Ve a [developer.x.com](https://developer.x.com/)
2. Crea una aplicación y obtén tus credenciales
3. Copia y pega en el campo correspondiente

## Problemas Comunes

### Error al guardar API keys
- **Solución**: Verifica que el archivo `api-keys.json` tenga permisos de escritura
- **Causa**: El sistema no puede escribir en el archivo

### API keys no se cargan
- **Solución**: Verifica la sintaxis JSON del archivo
- **Causa**: Error de formato en el archivo

### Error de permisos
- **Solución**: Asegúrate de que el usuario que ejecuta la aplicación tenga permisos para leer/escribir el archivo
- **Causa**: Permisos de sistema de archivos

## Soporte

Si tienes problemas con el sistema de API keys:

1. Revisa este documento
2. Verifica los logs de la aplicación
3. Asegúrate de que el archivo `api-keys.json` existe y tiene el formato correcto
4. Contacta al soporte si el problema persiste