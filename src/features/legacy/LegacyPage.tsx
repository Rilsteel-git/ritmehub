import { legacyBody, type LegacyTemplate } from './legacy-body'
import LegacyScripts from './LegacyScripts'

/** Public URL prefix for prototype assets in `public/legacy`. */
const ASSET_BASE = '/legacy'

type Props = {
  template: LegacyTemplate
  /** File names inside public/legacy, e.g. 'styles.css'. */
  styles: string[]
  /** File names inside public/legacy, loaded in order. */
  scripts: string[]
}

/** Renders a prototype page until it is migrated to React components. */
export default async function LegacyPage({ template, styles, scripts }: Props) {
  const html = await legacyBody(template)
  return (
    <>
      {styles.map(file => <link key={file} rel="stylesheet" href={`${ASSET_BASE}/${file}`} />)}
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <LegacyScripts files={scripts.map(file => `${ASSET_BASE}/${file}`)} />
    </>
  )
}
