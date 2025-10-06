"use client"

import { useState } from 'react'
import { signIn, getSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Activity, Shield, Eye, EyeOff } from 'lucide-react'
import { validateData } from '@/lib/validation-schemas'
import { loginSchema } from '@/lib/validation-schemas'

export default function SignInPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      // Validar datos de entrada
      const validation = validateData(loginSchema, formData)
      if (!validation.success) {
        setError('Por favor, ingresa credenciales válidas')
        setIsLoading(false)
        return
      }

      // Intentar login
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false
      })

      if (result?.error) {
        setError('Credenciales inválidas')
      } else {
        setSuccess('Login exitoso. Redirigiendo...')
        
        // Verificar sesión y redirigir
        const session = await getSession()
        if (session) {
          setTimeout(() => {
            router.push('/dashboard')
            router.refresh()
          }, 1000)
        }
      }
    } catch (error) {
      console.error('Error en login:', error)
      setError('Error al iniciar sesión. Por favor, intenta nuevamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo y Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-green-500 rounded-full flex items-center justify-center shadow-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gradient mb-2">CryptoBot Pro</h1>
          <p className="text-slate-400">Inicia sesión para acceder al panel de trading</p>
        </div>

        {/* Tarjeta de Login */}
        <Card className="card-modern">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <Shield className="w-5 h-5 text-cyan-400" />
              <span className="text-xl font-semibold text-slate-200">Iniciar Sesión</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Mensajes de error/éxito */}
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {success && (
              <Alert className="border-green-500/30 bg-green-500/10">
                <AlertDescription className="text-green-400">{success}</AlertDescription>
              </Alert>
            )}

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-300">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input-modern"
                  placeholder="tu@email.com"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-300">Contraseña</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    className="input-modern pr-10"
                    placeholder="••••••••"
                    required
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 text-slate-400" />
                    ) : (
                      <Eye className="w-4 h-4 text-slate-400" />
                    )}
                  </Button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full btn-modern"
                disabled={isLoading}
              >
                {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
              </Button>
            </form>

            {/* Credenciales de Demo */}
            <div className="mt-6 p-4 bg-slate-800/40 rounded-lg border border-slate-700/30">
              <h4 className="text-sm font-medium text-slate-200 mb-2">Credenciales de Demostración</h4>
              <div className="space-y-1 text-xs text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Admin:</span>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">admin@cryptobot.pro</Badge>
                    <Badge variant="outline" className="text-xs">password</Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span>Usuario:</span>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">user@cryptobot.pro</Badge>
                    <Badge variant="outline" className="text-xs">password</Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Seguridad */}
            <div className="flex items-center justify-center space-x-2 text-xs text-slate-400">
              <Shield className="w-3 h-3" />
              <span>Conexión segura con encriptación de extremo a extremo</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}