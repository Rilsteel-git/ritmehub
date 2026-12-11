import { ImageResponse } from 'next/og'

const SIZES = new Set([180, 192, 384, 512])

/**
 * The app icon: the orange "r." tile from the sidebar. `maskable=1` fills the whole square so the OS can crop it to any
 * shape (the home-screen icon); otherwise the tile has rounded corners of its own (Android's launch splash, the favicon).
 */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const requested = Number(params.get('size'))
  const size = SIZES.has(requested) ? requested : 512
  const maskable = params.get('maskable') === '1'
  return new ImageResponse(
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#fc602f',
        color: '#191e1b',
        borderRadius: maskable ? 0 : Math.round(size * 0.22),
        fontSize: Math.round(size * (maskable ? 0.5 : 0.62)),
        fontWeight: 800,
        letterSpacing: '-0.06em',
        paddingBottom: Math.round(size * 0.04),
      }}
    >
      r.
    </div>,
    { width: size, height: size },
  )
}
