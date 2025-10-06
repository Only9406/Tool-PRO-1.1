@echo off
echo ========================================
echo    CryptoBot Pro - Ejecucion Rapida
echo ========================================
echo.

REM Verificar si Node.js esta instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ❌ Node.js no encontrado.
    echo.
    echo Por favor, selecciona una opcion:
    echo 1. Descargar Node.js (recomendado)
    echo 2. Usar el instalador automatico
    echo 3. Salir
    echo.
    set /p choice="Opcion (1-3): "
    
    if "%choice%"=="1" (
        echo.
        echo Abriendo navegador para descargar Node.js...
        start https://nodejs.org/es/download/
        echo.
        echo Por favor instala Node.js y vuelve a ejecutar este script.
        pause
        exit
    ) else if "%choice%"=="2" (
        echo.
        echo Ejecutando instalador automatico...
        call install.bat
        exit
    ) else (
        exit
    )
)

REM Verificar si las dependencias estan instaladas
if not exist "node_modules" (
    echo.
    echo 📦 Instalando dependencias por primera vez...
    echo Esto puede tomar varios minutos...
    npm install
    
    if %errorlevel% neq 0 (
        echo ❌ Error al instalar dependencias.
        pause
        exit
    )
    
    echo.
    echo 🔧 Configurando base de datos...
    npm run db:push
    npm run db:generate
)

echo.
echo 🚀 Iniciando CryptoBot Pro...
echo.
echo ========================================
echo    🌐 La aplicacion se abrira en:
echo    http://localhost:3000
echo ========================================
echo.
echo ⏹️  Para detener, cierra esta ventana o presiona Ctrl+C
echo.

REM Abrir navegador
timeout /t 2 /nobreak >nul
start http://localhost:3000

REM Iniciar aplicacion
npm run dev