const fs=require('fs');
const src=fs.readFileSync('' + require('path').resolve(__dirname, '../../src/components/design/icons.ts') + '','utf8');
const ICONS=JSON.parse(src.slice(src.indexOf('{'), src.indexOf('};')+1));
const N=s=>s.replace(/<(\w+)([^>]*?)\s*\/?>(<\/\1>)?/g,(m,t,a)=>`<${t}${a}/>`).replace(/\s+/g," ").trim();const rev={};for(const[k,v]of Object.entries(ICONS))rev[N(v)]=k;
module.exports=function(html){return html.replace(/<svg([^>]*)>([\s\S]*?)<\/svg>/g,(m,a,inner)=>{const n=rev[N(inner)];const w=(a.match(/width="(\d+)"/)||[])[1];const cls=(a.match(/class="([^"]*)"/)||[])[1];return n?`<I ${n} ${w}${cls&&cls!=='ic'?' cls='+cls:''}/>`:`<SVG${a.slice(0,80)}…${inner.length}>`;});};
if(require.main===module){const d=require('./ref/'+process.argv[2]+'.json');console.log(module.exports(d[process.argv[3]]));}
