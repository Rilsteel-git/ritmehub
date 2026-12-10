import { permanentRedirect } from 'next/navigation'

/** The activity list moved into the workspace. */
export default function OldActivitiesPage() {
  permanentRedirect('/workspace/activities')
}
