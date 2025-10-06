/**
 * Configuración de NextAuth.js para CryptoBot Pro
 * Implementa autenticación segura con JWT y manejo de sesiones
 */

import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getServerSession } from 'next-auth'
import { validateDataOrThrow } from './validation-schemas'
import { loginSchema } from './validation-schemas'
import secureConfig from './secure-config'

// ===========================================
// TIPOS
// ===========================================

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string
      role: 'user' | 'admin'
      twoFactorEnabled: boolean
      lastLogin: string
    }
  }

  interface User {
    id: string
    email: string
    name?: string
    role: 'user' | 'admin'
    twoFactorEnabled: boolean
    lastLogin: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: 'user' | 'admin'
    twoFactorEnabled: boolean
  }
}

// ===========================================
// SERVICIOS DE USUARIO
// ===========================================

/**
 * Servicio para gestión de usuarios (simulado para ejemplo)
 * En producción, esto se conectaría a tu base de datos
 */
class UserService {
  private users = new Map<string, any>()

  constructor() {
    // Usuario de demostración
    this.users.set('admin@cryptobot.pro', {
      id: '1',
      email: 'admin@cryptobot.pro',
      name: 'Admin User',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
      role: 'admin',
      twoFactorEnabled: false,
      lastLogin: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      isActive: true
    })

    // Usuario normal de demostración
    this.users.set('user@cryptobot.pro', {
      id: '2',
      email: 'user@cryptobot.pro',
      name: 'Demo User',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
      role: 'user',
      twoFactorEnabled: false,
      lastLogin: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      isActive: true
    })
  }

  /**
   * Busca usuario por email
   */
  async findByEmail(email: string) {
    return this.users.get(email.toLowerCase())
  }

  /**
   * Busca usuario por ID
   */
  async findById(id: string) {
    for (const user of this.users.values()) {
      if (user.id === id) return user
    }
    return null
  }

  /**
   * Actualiza último login
   */
  async updateLastLogin(email: string) {
    const user = this.users.get(email.toLowerCase())
    if (user) {
      user.lastLogin = new Date().toISOString()
    }
  }

  /**
   * Verifica credenciales
   */
  async verifyCredentials(email: string, password: string) {
    const user = await this.findByEmail(email)
    
    if (!user || !user.isActive) {
      return null
    }

    const isPasswordValid = await compare(password, user.password)
    
    if (!isPasswordValid) {
      return null
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      twoFactorEnabled: user.twoFactorEnabled,
      lastLogin: user.lastLogin
    }
  }
}

const userService = new UserService()

// ===========================================
// CONFIGURACIÓN DE NEXTAUTH
// ===========================================

const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: {
          label: 'Email',
          type: 'email',
          placeholder: 'tu@email.com'
        },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        try {
          // Validar datos de entrada
          const validatedCredentials = validateDataOrThrow(loginSchema, {
            email: credentials?.email || '',
            password: credentials?.password || ''
          })

          // Verificar credenciales
          const user = await userService.verifyCredentials(
            validatedCredentials.email,
            validatedCredentials.password
          )

          if (!user) {
            console.warn(`Intento de login fallido para: ${validatedCredentials.email}`)
            return null
          }

          // Actualizar último login
          await userService.updateLastLogin(validatedCredentials.email)

          console.log(`Login exitoso para: ${validatedCredentials.email}`)
          
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            twoFactorEnabled: user.twoFactorEnabled,
            lastLogin: user.lastLogin
          }

        } catch (error) {
          console.error('Error en autorización:', error)
          return null
        }
      }
    })
  ],

  session: {
    strategy: 'jwt' as const,
    maxAge: 30 * 24 * 60 * 60, // 30 días
    updateAge: 24 * 60 * 60 // 24 horas
  },

  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 días
    async encode({ secret, token }) {
      return jwt.sign(token, secret)
    },
    async decode({ secret, token }) {
      return jwt.verify(token, secret)
    }
  },

  callbacks: {
    /**
     * Callback para agregar datos al JWT
     */
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.twoFactorEnabled = user.twoFactorEnabled
      }
      return token
    },

    /**
     * Callback para agregar datos a la sesión
     */
    async session({ session, token }) {
      if (token) {
        session.user.role = token.role as 'user' | 'admin'
        session.user.twoFactorEnabled = token.twoFactorEnabled as boolean
      }
      return session
    }
  },

  pages: {
    signIn: '/auth/signin',
    error: '/auth/error'
  },

  secret: secureConfig.getServiceConfig('app').secret,

  debug: process.env.NODE_ENV === 'development'
}

// ===========================================
// HANDLER DE NEXTAUTH
// ===========================================

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }

// ===========================================
// UTILIDADES
// ===========================================

/**
 * Middleware para verificar autenticación
 */
export function withAuth(handler: any) {
  return async (req: any, res: any) => {
    const session = await getServerSession(req, res, authOptions)
    
    if (!session) {
      return new Response('No autorizado', { status: 401 })
    }
    
    return handler(req, res, session)
  }
}

/**
 * Middleware para verificar rol de admin
 */
export function withAdmin(handler: any) {
  return async (req: any, res: any) => {
    const session = await getServerSession(req, res, authOptions)
    
    if (!session) {
      return new Response('No autorizado', { status: 401 })
    }
    
    if (session.user.role !== 'admin') {
      return new Response('Permisos insuficientes', { status: 403 })
    }
    
    return handler(req, res, session)
  }
}

/**
 * Verifica 2FA
 */
export function require2FA(handler: any) {
  return async (req: any, res: any) => {
    const session = await getServerSession(req, res, authOptions)
    
    if (!session) {
      return new Response('No autorizado', { status: 401 })
    }
    
    if (!session.user.twoFactorEnabled) {
      return new Response('Se requiere autenticación de dos factores', { status: 403 })
    }
    
    return handler(req, res, session)
  }
}

// ===========================================
// EXPORTACIONES
// ===========================================

export { authOptions, userService }
export default handler