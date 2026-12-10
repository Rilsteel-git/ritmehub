import { permanentRedirect } from 'next/navigation'

/** Old prototype URL. Browsers keep the #hash across the redirect, and the workspace maps it to its route. */
export default function OldAppPage() {
  permanentRedirect('/workspace')
}
