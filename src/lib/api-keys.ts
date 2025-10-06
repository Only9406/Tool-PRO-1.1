import fs from 'fs/promises'
import path from 'path'

export interface ApiKeys {
  coingecko?: string
  dexscreener?: string
  solscan?: string
  gmgn?: string
  twitter?: string
}

export interface ApiKeysConfig {
  apiKeys: ApiKeys
  lastUpdated: string | null
  notes: string
}

const API_KEYS_FILE = path.join(process.cwd(), 'api-keys.json')

export async function getApiKeys(): Promise<ApiKeysConfig> {
  try {
    const data = await fs.readFile(API_KEYS_FILE, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    // Si el archivo no existe, retornar configuración por defecto
    return {
      apiKeys: {
        coingecko: '',
        dexscreener: '',
        solscan: '',
        gmgn: '',
        twitter: ''
      },
      lastUpdated: null,
      notes: 'Este archivo contiene las API keys para el bot de trading. No compartas este archivo ni lo subas a repositorios públicos.'
    }
  }
}

export async function saveApiKeys(apiKeys: ApiKeys): Promise<ApiKeysConfig> {
  try {
    const currentConfig = await getApiKeys()
    
    const newConfig: ApiKeysConfig = {
      apiKeys,
      lastUpdated: new Date().toISOString(),
      notes: currentConfig.notes
    }
    
    await fs.writeFile(API_KEYS_FILE, JSON.stringify(newConfig, null, 2), 'utf-8')
    return newConfig
  } catch (error) {
    console.error('Error saving API keys:', error)
    throw new Error('No se pudieron guardar las API keys')
  }
}

export async function updateApiKey(service: keyof ApiKeys, key: string): Promise<ApiKeysConfig> {
  try {
    const currentConfig = await getApiKeys()
    currentConfig.apiKeys[service] = key
    currentConfig.lastUpdated = new Date().toISOString()
    
    await fs.writeFile(API_KEYS_FILE, JSON.stringify(currentConfig, null, 2), 'utf-8')
    return currentConfig
  } catch (error) {
    console.error(`Error updating ${service} API key:`, error)
    throw new Error(`No se pudo actualizar la API key de ${service}`)
  }
}