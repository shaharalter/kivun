const {chromium}=require('playwright');const fs=require('fs');
const P=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
(async()=>{const b=await chromium.launch();const rows=[];
for(const x of P){const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);await p.click('#startBtn');await p.click('#qiStart');
await p.evaluate(a=>{for(const [id,v] of Object.entries(a)){const el=document.querySelector(`.q[data-qid="${id}"] .opt[data-val="${v}"]`);if(el)el.click()}},x.answers);
await p.click('#finishNowTop');await p.waitForTimeout(900);
const r=await p.evaluate(()=>({rank:(window.KV_LAST_RANK||[]).map(z=>z[0]),dims:Object.entries(window.KV_LAST_PROF.pct).sort((a,b)=>b[1]-a[1]).slice(0,3).map(d=>d.join(':'))}));
const pos=r.rank.indexOf(x.field)+1;rows.push({id:x.id,field:x.field,pos,top:r.rank.slice(0,3),dims:r.dims});await p.close()}
await b.close();const n=rows.length,h=k=>rows.filter(r=>r.pos&&r.pos<=k).length;
console.log(`n=${n} top1=${h(1)} top3=${h(3)} top5=${h(5)} median=${rows.map(r=>r.pos).sort((a,b)=>a-b)[Math.floor(n/2)]}`);
rows.forEach(r=>console.log([r.id,r.field,r.pos,r.top.join(', '),r.dims.join(' ')].join(' | ')));
fs.writeFileSync(process.argv[3]||'/tmp/claude-0/sim/out.json',JSON.stringify(rows));})();
