import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getApiKeys, saveApiKeys } from '@/lib/api-keys'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Primero asegurarnos de que el usuario existe
    try {
      await db.user.upsert({
        where: { id: userId },
        update: {},
        create: {
          id: userId,
          email: `${userId}@example.com`,
          name: `User ${userId}`
        }
      })
    } catch (userError) {
      console.error('Error creating/updating user:', userError)
      return NextResponse.json(
        { success: false, error: 'Error al crear/actualizar usuario' },
        { status: 500 }
      )
    }

    // Obtener configuración de la base de datos
    const config = await db.config.findFirst({
      where: { userId },
      include: {
        apiKeys: true
      }
    })

    // Obtener API keys del archivo local
    const fileApiKeys = await getApiKeys()

    if (!config) {
      // Crear configuración por defecto si no existe
      const defaultConfig = await db.config.create({
        data: {
          userId,
          mode: 'simulation',
          maxInvestment: 100.0,
          stopLoss: 5.0,
          maxExposure: 50.0,
          takeProfit: 15.0,
          slippageTolerance: 3.0,
          gasPrice: 'auto',
          priorityFee: 0.001,
          chains: 'solana,ethereum',
          checkInterval: 5,
          enableSnipers: true,
          enableAutoBuy: false,
          alertsEnabled: true
        },
        include: {
          apiKeys: true
        }
      })

      // Combinar configuración con API keys del archivo
      const responseConfig = {
        ...defaultConfig,
        apiKeys: fileApiKeys.apiKeys
      }

      return NextResponse.json({
        success: true,
        data: responseConfig
      })
    }

    // Combinar configuración con API keys del archivo
    const responseConfig = {
      ...config,
      apiKeys: fileApiKeys.apiKeys
    }

    return NextResponse.json({
      success: true,
      data: responseConfig
    })
  } catch (error) {
    console.error('Error fetching config:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      userId, 
      mode, 
      maxInvestment, 
      stopLoss, 
      maxExposure,
      takeProfit,
      slippageTolerance,
      gasPrice,
      priorityFee,
      chains,
      checkInterval,
      enableSnipers,
      enableAutoBuy,
      alertsEnabled,
      webhookUrl,
      telegramBotToken,
      telegramChatId,
      apiKeys
    } = body

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Primero asegurarnos de que el usuario existe
    try {
      await db.user.upsert({
        where: { id: userId },
        update: {},
        create: {
          id: userId,
          email: `${userId}@example.com`,
          name: `User ${userId}`
        }
      })
    } catch (userError) {
      console.error('Error creating/updating user:', userError)
      return NextResponse.json(
        { success: false, error: 'Error al crear/actualizar usuario' },
        { status: 500 }
      )
    }

    // Actualizar o crear configuración en la base de datos (sin API keys)
    try {
      const config = await db.config.upsert({
        where: { userId },
        update: {
          mode,
          maxInvestment: maxInvestment ? parseFloat(maxInvestment) : 100.0,
          stopLoss: stopLoss ? parseFloat(stopLoss) : 5.0,
          maxExposure: maxExposure ? parseFloat(maxExposure) : 50.0,
          takeProfit: takeProfit ? parseFloat(takeProfit) : 15.0,
          slippageTolerance: slippageTolerance ? parseFloat(slippageTolerance) : 3.0,
          gasPrice,
          priorityFee: priorityFee ? parseFloat(priorityFee) : 0.001,
          chains: Array.isArray(chains) ? chains.join(',') : chains,
          checkInterval: checkInterval ? parseInt(checkInterval) : 5,
          enableSnipers,
          enableAutoBuy,
          alertsEnabled,
          webhookUrl,
          telegramBotToken,
          telegramChatId
        },
        create: {
          userId,
          mode: mode || 'simulation',
          maxInvestment: maxInvestment ? parseFloat(maxInvestment) : 100.0,
          stopLoss: stopLoss ? parseFloat(stopLoss) : 5.0,
          maxExposure: maxExposure ? parseFloat(maxExposure) : 50.0,
          takeProfit: takeProfit ? parseFloat(takeProfit) : 15.0,
          slippageTolerance: slippageTolerance ? parseFloat(slippageTolerance) : 3.0,
          gasPrice: gasPrice || 'auto',
          priorityFee: priorityFee ? parseFloat(priorityFee) : 0.001,
          chains: Array.isArray(chains) ? chains.join(',') : (chains || 'solana,ethereum'),
          checkInterval: checkInterval ? parseInt(checkInterval) : 5,
          enableSnipers: enableSnipers !== undefined ? enableSnipers : true,
          enableAutoBuy: enableAutoBuy !== undefined ? enableAutoBuy : false,
          alertsEnabled: alertsEnabled !== undefined ? alertsEnabled : true,
          webhookUrl,
          telegramBotToken,
          telegramChatId
        },
        include: {
          apiKeys: true
        }
      })

      // Guardar API keys en el archivo local si se proporcionan
      if (apiKeys) {
        try {
          await saveApiKeys(apiKeys)
        } catch (apiKeysError) {
          console.error('Error saving API keys to file:', apiKeysError)
          // No fallamos aquí, solo registramos el error
        }
      }

      // Obtener las API keys actualizadas del archivo
      const fileApiKeys = await getApiKeys()

      // Recargar la configuración con las API keys del archivo
      const updatedConfig = await db.config.findFirst({
        where: { userId },
        include: {
          apiKeys: true
        }
      })

      // Combinar configuración con API keys del archivo
      const responseConfig = {
        ...updatedConfig,
        apiKeys: fileApiKeys.apiKeys
      }

      return NextResponse.json({
        success: true,
        data: responseConfig
      })
    } catch (configError) {
      console.error('Error updating config:', configError)
      return NextResponse.json(
        { success: false, error: 'Error al actualizar configuración: ' + (configError as Error).message },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Error updating config:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}