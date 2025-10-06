#!/bin/bash

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}========================================"
echo -e "    CryptoBot Pro - Ejecucion Rapida"
echo -e "========================================${NC}"
echo

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js no encontrado.${NC}"
    echo
    echo -e "${YELLOW}Por favor, selecciona una opcion:${NC}"
    echo "1. Descargar Node.js (recomendado)"
    echo "2. Usar el instalador automatico"
    echo "3. Salir"
    echo
    read -p "Opcion (1-3): " choice
    
    case $choice in
        1)
            echo
            echo "Abriendo navegador para descargar Node.js..."
            if command -v xdg-open &> /dev/null; then
                xdg-open https://nodejs.org/es/download/
            elif command -v open &> /dev/null; then
                open https://nodejs.org/es/download/
            else
                echo "Por favor visita: https://nodejs.org/es/download/"
            fi
            echo
            echo "Por favor instala Node.js y vuelve a ejecutar este script."
            exit 0
            ;;
        2)
            echo
            echo "Ejecutando instalador automatico..."
            chmod +x install.sh
            ./install.sh
            exit 0
            ;;
        3)
            exit 0
            ;;
        *)
            echo "Opcion invalida."
            exit 1
            ;;
    esac
fi

# Verificar dependencias
if [ ! -d "node_modules" ]; then
    echo
    echo -e "${YELLOW}📦 Instalando dependencias por primera vez...${NC}"
    echo -e "${YELLOW}Esto puede tomar varios minutos...${NC}"
    
    if npm install; then
        echo -e "${GREEN}✅ Dependencias instaladas.${NC}"
    else
        echo -e "${RED}❌ Error al instalar dependencias.${NC}"
        exit 1
    fi
    
    echo
    echo -e "${BLUE}🔧 Configurando base de datos...${NC}"
    
    if npm run db:push && npm run db:generate; then
        echo -e "${GREEN}✅ Base de datos configurada.${NC}"
    else
        echo -e "${RED}❌ Error al configurar base de datos.${NC}"
        exit 1
    fi
fi

echo
echo -e "${GREEN}🚀 Iniciando CryptoBot Pro...${NC}"
echo
echo -e "${BLUE}========================================"
echo -e "    🌐 La aplicacion se abrira en:"
echo -e "    http://localhost:3000"
echo -e "========================================${NC}"
echo
echo -e "${RED}⏹️  Para detener, presiona Ctrl+C${NC}"
echo

# Esperar un momento
sleep 2

# Abrir navegador
case "$(uname -s)" in
   Linux*)     
        if [ -n "$DISPLAY" ]; then
            if command -v xdg-open &> /dev/null; then
                xdg-open http://localhost:3000 &
            elif command -v gnome-open &> /dev/null; then
                gnome-open http://localhost:3000 &
            elif command -v firefox &> /dev/null; then
                firefox http://localhost:3000 &
            fi
        fi
        ;;
   Darwin*)    
        open http://localhost:3000 &
        ;;
   CYGWIN*|MINGW*|MSYS*)
        start http://localhost:3000
        ;;
esac

# Iniciar aplicacion
npm run dev