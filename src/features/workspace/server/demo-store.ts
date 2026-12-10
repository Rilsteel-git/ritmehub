import 'server-only'
import { cookies } from 'next/headers'
import { parseDemoState, type DemoState } from '../demo'

const COOKIE = 'ritme_demo'

/** Demo targets, plan marker and coach questions, kept in an httpOnly cookie for this browser. */
export async function readDemoState(): Promise<DemoState> {
  return parseDemoState((await cookies()).get(COOKIE)?.value)
}

export async function writeDemoState(state: DemoState) {
  ;(await cookies()).set(COOKIE, JSON.stringify(state), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/workspace',
    maxAge: 60 * 60 * 24 * 180,
  })
}
