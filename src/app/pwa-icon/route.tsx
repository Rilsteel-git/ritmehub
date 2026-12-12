import { ImageResponse } from 'next/og'

const SIZES = new Set([180, 192, 384, 512])

/**
 * The app icon: the orange "r." tile from the sidebar. `maskable=1` is the home-screen icon: the OS crops it to its own
 * shape, so its corners are rounded only as far as every mask already cuts them (nothing white shows on the home screen),
 * and Android's launch splash, which draws the file uncropped, shows a rounded tile instead of a square.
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
        borderRadius: Math.round(size * (maskable ? 0.2 : 0.22)),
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
