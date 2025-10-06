/**
 * Interfaz base para todos los servicios
 * Define el contrato común para todos los servicios de la aplicación
 */

export interface IService {
  /**
   * Inicializa el servicio
   */
  initialize(): Promise<void>

  /**
   * Detiene el servicio y limpia recursos
   */
  shutdown(): Promise<void>

  /**
   * Verifica si el servicio está saludable
   */
  healthCheck(): Promise<{
    healthy: boolean
    details?: Record<string, any>
  }>
}

/**
 * Interfaz para servicios con configuración
 */
export interface IConfigurableService<TConfig> extends IService {
  /**
   * Obtiene la configuración actual
   */
  getConfig(): TConfig

  /**
   * Actualiza la configuración del servicio
   */
  updateConfig(config: Partial<TConfig>): Promise<void>

  /**
   * Valida la configuración
   */
  validateConfig(config: TConfig): boolean
}

/**
 * Interfaz para servicios que manejan datos
 */
export interface IDataService<T> extends IService {
  /**
   * Obtiene todos los elementos
   */
  getAll(): Promise<T[]>

  /**
   * Obtiene un elemento por ID
   */
  getById(id: string): Promise<T | null>

  /**
   * Crea un nuevo elemento
   */
  create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>

  /**
   * Actualiza un elemento
   */
  update(id: string, data: Partial<T>): Promise<T | null>

  /**
   * Elimina un elemento
   */
  delete(id: string): Promise<boolean>
}

/**
 * Interfaz para servicios externos (APIs)
 */
export interface IExternalService extends IService {
  /**
   * Verifica conectividad con el servicio externo
   */
  testConnection(): Promise<{
    connected: boolean
    latency?: number
    error?: string
  }>

  /**
   * Obtiene los límites de rate limiting
   */
  getRateLimits(): {
    requestsPerMinute: number
    requestsPerHour: number
    requestsPerDay: number
  }

  /**
   * Verifica si una petición puede ser realizada
   */
  canMakeRequest(): boolean
}

/**
 * Interfaz para servicios de caché
 */
export interface ICacheService extends IService {
  /**
   * Almacena un valor en caché
   */
  set<T>(key: string, value: T, ttl?: number): Promise<void>

  /**
   * Obtiene un valor de caché
   */
  get<T>(key: string): Promise<T | null>

  /**
   * Elimina un valor de caché
   */
  delete(key: string): Promise<boolean>

  /**
   * Limpia toda la caché
   */
  clear(): Promise<void>

  /**
   * Verifica si una clave existe en caché
   */
  exists(key: string): Promise<boolean>
}

/**
 * Interfaz para servicios de cola
 */
export interface IQueueService<T> extends IService {
  /**
   * Agrega un elemento a la cola
   */
  enqueue(item: T, priority?: number): Promise<string>

  /**
   * Procesa el siguiente elemento de la cola
   */
  dequeue(): Promise<T | null>

  /**
   * Obtiene el tamaño actual de la cola
   */
  size(): Promise<number>

  /**
   * Limpia la cola
   */
  clear(): Promise<void>
}

/**
 * Interfaz para servicios de notificación
 */
export interface INotificationService extends IService {
  /**
   * Envía una notificación
   */
  send(notification: {
    type: 'email' | 'telegram' | 'webhook' | 'sms'
    to: string
    subject?: string
    message: string
    data?: Record<string, any>
  }): Promise<{
    success: boolean
    messageId?: string
    error?: string
  }>

  /**
   * Envía una notificación de emergencia
   */
  sendAlert(notification: {
    severity: 'low' | 'medium' | 'high' | 'critical'
    title: string
    message: string
    channels?: ('email' | 'telegram' | 'webhook')[]
  }): Promise<{
    success: boolean
    messageId?: string
    error?: string
  }>
}

/**
 * Resultado de operación estándar
 */
export interface ServiceResult<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  metadata?: {
    timestamp: string
    requestId: string
    duration: number
  }
}

/**
 * Opciones de paginación
 */
export interface PaginationOptions {
  page: number
  limit: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

/**
 * Resultado paginado
 */
export interface PaginatedResult<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

/**
 * Evento de servicio
 */
export interface ServiceEvent {
  type: string
  timestamp: string
  service: string
  data: Record<string, any>
}

/**
 * Interfaz para servicios que emiten eventos
 */
export interface IEventEmitterService extends IService {
  /**
   * Registra un listener para un evento
   */
  on(event: string, listener: (data: any) => void): void

  /**
   * Remueve un listener
   */
  off(event: string, listener: (data: any) => void): void

  /**
   * Emite un evento
   */
  emit(event: string, data: any): void
}