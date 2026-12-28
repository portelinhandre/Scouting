/* Caderno do observador: lê o PDF das nomeações da AF Setúbal. Tudo no aparelho; não guarda nem envia o ficheiro.
   lerNomeacoes recebe, por página, os textos com a posição: {x, y (de cima para baixo), t}. */
(g=>{
const O=g.OBS,limpa=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),MIN=/^(de|do|da|dos|das|e|o|a|d')$/i;
const maiuscula=w=>w.toLowerCase().replace(/(^|[^a-zà-ú])([a-zà-ú])/g,(_,a,b)=>a+b.toUpperCase());
/* O PDF vem em maiúsculas. Nas equipas, as siglas curtas ficam como estão. */
const pessoa=t=>t.split(/\s+/).map((w,i)=>i&&MIN.test(w)?w.toLowerCase():maiuscula(w)).join(' ');
const lugar=t=>t.split(/\s+/).map((w,i)=>/^(de|do|da|dos|das|e)$/i.test(w)&&i?w.toLowerCase():/^(mar|sul|rio|são|os|as)$/i.test(w)?maiuscula(w):w.replace(/[^A-Za-zÀ-ú]/g,'').length>3?maiuscula(w):w).join(' ');
const COD=/^(\d{3}\.\d{2}\.\d{3}\.\d)\s+(.+)$/,CEL=9.9,DATA=/^(\d\d)-(\d\d)-(\d{4})(?:\s+(\d\d:\d\d))?/;
function linhas(it){const L=[];it.filter(i=>i.t.trim()).sort((a,b)=>a.y-b.y||a.x-b.x).forEach(i=>{const l=L.at(-1);l&&Math.abs(l.y-i.y)<3?l.i.push(i):L.push({y:i.y,i:[i]})});return L.map(l=>{l.i.sort((a,b)=>a.x-b.x);return{y:l.y,x:l.i[0].x,t:l.i.map(z=>z.t).join(' ').replace(/\s+/g,' ').trim()}})}
/* Nome das equipas e campo podem ocupar duas linhas: dentro da mesma célula as linhas estão mais juntas. */
function fecha(a){let y=a.y;a.resto.forEach(l=>{if(!a.campo&&l.y-y<CEL)a.titulo+=' '+l.t;else a.campo+=(a.campo?' ':'')+l.t;y=l.y});a.resto=[]}
function lerNomeacoes(paginas){
 const J=[];let prova='',a=null;
 for(const p of paginas){
  const cab=linhas(p).find(l=>/^Jogo Árbitro Função$/.test(l.t)),em=t=>p.find(i=>cab&&Math.abs(i.y-cab.y)<3&&i.t.trim()===t)?.x,xa=em('Árbitro'),xf=em('Função');if(!xa||!xf)continue;
  const ev=[];linhas(p).forEach(l=>{if(/- \d+ª Jornada$/.test(l.t)&&!COD.test(l.t))ev.push({y:l.y,k:'p',t:l.t})});
  const fora=y=>ev.some(e=>e.k==='p'&&Math.abs(e.y-y)<3),col=(x0,x1)=>linhas(p.filter(i=>i.x>=x0-3&&i.x<x1-3&&!fora(i.y))),F=col(xf,1e4);
  col(-9,xa).forEach(l=>ev.push({y:l.y-(COD.test(l.t)?5:0),k:'j',t:l.t}));col(xa,xf).forEach(l=>ev.push({y:l.y,k:'n',t:l.t,fn:F.find(z=>Math.abs(z.y-l.y)<4)?.t||''}));
  ev.sort((m,n)=>m.y-n.y).forEach(e=>{
   if(e.k==='p'){prova=e.t;a=null;return}
   let m;
   if(e.k==='j'){
    if(m=COD.exec(e.t))J.push(a={numero:m[1],prova,titulo:m[2],y:e.y+5,resto:[],campo:'',data:'',hora:'',nomes:{A:'',AA1:'',AA2:''},obs:[]});
    else if(!a)return;
    else if(m=DATA.exec(e.t)){a.data=`${m[3]}-${m[2]}-${m[1]}`;a.hora=m[4]||'';fecha(a)}
    else if(!a.data)a.resto.push(e)
   }else if(a&&(m=/^(OBSV:\s*)?\(\d+\)\s*(.+)$/.exec(e.t))){
    if(m[1])a.obs.push(pessoa(m[2]));else{const q={ARBITRO:'A','ARBITRO ASSISTENTE 1':'AA1','ARBITRO ASSISTENTE 2':'AA2'}[limpa(e.fn).toUpperCase()];if(q&&!a.nomes[q])a.nomes[q]=pessoa(m[2])}}})}
 /* Há clubes com " - " no nome: separa pelo nome que já apareceu noutro jogo. */
 const nomes=new Set;J.forEach(j=>{const s=j.titulo.split(' - ');if(s.length===2)s.forEach(x=>nomes.add(x.trim()))});
 return J.map(({y,resto,titulo,...j})=>{const s=titulo.split(' - ').map(x=>x.trim());let c=s.length-1;
  if(s.length>2){const op=s.slice(1).map((_,i)=>[i+1,s.slice(0,i+1).join(' - '),s.slice(i+1).join(' - ')]);c=(op.find(o=>nomes.has(o[1])&&nomes.has(o[2]))||op.filter(o=>!/^(FUTEBOL |FUTSAL )?SAD\b/.test(o[2])).find(o=>nomes.has(o[2])||nomes.has(o[1]))||op.at(-1))[0]}
  return{...j,casa:lugar(s.slice(0,c).join(' - ')),fora:lugar(s.slice(c).join(' - ')),campo:lugar(j.campo.replace(/\s*\([^)]*\)(\s*-)?\s*/,', ').replace(/,\s*$/,'')).replace(/\s+,/g,','),jornada:(/(\d+)ª Jornada$/.exec(j.prova)||[])[1]||'',futsal:/futsal/i.test(j.prova)}})}
/* O mesmo jogo na plataforma tem nomes mais curtos: junta-os pela data e pelas palavras dos nomes. Basta uma equipa certa, porque cada uma só joga uma vez por dia. */
const GEN=/^(clube|futebol|desportivo|desportiva|grupo|uniao|associacao|sport|sporting|atletico|juventude|centro|cultural|recreativo|municipal|olimpico)$/,pal=t=>limpa(t).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!GEN.test(w)),comum=(a,b)=>{const B=pal(b);return pal(a).some(w=>B.includes(w))};
const naPlataforma=(n,L)=>{if(!/^cd seniores [12]/.test(limpa(n.prova)))return null;const D=L.filter(g=>g.data===n.data),c=g=>comum(n.casa,g.casa+' '+(g.casaN||'')),f=g=>comum(n.fora,g.fora+' '+(g.foraN||'')),um=r=>r.length===1?r[0]:null;return um(D.filter(g=>c(g)&&f(g)))||um(D.filter(g=>c(g)||f(g)))};
/* A biblioteca só se carrega quando alguém abre um PDF. */
async function abrePdf(ficheiro){const P=await import('./pdfjs/pdf.min.js');P.GlobalWorkerOptions.workerSrc='pdfjs/pdf.worker.min.js';
 const T=P.getDocument({data:new Uint8Array(await ficheiro.arrayBuffer()),disableFontFace:true,useSystemFonts:false,useWasm:false}),d=await T.promise,R=[];
 try{for(let n=1;n<=d.numPages;n++){const p=await d.getPage(n),h=p.view[3];R.push((await p.getTextContent()).items.filter(i=>i.str).map(i=>({x:i.transform[4],y:h-i.transform[5],t:i.str})));p.cleanup()}}finally{T.destroy()}
 return lerNomeacoes(R)}
Object.assign(O,{lerNomeacoes,naPlataforma,abrePdf,limpa});
})(globalThis);
