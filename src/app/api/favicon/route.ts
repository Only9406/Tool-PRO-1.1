import { NextResponse } from 'next/server'

export function GET() {
  // Return a simple 1x1 pixel transparent GIF as favicon
  const gifBuffer = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')
  
  return new NextResponse(gifBuffer, {
    headers: {
      'Content-Type': 'image/gif',
      'Cache-Control': 'public, max-age=31536000, immutable'
    }
  })
}