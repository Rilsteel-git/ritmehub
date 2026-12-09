// Generates the prototype design-token assets in public/legacy from design/tokens.json,
// and copies the downloadable design spec. Run `npm run tokens`; `--check` only verifies parity.
const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..');
const source=path.join(root,'design','tokens.json');const out=path.join(root,'public','legacy');
const t=JSON.parse(fs.readFileSync(source,'utf8'));const c=t.color;
const vars={bg:c.canvas,surface:c.surface,'surface-subtle':c.surfaceSubtle,ink:c.text,muted:c.textMuted,line:c.border,primary:c.primary,'primary-text':c.primaryText,green:c.green,accent:c.accent,'accent-ink':c.accentText,soft:c.successBackground,'success-text':c.successText,warning:c.warningBackground,'warning-text':c.warningText,'error-bg':c.errorBackground,error:c.error,focus:c.focus,sidebar:c.sidebar,'sidebar-text':c.sidebarText,'sidebar-active':c.sidebarActive,'sidebar-active-text':c.sidebarActiveText,'chart-pace':t.chart.pace,'chart-hr':t.chart.heartRate,'chart-planned':t.chart.planned,'chart-actual':t.chart.actual,'font-heading':t.font.heading,'font-body':t.font.body,'font-mono':t.font.mono,'shadow-card':t.shadow.card,'shadow-floating':t.shadow.floating,'radius':t.radiusPx.card+'px','radius-button':t.radiusPx.button+'px','radius-input':t.radiusPx.input+'px','radius-hero':t.radiusPx.hero+'px','sidebar-width':t.layoutPx.sidebar+'px','gutter':t.layoutPx.gutter+'px','content-max':t.layoutPx.contentMax+'px','motion-fast':t.motion.fastMs+'ms','motion-normal':t.motion.normalMs+'ms','motion-ease':t.motion.easing};
for(const n of t.spacePx)vars['space-'+n]=n+'px';
const css='/* Generated from tokens.json. Run npm run tokens after changing tokens. */\n:root {\n'+Object.entries(vars).map(([k,v])=>'  --'+k+': '+v+';').join('\n')+'\n}\n';
const js='// Generated from tokens.json.\nconst designTokens = '+JSON.stringify(t)+';\n';
const outputs={
  'tokens.css':css,
  'tokens.js':js,
  'tokens.json':fs.readFileSync(source,'utf8'),
  'DESIGN-SYSTEM.txt':fs.readFileSync(path.join(root,'docs','DESIGN-SYSTEM.txt'),'utf8'),
};
if(process.argv.includes('--check')){
  for(const [file,content] of Object.entries(outputs))if(fs.readFileSync(path.join(out,file),'utf8')!==content)throw new Error(`public/legacy/${file} is out of sync. Run npm run tokens.`);
}else{
  fs.mkdirSync(out,{recursive:true});
  for(const [file,content] of Object.entries(outputs))fs.writeFileSync(path.join(out,file),content);
}
