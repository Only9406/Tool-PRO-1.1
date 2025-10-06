#!/usr/bin/env python3
"""
Script para crear un ejecutable todo-en-uno de CryptoBot Pro
Requiere: Python 3.7+, PyInstaller
"""

import os
import sys
import subprocess
import shutil
import platform
from pathlib import Path

def check_requirements():
    """Verificar que PyInstaller esté instalado"""
    try:
        import PyInstaller
        print("✅ PyInstaller encontrado")
        return True
    except ImportError:
        print("❌ PyInstaller no encontrado")
        print("Instalando PyInstaller...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "pyinstaller"])
            print("✅ PyInstaller instalado correctamente")
            return True
        except subprocess.CalledProcessError:
            print("❌ Error al instalar PyInstaller")
            return False

def check_nodejs():
    """Verificar que Node.js esté instalado"""
    try:
        result = subprocess.run(["node", "--version"], capture_output=True, text=True)
        print(f"✅ Node.js encontrado: {result.stdout.strip()}")
        return True
    except FileNotFoundError:
        print("❌ Node.js no encontrado")
        print("Por favor instala Node.js desde: https://nodejs.org/")
        return False

def install_dependencies():
    """Instalar dependencias de Node.js"""
    print("📦 Instalando dependencias de Node.js...")
    try:
        subprocess.check_call(["npm", "install"])
        print("✅ Dependencias instaladas")
        return True
    except subprocess.CalledProcessError:
        print("❌ Error al instalar dependencias")
        return False

def build_frontend():
    """Construir el frontend de Next.js"""
    print("🏗️ Construyendo frontend...")
    try:
        subprocess.check_call(["npm", "run", "build"])
        print("✅ Frontend construido")
        return True
    except subprocess.CalledProcessError:
        print("❌ Error al construir frontend")
        return False

def create_executable():
    """Crear el ejecutable con PyInstaller"""
    print("🔨 Creando ejecutable...")
    
    # Determinar el sistema operativo
    system = platform.system().lower()
    
    # Configuración específica para cada sistema
    if system == "windows":
        icon = "public/logo.ico" if os.path.exists("public/logo.ico") else "NONE"
        name = "CryptoBot-Pro"
        onefile = True
        windowed = True
    elif system == "darwin":
        icon = "public/logo.icns" if os.path.exists("public/logo.icns") else "NONE"
        name = "CryptoBot Pro"
        onefile = False
        windowed = True
    else:  # Linux
        icon = "public/logo.png" if os.path.exists("public/logo.png") else "NONE"
        name = "cryptobot-pro"
        onefile = True
        windowed = True
    
    # Comando PyInstaller
    cmd = [
        "pyinstaller",
        "--name", name,
        "--onefile" if onefile else "--onedir",
        "--windowed" if windowed else "--console",
        "--add-data", "public;public" if system == "windows" else "public:public",
        "--add-data", "node_modules;node_modules" if system == "windows" else "node_modules:node_modules",
        "--add-data", ".next;.next" if system == "windows" else ".next:.next",
        "--hidden-import", "node",
        "--hidden-import", "npm",
        "--collect-all", "node",
        "--collect-all", "npm"
    ]
    
    if icon != "NONE":
        cmd.extend(["--icon", icon])
    
    # Añadir script principal
    cmd.append("launcher.py")
    
    try:
        subprocess.check_call(cmd)
        print("✅ Ejecutable creado")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error al crear ejecutable: {e}")
        return False

def create_launcher():
    """Crear script launcher"""
    print("📝 Creando launcher...")
    
    launcher_content = '''#!/usr/bin/env python3
"""
CryptoBot Pro Launcher
"""
import os
import sys
import subprocess
import threading
import time
import webbrowser
from pathlib import Path

def open_browser():
    """Abrir navegador después de un delay"""
    time.sleep(3)
    webbrowser.open("http://localhost:3000")

def main():
    # Obtener el directorio del ejecutable
    if getattr(sys, 'frozen', False):
        base_path = Path(sys._MEIPASS)
    else:
        base_path = Path(__file__).parent
    
    # Cambiar al directorio base
    os.chdir(base_path)
    
    print("🚀 Iniciando CryptoBot Pro...")
    print("📍 Directorio:", base_path)
    
    # Abrir navegador en un hilo separado
    browser_thread = threading.Thread(target=open_browser)
    browser_thread.daemon = True
    browser_thread.start()
    
    # Iniciar Node.js aplicación
    try:
        # Verificar si node_modules existe
        if not Path("node_modules").exists():
            print("📦 Instalando dependencias...")
            subprocess.run([sys.executable, "-c", "import subprocess; subprocess.run(['npm', 'install'])"])
        
        # Iniciar el servidor
        subprocess.run(["npm", "run", "dev"])
    except KeyboardInterrupt:
        print("\\n👋 CryptoBot Pro detenido.")
    except Exception as e:
        print(f"❌ Error: {e}")
        input("Presiona Enter para salir...")

if __name__ == "__main__":
    main()
'''
    
    with open("launcher.py", "w", encoding="utf-8") as f:
        f.write(launcher_content)
    
    print("✅ Launcher creado")
    return True

def create_installer():
    """Crear instalador para el sistema operativo"""
    print("📦 Creando instalador...")
    
    system = platform.system().lower()
    
    if system == "windows":
        # Crear script NSIS para Windows
        nsis_script = '''
OutFile "CryptoBot-Pro-Setup.exe"
InstallDir "$PROGRAMFILES\\CryptoBot Pro"
RequestExecutionLevel admin
Icon "public\\logo.ico"

Page directory
Page instfiles

Section ""
    SetOutPath "$INSTDIR"
    
    # Incluir archivos necesarios
    File /r "public\\*.*"
    File /r "node_modules\\*.*"
    File /r ".next\\*.*"
    File "package.json"
    File "package-lock.json"
    File "prisma\\*.*"
    
    # Crear acceso directo
    CreateShortCut "$DESKTOP\\CryptoBot Pro.lnk" "$INSTDIR\\CryptoBot-Pro.exe"
    
    # Escribir registro para desinstalación
    WriteRegDWORD HKLM "SOFTWARE\\CryptoBot Pro" "Installed" 1
SectionEnd
'''
        
        with open("installer.nsi", "w") as f:
            f.write(nsis_script)
        
        print("✅ Script NSIS creado")
        print("ℹ️  Para crear el instalador final, necesitas NSIS: https://nsis.sourceforge.io/")
        
    elif system == "darwin":
        # Crear script para crear .dmg
        dmg_script = '''#!/bin/bash
# Crear DMG para macOS

hdiutil create -volname "CryptoBot Pro" -srcfolder "dist/CryptoBot Pro.app" -ov -format UDZO "CryptoBot-Pro.dmg"
'''
        
        with open("create-dmg.sh", "w") as f:
            f.write(dmg_script)
        os.chmod("create-dmg.sh", 0o755)
        
        print("✅ Script DMG creado")
        
    else:  # Linux
        # Crear script para crear AppImage
        appimage_script = '''#!/bin/bash
# Crear AppImage para Linux

# Descargar appimagetool
wget "https://github.com/AppImage/AppImageKit/releases/download/continuous/appimagetool-x86_64.AppImage"
chmod +x appimagetool-x86_64.AppImage

# Crear AppImage
./appimagetool-x86_64.AppImage "dist/cryptobot-pro"
'''
        
        with open("create-appimage.sh", "w") as f:
            f.write(appimage_script)
        os.chmod("create-appimage.sh", 0o755)
        
        print("✅ Script AppImage creado")
    
    return True

def main():
    """Función principal"""
    print("🔧 CryptoBot Pro - Builder de Ejecutable")
    print("=" * 50)
    
    # Verificar requisitos
    if not check_requirements():
        sys.exit(1)
    
    if not check_nodejs():
        sys.exit(1)
    
    # Instalar dependencias
    if not install_dependencies():
        sys.exit(1)
    
    # Construir frontend
    if not build_frontend():
        print("⚠️  Continuando sin construir frontend...")
    
    # Crear launcher
    if not create_launcher():
        sys.exit(1)
    
    # Crear ejecutable
    if not create_executable():
        sys.exit(1)
    
    # Crear instalador
    if not create_installer():
        print("⚠️  Continuando sin crear instalador...")
    
    print("\n🎉 Proceso completado!")
    print("📁 El ejecutable se encuentra en la carpeta 'dist'")
    print("📋 Sigue las instrucciones en INSTALACION_Y_USO.md para distribuir")

if __name__ == "__main__":
    main()