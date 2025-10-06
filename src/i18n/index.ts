import { es } from './translations/es'
import { en } from './translations/en'

export type Language = 'es' | 'en'
export type TranslationKey = keyof typeof es

export const translations = {
  es,
  en
}

// Función para obtener traducción
export function t(language: Language, key: string): string {
  const keys = key.split('.')
  let value: any = translations[language]
  
  for (const k of keys) {
    value = value?.[k]
  }
  
  return value || key // Retorna la clave si no se encuentra traducción
}

// Hook para usar traducciones en componentes
export function useTranslations(language: Language) {
  return {
    t: (key: string) => t(language, key),
    language
  }
}

// Función para cambiar el idioma
export function setLanguage(language: Language) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('language', language)
    // Forzar recarga de la página para aplicar el nuevo idioma
    window.location.reload()
  }
}

// Función para obtener el idioma actual
export function getCurrentLanguage(): Language {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('language') as Language
    if (saved && (saved === 'es' || saved === 'en')) {
      return saved
    }
  }
  return 'es' // Idioma por defecto
}