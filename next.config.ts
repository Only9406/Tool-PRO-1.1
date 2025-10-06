import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  // Deshabilitar el modo estricto de React para evitar problemas con componentes
  reactStrictMode: false,
  // Optimización de webpack para manejar chunks
  webpack: (config, { dev, isServer }) => {
    // Manejar chunks faltantes
    config.optimization = {
      ...config.optimization,
      splitChunks: {
        chunks: 'all',
        cacheGroups: {
          radix: {
            test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
            name: 'radix',
            chunks: 'all',
            priority: 10,
          },
        },
      },
    };

    if (dev) {
      // Deshabilitar webpack hot module replacement en desarrollo
      config.watchOptions = {
        ignored: ['**/*'], // Ignorar todos los cambios de archivo
      };
    }
    
    // Asegurar que los módulos se resuelvan correctamente
    config.resolve = {
      ...config.resolve,
      fallback: {
        ...config.resolve?.fallback,
        fs: false,
        path: false,
      },
    };
    
    return config;
  },
  // Configuración experimental para mejorar el manejo de chunks
  experimental: {
    optimizePackageImports: ['@radix-ui'],
  },
  eslint: {
    // Ignorar errores de ESLint durante la construcción
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
