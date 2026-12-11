import { ImageResponse } from 'next/og'

const SIZES = new Set([180, 192, 512])

/**
 * The app icon: the orange "r." tile from the sidebar. `maskable=1` is the version for the OS to crop and for Android's
 * own launch splash: the tile sits inside the safe zone on the app's background colour, so it stays rounded whatever
 * shape the OS cuts, and blends into the splash background.
 */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const requested = Number(params.get('size'))
  const size = SIZES.has(requested) ? requested : 512
  const maskable = params.get('maskable') === '1'
  const tile = maskable ? Math.round(size * 0.62) : size
  const tileStyle = {
    width: tile,
    height: tile,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#fc602f',
    color: '#191e1b',
    borderRadius: Math.round(tile * 0.22),
    fontSize: Math.round(tile * 0.62),
    fontWeight: 800,
    letterSpacing: '-0.06em',
    paddingBottom: Math.round(tile * 0.04),
  }
  return new ImageResponse(
    maskable ? (
      <div
        style={{
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f3f4f1',
        }}
      >
        <div style={tileStyle}>r.</div>
      </div>
    ) : (
      <div style={tileStyle}>r.</div>
    ),
    { width: size, height: size },
  )
}
