@echo off
setlocal enabledelayedexpansion

echo ========================================
echo    CryptoBot Pro - Instalador Automatico
echo ========================================
echo.

REM Verificar Node.js
echo [1/5] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js no encontrado.
    echo Por favor descarga e instala Node.js desde: https://nodejs.org/
    echo.
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo ✅ Node.js encontrado: !NODE_VERSION!
)

echo.

REM Verificar npm
echo [2/5] Verificando npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm no encontrado.
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
    echo ✅ npm encontrado: !NPM_VERSION!
)

echo.

REM Instalar dependencias
echo [3/5] Instalando dependencias...
echo Esto puede tomar varios minutos...
npm install
if %errorlevel% neq 0 (
    echo ❌ Error al instalar dependencias.
    pause
    exit /b 1
) else (
    echo ✅ Dependencias instaladas correctamente.
)

echo.

REM Configurar base de datos
echo [4/5] Configurando base de datos...
npm run db:push
if %errorlevel% neq 0 (
    echo ❌ Error al configurar base de datos.
    pause
    exit /b 1
)

npm run db:generate
if %errorlevel% neq 0 (
    echo ❌ Error al generar cliente Prisma.
    pause
    exit /b 1
) else (
    echo ✅ Base de datos configurada correctamente.
)

echo.

REM Iniciar aplicación
echo [5/5] Iniciando CryptoBot Pro...
echo.
echo ========================================
echo    🚀 CryptoBot Pro esta iniciando...
echo ========================================
echo.
echo La aplicacion se abrira en tu navegador automaticamente.
echo Si no se abre, visita: http://localhost:3000
echo.
echo Para detener la aplicacion, presiona Ctrl+C en esta ventana.
echo.

REM Esperar un momento antes de abrir el navegador
timeout /t 3 /nobreak >nul

REM Abrir navegador
start http://localhost:3000

REM Iniciar el servidor
npm run dev

pause