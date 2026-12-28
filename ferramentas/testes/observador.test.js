/* node --test ferramentas/testes/observador.test.js */
const {test}=require('node:test'),A=require('node:assert/strict');
require('../../observador-regras.js');require('../../observador-textos.js');
const O=globalThis.OBS;
const jogo=(dif,...ev)=>{const j=O.novoJogo({casa:'Equipa A',fora:'Equipa B',data:'2027-01-09',fim:'16:52',obs:'Observador'});if(dif)j.dif=dif;ev.forEach((x,i)=>O.novoLance(j,{m:10+i,...x}));return j};
const v=(j,q='A',s)=>O.calc(j,q,s).v,ok=c=>({c,d:'c'}),mal=(c,r)=>({c,d:'e',r}),asp=(d,k,t)=>({c:'ASP',cap:'GES',d,k,t:t||'x'}),N=[0,0],D=[0,1],MM=[2,2];

test('partida 8,35 para todos',()=>{for(const q of['A','AA1','AA2'])A.equal(v(jogo(),q),8.35)});
test('positivas em jogo normal: 8,40 e 8,45',()=>{A.equal(v(jogo(N,ok('PP'))),8.4);A.equal(v(jogo(N,ok('PP'),ok('CV'))),8.45);A.equal(v(jogo(N,ok('PP'),ok('CV'),ok('CA2'))),8.45)});
test('positivas com parte difícil: 8,50 a 8,95',()=>{[8.5,8.65,8.8,8.95,8.95].forEach((n,i)=>A.equal(v(jogo(D,...Array(i+1).fill(ok('PP')))),n));A.equal(v(jogo([2,0],ok('PP'))),8.5);A.equal(v(jogo([1,2],ok('PP'),ok('PP'))),8.65)});
test('duas partes muito difíceis: 9,00 e 9,50; aspetos não chegam',()=>{A.equal(v(jogo(MM,ok('PP'))),8.5);A.equal(v(jogo(MM,ok('PP'),ok('CV'))),9);A.equal(v(jogo(MM,...Array(4).fill(ok('PP')))),9.5);A.equal(v(jogo(MM,asp('c',1),asp('c',1),asp('c',1))),8.8);A.equal(v(jogo(MM,ok('PP'),ok('CV'),asp('c',1))),9)});
test('amarelo certo e outro lance não mexem na nota',()=>A.equal(v(jogo(N,ok('CA'),ok('OUTR'),mal('OUTR'))),8.35));
test('aspeto positivo só valoriza se o observador marcar',()=>{const j=jogo(N,{c:'ASP',cap:'TEC',d:'c',t:'x'});A.equal(v(j),8.35);j.ev[0].k=1;A.equal(v(j),8.4)});
test('um erro relevante: 7,80 normal, 7,95 com parte difícil',()=>{for(const c of['PP','CA2','CV','GOLO'])A.equal(v(jogo(N,mal(c))),7.8);A.equal(v(jogo(D,mal('PP'))),7.95);A.equal(v(jogo(D,ok('PP'),mal('PP'))),7.95)});
test('dois 7,65; três ou mais 7,50',()=>{const e=mal('PP');A.equal(v(jogo(D,e,e)),7.65);A.equal(v(jogo(N,e,e,e)),7.5);A.equal(v(jogo(N,e,e,e,e)),7.5)});
test('categorias com 8,00, só para o árbitro e sem mais nada a apontar',()=>{for(const c of['C5 PROM','CF PROM','C5D GPROM','C6']){const j=jogo(N,mal('PP'));j.cat=c;A.equal(v(j),8)}const j=jogo(N,mal('PP'),mal('CA'));j.cat='C6';A.equal(v(j),7.8);j.ev[1].k=0;A.equal(v(j),7.8);const a=jogo(N,{...mal('FJ','golo'),q:'AA1'});a.cat='C6';A.equal(v(a,'AA1'),7.8)});
test('fora de jogo errado',()=>{const f=r=>v(jogo(N,{...mal('FJ',r),q:'AA1'}),'AA1');A.equal(f('golo'),7.8);A.equal(f('falhou'),8.15);A.equal(f('ataque'),8.25);A.equal(v(jogo(D,ok('PP'),{...mal('FJ','falhou'),q:'A'})),8.15)});
test('fora de jogo errado sem dizer o que estava em causa fica pendente',()=>{const j=jogo(N,mal('FJ'));A.equal(v(j),8.35);A.equal(O.pendente(j.ev[0]),true)});
test('lance sem minuto fica pendente; aspeto não precisa',()=>{const j=jogo(N,{...mal('PP'),m:0},{...asp('c',1),m:0});A.equal(O.pendente(j.ev[0]),true);A.equal(v(j),8.4);A.match(O.falta(j.ev[0]),/minuto/)});
test('áreas a melhorar',()=>{[8.3,8.3,8.25,8.15,8.15].forEach((n,i)=>A.equal(v(jogo(N,...Array(i+1).fill(asp('e',1)))),n));A.equal(v(jogo(N,ok('PP'),asp('e',1))),8.4)});
test('amarelo errado desce uma intermédia e é opcional',()=>{const j=jogo(N,mal('CA'));A.equal(v(j),8.3);j.ev[0].k=0;A.equal(v(j),8.35);A.equal(v(jogo(N,mal('CA'),mal('CA'))),8.25);A.equal(v(jogo(D,ok('PP'),mal('CA'))),8.45);A.equal(v(jogo(N,mal('PP'),mal('CA'))),7.8)});
test('conflito mal gerido: máximo 8,25',()=>{A.equal(v(jogo(D,ok('PP'),asp('e',1,'Gestão de conflitos'))),8.25);A.equal(v(jogo(N,mal('PP'),asp('e',1,'Gestão de conflitos'))),7.8)});
test('erro de direito',()=>{const f=(...e)=>{const j=jogo(N,...e);j.ed.A=true;return v(j)},e=mal('PP');A.equal(f(),7.5);A.equal(f(asp('e',1)),7.5);A.equal(f(mal('CA')),7.45);A.equal(f(e),7.3);A.equal(f(e,e),7.15);A.equal(f(e,e,e),7)});
test('nota condicionada: sem erros relevantes nem de direito',()=>{A.equal(O.calc(jogo(N,ok('PP'),mal('PP')),'A').cond,8.4);A.equal(O.calc(jogo(N,mal('PP'),mal('CA')),'A').cond,8.3);A.equal(O.calc(jogo(N,ok('PP')),'A').cond,null);const j=jogo();j.ed.A=true;A.equal(O.calc(j,'A').cond,8.35)});
test('por rever e excluídos ficam de fora',()=>{A.equal(v(jogo(N,{c:'PP',d:'r'})),8.35);A.equal(v(jogo(N,{...mal('PP'),k:0})),8.35)});
test('nota escolhida mantém-se e avisa quando os lances mudam',()=>{const j=jogo(N,ok('PP'));O.escolheNota(j,'A',8.45);A.deepEqual(O.notaFinal(j,'A'),{v:8.45,sug:8.4,escolhida:true,mudou:false});O.novoLance(j,{m:80,...mal('PP')});const n=O.notaFinal(j,'A');A.equal(n.v,8.45);A.equal(n.mudou,true);O.escolheNota(j,'A',null);A.equal(O.notaFinal(j,'A').v,7.8)});
test('todas as notas sugeridas existem na escala',()=>{const c=['PP','CA','CA2','CV','GOLO'];for(const d of[N,D,MM])for(const a of c)for(const b of c)for(const x of['c','e'])for(const y of['c','e'])A.ok(O.ESC.includes(v(jogo(d,{c:a,d:x},{c:b,d:y}))))});

const L=t=>{const r=O.lerLinha(t);A.ok(r.lance,t+': '+r.erro);return r.lance},tem=(t,o)=>{const l=L(t);for(const k in o)A.equal(l[k],o[k],`${t} → ${k}`)};
test('linhas da folha',()=>{
 tem('34 CA 24B - por trás',{m:34,c:'CA',n:'24',e:'B',d:'e',t:'por trás',q:'A'});
 tem('85 FJ 9A - AA2',{m:85,c:'FJ',n:'9',e:'A',d:'e',q:'AA2',t:''});
 tem('41 TEC + vantagem',{m:41,c:'ASP',cap:'TEC',d:'c',t:'Aplicação da vantagem'});
 tem('TEC + deixou jogar',{m:0,cap:'TEC',t:'deixou jogar'});
 tem("45+2' pp 6b + rasteira",{m:45,ex:2,c:'PP',n:'6',e:'B',d:'c',t:'rasteira'});
 tem('90 + 3 CV 4A +',{m:90,ex:3,c:'CV',d:'c'});
 tem('61 CA 8A protestos',{d:'r',t:'protestos'});tem('61 CA 8A ? protestos',{d:'r',t:'protestos'});
 tem('70 2CA 5 A – por exibir',{c:'CA2',n:'5',e:'A',d:'e',o:'om'});tem('70 CA2 5A - mal exibido',{o:'in'});
 tem('23 OUTR A bola saiu',{c:'OUTR',e:'',t:'A bola saiu'});tem('23 OUTR B + queda na área',{e:'B',d:'c'});
 tem('12 FJ 9A - golo mal invalidado',{q:'AA1',r:'golo'});tem('12 FJ A - AA2 ataque prometedor',{e:'A',q:'AA2',r:'ataque',t:'ataque prometedor'});
 tem('50 AST - AA2 bandeira',{cap:'AST',q:'AA2',t:'Sinalética e bandeira'});tem('30 GOLO + ',{c:'GOLO'});tem('5. CA nº 7 B +',{m:5,n:'7',e:'B'})});
test('linhas que não se entendem dizem porquê',()=>{A.match(O.lerLinha('CA 5A -').erro,/minuto/i);A.match(O.lerLinha('34 XX 5A').erro,/código/i);A.match(O.lerLinha('200 CA 5A -').erro,/minuto/i);A.match(O.lerLinha('41 TEC vantagem').erro,/\+ ou −/);A.match(O.lerLinha('41 TEC +').erro,/aspeto/i);A.match(O.lerLinha('olá').erro,/./)});
test('ordem: descontos antes da parte seguinte, aspetos sem minuto no fim',()=>{const j=jogo(N);[[46,0],[45,2],[45,0],[0,0]].forEach(([m,ex])=>O.novoLance(j,{m,ex,...asp('c',1)}));A.deepEqual(O.ordem(j).map(x=>[x.m,x.ex]),[[45,0],[45,2],[46,0],[0,0]])});

test('mensagem das notas no formato do guia',()=>{const j=jogo(N,ok('PP'));j.nomes.A='Fulano';const l=O.mensagens(j).notas.split('\n');A.equal(l.length,3);A.equal(l[0],'Equipa A – Equipa B, Árbitro – Fulano, Nota – 8,40 (Observador)');A.equal(l[1],'Equipa A – Equipa B, Árbitro assistente 1 – (nome), Nota – 8,35 (Observador)');O.novoLance(j,{m:80,...mal('PP')});A.equal(O.mensagens(j).notas.split('\n')[0],'Equipa A – Equipa B, Árbitro – Fulano, Nota – 7,80 (8,40), (Observador)')});
test('mensagem dos lances: SLC, códigos e ordem',()=>{A.equal(O.mensagens(jogo()).lances,'Equipa A – Equipa B, SLC, (Observador)');A.equal(O.mensagens(jogo(N,ok('CA'),mal('CA'),asp('c',1),{c:'PP',d:'r'})).lances,'Equipa A – Equipa B, SLC, (Observador)');
 A.equal(O.mensagens(jogo(N,{m:45,ex:2,...mal('PP')},{m:40,...ok('PP')},{m:50,...ok('CV')},{m:51,...mal('CV')},{m:52,...ok('CA2')},{m:53,...mal('CA2')},{m:54,...mal('FJ','ataque')},{m:55,...ok('GOLO')},{m:56,...mal('GOLO'),o:'om'},{m:57,...mal('GOLO'),o:'in'},{m:58,...ok('OUTR')})).lances,'Equipa A – Equipa B, Min 40 PP, Min 45+2 PP (Errado), Min 50 CV, Min 51 CV (Errado), Min 52 CA2B, Min 53 CA2 (Errado), Min 54 FJ (Errado), Min 55 Golo (bem), Min 56 Golo (mal), Min 57 Golo (Errado), Min 58 OUTR, (Observador)')});
test('a reunião nunca mostra a nota',()=>{const j=jogo(D,ok('PP'),mal('PP'),mal('CA'),asp('e',1),{c:'CV',d:'r'});O.escolheNota(j,'A',7.95);const t=O.reuniao(j);A.doesNotMatch(t,/\d,\d\d|nota/i);A.match(t,/CORREU BEM[\s\S]*A MELHORAR/);A.doesNotMatch(t,/vermelho/i)});
test('prazos',()=>{const p=O.prazos(jogo());A.equal(+p.sms-+new Date(2027,0,9,16,52),36e5);A.equal(+p.rel,+new Date(2027,0,11,16,52));A.equal(O.prazos(O.novoJogo({data:'2027-01-09'})),null);const n=O.prazos(O.novoJogo({data:'2027-01-09',hora:'22h00',fim:'00:10'}));A.equal(n.sms.getDate(),10);A.equal(n.sms.getHours(),1)});
