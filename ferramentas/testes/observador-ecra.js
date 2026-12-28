/* Percorre o caderno no navegador. node ferramentas/testes/observador-ecra.js [pasta para imagens] */
const {chromium}=require('playwright'),A=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const R=path.resolve(__dirname,'../..'),FT=process.argv[2],TP={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',png:'image/png',svg:'image/svg+xml'};
const srv=http.createServer((q,r)=>{let f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':TP[f.split('.').pop()]||'text/plain'});r.end(b)})});
(async()=>{await new Promise(k=>srv.listen(0,k));const U=`http://localhost:${srv.address().port}/`,B=await chromium.launch();let erros=[];
const abre=async(o={})=>{const c=await B.newContext({viewport:{width:360,height:740},serviceWorkers:'block',...o});await c.route(/fonts\.g/,r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>erros.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))erros.push(m.text())});return p};
const foto=async(p,n)=>FT&&p.screenshot({path:`${FT}/${n}.png`,fullPage:true}),largura=async(p,n)=>A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' tem deslocamento horizontal'),vai=async(p,t)=>{await p.click(`.nav a:text-is("${t}")`);await p.waitForSelector(`.nav a[aria-current]:text-is("${t}")`)};
try{
 const p=await abre();await p.goto(U+'observador.html');await largura(p,'lista');await foto(p,'lista');
 await p.waitForSelector('.esj');await foto(p,'escolher');await largura(p,'escolher');await p.click('text=Escrever outro jogo à mão');await p.waitForSelector('#fnovo');await largura(p,'novo');
 await p.fill('[name=casa]','Equipa <b>Um');await p.fill('[name=fora]','Equipa Dois');await p.fill('[name=data]','2027-01-09');await p.fill('[name=hora]','15:00');await p.fill('[name=obs]','Observador');await foto(p,'novo');await p.click('text=Criar jogo');
 await p.waitForSelector('.fo');await largura(p,'folha');A.match(await p.innerText('h1'),/<b>Um/);
 await vai(p,'Lances');await p.fill('#lin','23 PP 6B + rasteira\n34 CA 24B - por trás\n99 ZZ 3A\n52 FJ 9A - \n41 TEC + vantagem');await p.click('text="Juntar"');
 A.equal(await p.locator('.la').count(),4);A.equal(await p.inputValue('#lin'),'99 ZZ 3A');A.match(await p.innerText('#lmsg'),/4 registos[\s\S]*ZZ/);A.match(await p.innerText('.la >> nth=3'),/em causa/);await foto(p,'lances');await largura(p,'lances');
 await p.fill('#lin','');await p.type('#lin','74 CV 5A - ');await p.press('#lin','Enter');A.equal(await p.locator('.la').count(),5);
 await p.click('text="Oportunidade falhada"');
 /* corrigir, apagar e anular */
 await p.click('.la >> nth=0 >> text=Editar');await p.fill('#em','45+2');await p.fill('#et','rasteira clara');await foto(p,'editar');await p.click('text="Pronto"');A.match(await p.innerText('ul'),/45\+2'[\s\S]*rasteira clara/);
 await p.click('.la >> nth=4 >> text=Editar');await p.click('text=Apagar registo');A.equal(await p.locator('.la').count(),4);await p.click('text=Anular');A.equal(await p.locator('.la').count(),5);
 await p.click('text=Preencher por campos');A.match(await p.innerText('.la:has(form)'),/minuto/);await p.fill('#em','abc');await p.press('#em','Tab');A.equal(await p.inputValue('#em'),'');await p.selectOption('#ec','ASP');await p.waitForSelector('#ecap');await p.click('text=Apagar registo');
 /* nota */
 await vai(p,'Nota');const nota=async()=>(await p.locator('.not b').allInnerTexts()).join(' ');A.equal(await nota(),'7,80 8,15 8,35');await p.click('#g-1-1');A.equal(await nota(),'7,95 8,15 8,35');await p.click('text=Ambiente');
 await p.click('.ps:has-text("vermelho") input');A.equal(await nota(),'8,45 8,15 8,35');await p.click('.ps:has-text("vantagem") input');A.equal(await nota(),'8,50 8,15 8,35');await p.selectOption('#minha','8.3');A.match(await p.innerText('.pg'),/Justifica-a/);await foto(p,'nota');await largura(p,'nota');
 await p.click('.ps:has-text("vermelho") input');A.match(await p.innerText('.pg'),/mudaram desde/);await p.selectOption('#minha','b');await p.fill('#baixo','6,5');await p.press('#baixo','Tab');A.match(await nota(),/^6,50/);await p.selectOption('#minha','');
 await p.check('#edir');A.match(await nota(),/^7,30/);await p.uncheck('#edir');
 await vai(p,'Aspetos');await p.click('#a-GES-4-e');await p.fill('[name=t]','postura calma');await p.click('text=Juntar como positivo');A.ok(await p.locator('text=postura calma').count());await foto(p,'aspetos');await largura(p,'aspetos');
 await vai(p,'Mensagens');await p.fill('#fim','16:52');A.match(await p.innerText('#pz'),/17h52[\s\S]*segunda-feira, 11 de janeiro, às 16h52/);A.match(await p.innerText('#t1'),/Nota – 7,95 \(8,25\), \(Observador\)/);A.match(await p.innerText('#t2'),/Min 45\+2 PP, Min 52 FJ \(Errado\), Min 74 CV \(Errado\)/);await foto(p,'mensagens');await largura(p,'mensagens');
 await vai(p,'Reunião');A.doesNotMatch(await p.innerText('#t3'),/\d,\d\d/);await foto(p,'reuniao');await largura(p,'reuniao');
 /* fica guardado */
 await p.reload();await vai(p,'Lances');A.equal(await p.locator('.la').count(),7);
 await vai(p,'Folha');await p.emulateMedia({media:'print'});const pdf=await p.pdf({preferCSSPageSize:true});A.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1,'a folha tem de caber numa página');if(FT)fs.writeFileSync(FT+'/folha.pdf',pdf);await p.emulateMedia({media:null});
 await vai(p,'Jogo');await p.fill('[name=A]','Fulano');await p.click('text="Guardar"');await vai(p,'Mensagens');A.match(await p.innerText('#t1'),/Árbitro – Fulano/);
 /* sem espaço para guardar */
 await vai(p,'Lances');await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('cheio','QuotaExceededError')}});await p.fill('#lin','80 CA 3A +');await p.press('#lin','Enter');A.ok(await p.isVisible('#aviso'));
 await p.reload();p.once('dialog',d=>d.accept());await vai(p,'Jogo');await p.click('text=Apagar este jogo');await p.waitForSelector('text=Escolhe o jogo que vais observar');A.equal(await p.locator('.jgs').count(),0);
 /* a partir da plataforma */
 await p.goto(U);await p.waitForSelector('#s-obs');await largura(p,'início');if(FT)await p.locator('#s-obs').screenshot({path:FT+'/inicio.png'});await p.click('text=Imprimir folha em branco');await p.waitForSelector('.fo');A.match(await p.innerText('.fo h2'),/A: _+ – B: _+/);await largura(p,'folha em branco');
 const umaPag=async n=>{await p.emulateMedia({media:'print'});const f=await p.pdf({preferCSSPageSize:true});A.equal((f.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1,n);if(FT)fs.writeFileSync(`${FT}/${n}.pdf`,f);await p.emulateMedia({media:null})};await umaPag('folha-em-branco');
 await p.goto(U+'#jogo/AMO/CIN');await p.click('text=Imprimir folha do observador');await p.waitForSelector('.fo');A.match(await p.innerText('.fo'),/Amora[\s\S]*10 de janeiro, 15h00/);await umaPag('folha-do-jogo');A.equal(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('observador:')).length),0);
 await p.goto(U);await p.click('#s-obs a');await p.waitForURL(/observador\.html/);
 await p.waitForSelector('.esj');await p.selectOption('#ep','2a');await p.waitForSelector('.esj button');const nm=await p.innerText('.esj b >> nth=0');await p.click('.esj button >> nth=0');await p.waitForSelector('#lin');A.equal(await p.innerText('h1'),nm);await foto(p,'pronto');await largura(p,'pronto');
 await p.click('#todos');await p.waitForSelector('.jgs');A.equal(await p.inputValue('#ep'),'2a');A.match(await p.innerText('.esj li >> nth=0'),/Já está no caderno/);await p.click('.esj button >> nth=0');await p.waitForSelector('#lin');await p.click('#todos');await p.waitForSelector('.jgs');A.equal(await p.locator('.jgs li').count(),1);await p.click('a:text-is("plataforma")');await p.waitForSelector('h1:text-is("Preparar um jogo")');
 for(const n of[2,2]){await p.goto(U+'#jogo/AMO/CIN');await p.click('text=Observar este jogo');await p.waitForSelector('#lin');A.match(await p.innerText('.cab'),/Amora[\s\S]*10 de janeiro, 15h00, Parque do Serrado/);await p.click('#todos');await p.waitForSelector('.jgs');A.equal(await p.locator('.jgs li').count(),n)}
}catch(e){console.error(e);process.exitCode=1}
 if(erros.length){console.error('Erros na página:',erros);process.exitCode=1}
 try{/* sem rede */const c=await B.newContext({serviceWorkers:'allow'});await c.route(/fonts\.g/,r=>r.abort());const p=await c.newPage();await p.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));await p.goto(U+'observador.html');await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(1500);await c.setOffline(true);await p.reload();await p.waitForSelector('.esj',{timeout:9000})}catch(e){console.error('sem rede',e);process.exitCode=1}
 await B.close();srv.close();if(!process.exitCode)console.log('tudo certo')})();
