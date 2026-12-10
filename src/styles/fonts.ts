import { DM_Sans, Manrope } from 'next/font/google'

/** Self-hosted by next/font; exposed as CSS variables consumed by the Tailwind theme. */
export const manrope = Manrope({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-manrope' })
export const dmSans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-dm-sans' })

export const fontVariables = `${manrope.variable} ${dmSans.variable}`
