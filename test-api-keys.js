#!/usr/bin/env node

// Script para probar el sistema de API keys
const fs = require('fs');
const path = require('path');

console.log('🔍 Probando sistema de API keys...\n');

// 1. Verificar que el archivo api-keys.json existe
const apiKeysFile = path.join(__dirname, 'api-keys.json');
console.log('1. Verificando archivo api-keys.json...');

try {
  const fileExists = fs.existsSync(apiKeysFile);
  if (fileExists) {
    console.log('✅ El archivo api-keys.json existe');
    
    // Leer y parsear el archivo
    const apiKeysData = JSON.parse(fs.readFileSync(apiKeysFile, 'utf-8'));
    console.log('📄 Contenido del archivo:');
    console.log(JSON.stringify(apiKeysData, null, 2));
    
    // Verificar estructura
    if (apiKeysData.apiKeys && typeof apiKeysData.apiKeys === 'object') {
      console.log('✅ Estructura del archivo es correcta');
      
      const services = ['coingecko', 'dexscreener', 'solscan', 'gmgn', 'twitter'];
      let allServicesPresent = true;
      
      services.forEach(service => {
        if (service in apiKeysData.apiKeys) {
          console.log(`✅ Servicio '${service}' presente`);
        } else {
          console.log(`❌ Servicio '${service}' faltante`);
          allServicesPresent = false;
        }
      });
      
      if (allServicesPresent) {
        console.log('✅ Todos los servicios están presentes');
      } else {
        console.log('❌ Faltan algunos servicios');
      }
    } else {
      console.log('❌ Estructura del archivo es incorrecta');
    }
  } else {
    console.log('❌ El archivo api-keys.json no existe');
  }
} catch (error) {
  console.log(`❌ Error al leer el archivo: ${error.message}`);
}

console.log('\n2. Verificando .gitignore...');
const gitignoreFile = path.join(__dirname, '.gitignore');
try {
  const gitignoreContent = fs.readFileSync(gitignoreFile, 'utf-8');
  if (gitignoreContent.includes('api-keys.json')) {
    console.log('✅ api-keys.json está en .gitignore');
  } else {
    console.log('❌ api-keys.json NO está en .gitignore');
  }
} catch (error) {
  console.log(`❌ Error al leer .gitignore: ${error.message}`);
}

console.log('\n3. Verificando módulo api-keys.ts...');
const apiKeysModule = path.join(__dirname, 'src/lib/api-keys.ts');
try {
  const moduleExists = fs.existsSync(apiKeysModule);
  if (moduleExists) {
    console.log('✅ El módulo api-keys.ts existe');
  } else {
    console.log('❌ El módulo api-keys.ts no existe');
  }
} catch (error) {
  console.log(`❌ Error al verificar el módulo: ${error.message}`);
}

console.log('\n4. Verificando API route...');
const apiRoute = path.join(__dirname, 'src/app/api/config/route.ts');
try {
  const routeExists = fs.existsSync(apiRoute);
  if (routeExists) {
    console.log('✅ La API route existe');
    
    // Verificar que importa el módulo api-keys
    const routeContent = fs.readFileSync(apiRoute, 'utf-8');
    if (routeContent.includes("import { getApiKeys, saveApiKeys } from '@/lib/api-keys'")) {
      console.log('✅ La API route importa el módulo api-keys correctamente');
    } else {
      console.log('❌ La API route no importa el módulo api-keys');
    }
  } else {
    console.log('❌ La API route no existe');
  }
} catch (error) {
  console.log(`❌ Error al verificar la API route: ${error.message}`);
}

console.log('\n🎯 Prueba completada');
console.log('\n📋 Resumen:');
console.log('- El sistema de API keys ahora usa un archivo local en lugar de la base de datos');
console.log('- Las API keys se guardan en api-keys.json');
console.log('- El archivo está protegido en .gitignore');
console.log('- Puedes editar el archivo manualmente o usar la interfaz web');
console.log('\n🚀 Para probar en la interfaz web:');
console.log('1. Inicia la aplicación: npm run dev');
console.log('2. Ve a http://localhost:3000');
console.log('3. Haz clic en el engranaje (Configuración)');
console.log('4. Ingresa tus API keys y haz clic en "Guardar Configuración"');
console.log('5. Verifica que el archivo api-keys.json se actualiza');