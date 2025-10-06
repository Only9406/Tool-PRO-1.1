#!/bin/bash

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================"
echo -e "    CryptoBot Pro - Instalador Automatico"
echo -e "========================================${NC}"
echo

# Función para verificar comandos
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}❌ $1 no encontrado.${NC}"
        echo -e "${YELLOW}Por favor instala $1 para continuar.${NC}"
        exit 1
    else
        local version=$($1 --version 2>/dev/null | head -n 1 | cut -d' ' -f2 || echo "instalado")
        echo -e "${GREEN}✅ $1 encontrado: $version${NC}"
    fi
}

# 1. Verificar Node.js
echo -e "${BLUE}[1/5] Verificando Node.js...${NC}"
check_command node

echo

# 2. Verificar npm
echo -e "${BLUE}[2/5] Verificando npm...${NC}"
check_command npm

echo

# 3. Instalar dependencias
echo -e "${BLUE}[3/5] Instalando dependencias...${NC}"
echo -e "${YELLOW}Esto puede tomar varios minutos...${NC}"

if npm install; then
    echo -e "${GREEN}✅ Dependencias instaladas correctamente.${NC}"
else
    echo -e "${RED}❌ Error al instalar dependencias.${NC}"
    exit 1
fi

echo

# 4. Configurar base de datos
echo -e "${BLUE}[4/5] Configurando base de datos...${NC}"

if npm run db:push; then
    echo -e "${GREEN}✅ Esquema de base de datos sincronizado.${NC}"
else
    echo -e "${RED}❌ Error al sincronizar base de datos.${NC}"
    exit 1
fi

if npm run db:generate; then
    echo -e "${GREEN}✅ Cliente Prisma generado.${NC}"
else
    echo -e "${RED}❌ Error al generar cliente Prisma.${NC}"
    exit 1
fi

echo

# 5. Iniciar aplicación
echo -e "${BLUE}[5/5] Iniciando CryptoBot Pro...${NC}"
echo
echo -e "${GREEN}========================================"
echo -e "    🚀 CryptoBot Pro esta iniciando..."
echo -e "========================================${NC}"
echo
echo -e "${YELLOW}La aplicacion se abrira en tu navegador automaticamente.${NC}"
echo -e "${YELLOW}Si no se abre, visita: http://localhost:3000${NC}"
echo
echo -e "${RED}Para detener la aplicacion, presiona Ctrl+C en esta ventana.${NC}"
echo

# Esperar un momento
sleep 3

# Detectar el sistema operativo y abrir el navegador
case "$(uname -s)" in
   Linux*)     
        if [ -n "$DISPLAY" ]; then
            if command -v xdg-open &> /dev/null; then
                xdg-open http://localhost:3000
            elif command -v gnome-open &> /dev/null; then
                gnome-open http://localhost:3000
            elif command -v firefox &> /dev/null; then
                firefox http://localhost:3000
            fi
        fi
        ;;
   Darwin*)    
        open http://localhost:3000
        ;;
   CYGWIN*|MINGW*|MSYS*)
        start http://localhost:3000
        ;;
esac

# Iniciar el servidor
npm run dev