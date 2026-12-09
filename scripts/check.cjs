const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');const legacy=path.join(root,'public','legacy');
for(const file of ['public/legacy/app.js','public/legacy/analytics.js','public/legacy/history.js','public/legacy/design.js','public/legacy/tokens.js','public/legacy/landing.js','scripts/sync-tokens.cjs'])execFileSync(process.execPath,['--check',path.join(root,file)],{stdio:'inherit'});
const elements=new Map();const el=s=>{if(!elements.has(s))elements.set(s,{innerHTML:'',textContent:'',listeners:{},classList:{add(){},remove(){},toggle(){}},setAttribute(name,value){this[name]=value;},addEventListener(type,fn){this.listeners[type]=fn;},focus(){},scrollIntoView(){}});return elements.get(s);};
const sandbox={document:{querySelector:el,querySelectorAll:()=>[]},location:{hash:'',reload(){}},window:{addEventListener(){},scrollTo(){},print(){}},localStorage:{getItem:()=>null,setItem(){}},FormData:class{constructor(form){return new Map(Object.entries(form.values));}},setTimeout:()=>0,clearTimeout(){}};
vm.createContext(sandbox);for(const file of ['tokens.js','history.js','analytics.js','design.js','app.js'])vm.runInContext(fs.readFileSync(path.join(legacy,file),'utf8'),sandbox,{filename:file});
const evaluate=code=>vm.runInContext(code,sandbox);
function route(key){sandbox.location.hash='#'+key;evaluate('render()');const html=el('#view').innerHTML;assert(html.length>500,key);assert(!html.includes('undefined'),key);assert(!html.includes('NaN'),key);return html;}
for(const key of ['dashboard','run','history','plan','targets','coach','settings','profile','system','handoff'])route(key);
assert(!route('profile').includes('<input'),'Profile must be read-only');
assert(!route('settings').includes('profile-form'),'Settings must not contain targets');assert(!route('settings').includes('id="reset"'));assert(!route('settings').includes('Privasi & data'));assert(route('system').includes('Metric / missing'));assert(route('dashboard').includes('SARAN COACH HARI INI'));
assert(route('targets').includes('profile-form'),'Targets form belongs in plan targets');
assert(route('plan').includes('href="#targets"'),'Plan links to targets');
assert(!route('coach').includes('coach-tabs'),'Coach has no target tabs');
assert(!route('targets').includes('id="name"'),'No manual name');
assert(!route('targets').includes('id="sleep"'),'No manual sleep target');
assert(!route('dashboard').includes('save-checkin'),'Check-in not required in main flow');
const name=evaluate('state.profile.name');route('targets');el('#profile-form').listeners.submit({preventDefault(){},target:{values:{goal:'10K',event:'2027-02-14',finish:'01:05:00',available:'3'}}});assert.equal(evaluate('state.profile.name'),name,'Target updates preserve imported fields');assert.equal(evaluate('state.profile.goal'),'10K');
const total=evaluate('runTotals(runFixtures[0])');assert(Math.abs(total.distance-8.4)<1e-9);assert.equal(total.seconds,3390);assert(Math.abs(total.pace-3390/8.4)<1e-9);assert.equal(total.hrCoverage,1);
assert.equal(evaluate('fmtDuration(runFixtures[0].pace[8]*runFixtures[0].distances[8])'),'2:40');
assert.equal(evaluate('fmtPace(359.7)'),'6:00');
const partial=evaluate('(()=>{const r=JSON.parse(JSON.stringify(runFixtures[0]));r.hr[0]=null;return runTotals(r);})()');assert(partial.hrCoverage<1&&partial.hrCoverage>0);assert(partial.hr>0);
assert.equal(evaluate('(()=>{const r=JSON.parse(JSON.stringify(runFixtures[0]));r.hr.fill(null);return runTotals(r).hr;})()'),null);
evaluate("hrUnavailable=true;chartMetric='hr'");const missing=route('run');assert(missing.includes('HR belum tersedia'));assert(missing.includes('Tidak diterbitkan: HR belum tersedia'));assert(!missing.includes('undefined'));evaluate("hrUnavailable=false;chartMetric='pace'");
for(let i=0;i<3;i++){evaluate(`runSelection=${i};splitSelection=0`);route('run');}evaluate('runSelection=0;splitSelection=8');assert(route('run').includes('2:40'));
const b=(p,a,f,t)=>JSON.parse(evaluate(`JSON.stringify(historyBounds(${JSON.stringify(p)},${JSON.stringify(a)},${JSON.stringify(f)},${JSON.stringify(t)}))`));
assert.deepEqual(b('day','2026-12-09'),{from:'2026-12-09',to:'2026-12-09'});
assert.deepEqual(b('week','2027-01-01'),{from:'2026-12-28',to:'2027-01-03'});
assert.deepEqual(b('month','2028-02-29'),{from:'2028-02-01',to:'2028-02-29'});
assert.deepEqual(b('month','2026-12-31'),{from:'2026-12-01',to:'2026-12-31'});
assert.deepEqual(b('year','2026-12-09'),{from:'2026-01-01',to:'2026-12-31'});
assert.deepEqual(b('custom','2026-12-09','2026-12-05','2026-12-09'),{from:'2026-12-05',to:'2026-12-09'});
assert.throws(()=>b('custom','2026-12-09','2026-12-10','2026-12-09'));assert.throws(()=>b('month','2026-02-30'));
evaluate("historyPeriod='day';historyAnchor='2026-12-08'");assert(route('history').includes('Tidak ada sesi dalam fixture'));
evaluate("historyPeriod='year';historyAnchor='2026-12-09'");assert(route('history').includes('3 sesi contoh ditemukan'));assert(route('history').includes('23.4'));
const duplicateDay=evaluate('historySummary([runFixtures[0],{...runFixtures[1],date:runFixtures[0].date}])');assert.equal(duplicateDay.count,2);assert.equal(duplicateDay.days,1);
evaluate("historyPeriod='custom';historyFrom='2026-12-01';historyTo='2026-12-31'");route('history');
el('#history-filter').elements={from:{value:'2026-12-30'},to:{value:'2026-12-01'}};
el('#history-period').listeners.change({target:{value:'week'}});
assert.equal(evaluate('historyFrom'),'2026-12-01','Invalid draft dates must not corrupt stored range');
el('#history-filter').elements={anchor:{value:'2026-12-09'}};
el('#history-period').listeners.change({target:{value:'custom'}});assert(route('history').includes('3 sesi contoh ditemukan'));
assert.equal(evaluate('esc("<script>")'),'&lt;script&gt;');
assert(evaluate('answer("istirahat")').includes('belum bisa menentukan'));
const tokens=JSON.parse(fs.readFileSync(root+'/design/tokens.json','utf8'));assert.equal(tokens.version,'1.0.0');
execFileSync(process.execPath,[root+'/scripts/sync-tokens.cjs','--check'],{stdio:'inherit'});
const lum=hex=>{const rgb=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];};
for(const [fg,bg] of [['text','surface'],['textMuted','canvas'],['primaryText','primary'],['accentText','accent'],['green','surface'],['successText','successBackground'],['warningText','warningBackground'],['error','errorBackground'],['sidebarText','sidebar'],['sidebarActiveText','sidebarActive']]){const a=lum(tokens.color[fg]),b=lum(tokens.color[bg]);assert((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,`Contrast: ${fg}/${bg}`);}
(async()=>{
const timers=[];sandbox.setTimeout=fn=>{timers.push(fn);return timers.length;};
sandbox.fetch=async url=>{assert.equal(url,'/api/status','Demo mode must only read status');return {ok:true,json:async()=>({supabase:false})};};
const pending=evaluate('manualSync()');assert.equal(evaluate('syncBusy'),true);assert.equal(el('#manual-sync').disabled,true);
evaluate('manualSync()');let settled=false;pending.then(()=>{settled=true;});
for(let i=0;i<50&&!settled;i++){await new Promise(r=>setImmediate(r));while(timers.length)timers.shift()();}
await pending;assert.equal(evaluate('syncBusy'),false);assert.equal(el('#manual-sync').disabled,false);assert(el('#sync-status').textContent.includes('belum terhubung'));
if(process.argv.includes('--export-docs')){const docs=evaluate('documents');const plain=t=>t.replace(/<\/t[dh]>/g,' | ').replace(/<\/tr>/g,'\n').replace(/<\/(p|li|h[1-6]|pre|div)>/g,'\n\n').replace(/<br\s*\/?\s*>/g,'\n').replace(/<[^>]*>/g,'').replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/&amp;/g,'&');const text='GARMIN ASSISTENT / RITME — PM HANDOFF v0.3\n9 Desember 2026\nDraft untuk review; bukan kontrak API Garmin yang telah divalidasi.\n\n'+docs.map((d,i)=>`${i+1}. ${d[1].toUpperCase()}\n${plain(d[2])}`).join('\n\n');fs.mkdirSync(root+'/docs',{recursive:true});fs.writeFileSync(root+'/docs/PM-HANDOFF.txt',text);}
console.log('PASS: syntax; 10 route templates; navigation/form ownership; profile read-only; profile merge; split/pace/HR arithmetic and coverage; missing HR; date filters/leap-year/year-boundary/custom/empty; HTML escaping; tokens. No browser rendering or live Garmin/AI verification.');

require('./check-landing.cjs');
})().catch(error=>{console.error(error);process.exitCode=1;});
