// @ts-nocheck -- the legacy core: the one-shot's script, untyped for now. Each system moves out
// of here into typed modules (src/game/ for rules, data/ for tables), one big change at a time.
// Changed from the one-shot, with the same behaviour: the 100 function declarations a later one
// overrode are gone (the last one always won), three implicit globals in the first tabRua are
// declared, its 173 data tables live in data/*.json, and the bridge at the end keeps the inline
// onclick handlers working.
import { carregarArte, temArte, corpoURL, retratoURL, arteDoBanco, rostosDeJogador, REGISTRO as REGISTRO_ARTE } from './arte/personagens';
import { pessoaURL } from './arte/desenho/jogo';
import { liso, escama, glossarioParaRoteiro } from './game/girias';
import { guardaRoupaInicial, vestir, tirar, guardar, desfazer, estiloTotal, oleoFixo, trocarOleo, naEscama, multiplicadorRespeito, bonusRole, visualDe, item as itemRoupa, MARCAS as MARCAS_ROUPA } from './game/equipamento';
import { telaEquipamento, lojaRoupas, selecionar, abrirLoja } from './ui/equipamento';
import { REGRAS as REGRAS_B, MORADORES, ZECA, CONVITES, INDICACOES, completar as completarB, repDe, nivelDe as nivelB, ganharRep as ganharRepB, comDesconto, atividadesDe, moradoresDe, atividadesRestantes, contarAtividade, conversaRende, ajudaDisponivel, saudacao as saudacaoB, historiaLiberada, esquecer as esquecerB, marcarVisita, eventoDoMes, zecaAparece, resolverEscolha, resolverAtividade } from './game/bairros';
import { telaBairro, telaConversa } from './ui/bairro';
import { NIVEIS as NIVEIS_A, ARMAS as ARMAS_M, COLETES as COLETES_M, GRANADA as GRANADA_M, REGRAS as REGRAS_A, liberado, estoqueDoMes, armasDoNivel, nivelDaArma } from './game/arsenal';
import { criarMotorDeSom } from './audio/tiros';
import { montarEdicao, JORNAL as JORNAL_D } from './game/jornal';
import INV_D from '../data/investigacao.json';
import { CONV as CONV_D, gerarConvivio, gerarPreso as gerarPresoC, interagir as interagirC, subornar as subornarC, conversarGuarda as conversarGuardaC, mesConvivio as mesConvivioC, rixaDoMes as rixaDoMesC, temRixa, ehChapa, sabeCrime as sabeCrimeC, sabeJeito as sabeJeitoC, nomeTraco as nomeTracoC, descTraco as descTracoC, nomeTracoGuarda as nomeTracoGuardaC, descTracoGuarda as descTracoGuardaC, precoPedido as precoPedidoC, eventoDeCela as eventoDeCelaC, preencher as preencherC } from './game/presos';
import { ABORDAGENS as ABORD_G, FORTS as FORTS_G, criarQuarteiroes, donoDoBairro as donoDoBairroG, defesaInicial as defesaInicialG, inimigosDoAtaque as inimigosDoAtaqueG, custoDaAbordagem as custoDaAbordagemG, chanceNaMoral as chanceNaMoralG, vagasDoBonde as vagasDoBondeG, podeIr as podeIrG, tomar as tomarG, rendaDoMes as rendaDoMesG, recuperar as recuperarG, sortearContraAtaque as sortearContraAtaqueG, defesaAutomatica as defesaAutomaticaG } from './game/guerra';
import { CRIMES as CRIMES_P, GATILHOS as GATILHOS_P, VARAS as VARAS_P, dosar as dosarP, sentenciar as sentenciarP, anosEMeses, numeroProcesso } from './game/penal';
import { REGRAS as REGRAS_C, completar as completarCadeia, fazerAtividade, virarMes as virarMesC, sortearEvento, resolver as resolverC, aplicar as aplicarC, cabe as cabeC, atividadesDisponiveis as atividadesC, podeProgredir as podeProgredirC, progredir as progredirC, faltaPraProgredir as faltaPraProgredirC, podeLivramento as podeLivramentoC, faltaPraLivramento as faltaPraLivramentoC, classeComportamento, faltaGrave as faltaGraveC } from './game/cadeia';
import { clamp, comInflacao, inflacaoDoMes, jurosPorScore, jurosEmprestimo, aliquotaInss, custoDeVida, tituloDaVida } from './game/economia';
import dados_armas_combate from '../data/armas_combate.json';
import dados_arte from '../data/arte_pixel.json';
import dados_bens_investimentos from '../data/bens_investimentos.json';
import dados_cidade from '../data/cidade_mapa.json';
import dados_faccoes from '../data/faccoes_hierarquia.json';
import dados_mente_e_fala from '../data/pessoas_mente_fala.json';
import dados_mercado from '../data/mercado_produtos.json';
import dados_negocios from '../data/negocios_bocas.json';
import dados_pessoas from '../data/pessoas_nomes.json';
import dados_policia_cadeia from '../data/policia_cadeia.json';
import dados_trampo_estudos from '../data/trampo_estudos.json';
import dados_ui from '../data/ui_abas.json';


const VOL=3;
const KEY='ocorre_recife_v5';
const MESES=dados_cidade.MESES;
const PRODUCTS=dados_mercado.PRODUCTS;
const GANGS=dados_faccoes.GANGS;
const PLACES=dados_cidade.PLACES;
const EDGES=dados_cidade.EDGES;
const LANDMARKS=dados_cidade.LANDMARKS;
const START_PLACE=18;
const WEAP=dados_armas_combate.WEAP;
const VESTS=dados_armas_combate.VESTS;
const CARS=dados_bens_investimentos.CARS;
const HOUSES=dados_bens_investimentos.HOUSES;
const MN=dados_pessoas.MN;
const FN=dados_pessoas.FN;
const OLDF=dados_pessoas.OLDF;
const OLDM=dados_pessoas.OLDM;
const NICKS=dados_pessoas.NICKS;
const CLIENTS=dados_mercado.CLIENTS;
const RANKS_RUA=dados_faccoes.RANKS_RUA;

let s=null,tab='corre',queue=[],combat=null,sheetFn=null,gsub='banco',lastCash=null,_anim=true,selName='Kauã',selFace=null,faceOpts=null;
const $=q=>typeof document==='undefined'?null:document.querySelector(q);
const rnd=(a,b)=>a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[ri(0,a.length-1)];
const fmt=n=>(n<0?'-':'')+'R$ '+Math.floor(Math.abs(n)).toLocaleString('pt-BR');
const pct=r=>(r*100).toFixed(1).replace('.',',')+'%';
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=x=>comInflacao(x,s?s.infl:1);
const prod=id=>PRODUCTS.find(p=>p.id===id);
const mid=id=>(prod(id).min+prod(id).max)/2*(s?s.infl:1);
const pl=()=>PLACES[s.place];
const cnt=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const invCount=()=>cnt(s.inv);
const val=o=>Object.entries(o||{}).reduce((a,[id,q])=>a+q*mid(id),0);
const car=()=>s.car>=0&&s.cars[s.car]?CARS[s.cars[s.car].i]:null;
const carObj=()=>s.car>=0?s.cars[s.car]:null;
const carFuga=()=>car()?car().f+(carObj().tun?.12:0):0;
const BAGS=dados_mercado.BAGS;
const cap=()=>BAGS[s.bag||0].cap+(car()?car().cap:0)+(typeof escolta==='function'?escolta().length*45:0);
const depCount=()=>cnt(s.dep);
const stashCap=()=>Math.round((HOUSES[s.house].stash+(s.bups&&s.bups.qg?300:0))*(s.hup&&s.hupH===s.house&&s.hup.cofre?1.5:1));
const VI=id=>prod(id).v;
const vTag=id=>{const v=VI(id);return`<span class="vtag" style="background:${v>=.7?'#ff4d5e33':v>=.4?'#ffc93c33':'#3ddc8433'};color:${v>=.7?'#ff9aa5':v>=.4?'#ffe08a':'#9ff0c3'}">🧪 ${Math.round(v*100)}%</span>`};
const dateStr=()=>`${MESES[s.month%12]}/${2026+Math.floor(s.month/12)}`;
const liveGangs=()=>Object.keys(GANGS).filter(g=>!s.deadG[g]);
const gangTag=g=>g==='EU'?`<span class="gtag" style="background:var(--ac)">${esc(s.bonde.n)}</span>`:g?`<span class="gtag" style="background:${GANGS[g].c}">${GANGS[g].n}</span>`:`<span class="gtag" style="background:#666;color:#fff">Neutro</span>`;
const gName=g=>g==='EU'?s.bonde.n:g?GANGS[g].n:'ninguém';
const gCol=g=>g==='EU'?'#ffc93c':g?GANGS[g].c:'#5b6272';
const dots=n=>'●'.repeat(n)+'○'.repeat(5-n);
const stars=q=>'★'.repeat(Math.max(1,Math.round(q*5)))+'☆'.repeat(5-Math.max(1,Math.round(q*5)));
const once=k=>s.done[k]===s.month;
const mark=k=>{s.done[k]=s.month};
const rankRua=()=>{let t=RANKS_RUA[0][1];for(const [v,n] of RANKS_RUA)if(s.rep>=v)t=n;return t};
const gainRep=d=>{s.rep=clamp(s.rep+(d>0&&s.roupa?d*multiplicadorRespeito(estiloTotal(s.roupa)):d))};
function toast(t){const el=$('#toast');if(!el)return;el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1900)}
function log(t){s.log.unshift({t,a:s.age,d:dateStr()});if(s.log.length>160)s.log.length=160}
function feed(t){s.feed.unshift({t,d:dateStr()});if(s.feed.length>40)s.feed.length=40}
function load(){try{const t=localStorage.getItem(KEY);if(t){s=JSON.parse(t);migrate()}}catch(e){s=null}}
function migrate(){if(!s)return;if(s.v10!==1){s.v10=1;const RT={maconha:1.875,skunk:1.73,lolo:2.73,bala:1.71,doce:1.9,haxixe:2.24,pedra:7.86,po:7.75},sc=(o,av)=>{if(!o)return;for(const id in o){const r=RT[id]||1;o[id]=Math.round(o[id]*r);if(av&&av[id])av[id]=Math.max(1,Math.round(av[id]/r))}};sc(s.inv,s.avg);sc(s.stash);sc(s.dep,s.depc);(s.bocas||[]).forEach(b=>sc(b.stock,b.avgc));(s.offers||[]).forEach(o=>{const r=RT[o.pid]||1;o.q=Math.round(o.q*r);o.pay=Math.max(1,Math.round(o.pay/r))});if(s.member){s.rank=Math.min(4,(s.rank||0)+1);s.fxp=Math.max(s.fxp||0,[0,25,70,150,280][s.rank]);s.func=s.func||'venda'}}if(s.v7!==1){s.v7=1;s.arsenal=s.arsenal||[];if(s.weapon){const k=s.arsenal.indexOf(s.weapon);if(k>=0)s.arsenal.splice(k,1)}s.vestInv=[];s.bag=s.mochilao?1:0;s.dep={};s.depc={};s.ship=[];s.raidCD={};(s.crew||[]).forEach(c=>{c.w=c.w||0;c.v=c.v||0;c.kits=c.kits||0;c.hp=c.hp??100;c.kills=c.kills||0;c.fights=c.fights||0})}s.arsenal=s.arsenal||[];if(s.aff===undefined)s.aff=null;s.bancas=s.bancas||[];(s.bocas||[]).forEach(b=>{b.lvl=b.lvl||0;b.up=b.up||{}});s.bups=s.bups||{};(s.bocas||[]).forEach(b=>{b.hist=b.hist||[];b.avgc=b.avgc||{};b.soldBy=b.soldBy||{}});s.orders=(s.orders||[]).filter(o=>o.ver===6);s.offers=(s.offers||[]).filter(o=>o.ver===6);if(s.agi&&s.agi.since===undefined)s.agi.since=0}
const A=(t,d,btn)=>`<div class="act"><div><b>${t}</b>${d?`<small>${d}</small>`:''}</div>${btn||''}</div>`;
const B=(t,on,dis,c='')=>`<button class="${c}" ${dis?'disabled':''} onclick="${on}">${t}</button>`;

/* ================= ROSTOS ================= */
const SKIN=dados_arte.SKIN;
const HAIRC=dados_arte.HAIRC;
const SHIRT=dados_arte.SHIRT;
const BGC=dados_arte.BGC;
function srand(seed){let h=2166136261>>>0;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function shade(hex,p){const n=parseInt(hex.slice(1),16);const c=v=>Math.max(0,Math.min(255,v));const r=c((n>>16)+p),g=c(((n>>8)&255)+p),b=c((n&255)+p);return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}
function mkFace(seed,o={}){
 const r=srand(seed),R=n=>Math.floor(r()*n),pk=a=>a[R(a.length)];
 const g=o.g||(r()<.5?'m':'f');
 return{g,sk:o.sk??R(6),hc:o.hc??(o.old?5+R(2):R(5)),hs:o.hs??(g==='m'?pk([0,1,2,6,7,8,1,0,9]):pk([3,3,4,5,2,8,3])),ey:o.ey??R(2),mo:o.mo??R(4),
  bd:o.bd??(g==='m'&&!o.young&&r()<.4?1+R(3):0),brow:o.brow??0,old:!!o.old,acc:o.acc||(r()<.22?[pk(['glasses','earring','cap','chain'])]:[]),sh:o.sh??R(SHIRT.length),bg:o.bg??R(BGC.length),...(o.art?{art:o.art}:{})};
}
let _fid=0;
const myFace=()=>s.prison?{...s.face,acc:[...(s.face.acc||[]).filter(a=>a!=='cap'),'stripes'],num:s.prison.num}:s.face;

/* ================= PESSOAS ================= */
const CDEFS=dados_pessoas.CDEFS;
const CORDER=dados_pessoas.CORDER;
function mkContacts(){const o={};for(const k in CDEFS){const d=CDEFS[k];o[k]={n:d.n,r:d.r,rel:d.rel,known:!!d.known,face:mkFace(k+'#'+Math.random(),d.f)}}return o}
function unlock(id,why){const n=s.npcs[id];if(!n||n.known)return;n.known=true;log(`🔓 Novo contato: ${n.n} (${n.r})${why?' · '+why:''}.`);toast(`🔓 Novo contato: ${n.n}`)}
function checkUnlocks(){
 if(s.rep>=25)unlock('paraguaio','ouviu falar de você');
 if(s.pol.inv>=30)unlock('delegado','abriu inquérito sobre você');
 if(s.heat>=40||s.pol.inv>=40)unlock('marcos','tá de olho em você');
 if(s.clients>=3)unlock('playboy','tá perdendo cliente pra você');
 if(s.month>=5)unlock('nando');
 if(s.heat>=25)unlock('sgt');
 if(s.cars.length||s.rep>=15)unlock('cabeca');
 if(s.health<55)unlock('dalva','cuidou de você');
 if(s.arrests||s.pol.inv>=25)unlock('adv');
}
/* ---------- família ---------- */
const TRAITS=dados_pessoas.TRAITS;
function mkRel(id,o){return{id,...o,known:true,face:mkFace(id+o.n+Math.random(),{g:o.g,old:o.age>=58,young:o.age<18})}}
function genFamily(){
 const fam=[],r=Math.random,sn=pick(['Silva','Santos','Oliveira','Souza','Lima','Ferreira','Alves','Cavalcanti','Nascimento','Araújo']);
 if(r()<.9)fam.push(mkRel('mae',{n:'Dona '+pick(OLDF),role:'Mãe',g:'f',age:ri(37,52),trait:pick(['trabalhadora','carinhosa','braba','religiosa']),rel:ri(55,90)}));
 if(r()<.5)fam.push(mkRel('pai',{n:'Seu '+pick(OLDM),role:'Pai',g:'m',age:ri(40,58),trait:pick(['trabalhador','braba','doente','carinhosa']),rel:ri(25,75)}));
 if(r()<.45)fam.push(mkRel('avo',{n:'Vó '+pick(OLDF),role:'Avó',g:'f',age:ri(64,82),trait:pick(['religiosa','carinhosa','braba','doente']),rel:ri(65,95)}));
 const ns=ri(0,3);for(let k=0;k<ns;k++){const g=r()<.5?'m':'f',age=ri(9,28);fam.push(mkRel('irm'+k,{n:pick(g==='m'?MN:FN),role:g==='m'?'Irmão':'Irmã',g,age,trait:pick(age<18?['estudiosa','sonhador','encrenqueiro']:['estudiosa','trabalhador','encrenqueiro','sonhador','vaidosa']),rel:ri(40,85)}))}
 if(!fam.length)fam.push(mkRel('tia',{n:'Tia '+pick(OLDF),role:'Tia (te criou)',g:'f',age:ri(45,60),trait:'carinhosa',rel:80}));
 return{fam,sn,paiSumido:!fam.some(f=>f.id==='pai')};
}
const famBy=id=>s.fam.find(f=>f.id===id);
function famAct(id,a){
 const f=famBy(id);if(!f||f.dead)return;const k=`f_${id}_${a}`,R=d=>{f.rel=clamp(f.rel+d)};
 if(['talk','conselho','grana','passeio','estudo'].includes(a)&&once(k))return toast('Já fez isso esse mês');
 switch(a){
  case'talk':R(5);s.happy=clamp(s.happy+2);log(`💬 Conversou com ${f.n}.`);break;
  case'gift':if(s.cash<P(150))return toast(liso());s.cash-=P(150);R(10);log(`🎁 Deu um presente pra ${f.n}.`);break;
  case'ajuda':if(s.cash<P(500))return toast(liso());s.cash-=P(500);R(12);gainRep(.5);log(`💸 Ajudou ${f.n} com ${fmt(P(500))}.`);break;
  case'conselho':R(3);s.happy=clamp(s.happy+7);s.heat=clamp(s.heat-2);log(`🙏 ${f.n} te deu um conselho e uma bênção.`);break;
  case'grana':if(f.rel<50)return toast(`${f.n} não confia em você`);{const v=P(ri(2,8)*100);s.cash+=v;R(-8);log(`💸 ${f.n} te deu ${fmt(v)}.`)}break;
  case'passeio':if(s.cash<P(250))return toast(liso());s.cash-=P(250);R(10);s.happy=clamp(s.happy+8);log(`🛍️ Levou ${f.n} pra passear no shopping.`);break;
  case'estudo':if(s.cash<P(300))return toast(liso());s.cash-=P(300);R(12);f.study=(f.study||0)+1;log(`📚 Pagou reforço escolar pra ${f.n}.`);break;
  case'briga':R(-20);s.happy=clamp(s.happy-5);log(`😡 Discutiu feio com ${f.n}.`);break;
 }
 mark(k);save();render();
}
function famCard(f){
 if(f.dead)return`<div class="npc"><div class="nrow">${face(f.face,44,'dead')}<div class="nb"><b>${esc(f.n)}</b><small>${f.role} · 🕊️ faleceu</small></div></div></div>`;
 const b=(a,t,dis,c='alt')=>B(t,`famAct('${f.id}','${a}')`,dis,c),r=Math.round(f.rel),col=r>=70?'var(--gr)':r>=35?'var(--ac)':'var(--rd)';
 let acts=b('talk','💬 Conversar',once(`f_${f.id}_talk`))+b('gift',`🎁 ${fmt(P(150))}`,s.cash<P(150));
 if(['mae','pai','avo','tia'].includes(f.id))acts+=b('conselho','🙏 Bênção',once(`f_${f.id}_conselho`))+b('grana','💸 Pedir grana',once(`f_${f.id}_grana`)||f.rel<50)+b('passeio',`🛍️ Passear`,once(`f_${f.id}_passeio`));
 if(f.age<18)acts+=b('estudo',`📚 Reforço ${fmt(P(300))}`,once(`f_${f.id}_estudo`));
 acts+=b('ajuda',`💸 Ajudar ${fmt(P(500))}`,s.cash<P(500))+b('briga','😡 Discutir');
 return`<div class="npc"><div class="nrow">${face(f.face,50)}<div class="nb"><div class="hd"><div><b>${esc(f.n)}</b> <small style="display:inline">· ${f.role}, ${f.age} anos</small></div><small style="color:${col};white-space:nowrap">${relLabel(r)}</small></div><div class="rel" style="width:100%"><div style="width:${r}%;background:${col}"></div></div><div class="ds">${TRAITS[f.trait]||''}${f.job?` · ${f.job}`:''}</div></div></div><div class="btns">${acts}</div></div>`;
}
const relLabel=r=>r>=80?'💚 Fechamento':r>=60?'😊 Amigo':r>=35?'😐 De boa':r>=10?'😒 Frio':'💢 Inimigo';
/* ---------- paqueras / relacionamento ---------- */
function meet(where){
 if(s.crushes.length>=3)return;
 const g=s.pref==='m'?'m':s.pref==='f'?'f':(Math.random()<.5?'m':'f'),n=pick(g==='m'?MN:FN);
 const c={id:'cr'+s.uid++,n,g,rel:ri(15,35),where,age:s.age+ri(-3,4),face:mkFace('cr'+n+Math.random(),{g})};
 showEvent({title:'💘 Rolou um clima',face:c.face,text:`Você conheceu <b>${n}</b> ${where}. Pegar o contato?`,choices:[{t:'📱 Pegar o zap',fn:()=>{s.crushes.push(c);log(`💘 Pegou o contato de ${n} (${where}).`)}},{t:'Deixar pra lá'}]});
}
function crushAct(id,a){
 const c=s.crushes.find(x=>x.id===id);if(!c)return;const k=`c_${id}_${a}`;
 if(a!=='forget'&&a!=='date'&&once(k))return toast('Já fez isso esse mês');
 switch(a){
  case'msg':c.rel=clamp(c.rel+ri(3,9));log(`📱 Trocou mensagem com ${c.n}.`);break;
  case'sair':if(s.cash<P(150))return toast(liso());if(once(k))return;s.cash-=P(150);c.rel=clamp(c.rel+ri(8,16));s.happy=clamp(s.happy+6);log(`🍹 Saiu com ${c.n}.`);break;
  case'date':if(s.partner)return toast('Você já tá namorando');if(c.rel<50)return toast('Precisa de mais intimidade (50+)');if(Math.random()<c.rel/110){s.partner={...c,rel:60,married:false,liveIn:false,m:0};s.crushes=s.crushes.filter(x=>x!==c);s.happy=clamp(s.happy+12);log(`💑 Agora você namora ${c.n}!`);showEvent({title:'💑 Tão namorando!',face:c.face,text:`${c.n} aceitou namorar com você.`,choices:[{t:'🥰'}]})}else{c.rel=clamp(c.rel-15);log(`💔 ${c.n} disse que ainda não tá pronto(a).`)}break;
  case'forget':s.crushes=s.crushes.filter(x=>x!==c);break;
 }
 if(a!=='date'&&a!=='forget')mark(k);save();render();
}
function parAct(a){
 const p=s.partner;if(!p)return;const k='p_'+a;
 if(['talk','jantar'].includes(a)&&once(k))return toast('Já fez isso esse mês');
 switch(a){
  case'talk':p.rel=clamp(p.rel+4);s.happy=clamp(s.happy+2);log(`💬 Conversou com ${p.n}.`);break;
  case'jantar':if(s.cash<P(200))return toast(liso());s.cash-=P(200);p.rel=clamp(p.rel+9);s.happy=clamp(s.happy+8);log(`🍽️ Levou ${p.n} pra jantar.`);break;
  case'presente':if(s.cash<P(600))return toast(liso());s.cash-=P(600);p.rel=clamp(p.rel+14);log(`💐 Deu presente pra ${p.n}.`);break;
  case'morar':if(s.house===0)return toast('Precisa de uma casa sua (aba Grana > Bens)');p.liveIn=true;p.rel=clamp(p.rel+10);log(`🏠 ${p.n} veio morar com você.`);break;
  case'casar':if(p.rel<80)return toast('Relação 80+');if(s.cash<P(6000))return toast(`Precisa de ${fmt(P(6000))}`);showEvent({title:'💍 Pedir em casamento?',face:p.face,text:`Aliança e festa: ${fmt(P(6000))}.`,choices:[{t:'💍 Pedir!',fn:()=>{s.cash-=P(6000);if(Math.random()<.85){p.married=true;p.liveIn=s.house>0;s.happy=clamp(s.happy+25);log(`💍 Casou com ${p.n}!`);feed(`💒 Teve casamento no bairro: ${s.name} e ${p.n}.`)}else{p.rel=clamp(p.rel-20);log(`💔 ${p.n} disse que ainda não.`)}}},{t:'Ainda não'}]});return;
  case'filho':if(p.rel<70)return toast('Relação 70+');if(once(k))return;mark(k);if(Math.random()<.35){s.kids.push(mkKid());s.happy=clamp(s.happy+15);log(`👶 Nasceu ${s.kids[s.kids.length-1].n}, seu filho com ${p.n}!`)}else log('👶 Ainda não foi dessa vez.');break;
  case'terminar':showEvent({title:'💔 Terminar?',face:p.face,text:'Certeza?',choices:[{t:'Terminar',fn:()=>{log(`💔 Terminou com ${p.n}.`);s.partner=null;s.happy=clamp(s.happy-10)}},{t:'Não'}]});return;
 }
 mark(k);save();render();
}
function mkKid(){const g=Math.random()<.5?'m':'f',n=pick(g==='m'?MN:FN);return{n,g,age:0,face:mkFace('k'+n+Math.random(),{g,young:true,bd:0,acc:[]})}}
/* ---------- contatos ---------- */
const paraF=()=>Math.max(.32,.5-s.npcs.paraguaio.rel*.0016);
const discount=()=>{const r=s.npcs.galego.rel;return!s.npcs.galego.known?0:r>=90?.2:r>=70?.12:r>=40?.05:0};
const agiRate=()=>.08-s.npcs.barbosa.rel*.0004;
function npcAct(id,a){
 const n=s.npcs[id];if(!n||!n.known)return;
 const k=`${id}_${a}`,R=d=>{n.rel=clamp(n.rel+d,id==='playboy'?-100:0)};
 switch(a){
  case'talk':if(once(k))return toast('Já conversaram esse mês');mark(k);R(4);s.happy=clamp(s.happy+1);log(`💬 Trocou uma ideia com ${n.n}.`);break;
  case'gift':if(s.cash<P(300))return toast(liso());s.cash-=P(300);R(12);log(`🎁 Deu um presente pra ${n.n}.`);break;
  case'role':if(once(k))return;if(s.cash<P(100))return toast(liso());mark(k);s.cash-=P(100);R(7);s.happy=clamp(s.happy+6);log('🍺 Saiu pro rolê com Biel.');if(Math.random()<.25)meet('num rolê com o Biel');break;
  case'fiado':{
   if(s.galDebt>0)return toast('Paga o fiado antes');
   const lim=P(2000+n.rel*100),p=pick(PRODUCTS.slice(0,7)),base=Math.round(mid(p.id)),q=Math.min(Math.floor(lim/base),cap()-invCount());
   if(q<=0)return toast('Mochila cheia');
   addInv(p.id,q,base,.7);s.galDebt=q*base;s.galDue=s.month+3;log(`📦 Pegou ${q}x ${p.n} no fiado (${fmt(q*base)}, 3 meses, 5%/mês).`);break;}
  case'pagagal':if(s.cash<s.galDebt)return toast(liso());s.cash-=s.galDebt;s.galDebt=0;R(5);log('📦 Pagou o fiado do Galego.');break;
  case'lote':{
   const f=paraF();
   showEvent({title:'🧳 Lote do Paraguaio',face:n.face,text:`"Material puro, ${stars(1)}. Pra você sai a <b>${Math.round(f*100)}%</b> do preço médio da rua." Vai direto pro seu 📦 depósito.`,choices:[
    ...['skunk','haxixe','bala','pedra','po'].map(pid=>{const q=(pid==='po'?30:pid==='pedra'?50:80)*VOL,u=Math.round(mid(pid)*f);return{t:`${prod(pid).e} ${q}x ${prod(pid).n} · ${fmt(u*q)} (${fmt(u)}/un)`,disabled:avail()<u*q,fn:()=>{payAny(u*q);addDep(pid,q,u);s.q[pid]=Math.max(qOf(pid),.95);rel('paraguaio',5);s.heat=clamp(s.heat+u*q/12000);gainRep(1);log(`🧳 Comprou ${q}x ${prod(pid).n} puro do Paraguaio. Tá no depósito.`)}}}),{t:'Cancelar'}]});return;}
  case'pneg':if(once(k))return toast('Já negociou esse mês');mark(k);if(Math.random()<.4+n.rel/200){R(8);log(`🤝 Negociou com o Paraguaio. Agora sai a ${Math.round(paraF()*100)}% do preço.`)}else{R(-3);log('😒 O Paraguaio não baixou.')}break;
  case'pgrande':{
   const f=paraF()*.85;
   showEvent({title:'🚚 Encomenda grande',face:n.face,text:`"Faço ${Math.round(f*100)}% do preço, mas chega mês que vem e o risco da estrada é teu (8% da PRF pegar)."`,choices:[
    ...[['po',300],['pedra',450],['skunk',750],['bala',600]].map(([pid,q])=>{const u=Math.round(mid(pid)*f);return{t:`${prod(pid).e} ${q}x ${prod(pid).n} · ${fmt(u*q)}`,disabled:avail()<u*q,fn:()=>{payAny(u*q);s.ship.push({pid,q,u,at:s.month+1});rel('paraguaio',8);log(`🚚 Encomendou ${q}x ${prod(pid).n} do Paraguaio. Chega mês que vem.`)}}}),{t:'Cancelar'}]});return;}
  case'pfiado':{if(s.paraDebt)return toast('Paga o fiado antes');const pid=pick(['skunk','bala','pedra']),q=180,u=Math.round(mid(pid)*paraF());addDep(pid,q,u);s.q[pid]=Math.max(qOf(pid),.95);s.paraDebt=Math.round(u*q*1.1);s.paraDue=s.month+2;log(`🧳 Pegou ${q}x ${prod(pid).n} fiado do Paraguaio (${fmt(s.paraDebt)} em 2 meses).`);break;}
  case'ppaga':if(avail()<s.paraDebt)return toast(liso());payAny(s.paraDebt);s.paraDebt=0;R(6);log('🧳 Pagou o fiado do Paraguaio.');break;
  case'pdist':if(s.paraDist){s.paraDist=null;log('🧳 Parou a distribuição mensal.');break}showEvent({title:'📈 Virar distribuidor',face:n.face,text:`"Todo mês eu te mando 300 unidades a ${Math.round(paraF()*80)}% do preço. Debita da tua conta."`,choices:[...['skunk','bala','pedra','po'].map(pid=>({t:`${prod(pid).e} 300x ${prod(pid).n} por mês (${fmt(Math.round(mid(pid)*paraF()*.8)*300)})`,fn:()=>{s.paraDist=pid;rel('paraguaio',5);log(`📈 Virou distribuidor do Paraguaio: 100x ${prod(pid).n} todo mês.`)}})),{t:'Cancelar'}]});return;
  case'arrego':s.arrego=!s.arrego;log(s.arrego?`👮 Fechou arrego mensal com o Sargento Lima (${fmt(P(1500))}/mês).`:'👮 Cortou o arrego.');break;
  case'info':if(s.cash<P(500))return toast(liso());s.cash-=P(500);s.tip=s.month+3;log('👮 O Sargento vai te avisar das blitz por 3 meses.');break;
  case'dtalk':if(once(k))return;mark(k);R(4);s.pol.inv=clamp(s.pol.inv+2);log('🕵️ Trocou uma ideia com o Delegado Moura. Ele anotou tudo.');break;
  case'colab':showEvent({title:'🕵️ Colaborar com a polícia?',face:n.face,text:'Você passa informação das facções e a investigação contra você esfria muito. Se descobrirem, a rua te cobra.',choices:[{t:'🐀 Colaborar',fn:()=>{s.x9=true;s.pol.inv=clamp(s.pol.inv-40);R(20);log('🐀 Virou informante do Delegado Moura.')}},{t:'Não'}]});return;
  case'suborno':{const v=P(20000);if(s.cash<v)return toast(`Precisa de ${fmt(v)}`);s.cash-=v;if(Math.random()<.35+n.rel/200){s.pol.inv=clamp(s.pol.inv-50);R(10);log('💼 O delegado "perdeu" umas provas.')}else{s.pol.inv=clamp(s.pol.inv+25);R(-20);log('😳 O delegado recusou o dinheiro e dobrou a investigação!')}break;}
  case'consulta':if(once(k))return;if(s.cash<P(1000))return toast(liso());mark(k);s.cash-=P(1000);s.heat=clamp(s.heat-10);s.pol.inv=clamp(s.pol.inv-10);R(5);log('⚖️ O Dr. Henrique limpou umas pendências.');break;
  case'fixo':if(s.lawyer||s.cash<P(15000))return;s.cash-=P(15000);s.lawyer=true;R(15);log('⚖️ Contratou o Dr. Henrique como advogado fixo.');break;
  case'trat':if(once(k))return;if(s.cash<P(300))return toast(liso());mark(k);s.cash-=P(300);s.health=clamp(s.health+25);R(3);log('💉 A Dalva cuidou dos seus machucados.');break;
  case'kit':{const kc=P(600)*((typeof perk==='function'&&(perk('medico')||perk('enfermeiro')||perk('tecenf')))?.5:1);if(s.cash<kc)return toast(liso());s.cash-=kc;}s.items.kit++;R(1);log('🩹 Comprou um kit médico da Dalva.');break;
  case'tunar':{const c=carObj();if(!c)return toast('Sem carro');if(c.tun)return;if(s.cash<P(8000))return toast(liso());s.cash-=P(8000);c.tun=true;R(5);log(`🔧 O Cabeça tunou seu ${car().n}.`);break;}
  case'fundo':{const c=carObj();if(!c)return toast('Sem carro');if(c.ff)return;if(s.cash<P(5000))return toast(liso());s.cash-=P(5000);c.ff=true;R(5);log(`🔧 Fundo falso no ${car().n}.`);break;}
  case'lavar':{const lim=Math.min(s.cash,P(20000)-s.lavado);if(lim<100)return toast(`Limite do mês: ${fmt(P(20000))}`);qtyModal('🍺 Lavar dinheiro no bar (fica 85%)',lim,0,v=>{s.cash-=v;s.lavado+=v;s.bk.conta+=Math.round(v*.85);R(2);log(`🍺 Lavou ${fmt(v)} no bar. Caiu ${fmt(v*.85)} limpo na conta.`);save();render()},'Lavar');return;}
  case'beber':if(once(k))return;if(s.cash<P(50))return;mark(k);s.cash-=P(50);R(4);s.happy=clamp(s.happy+5);log('🍺 Tomou uma no bar do Tio Nando.');if(Math.random()<.2)meet('no bar do Tio Nando');break;
  case'culto':if(once(k))return;mark(k);R(5);s.happy=clamp(s.happy+5);s.heat=clamp(s.heat-3);log('📖 Foi no culto do Pastor Cícero.');if(Math.random()<.12)meet('na igreja');break;
  case'doar':if(s.cash<P(1000))return;s.cash-=P(1000);R(10);gainRep(2);s.heat=clamp(s.heat-5);log('📖 Doou pra igreja. A comunidade gostou.');break;
  case'vender':if(once(k))return;if(n.rel<30)return toast('Relação 30+');mark(k);{const g=pick(liveGangs()),v=P(ri(2000,4000));s.cash+=v;R(5);if(g&&Math.random()<.25){s.gangRel[g]=clamp(s.gangRel[g]-25,-100);log(`🎙️ Vendeu informação da ${GANGS[g].n} pro Marcos. Eles desconfiaram.`)}else log(`🎙️ Vendeu uma informação pro Marcos por ${fmt(v)}.`);if(g)feed(`🎙️ Reportagem expõe esquema da ${GANGS[g].n}.`)}break;
  case'abafar':if(s.cash<P(4000))return;s.cash-=P(4000);s.press=s.month+6;R(8);log('🎙️ Pagou o Marcos pra segurar matérias por 6 meses.');break;
  case'acordo':if(s.cash<P(5000))return toast(liso());s.cash-=P(5000);R(35);log('🤝 Acordo com o Playboy: cada um no seu canto.');break;
  case'provocar':R(-15);gainRep(2);log('😤 Provocou o Playboy nas redes.');break;
  case'pbatk':startCombat({title:'😈 Indo pra cima do Playboy',lethal:1,enemies:[thug(2),thug(3),thug(3),{f:n.face,n:'Thiago Playboy',hp:60,atk:[10,18],acc:.6,boss:1}],intro:'Você chegou na cobertura do Playboy em Boa Viagem.',
   onWin:()=>{s.playboyDown=true;s.clients+=5;gainRep(15);s.heat=clamp(s.heat+20);log('😈 Derrubou o Thiago Playboy! A clientela dele agora é sua.');feed('😈 Traficante conhecido como "Playboy" some de Boa Viagem.')},
   onLose:()=>{R(-20);log('😈 O Playboy te botou pra correr.')}});drawEvent();return;
  case'agpay':qtyModal(`💀 Pagar ${n.n} (bolso + conta)`,Math.floor(Math.min(avail(),s.agi.debt)),0,v=>{payAny(v);s.agi.debt-=v;R(Math.min(10,v/1000));log(`💵 Pagou ${fmt(v)} pro agiota.`);if(s.agi.debt<=0){s.agi.debt=0;log('✅ Dívida com agiota quitada!')}save();render()},'Pagar');return;
  case'agget':{const lim=Math.floor(P(3000)+s.rep*600+n.rel*100-s.agi.debt);if(lim<100)return toast('Não te empresta mais');qtyModal(`💀 Pegar com ${n.n} (${pct(agiRate())}/mês)`,lim,0,v=>{if(!s.agi.debt)s.agi.since=s.month;s.cash+=v;s.agi.debt+=v;log(`💀 Pegou ${fmt(v)} com o agiota.`);save();render()},'Pegar');return}
  case'agneg':if(once(k))return;mark(k);if(Math.random()<.3+n.rel/200){R(10);log(`🤝 Negociou: juros agora ${pct(agiRate())}.`)}else{R(-5);log(`😒 ${n.n} não quis negociar.`)}break;
  case'agame':{const r=fight(55);if(r.win){s.agi.debt=Math.round(s.agi.debt*.6);R(-40);gainRep(5);log(`😠 Ameaçou ${n.n} e ele cortou 40% da dívida.`)}else{s.agi.debt=Math.round(s.agi.debt*1.2);R(-20);log(`🩸 Ameaçou ${n.n} e se deu mal (-${r.dm}).`)}break;}
  case'agatk':startCombat({title:`💥 Indo pra cima de ${n.n}`,lethal:1,enemies:[thug(3),thug(3),thug(3),{f:n.face,n:n.n,hp:45,atk:[8,15],acc:.55,boss:1}],intro:'Os seguranças do agiota sacaram as armas.',
   onWin:()=>{s.agi.debt=0;s.agi.alive=false;s.agi.gone=0;gainRep(20);s.heat=clamp(s.heat+30);log(`💥 Derrubou ${n.n}. Ele fugiu de Recife e a dívida sumiu.`);feed(`💀 Agiota ${n.n} foge de Recife após ataque.`)},
   onLose:()=>{s.agi.debt=Math.round(s.agi.debt*1.5);n.rel=0;log(`🩸 Atacou ${n.n} e perdeu. Dívida +50%.`)}});drawEvent();return;
  case'corre':if(n.rel<70||s.bielCrew)return;s.bielCrew=true;s.crew.push({id:'m'+s.uid++,n:'Biel',face:n.face,role:'soldado',loc:'escolta',loy:95,skill:3,m:0,biel:1,w:0,v:0,kits:0,hp:100,kills:0,fights:0});log('🧢 Biel entrou pra sua equipe como soldado.');break;
 }
 if(s.alive&&s.health<=0)hospital();
 save();render();
}
const rel=(id,d)=>{if(s.npcs[id])s.npcs[id].rel=clamp(s.npcs[id].rel+d,id==='playboy'?-100:0)};
function npcCard(id){
 const n=s.npcs[id];if(!n||!n.known)return'';
 const b=(a,t,dis,c='alt')=>B(t,`npcAct('${id}','${a}')`,dis,c);
 const T=b('talk','💬 Conversar',once(id+'_talk')),G=b('gift',`🎁 ${fmt(P(300))}`,s.cash<P(300));
 let acts='',info='';
 switch(id){
  case'biel':acts=T+b('role','🍺 Rolê',once('biel_role'))+b('corre',s.bielCrew?'✅ Na equipe':'🤝 Chamar pra equipe (70+)',s.bielCrew||n.rel<70)+G;info=n.rel>=70?'🔫 Pode entrar na sua escolta.':'';break;
  case'galego':info=`Desconto: ${Math.round(discount()*100)}%${s.galDebt?` · Fiado: ${fmt(s.galDebt)} (vence ${MESES[s.galDue%12]})`:''}`;acts=T+b('fiado','📦 Fiado',s.galDebt>0)+(s.galDebt?b('pagagal','💵 Pagar fiado',s.cash<s.galDebt,''):'')+G;break;
  case'paraguaio':info=`Preço pra você: ${Math.round(paraF()*100)}% da rua · qualidade máxima${s.paraDebt?` · fiado ${fmt(s.paraDebt)} (vence ${MESES[s.paraDue%12]})`:''}${s.paraDist?` · 📈 distribuidor de ${prod(s.paraDist).n}`:''}${s.ship.length?` · 🚚 ${s.ship.length} carga(s) a caminho`:''}`;acts=b('lote','🧳 Comprar lote',0,'')+b('pneg','🤝 Negociar preço',once('paraguaio_pneg'))+b('pgrande','🚚 Encomenda grande',n.rel<35)+(s.paraDebt?b('ppaga',`💵 Pagar fiado`,avail()<s.paraDebt,''):b('pfiado','🧳 Fiado (60+)',n.rel<60))+b('pdist',s.paraDist?'❌ Parar distribuição':'📈 Virar distribuidor (75+)',!s.paraDist&&n.rel<75)+T+G;break;
  case'sgt':info=`${s.arrego?`Arrego ativo: ${fmt(P(1500))}/mês, esfria o óleo`:'Sem acordo'}${s.tip>=s.month?' · Avisando das blitz':''}`;acts=T+b('arrego',s.arrego?'❌ Cortar arrego':'🤝 Arrego mensal')+b('info','📡 Aviso de blitz',n.rel<40)+G;break;
  case'delegado':info=`🔎 Investigação contra você: ${Math.round(s.pol.inv)}%`;acts=b('dtalk','💬 Conversar (+inv)',once('delegado_dtalk'))+b('colab','🐀 Colaborar',s.x9)+b('suborno',`💼 Propor acordo ${fmt(P(20000))}`,s.cash<P(20000),'red');break;
  case'adv':info=s.lawyer?'Seu advogado fixo: pena pela metade.':'';acts=T+b('consulta','⚖️ Consulta (-óleo -inv)',once('adv_consulta'))+b('fixo',s.lawyer?'✅ Fixo':`📝 Contratar fixo ${fmt(P(15000))}`,s.lawyer||s.cash<P(15000),'')+G;break;
  case'dalva':acts=T+b('trat',`💉 Tratamento ${fmt(P(300))}`,once('dalva_trat'))+b('kit',`🩹 Kit ${fmt(P(600))} (tem ${s.items.kit})`,s.cash<P(600))+G;break;
  case'cabeca':info=carObj()?`${car().n}: ${carObj().tun?'tunado ✅':'sem tuning'} · ${carObj().ff?'fundo falso ✅':'sem fundo falso'}`:'Você não tem carro.';acts=T+b('tunar','🏎️ Tunar',!carObj()||carObj().tun)+b('fundo','📦 Fundo falso',!carObj()||carObj().ff)+G;break;
  case'nando':info=s.barSocio?`Você é sócio do bar: +${fmt(P(1500))}/mês limpo.`:'';acts=T+b('beber','🍺 Tomar uma',once('nando_beber'))+b('lavar','🧼 Lavar dinheiro',s.cash<100)+G;break;
  case'pastor':acts=b('culto','⛪ Ir no culto',once('pastor_culto'))+b('doar',`🙏 Doar ${fmt(P(1000))}`,s.cash<P(1000))+T;break;
  case'marcos':info=s.press>=s.month?`Matérias seguradas até ${MESES[s.press%12]}.`:'';acts=T+b('vender','💼 Vender informação (30+)',once('marcos_vender')||n.rel<30)+b('abafar',`🤐 Abafar ${fmt(P(4000))}`,s.cash<P(4000))+G;break;
  case'playboy':if(s.playboyDown)return`<div class="npc"><div class="nrow">${face(n.face,48,'dead')}<div class="nb"><b>Thiago Playboy</b><small>Fora do jogo. A clientela dele agora é sua.</small></div></div></div>`;info=n.rel>=30?'🕊️ Acordo de paz ativo.':'Hostil: rouba seus clientes e pode atacar sua boca.';acts=b('acordo',`🤝 Acordo ${fmt(P(5000))}`,s.cash<P(5000))+b('provocar','😤 Provocar')+b('pbatk','💥 Ir pra cima',0,'red');break;
  case'barbosa':if(!s.agi.alive){info='O agiota sumiu de Recife. Logo aparece outro.';break}info=s.agi.debt?`Dívida: ${fmt(s.agi.debt)} · Juros ${pct(agiRate())}/mês`:`Sem dívida. Empresta na hora a ${pct(agiRate())} ao mês. Se atrasar, manda capanga.`;acts=b('agpay','💵 Pagar',!s.agi.debt||avail()<1,'')+b('agget','💀 Pegar grana')+b('agneg','🤝 Negociar juros',once('barbosa_agneg'))+T+b('agame',`😠 Ameaçar (~${chance(55)}%)`,!s.agi.debt)+b('agatk','💥 Ir pra cima',0,'red');break;
 }
 const r=Math.round(n.rel),col=r>=70?'var(--gr)':r>=35?'var(--ac)':'var(--rd)';
 return`<div class="npc"><div class="nrow">${face(n.face,50)}<div class="nb"><div class="hd"><div><b>${esc(n.n)}</b> <small style="display:inline">· ${n.r}</small></div><small style="color:${col};white-space:nowrap">${relLabel(r)}</small></div><div class="rel" style="width:100%"><div style="width:${Math.max(0,r)}%;background:${col}"></div></div><div class="ds">${CDEFS[id]?CDEFS[id].ds:''}</div><div class="speech sm">${typeof npcLine==='function'?npcLine(id):''}</div>${info?`<div class="ds" style="color:var(--ac)">${info}</div>`:''}</div></div><div class="btns">${acts}</div></div>`;
}

/* ================= CIDADE ================= */
const warAt=i=>s.city.wars.find(w=>w.i===i);
const opAt=i=>s.city.ops.find(o=>o.i===i);
const fxOf=t=>s.city.fx.filter(f=>f.t===t);
const effPol=i=>Math.min(5,PLACES[i].pol+(opAt(i)?2:0)+(fxOf('linha').length?1:0));
const effDg=i=>Math.min(5,PLACES[i].dg+(warAt(i)?2:0));
function cityMult(pid,i){
 const p=prod(pid),Pl=PLACES[i];let m=1;
 s.city.fx.forEach(f=>{if(f.pid===pid){if(f.t==='falta')m*=1.8;if(f.t==='enxurrada')m*=.5}if(f.t==='show'&&p.party&&Pl.party)m*=1.4});
 if(warAt(i))m*=1.25;if(opAt(i))m*=1.35;
 if(p.party&&s.month%12===1)m*=1.5;
 return m;
}
function basePrice(pid,i){const p=prod(pid),Pl=PLACES[i];let v=mid(pid)*Pl.pm;if(p.party&&Pl.party)v*=1.3;return v*cityMult(pid,i)}
function monthlyCity(){
 const C=s.city,m=s.month;
 C.wars=C.wars.filter(w=>{
  if(w.until>m)return true;
  if(s.terr[w.i]!==w.b||s.deadG[w.a])return false;
  if(w.b==='EU'){retaliation(w.i,w.a,w);return false}
  const pa=GANGS[w.a].pow,pb=GANGS[w.b].pow;
  if(Math.random()<pa/(pa+pb)){s.terr[w.i]=w.a;feed(`🏴 A ${GANGS[w.a].n} venceu a guerra e tomou ${PLACES[w.i].n} da ${GANGS[w.b].n}.`);bocaHostile(w.i)}
  else feed(`🛡️ A ${GANGS[w.b].n} segurou ${PLACES[w.i].n} contra a ${GANGS[w.a].n}.`);
  return false;
 });
 C.ops=C.ops.filter(o=>o.until>m);
 C.fx=C.fx.filter(f=>{if(f.until>m)return true;feed(`📻 Acabou: ${f.txt}`);return false});
 const lg=liveGangs();
 if(lg.length&&Math.random()<.18&&C.wars.length<3){
  const a=pick(lg),targets=s.terr.map((g,i)=>g&&g!==a&&!warAt(i)&&(g==='EU'||!s.deadG[g])&&!(g==='EU'&&(s.ally[a]||(s.truce[a]??-1)>=s.month))?i:-1).filter(i=>i>=0);
  if(targets.length){const i=pick(targets),b=s.terr[i];C.wars.push({i,a,b,until:m+ri(2,4)});
   feed(`⚔️ GUERRA em ${PLACES[i].n}: ${GANGS[a].n} atacando ${gName(b)}.`);
   if(b==='EU'){log(`⚔️ A ${GANGS[a].n} declarou guerra no seu território ${PLACES[i].n}!`);warnInvasion(C.wars[C.wars.length-1])}}
 }
 if(Math.random()<.22&&C.ops.length<3){
  const i=Math.random()<.4&&C.wars.length?pick(C.wars).i:ri(0,PLACES.length-1);
  if(!opAt(i)){C.ops.push({i,until:m+ri(1,3)});feed(`🚔 Operação policial em ${PLACES[i].n}. Blitz pra todo lado.`)}
 }
 if(Math.random()<.14&&C.fx.length<3){
  const t=pick(['falta','enxurrada','show','linha']);let f=null;
  if(t==='falta'){const p=pick(PRODUCTS);f={t,pid:p.id,txt:`falta de ${p.n} na cidade`};feed(`📈 Tá faltando ${p.n} em Recife inteira. Quem tem, vende caro.`)}
  if(t==='enxurrada'){const p=pick(PRODUCTS);f={t,pid:p.id,txt:`enxurrada de ${p.n}`};feed(`📉 Chegou muito ${p.n} na cidade. Preço despencou.`)}
  if(t==='show'){f={t,txt:'temporada de shows'};feed('🎤 Temporada de shows no Marco Zero e em Boa Viagem. Festa = loló, bala e doce valendo mais.')}
  if(t==='linha'&&!fxOf('linha').length){f={t,txt:'linha dura do governo'};feed('🗳️ O governo anunciou linha dura contra o tráfico. Mais polícia em todo canto.')}
  if(f){f.until=m+ri(2,5);C.fx.push(f)}
 }
 if(Math.random()<.25)feed(pick(['⚽ O Sport ganhou e a Ilha do Retiro tá em festa.','🚌 Greve de ônibus parou o Recife.','🌧️ Alagamento na Agamenon de novo.','🏗️ Prefeitura promete obra que nunca termina.','🐊 Apareceu jacaré no Capibaribe.','🎶 Paredão proibido gera revolta na comunidade.','⚽ Santa Cruz empatou no Arruda.','🦈 Alerta de tubarão em Boa Viagem.','⛽ Gasolina subiu de novo.','🛒 Preço da carne disparou no mercado.']));
}
/* ================= MERCADO ================= */
function genPrices(){
 const Pl=pl();s.prices={};s.mq={};s.news=null;
 PRODUCTS.forEach(p=>{
  if(Math.random()<.14)return;
  let v=rnd(p.min,p.max)*s.infl*Pl.pm*cityMult(p.id,s.place);if(p.party&&Pl.party)v*=1.3;
  s.prices[p.id]=Math.max(3,Math.round(v));s.mq[p.id]=+rnd(.5,.92).toFixed(2);
 });
 if(Math.random()<.2){
  const ids=Object.keys(s.prices);if(!ids.length)return;
  const id=pick(ids),p=prod(id);
  if(Math.random()<.5){s.prices[id]=Math.round(s.prices[id]*rnd(2,3));s.news=`🔥 Tá faltando ${p.n} em ${Pl.n}. O preço explodiu!`}
  else{s.prices[id]=Math.max(3,Math.round(s.prices[id]*rnd(.3,.45)));s.news=`📉 Chegou carregamento de ${p.n} em ${Pl.n}. Tá baratíssimo!`}
 }
}
const buyPrice=id=>Math.max(1,Math.round(s.prices[id]*(1-discount())));
const qOf=id=>s.q[id]??.75;
const qMult=q=>.6+.5*q;
const depth=i=>Math.round((25+PLACES[i].pm*25+(PLACES[i].party?20:0)+s.clients*.6)*VOL);
function sellQuote(id,q,i=s.place){const k=i+'_'+id,s0=s.sat[k]||0,s1=Math.min(1,s0+q/depth(i));return Math.round(q*s.prices[id]*(1-.5*(s0+s1)/2)*qMult(qOf(id)))}
function addQ(id,q,quality){if(q<=0)return;const have=(s.inv[id]||0)+(s.stash[id]||0);s.q[id]=+(((s.q[id]??quality)*have+quality*q)/(have+q)).toFixed(3)}
function addInv(id,q,price,quality=.75){addQ(id,q,quality);const c=s.inv[id]||0;s.avg[id]=Math.round(((s.avg[id]||0)*c+price*q)/(c+q));s.inv[id]=c+q}
function remInv(id,q){if(!s.inv[id])return;s.inv[id]-=q;if(s.inv[id]<=0){delete s.inv[id];delete s.avg[id]}}
function trade(mode,id,q){
 const p=prod(id);if(!s.prices[id]||q<=0)return;
 if(mode==='buy'){
  const bp=buyPrice(id),tot=bp*q;if(tot>s.cash)return;
  s.cash-=tot;addInv(id,q,bp,s.mq[id]);s.heat=clamp(s.heat+tot/9000);unlock('galego','ele que abastece a rua');rel('galego',Math.min(4,tot/4000));
  log(`🛒 Comprou ${q}x ${p.n} ${stars(s.mq[id])} por ${fmt(tot)}.`);
 }else{
  const tot=sellQuote(id,q),prof=tot-(s.avg[id]||0)*q,k=s.place+'_'+id;
  s.sat[k]=Math.min(1,(s.sat[k]||0)+q/depth(s.place));
  s.cash+=tot;remInv(id,q);
  s.heat=clamp(s.heat+tot/2600*(1+effPol(s.place)*.15)*(.6+VI(id)*1.4));s.pol.inv=clamp(s.pol.inv+q*VI(id)/60);
  if(prof>0)gainRep(.6+Math.min(5,prof/1200));
  if(qOf(id)<.5&&Math.random()<.4){gainRep(-1.5);log('🤢 Os clientes reclamaram da qualidade.')}
  else if(Math.random()<Math.min(.5,q/18)*(qOf(id)>=.7?1:.5)*(.6+VI(id))){s.clients++;log(`📱 Ganhou um cliente fixo no zap (${s.clients}).`)}
  log(`💰 Vendeu ${q}x ${p.n} por ${fmt(tot)} (${prof>=0?'lucro':'prejuízo'} de ${fmt(Math.abs(prof))}).`);
 }
 save();render();
}
function batizar(id){
 const q=s.inv[id]||0,add=Math.min(Math.floor(q*.4),cap()-invCount());
 if(q<3)return toast('Precisa de 3+ unidades');if(add<=0)return toast('Sem espaço na mochila');
 showEvent({title:`🧪 Batizar ${prod(id).n}?`,text:`Mistura: +${add} unidades, mas a qualidade cai de ${stars(qOf(id))} pra ${stars(qOf(id)*.7)}. Mercadoria ruim espanta cliente.`,choices:[
  {t:'🧪 Batizar',fn:()=>{const c=s.inv[id];if(!c)return;s.inv[id]+=add;s.avg[id]=Math.round(s.avg[id]*c/(c+add));s.q[id]=+(qOf(id)*.7).toFixed(3);log(`🧪 Batizou ${prod(id).n}: +${add} unidades.`)}},{t:'Melhor não'}]});
}
/* ---------- estoque (mochila ⇄ casa) ---------- */
function toCasa(id,q){
 const room=stashCap()-cnt(s.stash);q=Math.min(q??(s.inv[id]||0),s.inv[id]||0,room);if(q<=0)return toast(room<=0?'Esconderijo cheio':'Nada pra guardar');
 s.stash[id]=(s.stash[id]||0)+q;remInv(id,q);log(`🏠 Guardou ${q}x ${prod(id).n} em casa.`);save();render();
}
function toMochila(id,q){
 const room=cap()-invCount();q=Math.min(q??(s.stash[id]||0),s.stash[id]||0,room);if(q<=0)return toast(room<=0?'Mochila cheia':'Nada em casa');
 const c=s.inv[id]||0;s.avg[id]=Math.round(((s.avg[id]||0)*c+mid(id)*.6*q)/(c+q));s.inv[id]=c+q;s.stash[id]-=q;if(!s.stash[id])delete s.stash[id];log(`🎒 Pegou ${q}x ${prod(id).n} de casa.`);save();render();
}
function allToCasa(){for(const id of Object.keys(s.inv)){const room=stashCap()-cnt(s.stash);if(room<=0)break;const q=Math.min(room,s.inv[id]);s.stash[id]=(s.stash[id]||0)+q;remInv(id,q)}log('🏠 Guardou o que cabia em casa.');save();render()}
function allToMochila(){for(const id of Object.keys(s.stash)){const room=cap()-invCount();if(room<=0)break;const q=Math.min(room,s.stash[id]);const c=s.inv[id]||0;s.avg[id]=Math.round(((s.avg[id]||0)*c+mid(id)*.6*q)/(c+q));s.inv[id]=c+q;s.stash[id]-=q;if(!s.stash[id])delete s.stash[id]}log('🎒 Pegou o que cabia de casa.');save();render()}
/* ---------- encomendas no zap ---------- */
const ZAPMSG=dados_mercado.ZAPMSG;
function pickByVicio(){const w=PRODUCTS.map(p=>.3+p.v*1.2),t=w.reduce((a,b)=>a+b,0);let r=Math.random()*t;for(let k=0;k<w.length;k++){r-=w[k];if(r<=0)return PRODUCTS[k]}return PRODUCTS[0]}
function genOffers(){
 s.offers=s.offers.filter(o=>o.until>=s.month);
 const n=1+Math.floor(s.clients/4)+(s.bups&&s.bups.rede?2:0);
 for(let k=0;k<n&&s.offers.length<6;k++){
  if(Math.random()>.75)continue;
  const p=pickByVicio(),big=s.clients>=8&&Math.random()<.25,urg=!big&&Math.random()<.2+p.v*.45;
  const q=VOL*(big?ri(40,120):Math.max(3,Math.round(ri(5,12+Math.min(60,s.clients*1.5))*(urg?1.3:1)*(.7+p.v*.6))));
  const u=Math.round(mid(p.id)*(big?rnd(1.45,1.7):rnd(1.75,2.3))*(urg?1.35:1));
  const from=big?pick(['Dono de tabacaria','Chefe de uma república','Promoter de camarote','Revendedor de Caruaru','Gerente de boate']):pick(CLIENTS);
  const msg=big?`Quero fechar no atacado: ${q} ${p.n} a ${fmt(u)} cada. Pago à vista.`:pick(ZAPMSG[urg?'u':'n']).replace('{q}',q).replace('{p}',p.n).replace('{u}',fmt(u));
  s.offers.push({ver:6,id:s.uid++,pid:p.id,q,pay:u,urg,big,until:s.month+(urg?0:1),from,msg,face:mkFace('cl'+from+s.uid,{}),minQ:Math.random()<.25?.7:0});
 }
}
function zapPay(o,qty){
 let pay=o.pay*qty;const v=VI(o.pid);
 if(o.minQ&&qOf(o.pid)<o.minQ){pay=Math.round(pay*.7);gainRep(-1);log(`🤨 ${o.from} reclamou da qualidade e pagou menos.`)}else{s.clients++;gainRep(2+Math.min(4,qty/45))}
 s.cash+=pay;remInv(o.pid,qty);s.heat=clamp(s.heat+pay/6000*(.6+v*1.4));s.pol.inv=clamp(s.pol.inv+qty*v/210);
 log(`📦 ${o.from} veio buscar ${qty}x ${prod(o.pid).n}. Recebeu ${fmt(pay)}.`);toast(`💰 +${fmt(pay)}`);
}
function zapAct(id,a){
 const o=s.offers.find(x=>x.id===id);if(!o)return;
 if(a==='no'){s.offers=s.offers.filter(x=>x!==o);if(o.urg&&Math.random()<.3)s.clients=Math.max(0,s.clients-1);save();render();return}
 if(a==='now'){if((s.inv[o.pid]||0)<o.q)return toast('Não tem tudo isso na mochila');s.offers=s.offers.filter(x=>x!==o);zapPay(o,o.q)}
 if(a==='later'){if(s.orders.length>=4)return toast('Máximo de 4 encomendas pendentes');s.offers=s.offers.filter(x=>x!==o);o.due=s.month+2;s.orders.push(o);log(`📱 Combinou com ${o.from}: ${o.q}x ${prod(o.pid).n} até ${MESES[o.due%12]}.`)}
 save();render();
}
function deliver(id){const o=s.orders.find(x=>x.id===id);if(!o||(s.inv[o.pid]||0)<o.q)return toast('Ainda não tem tudo na mochila');s.orders=s.orders.filter(x=>x!==o);zapPay(o,o.q);save();render()}
function expireOrders(){s.orders=s.orders.filter(o=>{if(o.due>=s.month)return true;s.clients=Math.max(0,s.clients-1);gainRep(-2);log(`📵 Furou a encomenda de ${o.from}.`);return false})}
function zapCard(){
 const pend=s.orders.length,offers=s.offers;
 let h=`<div class="card"><h3>📱 ZAP · ${s.clients} CLIENTES${offers.length?` · ${offers.length} NOVAS`:''}</h3>`;
 if(!offers.length&&!pend)h+='<small>Nenhuma mensagem. Venda mercadoria boa pra ganhar clientes. Produto com mais vício gera mais pedido.</small>';
 offers.forEach(o=>{const has=(s.inv[o.pid]||0)>=o.q,p=prod(o.pid);h+=`<div class="zap ${o.urg?'urg':''}"><div class="nrow">${face(o.face,40)}<div class="nb"><b>${esc(o.from)}</b><div class="bubble">${esc(o.msg)}</div><small>${o.big?'🏬 ATACADO · ':''}${p.e} ${o.q}x ${p.n} ${vTag(o.pid)} · <b style="color:var(--gr)">${fmt(o.pay*o.q)}</b> · lucro ~<b style="color:var(--gr)">${fmt((o.pay-(s.avg[o.pid]||Math.round(mid(o.pid)*.75)))*o.q)}</b>${o.minQ?` · quer ${stars(o.minQ)}+`:''} · ${o.urg?'⏰ só esse mês':'vale até '+MESES[o.until%12]}</small></div></div>
  <div class="btns">${B(has?'✅ Vem buscar agora':`🎒 Falta ${o.q-(s.inv[o.pid]||0)}`,`zapAct(${o.id},'now')`,!has)}${B('🤝 Combinar pra depois',`zapAct(${o.id},'later')`,s.orders.length>=4,'alt')}${B('❌',`zapAct(${o.id},'no')`,0,'alt')}</div></div>`});
 if(pend){h+=`<h3 style="font-size:12px;color:var(--ac);margin:12px 0 6px">⏳ COMBINADAS</h3>`;s.orders.forEach(o=>{const has=(s.inv[o.pid]||0)>=o.q,p=prod(o.pid);h+=`<div class="crewrow" style="cursor:default">${face(o.face,34)}<div class="nb"><b>${esc(o.from)}</b><small>${p.e} ${o.q}x ${p.n} · ${fmt(o.pay*o.q)} · até ${MESES[o.due%12]}</small></div>${B(has?'📦 Mandar buscar':`falta ${o.q-(s.inv[o.pid]||0)}`,`deliver(${o.id})`,!has)}</div>`})}
 return h+'</div>';
}

/* ---------- depósito ---------- */
function addDep(id,q,cu){const old=s.dep[id]||0;s.depc[id]=Math.round(((s.depc[id]||cu)*old+cu*q)/(old+q));s.dep[id]=old+q}
function depToMochila(id){const room=cap()-invCount(),q=Math.min(room,s.dep[id]||0);if(q<=0)return toast(room<=0?'Mochila cheia':'Nada no depósito');const c=s.inv[id]||0;s.avg[id]=Math.round(((s.avg[id]||0)*c+(s.depc[id]||mid(id)*.5)*q)/(c+q));addQ(id,q,.9);s.inv[id]=c+q;s.dep[id]-=q;if(!s.dep[id]){delete s.dep[id];delete s.depc[id]}log(`📦 Pegou ${q}x ${prod(id).n} do depósito.`);save();render()}
function depToCasa(id){const room=stashCap()-cnt(s.stash),q=Math.min(room,s.dep[id]||0);if(q<=0)return toast(room<=0?'Esconderijo cheio':'Nada no depósito');s.stash[id]=(s.stash[id]||0)+q;s.dep[id]-=q;if(!s.dep[id]){delete s.dep[id];delete s.depc[id]}save();render()}
function allDepToMochila(){for(const id of Object.keys(s.dep)){if(cap()-invCount()<=0)break;depToMochila(id)}}

/* ================= EQUIPE ================= */
const ROLES=dados_negocios.ROLES;
const crewMax=()=>2+Math.floor(s.rep/8)+(s.bups&&s.bups.qg?3:0);
const memb=id=>s.crew.find(c=>c.id===id);
const escolta=()=>s.crew.filter(c=>c.loc==='escolta'&&c.role!=='aviao');
const mPow=c=>Math.round(6+c.skill*2+((c.aim||5)-5)*1.5+((c.str||5)-5)+(s.tl||0)*5+(c.w?WEAP[c.w].p*.7:0)+VESTS[c.v||0].r*12);
const guards=i=>s.crew.filter(c=>c.loc==='T'+i);
const salary=c=>c.role==='soldado'?P(1300+c.skill*200):c.role==='gerente'?P(2500+c.skill*300):c.role==='repr'?P(5000+c.skill*600):0;
function crewAct(id,a){
 const c=memb(id);if(!c)return;const k=`cr_${id}_${a}`;
 if(['talk','bronca'].includes(a)&&once(k))return toast('Já fez isso esse mês');
 switch(a){
  case'talk':c.loy=clamp(c.loy+5);log(`💬 Trocou uma ideia com ${c.n}.`);break;
  case'bonus':{const v=P(500);if(s.cash<v)return toast(liso());s.cash-=v;c.loy=clamp(c.loy+12);log(`💸 Deu ${fmt(v)} de bônus pra ${c.n}.`);break}
  case'bronca':c.loy=clamp(c.loy-8);c.xp=(c.xp||0)+1;if(c.xp>=4&&c.skill<5){c.skill++;c.xp=0;log(`📣 Deu um esporro em ${c.n}. Ele melhorou (habilidade ${c.skill}).`)}else log(`📣 Deu uma bronca em ${c.n}.`);break;
  case'treino':{const v=P(1000);if(c.skill>=5)return toast('Já tá no máximo');if(s.cash<v)return toast(liso());if((c.lastT??-9)>s.month-3)return toast('Treino a cada 3 meses');s.cash-=v;c.skill++;c.lastT=s.month;c.loy=clamp(c.loy+4);log(`🎯 ${c.n} treinou e subiu pra habilidade ${c.skill}.`);break}
  case'gerente':if(c.skill<3||c.loy<65)return toast('Precisa de habilidade 3+ e lealdade 65+');c.role='gerente';c.loy=clamp(c.loy+10);gainRep(1);log(`🧠 ${c.n} virou gerente.`);break;
  case'aviao':c.role='aviao';if(c.loc==='escolta')c.loc='livre';log(`🛵 ${c.n} agora é avião.`);break;
  case'soldado':c.role='soldado';log(`💪 ${c.n} agora é soldado.`);break;
  case'escolta':if(c.role==='aviao')return toast('Avião não faz escolta');c.loc='escolta';log(`🛡️ ${c.n} agora anda com você.`);break;
  case'livre':c.loc='livre';break;
  case'demitir':showEvent({title:`👋 Mandar ${c.n} embora?`,face:c.face,text:c.loy<30?'Ele tá insatisfeito. Pode sair falando demais.':'Ele sai na paz.',choices:[{t:'Mandar embora',fn:()=>{if(c.w)s.arsenal.push(c.w);if(c.v)s.vestInv.push(c.v);s.items.kit+=c.kits||0;s.crew=s.crew.filter(x=>x!==c);if(c.biel)s.bielCrew=false;if(c.loy<30&&Math.random()<.4){s.heat=clamp(s.heat+15);s.pol.inv=clamp(s.pol.inv+10);log(`🐀 ${c.n} saiu falando demais.`)}else log(`👋 ${c.n} saiu da equipe.`)}},{t:'Não'}]});return;
 }
 if(['talk','bronca'].includes(a))mark(k);
 save();render();
}
function moveTo(id,loc){const c=memb(id);if(!c)return;if((loc==='escolta'||loc[0]==='T')&&c.role==='aviao')return toast('Avião não faz escolta nem guarda');c.loc=loc;const b=s.bocas.find(x=>x.id===loc);log(`➡️ ${c.n} foi pra ${b?'a boca de '+PLACES[b.i].n:loc==='escolta'?'sua escolta':loc[0]==='T'?'a guarda de '+PLACES[+loc.slice(1)].n:'folga'}.`);save();render()}
function crewRow(c){
 const b=s.bocas.find(x=>x.id===c.loc),where=b?`🏪 ${PLACES[b.i].n}`:c.loc==='escolta'?'🛡️ Escolta':c.loc[0]==='T'?`🏴 Guarda ${PLACES[+c.loc.slice(1)].n}`:'💤 Livre',col=c.loy>=60?'var(--gr)':c.loy>=30?'var(--ac)':'var(--rd)';
 return`<div class="crewrow" onclick="openSheet(()=>memberSheet('${c.id}'))">${face(c.face,42)}<div class="nb"><b>${esc(c.n)}</b><small>${ROLES[c.role].e} ${ROLES[c.role].n} · ${'⭐'.repeat(c.skill)} · 💪${mPow(c)} · ❤️${Math.round(c.hp??100)} · ${c.w?WEAP[c.w].e:''}${c.v?'🦺':''} · ${where}</small><div class="loy"><i style="width:${c.loy}%;background:${col}"></i></div></div><small style="color:var(--mu)">›</small></div>`;
}
function memberSheet(id){
 const c=memb(id);if(!c){sheetFn=null;return''}
 const b=(a,t,dis,cl='alt')=>B(t,`crewAct('${id}','${a}')`,dis,cl),col=c.loy>=60?'var(--gr)':c.loy>=30?'var(--ac)':'var(--rd)';
 const locs=[['livre','💤 Livre'],...(c.role!=='aviao'?[['escolta','🛡️ Escolta'],...s.terr.map((g,i)=>g==='EU'?['T'+i,`🏴 Guarda ${PLACES[i].n}`]:null).filter(Boolean)]:[]),...s.bocas.map(x=>[x.id,`🏪 ${PLACES[x.i].n}`])];
 const wl=[...new Set(s.arsenal)].sort((a,b)=>a-b),vl=[...new Set(s.vestInv)];
 return`<div class="sh-hero" style="--hc:#3b2f5a">${face(c.face,68)}<div><b>${esc(c.n)}</b><small>${ROLES[c.role].e} ${ROLES[c.role].n} · ${c.age||22} anos · ${c.m} meses na equipe</small></div></div>
 <div class="stgrid"><div>💪 Força<b>${mPow(c)}</b></div><div>❤️ Vida<b>${Math.round(c.hp??100)}/100</b></div><div>⭐ Habilidade<b>${c.skill}/5</b></div><div>🤝 Lealdade<b style="color:${col}">${Math.round(c.loy)}</b></div><div>💀 Abates<b>${c.kills||0}</b></div><div>⚔️ Tretas<b>${c.fights||0}</b></div></div>
 <small style="display:block;margin:8px 0">${c.role==='aviao'?`🛵 Vende ~${avCap(c)} un./mês numa boca e fica com 12%.`:`💰 Salário: ${fmt(salary(c))}/mês`} ${c.loy<30?'⚠️ Insatisfeito: pode roubar ou abrir a boca.':''}</small>
 ${c.tr?`<small style="color:#ffb37a">${c.tr} · ${c.trd}</small>`:''}<div class="stcs">${st('🎯',c.aim)}${st('💪',c.str)}${st('🗣️',c.sales)}</div>
 <h3 class="sh3">🎒 INVENTÁRIO DELE</h3>
 <div class="slot"><div class="ic">${c.w?wIcon(c.w,40):'✊'}</div><div class="nb"><b>${c.w?WEAP[c.w].n:'Sem arma'}</b><small>${c.w?`dano ${WEAP[c.w].d[0]}-${WEAP[c.w].d[1]} · mira ${Math.round(WEAP[c.w].acc*100)}%`:'Dê uma arma do seu inventário'}</small></div>${c.w?B('Pegar de volta',`takeW('${id}')`,0,'alt'):''}</div>
 ${wl.length?`<div class="chips" style="margin-top:6px">${wl.map(i=>`<button class="alt" style="padding:6px 9px;font-size:11px" onclick="giveW('${id}',${i})">${WEAP[i].e} Dar ${WEAP[i].n} (${s.arsenal.filter(x=>x===i).length})</button>`).join('')}</div>`:''}
 <div class="slot"><div class="ic">🦺</div><div class="nb"><b>${c.v?VESTS[c.v].n:'Sem colete'}</b><small>${c.v?`-${VESTS[c.v].r*100}% dano`:'Compre coletes extras na aba Rua'}</small></div>${c.v?B('Pegar de volta',`takeV('${id}')`,0,'alt'):''}</div>
 ${vl.length?`<div class="chips" style="margin-top:6px">${vl.map(l=>`<button class="alt" style="padding:6px 9px;font-size:11px" onclick="giveV('${id}',${l})">🦺 Dar ${VESTS[l].n}</button>`).join('')}</div>`:''}
 <div class="slot"><div class="ic">🩹</div><div class="nb"><b>${c.kits||0} kit(s) médico</b><small>Usa sozinho na treta quando a vida cai</small></div>${B('Dar 1 kit',`giveKit('${id}')`,!s.items.kit,'alt')}</div>
 <h3 class="sh3">📍 ONDE ELE FICA</h3><div class="chips">${locs.map(([l,t])=>`<button class="${c.loc===l?'':'alt'}" style="padding:7px 10px;font-size:12px" onclick="moveTo('${id}','${l}')">${t}</button>`).join('')}</div>
 <h3 class="sh3">💬 INTERAGIR</h3>
 <div class="btns">${b('talk','💬 Trocar ideia',once(`cr_${id}_talk`))+b('bonus',`💸 Bônus ${fmt(P(500))}`,s.cash<P(500))+b('bronca','📣 Bronca',once(`cr_${id}_bronca`))+b('treino',`🎯 Treinar ${fmt(P(1000))}`,c.skill>=5)}</div>
 <h3 class="sh3">🔁 FUNÇÃO</h3>
 <div class="btns">${c.role!=='aviao'?b('aviao','🛵 Virar avião'):''}${c.role!=='soldado'?b('soldado','💪 Virar soldado'):''}${c.role!=='gerente'?b('gerente','🧠 Promover a gerente',c.skill<3||c.loy<65):''}${b('demitir','👋 Mandar embora',0,'red')}</div>`;
}
/* ================= BOCAS ================= */
const maxBocas=()=>1+Math.floor(s.rep/12);
const bocaAt=i=>s.bocas.find(b=>b.i===i);
const bocaCrew=b=>s.crew.filter(c=>c.loc===b.id);
function canOpenBoca(i=s.place){const g=s.terr[i];if(bocaAt(i))return[false,'Você já tem boca aqui'];if(g&&g!=='EU'&&g!==s.member&&!s.prot[g]&&!s.ally[g])return[false,`Território da ${GANGS[g].n}. Pague proteção ou feche aliança com eles.`];return[true,'']}
function openBoca(){
 const[ok,why]=canOpenBoca();if(!ok)return toast(why);if(s.bocas.length>=maxBocas())return toast('Precisa de mais respeito pra abrir outra');const v=P(3000);if(s.cash<v)return toast(`Precisa de ${fmt(v)}`);
 s.cash-=v;const b={id:'b'+s.uid++,i:s.place,stock:{},price:'normal',last:{sold:0,rev:0,com:0,net:0,profit:0},total:0,totalP:0,m:0,hist:[],avgc:{},soldBy:{}};s.bocas.push(b);gainRep(5);
 log(`🏪 Abriu uma boca em ${pl().n}. Mande aviões e mercadoria pra ela vender.`);feed(`🏪 Movimento novo em ${pl().n}.`);openSheet(()=>bocaSheet(b.id));save();render();
}
const BLV=dados_negocios.BLV;
const BUPS_B=dados_negocios.BUPS_B;
const avCap=c=>Math.round((24+c.skill*12)*5*(1+((c.sales||5)-5)*.06));
function bocaUp(bid,k){const b=s.bocas.find(x=>x.id===bid);if(!b)return;b.up=b.up||{};if(k==='lvl'){const n=BLV[(b.lvl||0)+1];if(!n)return;if(s.rep<n.rep)return toast(`Precisa de ${n.rep} de respeito`);if(avail()<P(n.c))return toast(liso());payAny(P(n.c));b.lvl=(b.lvl||0)+1;gainRep(3);log(`🏗️ A boca de ${PLACES[b.i].n} virou ${n.n}.`)}else{const u=BUPS_B[k];if(b.up[k])return;if(avail()<P(u.c))return toast(liso());payAny(P(u.c));b.up[k]=1;gainRep(1);log(`🏗️ ${u.n} na boca de ${PLACES[b.i].n}.`)}save();render()}
const PRICES=dados_mercado.PRICES;
function bocaRisk(b){const ger=bocaCrew(b).some(c=>c.role==='gerente'),vv=cnt(b.stock)?Object.entries(b.stock).reduce((a,[id,q])=>a+VI(id)*q,0)/cnt(b.stock):.4;return Math.min(.45,.6*(.012*effPol(b.i)+s.heat/800+s.pol.inv/700+(opAt(b.i)?.18:0))*PRICES[b.price].heat*(ger?.8:1)*(.7+vv*.6)*(s.bups&&s.bups.olheiros?.7:1)*((b.up||{}).radio?.7:1)*(bocaCrew(b).some(c=>c.eye)?.75:1)*(1+(b.lvl||0)*.08)*(s.aff&&s.aff.t==='prot'?.65:1))}
function bocaCapacity(b){const cr=bocaCrew(b),av=cr.filter(c=>c.role==='aviao'),ger=cr.some(c=>c.role==='gerente'),up=b.up||{};return Math.round(av.reduce((a,c)=>a+avCap(c),0)*(1+effDg(b.i)*.06)*PRICES[b.price].sales*(ger?1.3:1)*BLV[b.lvl||0].m*(up.delivery?1.25:1))}
function supplyBoca(bid,src){
 const b=s.bocas.find(x=>x.id===bid);if(!b)return;const from=src==='casa'?s.stash:src==='dep'?s.dep:s.inv;if(!cnt(from))return toast(src==='casa'?'Esconderijo vazio':src==='dep'?'Depósito vazio':'Mochila vazia');
 const here=s.place===b.i,frota=s.bups&&s.bups.frota;
 const go=()=>{let n=0;const lost=!here&&!frota&&Math.random()<.08;for(const id of Object.keys(from)){let q=from[id];if(lost)q=Math.ceil(q*.6);const cu=src==='casa'?Math.round(mid(id)*.6):src==='dep'?(s.depc[id]||Math.round(mid(id)*.5)):(s.avg[id]||Math.round(mid(id)*.6)),old=b.stock[id]||0;b.avgc[id]=Math.round(((b.avgc[id]||cu)*old+cu*q)/(old+q));b.stock[id]=old+q;n+=q;delete from[id];if(src==='inv')delete s.avg[id];if(src==='dep')delete s.depc[id]}
  if(lost){s.heat=clamp(s.heat+5);s.pol.inv=clamp(s.pol.inv+3);log(`🚨 O avião foi parado no caminho e perdeu parte da carga! Chegaram ${n} un. na boca de ${PLACES[b.i].n}.`)}
  else log(`📦 ${n} un. chegaram na boca de ${PLACES[b.i].n}${here?'':frota?' (pela frota do bonde)':' (por avião)'}.`);save();render()};
 if(here||frota)return go();
 if(!s.crew.some(c=>c.role==='aviao'))return toast('Precisa de pelo menos 1 avião pra mandar de longe');
 showEvent({title:'🛵 Mandar por avião?',text:`Você não tá em ${PLACES[b.i].n}. Um avião leva, mas tem 8% de chance de ser parado no caminho. (A 🛻 Frota do bonde tira esse risco.)`,choices:[{t:'🛵 Mandar',fn:go},{t:'Cancelar'}]});
}
function collectBoca(bid){
 const b=s.bocas.find(x=>x.id===bid);if(!b||s.place!==b.i)return toast('Vá até a boca pra recolher');let room=cap()-invCount(),n=0;
 for(const id of Object.keys(b.stock)){const q=Math.min(room,b.stock[id]);if(q<=0)continue;const c=s.inv[id]||0;s.avg[id]=Math.round(((s.avg[id]||0)*c+mid(id)*.6*q)/(c+q));s.inv[id]=c+q;b.stock[id]-=q;if(!b.stock[id])delete b.stock[id];room-=q;n+=q}
 log(`📤 Recolheu ${n} unidades da boca.`);save();render();
}
function setPrice(bid,p){const b=s.bocas.find(x=>x.id===bid);if(b){b.price=p;save();render()}}
function closeBoca(bid){const b=s.bocas.find(x=>x.id===bid);if(!b)return;showEvent({title:'❌ Fechar a boca?',text:`O estoque que estiver lá (${cnt(b.stock)} un.) volta pro seu esconderijo se couber. A equipe fica livre.`,choices:[{t:'Fechar',fn:()=>{for(const id of Object.keys(b.stock)){const room=stashCap()-cnt(s.stash);const q=Math.min(room,b.stock[id]);if(q>0)s.stash[id]=(s.stash[id]||0)+q}bocaCrew(b).forEach(c=>c.loc='livre');s.bocas=s.bocas.filter(x=>x!==b);sheetFn=null;log(`❌ Fechou a boca de ${PLACES[b.i].n}.`)}},{t:'Não'}]})}
function bocaHostile(i){const b=bocaAt(i);if(!b)return;const g=s.terr[i];if(g==='EU'||!g||g===s.member||s.prot[g]||s.ally[g])return;log(`🏴 A ${GANGS[g].n} tomou ${PLACES[i].n} e fechou sua boca. Perdeu o estoque de lá.`);bocaCrew(b).forEach(c=>c.loc='livre');s.bocas=s.bocas.filter(x=>x!==b)}
function monthlyBocas(prison){
 const rep=[];
 for(const b of [...s.bocas]){
  b.m++;let rf=1;if(b.raidAt===s.month)rf=resolveRaid(b,prison);const cr=bocaCrew(b),av=cr.filter(c=>c.role==='aviao');let pts=bocaCapacity(b)*(prison?(s.prison&&s.prison.cel?.9:.6):1)*rf*(b.rent&&b.rent.until>=s.month?.8:1)*(b.mod&&b.mod.until>=s.month?b.mod.f:1),rev=0,sold=0,cost=0,heat=0,vsum=0;b.soldBy={};
  if(av.length&&cnt(b.stock)){
   for(const id of Object.keys(b.stock).sort((x,y)=>VI(y)-VI(x))){if(pts<=0)break;const v=VI(id),mult=.7+v*.9,k=b.i+'_'+id,n=Math.min(b.stock[id],Math.floor(pts*mult));if(n<=0)continue;
    const r=Math.round(n*basePrice(id,b.i)*2.2*BLV[b.lvl||0].p*PRICES[b.price].rev*((b.up||{}).casa?1.15:1)*qMult(qOf(id))*(1-(s.sat[k]||0)*.25));rev+=r;cost+=n*(b.avgc[id]||Math.round(mid(id)*.6));heat+=r/14000*(.6+v*1.4)/(1+(b.lvl||0)*.9);vsum+=n*v;
    s.sat[k]=Math.min(1,(s.sat[k]||0)+n/(depth(b.i)*BLV[b.lvl||0].m)*.28);b.stock[id]-=n;if(!b.stock[id]){delete b.stock[id];delete b.avgc[id]}b.soldBy[id]=n;pts-=n/mult;sold+=n}
  }
  const com=av.length?Math.round(rev*.12):0;let tax=0;
  const g=s.terr[b.i];if(g&&g!=='EU'&&(g===s.member||s.prot[g])){tax=Math.round(rev*.15);s.gangRel[g]=clamp(s.gangRel[g]+1,-100)}
  let cut=0;if(s.aff&&rev){cut=Math.round((rev-com-tax)*s.aff.cut);s.aff.paid=(s.aff.paid||0)+cut}
  const net=rev-com-tax-cut,profit=net-cost;s.cash+=net;b.total+=net;b.totalP=(b.totalP||0)+profit;
  b.last={sold,rev,com,tax,cut,net,cost,profit};b.hist.push({m:s.month,sold,net,profit,stock:cnt(b.stock)});if(b.hist.length>12)b.hist.shift();
  if(sold){gainRep(1+Math.min(3,sold/120)+(s.bonde?.5:0));s.heat=clamp(s.heat+heat*PRICES[b.price].heat*(1-blindPct()/150)*(reprOf(b)?.35:1));s.pol.inv=clamp(s.pol.inv+(reprOf(b)?.3:1)*(1-blindPct()/100)*vsum/540/(1+(b.lvl||0)*.9));av.forEach(c=>{c.loy=clamp(c.loy+1)})}
  rep.push(`${PLACES[b.i].n}: ${sold} un. → ${fmt(profit)} de lucro`);
  if(!(b.raidAt>s.month)&&Math.random()<bocaRisk(b))warnRaid(b);
 }
 return rep;
}
function bocaRaid(b,prison,safe){fxAnim(`<div class="fx-inv fx-raid"><div class="fx-flash"></div><div class="fx-txt">🚔 BATIDA<small>boca de ${PLACES[b.i].n}</small></div></div>`,1600);
 const cr=bocaCrew(b),presos=[];let lost=0;if((b.up||{}).cofre){for(const id in b.stock){const q=Math.ceil(b.stock[id]*.4);b.stock[id]-=q;lost+=q;if(!b.stock[id])delete b.stock[id]}}else{lost=cnt(b.stock);b.stock={}}
 cr.filter(c=>!safe&&c.role!=='soldado').forEach(c=>{if(Math.random()<.5){presos.push(c);s.crew=s.crew.filter(x=>x!==c)}});
 s.pol.inv=clamp(s.pol.inv+8);
 log(`🚔 BATIDA na boca de ${PLACES[b.i].n}! Perdeu ${lost} unidades${presos.length?` e ${presos.map(c=>c.n).join(', ')} rodou`:''}.`);feed(`🚔 PM estoura boca em ${PLACES[b.i].n}.`);
 if(presos.length&&!prison){const c=presos[0],v=P(4000);showEvent({title:`⛓️ ${c.n} foi preso`,face:c.face,text:`Ele rodou na batida da boca. Um advogado tira ele por ${fmt(v)}. Se você deixar, ele pode abrir a boca.`,choices:[{t:`⚖️ Pagar advogado (${fmt(v)})`,disabled:s.cash<v,fn:()=>{s.cash-=v;c.loc='livre';c.loy=clamp(c.loy+25);s.crew.push(c);gainRep(2);log(`⚖️ Tirou ${c.n} da cadeia. Ele não esquece.`)}},{t:'Deixar ele lá',fn:()=>{gainRep(-3);if(Math.random()<.35){s.pol.inv=clamp(s.pol.inv+15);log(`🐀 ${c.n} abriu a boca pra polícia.`)}else log(`🤐 ${c.n} segurou a onda.`)}}]})}
}
function monthlyCrew(prison){
 for(const c of [...s.crew]){
  c.m++;const sal=salary(c);
  if(sal){if(s.cash>=sal)s.cash-=sal;else{c.loy=clamp(c.loy-20);log(`😠 Não pagou ${c.n} esse mês.`)}}
  c.loy=clamp(c.loy-(prison?3:1));
  c.hp=Math.min(100,(c.hp??100)+15);
  if(c.loc==='livre'&&c.role==='aviao'&&!prison)s.cash+=P(150+c.skill*80);
  if(c.loc&&c.loc[0]==='T'&&s.terr[+c.loc.slice(1)]!=='EU')c.loc='livre';
  if(c.loy<20&&!c.biel&&Math.random()<.25){
   const r=Math.random();s.crew=s.crew.filter(x=>x!==c);
   if(r<.4){const l=Math.round(s.cash*.12);s.cash-=l;log(`🐍 ${c.n} sumiu levando ${fmt(l)}.`)}
   else if(r<.6){s.pol.inv=clamp(s.pol.inv+15);log(`🐀 ${c.n} saiu e foi falar com a polícia.`)}
   else log(`🚶 ${c.n} largou a equipe.`);
  }
 }
}
function bocaSheet(bid){
 const b=s.bocas.find(x=>x.id===bid);if(!b){sheetFn=null;return''}
 const Pl=PLACES[b.i],cr=bocaCrew(b),here=s.place===b.i,free=s.crew.filter(c=>c.loc==='livre'||c.loc==='escolta'),av=cr.filter(c=>c.role==='aviao').length;
 const H=b.hist.length?b.hist:[{sold:0,net:0,profit:0,stock:cnt(b.stock)}],avgSold=Math.round(H.reduce((a,x)=>a+x.sold,0)/H.length),avgStock=Math.round(H.reduce((a,x)=>a+x.stock,0)/H.length),avgProf=Math.round(H.reduce((a,x)=>a+x.profit,0)/H.length);
 const dur=avgSold?(cnt(b.stock)/avgSold):null,marg=b.last.rev?Math.round(b.last.profit/b.last.rev*100):0,mx=Math.max(1,...H.map(x=>Math.abs(x.profit)));
 let h=`<div class="sh-hero" style="--hc:${gCol(s.terr[b.i])}66"><div style="font-size:40px">🏪</div><div><b>Boca em ${Pl.n}</b><small>${gangTag(s.terr[b.i])} ${here?'· 📍 você tá aqui':''} · aberta há ${b.m} meses</small></div></div>
 ${!av?`<div class="news">⚠️ Sem avião aqui a boca não vende. Mande alguém da equipe pra cá.</div>`:!cnt(b.stock)?`<div class="news">⚠️ Sem estoque. Mande mercadoria.</div>`:''}
 ${b.raidAt===s.month+1?`<div class="news" style="border-color:var(--rd)">🚨 <b>Olheiro avisou: a PM vem bater aqui no próximo mês.</b>${b.raidMode?`<br>Decidido: ${RAIDM[b.raidMode]}${b.raidMode!=='pay'?' (dá pra mudar)':''}`:''}</div><div class="btns">${raidChoices(b).map((c,k)=>B(c.t,`raidPick('${bid}','${['pay','empty','crew','risk'][k]}')`,c.disabled||b.raidMode===['pay','empty','crew','risk'][k]||(b.raidMode==='pay'),k?'alt':'red')).join('')}</div>`:''}
 ${(s.threats||[]).some(t=>t.bid===bid)?`<div class="news">🏴 Tem facção querendo essa boca. Veja em 🔫 Rua → Ameaças.</div>`:''}${b.rent?`<div class="news">🏪 Alugada pra ${GANGS[b.rent.g].s}: +${fmt(b.rent.v)}/mês até o mês ${b.rent.until} (vende 20% a menos).</div>`:''}
 <h3 class="sh3">📊 ÚLTIMO MÊS</h3>
 <div class="kpi"><div>🛒 Vendeu<b>${b.last.sold} un.</b></div><div>💵 Faturou<b>${fmt(b.last.rev||0)}</b></div><div>💰 Lucro<b style="color:${(b.last.profit||0)>=0?'var(--gr)':'var(--rd)'}">${fmt(b.last.profit||0)}</b></div></div>
 <div class="kpi"><div>🛵 Aviões (12%)${b.last.cut?` · 🤝 ${fmt(b.last.cut)}`:''}<b>${fmt(b.last.com||0)}</b></div><div>📦 Custo merc.<b>${fmt(b.last.cost||0)}</b></div><div>📈 Margem<b>${marg}%</b></div></div>
 <h3 class="sh3">📈 MÉDIAS (${H.length} ${H.length>1?'MESES':'MÊS'})</h3>
 <div class="kpi"><div>🛒 Vende/mês<b>${avgSold} un.</b></div><div>🧱 Parado médio<b>${avgStock} un.</b></div><div>⏳ Estoque dura<b>${dur==null?'—':dur<1?'< 1 mês':dur.toFixed(1).replace('.',',')+' m'}</b></div></div>
 <div class="kpi"><div>💰 Lucro médio<b>${fmt(avgProf)}</b></div><div>🏆 Lucro total<b>${fmt(b.totalP||0)}</b></div><div>🚨 Risco batida<b>${Math.round(bocaRisk(b)*100)}%</b></div></div>
 <div class="spark">${H.map(x=>`<div><i style="height:${Math.max(4,Math.abs(x.profit)/mx*100)}%;background:${x.profit>=0?'var(--gr)':'var(--rd)'}"></i></div>`).join('')}</div><small>Lucro dos últimos meses</small>
 <h3 class="sh3">📦 ESTOQUE DA BOCA · ${cnt(b.stock)} UN.</h3>`;
 const ids=[...new Set([...Object.keys(b.stock),...Object.keys(b.soldBy||{})])];
 h+=ids.length?`<table class="tbl"><tr><th>Produto</th><th>Vício</th><th>Parado</th><th>Vendeu</th><th>Custo</th></tr>${ids.map(id=>`<tr><td>${prod(id).e} ${prod(id).n}</td><td>${vTag(id)}</td><td>${b.stock[id]||0}</td><td>${(b.soldBy||{})[id]||0}</td><td>${b.avgc[id]?fmt(b.avgc[id]):'—'}</td></tr>`).join('')}</table>`:'<small>Vazio.</small>';
 h+=`<div class="btns" style="margin-top:10px">${B('🚚 Encomendar direto pra boca',`openSheet(()=>encSheet('${bid}'))`,0,'gold')}${B(`🎒 Mandar a mochila (${invCount()})`,`supplyBoca('${bid}','inv')`,!invCount())}${B(`🏠 Mandar de casa (${cnt(s.stash)})`,`supplyBoca('${bid}','casa')`,!cnt(s.stash),'alt')}${B(`📦 Mandar do depósito (${depCount()})`,`supplyBoca('${bid}','dep')`,!depCount(),'alt')}${B('📤 Recolher',`collectBoca('${bid}')`,!here||!cnt(b.stock),'alt')}</div>
 <small style="display:block;margin-top:6px">${here?'✅ Você tá aqui: mandar e recolher é na hora.':s.bups&&s.bups.frota?'🛻 A frota do bonde entrega sem risco.':'🛵 Longe daqui: vai por avião (8% de risco).'} Produto com mais vício vende mais rápido, mas chama mais polícia.</small>
 <h3 class="sh3">🏗️ ESTRUTURA · ${BLV[b.lvl||0].n} (lucro ×${BLV[b.lvl||0].x})</h3>${BLV[(b.lvl||0)+1]?A(`⬆️ Virar ${BLV[(b.lvl||0)+1].n}`,`lucro ×${BLV[(b.lvl||0)+1].x} (vende ×${BLV[(b.lvl||0)+1].m}, preço +${Math.round((BLV[(b.lvl||0)+1].p-1)*100)}%) · ${fmt(P(BLV[(b.lvl||0)+1].c))} · resp. ${BLV[(b.lvl||0)+1].rep}+`,B('Melhorar',`bocaUp('${bid}','lvl')`,s.rep<BLV[(b.lvl||0)+1].rep||avail()<P(BLV[(b.lvl||0)+1].c))):'<small>🏆 Estrutura no máximo.</small>'}
 ${Object.entries(BUPS_B).map(([k,u])=>A(`${u.n}${(b.up||{})[k]?' ✅':''}`,`${u.d}${(b.up||{})[k]?'':' · '+fmt(P(u.c))}`,(b.up||{})[k]?'':B('Comprar',`bocaUp('${bid}','${k}')`,avail()<P(u.c),'alt'))).join('')}
 <h3 class="sh3">💲 PREÇO · VENDE ATÉ ~${bocaCapacity(b)} UN./MÊS</h3><div class="segc">${Object.entries(PRICES).map(([k,p])=>`<button class="${b.price===k?'':'alt'}" onclick="setPrice('${bid}','${k}')">${p.n}</button>`).join('')}</div>
 <small style="display:block;margin-top:4px">Barato vende mais e chama mais polícia. Caro vende menos e lucra mais por unidade.</small>
 <h3 class="sh3">👥 EQUIPE AQUI (${cr.length})</h3>`;
 h+=cr.length?cr.map(c=>`<div class="crewrow">${face(c.face,36)}<div class="nb"><b>${esc(c.n)}</b><small>${ROLES[c.role].e} ${ROLES[c.role].n} · ${'⭐'.repeat(c.skill)}${c.role==='aviao'?` · vende ~${avCap(c)}/mês`:''}</small></div><button class="alt" style="padding:6px 10px;font-size:12px" onclick="event.stopPropagation();moveTo('${c.id}','livre')">Tirar</button></div>`).join(''):'<small>Ninguém trabalhando aqui.</small>';
 if(free.length)h+=`<small style="display:block;margin:8px 0 4px">Mandar pra cá:</small><div class="chips">${free.map(c=>`<div class="chipb" onclick="moveTo('${c.id}','${bid}')">${face(c.face,26)}${ROLES[c.role].e} ${esc(c.n.split(' ')[0])} ➕</div>`).join('')}</div>`;
 else if(s.crew.length<crewMax())h+=`<small style="display:block;margin-top:6px">Contrate gente na aba 🔫 Rua → Equipe.</small>`;
 h+=`<div style="margin-top:14px">${B('❌ Fechar boca',`closeBoca('${bid}')`,0,'red')}</div>`;
 return h;
}
const encPrice=id=>Math.round(mid(id)*(s.aff&&s.aff.t==='merc'?.42:.55)*(s.npcs&&s.npcs.paraguaio&&s.npcs.paraguaio.known?.92:1));
const encUnl=id=>({maconha:0,skunk:0,lolo:0,bala:5,doce:5,haxixe:10,pedra:15,po:30})[id]||0;
function encBuy(bid,id,q){const b=s.bocas.find(x=>x.id===bid);if(!b)return;if(s.rep<encUnl(id))return toast(`Precisa de ${encUnl(id)} de respeito`);const cu=encPrice(id),v=cu*q;if(avail()<v)return toast(liso());payAny(v);
 const old=b.stock[id]||0;b.avgc[id]=Math.round(((b.avgc[id]||cu)*old+cu*q)/(old+q));b.stock[id]=old+q;addQ(id,q,s.aff&&s.aff.t==='merc'?.9:.8);
 s.pol.inv=clamp(s.pol.inv+q/1200);log(`🚚 Chegaram ${q}x ${prod(id).e} ${prod(id).n} direto na boca de ${PLACES[b.i].n} (${fmt(v)}).`);toast(`🚚 +${q} ${prod(id).n} na boca`);save();render()}
function encSheet(bid){const b=s.bocas.find(x=>x.id===bid);if(!b)return'';
 let h=`<div class="sh-hero" style="--hc:#8b5a1f"><div style="font-size:40px">🚚</div><div><b>Encomenda direto pra boca</b><small>${PLACES[b.i].n} · estoque ${cnt(b.stock)} un. · o fornecedor entrega lá, sem passar pela mochila</small></div></div>`;
 if(s.aff&&s.aff.t==='merc')h+=`<div class="ds" style="color:var(--gr)">📦 Preço de parceiro do ${s.aff.n}: -25% em tudo e mercadoria de qualidade.</div>`;
 else h+=`<div class="ds">Dica: fechando com o 📦 Bonde do Rato o atacado sai 25% mais barato.</div>`;
 PRODUCTS.forEach(p=>{const cu=encPrice(p.id),lk=s.rep<encUnl(p.id);h+=A(`${p.e} ${p.n} · ${fmt(cu)}/un.`,lk?`🔒 resp. ${encUnl(p.id)}+`:`na boca: ${b.stock[p.id]||0} · vende ~${fmt(Math.round(basePrice(p.id,b.i)*2.2*BLV[b.lvl||0].p))}`,lk?'':[300,1500,5000].map(q=>B(`+${q}`,`encBuy('${bid}','${p.id}',${q})`,avail()<cu*q,q===5000?'gold':'alt')).join(''))});
 h+=`<div class="btns" style="margin-top:10px">${B('⬅️ Voltar pra boca',`openSheet(()=>bocaSheet('${bid}'))`,0,'alt')}</div>`;return h}

/* ================= ECONOMIA ================= */
function livingCost(){
 const H=HOUSES[s.house],c=car();
 return custoDeVida({bills:H.bills,rent:H.rent||0},s.kids.length,!!(s.partner&&s.partner.liveIn),c?{moto:!!c.moto}:null,s.infl);
}
const inssRate=g=>aliquotaInss(g,s?s.infl:1);
const loanSaldo=()=>s.bk.loans.reduce((a,l)=>a+l.parc*l.rest,0);
const totalDebt=()=>(s.agi.alive?s.agi.debt:0)+s.galDebt+loanSaldo()+Math.max(0,-s.bk.conta);
const avail=()=>s.cash+Math.max(0,s.bk.conta);
function payBills(v){if(s.bk.conta>=v)s.bk.conta-=v;else{const r=v-Math.max(0,s.bk.conta);s.bk.conta=Math.min(0,s.bk.conta);if(s.cash>=r)s.cash-=r;else{s.bk.conta-=r-s.cash;s.cash=0}}}
function payAny(v){if(s.cash>=v)s.cash-=v;else{const r=v-s.cash;s.cash=0;s.bk.conta-=r}}
function hospital(){if(typeof perk==='function'&&(perk('medico')||perk('enfermeiro'))){s.health=60;s.happy=clamp(s.happy-4);log('🏥 Foi atendido no teu próprio hospital, de graça.');return}s.happy=clamp(s.happy-8);unlock('dalva','cuidou de você depois');if(s.cash+Math.max(0,s.bk.conta)>=P(2500)){payAny(P(2500));s.health=40;log(`🏥 Foi parar no hospital particular. Conta de ${fmt(P(2500))}.`)}else{s.health=22;log('🏥 Foi parar no Hospital da Restauração pelo SUS. Saiu inteiro... mais ou menos.')}}
/* ================= BANCO ================= */
function scoreRate(){return jurosPorScore(s.bk.score)}
function rateFor(k){return jurosEmprestimo(k,s.bk.score)}
const parcela=(Pv,i,n)=>Math.round(Pv*i/(1-Math.pow(1+i,-n)));
function addLoan(k,label,parc,n,ref){s.bk.loans.push({id:s.uid++,k,n:label,parc,rest:n,atr:0,ref})}
const renda=()=>jobNet()+s.fronts*P(2000)+(s.barSocio?P(1500):0)+bizLuc();
function limPessoal(){if(s.bk.sujo)return 0;const p=s.bk.loans.filter(l=>l.k==='p').reduce((a,l)=>a+l.parc*l.rest,0);return Math.max(0,Math.floor(((renda()*8+P(1500))*s.bk.score/700-p)/100)*100)}
function processLoans(){
 const bk=s.bk;
 for(const l of [...bk.loans]){
  if(bk.conta>=l.parc){bk.conta-=l.parc;l.rest--;l.atr=0;bk.score=Math.min(1000,bk.score+5);
   if(l.rest<=0){bk.loans=bk.loans.filter(x=>x!==l);log(`🏦 Quitou: ${l.n}.`);bk.score=Math.min(1000,bk.score+30)}}
  else{
   l.atr++;if(l.atr<=4)l.parc=Math.round(l.parc*1.03);bk.score=Math.max(0,bk.score-40);log(`⚠️ Parcela de ${l.n} atrasou (${l.atr}x).`);
   if(l.atr>=3){
    if(l.k==='c'){const idx=s.cars.findIndex(c=>c.id===l.ref);if(idx>=0)removeCar(idx);bk.loans=bk.loans.filter(x=>x!==l);bk.score=Math.max(0,bk.score-100);log('🚨 O banco tomou o carro financiado.')}
    else if(l.k==='h'){if(s.houseOwned){s.house=0;s.houseOwned=false;s.stash={}}bk.loans=bk.loans.filter(x=>x!==l);bk.score=Math.max(0,bk.score-150);log('🚨 O banco tomou sua casa.')}
    else if(!bk.sujo){bk.sujo=true;log('🚫 Seu nome foi pro Serasa.')}
   }
  }
 }
 if(bk.sujo&&!bk.loans.some(l=>l.atr>=3)&&bk.score>=350&&bk.conta>=0){bk.sujo=false;log('✅ Seu nome saiu do Serasa.')}
}
function poupIn(){qtyModal('🐷 Aplicar na poupança',Math.floor(Math.max(0,s.bk.conta)),0,v=>{s.bk.conta-=v;s.bk.poup+=v;save();render()},'Aplicar')}
function poupOut(){qtyModal('🐷 Resgatar poupança',Math.floor(s.bk.poup),0,v=>{s.bk.poup-=v;s.bk.conta+=v;save();render()},'Resgatar')}
function cdbIn(){qtyModal('📈 Aplicar em CDB (trava 6 meses)',Math.floor(Math.max(0,s.bk.conta)),0,v=>{s.bk.conta-=v;s.bk.cdb+=v;s.bk.cdbLock=s.month+6;save();render()},'Aplicar')}
function cdbOut(){const early=s.month<s.bk.cdbLock;qtyModal(early?'📈 Resgatar CDB (multa 5%)':'📈 Resgatar CDB',Math.floor(s.bk.cdb),0,v=>{s.bk.cdb-=v;s.bk.conta+=early?Math.round(v*.95):v;save();render()},'Resgatar')}
function loanPessoal(){
 const lim=limPessoal();if(lim<500)return toast(s.bk.sujo?'Nome sujo, sem crédito':'Limite baixo. Tenha renda e score');
 qtyModal(`💳 Empréstimo pessoal (limite ${fmt(lim)})`,lim,0,v=>{const r=rateFor('p');
  showEvent({title:'💳 Escolha o prazo',text:`Valor: ${fmt(v)} · Taxa: ${pct(r)} ao mês. Parcela debitada da conta.`,choices:[...[6,12,24].map(n=>({t:`${n}x de ${fmt(parcela(v,r,n))} (total ${fmt(parcela(v,r,n)*n)})`,fn:()=>{s.bk.conta+=v;addLoan('p','Empréstimo pessoal',parcela(v,r,n),n);log(`💳 Pegou empréstimo de ${fmt(v)} em ${n}x.`)}})),{t:'Cancelar'}]});
 },'Simular');
}
function quitar(id){const l=s.bk.loans.find(x=>x.id===id);if(!l)return;const v=Math.round(l.parc*l.rest*.85);if(s.bk.conta<v)return toast(`Precisa de ${fmt(v)} na conta`);s.bk.conta-=v;s.bk.loans=s.bk.loans.filter(x=>x!==l);s.bk.score=Math.min(1000,s.bk.score+40);log(`✅ Quitou ${l.n} antecipado.`);save();render()}
/* ================= BENS ================= */
function addCar(i,hot){s.cars.push({id:s.uid++,i,seg:false,hot:!!hot});if(s.car<0)s.car=s.cars.length-1;if(!hot)log(`${CARS[i].e} Comprou ${CARS[i].n}!`);gainRep(Math.min(10,2+CARS[i].c/100000));unlock('cabeca','mecânico de confiança')}
function removeCar(idx){s.cars.splice(idx,1);if(s.car===idx)s.car=s.cars.length?0:-1;else if(s.car>idx)s.car--;trimInv()}
function trimInv(){let over=invCount()-cap();if(over<=0)return;for(const id of Object.keys(s.inv)){const q=Math.min(over,s.inv[id]);remInv(id,q);over-=q;if(over<=0)break}log('🎒 Perdeu mercadoria que não cabia mais.')}
function buyCar(i){
 const c=CARS[i],price=P(c.c),bk=s.bk,r=rateFor('c'),ent=Math.round(price*.2),fin=price-ent,can=!bk.sujo&&bk.score>=450&&bk.conta>=ent;
 showEvent({title:`${c.e} ${c.n}`,text:`Preço: ${fmt(price)} · Cabe ${c.cap} · Fuga +${Math.round(c.f*100)}%. Manutenção + seguro + combustível pesam no custo de vida.`,choices:[
  {t:'💵 À vista no dinheiro vivo',disabled:s.cash<price,fn:()=>{s.cash-=price;s.heat=clamp(s.heat+price/6000);addCar(i)}},
  {t:'🏦 À vista pela conta',disabled:bk.conta<price,fn:()=>{bk.conta-=price;addCar(i)}},
  {t:`📄 Financiar (entrada ${fmt(ent)})${can?'':' · score 450+, nome limpo'}`,disabled:!can,fn:()=>{showEvent({title:'🏦 Financiamento',text:`${fmt(fin)} a ${pct(r)} ao mês. 3 atrasos = banco toma o carro.`,choices:[...[24,48].map(n=>({t:`${n}x de ${fmt(parcela(fin,r,n))}`,fn:()=>{bk.conta-=ent;addCar(i);addLoan('c',`Financ. ${c.n}`,parcela(fin,r,n),n,s.cars[s.cars.length-1].id)}})),{t:'Cancelar'}]})}},
  {t:'Cancelar'}]});
}
function sellCar(idx){const c=s.cars[idx];if(s.bk.loans.some(l=>l.ref===c.id))return toast('Quite o financiamento');const v=Math.round(P(CARS[c.i].c)*(c.hot?.35:.7));s.cash+=v;log(`💸 Vendeu ${CARS[c.i].n} por ${fmt(v)}.`);removeCar(idx);save();render()}
function useCar(idx){s.car=idx;save();render()}
function toggleSeg(idx){s.cars[idx].seg=!s.cars[idx].seg;save();render()}
function moveHouse(i,how){
 const H=HOUSES[i],old=HOUSES[s.house],bk=s.bk;
 if(how==='rent'&&!H.rent||how==='buy'&&!H.buy)return;
 if(bk.loans.some(l=>l.k==='h'))return toast('Quite o financiamento da casa');
 const sellOld=()=>{if(s.houseOwned){const v=Math.round(P(old.buy)*.9);bk.conta+=v;log(`🏷️ Vendeu ${old.n} por ${fmt(v)}.`)}};
 const settle=()=>{s.house=i;if(cnt(s.stash)>H.stash){s.stash={};log('📦 Perdeu mercadoria na mudança.')}};
 if(how==='rent'){sellOld();s.houseOwned=false;settle();log(`🔑 Alugou ${H.n}.`);save();render();return}
 const price=P(H.buy),r=rateFor('h'),ent=Math.round(price*.2),fin=price-ent,can=!bk.sujo&&bk.score>=600&&renda()>0&&bk.conta>=ent;
 const done=()=>{sellOld();s.houseOwned=true;settle();gainRep(H.rep||2)};
 showEvent({title:`${H.e} ${H.n}`,text:`Preço: ${fmt(price)} · Esconderijo: ${H.stash} un. · Contas: ${fmt(P(H.bills))}/mês.`,choices:[
  {t:'💵 À vista no dinheiro vivo',disabled:s.cash<price,fn:()=>{s.cash-=price;s.heat=clamp(s.heat+price/6000);done();log(`🏠 Comprou ${H.n} em dinheiro vivo.`)}},
  {t:'🏦 À vista pela conta',disabled:bk.conta<price,fn:()=>{bk.conta-=price;done();log(`🏠 Comprou ${H.n}!`)}},
  {t:`📄 Financiar (entrada ${fmt(ent)})${can?'':' · score 600+, renda'}`,disabled:!can,fn:()=>{showEvent({title:'🏦 Financiamento imobiliário',text:`${fmt(fin)} a ${pct(r)} ao mês.`,choices:[...[60,120].map(n=>({t:`${n}x de ${fmt(parcela(fin,r,n))}`,fn:()=>{bk.conta-=ent;done();addLoan('h',`Financ. ${H.n}`,parcela(fin,r,n),n);log(`🏠 Financiou ${H.n}.`)}})),{t:'Cancelar'}]})}},
  {t:'Cancelar'}]});
}
function backHome(){if(s.bk.loans.some(l=>l.k==='h'))return toast('Quite o financiamento');if(s.houseOwned){s.bk.conta+=Math.round(P(HOUSES[s.house].buy)*.9)}s.house=0;s.houseOwned=false;if(cnt(s.stash)>HOUSES[0].stash)s.stash={};if(s.partner)s.partner.liveIn=false;log('🏚️ Voltou pra casa da família.');save();render()}
function buyMochila(){buyBag(Math.min(3,(s.bag||0)+1))}
function buyFront(){if(s.fronts>=5||s.cash<P(25000))return;s.cash-=P(25000);s.fronts++;gainRep(2);log(`🧽 Abriu um lava-jato de fachada (${s.fronts}).`);save();render()}

/* ================= ESTUDOS ================= */
const LIVRES=dados_trampo_estudos.LIVRES;
const TECS=dados_trampo_estudos.TECS;
const FACS=dados_trampo_estudos.FACS;
const CONCURSOS={pm:{n:'Polícia Militar de PE',e:'👮',req:()=>s.edu.medio&&!s.arrests&&s.health>=60,why:'médio, ficha limpa e saúde 60+'},gm:{n:'Guarda Municipal do Recife',e:'🛡️',req:()=>s.edu.medio&&!s.arrests,why:'médio e ficha limpa'},agente:{n:'Agente administrativo da Prefeitura',e:'🏛️',req:()=>s.edu.medio,why:'ensino médio'}};
function eduLevel(){const e=s.edu;return e.fac&&Object.keys(e.fac).length?'Superior':Object.keys(e.tec).length?'Técnico':e.medio?'Médio completo':'Médio incompleto'}
function trancar(){const e=s.edu;if(!e.cur)return;log(`📚 Trancou ${e.cur.n}.`);e.cur=null;save();render()}
function oab(){const e=s.edu;if(!e.fac.dir||e.oab)return;if(once('oab'))return toast('Próxima prova no mês que vem');mark('oab');if(Math.random()<.35+e.prep/300){e.oab=true;log('⚖️ Passou na OAB!');toast('⚖️ Aprovado na OAB!')}else log('📝 Reprovou na OAB. Tenta de novo.');save();render()}
/* ================= EMPREGOS ================= */
const BOSSF=dados_trampo_estudos.BOSSF;
const CAREERS={
 entregador:{n:'Entregador de app',e:'🛵',lv:['Entregador','Entregador Ouro','Entregador Diamante'],pay:[1700,2200,2900],boss:'O algoritmo do app',bf:'robot'},
 caixa:{n:'Supermercado',e:'🛒',lv:['Operador de caixa','Fiscal de caixa','Encarregado','Gerente de loja'],pay:[1650,2000,2900,5300],boss:'Seu Raimundo',bf:'m2',need:{2:'medio',3:'fac'}},
 frentista:{n:'Posto de gasolina',e:'⛽',lv:['Frentista','Chefe de pista','Gerente do posto'],pay:[1750,2300,3800],boss:'Dona Cleide',bf:'f2',need:{2:'medio'}},
 tele:{n:'Central de telemarketing',e:'🎧',lv:['Operador','Operador pleno','Monitor','Coordenador'],pay:[1600,1950,2800,4200],boss:'Rogério',bf:'m1',need:{2:'medio',3:'fac'}},
 vendedor:{n:'Loja no Shopping Recife',e:'🛍️',lv:['Vendedor','Vendedor sênior','Supervisor','Gerente da loja'],pay:[2100,2800,3900,5600],boss:'Dona Márcia',bf:'f1',need:{3:'medio'}},
 obra:{n:'Construção civil',e:'🧱',lv:['Ajudante','Pedreiro','Mestre de obras','Encarregado'],pay:[1800,2700,3900,5200],boss:'Seu Zé da obra',bf:'obra'},
 garcom:{n:'Restaurante em Boa Viagem',e:'🍽️',lv:['Garçom','Maître','Gerente de salão'],pay:[1900,2800,4300],boss:'Chef Ricardo',bf:'chef',need:{2:'medio'}},
 cozinha:{n:'Cozinha de restaurante',e:'🍳',lv:['Auxiliar de cozinha','Cozinheiro','Chef de cozinha'],pay:[1750,2600,4800],boss:'Chef Ricardo',bf:'chef',req:()=>s.edu.livre.cozinha,why:'curso de cozinha'},
 barbeiro:{n:'Barbearia',e:'💈',lv:['Barbeiro','Barbeiro top','Dono da barbearia'],pay:[1900,3300,6000],boss:'Mestre Naldo',bf:'m2',req:()=>s.edu.livre.barbeiro,why:'curso de barbeiro'},
 porteiro:{n:'Condomínio em Boa Viagem',e:'🏢',lv:['Porteiro','Zelador','Síndico profissional'],pay:[1750,2300,4200],boss:'Síndica Vera',bf:'f1',req:()=>!s.arrests,why:'ficha limpa',need:{2:'fac'}},
 motoapp:{n:'Motorista de app',e:'🚗',lv:['Motorista','Motorista Black'],pay:[2700,4400],boss:'O algoritmo do app',bf:'robot',req:()=>s.edu.livre.cnh&&s.cars.some(c=>!CARS[c.i].moto),why:'CNH e carro'},
 moto:{n:'Ponto de mototáxi',e:'🏍️',lv:['Mototaxista','Dono do ponto'],pay:[2300,3700],boss:'Associação do ponto',bf:'m2',req:()=>s.edu.livre.cnh&&s.cars.some(c=>CARS[c.i].moto),why:'CNH e moto'},
 vigilante:{n:'Empresa de vigilância',e:'🦺',lv:['Vigilante','Vigilante líder','Supervisor de segurança'],pay:[2600,3400,4900],boss:'Capitão Arruda',bf:'m1',req:()=>s.edu.livre.vigilante&&!s.arrests,why:'formação de vigilante e ficha limpa',need:{2:'medio'}},
 admin:{n:'Escritório no centro',e:'🗂️',lv:['Auxiliar administrativo','Assistente','Analista','Coordenador'],pay:[1900,2600,4300,7200],boss:'Fernanda',bf:'f1',req:()=>s.edu.medio&&s.edu.livre.info,why:'médio e informática',need:{2:'fac',3:'fac'}},
 logistica:{n:'Centro de distribuição',e:'📦',lv:['Técnico em logística','Analista de logística','Coordenador','Gerente de operações'],pay:[3300,4600,6600,9800],boss:'Fernanda',bf:'f1',req:()=>s.edu.tec.logistica,why:'técnico em logística',need:{2:'fac',3:'fac'}},
 sst:{n:'Indústria em Suape',e:'⛑️',lv:['Técnico de segurança','Técnico sênior','Coordenador de SST'],pay:[3600,4900,7400],boss:'Eng. Paulo',bf:'obra',req:()=>s.edu.tec.sst&&!s.arrests,why:'técnico em SST e ficha limpa',need:{2:'fac'}},
 eletricista:{n:'Manutenção industrial',e:'⚡',lv:['Eletricista','Eletricista industrial','Supervisor de manutenção'],pay:[2900,4300,7000],boss:'Eng. Paulo',bf:'obra',req:()=>s.edu.tec.eletro,why:'técnico em eletrotécnica'},
 tecenf:{n:'Hospital da Restauração',e:'🏥',lv:['Técnico de enfermagem','Técnico sênior'],pay:[2800,3500],boss:'Enfermeira-chefe Lúcia',bf:'doc',req:()=>s.edu.tec.enf,why:'técnico em enfermagem'},
 enfermeiro:{n:'Hospital',e:'🩺',lv:['Enfermeiro','Enfermeiro chefe','Coordenador de enfermagem'],pay:[5000,6800,9400],boss:'Dra. Patrícia',bf:'doc',req:()=>s.edu.fac.enf,why:'faculdade de enfermagem'},
 dev:{n:'Startup no Porto Digital',e:'💻',lv:['Estagiário dev','Dev júnior','Dev pleno','Dev sênior'],pay:[1800,4600,8300,13500],boss:'Renato (CTO)',bf:'m1',req:()=>s.edu.tec.ti||s.edu.fac.ti||(s.edu.cur&&s.edu.cur.k==='ti'),why:'técnico ou faculdade de TI',need:{3:'fac'}},
 professor:{n:'Escola estadual',e:'🧑‍🏫',lv:['Professor','Coordenador pedagógico','Diretor'],pay:[4700,6200,8800],boss:'Diretora Socorro',bf:'f2',req:()=>s.edu.fac.ped,why:'Pedagogia'},
 advogado:{n:'Escritório de advocacia',e:'⚖️',lv:['Advogado júnior','Advogado pleno','Sócio'],pay:[5200,9500,19000],boss:'Dr. Albuquerque',bf:'m1',req:()=>s.edu.fac.dir&&s.edu.oab,why:'Direito + OAB'},
 pm:{n:'Polícia Militar de PE',e:'👮',lv:['Soldado PM','Cabo','Sargento','Subtenente'],pay:[5300,6400,8000,9800],boss:'Tenente-coronel Ramos',bf:'pm',concurso:1},
 gm:{n:'Guarda Municipal do Recife',e:'🛡️',lv:['Guarda municipal','Guarda classe especial','Inspetor'],pay:[4300,5700,7200],boss:'Inspetor Carlos',bf:'pm',concurso:1},
 agente:{n:'Prefeitura do Recife',e:'🏛️',lv:['Agente administrativo','Chefe de setor','Diretor de departamento'],pay:[3900,5700,8500],boss:'Secretária Lívia',bf:'f1',concurso:1,need:{2:'fac'}}
};
const MATES=dados_trampo_estudos.MATES;
const mkMate=()=>{const n=pick(MATES);return{n,face:mkFace('mt'+n+Math.random())}};
const jobPay=()=>s.job?P(CAREERS[s.job.k].pay[s.job.lvl]*(1+s.job.bonus)):0;
const jobNet=()=>s.job?Math.round(jobPay()*(1-inssRate(jobPay()))):0;
const jobName=()=>s.job?CAREERS[s.job.k].lv[s.job.lvl]:'';
const bossFace=k=>mkFace('boss'+k,BOSSF[CAREERS[k].bf]);
function canApply(k){const C=CAREERS[k];if(C.concurso)return[false,'só por concurso'];if(C.req&&!C.req())return[false,C.why];return[true,'']}
function startJob(k){if(s.job)log(`🚪 Saiu de ${CAREERS[s.job.k].n}.`);s.job={k,lvl:0,perf:55,boss:50,col:50,m:0,lastPromo:0,bonus:0,vac:-12,mates:[mkMate(),mkMate()]};s.happy=clamp(s.happy+6);gainRep(.5);log(`🎉 Contratado! Agora você é ${CAREERS[k].lv[0]} em ${CAREERS[k].n}.`);save();render()}
function applyJob(k){
 if(once('job'))return toast('Já se candidatou esse mês');const[ok,why]=canApply(k);if(!ok)return toast(why);mark('job');
 const C=CAREERS[k],ch=.62+(s.edu.medio?.08:-.1)+(Object.keys(s.edu.fac).length?.1:0)-(s.arrests?.15:0)-(s.heat>60?.1:0);
 if(Math.random()<ch){startJob(k);showEvent({title:`${C.e} Contratado!`,face:bossFace(k),text:`${C.boss}: "Bem-vindo à ${C.n}! Começa segunda." Salário: ${fmt(P(C.pay[0]))} bruto/mês na conta.`,choices:[{t:'💪 Bora trabalhar'}]})}
 else{log(`📄 Fez entrevista em ${C.n} e não passou.`);toast('📄 Não passou na entrevista')}
 save();render();
}
function workAct(a){
 const J=s.job;if(!J)return;const C=CAREERS[J.k],k='w_'+a;
 if(a!=='quit'&&once(k))return toast('Já fez isso esse mês');
 switch(a){
  case'duro':J.perf=clamp(J.perf+12);s.health=clamp(s.health-2);s.happy=clamp(s.happy-2);log('💪 Ralou muito no trampo.');break;
  case'extra':{const v=Math.round(jobPay()*.25);s.bk.conta+=v;J.perf=clamp(J.perf+5);s.happy=clamp(s.happy-4);s.health=clamp(s.health-2);log(`⏰ Hora extra: +${fmt(v)} na conta.`);break}
  case'resenha':J.col=clamp(J.col+10);s.happy=clamp(s.happy+4);J.perf=clamp(J.perf-2);log('☕ Resenha boa com a galera.');if(Math.random()<.1)meet('no trabalho');break;
  case'saco':J.boss=clamp(J.boss+10);if(J.col>60&&Math.random()<.3){J.col=clamp(J.col-10);log('🙄 Te chamaram de puxa-saco.')}else log(`🍬 Puxou o saco de ${C.boss}.`);break;
  case'almoco':if(s.cash<P(60))return toast(liso());s.cash-=P(60);J.boss=clamp(J.boss+7);J.perf=clamp(J.perf+2);log(`🍝 Almoçou com ${C.boss}.`);break;
  case'ajudar':J.col=clamp(J.col+8);J.perf=clamp(J.perf+3);log(`🤝 Ajudou ${pick(J.mates).n} com uma tarefa.`);break;
  case'aumento':if(Math.random()<(J.perf+J.boss)/250){J.bonus=+(J.bonus+.1).toFixed(2);log(`💸 Aumento de 10%! Agora: ${fmt(jobPay())}.`)}else{J.boss=clamp(J.boss-8);log(`😬 ${C.boss} negou o aumento.`)}break;
  case'promo':{const nl=J.lvl+1,nd=C.need&&C.need[nl];
   if(nl>=C.lv.length)return toast('Você já tá no topo');
   if(nd==='medio'&&!s.edu.medio)return toast('Precisa de ensino médio');if(nd==='fac'&&!Object.keys(s.edu.fac).length)return toast('Precisa de faculdade');
   if(J.m-J.lastPromo<6)return toast('Precisa de 6 meses no cargo');if(J.perf<70)return toast('Precisa de desempenho 70+');
   if(Math.random()<(J.perf+J.boss)/200){J.lvl=nl;J.lastPromo=J.m;J.bonus=0;s.happy=clamp(s.happy+12);gainRep(2);log(`📈 PROMOVIDO! Agora você é ${C.lv[nl]}.`);showEvent({title:'📈 Promoção!',face:bossFace(J.k),text:`${C.boss}: "Merecido." Você agora é <b>${C.lv[nl]}</b>. Salário: ${fmt(jobPay())}/mês.`,choices:[{t:'🥳 Bora!'}]})}
   else{J.boss=clamp(J.boss-10);log('😔 Não rolou a promoção dessa vez.')}break}
  case'treino':if(s.cash<P(600))return toast(liso());s.cash-=P(600);J.perf=clamp(J.perf+8);J.boss=clamp(J.boss+3);log('📚 Fez curso interno da empresa.');break;
  case'falta':s.happy=clamp(s.happy+6);J.perf=clamp(J.perf-15);J.boss=clamp(J.boss-8);log('🤒 Pegou um atestado.');break;
  case'ferias':if(J.m-J.vac<12)return toast('Férias só a cada 12 meses');J.vac=J.m;s.happy=clamp(s.happy+20);s.health=clamp(s.health+8);s.heat=clamp(s.heat-5);s.bk.conta+=Math.round(jobPay()/3);log('🏖️ Férias + 1/3 de férias na conta.');break;
  case'quit':{const v=J.m>=12?Math.round(jobPay()*Math.min(3,J.m/12)):0;showEvent({title:'🚪 Pedir as contas?',face:bossFace(J.k),text:v?`Você recebe ${fmt(v)} de acerto.`:'Antes de 1 ano não tem acerto.',choices:[{t:'Pedir demissão',fn:()=>{s.bk.conta+=v;log(`🚪 Saiu de ${C.n}${v?` com ${fmt(v)} de acerto`:''}.`);s.job=null}},{t:'Ficar'}]});return}
 }
 mark(k);save();render();
}
function monthlyJob(){
 const J=s.job;if(!J)return;const bk=s.bk;
 bk.conta+=jobNet();bk.score=Math.min(1000,bk.score+2);J.m++;J.perf=clamp(J.perf+(55-J.perf)*.06-1);J.boss=clamp(J.boss+(50-J.boss)*.05);J.col=clamp(J.col+(50-J.col)*.05);
 if(s.month%12===11){bk.conta+=jobNet();log('🎁 Caiu o 13º salário na conta!')}
 if((J.k==='pm'||J.k==='gm')&&s.heat>75&&Math.random()<.15){log('🚨 A Corregedoria descobriu seu envolvimento com o crime. Expulso da PM!');s.job=null;s.pol.inv=clamp(s.pol.inv+30);return}
 if(J.perf<20){J.warn=(J.warn||0)+1;if(J.warn>=3&&Math.random()<(J.m>=12?.3:.5)){log(`📉 Demitido de ${CAREERS[J.k].n} depois de 3 advertências.`);s.job=null}else showEvent({title:`⚠️ Advertência no trampo (${J.warn}/3)`,face:bossFace(J.k),text:`${CAREERS[J.k].boss}: "Teu desempenho tá baixo. Com 3 advertências é rua." Usa "Ralar" e "Curso interno" pra subir.`,choices:[{t:'😬 Vou melhorar',fn:()=>{J.perf=clamp(J.perf+8)}}]})}else if(J.perf>=45&&J.warn)J.warn=Math.max(0,J.warn-1);
}
function workEvent(){
 const J=s.job,C=CAREERS[J.k],bf=bossFace(J.k),L=[
  ()=>({title:`🎯 ${C.boss} cobrando meta`,face:bf,text:'"O mês tá fechando e a meta tá longe. Vai dar ou não vai?"',choices:[{t:'💪 Virar a noite',fn:()=>{s.health=clamp(s.health-5);if(Math.random()<.55+J.perf/300){J.perf=clamp(J.perf+15);J.boss=clamp(J.boss+8);const b=Math.round(jobPay()*.2);s.bk.conta+=b;log(`🎯 Bateu a meta! Bônus de ${fmt(b)}.`)}else{J.perf=clamp(J.perf-5);log('😮‍💨 Não bateu a meta.')}}},{t:'🤷 Fazer o que dá',fn:()=>{J.boss=clamp(J.boss-5)}}]}),
  ()=>({title:`🙋 ${J.mates[0].n} pediu um favor`,face:J.mates[0].face,text:'"Cobre meu turno amanhã? Preciso levar meu filho no médico."',choices:[{t:'🤝 Cobrir',fn:()=>{J.col=clamp(J.col+12);s.happy=clamp(s.happy-3)}},{t:'Não dá',fn:()=>{J.col=clamp(J.col-6)}}]}),
  ()=>({title:'🎉 Confraternização da firma',text:`Churrasco e amigo secreto de ${fmt(P(50))}.`,choices:[{t:'🍖 Ir',disabled:s.cash<P(50),fn:()=>{s.cash-=P(50);J.col=clamp(J.col+10);J.boss=clamp(J.boss+4);s.happy=clamp(s.happy+6);if(Math.random()<.25)meet('na confraternização da firma')}},{t:'Ficar em casa',fn:()=>{J.col=clamp(J.col-4)}}]}),
  ()=>({title:'😤 Cliente grosseiro',text:'Chegou gritando e xingando todo mundo.',choices:[{t:'🧘 Respirar e resolver',fn:()=>{J.perf=clamp(J.perf+6);J.boss=clamp(J.boss+3)}},{t:'🗣️ Responder à altura',fn:()=>{J.perf=clamp(J.perf-10);J.boss=clamp(J.boss-10);s.happy=clamp(s.happy+3)}}]}),
  ()=>J.perf<25&&J.m>=3&&({title:'📉 Corte na empresa',face:bf,text:'Tão demitindo e seu desempenho tá baixo.',choices:[{t:'🙏 Implorar',fn:()=>{if(Math.random()<.45+J.boss/150){J.perf=clamp(J.perf+12);log('🙏 Escapou do corte.')}else{J.warn=(J.warn||0)+1;J.perf=clamp(J.perf+5);log(`⚠️ Escapou do corte, mas levou advertência (${J.warn}/3).`)}}},{t:'💼 Pegar o acerto',fn:()=>{const v=Math.round(jobPay()*Math.max(.5,Math.min(3,J.m/12)));s.bk.conta+=v;log(`📦 Saiu no corte com ${fmt(v)}.`);s.job=null}}]}),
  ()=>s.heat>40&&({title:`👀 ${J.mates[1].n} desconfiado`,face:J.mates[1].face,text:'Tão comentando no trampo que você anda com gente errada.',choices:[{t:'😇 Negar tudo',fn:()=>{if(Math.random()>.6){J.boss=clamp(J.boss-15);log('😬 O chefe ficou sabendo dos boatos.')}}},{t:'🤝 Chamar pra conversar',fn:()=>{J.col=clamp(J.col+5)}}]}),
  ()=>({title:'🏆 Funcionário do mês',text:'Tá rolando votação.',choices:[{t:'📣 Fazer campanha',fn:()=>{if(Math.random()<(J.col+J.perf)/220){J.boss=clamp(J.boss+10);s.happy=clamp(s.happy+8);s.bk.conta+=P(300);gainRep(1);log('🏆 Funcionário do mês!')}else log('🥈 Ficou em segundo.')}},{t:'Nem ligo'}]}),
  ()=>({title:'📚 Treinamento no sábado',text:'Obrigatório.',choices:[{t:'✍️ Prestar atenção',fn:()=>{J.perf=clamp(J.perf+8);s.happy=clamp(s.happy-3)}},{t:'😴 Dormir',fn:()=>{J.boss=clamp(J.boss-6)}}]})
 ];
 const pool=L.map(f=>f()).filter(Boolean);if(pool.length)showEvent(pick(pool));
}

/* ================= POLÍCIA ================= */
const PRISONS=dados_policia_cadeia.PRISONS;
const copFace=()=>mkFace('cop'+Math.random(),{g:Math.random()<.85?'m':'f',acc:['copcap','cop'],mo:pick([1,2]),brow:1});
function monthlyPolice(){
 const p=s.pol,before=p.inv;
 let d=s.heat/45+s.bocas.length*.35*(1-blindPct()/100)+(s.crew.length>4?.6:0)+(s.rep>50?.4:0)-(s.heat<20?3:0)-(s.arrego?2:0)-(s.lawyer?1:0)-1;
 p.inv=clamp(p.inv+d);
 if(before<60&&p.inv>=60){log('🔎 A polícia civil tá montando um inquérito contra você.');if(s.npcs.sgt.known&&s.npcs.sgt.rel>=30)showEvent({title:'👮 Recado do Sargento Lima',face:s.npcs.sgt.face,text:'"Ô, se liga. O Delegado Moura tá com seu nome na mesa. Se continuar nesse ritmo, vai ter operação."',choices:[{t:'Valeu, Sargento'}]})}
 if(p.inv>=100&&!s.prison){if(!chainFall())operacao()}
 if(s.wanted>s.month&&Math.random()<.15)policeEvent();
}
function operacao(){
 const d=s.npcs.delegado,v=P(30000);s.pol.inv=60;
 showEvent({title:'🚔 OPERAÇÃO DA POLÍCIA CIVIL',face:d.face,text:`5 da manhã. O Delegado Moura chegou com mandado de prisão e uma equipe na porta da ${HOUSES[s.house].n.toLowerCase()}.`,choices:[
  {t:'🏃 Fugir pelos fundos',fn:()=>{if(Math.random()<.35+carFuga()+(hup().blind?.25:0)+(hup().seg?.1:0)){s.wanted=s.month+6;s.heat=clamp(s.heat+20);log('🏃 Fugiu da operação! Agora você é foragido por uns meses.');feed(`🚔 Alvo de operação foge em ${pl().n}.`)}else{log('🚓 Te pegaram no muro.');arrest(1.3,'operação')}}},
  {t:`💼 Acordo com o delegado (${fmt(v)})`,disabled:s.cash<v||d.rel<40,fn:()=>{s.cash-=v;if(Math.random()<.5+d.rel/200){s.pol.inv=20;rel('delegado',-10);log('💼 O delegado "não te encontrou em casa".')}else{log('😳 O delegado recusou o acordo.');arrest(1.5,'operação')}}},
  {t:'🙌 Se entregar',fn:()=>{gainRep(2);arrest(.8,'operação')}},
  {t:'🔫 Resistir',lethal:1,fn:()=>startCombat({title:'🔫 Resistindo à operação',lethal:1,deadly:1,canFlee:true,enemies:[cop(),cop(),cop(),cop()],onWin:()=>{s.wanted=s.month+12;s.heat=100;gainRep(10);log('🔫 Resistiu à operação e escapou. Agora é o mais procurado.');feed(`🔫 Tiroteio em operação policial. Suspeito foge.`)},onLose:()=>arrest(2.5,'resistência'),onFlee:()=>{s.wanted=s.month+8;s.heat=clamp(s.heat+30);log('🏃 Escapou no meio do tiroteio.')}})}
 ]});
}
function policeEvent(){
 const carrying=invCount()>0,sv=val(s.inv),armed=s.weapon>0,Pi=s.place,cf=copFace();
 const bribe=Math.max(P(500),Math.round((s.heat*80+sv*.18+(armed?1500:0))/100)*100);
 const k=Math.max(1,Math.round(effPol(Pi)/2));
 unlock('sgt','PM que faz vista grossa');
 const ch=[
  {t:`🏃 Correr${car()?' de '+car().n:''}`,fn:()=>{if(Math.random()<.38+s.health/300+carFuga()){s.heat=clamp(s.heat+8);log('🏃 Correu e despistou os homi!')}else{log('🚓 Tentou fugir e foi pego.');arrest(1.5,'blitz')}}},
  {t:`🤫 Desenrolar (${fmt(bribe)})`,disabled:s.cash<bribe,fn:()=>{s.cash-=bribe;s.heat=clamp(s.heat-10);rel('sgt',3);log(`🤫 Desenrolou com ${fmt(bribe)}.`)}},
  {t:'😐 Ficar na moral',fn:()=>{if(!carrying&&(!armed||armedOk())){if(armed)log('🪪 Mostrou o porte da arma. Tá liberado.');s.heat=clamp(s.heat-5);log('👮 Revistaram, não acharam nada.')}else if(Math.random()<(carObj()&&carObj().ff&&!armed?.65:armed?.2:.38))log('😮‍💨 Revistaram e não acharam nada. Ufa!');else arrest(1,'blitz')}}
 ];
 if(s.npcs.sgt.known&&s.npcs.sgt.rel>=35&&!once('sgtcall'))ch.splice(1,0,{t:'📞 Ligar pro Sargento Lima',fn:()=>{mark('sgtcall');if(Math.random()<.85){rel('sgt',-3);log('📞 O Sargento ligou pro colega e te liberaram.')}else{log('📞 O Sargento não atendeu.');if(Math.random()<.5)arrest(1,'blitz');else log('😮‍💨 Liberaram depois de um sermão.')}}});
 if(isCop())ch.unshift({t:'🪪 Mostrar a funcional',fn:()=>{if(!carrying||Math.random()<.85){s.heat=clamp(s.heat-5);log('🪪 Mostrou a funcional. "Foi mal, parceiro." Te liberaram.')}else{log('😳 Era a Corregedoria. Te enquadraram.');arrest(1.3,'flagrante de policial')}}});
 if(s.job&&!armed&&!isCop())ch.splice(1,0,{t:'🪪 Mostrar a carteira de trabalho',fn:()=>{if(Math.random()<(carrying?.45:.9)){s.heat=clamp(s.heat-3);log('🪪 Viram que tu é trabalhador e liberaram.')}else arrest(1,'blitz')}});
 if(armed)ch.push({lethal:1,t:`🔫 Trocar tiro (${k} PMs)`,fn:()=>startCombat({title:'🔫 Tiroteio com a PM',lethal:1,deadly:1,enemies:Array.from({length:k},cop),intro:'Você puxou a arma. Os PMs abriram fogo!',
  onWin:()=>{s.heat=clamp(s.heat+40);gainRep(8);s.pol.inv=clamp(s.pol.inv+20);log('🔫 Trocou tiro com a polícia e escapou.');feed(`🔫 Tiroteio com a PM em ${PLACES[Pi].n}. Suspeito fugiu.`)},
  onLose:()=>{log('🔫 Perdeu o confronto com a polícia.');arrest(2.5,'troca de tiro')},onFlee:()=>{s.heat=clamp(s.heat+25);log('🏃 Fugiu no meio do tiroteio.')}})});
 showEvent({title:s.wanted>s.month?'🚨 Te reconheceram!':'🚨 Enquadro!',face:cf,text:`${s.wanted>s.month?'Você tá foragido e uma viatura te reconheceu':'A PM te parou'} em ${PLACES[Pi].n}. ${carrying?`Você tá com ${invCount()} unidades`:'Sua mochila tá limpa'}${armed?` e um(a) ${WEAP[s.weapon].n}`:''}.`,choices:ch});
}
/* ================= CADEIA ================= */
function prisonAct(a){
 const p=s.prison;if(!p)return;const k='pr_'+a;
 if(!['passar','cumprir'].includes(a)&&once(k))return toast('Já fez isso esse mês');
 switch(a){
  case'work':p.work++;s.bk.conta+=P(150);if(p.work%3===0&&p.left>1){p.left--;log('🔨 Remição: -1 mês de pena pelo trabalho.')}else log(`🔨 Trabalhou na oficina (+${fmt(P(150))} de pecúlio).`);break;
  case'study':p.study++;if(!s.edu.medio){s.edu.ejaP=(s.edu.ejaP||0)+1;if(s.edu.ejaP>=6){s.edu.medio=true;log('🎓 Concluiu o ensino médio estudando na cadeia!')}}if(p.study%3===0&&p.left>1){p.left--;log('📚 Remição: -1 mês de pena pelo estudo.')}else log('📚 Estudou na escola da cadeia.');break;
  case'gym':s.health=clamp(s.health+7);log('💪 Malhou no pátio.');break;
  case'cards':if(s.cash<P(100))return toast(liso());if(Math.random()<.48){s.cash+=P(100);p.prep+=1;log('🃏 Ganhou no baralho.')}else{s.cash-=P(100);log('🃏 Perdeu no baralho.')}break;
  case'call':s.fam.forEach(f=>{if(!f.dead)f.rel=clamp(f.rel+4)});if(s.partner)s.partner.rel=clamp(s.partner.rel+6);s.happy=clamp(s.happy+6);log('📞 Ligou pra família do orelhão.');break;
  case'cantina':if(s.cash<P(100))return toast(liso());s.cash-=P(100);s.happy=clamp(s.happy+5);log('🛒 Comprou umas coisas na cantina.');break;
  case'pateo':startCombat({title:'👊 Briga no pátio',allies:false,enemies:[{f:mkFace('preso'+Math.random(),{g:'m',acc:['stripes'],mo:2,brow:1}),n:'Preso folgado',hp:30,atk:[4,10],acc:.55}],intro:'Um cara folgado veio tirar onda com você na frente de todo mundo.',onWin:()=>{p.prep+=12;gainRep(3);log('👊 Ganhou a briga no pátio. Agora te respeitam lá dentro.')},onLose:()=>{p.prep=Math.max(0,p.prep-5);log('🩸 Apanhou no pátio.')}});mark(k);drawEvent();return;
  case'recurso':{const v=P(5000);if(s.cash+Math.max(0,s.bk.conta)<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);if(Math.random()<.35+s.npcs.adv.rel/200){const cut=Math.ceil(p.left*.3);p.left=Math.max(1,p.left-cut);rel('adv',5);log(`⚖️ O recurso deu certo! -${cut} meses de pena.`);toast('⚖️ Recurso aceito!')}else log('⚖️ O juiz negou o recurso.');break;}
  case'passar':prisonMonth();return;
  case'cumprir':{let g=0;while(s.prison&&s.alive&&g++<400){['work','study','gym'].forEach(x=>{if(!once('pr_'+x)){if(x==='work'){p.work++;if(p.work%3===0&&p.left>1)p.left--}if(x==='study'){p.study++;if(p.study%3===0&&p.left>1)p.left--}if(x==='gym')s.health=clamp(s.health+3);mark('pr_'+x)}});prisonMonth(true)}return;}
 }
 mark(k);save();render();
}
function prisonSide(g){const p=s.prison;if(!p||p.side)return;p.side=g;s.gangRel[g]=clamp(s.gangRel[g]+20,-100);for(const o in s.gangRel)if(o!==g)s.gangRel[o]=clamp(s.gangRel[o]-8,-100);p.prep+=10;log(`🤝 Fechou com a ${GANGS[g].n} dentro da cadeia.`);sheetFn=null;save();render()}
function prisonMonth(quiet){
 const p=s.prison;if(!p)return;
 monthTick(true);if(!s.alive){save();render();return}
 p.left--;p.m++;if(p.vip){if(avail()>=P(3000)){payAny(P(3000));s.health=clamp(s.health+4);s.happy=clamp(s.happy+5)}else{p.vip=false;log('🛏️ Sem grana pra regalia.')}}
 if(p.cel&&Math.random()<.1){p.cel=false;p.left++;log('🔦 Acharam teu celular na revista. +1 mês.')}
 if(p.left<=0)return release();
 if(!quiet&&Math.random()<(p.vip?.25:.45))prisonEvent();
 save();render();
}
function prisonEvent(){
 const p=s.prison,L=[
  ()=>({title:'🔦 Revista na cela',text:'Os agentes entraram de madrugada revirando tudo.',choices:[{t:'Ficar quieto',fn:()=>{if(Math.random()<.3){p.left+=1;log('🔦 Acharam coisa errada na cela. +1 mês de pena.')}else log('🔦 Revista passou.')}}]}),
  ()=>({title:'😠 Ameaça no pavilhão',face:mkFace('amz'+Math.random(),{g:'m',acc:['stripes'],brow:1,mo:2}),text:'Um preso de outra facção disse que você tá devendo respeito.',choices:[{t:'👊 Encarar',fn:()=>startCombat({title:'😠 Acerto de contas no pavilhão',allies:false,enemies:[{f:mkFace('a'+Math.random(),{g:'m',acc:['stripes'],brow:1}),n:'Preso rival',hp:34,atk:[5,12],acc:.55}],onWin:()=>{p.prep+=10;gainRep(2)},onLose:()=>{p.prep=Math.max(0,p.prep-5)}})},{t:p.side?`🛡️ Pedir proteção da ${GANGS[p.side].s}`:'🙇 Baixar a cabeça',fn:()=>{if(p.side){s.gangRel[p.side]=clamp(s.gangRel[p.side]-3,-100);log('🛡️ Sua facção resolveu pra você.')}else{p.prep=Math.max(0,p.prep-6);s.happy=clamp(s.happy-5)}}}]}),
  ()=>({title:'🔥 Rebelião!',text:'Os presos tomaram o pavilhão e tão queimando colchão.',choices:[{t:'🛏️ Ficar na cela',fn:()=>log('🔥 Ficou na sua durante a rebelião.')},{t:'✊ Participar',fn:()=>{if(Math.random()<.5){p.prep+=15;gainRep(4);log('✊ Participou da rebelião e ganhou moral.')}else{p.left+=ri(3,6);s.health=clamp(s.health-15);log('🚨 Te identificaram na rebelião. Pena aumentou.')}}}]}),
  ()=>s.fam.some(f=>!f.dead&&f.rel>=60)&&({title:'👵 Dia de visita',face:s.fam.find(f=>!f.dead&&f.rel>=60).face,text:`${s.fam.find(f=>!f.dead&&f.rel>=60).n} veio te visitar e trouxe comida.`,choices:[{t:'🥹 Abraçar',fn:()=>{s.happy=clamp(s.happy+12);s.fam.find(f=>!f.dead&&f.rel>=60).rel+=3}}]}),
  ()=>s.partner&&({title:`💌 Carta de ${s.partner.n}`,face:s.partner.face,text:s.partner.rel>50?'"Tô te esperando. Força aí."':'"Não sei se vou aguentar esperar..."',choices:[{t:'✍️ Responder com carinho',fn:()=>{if(s.partner)s.partner.rel=clamp(s.partner.rel+8)}}]}),
  ()=>p.prep>=30&&({title:'🕳️ Plano de fuga',text:'Uns caras tão cavando um túnel e te chamaram. É arriscado demais.',choices:[{lethal:1,t:'🏃 Fugir junto',fn:()=>{if(Math.random()<.18){s.prison=null;s.wanted=s.month+12;s.heat=90;log('🕳️ FUGIU DA CADEIA! Agora é foragido.');feed(`🕳️ Fuga em massa do ${p.place}.`);showEvent({title:'🕳️ Você fugiu!',face:myFace(),text:'Tá livre, mas foragido. Qualquer blitz pode te levar de volta com pena maior.',choices:[{t:'🏃 Sumir no mundo'}]})}else{p.left+=12;s.health=clamp(s.health-20);log('🚨 A fuga deu errado. +12 meses de pena.')}}},{t:'Ficar na minha'}]}),
  ()=>({title:'🍲 Comida estragada',text:'A quentinha veio azeda de novo.',choices:[{t:'Comer assim mesmo',fn:()=>{s.health=clamp(s.health-6)}},{t:`Comprar na cantina (${fmt(P(80))})`,disabled:s.cash<P(80),fn:()=>{s.cash-=P(80)}}]})
 ];
 const pool=L.map(f=>f()).filter(Boolean);if(pool.length)showEvent(pick(pool));
}
function release(){
 const p=s.prison;s.prison=null;s.heat=0;s.fAtRel=s.fightsT||0;s.kAtRel=s.kills||0;if(s.cond>s.month)log(`⚠️ Em condicional até ${MESES[s.cond%12]}: se rodar de novo, a pena vem dobrada.`);s.pol.inv=Math.max(0,s.pol.inv-60);
 gainRep(Math.min(20,p.total/2)+p.prep/10);
 if(s.partner&&s.partner.rel<40&&!s.partner.married){log(`💔 ${s.partner.n} não te esperou.`);s.partner=null}
 s.crew.filter(c=>c.loy<35&&!c.biel).forEach(c=>{s.crew=s.crew.filter(x=>x!==c);log(`🚶 ${c.n} largou a equipe enquanto você tava preso.`)});
 newPrices();log(`🚪 Saiu da cadeia aos ${s.age} anos.`);
 showEvent({title:'🚪 Liberdade!',face:myFace(),text:`Depois de ${p.total-0} meses (com remição), você saiu do ${p.place}. A rua te respeita mais agora. Hora de recomeçar.`,choices:[{t:'🌅 Bora'}]});
 save();render();
}

/* ================= COMBATE ================= */
const thug=l=>({f:mkFace('t'+Math.random(),{g:'m',mo:pick([1,2,3]),brow:Math.random()<.6?1:0,acc:Math.random()<.5?[pick(['cap','bandana','chain'])]:[]}),n:pick(['Bandido','Capanga','Vapor armado','Olheiro','Assaltante']),hp:16+l*7,atk:[3+l*2,8+l*3],acc:.45+l*.04});
const gangSol=g=>({f:mkFace('g'+g+Math.random(),{g:'m',mo:pick([1,2]),brow:1,acc:Math.random()<.5?['bandana']:['cap'],sh:pick([1,6,9])}),n:`Soldado ${GANGS[g].s}`,hp:28+Math.round(GANGS[g].pow/8),atk:[8,16],acc:.56});
const cop=()=>({f:copFace(),n:'PM',hp:30,atk:[7,14],acc:.55});
const bossOf=g=>({f:mkFace('boss'+g,GANGS[g].bf),n:`${GANGS[g].boss} (chefe)`,hp:150,atk:[14,26],acc:.65,boss:1});
const rivalOf=g=>pick(liveGangs().filter(x=>x!==g).concat(liveGangs().length>1?[]:[g]));
function power(){const es=escolta().slice(0,6);return Math.round(10+WEAP[s.weapon].p+es.reduce((a,c)=>a+mPow(c),0)+s.health/10+(s.member?15+s.rank*5+(s.func==='cont'?10:0):0)+VESTS[s.vest].r*20+(affFighter()?15:0)+(typeof perk==='function'&&perk('segvip')?10:0)+(typeof isCop==='function'&&isCop()?12:0))}
const chance=e=>Math.round(power()/(power()+e)*100);
function fight(enemy,lo=20,hi=45){const win=Math.random()<power()/(power()+enemy);const dm=Math.round((win?ri(0,15):ri(lo,hi))*(1-VESTS[s.vest].r));s.health=clamp(s.health-dm);return{win,dm}}
function startCombat(o){
 const es=o.allies===false?[]:(o.squad?o.squad.slice():[...escolta(),...(o.extra||[])]).filter(c=>(c.hp??100)>15).slice(0,8);
 combat={title:o.title,lethal:!!o.lethal,deadly:!!o.deadly,canFlee:o.canFlee!==false,onWin:o.onWin,onLose:o.onLose,onFlee:o.onFlee,
  en:o.enemies.map(e=>({...e,max:e.hp})),log:[o.intro||'A treta começou!'],round:1,cover:false,aim:false,cd:0,hits:null,
  allies:es.map(c=>c.id),all0:es.map(c=>c.id),aff:o.allies===false||!affFighter()?null:s.aff.n,allyG:o.allies===false?null:(Object.keys(s.ally||{}).find(g=>s.ally[g]&&!s.deadG[g])||null)};
}
const alive=()=>combat.en.filter(e=>e.hp>0);
const allyM=()=>combat.allies.map(memb).filter(c=>c&&(c.hp??100)>0);

/* ================= EVENTOS / MODAL ================= */
function openSheet(fn){sheetFn=fn;drawEvent()}
function closeSheet(){sheetFn=null;drawEvent()}
function drawEvent(){
 const ov=$('#ov');
 if(!s||!s.alive){queue=[];combat=null;sheetFn=null;if(ov)ov.classList.remove('on');return}
 if(!ov)return;
 if(combat)return drawCombat();
 const ev=queue[0];
 if(ev){
  const m=ev.title.match(/^([\p{Extended_Pictographic}‍️\p{Emoji_Modifier}]+)\s*(.*)$/u);
  const tt=m?m[2]:ev.title,ic=ev.face?face(ev.face,70):`<div class="av" style="width:66px;height:66px;font-size:36px;background:radial-gradient(circle at 30% 25%,#54a0ff,#2a2f45)">${m?m[1]:'❔'}</div>`;
  $('#md').innerHTML=`<div class="evh">${ic}<h2>${ev.face&&m?m[1]+' ':''}${tt}</h2></div><p>${ev.text}</p><div class="ch">${ev.choices.map((c,i)=>`<button class="${i?'alt':''} ${c.lethal?'risk':''}" style="animation-delay:${i*.05}s" ${c.disabled?'disabled':''} onclick="choose(${i})">${c.t}</button>`).join('')}</div>`;
  ov.classList.add('on');return;
 }
 if(sheetFn){const h=sheetFn();if(!sheetFn||!h){sheetFn=null;ov.classList.remove('on');return}$('#md').innerHTML=`<button class="sheet-x" onclick="closeSheet()">✕</button>${h}`;ov.classList.add('on');return}
 ov.classList.remove('on');
}
function choose(i){
 const ev=queue[0];if(!ev||combat)return;const c=ev.choices[i];if(!c||c.disabled)return;
 queue.shift();if(c.fn){try{c.fn()}catch(e){if(typeof window==='undefined')throw e;console.error(e)}}
 if(s&&s.alive&&s.health<=0&&!combat){if(c.lethal&&Math.random()<.5)die('violencia');else hospital()}
 save();render();drawEvent();
}
function pickEv(list){const pool=list.map(f=>f()).filter(Boolean);if(pool.length)showEvent(pick(pool))}
const DEATH=dados_policia_cadeia.DEATH;
function die(cause){s.alive=false;s.cause=cause;log(`🪦 ${DEATH[cause]}`)}
/* ---------- eventos fixos ---------- */
function agiotaEvent(){
 const d=s.agi.debt,n=s.npcs.barbosa;
 showEvent({title:`💀 Cobradores de ${n.n}`,face:mkFace('cob'+Math.random(),{g:'m',bd:2,brow:1,mo:2,acc:['chain']}),text:`Dois brutamontes vieram cobrar. Você deve ${fmt(d)} (${pct(agiRate())} ao mês).`,choices:[
  {t:`💵 Pagar tudo (${fmt(d)})`,disabled:avail()<d,fn:()=>{payAny(d);s.agi.debt=0;rel('barbosa',10);gainRep(3);log('✅ Quitou a dívida com o agiota.')}},
  {t:`💵 Pagar metade`,disabled:avail()<d/2,fn:()=>{const h=Math.round(d/2);payAny(h);s.agi.debt-=h}},
  {t:'🙏 Pedir mais prazo',fn:()=>{if(Math.random()<.3+n.rel/250)log('😅 Deram mais um tempo.');else{const dm=ri(12,28);s.health=clamp(s.health-dm);log(`🩸 Apanhou dos cobradores (-${dm}).`)}}},
  {t:'👊 Partir pra cima',fn:()=>startCombat({title:'👊 Treta com os cobradores',enemies:[thug(2),thug(2)],onWin:()=>{gainRep(6);rel('barbosa',-30);log('👊 Botou os cobradores pra correr.')},onLose:()=>{s.agi.debt=Math.round(s.agi.debt*1.2);log('🩸 Apanhou e a dívida subiu 20%.')}})}]});
}
function agiotaSeize(){
 const n=s.npcs.barbosa;let took=s.cash+Math.max(0,s.bk.conta);s.cash=0;if(s.bk.conta>0)s.bk.conta=0;
 s.cars.filter(c=>!s.bk.loans.some(l=>l.ref===c.id)).forEach(c=>took+=P(CARS[c.i].c)*.5);
 s.cars=s.cars.filter(c=>s.bk.loans.some(l=>l.ref===c.id));s.car=s.cars.length?0:-1;
 s.agi.debt=Math.max(0,Math.round(s.agi.debt-took));if(s.agi.debt>P(20000))s.agi.debt=P(20000);
 const d=ri(25,45);s.health=clamp(s.health-d);rel('barbosa',-20);
 log(`💀 ${n.n} perdeu a paciência: levaram ${fmt(took)} e te espancaram (-${d}).`);
 if(s.health<=0)hospital();
}
function galegoEvent(){showEvent({title:'📦 Galego quer o dele',face:s.npcs.galego.face,text:`O fiado venceu. Você deve ${fmt(s.galDebt)}.`,choices:[{t:'💵 Pagar',disabled:s.cash<s.galDebt,fn:()=>{s.cash-=s.galDebt;s.galDebt=0;rel('galego',5)}},{t:'Enrolar',fn:()=>{rel('galego',-20);s.galDebt=Math.round(s.galDebt*1.2);if(Math.random()<.5){const d=ri(15,30);s.health=clamp(s.health-d);log(`🩸 Os meninos do Galego te deram um corretivo (-${d}).`)}}}]})}
function raidEvent(){
 if(hup().cofre&&Math.random()<.5){log('🔒 A polícia revirou a casa mas não achou o cofre.');s.heat=clamp(s.heat+5);return}const v=val(s.stash);
 showEvent({title:'🚔 Batida na sua casa!',face:copFace(),text:`A polícia invadiu ${HOUSES[s.house].n} e achou seu esconderijo (${cnt(s.stash)} unidades).`,choices:[
  {t:`🤫 Desenrolar (${fmt(v*.5+P(2000))})`,disabled:s.cash<v*.5+P(2000),fn:()=>{s.cash-=Math.round(v*.5+P(2000));s.stash={};log('🤫 Pagou pros homi levarem só a mercadoria.')}},
  {t:'😔 Assumir',fn:()=>{s.stash={};s.pol.inv=clamp(s.pol.inv+10);if(v>P(20000))arrest(.8,'flagrante em casa');else{s.heat=clamp(s.heat+10);log('🚔 Levaram a mercadoria do esconderijo.')}}}]});
}
function x9Found(){
 s.x9=false;for(const g in s.gangRel)s.gangRel[g]=clamp(s.gangRel[g]-50,-100);
 if(s.member){log(`🐀 Descobriram que você é X9. Foi expulso da ${GANGS[s.member].n}.`);s.member=null;s.rank=0}
 const g=pick(liveGangs().length?liveGangs():['CM']);
 showEvent({title:'🐀 Descobriram que você é X9',text:'A rua toda sabe. Tem gente vindo atrás de você.',choices:[
  {t:'😤 Encarar',lethal:1,fn:()=>startCombat({title:'🐀 Cobrança do X9',lethal:1,enemies:[gangSol(g),gangSol(g),gangSol(g)],onWin:()=>{gainRep(5)}})},
  {t:`🏃 Sumir uns meses (${fmt(P(3000))})`,disabled:s.cash<P(3000),fn:()=>{s.cash-=P(3000);gainRep(-10)}}]});
}
function retaliation(i,g,w){
 g=g||pick(liveGangs().filter(x=>!s.ally[x]));if(!g)return;const rf=(w&&w.reinf)||0;
 const gd=guards(i),k=Math.max(1,2+Math.ceil(PLACES[i].dg/2)-Math.floor(rf/2));
 if((gd.length||rf)&&gd.reduce((a,c)=>a+mPow(c),0)+rf*35>k*30&&Math.random()<.75){gd.forEach(c=>{c.fights=(c.fights||0)+1;c.loy=clamp(c.loy+3)});gainRep(5);log(`🛡️ Seus guardas seguraram ${PLACES[i].n} sozinhos contra a ${GANGS[g].n}.`);feed(`🛡️ ${s.bonde.n} repele ataque em ${PLACES[i].n}.`);return}
 showEvent({title:`⚔️ Ataque em ${PLACES[i].n}`,face:mkFace('boss'+g,GANGS[g].bf),text:`${GANGS[g].boss} mandou ${k} soldados da ${GANGS[g].n} tomar ${PLACES[i].n} do seu bonde.${rf?' Teus matadores já seguraram parte deles.':''}`,choices:[
  {lethal:1,t:`🛡️ Defender${guards(i).length?` (+${guards(i).length} de guarda)`:''}`,fn:()=>{invadeAnim(PLACES[i].n,GANGS[g].s);startCombat({title:`🛡️ Defendendo ${PLACES[i].n}`,lethal:1,extra:guards(i),enemies:Array.from({length:k},()=>gangSol(g)),onWin:()=>{gainRep(8);s.gangRel[g]=clamp(s.gangRel[g]-15,-100);feed(`🛡️ ${s.bonde.n} segurou ${PLACES[i].n} contra a ${GANGS[g].n}.`)},onLose:()=>{s.terr[i]=g;bocaHostile(i);log(`🏳️ Perdeu ${PLACES[i].n} pra ${GANGS[g].n}.`)}})}},
  {t:`💸 Pagar pra recuar (${fmt(negCost(g))})`,disabled:avail()<negCost(g),fn:()=>{payAny(negCost(g));s.truce[g]=s.month+3;log(`💸 Pagou a ${GANGS[g].s} pra largar ${PLACES[i].n}.`)}},
  {t:'🏳️ Abandonar o bairro',fn:()=>{s.terr[i]=g;bocaHostile(i);gainRep(-6)}}]});
}
const EV_CARNAVAL=()=>({title:'🎭 Carnaval!',text:'Olinda e Recife Antigo lotados. Loló, bala e doce valendo ouro.',choices:[
 {t:`🎉 Curtir o Galo da Madrugada (${fmt(P(400))})`,disabled:s.cash<P(400),fn:()=>{s.cash-=P(400);s.happy=clamp(s.happy+20);s.health=clamp(s.health-4);if(Math.random()<.4)meet('no carnaval de Olinda')}},
 {t:'💰 Trabalhar no carnaval',fn:()=>{let g=0;PRODUCTS.filter(p=>p.party).forEach(p=>{const q=s.inv[p.id]||0;if(q){g+=Math.round(q*p.max*s.infl*1.6*qMult(qOf(p.id)));remInv(p.id,q)}});if(g){s.cash+=g;s.heat=clamp(s.heat+15);gainRep(6);s.clients+=3;log(`🎭 Vendeu tudo no carnaval por ${fmt(g)}!`)}else log('🎭 Foi trabalhar sem mercadoria de festa.')}},
 {t:'📺 Ficar em casa'}]});
const EV_SJ=()=>({title:'🔥 São João',text:'Todo mundo indo pra Caruaru comer milho e dançar forró.',choices:[
 {t:`🌽 Ir pra Caruaru (${fmt(P(800))})`,disabled:s.cash<P(800),fn:()=>{s.cash-=P(800);s.happy=clamp(s.happy+18);s.heat=clamp(s.heat-8);if(Math.random()<.35)meet('no forró em Caruaru')}},
 {t:'🔥 Fogueira com a família',fn:()=>{s.happy=clamp(s.happy+6);s.fam.forEach(f=>{if(!f.dead)f.rel=clamp(f.rel+5)})}}]});
const EV_NATAL=()=>({title:'🎄 Natal e Ano Novo',text:'Fim de ano. A família quer reunir todo mundo.',choices:[
 {t:'🍗 Ceia com a família',fn:()=>{s.happy=clamp(s.happy+10);s.fam.forEach(f=>{if(!f.dead)f.rel=clamp(f.rel+8)})}},
 {t:`🎁 Presente pra todo mundo (${fmt(P(2000))})`,disabled:s.cash<P(2000),fn:()=>{s.cash-=P(2000);s.fam.forEach(f=>{if(!f.dead)f.rel=clamp(f.rel+12)});for(const k in s.npcs)if(s.npcs[k].known&&k!=='playboy')rel(k,6);s.crew.forEach(c=>c.loy=clamp(c.loy+8));if(s.partner)s.partner.rel=clamp(s.partner.rel+10);s.happy=clamp(s.happy+12);gainRep(2)}},
 {t:`🎟️ Mega da Virada (${fmt(P(50))})`,disabled:s.cash<P(50),fn:()=>{s.cash-=P(50);if(Math.random()<.004){s.cash+=P(2000000);log('🍀 GANHOU NA MEGA DA VIRADA!')}}}]});
/* ---------- violência ---------- */
const VIOLENCE=[
 ()=>s.cash>P(500)&&{title:'🔪 Assalto!',face:mkFace('as'+Math.random(),{g:'m',acc:['cap'],mo:2,brow:1}),text:`Dois caras de moto te encostaram em ${pl().n} e mandaram passar a grana.`,choices:[
  {t:'👊 Reagir',fn:()=>startCombat({title:'🔪 Reagindo ao assalto',enemies:[thug(1),thug(1)],onWin:()=>{gainRep(6);log('👊 Reagiu e botou os assaltantes pra correr.')},onLose:()=>{const l=Math.floor(s.cash*.5);s.cash-=l;log(`🩸 Levaram ${fmt(l)}.`)},onFlee:()=>log('🏃 Saiu correndo com a grana.')})},
  {t:'💸 Passar a grana',fn:()=>{const l=Math.floor(s.cash*rnd(.2,.4));s.cash-=l;log(`💸 Levaram ${fmt(l)} no assalto.`)}}]},
 ()=>({title:'💥 Tiroteio na rua!',text:`Começou um tiroteio em ${pl().n} bem perto de você.`,choices:[
  {t:'🫳 Se jogar no chão',fn:()=>{if(Math.random()>.8){const d=ri(10,30);s.health=clamp(s.health-d);log(`🩸 Foi atingido de raspão (-${d}).`)}}},
  {t:'🦸 Puxar uma criança pra dentro',fn:()=>{gainRep(5);s.happy=clamp(s.happy+5);if(Math.random()<.3){const d=ri(10,25);s.health=clamp(s.health-d)}log('🦸 Salvou uma criança do tiroteio. O bairro viu.')}},
  {lethal:1,t:'👀 Ficar olhando',fn:()=>{if(Math.random()<.4){const d=ri(20,45);s.health=clamp(s.health-d);log(`🩸 Levou um tiro (-${d}).`)}}}]}),
 ()=>car()&&!carObj().seg&&{title:'🚗 Roubaram seu carro!',text:`Levaram seu ${car().n} em ${pl().n}. Não tinha seguro.`,choices:[
  {t:'😤 Ir atrás',fn:()=>startCombat({title:'🚗 Recuperando o carro',enemies:[thug(2),thug(2)],onWin:()=>{gainRep(8)},onLose:()=>lostCar(),onFlee:()=>lostCar()})},
  {t:'😭 Deixar pra lá',fn:()=>lostCar()}]},
 ()=>{const g=s.terr[s.place];if(!g||g==='EU'||g===s.member||s.gangRel[g]>=40||s.prot[g]||s.ally[g]||(s.truce[g]??-1)>=s.month||(s.aff&&s.aff.t==='prot'))return null;const cost=P(1000)+Math.round(s.rep)*100,k=2+Math.floor(effDg(s.place)/2);
  return{title:`😤 ${GANGS[g].n}`,face:gangSol(g).f,text:`${k} caras da ${GANGS[g].n} disseram que ${pl().n} tem dono e que você tá correndo no território deles.`,choices:[
  {t:`💸 Pagar pedágio (${fmt(cost)})`,disabled:s.cash<cost,fn:()=>{s.cash-=cost;s.gangRel[g]=clamp(s.gangRel[g]+5,-100)}},
  {lethal:1,t:'😤 Enfrentar',fn:()=>{s.gangRel[g]=clamp(s.gangRel[g]-20,-100);startCombat({title:`😤 Treta com a ${GANGS[g].n}`,lethal:1,enemies:Array.from({length:k},()=>gangSol(g)),onWin:()=>{gainRep(10);s.heat=clamp(s.heat+10)},onLose:()=>gainRep(-4),onFlee:()=>gainRep(-3)})}},
  {t:'🐔 Sair fora',fn:()=>gainRep(-4)}]}},
 ()=>warAt(s.place)&&{title:'⚔️ Você tá no meio da guerra!',text:`${pl().n} tá em guerra. Bala voando pra todo lado.`,choices:[
  {t:'🫣 Se esconder',fn:()=>{if(Math.random()>.65){const d=ri(15,35);s.health=clamp(s.health-d);log(`🩸 Bala perdida (-${d}).`)}}},
  {lethal:1,t:'⚔️ Ajudar quem domina',fn:()=>{const g=s.terr[s.place],w=warAt(s.place);if(!g||g==='EU'||!w)return;startCombat({title:'⚔️ Entrando na guerra',lethal:1,enemies:[gangSol(w.a),gangSol(w.a)],onWin:()=>{s.gangRel[g]=clamp(s.gangRel[g]+20,-100);s.gangRel[w.a]=clamp(s.gangRel[w.a]-20,-100);gainRep(6)}})}}]}
];
function lostCar(){if(s.car<0)return;const c=s.cars[s.car];if(s.bk.loans.some(l=>l.ref===c.id))log('⚠️ O financiamento continua mesmo sem o carro.');log(`😭 Perdeu o ${car().n}.`);removeCar(s.car)}
/* ---------- aleatórios ---------- */
const EVENTS=[
 ()=>{const p=PRODUCTS[ri(0,5)],q=ri(3,12);if(invCount()+q>cap())return null;return{title:'🎒 Achado',text:`Uma mochila largada num beco com ${q}x ${p.n}.`,choices:[{t:'🎒 Pegar',fn:()=>{addInv(p.id,q,0,.6)}},{t:'🤷 Deixar quieto'}]}},
 ()=>s.cash>P(1500)&&(()=>{const v=P(ri(5,15)*100);return{title:'🤝 Parceiro na pior',text:`Um parceiro antigo pediu ${fmt(v)} emprestado.`,choices:[{t:'💸 Emprestar',fn:()=>{s.cash-=v;s.loan+=v*2;gainRep(2)}},{t:'🙅 Recusar',fn:()=>{s.happy=clamp(s.happy-2)}}]}})(),
 ()=>({title:'🤒 Ficou doente',text:'Acordou com febre alta.',choices:[{t:`🩺 Médico particular (${fmt(P(800))})`,disabled:s.cash<P(800),fn:()=>{s.cash-=P(800);s.health=clamp(s.health+5)}},{t:'🏥 Encarar a UPA',fn:()=>{s.health=clamp(s.health-(Math.random()<.6?5:20))}},{t:'🍵 Chá e reza',fn:()=>{s.health=clamp(s.health-ri(10,25))}}]}),
 ()=>{const ids=Object.keys(s.inv);if(!ids.length)return null;const id=pick(ids),p=prod(id),q=s.inv[id],pr=Math.round(p.max*s.infl*rnd(1.8,2.6));return{title:'🕶️ Comprador gringo',face:mkFace('gringo'+Math.random(),{g:'m',sk:0,hc:4,acc:['shades']}),text:`Um gringo quer todo seu ${p.n} (${q} un.) por ${fmt(pr)} cada.`,choices:[{t:`💰 Vender tudo`,fn:()=>{const qq=s.inv[id]||0;if(!qq)return;if(Math.random()<.22){log('🕵️ O gringo era polícia disfarçado!');arrest(1.3,'flagrante')}else{s.cash+=pr*qq;gainRep(4);remInv(id,qq);log(`🤑 Vendeu pro gringo por ${fmt(pr*qq)}.`)}}},{t:'🤨 Desconfiar'}]}},
 ()=>({title:'🔊 Paredão na rua',text:'Rolou um paredão no bairro.',choices:[{t:`🔊 Colar (${fmt(P(150))})`,disabled:s.cash<P(150),fn:()=>{s.cash-=P(150);s.happy=clamp(s.happy+12);if(Object.keys(s.inv).some(id=>prod(id).party)){s.clients++;gainRep(1)}if(Math.random()<.35)meet('no paredão')}},{t:'🛌 Ficar em casa'}]}),
 ()=>({title:'⚽ Clássico no Arruda',text:'Sport x Santa Cruz.',choices:[{t:`🎲 Apostar ${fmt(P(500))}`,disabled:s.cash<P(500),fn:()=>{s.cash-=P(500);if(Math.random()<.45){s.cash+=P(1100);log('⚽ Ganhou no bolão!')}}},{t:`🏟️ Ir pro estádio`,disabled:s.cash<P(100),fn:()=>{s.cash-=P(100);s.happy=clamp(s.happy+8)}},{t:'Passar'}]}),
 ()=>{const mo=s.month%12;if(mo<3||mo>7)return null;return{title:'🌧️ Chuva forte em Recife',text:'Várias ruas alagaram.',choices:[{t:'🤝 Ajudar os vizinhos',fn:()=>{gainRep(5);s.happy=clamp(s.happy+5);s.health=clamp(s.health-5)}},{t:'📦 Salvar a mercadoria',fn:()=>{if(cnt(s.stash)&&Math.random()<.4){const id=pick(Object.keys(s.stash));const q=Math.ceil(s.stash[id]/2);s.stash[id]-=q;if(!s.stash[id])delete s.stash[id];log(`🌧️ A água levou ${q}x ${prod(id).n}.`)}}}]}},
 ()=>s.partner&&{title:'📱 Crise de ciúmes',face:s.partner.face,text:`${s.partner.n} viu umas mensagens no seu celular.`,choices:[{t:'🗣️ Explicar',fn:()=>{if(!s.partner)return;if(Math.random()<.5+s.partner.rel/250)s.partner.rel=clamp(s.partner.rel+3);else s.partner.rel=clamp(s.partner.rel-25)}},{t:`💐 Presente (${fmt(P(800))})`,disabled:s.cash<P(800),fn:()=>{s.cash-=P(800);if(s.partner)s.partner.rel=clamp(s.partner.rel+10)}}]},
 ()=>({title:'🏚️ Vizinha precisando',face:mkFace('viz'+Math.random(),{g:'f',old:true}),text:'Tá sem gás e sem comida pros filhos.',choices:[{t:`🤲 Ajudar (${fmt(P(300))})`,disabled:s.cash<P(300),fn:()=>{s.cash-=P(300);gainRep(4);s.happy=clamp(s.happy+4)}},{t:'😶 Não é problema meu',fn:()=>gainRep(-1)}]}),
 ()=>s.member&&{title:`📞 Missão da ${GANGS[s.member].n}`,face:mkFace('boss'+s.member,GANGS[s.member].bf),text:`${GANGS[s.member].boss} pediu pra você fazer uma cobrança.`,choices:[{t:'✅ Aceitar',fn:()=>startCombat({title:'📞 Cobrança da facção',enemies:[thug(2),thug(2)],onWin:()=>{const g=P(ri(3000,8000));s.cash+=g;s.gangRel[s.member]=clamp(s.gangRel[s.member]+15,-100);gainRep(6);s.missionsDone++;log(`✅ Missão da facção feita (+${fmt(g)}).`)}})},{t:'🙅 Recusar',fn:()=>{s.gangRel[s.member]=clamp(s.gangRel[s.member]-15,-100)}}]},
 ()=>{const g=s.terr[s.place];if(s.member||s.bonde||!g||g==='EU'||s.rep<15||s.gangRel[g]<15)return null;return{title:`🤝 Convite da ${GANGS[g].n}`,face:mkFace('boss'+g,GANGS[g].bf),text:`${GANGS[g].boss}: "Teu corre tá chamando atenção. Fecha com a gente."`,choices:[{t:'🤝 Fechar com eles',fn:()=>joinGang(g)},{t:'🚶 Corro sozinho'}]}},
 ()=>!s.x9&&s.heat>30&&{title:'👮 Proposta da polícia',face:s.npcs.delegado.face,text:'O Delegado Moura: "Me passa informação das facções e eu esqueço seu nome."',choices:[{t:'🐀 Virar X9',fn:()=>{s.x9=true;s.pol.inv=clamp(s.pol.inv-40);unlock('delegado')}},{t:'🤐 Recusar',fn:()=>{s.heat=clamp(s.heat+10);gainRep(6)}}]},
 ()=>({title:'🚔 Operação policial',text:`A polícia fez uma operação em ${pl().n}.`,choices:[{t:'🫣 Ficar na moita',fn:()=>{s.heat=clamp(s.heat+10);if(!opAt(s.place))s.city.ops.push({i:s.place,until:s.month+2});for(const k in s.prices)s.prices[k]=Math.round(s.prices[k]*1.35)}},...(invCount()?[{t:'🏃 Tentar passar com a mercadoria',fn:()=>{if(Math.random()<.35)arrest(1,'operação no bairro');else gainRep(3)}}]:[])]})
];
/* ---------- NPCs e família ---------- */
function npcEvent(){
 const N=s.npcs,K=id=>N[id].known,L=[
  ()=>K('galego')&&N.galego.rel>=30&&({title:'📦 Promoção do Galego',face:N.galego.face,text:'"Tô com 30 de Skunk encalhado. Faço pela metade."',choices:[{t:`💰 Comprar (${fmt(Math.round(mid('skunk')*.5*30))})`,disabled:s.cash<mid('skunk')*15||cap()-invCount()<30,fn:()=>{s.cash-=Math.round(mid('skunk')*.5*30);addInv('skunk',30,Math.round(mid('skunk')*.5),.7);rel('galego',5)}},{t:'Passar'}]}),
  ()=>K('sgt')&&N.sgt.rel>=40&&({title:'👮 Recado do Sargento Lima',face:N.sgt.face,text:'"Vai ter operação grande semana que vem. Se cuida."',choices:[{t:'🙏 Valeu',fn:()=>{s.tip=s.month+2;s.heat=clamp(s.heat-5)}}]}),
  ()=>K('cabeca')&&N.cabeca.rel>=20&&({title:'🔧 Oferta do Cabeça',face:N.cabeca.face,text:`"Tenho um Civic sem documento. Te faço por ${fmt(P(50000))}. Só não roda em blitz."`,choices:[{t:'🚘 Comprar',disabled:s.cash<P(50000),fn:()=>{s.cash-=P(50000);addCar(4,true);rel('cabeca',10)}},{t:'Passar'}]}),
  ()=>K('nando')&&!s.barSocio&&N.nando.rel>=50&&({title:'🍺 Proposta do Tio Nando',face:N.nando.face,text:`"Quer ser meu sócio? ${fmt(P(20000))} e você ganha ${fmt(P(1500))} limpo todo mês."`,choices:[{t:'🤝 Fechar',disabled:s.cash<P(20000),fn:()=>{s.cash-=P(20000);s.barSocio=true;rel('nando',15)}},{t:'Agora não'}]}),
  ()=>K('pastor')&&N.pastor.rel>=60&&s.rep>=20&&({title:'📖 O Pastor te chamou',face:N.pastor.face,text:'"Meu filho, ainda dá tempo de sair dessa vida."',choices:[{t:'🕊️ Largar o crime de vez',fn:()=>{s.pastorExit=true;die('aposentou')}},{t:'Ainda não, pastor'}]}),
  ()=>K('marcos')&&s.heat>50&&s.press<s.month&&({title:'🎙️ Matéria do Marcos',face:N.marcos.face,text:'Ele vai soltar uma matéria com sua cara.',choices:[{t:`🤐 Pagar (${fmt(P(4000))})`,disabled:s.cash<P(4000),fn:()=>{s.cash-=P(4000);s.press=s.month+6}},{t:'📺 Deixar sair',fn:()=>{s.heat=clamp(s.heat+20);s.pol.inv=clamp(s.pol.inv+10);gainRep(8);feed(`🎙️ Programa policial expõe ${s.name}, "o terror de ${pl().n}".`)}}]}),
  ()=>K('playboy')&&!s.playboyDown&&s.clients>=3&&N.playboy.rel<30&&({title:'😈 Playboy roubando clientes',face:N.playboy.face,text:'Ele tá oferecendo mais barato pros seus clientes.',choices:[{t:'📉 Deixar',fn:()=>{s.clients=Math.max(0,s.clients-1)}},{t:'😤 Mandar recado',fn:()=>{rel('playboy',-10);if(Math.random()<.5){s.clients++;gainRep(4)}else s.clients=Math.max(0,s.clients-3)}}]}),
  ()=>K('playboy')&&!s.playboyDown&&s.bocas.length&&N.playboy.rel<30&&({title:'😈 Playboy atacou sua boca!',face:N.playboy.face,text:`Os caras dele chegaram na boca de ${PLACES[s.bocas[0].i].n}.`,choices:[{lethal:1,t:'🛡️ Defender',fn:()=>{const b=s.bocas[0]||{};startCombat({title:'😈 Defendendo a boca',lethal:1,enemies:[thug(2),thug(3),thug(2)],onWin:()=>{gainRep(6);rel('playboy',-10)},onLose:()=>{b.stock={}},onFlee:()=>{b.stock={}}})}},{t:'😔 Deixar levar',fn:()=>{if(s.bocas[0])s.bocas[0].stock={};gainRep(-5)}}]}),
  ()=>K('biel')&&N.biel.rel>=50&&({title:'🧢 Biel chamou pro rolê',face:N.biel.face,text:'"Bora pro Recife Antigo hoje? Vai ter show."',choices:[{t:`🎶 Bora (${fmt(P(150))})`,disabled:s.cash<P(150),fn:()=>{s.cash-=P(150);rel('biel',8);s.happy=clamp(s.happy+10);if(Math.random()<.35)meet('num show no Recife Antigo')}},{t:'Hoje não',fn:()=>rel('biel',-3)}]}),
  ()=>K('paraguaio')&&N.paraguaio.rel>=40&&({title:'🧳 Lote especial',face:N.paraguaio.face,text:'"Chegou Pó puríssimo. 40 unidades por 60% do preço."',choices:[{t:`💰 Comprar (${fmt(Math.round(mid('po')*.6*40))})`,disabled:s.cash<mid('po')*.6*40||cap()-invCount()<40,fn:()=>{s.cash-=Math.round(mid('po')*.6*40);addInv('po',40,Math.round(mid('po')*.6),1);rel('paraguaio',5)}},{t:'Passar'}]}),
  ()=>!K('nando')&&({title:'🍺 Bar novo na área',face:N.nando.face,text:'Um coroa gente boa abriu um bar em Casa Amarela e te chamou pra uma cerveja.',choices:[{t:'🍺 Colar',fn:()=>{unlock('nando');rel('nando',5)}},{t:'Depois'}]}),
  ()=>!K('pastor')&&({title:'📖 Convite pro culto',face:N.pastor.face,text:'O pastor da comunidade bateu na sua porta te chamando pro culto.',choices:[{t:'🙏 Ir',fn:()=>{unlock('pastor');s.happy=clamp(s.happy+4)}},{t:'Hoje não'}]}),
  ()=>s.crew.length&&(()=>{const c=pick(s.crew);return{title:`🛵 ${c.n} pediu um adiantamento`,face:c.face,text:`"Chefe, minha mãe tá doente. Me adianta ${fmt(P(800))}?"`,choices:[{t:'💸 Adiantar',disabled:s.cash<P(800),fn:()=>{s.cash-=P(800);c.loy=clamp(c.loy+15)}},{t:'🙅 Não dá',fn:()=>{c.loy=clamp(c.loy-10)}}]}})(),
  ()=>s.crew.length>=2&&(()=>{const c=pick(s.crew);return{title:`🎂 Aniversário de ${c.n}`,face:c.face,text:'A equipe quer fazer um churrasco.',choices:[{t:`🍖 Bancar (${fmt(P(600))})`,disabled:s.cash<P(600),fn:()=>{s.cash-=P(600);s.crew.forEach(x=>x.loy=clamp(x.loy+6));gainRep(2)}},{t:'Passar',fn:()=>{c.loy=clamp(c.loy-5)}}]}})()
 ];
 pickEv(L);
}
function famEvent(){
 const F=s.fam.filter(f=>!f.dead),L=[
  ()=>{const f=F.find(x=>x.age>=40);if(!f)return null;return{title:`🏥 ${f.n} passou mal`,face:f.face,text:`Foi parar no hospital. O particular cobra ${fmt(P(2000))}.`,choices:[{t:'💸 Pagar o particular',disabled:s.cash<P(2000),fn:()=>{s.cash-=P(2000);f.rel=clamp(f.rel+15);log(`🏥 Pagou o hospital de ${f.n}.`)}},{t:'🏥 SUS e ficar junto',fn:()=>{f.rel=clamp(f.rel+8)}},{t:'Tô ocupado',fn:()=>{f.rel=clamp(f.rel-20);s.happy=clamp(s.happy-8)}}]}},
  ()=>{const f=F.find(x=>x.age>=17&&x.age<25&&(x.trait==='estudiosa'||x.trait==='sonhador'||(x.study||0)>=2)&&!x.job);if(!f)return null;return{title:`🎓 ${f.n} passou no vestibular!`,face:f.face,text:`Passou numa federal. Precisa de ${fmt(P(300))}/mês pra se manter.`,choices:[{t:'💪 Bancar',fn:()=>{f.job='Universitário(a) na UFPE';f.rel=clamp(f.rel+20);s.famHelp=(s.famHelp||0)+300;s.happy=clamp(s.happy+10)}},{t:'Não dá',fn:()=>{f.rel=clamp(f.rel-10);f.job='Trabalhando de dia'}}]}},
  ()=>{const f=F.find(x=>x.trait==='encrenqueiro'&&x.age>=18);if(!f)return null;return{title:`😬 ${f.n} se meteu em confusão`,face:f.face,text:`Brigou num bar e tá na delegacia. Advogado: ${fmt(P(2500))}.`,choices:[{t:'⚖️ Pagar advogado',disabled:s.cash<P(2500),fn:()=>{s.cash-=P(2500);f.rel=clamp(f.rel+20)}},{t:'Que aprenda',fn:()=>{f.rel=clamp(f.rel-15)}}]}},
  ()=>{const f=F.find(x=>x.id==='mae'||x.id==='avo');if(!f||s.heat<40)return null;return{title:`😢 ${f.n} descobriu seu corre`,face:f.face,text:'"Meu filho, eu não te criei pra isso."',choices:[{t:'🙏 Prometer que vai sair',fn:()=>{f.rel=clamp(f.rel+5);s.happy=clamp(s.happy-5)}},{t:'🗣️ "É pra ajudar a família"',fn:()=>{f.rel=clamp(f.rel-12)}}]}},
  ()=>s.paiSumido&&!s.paiVolta&&s.age>=20&&{title:'👤 Seu pai apareceu',face:mkFace('pai'+s.name,{g:'m',old:true,mo:1}),text:'Depois de anos sumido, ele bateu na sua porta pedindo pra conversar.',choices:[{t:'🫂 Ouvir ele',fn:()=>{s.paiVolta=true;s.fam.push(mkRel('pai',{n:'Seu '+pick(OLDM),role:'Pai',g:'m',age:s.age+ri(22,30),trait:'sonhador',rel:35}));s.happy=clamp(s.happy+5)}},{t:'🚪 Bater a porta',fn:()=>{s.paiVolta=true;s.happy=clamp(s.happy-5)}}]},
  ()=>{const f=F.find(x=>x.age>=22&&(x.role==='Irmã'||x.role==='Irmão'));if(!f||f.kid)return null;return{title:`👶 ${f.n} vai ter um bebê!`,face:f.face,text:'Você vai ser tio(a)!',choices:[{t:`🎁 Dar o enxoval (${fmt(P(800))})`,disabled:s.cash<P(800),fn:()=>{s.cash-=P(800);f.rel=clamp(f.rel+15);f.kid=1;s.happy=clamp(s.happy+8)}},{t:'🥹 Parabéns',fn:()=>{f.kid=1}}]}},
  ()=>({title:'🍲 Almoço de domingo',text:'A família toda reunida.',choices:[{t:'🍗 Ir',fn:()=>{F.forEach(f=>f.rel=clamp(f.rel+4));s.happy=clamp(s.happy+6)}},{t:'Tô ocupado',fn:()=>{F.forEach(f=>f.rel=clamp(f.rel-3))}}]})
 ];
 pickEv(L);
}

/* ================= NOVO JOGO ================= */
function newGame(name){
 const fam=genFamily();
 s={name:name||'Zé',face:selFace||mkFace('p'+Math.random(),{g:'m'}),age:18,month:0,cash:1500,health:85,happy:60,rep:0,heat:0,infl:1,
  inv:{},avg:{},q:{},stash:{},place:(typeof selPlace==='number'?selPlace:START_PLACE),prices:{},mq:{},news:null,sat:{},
  job:null,edu:{medio:Math.random()<.55,tec:{},fac:{},livre:{},cur:null,prep:0,prepOn:false,prova:{},oab:false},
  fam:fam.fam,sn:fam.sn,paiSumido:fam.paiSumido,partner:null,crushes:[],kids:[],pref:selFace&&selFace.g==='f'?'m':'f',
  crew:[],cands:[],bocas:[],clients:0,offers:[],orders:[],missions:[],bielCrew:false,tl:0,
  weapon:0,arsenal:[],bups:{},vest:0,vestInv:[],bag:0,dep:{},depc:{},ship:[],raidCD:{},v7:1,paraDebt:0,paraDist:null,aff:null,bancas:[],affCD:-1,v10:1,fxp:0,func:'venda',threats:[],gdeals:[],items:{kit:1,gran:0},cars:[],car:-1,house:0,houseOwned:false,fronts:0,lawyer:false,
  member:null,rank:0,bonde:null,terr:PLACES.map(p=>p.g),gangRel:{CM:0,BDM:0,TDM:0,FL:0},deadG:{},truce:{},prot:{},ally:{},
  npcs:mkContacts(),agi:{debt:0,alive:true,gone:0,since:0},galDebt:0,galDue:0,arrego:false,tip:-1,x9:false,loan:0,barSocio:false,lavado:0,press:-1,playboyDown:false,
  pol:{inv:0},wanted:-1,prison:null,city:{wars:[],ops:[],fx:[]},feed:[],
  bk:{conta:0,poup:0,cdb:0,cdbLock:0,score:500,loans:[],sujo:false,dep:0,blocked:-1},
  arrests:0,kills:0,bosses:0,missionsDone:0,done:{},log:[],alive:true,maxNet:0,cause:'',uid:1,ui:{compact:false}};
 newPrices();refreshCands();genOffers();genMission();
 feed('📻 Rádio da Quebrada no ar! Fique ligado no que rola na cidade.');
 const m=s.fam.find(f=>f.id==='mae')||s.fam[0];
 log(`👶 ${s.name} ${s.sn} começou a vida aos 18 anos em ${PLACES[s.place].n}, morando com ${m.n.toLowerCase().startsWith('dona')||m.n.startsWith('Tia')?m.n:'a família'}.`);
 if(!s.edu.medio)log('📚 Você parou os estudos no meio do ensino médio. O supletivo (EJA) é de graça.');
 save();tab='corre';_anim=true;render();
 showEvent({title:'👋 Bem-vindo ao Corre',face:s.face,text:`Você é <b>${esc(s.name)} ${s.sn}</b>, 18 anos, de ${PLACES[s.place].n}. ${s.fam.length} pessoa(s) na família, ${s.edu.medio?'ensino médio completo':'ensino médio incompleto'}, ${fmt(1500)} no bolso e nenhuma dívida. Se precisar de grana rápida, o Seu Barbosa (agiota) empresta, mas cobra caro.<br><br>💡 Use o botão ⏳ no meio pra passar o tempo e o 🗺️ mapa pra rodar a cidade.`,choices:[{t:'🚀 Bora'}]});
}
/* ================= TEMPO ================= */
function monthTick(prison){
 s.month++;s.infl=inflacaoDoMes(s.infl);const bk=s.bk;
 if(s.month%12===0){s.age++;log(`🎂 Fez ${s.age} anos.`);s.fam.forEach(f=>{if(f.dead)return;f.age++;if(f.age>=72&&Math.random()<.06+(f.trait==='doente'?.06:0)){f.dead=true;s.happy=clamp(s.happy-20);log(`🕊️ ${f.n} faleceu. Descanse em paz.`);if(!prison)showEvent({title:`🕊️ ${f.n} faleceu`,face:f.face,text:'A família toda se reuniu pra despedida.',choices:[{t:'🥀 Ir no velório'}]})}});s.kids.forEach(k=>k.age++);log(`📈 Inflação do ano: ${((Math.pow(1.0038,12)-1)*100).toFixed(1).replace('.',',')}%.`)}
 if(s.agi.alive&&s.agi.debt>0)s.agi.debt=Math.round(s.agi.debt*(1+agiRate()));
 if(s.galDebt>0)s.galDebt=Math.round(s.galDebt*1.05);
 monthlyBank();snapshot();
 if(bk.conta<0){const lim=-(P(10000)+renda()*3);bk.conta=Math.max(lim,Math.round(bk.conta*1.08));bk.score=Math.max(0,bk.score-10);if(bk.conta<=lim&&!bk.sujo){bk.sujo=true;log('🚫 Estourou o cheque especial. Nome no Serasa.')}}
 if(!prison)monthlyJob();
 if(s.fronts>0){bk.conta+=s.fronts*P(2000);s.heat=clamp(s.heat-s.fronts*3)}
 if(s.barSocio)bk.conta+=P(1500);
 processLoans();
 const LC=livingCost();
 if(LC.rent&&s.cash+Math.max(0,bk.conta)<LC.rent){log(`🏚️ Não pagou o aluguel e foi despejado de ${HOUSES[s.house].n}.`);s.house=0;if(cnt(s.stash)>HOUSES[0].stash)s.stash={};if(s.partner)s.partner.liveIn=false}
 else payBills(prison?LC.rent+LC.bills+LC.school:LC.total);
 if(s.famHelp)payBills(P(s.famHelp));
 s.cars.forEach(c=>{if(c.seg)payAny(P(CARS[c.i].c*.004))});
 const rb=monthlyBocas(prison);s.lastBocas=rb;monthlyBancas();monthlyFab(prison);
 monthlyCrew(prison);monthlyEdu(prison);
 monthlyCareer(prison);
 for(const g in s.prot)if(s.prot[g]){if(s.deadG[g]){s.prot[g]=false;continue}if(s.cash>=P(1500)){s.cash-=P(1500);s.gangRel[g]=clamp(s.gangRel[g]+2,-100)}else{s.prot[g]=false;log(`🛡️ A proteção da ${GANGS[g].n} foi cortada.`)}}
 if(s.arrego){if(s.cash>=P(1500)){s.cash-=P(1500);s.heat=clamp(s.heat-12);rel('sgt',3)}else{s.arrego=false;log('👮 Sem grana pro arrego.')}}
 const mine=s.terr.map((g,i)=>g==='EU'?i:-1).filter(i=>i>=0);
 if(mine.length){const ti=mine.reduce((a,i)=>a+P(3500+PLACES[i].dg*2000),0);s.cash+=ti;s.lastTerr=ti;gainRep(mine.length*.8);if(!prison)s.heat=clamp(s.heat+mine.length*3)}
 s.heat=clamp(s.heat-(s.job?12:9));
 const H=HOUSES[s.house];let dh=-.5+H.hp;if(s.partner)dh+=s.partner.married?1.5:.8;if(s.kids.length)dh+=.5;if(prison)dh-=2.5;s.happy=clamp(s.happy+dh);
 let dp=(s.happy>30?(s.age<35?1.2:s.age<50?.5:0):-.2)-Math.max(0,s.age-58)*.035;if(s.happy<20)dp-=.5;if(prison)dp-=s.member?.2:.5;s.health=clamp(s.health+dp);
 for(const k in s.npcs){const n=s.npcs[k];if(k!=='playboy'&&n.known&&n.rel>40)n.rel=clamp(n.rel-.5)}
 s.fam.forEach(f=>{if(!f.dead&&f.rel>50)f.rel=clamp(f.rel-.4)});
 s.crushes.forEach(c=>c.rel=clamp(c.rel-2));s.crushes=s.crushes.filter(c=>c.rel>3);
 if(s.partner){s.partner.m=(s.partner.m||0)+1;s.partner.rel=clamp(s.partner.rel-(prison?2:s.partner.attM===s.month?0:.8));if(s.partner.rel<8){breakUp('cansou da relação')}}
 monthlyRel(prison);monthlyLives(prison);monthlyAmante();monthlyCheat();monthlyFriends();monthlyJobsX();
 for(const k in s.sat){s.sat[k]*=.5-VI(k.split('_')[1])*.25;if(s.sat[k]<.02)delete s.sat[k]}
 if(s.cash<0){bk.conta+=s.cash;s.cash=0}
 s.lavado=0;
 if(!s.agi.alive&&++s.agi.gone>=24){s.agi={debt:0,alive:true,gone:0};const n=s.npcs.barbosa;n.n='Dona Cida';n.rel=30;n.face=mkFace('cida'+Math.random(),{g:'f',old:true,acc:['chain'],mo:3});feed('💀 Uma nova agiota chegou na área: Dona Cida.')}
 if(prison)monthlyCity();
 s.maxNet=Math.max(s.maxNet,netWorth());
 if(!prison&&s.health<8&&s.age<75&&Math.random()<(s.age<60?1:.7)){s.health=30;s.happy=clamp(s.happy-5);log('🚑 Desmaiou na rua e foi socorrido pelo SAMU.')}
 if(s.health<=0)return die('saude');
 if(s.age>=65&&Math.random()<(s.age-64)*.0006*(s.health<35?2.2:s.health>70?.6:1))return die('velhice');
 if(s.age>=100)return die('velhice');
}
function monthly(){
 s._py=0;
 const mo=s.month%12,bk=s.bk;
 monthlyCity();monthlyPolice();checkUnlocks();
 const allowed=(P(5000)+jobNet()*1.5+s.fronts*P(15000)+bizLuc()*2)*(s.bups.contador?3:1);
 if(bk.dep>allowed&&Math.random()<.5){const ex=bk.dep-allowed;
  showEvent({title:'🏛️ COAF / Receita Federal',text:`Movimentação atípica: ${fmt(bk.dep)} depositados sem renda que justifique.`,choices:[
   {t:`🧾 Contador (${fmt(P(5000))})`,disabled:s.cash+bk.conta<P(5000),fn:()=>{payAny(P(5000));if(Math.random()>.7)s.heat=clamp(s.heat+20)}},
   {t:`💸 Pagar multa (${fmt(ex*.3)})`,fn:()=>{bk.conta-=Math.round(ex*.3)}},
   {t:'🙈 Ignorar',fn:()=>{s.heat=clamp(s.heat+30);s.pol.inv=clamp(s.pol.inv+15);bk.blocked=s.month+3;bk.score=Math.max(0,bk.score-80)}}]});}
 bk.dep=0;
 if(s.loan>0){if(Math.random()<.12){s.cash+=s.loan;log(`🤝 O parceiro voltou e pagou ${fmt(s.loan)}!`);s.loan=0}else if(Math.random()<.04)s.loan=0}
 if(s.agi.alive&&s.agi.debt>Math.max(P(60000),s.rep*2000))agiotaSeize();
 else if(s.agi.alive&&s.agi.debt>0&&s.month>=(s.agi.since||0)+3&&Math.random()<.14-s.npcs.barbosa.rel*.0008)agiotaEvent();
 if(s.galDebt>0&&s.month>s.galDue&&Math.random()<.35)galegoEvent();
 if(cnt(s.stash)>0&&s.heat>35&&Math.random()<s.heat/400*(hup().cam?.5:1)*(hup().seg?.6:1))raidEvent();
 if(s.x9&&Math.random()<.07)x9Found();
 if(s.npcs.biel.rel<15&&Math.random()<.08){s.heat=clamp(s.heat+30);s.npcs.biel.rel=0;log('🐀 Biel, magoado, abriu a boca pra polícia.')}
 expireOrders();genOffers();refreshCands();monthlyHouse();
 monthlyAff();monthlyFac();heatPerk();monthlyPorte();monthlyGrana();monthlyGar();monthlyBocaEv(false);
 s.ship=(s.ship||[]).filter(x=>{if(x.at>s.month)return true;if(Math.random()<.08){log(`🚔 A PRF apreendeu sua carga de ${x.q}x ${prod(x.pid).n} na estrada!`);feed('🚔 PRF apreende carga na BR-232.');s.pol.inv=clamp(s.pol.inv+5)}else{addDep(x.pid,x.q,x.u);s.q[x.pid]=Math.max(qOf(x.pid),.95);log(`🚚 Chegou a carga: ${x.q}x ${prod(x.pid).n} no seu depósito.`)}return false});
 if(s.paraDist){const u=Math.round(mid(s.paraDist)*paraF()*.8),v=u*300;if(avail()>=v){payAny(v);addDep(s.paraDist,300,u);s.q[s.paraDist]=Math.max(qOf(s.paraDist),.95);rel('paraguaio',1)}else{s.paraDist=null;log('🧳 Sem grana pra distribuição do Paraguaio. Cortou.')}}
 if(s.paraDebt&&s.month>s.paraDue&&Math.random()<.4)showEvent({title:'🧳 Paraguaio cobrando',face:s.npcs.paraguaio.face,text:`"Cadê meus ${fmt(s.paraDebt)}?"`,choices:[{t:'💵 Pagar',disabled:avail()<s.paraDebt,fn:()=>{payAny(s.paraDebt);s.paraDebt=0}},{t:'Enrolar',fn:()=>{rel('paraguaio',-25);s.paraDebt=Math.round(s.paraDebt*1.2);const d=ri(15,30);s.health=clamp(s.health-d);log(`🩸 Os homens do Paraguaio te cobraram (-${d}).`)}}]});
 s.missions=s.missions.filter(m=>m.until>=s.month);if(s.missions.length<3&&Math.random()<.6)genMission();
 const r=Math.random();
 if(s.job&&r<.25)workEvent();else if(r<.5)npcEvent();else if(r<.65)famEvent();
 if(mo===1)showEvent(EV_CARNAVAL());if(mo===5)showEvent(EV_SJ());if(mo===11)showEvent(EV_NATAL());
}
function travel(i){
 if(!s.alive||s.prison)return;
 const moved=i!==s.place;s.place=i;sheetFn=null;
 monthTick(false);if(!s.alive){save();render();drawEvent();return}
 newPrices();monthly();
 if(s.prison){save();render();return}
 const carrying=invCount()>0||s.weapon>0;
 let pc=carrying?s.heat/230+effPol(i)*.025+WEAP[s.weapon].hv*.02:s.heat/500+effPol(i)*.005;
 if(s.tip>=s.month)pc/=2;if(carObj()&&carObj().ff)pc*=.7;if(s.wanted>s.month)pc+=.15;
 let vc=effDg(i)*.035;if(s.member&&s.terr[i]===s.member)vc/=2;if(s.terr[i]==='EU')vc/=3;
 if(Math.random()<pc)policeEvent();
 else if(Math.random()<vc)pickEv(VIOLENCE);
 else if(Math.random()<.3)pickEv(EVENTS);
 if(!moved)log(`⏳ Ficou mais um mês em ${pl().n}.`);
 if(s.lastBocas&&s.lastBocas.length)log(`🏪 Bocas: ${s.lastBocas.join(' · ')}`);
 save();render();drawEvent();
}
function timeMenu(){if(combat||!s||!s.alive)return;if(s.prison)return showEvent({title:'⏳ Passar o tempo na cadeia',text:`Faltam ${s.prison.left} meses de pena.`,choices:[{t:'📅 Passar 1 mês',fn:()=>prisonAct('passar')},{t:'🗓️ Passar 1 ano (resumo no final)',fn:passYear},{t:'Cancelar'}]});showEvent({title:'⏳ Passar o tempo',text:`Agora: ${dateStr()} em ${pl().n}. O tempo passa sem você viajar.`,choices:[{t:'📅 Passar 1 mês aqui',fn:()=>travel(s.place)},{t:'🗓️ Passar 1 ano (resumo no final)',fn:passYear},{t:'Cancelar'}]})}

/* ================= ARMAS ================= */
function takeOne(arr,v){const k=arr.indexOf(v);if(k>=0){arr.splice(k,1);return true}return false}
function buyWeapon(i){const w=WEAP[i];if(s.rep<w.rep)return toast(`Precisa de ${w.rep} de respeito`);if(s.cash<P(w.c))return toast(liso());s.cash-=P(w.c);if(!s.weapon)s.weapon=i;else s.arsenal.push(i);s.heat=clamp(s.heat+w.hv*2);gainRep(1);log(`🔫 Comprou: ${w.n}${s.weapon===i?' (na mão)':' (no inventário)'}.`);save();render()}
function equipWeapon(i){if(i===s.weapon)return;if(i&&!takeOne(s.arsenal,i))return;if(s.weapon)s.arsenal.push(s.weapon);s.weapon=i;log(i?`🔫 Equipou: ${WEAP[i].n}.`:'🏠 Guardou as armas. Andando desarmado.');save();render()}
function sellWeapon(i){if(!takeOne(s.arsenal,i))return;const v=Math.round(P(WEAP[i].c)*.5);s.cash+=v;log(`💸 Vendeu ${WEAP[i].n} por ${fmt(v)}.`);save();render()}
function giveW(mid,i){const c=memb(mid);if(!c||!takeOne(s.arsenal,i))return;if(c.w)s.arsenal.push(c.w);c.w=i;c.loy=clamp(c.loy+3);log(`🔫 Deu ${WEAP[i].n} pra ${c.n}.`);save();render()}
function takeW(mid){const c=memb(mid);if(!c||!c.w)return;s.arsenal.push(c.w);log(`🎒 Pegou ${WEAP[c.w].n} de volta de ${c.n}.`);c.w=0;save();render()}
function giveV(mid,l){const c=memb(mid);if(!c||!takeOne(s.vestInv,l))return;if(c.v)s.vestInv.push(c.v);c.v=l;log(`🦺 Deu ${VESTS[l].n} pra ${c.n}.`);save();render()}
function takeV(mid){const c=memb(mid);if(!c||!c.v)return;s.vestInv.push(c.v);c.v=0;save();render()}
function giveKit(mid){const c=memb(mid);if(!c||!s.items.kit)return;s.items.kit--;c.kits=(c.kits||0)+1;save();render()}
function equipVest(l){if(l===s.vest)return;if(l&&!takeOne(s.vestInv,l))return;if(s.vest)s.vestInv.push(s.vest);s.vest=l;save();render()}
function buyBag(i){const g=BAGS[i];if(i<=s.bag)return;if(s.rep<g.rep)return toast(`Precisa de ${g.rep} de respeito`);if(s.cash<P(g.c))return toast(liso());s.cash-=P(g.c);s.bag=i;log(`${g.e} Comprou ${g.n} (cabe ${g.cap}).`);save();render()}
const BUPS=dados_armas_combate.BUPS;
function buyBup(id){const u=BUPS.find(x=>x.id===id);if(!s.bonde||s.bups[id])return;if(s.rep<u.rep)return toast(`Precisa de ${u.rep} de respeito`);if(s.cash<P(u.c))return toast(liso());s.cash-=P(u.c);s.bups[id]=true;gainRep(3);log(`👑 Bonde melhorou: ${u.n}.`);feed(`👑 ${s.bonde.n} tá crescendo.`);save();render()}
function bondeLevel(){const b=s.bocas.length,t=s.terr.filter(x=>x==='EU').length,u=Object.keys(s.bups).length;return b>=5&&t>=3&&u>=4?['Comando','👑👑👑']:b>=3||t>=1||u>=2?['Tropa','👑👑']:['Bonde','👑']}
function buyVest(i){const v=VESTS[i];if(s.cash<P(v.c)||s.rep<v.rep)return;s.cash-=P(v.c);if(s.vest<i){if(s.vest)s.vestInv.push(s.vest);s.vest=i}else s.vestInv.push(i);log(`🦺 Comprou ${v.n}.`);save();render()}
function buyGran(){if(s.rep<35||s.cash<P(2500))return;s.cash-=P(2500);s.items.gran++;save();render()}
const TL=dados_armas_combate.TL;
function upTL(){const c=TL[s.tl];if(c==null||s.cash<P(c))return;s.cash-=P(c);s.tl++;gainRep(2);log(`🔫 Armou a tropa (nível ${s.tl}).`);save();render()}
/* ================= FACÇÕES ================= */
const RANKS=dados_faccoes.RANKS;
function gTier(r){return r>=80?['🔥 Irmandade','var(--gr)']:r>=50?['🤝 Aliada','var(--gr)']:r>=15?['😐 Neutra','var(--ac)']:r>=-30?['😒 Desconfiada','#ff9f43']:['💢 Inimiga','var(--rd)']}
const bossFaceG=g=>mkFace('boss'+g,GANGS[g].bf);
function joinGang(g){if(s.aff)leaveAff(true);s.member=g;s.rank=0;s.gangRel[g]=clamp(s.gangRel[g]+20,-100);for(const o in s.gangRel)if(o!==g)s.gangRel[o]=clamp(Math.min(s.gangRel[o],-30),-100);gainRep(5);log(`🤝 Fechou com a ${GANGS[g].n}. Caixinha de ${fmt(P(1000))}/mês.`);feed(`🏴 Novo nome reforça a ${GANGS[g].n}.`);save();render()}
function askJoin(g){joinAs(g)}
function leaveGang(){const g=s.member;showEvent({title:'🚪 Sair da facção?',face:bossFaceG(g),text:`${GANGS[g].boss} não vai gostar.`,choices:[{t:'🚪 Sair',fn:()=>{s.member=null;s.rank=0;s.gangRel[g]=-60;log(`🚪 Saiu da ${GANGS[g].n}.`);s.bocas.forEach(b=>bocaHostile(b.i));if(Math.random()<.5)startCombat({title:'😠 Corretivo da facção',enemies:[gangSol(g),gangSol(g)]})}},{t:'Ficar'}]})}
function reuniao(g){
 const G=GANGS[g],r=s.gangRel[g],bf=bossFaceG(g);if(once('reu_'+g))return toast('Já se reuniram esse mês');mark('reu_'+g);
 const opts=[];
 if(r>=30)opts.push({t:`📦 Comprar carga da facção (120 un. com desconto)`,disabled:cap()-invCount()<120,fn:()=>{const pid=pick(['skunk','haxixe','po','pedra']),u=Math.round(mid(pid)*.55),v=u*120;if(s.cash<v){toast(`Precisa de ${fmt(v)}`);return}s.cash-=v;addInv(pid,120,u,.85);s.gangRel[g]=clamp(s.gangRel[g]+5,-100);log(`📦 Comprou 120x ${prod(pid).n} da ${G.n}.`)}});
 opts.push({t:'🎯 Pedir uma missão',fn:()=>{const i=s.terr.findIndex((x,k)=>x&&x!==g&&x!=='EU'&&!s.deadG[x]);s.missions.push({id:s.uid++,k:'escolta',i:i>=0?i:ri(0,19),cash:P(ri(8000,15000)),until:s.month+4,g});log(`🎯 ${G.boss} te passou uma missão.`)}});
 opts.push({t:'💬 Só trocar ideia',fn:()=>{s.gangRel[g]=clamp(s.gangRel[g]+4,-100);gainRep(1)}});
 showEvent({title:`🤝 Reunião com ${G.boss}`,face:bf,text:`<b>${G.bossN}</b>, chefe da ${G.n}.<br><i>"${G.q}"</i><br><br>${r>=50?'Ele te recebeu como parceiro.':r>=0?'Ele te recebeu desconfiado.':'Você só entrou porque ele quis ver sua cara.'}`,choices:[...opts,{t:'Sair'}]});
}
function gangCard(g){
 const G=GANGS[g],bf=bossFaceG(g);
 if(s.deadG[g])return`<div class="npc"><div class="nrow">${face(bf,50,'dead')}<div class="nb"><b>${G.n}</b><small>Extinta. ${G.bossN} caiu.</small></div></div></div>`;
 const n=s.terr.filter(x=>x===g).length,r=Math.round(s.gangRel[g]),[tl,tc]=gTier(r),m=s.member===g,tr=(s.truce[g]??-1)>=s.month,pr=!!s.prot[g],al=!!s.ally[g];
 const tags=[m?`🏴 Você é ${RANKS[s.rank]}`:'',tr?`🕊️ Trégua até ${MESES[s.truce[g]%12]}`:'',pr?'🛡️ Proteção paga':'',al?'🤝 Aliança':'',s.city.wars.some(w=>w.a===g||w.b===g)?'⚔️ Em guerra':''].filter(Boolean).map(t=>`<span class="tagl">${t}</span>`).join('');
 let acts=B('🤝 Reunião',`reuniao('${g}')`,r<-30||once('reu_'+g),'')+B(`💼 Agrado ${fmt(P(2000))}`,`gangAct('${g}','gift')`,s.cash<P(2000),'alt');
 if(!m){acts+=B(`🕊️ Trégua ${fmt(P(5000))}`,`gangAct('${g}','truce')`,tr||s.cash<P(5000)||r<-60,'alt');acts+=B(pr?'❌ Cortar proteção':`🛡️ Proteção ${fmt(P(1500))}/mês`,`gangAct('${g}','prot')`,!pr&&r<0,'alt')}
 acts+=B('📦 Vender no atacado',`gangAct('${g}','bulk')`,!invCount()||r<30||once('gb_'+g),'alt');
 if(!m&&!s.member&&!s.bonde)acts+=B('🏴 Entrar de aviãozinho',`askJoin('${g}')`,s.rep<3||r<0);
 if(m)acts+=B('⬆️ Pedir subida',`gangAct('${g}','rank')`,s.rank>=RANKS.length-1||once('gr'))+B('🚪 Sair','leaveGang()',0,'red');
 if(s.bonde){acts+=B(al?'💔 Romper aliança':'🤝 Aliança',`gangAct('${g}','ally')`,!al&&r<60,'alt');acts+=B('⚔️ Declarar guerra',`gangAct('${g}','war')`,al||!n,'alt');acts+=B(`👑 Desafiar ${G.boss}`,`bossFight('${g}')`,s.rep<60||s.terr.filter(x=>x==='EU').length<2,'red')}
 return`<div class="npc gcard" style="border-left:3px solid ${G.c}"><div class="nrow">${face(bf,56)}<div class="nb"><div class="hd"><b style="color:${G.c}">${G.n}</b><small style="color:${tc};white-space:nowrap">${tl}</small></div><small>👑 ${G.bossN} · 🗺️ ${n} bairros · 💪 ${G.pow}</small><div class="boss-q">"${G.q}"</div><div class="rel" style="width:100%"><div style="width:${Math.max(0,(r+100)/2)}%;background:${tc}"></div></div></div></div>${tags?`<div style="margin-top:6px">${tags}</div>`:''}<div class="btns">${acts}</div></div>`;
}
function gangAct(g,a){
 const G=GANGS[g],R=d=>{s.gangRel[g]=clamp(s.gangRel[g]+d,-100)};
 if(s.deadG[g])return;if((a==='ally'||a==='war')&&!s.bonde)return;if(a==='rank'&&s.member!==g)return;if((a==='truce'||a==='prot')&&s.member===g)return;if(a==='bulk'&&(!invCount()||s.gangRel[g]<30))return;
 switch(a){
  case'gift':if(s.cash<P(2000))return;s.cash-=P(2000);R(10);log(`💼 Mandou um agrado pra ${G.n}.`);break;
  case'truce':if(s.cash<P(5000))return;if(Math.random()<.45+(s.gangRel[g]+100)/300){s.cash-=P(5000);s.truce[g]=s.month+6;R(8);s.city.wars=s.city.wars.filter(w=>!(w.a===g&&w.b==='EU'));log(`🕊️ Trégua de 6 meses com a ${G.n}.`)}else{R(-5);log(`🙅 A ${G.n} recusou a trégua.`)}break;
  case'prot':s.prot[g]=!s.prot[g];if(s.prot[g]){R(5);log(`🛡️ Agora paga proteção pra ${G.n}: sem pedágio e pode abrir boca no território deles.`)}else{R(-10);s.bocas.forEach(b=>bocaHostile(b.i))}break;
  case'bulk':{if(once('gb_'+g))return;let tot=0;const n=invCount();for(const id of Object.keys(s.inv))tot+=Math.round(s.inv[id]*mid(id)*.85*qMult(qOf(id)));mark('gb_'+g);s.inv={};s.avg={};s.cash+=tot;R(4);gainRep(2);log(`📦 Vendeu ${n} un. no atacado pra ${G.n} por ${fmt(tot)}.`);break}
  case'rank':{const N=CRANK[s.rank+1];if(!N)return;if((s.fxp||0)<N.xp||s.gangRel[g]<N.rel)return toast(`Precisa de ${N.xp} XP e relação ${N.rel}+`);mark('gr');promote(s.rank+1);break}
  case'ally':if(s.ally[g]){s.ally[g]=false;R(-30)}else if(Math.random()<(s.gangRel[g]-30)/60){s.ally[g]=true;s.city.wars=s.city.wars.filter(w=>!(w.a===g&&w.b==='EU'));log(`🤝 Aliança com a ${G.n}!`);feed(`🤝 ${s.bonde.n} e ${G.n} fecham aliança.`)}else{R(-5);log(`🙅 A ${G.n} não quis aliança.`)}break;
  case'war':{R(-50);s.truce[g]=-1;log(`⚔️ Declarou guerra contra a ${G.n}!`);feed(`⚔️ ${s.bonde.n} declara guerra contra a ${G.n}.`);const mine=s.terr.map((x,i)=>x==='EU'?i:-1).filter(i=>i>=0);if(mine.length&&Math.random()<.5)retaliation(pick(mine),g);break}
 }
 save();render();
}
function createBonde(){
 if(s.member)return toast('Saia da facção primeiro');if(s.rep<40)return toast('Respeito 40+');if(s.cash<P(30000))return toast(`Precisa de ${fmt(P(30000))}`);
 inputModal('👑 Nome do seu bonde',`Bonde do ${s.name.split(' ')[0]}`,n=>{if(s.bonde)return;if(s.aff)leaveAff(true);s.cash-=P(30000);s.bonde={n};gainRep(5);log(`👑 Fundou o ${n}!`);feed(`👑 Surge um novo grupo na cidade: ${n}.`);save();render()});
}
function renameBonde(){if(!s.bonde)return;inputModal('✏️ Novo nome do bonde',s.bonde.n,n=>{log(`✏️ O bonde agora se chama ${n}.`);feed(`📢 O antigo ${s.bonde.n} agora atende por ${n}.`);s.bonde.n=n;save();render()})}
function inputModal(title,def,cb){
 $('#md').innerHTML=`<h2>${title}</h2><input type="text" id="inm" maxlength="28" value="${esc(def)}"><div class="row"><button class="alt" id="inc">Cancelar</button><button id="ino">Confirmar</button></div>`;
 $('#inc').onclick=()=>{$('#ov').classList.remove('on');drawEvent()};
 $('#ino').onclick=()=>{const v=$('#inm').value.trim().slice(0,28);if(!v)return toast('Escreve um nome');$('#ov').classList.remove('on');cb(v);drawEvent()};
 $('#ov').classList.add('on');setTimeout(()=>{const i=$('#inm');if(i){i.focus();i.select()}},50);
}
function invadeSquad(i){const g=s.terr[i];if(g){const k=3+Math.ceil(PLACES[i].dg/2)+(GANGS[g].pow>60?1:0);return Array.from({length:k},()=>gangSol(g))}const k=2+Math.floor(PLACES[i].dg/2);return Array.from({length:k},()=>thug(Math.ceil(PLACES[i].dg/2)))}
function lootDrugs(i,mult){
 const g=s.terr[i],tot=Math.round((20+PLACES[i].dg*15+(GANGS[g]?GANGS[g].pow/2:0))*mult*rnd(.7,1.3)*VOL),ps=[...PRODUCTS].sort(()=>Math.random()-.5).slice(0,ri(2,3)),got={};
 ps.forEach((p,k)=>{const q=Math.round(tot*(k?rnd(.2,.4):rnd(.4,.6)));if(q>0)got[p.id]=q});
 let msg=[];for(const id in got){let q=got[id];const room=cap()-invCount(),a=Math.min(room,q);if(a>0){addInv(id,a,0,.8);q-=a}if(q>0)addDep(id,q,0);msg.push(`${got[id]}x ${prod(id).n}`)}
 return msg.join(', ');
}
function invade(i=s.place){
 const g=s.terr[i];if(!s.bonde||g==='EU')return;if(i!==s.place)return toast('Vá até o bairro pra invadir');sheetFn=null;
 const sq=invadeSquad(i),es=escolta().length,hasX9=!!g;
 showEvent({title:`⚔️ Invasão de ${PLACES[i].n}`,face:g?bossFaceG(g):null,text:`${g?`<b>${GANGS[g].bossN}</b> e a ${GANGS[g].n} controlam o bairro`:'Bairro neutro com uns caras locais armados'}.<br>👤 Inimigos: <b>${sq.length}</b> · 🛡️ Sua escolta: <b>${es}</b> · 💪 Sua força: <b>${power()}</b><br><br>Escolha a tática:`,choices:[
  {lethal:1,t:'💥 Ataque frontal · normal, +respeito se ganhar',fn:()=>goInvade(i,sq,'frontal')},
  {lethal:1,t:'🌙 Madrugada · inimigos erram mais, +óleo',fn:()=>{sq.forEach(e=>e.acc-=.14);s.heat=clamp(s.heat+10);goInvade(i,sq,'madrugada')}},
  {lethal:1,t:`🕵️ Olheiro antes (${fmt(P(3000))}) · -1 inimigo`,disabled:s.cash<P(3000),fn:()=>{s.cash-=P(3000);sq.pop();goInvade(i,sq,'olheiro')}},
  ...(hasX9?[{lethal:1,t:`💸 Comprar um X9 deles (${fmt(P(9000))}) · -2 inimigos`,disabled:s.cash<P(9000),fn:()=>{s.cash-=P(9000);sq.pop();sq.pop();goInvade(i,sq,'x9')}}]:[]),
  {t:'Agora não'}]});
}
function goInvade(i,sq,tac){
 const g=s.terr[i];s.heat=clamp(s.heat+20);if(g)s.gangRel[g]=clamp(s.gangRel[g]-60,-100);invadeAnim(PLACES[i].n,g?GANGS[g].s:'');
 startCombat({title:`⚔️ Invasão de ${PLACES[i].n}`,lethal:1,enemies:sq,intro:{frontal:'Vocês chegaram de frente, no peito.',madrugada:'4 da manhã. Pegaram eles dormindo.',olheiro:'O olheiro já tinha mapeado tudo.',x9:'O X9 deixou o portão aberto.'}[tac],
  onWin:()=>{s.terr[i]='EU';gainRep(12+(tac==='frontal'?5:0));s.city.wars=s.city.wars.filter(w=>w.i!==i);bocaHostile(i);log(`👑 Tomou ${PLACES[i].n}!`);feed(`👑 ${s.bonde.n} toma ${PLACES[i].n}${g?` da ${GANGS[g].n}`:''}.`);
   const cx=P(ri(3000,9000)*PLACES[i].dg/2+(g?GANGS[g].pow*80:0)),inc=P(3500+PLACES[i].dg*2000);
   showEvent({title:`👑 ${PLACES[i].n} é seu!`,text:`Vocês acharam a boca deles com mercadoria e o caixa (${fmt(cx)}). O bairro vai render ~<b>${fmt(inc)}/mês</b> pro bonde.`,choices:[
    {t:'📦💰 Levar tudo (drogas + caixa)',fn:()=>{s.cash+=cx;const m=lootDrugs(i,1);s.heat=clamp(s.heat+15);log(`📦 Saquearam ${m} e ${fmt(cx)}.`);toast('📦 Saque feito')}},
    {t:'💰 Só o caixa',fn:()=>{s.cash+=cx;log(`💰 Levaram ${fmt(cx)} do caixa.`)}},
    {t:'🤝 Distribuir pra comunidade',fn:()=>{gainRep(10);rel('pastor',8);s.heat=clamp(s.heat-5);log(`🤝 Distribuiu o caixa pros moradores de ${PLACES[i].n}. A comunidade tá com você.`)}}]});},
  onLose:()=>log(`🩸 A invasão de ${PLACES[i].n} falhou.`),onFlee:()=>log('🏃 Recuou da invasão.')});
}
function raidRival(i){
 const g=s.terr[i];if(!g||g==='EU'||i!==s.place)return;if((s.raidCD[i]??-9)>s.month-3)return toast('Eles tão esperando. Espera uns meses.');s.raidCD[i]=s.month;sheetFn=null;
 const k=2+Math.floor(PLACES[i].dg/2);
 showEvent({title:`🔫 Tomar a carga da ${GANGS[g].n}?`,face:bossFaceG(g),text:`A boca deles em ${PLACES[i].n} tem ${k} soldados. Se der certo, a mercadoria é sua. ${GANGS[g].boss} não vai esquecer.`,choices:[
  {lethal:1,t:'🔫 Ir pra cima',fn:()=>{s.gangRel[g]=clamp(s.gangRel[g]-30,-100);s.heat=clamp(s.heat+15);startCombat({title:`🔫 Assalto à boca da ${GANGS[g].s}`,lethal:1,enemies:Array.from({length:k},()=>gangSol(g)),
   onWin:()=>{const m=lootDrugs(i,.6),cx=P(ri(1500,5000));s.cash+=cx;gainRep(8);log(`🔫 Tomou a carga da ${GANGS[g].n}: ${m} e ${fmt(cx)}.`);feed(`🔫 Boca da ${GANGS[g].n} em ${PLACES[i].n} é assaltada.`);{const mi=s.terr.findIndex(x=>x==='EU');if(mi>=0&&!warAt(mi)&&Math.random()<.4){s.city.wars.push({i:mi,a:g,b:'EU',until:s.month+2});log(`⚔️ A ${GANGS[g].n} jurou vingança e vai atacar ${PLACES[mi].n}.`)}}},
   onLose:()=>log('🩸 O assalto à boca deu errado.')})}},{t:'Agora não'}]});
}
function bossFight(g){
 const G=GANGS[g];
 showEvent({title:`👑 Desafiar ${G.boss}?`,face:bossFaceG(g),text:`${G.bossN}: <i>"${G.q}"</i><br>Ele vem com 6 soldados. Se você ganhar, a ${G.n} acaba.`,choices:[
  {lethal:1,t:'💀 Tudo ou nada',fn:()=>startCombat({title:`👑 ${G.boss}, chefe da ${G.n}`,lethal:1,deadly:1,canFlee:false,enemies:[gangSol(g),gangSol(g),gangSol(g),bossOf(g),gangSol(g),gangSol(g),gangSol(g)],
   onWin:()=>{s.deadG[g]=true;s.bosses++;s.terr=s.terr.map(x=>x===g?null:x);s.city.wars=s.city.wars.filter(w=>w.a!==g&&w.b!==g);if(s.member===g){s.member=null;s.rank=0}gainRep(25);s.heat=clamp(s.heat+30);log(`👑 Derrubou ${G.boss}! A ${G.n} acabou.`);feed(`📢 ${G.bossN} cai. A ${G.n} se desfaz.`)}})},
  {t:'Agora não'}]});
}
function retire(){showEvent({title:'🕊️ Largar o crime?',text:`Patrimônio atual: ${fmt(netWorth())}.`,choices:[{t:'🕊️ Largar de vez',fn:()=>die('aposentou')},{t:'Ainda não'}]})}
/* ================= MISSÕES ================= */
const MISSIONS={
 cobranca:{t:'💰 Cobrar devedor',d:p=>`Um cara em ${p} deve pro Galego e tá se escondendo.`,en:()=>[thug(1),thug(1)],cash:()=>ri(2500,5000),after:()=>rel('galego',10),extra:'+relação Galego',rep:5},
 carga:{t:'📦 Recuperar carga roubada',req:()=>s.rep>=8,d:p=>`Roubaram uma carga e esconderam num barraco em ${p}.`,en:()=>[thug(2),thug(2),thug(2)],cash:()=>ri(1000,3000),after:()=>{const p=pick(PRODUCTS);const q=Math.min(ri(10,25),cap()-invCount());if(q>0)addInv(p.id,q,0,.8)},extra:'+mercadoria',rep:7},
 escolta:{t:'🛡️ Escoltar entrega',req:()=>s.member&&s.rep>=20,d:p=>`A facção precisa de escolta pra uma entrega em ${p}.`,en:()=>{const g=rivalOf(s.member||'CM');return[gangSol(g),gangSol(g),gangSol(g)]},lethal:1,cash:()=>ri(8000,15000),after:()=>{if(s.member)s.gangRel[s.member]=clamp(s.gangRel[s.member]+15,-100)},extra:'+relação facção',rep:10},
 x9:{t:'🐀 Caçar o X9',d:p=>`Tem um X9 em ${p} entregando as bocas da área.`,en:()=>[thug(1),thug(2)],cash:()=>2000,after:()=>{s.heat=clamp(s.heat-15);s.pol.inv=clamp(s.pol.inv-10)},extra:'-óleo, -investigação',rep:8},
 desmanche:{t:'🔧 Proteger o desmanche',req:()=>s.rep>=15,d:p=>`Uns caras querem roubar o desmanche do Cabeça em ${p}.`,en:()=>[thug(2),thug(2),thug(3)],cash:()=>ri(5000,8000),after:()=>{unlock('cabeca');rel('cabeca',15)},extra:'+relação Cabeça',rep:8},
 playboy:{t:'😈 Derrubar aviões do Playboy',req:()=>!s.playboyDown&&s.rep>=12,d:p=>`Os aviões do Playboy tão vendendo em ${p}.`,en:()=>[thug(2),thug(2),thug(3)],cash:()=>ri(2000,4000),after:()=>{unlock('playboy');s.clients+=3;rel('playboy',-15)},extra:'+3 clientes',rep:8},
 resgate:{t:'🧢 Resgatar o Biel',req:()=>s.npcs.biel.rel>=30&&s.rep>=10,d:p=>`Uns caras de ${p} pegaram o Biel por causa de uma dívida.`,en:()=>[thug(2),thug(3)],cash:()=>0,after:()=>rel('biel',30),extra:'+30 relação Biel',rep:8},
 milicia:{t:'🔥 Expulsar a milícia',req:()=>s.rep>=40,d:p=>`Uma milícia tá extorquindo os comerciantes de ${p}.`,en:()=>[{f:mkFace('mil'+Math.random(),{g:'m',bd:3,brow:1,mo:1,acc:['cap']}),n:'Miliciano',hp:40,atk:[10,18],acc:.6},{f:mkFace('mil2'+Math.random(),{g:'m',bd:1,brow:1,mo:2}),n:'Miliciano',hp:40,atk:[10,18],acc:.6},{f:mkFace('milb'+Math.random(),{g:'m',old:true,brow:1,mo:3,acc:['chain']}),n:'Chefe da milícia',hp:60,atk:[12,20],acc:.62,boss:1}],lethal:1,cash:()=>ri(15000,25000),after:()=>rel('pastor',5),extra:'',rep:14}
};
function genMission(){const ks=Object.keys(MISSIONS).filter(k=>!MISSIONS[k].req||MISSIONS[k].req());const k=pick(ks);s.missions.push({id:s.uid++,k,i:ri(0,PLACES.length-1),cash:P(MISSIONS[k].cash()),until:s.month+4})}
function doMission(id){
 const m=s.missions.find(x=>x.id===id);if(!m||m.i!==s.place)return toast(`Vá até ${PLACES[m.i].n}`);const M=MISSIONS[m.k];sheetFn=null;
 startCombat({title:M.t,lethal:M.lethal,enemies:M.en(),intro:M.d(PLACES[m.i].n),
  onWin:()=>{s.missions=s.missions.filter(x=>x!==m);s.cash+=m.cash;M.after();gainRep(M.rep);s.missionsDone++;log(`🎯 Missão concluída: ${M.t}${m.cash?` (+${fmt(m.cash)})`:''}.`)},
  onLose:()=>{s.missions=s.missions.filter(x=>x!==m);gainRep(-2);log(`🎯 Falhou: ${M.t}.`)},onFlee:()=>log('🏃 Recuou da missão. Ainda dá pra tentar.')});
 drawEvent();
}
const missDiff=M=>{const hp=M.en().reduce((a,e)=>a+e.hp*e.atk[1],0);return hp<700?'🟢 fácil':hp<1500?'🟡 médio':'🔴 difícil'};

/* ================= ATIVIDADES ================= */
const LIFE=[
 {id:'academia',t:'🏋️ Academia',d:'+saúde',c:90,fn:()=>{s.health=clamp(s.health+6);s.happy=clamp(s.happy+2);if(Math.random()<.08)meet('na academia');return'Treinou pesado o mês todo.'}},
 {id:'praia',t:'🏖️ Praia de Boa Viagem',d:'+humor',c:0,fn:()=>{s.happy=clamp(s.happy+4);if(Math.random()<.08)meet('na praia');return'Pegou um sol e tomou água de coco.'}},
 {id:'balada',t:'🍻 Balada no Recife Antigo',d:'+humor, conhecer gente',c:250,fn:()=>{s.happy=clamp(s.happy+10);s.health=clamp(s.health-1);gainRep(.5);if(Math.random()<.45)meet('na balada');return'Curtiu a noite.'}},
 {id:'igreja',t:'⛪ Igreja',d:'+humor, -óleo',c:0,fn:()=>{s.happy=clamp(s.happy+3);s.heat=clamp(s.heat-2);unlock('pastor','te recebeu na igreja');return'Foi no culto.'}},
 {id:'psico',t:'🧠 Psicólogo',d:'++humor',c:400,fn:()=>{s.happy=clamp(s.happy+12);return'Desabafou com o psicólogo.'}},
 {id:'medico',t:'🩺 Médico particular',d:'+muita saúde',c:900,fn:()=>{s.health=clamp(s.health+25);return'Fez um check-up completo.'}},
 {id:'resenha',t:'🗣️ Resenha na esquina',d:'+respeito',c:50,fn:()=>{gainRep(1.5);s.happy=clamp(s.happy+3);return'Ficou de resenha com a galera da área.'}},
 {id:'treino',t:'🎯 Treinar tiro no sítio',d:'+respeito (precisa de arma)',c:500,req:()=>s.weapon>=4,fn:()=>{gainRep(3);return'Treinou tiro num sítio afastado.'}},
 {id:'ferias',t:'🌴 Férias em Porto de Galinhas',d:'+muito humor, -óleo',c:5000,fn:()=>{s.happy=clamp(s.happy+30);s.heat=clamp(s.heat-20);if(Math.random()<.3)meet('em Porto de Galinhas');return'Passou uns dias de rei em Porto de Galinhas.'}}
];
function doLife(id){
 if(s.prison)return;const a=LIFE.find(x=>x.id===id),c=P(a.c);
 if(once(id))return toast('Já fez isso esse mês');if(s.cash<c)return toast(liso());if(a.req&&!a.req())return toast('Precisa de arma de fogo');
 s.cash-=c;mark(id);log(`${a.t.split(' ')[0]} ${a.fn()}`);save();render();
}
function sumir(){s.heat=clamp(s.heat-15);s.pol.inv=clamp(s.pol.inv-12);log('🫥 Deu um tempo, ficou na moita e não apareceu em lugar nenhum.');travel(s.place)}
/* ================= QTD ================= */
function qtyModal(title,max,unit,cb,label){
 max=Math.floor(max);if(max<=0)return toast('Não dá');
 $('#md').innerHTML=`<h2>${title}</h2>
  <div class="qb"><button class="alt" data-f=".25">25%</button><button class="alt" data-f=".5">50%</button><button class="alt" data-f="1">Máx</button></div>
  <input type="range" id="qr" min="1" max="${max}" value="${max}">
  <div class="qv"><span id="qn"></span><span id="qt"></span></div>
  <div class="row"><button class="alt" id="qc">Cancelar</button><button id="qo">${label}</button></div>`;
 const r=$('#qr'),upd=()=>{const v=+r.value;$('#qn').textContent=unit?(v+' un.'):fmt(v);$('#qt').textContent=unit?fmt(typeof unit==='function'?unit(v):v*unit):''};
 r.oninput=upd;upd();
 $('#md').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{r.value=Math.max(1,Math.floor(max*+b.dataset.f));upd()});
 $('#qc').onclick=()=>{$('#ov').classList.remove('on');drawEvent()};
 $('#qo').onclick=()=>{$('#ov').classList.remove('on');cb(+r.value);drawEvent()};
 $('#ov').classList.add('on');
}
function openQty(mode,id){
 const p=prod(id);
 if(mode==='buy'){const bp=buyPrice(id),max=Math.min(Math.floor(s.cash/bp),cap()-invCount());if(max<=0)return toast(s.cash<bp?'Sem grana':'Mochila cheia');qtyModal(`Comprar ${p.e} ${p.n} ${stars(s.mq[id])}`,max,bp,q=>trade('buy',id,q),'Comprar')}
 else qtyModal(`Vender ${p.e} ${p.n}`,s.inv[id]||0,q=>sellQuote(id,q),q=>trade('sell',id,q),'Vender');
}
/* ================= HEADER ================= */
function bar(l,v,c){return`<div class="bar">${l} <b style="color:var(--tx)">${Math.round(v)}</b><div class="t"><div class="f" style="width:${clamp(v)}%;background:${c}"></div></div></div>`}
/* ================= CORRE ================= */
function tabCorre(){
 const ic=invCount(),i=s.place,g=s.terr[i];
 let h='';
 if(s.feed[0])h+=`<div class="radio" onclick="go('mapa')">📻 ${s.feed[0].t} <small>(ver cidade)</small></div>`;
 if(s.wanted>s.month)h+=`<div class="news" style="background:#3a1418;border-color:#7a2a33;color:#ffb3bb">🚨 Você tá FORAGIDO até ${MESES[s.wanted%12]}. Qualquer viatura pode te reconhecer.</div>`;
 if(s.news)h+=`<div class="news">${s.news}</div>`;
 h+=`<div class="card"><h3>🛍️ MERCADO · ${pl().n.toUpperCase()}</h3><small>${gangTag(g)} · ⚠️ ${dots(effDg(i))} · 👮 ${dots(effPol(i))}${warAt(i)?' · ⚔️ GUERRA':''}${opAt(i)?' · 🚔 OPERAÇÃO':''}${discount()?` · Galego -${Math.round(discount()*100)}%`:''}</small>`;
 PRODUCTS.forEach(p=>{
  const pr=s.prices[p.id],o=s.inv[p.id]||0,st=s.stash[p.id]||0,sat=s.sat[i+'_'+p.id]||0;
  const dem=sat<.2?'<span style="color:var(--gr)">🔥 demanda alta</span>':sat<.5?'<span style="color:var(--ac)">demanda média</span>':'<span style="color:var(--rd)">❄️ demanda baixa</span>';
  h+=`<div class="prod"><div class="pi">${p.e}</div><div class="pn"><b>${p.n} ${vTag(p.id)}</b><small>${o?`🎒 ${o} ${stars(qOf(p.id))} · pagou ~${fmt(s.avg[p.id]||0)}`:'nenhum na mochila'}${st?` · 🏠 ${st}`:''}</small><small>${pr?dem:''}</small></div>
   <div class="pp">${pr?`${fmt(buyPrice(p.id))}<small>${stars(s.mq[p.id])}</small>${o?`<small style="color:var(--gr)">vende ~${fmt(sellQuote(p.id,1))}</small>`:''}`:'<span class="mu">em falta</span>'}</div>
   <div class="pb">${B('🛒 Comprar',`openQty('buy','${p.id}')`,!pr)}${B('💰 Vender',`openQty('sell','${p.id}')`,!pr||!o,'alt')}${B('🧪',`batizar('${p.id}')`,o<3,'alt sm')}</div></div>`;
 });
 h+=`<small style="display:block;margin-top:8px">★ = qualidade. Vender muito no mesmo bairro derruba o preço. 🧪 batizar rende mais e piora a qualidade.</small></div>`;
 h+=zapCard();
 h+=`<div class="card"><h3>📦 MEU ESTOQUE</h3><div class="kpi"><div>🎒 Mochila<b>${ic}/${cap()}</b></div><div>🏠 Casa<b>${cnt(s.stash)}/${stashCap()}</b></div><div>📦 Depósito<b>${depCount()}</b></div></div><button style="width:100%;margin-top:10px" onclick="openSheet(estoqueSheet)">📦 Abrir estoque</button></div>`;
 const[ok,why]=canOpenBoca();
 h+=`<div class="card"><h3>🏪 MINHAS BOCAS · ${s.bocas.length}/${maxBocas()}</h3>${s.bocas.length?`<div class="kpi" style="margin-bottom:6px"><div>🛒 Vendas/mês<b>${s.bocas.reduce((a,b)=>a+(b.last.sold||0),0)}</b></div><div>💰 Lucro/mês<b style="color:var(--gr)">${fmt(s.bocas.reduce((a,b)=>a+(b.last.profit||0),0))}</b></div><div>🏆 Total<b>${fmt(s.bocas.reduce((a,b)=>a+(b.totalP||0),0))}</b></div></div>`:''}`;
 if(!s.bocas.length)h+='<small>Você ainda não tem boca. Abra uma, mande aviões e mercadoria, e ela vende sozinha todo mês.</small>';
 s.bocas.forEach(b=>{const cr=bocaCrew(b),av=cr.filter(c=>c.role==='aviao').length;h+=`<div class="bocard" onclick="openSheet(()=>bocaSheet('${b.id}'))"><div class="top2"><b>🏪 ${PLACES[b.i].n}</b><small>${PRICES[b.price].n}</small></div><div class="faces-row">${cr.map(c=>face(c.face,26)).join('')||'<small class="mu">sem equipe</small>'}</div><div class="kpi"><div>📦 Parado<b>${cnt(b.stock)}</b></div><div>🛒 Vendeu<b>${b.last.sold||0}</b></div><div>💰 Lucro<b style="color:${(b.last.profit||0)>=0?'var(--gr)':'var(--rd)'}">${fmt(b.last.profit||0)}</b></div></div>${!av?'<small style="color:var(--rd)">⚠️ sem avião, não vende</small>':!cnt(b.stock)?'<small style="color:var(--ac)">⚠️ sem estoque</small>':''}</div>`});
 h+=`<div style="margin-top:10px">${ok?B(`➕ Abrir boca em ${pl().n} (${fmt(P(3000))})`,'openBoca()',s.cash<P(3000)||s.bocas.length>=maxBocas()):`<small>${why}</small>`}</div></div>`;
 if(s.log[0])h+=`<div class="card log"><h3>📰 ÚLTIMAS</h3>${s.log.slice(0,5).map(l=>`<div>${l.t}</div>`).join('')}</div>`;
 return h;
}
/* ================= MAPA ================= */
let mapV={x:0,y:0,w:300,h:380},mapSel=null,_drag=null,_dragged=false;
function bairroSheet(i){
 const Pl=PLACES[i],w=warAt(i),op=opAt(i),here=i===s.place,own=s.terr[i],bo=bocaAt(i),[okB,whyB]=canOpenBoca(i);
 const hero=own&&own!=='EU'?face(bossFaceG(own),58):`<div style="font-size:42px">${own==='EU'?'👑':'🏘️'}</div>`;
 let h=`<div class="sh-hero" style="--hc:${gCol(own)}88">${hero}<div><b>${here?'📍 ':''}${Pl.n}${Pl.party?' 🎉':''}</b><small>${gangTag(own)}${own&&own!=='EU'?` · chefe: ${GANGS[own].boss}`:''}</small></div></div>
 <div class="kpi"><div>⚠️ Perigo<b>${effDg(i)}/5</b></div><div>👮 Polícia<b>${effPol(i)}/5</b></div><div>💲 Preço<b>${Pl.pm>=1.15?'Alto':Pl.pm>=.95?'Médio':'Baixo'}</b></div></div>`;
 const L=[];
 if(w)L.push(`⚔️ Guerra: ${GANGS[w.a].n} x ${gName(w.b)} (até ${MESES[w.until%12]})`);
 if(op)L.push('🚔 Operação policial em andamento');
 if(HOUSES[s.house].at===i)L.push(`🏠 Sua casa: ${HOUSES[s.house].n}`);
 s.orders.filter(o=>o.i===i).forEach(o=>L.push(`📦 Entrega: ${o.q}x ${prod(o.pid).n} pra ${o.from}`));
 if(L.length)h+=`<div style="margin-top:10px;font-size:13px">${L.map(x=>`<div style="padding:3px 0">${x}</div>`).join('')}</div>`;
 h+=`<div class="btns" style="margin-top:12px">${tripBtns(i)}</div>${here?'':`<small>Ir é na hora, não gasta mês. ${canWalk(i)?'Pertinho, dá pra ir a pé.':''}</small>`}`;
 h+=spotsHtml(i)+garHtml(i);
 const fms=(s.fm||[]).filter(m=>m.i===i&&!m.done);if(fms.length){h+=`<h3 class="sh3">🏴 MISSÕES DA FACÇÃO AQUI</h3>`;fms.forEach(m=>{h+=A(FMIS[m.k].t,`${fmt(m.pay)} · +${FMIS[m.k].xp} XP`,here?B('Fazer',`doFMis(${m.id})`):'')})}
 h+=`<h3 style="font-size:12px;color:var(--ac);margin:14px 0 6px">🏪 BOCA</h3>`;
 if(bo)h+=`<div class="bocard" onclick="openSheet(()=>bocaSheet('${bo.id}'))"><div class="top2"><b>Sua boca aqui</b><small>${PRICES[bo.price].n}</small></div><div class="faces-row">${bocaCrew(bo).map(c=>face(c.face,26)).join('')}</div><small>📦 ${cnt(bo.stock)} un. · 💰 ${fmt(bo.last.net||0)} no último mês · toque pra gerenciar</small></div>`;
 else if(!okB)h+=`<small>${whyB}</small>`;
 else if(!here)h+=`<small>Vá até ${Pl.n} pra abrir uma boca aqui.</small>`;
 else h+=B(`➕ Abrir boca aqui (${fmt(P(3000))})`,'openBoca()',s.cash<P(3000)||s.bocas.length>=maxBocas());
 const ms=s.missions.filter(m=>m.i===i);
 if(ms.length){h+=`<h3 style="font-size:12px;color:var(--ac);margin:14px 0 6px">🎯 MISSÕES AQUI</h3>`;ms.forEach(m=>{const M=MISSIONS[m.k];h+=A(`${M.t}${M.lethal?' ☠️':''}`,`${missDiff(M)}${m.cash?' · '+fmt(m.cash):''}`,here?B('Executar',`doMission(${m.id})`,0,'red'):'<small>vá até lá</small>')})}
 if(own==='EU'){const gd=guards(i),freeS=s.crew.filter(c=>c.role!=='aviao'&&(c.loc==='livre'||c.loc==='escolta'));h+=`<h3 class="sh3">🏴 SEU TERRITÓRIO</h3><div class="kpi"><div>💰 Rende<b>${fmt(P(3500+Pl.dg*2000))}/mês</b></div><div>🛡️ Guardas<b>${gd.length}</b></div><div>💪 Defesa<b>${gd.reduce((a,c)=>a+mPow(c),0)}</b></div></div>${gd.length?`<div class="faces-row" style="margin-top:6px">${gd.map(c=>face(c.face,28)).join('')}</div>`:''}<small style="display:block;margin-top:6px">Guardas defendem sozinhos se forem fortes e entram na briga se atacarem.</small>${freeS.length?`<div class="chips" style="margin-top:6px">${freeS.map(c=>`<div class="chipb" onclick="moveTo('${c.id}','T${i}')">${face(c.face,26)}💪 ${esc(c.n.split(' ')[0])} ➕</div>`).join('')}</div>`:''}`}
 if(s.bonde&&own!=='EU'){h+=`<h3 class="sh3">👑 TOMAR O BAIRRO</h3>`;h+=here?B(`⚔️ Invadir (${invadeSquad(i).length} inimigos)`,`invade(${i})`,0,'red'):'<small>Vá até lá pra invadir.</small>'}
 if(own&&own!=='EU'&&own!==s.member&&!s.ally[own]){h+=`<h3 class="sh3">🔫 BOCA DA ${GANGS[own].s}</h3>`;h+=here?B(`🔫 Tomar a carga deles (${2+Math.floor(Pl.dg/2)} soldados)`,`raidRival(${i})`,(s.raidCD[i]??-9)>s.month-3,'red')+'<small style="display:block;margin-top:4px">Rouba as drogas e o caixa da boca deles. Eles vão querer vingança.</small>':'<small>Vá até lá pra assaltar a boca deles.</small>'}
 return h;
}
/* ================= ABAS ================= */
function tabRua(){
 const es=escolta(),R=rsub;
 let h=ruaSeg();if(R==='geral')h+=`<div class="card"><h3>💪 SUA FORÇA: ${power()}</h3><div class="faces-row" style="margin-bottom:6px">${face(myFace(),40,'ring')}${es.slice(0,6).map(c=>face(c.face,34)).join('')}</div><small>Escolta: ${es.length} (até 6 lutam com você). Nas tretas você joga por turnos.</small></div>`;
 if(R==='geral')h+=careerCard()+ameacasCard()+blindCard()+corresCard()+affCard();
 if(R==='equipe'){h+=orgBoard();h+=`<div class="card"><h3>👥 EQUIPE · ${s.crew.length}/${crewMax()}</h3>`;
 h+=s.crew.length?s.crew.map(crewRow).join(''):'<small>Ninguém na equipe ainda. Contrate abaixo: 🛵 aviões vendem nas bocas, 💪 soldados protegem e lutam.</small>';
 h+=`<div class="hd" style="margin:12px 0 6px;display:flex;justify-content:space-between;align-items:center"><h3 class="sh3" style="margin:0">🆕 QUEREM ENTRAR · ${s.cands.length}</h3>${B(`🔄 Rodar a quebrada (${3-(s.rodM===s.month?s.rodN:0)})`,'rodarQuebrada()',(s.rodM===s.month?s.rodN:0)>=3,'alt')}</div>`;
 s.cands.forEach(c=>{h+=candRow(c)});
 h+=`<div style="margin-top:8px">${A(`🔫 Armamento da tropa: ${s.tl}/3`,TL[s.tl]!=null?`Próximo: ${fmt(P(TL[s.tl]))} · soldados batem mais`:'No máximo',B('Melhorar','upTL()',TL[s.tl]==null||s.cash<P(TL[s.tl])))}</div></div>`;}
 const D=s.npcs.delegado,SG=s.npcs.sgt,AD=s.npcs.adv;
 if(R==='geral'){h+=`<div class="card"><h3>👮 POLÍCIA</h3>${bar('🔎 Investigação contra você',s.pol.inv,'linear-gradient(90deg,#b67cff,#ff4d5e)')}<small style="display:block;margin:6px 0">${s.pol.inv>=80?'🚨 Operação pode acontecer a qualquer momento!':s.pol.inv>=60?'⚠️ Tem inquérito aberto contra você.':s.pol.inv>=30?'👀 A polícia já sabe seu nome.':'😎 Ninguém tá de olho em você.'} Sobe com óleo, bocas e equipe grande. Chegando em 100 vem operação com mandado.</small>
  <div class="btns">${B('🫥 Dar um tempo (passa 1 mês)','sumir()',0,'alt')}${AD.known?B('⚖️ Advogado','npcAct("adv","consulta")',once('adv_consulta'),'alt'):''}${SG.known?B(s.arrego?'👮 Arrego ativo':'👮 Arrego com Sargento','npcAct("sgt","arrego")',0,'alt'):''}</div>
  ${D.known?`<div style="margin-top:8px">${npcCard('delegado')}</div>`:''}</div>`;
 h+=`<div class="card"><h3>🎯 MISSÕES</h3>`;
 if(!s.missions.length)h+='<small>Nenhuma missão agora. Aparecem novas todo mês.</small>';
 s.missions.forEach(m=>{const M=MISSIONS[m.k],ok=m.i===s.place;h+=A(`${M.t}${M.lethal?' ☠️':''} · ${missDiff(M)}`,`${M.d(PLACES[m.i].n)} ${m.cash?fmt(m.cash):''} ${M.extra?'· '+M.extra:''} · +${M.rep} respeito · até ${MESES[m.until%12]}`,ok?B('Executar',`doMission(${m.id})`,0,'red'):B(`📍 Ver`,`go('mapa');openBairro(${m.i})`,0,'alt'))});
 h+=`</div>`;}if(R==='arsenal'){h+=`<div class="card"><h3>🎒 INVENTÁRIO</h3><div class="row" style="margin-bottom:8px">${B('🎒 Equipamento e mochila',"openSheet(eqSheet)")}${B('📦 Mercadoria',"invTab='mochila';openSheet(estoqueSheet)",0,'alt')}${B('🔫 Armas',"invTab='armas';openSheet(estoqueSheet)",0,'alt')}</div>`;
 const wc={};s.arsenal.forEach(i=>wc[i]=(wc[i]||0)+1);const vc={};s.vestInv.forEach(l=>vc[l]=(vc[l]||0)+1);
 h+=`<small>Na mão: <b>${WEAP[s.weapon].e} ${WEAP[s.weapon].n}</b> · Vestindo: <b>${VESTS[s.vest].n}</b>. Toque pra equipar. Dê itens pra equipe na ficha de cada um (aba Rua → Equipe).</small>
 <div class="inv-grid"><div class="inv-it ${!s.weapon?'on':''}" onclick="equipWeapon(0)"><span>✊</span><b>Desarmado</b>menos risco</div>${Object.keys(wc).sort((a,b)=>a-b).map(i=>`<div class="inv-it" onclick="equipWeapon(${i})"><i>×${wc[i]}</i><span>${WEAP[i].e}</span><b>${WEAP[i].n}</b>guardada</div>`).join('')}${s.weapon?`<div class="inv-it on"><span>${WEAP[s.weapon].e}</span><b>${WEAP[s.weapon].n}</b>na mão</div>`:''}</div>
 <div class="inv-grid">${s.vest?`<div class="inv-it on" onclick="equipVest(0)"><span>🦺</span><b>${VESTS[s.vest].n}</b>vestindo</div>`:''}${Object.keys(vc).map(l=>`<div class="inv-it" onclick="equipVest(${l})"><i>×${vc[l]}</i><span>🦺</span><b>${VESTS[l].n}</b>guardado</div>`).join('')}<div class="inv-it"><span>🩹</span><b>${s.items.kit} kits</b>médico</div><div class="inv-it"><span>💣</span><b>${s.items.gran}</b>granadas</div></div>`;
 h+=`<h3 class="sh3">🎒 MOCHILA · CABE ${BAGS[s.bag].cap} (+${car()?car().cap:0} carro, +${escolta().length*45} escolta)</h3>`;
 BAGS.forEach((g,k)=>{if(!k)return;h+=A(`${g.e} ${g.n}`,`cabe ${g.cap}${g.rep?` · resp. ${g.rep}+`:''} · ${fmt(P(g.c))}`,s.bag>=k?'<small>✅</small>':B('Comprar',`buyBag(${k})`,s.cash<P(g.c)||s.rep<g.rep))});
 if(s.arsenal.length)h+=`<small style="display:block;margin-top:8px">Vender (50%):</small><div class="chips" style="margin-top:4px">${Object.keys(wc).map(i=>`<button class="alt" style="padding:6px 9px;font-size:11px" onclick="sellWeapon(${i})">💸 ${WEAP[i].n} ${fmt(P(WEAP[i].c)*.5)}</button>`).join('')}</div>`;
 h+=`</div><div class="card"><h3>🔫 CONTATO DE ARMAS</h3><div class="wgrid">${WEAP.map((w,i)=>[w,i]).slice(1).sort((a,b)=>a[0].p-b[0].p).map(([w,i])=>{let has,eq,lock;has=s.arsenal.includes(i),eq=s.weapon===i,lock=s.rep<w.rep&&!has&&!eq;return`<div class="wcard ${eq?'eq':''} ${lock&&!has?'lock':''}"><div class="we">${wIcon(i,64)}</div><b>${w.n}</b><small class="wsp">${wSpec(i)}</small><div class="st"><span>💥 Dano</span><i style="width:${Math.min(100,w.d[1]/130*100)}%"></i></div>${w.mag?`<div class="st"><span>🔫 Pente ${w.mag}</span><i style="width:${Math.min(100,w.mag/32*100)}%"></i></div>`:''}<div class="st"><span>🎯 Mira</span><i style="width:${w.acc*100}%"></i></div><div class="st"><span>🤫 Discreta</span><i style="width:${Math.max(8,(3-w.hv)/3*100)}%"></i></div><small>${eq?'✅ na mão · ':''}${has?`🎒 ${s.arsenal.filter(x=>x===i).length} guardada(s) · `:''}${lock?`🔒 respeito ${w.rep}`:fmt(P(w.c))}</small>${has?B('🔁 Equipar',`equipWeapon(${i})`,0,'alt'):''}${B(eq||has?'➕ Comprar outra':'Comprar',`buyWeapon(${i})`,s.cash<P(w.c)||lock)}</div>`}).join('')}</div>`;
 VESTS.slice(1).forEach((v,k)=>h+=A(`🦺 ${v.n}`,`-${v.r*100}% dano · ${fmt(P(v.c))}${v.rep?` · resp. ${v.rep}+`:''} · compre extras pra equipe`,B('Comprar',`buyVest(${k+1})`,s.cash<P(v.c)||s.rep<v.rep)));
 h+=A(`💣 Granada (tem ${s.items.gran})`,`${fmt(P(2500))} · resp. 35+`,B('Comprar','buyGran()',s.cash<P(2500)||s.rep<35));
 h+=`</div>`;}if(R==='faccoes'){h+=rankCard()+`<div class="card"><h3>🏴 FACÇÕES</h3><small>${s.member?`Você é ${RANKS[s.rank]} da ${GANGS[s.member].n}.`:s.bonde?`Você comanda o ${esc(s.bonde.n)}.`:'Você corre sozinho.'}</small>`;
 for(const g in GANGS)h+=gangCard(g);
 h+=`</div>`;}if(R==='bonde'){h+=`<div class="card"><h3>👑 MEU BONDE</h3>`;
 if(!s.bonde)h+=A('Fundar seu bonde',`Respeito 40+ · ${fmt(P(30000))} · fora de facção`,B('Fundar','createBonde()',s.member||s.rep<40||s.cash<P(30000)));
 else{const mine=s.terr.map((g,i)=>g==='EU'?PLACES[i].n:null).filter(Boolean),[lv,cr]=bondeLevel();
  h+=`<div class="sh-hero" style="--hc:#6b4a1d"><div style="font-size:32px">${cr}</div><div><b>${esc(s.bonde.n)} <button class="alt" style="padding:2px 8px;font-size:11px" onclick="renameBonde()">✏️</button></b><small>Nível: ${lv} · ${s.bocas.length} bocas · ${mine.length} territórios · ${s.crew.length} na equipe</small></div></div>`;
  h+=`<small style="display:block;margin-bottom:6px">💰 Territórios renderam ${fmt(s.lastTerr||0)} no último mês. Territórios: ${mine.join(', ')||'nenhum'}. Toque num bairro no mapa pra invadir. Cada boca rodando dá muito respeito, e respeito libera melhorias.</small>`;
  BUPS.forEach(u=>{const has=s.bups[u.id];h+=A(`${u.n}${has?' ✅':''}`,`${u.d}${has?'':` · ${fmt(P(u.c))} · resp. ${u.rep}+`}`,has?'':B('Melhorar',`buyBup('${u.id}')`,s.rep<u.rep||s.cash<P(u.c)))});
 }
 h+=`</div>`;}if(R==='geral')h+=`<div class="card"><h3>🕊️ APOSENTADORIA</h3>${A('Largar o crime','Termina a vida',B('Largar','retire()',0,'alt'))}</div>`;
 return h;
}
function confirmReset(){showEvent({title:'🔄 Nova vida?',text:'Essa vida vai ser apagada.',choices:[{t:'Apagar e recomeçar',fn:()=>{s=null;try{localStorage.removeItem(KEY)}catch(e){}}},{t:'Cancelar'}]})}
/* ================= CADEIA ================= */
function tabCadeia(){
 const p=s.prison;
 let h=`<div class="card prison"><div class="nrow">${face(myFace(),64)}<div class="nb"><b style="font-size:17px">⛓️ ${p.place}</b><small>${p.pav} · Detento nº ${p.num} · ${p.why}</small><small>Respeito na cadeia: ${Math.round(p.prep)}${p.side?` · 🏴 ${GANGS[p.side].n}`:''}</small></div></div>
  <div class="prog"><i style="width:${(1-p.left/Math.max(p.left,p.total))*100}%"></i></div><small>Faltam <b>${p.left} meses</b> · Remição: 🔨 ${p.work%3}/3 · 📚 ${p.study%3}/3 (a cada 3, -1 mês)</small></div>`;
 const T=[['work','🔨','Oficina',`+${fmt(P(150))}, remição`],['study','📚','Escola',s.edu.medio?'remição':'remição + EJA'],['gym','💪','Malhar','+saúde'],['call','📞','Ligar pra família','+humor'],['cards','🃏','Baralho','aposta'],['cantina','🛒','Cantina',fmt(P(100))],['pateo','👊','Pátio','+respeito'],['recurso','⚖️','Recurso',fmt(P(5000))]];
 h+=`<div class="card"><h3>🗓️ ESSE MÊS · 1X CADA</h3><div class="grid-acts">${T.map(([a,e,t,d])=>`<button class="alt tile ${once('pr_'+a)?'done':''}" ${once('pr_'+a)?'disabled':''} onclick="prisonAct('${a}')"><span>${e}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>
  <div class="row" style="margin-top:12px">${B('⏭️ Passar o mês',"prisonAct('passar')")}${B('⏩ Cumprir o resto',"prisonAct('cumprir')",0,'alt')}</div></div>`;
 h+=prisonOutCard();
 if(!p.side)h+=`<div class="card"><h3>🏴 FACÇÃO NA CADEIA</h3><small>Fechar com uma facção dá proteção lá dentro, mas as outras ficam de olho.</small><div class="btns">${liveGangs().map(g=>B(`${GANGS[g].s} · ${GANGS[g].boss}`,`prisonSide('${g}')`,0,'alt')).join('')}</div></div>`;
 if(s.bocas.length)h+=`<div class="card"><h3>🏪 SUAS BOCAS LÁ FORA</h3>${s.bocas.map(b=>A(`🏪 ${PLACES[b.i].n}`,`📦 ${cnt(b.stock)} un. · último mês ${fmt(b.last.net||0)}`)).join('')}<small>A equipe segue vendendo, mas mais devagar.</small></div>`;
 h+=`<div class="card log"><h3>📰 ÚLTIMAS</h3>${s.log.slice(0,6).map(l=>`<div>${l.t}</div>`).join('')}</div>`;
 return h;
}
/* ================= INÍCIO / FIM ================= */
function genFaceOpts(){faceOpts=Array.from({length:8},(_,k)=>mkFace('opt'+Math.random(),{g:k<5?'m':'f',young:true,bd:k<5&&Math.random()<.3?1:0}));rostosDeJogador().slice(0,8).forEach((id,k)=>{const e=REGISTRO_ARTE[id];faceOpts[k]=mkFace('opt'+id,{g:e.sexo||'m',young:true,sk:e.pele,art:id})});selFace=faceOpts[0]}
function renderStart(){
 if(!faceOpts)genFaceOpts();
 $('#app').innerHTML=`<div class="wrap anim">${cloudStartCard()}<div class="hero"><div style="display:flex;justify-content:center">${face(selFace,96,'ring')}</div><h1 style="margin-top:12px">O CORRE</h1><p>Recife · simulador de vida no crime</p></div>
 <div class="card"><h3>😎 ESCOLHA SEU ROSTO</h3><div class="faces">${faceOpts.map((f,k)=>`<div onclick="selName=document.getElementById('nm').value;selFace=faceOpts[${k}];renderStart()" style="cursor:pointer">${face(f,52,f===selFace?'ring':'')}</div>`).join('')}</div>
 <button class="alt" style="width:100%;margin:6px 0" onclick="selName=document.getElementById('nm').value;genFaceOpts();renderStart()">🎲 Sortear outros rostos</button>
 <input type="text" id="nm" maxlength="20" placeholder="Seu nome" value="${esc(selName)}">
 <p class="mu" style="font-size:14px;margin-bottom:10px">Você tem 18 anos e mora em Abreu e Lima. Sua família, seus estudos e a sorte são sorteados. Os contatos aparecem conforme você vive.</p>
 <button style="width:100%;padding:14px" onclick="newGame(document.getElementById('nm').value.trim())">🚀 Começar a vida</button></div>
 <div class="card"><h3>💡 DICAS</h3><small>• ⏳ no meio passa 1 mês ou 1 ano.<br>• Abra uma boca, mande aviões e mercadoria. Ela gera sozinha.<br>• Respeito vem de gerar, entregar encomenda, missão, treta e boca rodando.<br>• 🔎 Investigação em 100 = operação com mandado.<br>• Facções, chefes e NPCs são fictícios.</small></div><p class="mu" id="versao" style="text-align:center;font-size:12px;margin:14px 0 4px">🧪 versão de teste ${__VERSAO__}</p></div>`;
}
function title(){
 return tituloDaVida(netWorth(),{bosses:s.bosses,pastorExit:!!s.pastorExit,cause:s.cause},s?s.infl:1);
}
function renderEnd(){
 $('#app').innerHTML=`<div class="wrap anim"><div class="hero"><div style="display:flex;justify-content:center">${face(s.face,96,s.cause==='aposentou'?'ring':'dead')}</div><h1 style="font-size:26px;margin-top:10px">${esc(s.name)} ${esc(s.sn)}</h1><p>${DEATH[s.cause]}<br>Fim aos ${s.age} anos.</p></div>
  <div class="card" style="text-align:center"><h3>${title()}</h3><div class="grid2" style="margin-top:8px">
  <div class="stat"><small>Patrimônio</small><b>${fmt(netWorth())}</b></div><div class="stat"><small>Recorde</small><b>${fmt(s.maxNet)}</b></div>
  <div class="stat"><small>Prisões</small><b>${s.arrests}</b></div><div class="stat"><small>Filhos</small><b>${s.kids.length}</b></div>
  <div class="stat"><small>Missões</small><b>${s.missionsDone}</b></div><div class="stat"><small>Escolaridade</small><b style="font-size:13px">${eduLevel()}</b></div></div></div>
  <div class="card log"><h3>📖 ÚLTIMOS MOMENTOS</h3>${s.log.slice(0,10).map(l=>`<div><span class="m">${l.a} anos · </span>${l.t}</div>`).join('')}</div>
  <button style="width:100%;padding:14px" onclick="s=null;faceOpts=null;try{localStorage.removeItem(KEY)}catch(e){};render()">🔄 Nova vida</button></div>`;
}
/* ================= RENDER ================= */
function go(t){tab=t;_anim=true;render();if(typeof scrollTo!=='undefined')scrollTo(0,0)}
if(typeof document!=='undefined'){
 document.addEventListener('click',e=>{if(e.target&&e.target.id==='ov'&&sheetFn&&!queue.length&&!combat)closeSheet()});
 setTimeout(()=>{load();render();drawEvent();carregarArte().then(()=>{if(!Object.keys(REGISTRO_ARTE).length)return;if(!s)faceOpts=null;render()})},0);
}

const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* ================= BONDES PARCEIROS ================= */
const AFF=dados_faccoes.AFF;
const affFace=id=>mkFace('aff'+id,AFF[id].lf);
const canAff=()=>!s.aff&&!s.bonde&&!s.member;
function affProposal(id,asked){
 id=id||pick(Object.keys(AFF));const A0=AFF[id];if(!canAff())return;
 showEvent({title:`🤝 Proposta do ${A0.n}`,face:affFace(id),text:`<b>${A0.l}</b>, frente do ${A0.n}: <i>"${A0.q}"</i><br><br>${A0.e} <b>${A0.b}:</b> ${A0.d}<br><br>${asked?'Você que procurou eles.':'Eles viram teu corre e vieram oferecer.'}`,choices:[
  {t:`🤝 Fechar (${Math.round(A0.cut*100)}% das bocas)`,fn:()=>joinAff(id,A0.cut)},
  {t:'💬 Negociar a porcentagem',fn:()=>{if(Math.random()<.45+s.rep/250){const c=Math.max(.08,A0.cut-.06);log(`💬 ${A0.l} aceitou baixar pra ${Math.round(c*100)}%.`);joinAff(id,c)}else{s.affCD=s.month+4;log(`😒 ${A0.l} não gostou da conversa e foi embora.`)}}},
  {t:'🙅 Recusar',fn:()=>{s.affCD=s.month+3}}]});
}
function joinAff(id,cut){
 const A0=AFF[id];if(cut==null)cut=A0.cut;s.aff={id,t:A0.t,cut,m:0,paid:0,n:A0.n};gainRep(4);
 if(A0.t==='armas'){if(!s.weapon)s.weapon=5;else s.arsenal.push(5);s.vestInv.push(1);log(`🔫 O ${A0.n} te deu uma Pistola 9mm e um Colete leve.`)}
 log(`🤝 Fechou com o ${A0.n} (${Math.round(cut*100)}% das bocas).`);feed(`🤝 ${s.name} agora corre com o ${A0.n}.`);save();render();
}
function leaveAff(silent){
 if(!s.aff)return;if(s.aff.owe){payAny(s.aff.owe);s.aff.owe=0}const A0=AFF[s.aff.id];
 if(silent){log(`🤝 Saiu do ${A0.n} pra seguir outro caminho.`);s.aff=null;return}
 showEvent({title:`🚪 Sair do ${A0.n}?`,face:affFace(s.aff.id),text:`${A0.l}: "Quem sai sem acertar, acerta depois."`,choices:[
  {t:`💸 Sair na paz (${fmt(P(8000))})`,disabled:avail()<P(8000),fn:()=>{payAny(P(8000));log(`🤝 Saiu do ${A0.n} na paz.`);s.aff=null;s.affCD=s.month+6}},
  {t:'🚪 Sair sem pagar',fn:()=>{log(`🚪 Saiu do ${A0.n} sem acertar.`);s.aff=null;s.affCD=s.month+12;if(Math.random()<.6)startCombat({title:`😠 Cobrança do ${A0.n}`,enemies:[thug(2),thug(3),thug(2)],onWin:()=>gainRep(5)})}},
  {t:'Ficar'}]});
}
function affGoods(base){const a=s.aff,ids=shuf(['skunk','bala','pedra','po','haxixe','maconha','doce']).slice(0,a.t==='merc'?3:1),out=[];
 ids.forEach(pid=>{const q=Math.round(base/ids.length*(pid==='po'?.35:pid==='pedra'?.6:1));if(s.bocas.length){const per=Math.ceil(q/s.bocas.length);s.bocas.forEach(b=>{const old=b.stock[pid]||0,cu=Math.round(mid(pid)*.2);b.avgc[pid]=Math.round(((b.avgc[pid]||cu)*old+cu*per)/(old+per));b.stock[pid]=old+per})}else addDep(pid,q,Math.round(mid(pid)*.2));s.q[pid]=Math.max(qOf(pid),.85);out.push(`${q}x ${prod(pid).e} ${prod(pid).n}`)});
 log(`📦 O ${a.n} mandou ${out.join(', ')} ${s.bocas.length?'direto pras suas bocas':'pro seu depósito'}.`)}
function affCons(){const a=s.aff;if(!a||a.consM===s.month)return;const q=a.t==='merc'?1800+600*s.bocas.length:750+240*s.bocas.length,ids=shuf(['skunk','bala','pedra','po','haxixe']).slice(0,3);let val=0,out=[];
 ids.forEach(pid=>{const n=Math.round(q/3*(pid==='po'?.35:pid==='pedra'?.6:1)),cu=Math.round(mid(pid)*.45);val+=n*cu;out.push(`${n}x ${prod(pid).e} ${prod(pid).n}`);if(s.bocas.length){const per=Math.ceil(n/s.bocas.length);s.bocas.forEach(b=>{const old=b.stock[pid]||0;b.avgc[pid]=Math.round(((b.avgc[pid]||cu)*old+cu*per)/(old+per));b.stock[pid]=old+per})}else addDep(pid,n,cu)});
 a.consM=s.month;a.owe=(a.owe||0)+Math.round(val*1.1);log(`🤝 Pegou no consignado com o ${a.n}: ${out.join(', ')}. Deve ${fmt(Math.round(val*1.1))} no fim do mês.`);toast('📦 Mercadoria no consignado!');save();render()}
function monthlyAff(){
 if(s.aff&&(s.bonde||s.member)){leaveAff(true);return}
 if(s.aff){
  const a=s.aff;a.m++;
  if(a.owe){const o=a.owe;payAny(o);a.owe=0;log(`💸 Acertou ${fmt(o)} do consignado com o ${a.n}.`)}
  affGoods(a.t==='merc'?1200+450*s.bocas.length:360+120*s.bocas.length);
  if(a.t==='armas'&&a.m%3===0){const w=pick([4,5,6,7,8]);s.arsenal.push(w);log(`🔫 O ${a.n} te mandou um(a) ${WEAP[w].n}.`)}
  if(a.t==='prot'){s.pol.inv=clamp(s.pol.inv-3);s.heat=clamp(s.heat-3)}
  if(a.m%4===0&&!s.bocas.length&&Math.random()<.5)showEvent({title:`😒 ${AFF[a.id].l} cobrando`,face:affFace(a.id),text:'"Tô te dando tudo e não vejo boca nenhuma rodando. Ou abre uma boca ou paga a parte."',choices:[{t:`💸 Pagar ${fmt(P(5000))}`,disabled:avail()<P(5000),fn:()=>{payAny(P(5000))}},{t:'🙏 Prometer abrir',fn:()=>{}}]});
 }else if(canAff()&&s.rep>=10&&(s.affCD??-1)<s.month&&Math.random()<.12)affProposal();
}
const affFighter=()=>s.aff&&(s.aff.t==='armas'||s.aff.t==='prot')?s.aff:null;
function affCard(){
 let h=`<div class="card"><h3>🤝 BONDE PARCEIRO</h3>`;
 if(s.aff){const A0=AFF[s.aff.id];h+=`<div class="nrow">${face(affFace(s.aff.id),56)}<div class="nb"><b>${A0.n}</b><small>Frente: ${A0.l} · ${s.aff.m} meses juntos</small><small style="color:var(--ac)">${A0.e} ${A0.b} · fica com ${Math.round(s.aff.cut*100)}% das bocas · já levou ${fmt(s.aff.paid||0)}</small></div></div><div class="ds" style="margin-top:6px">${A0.d}</div><div class="btns">${B(s.aff.consM===s.month?'📦 Consignado já pego esse mês':`📦 Pegar mercadoria no consignado (~${s.aff.t==='merc'?600+200*s.bocas.length:250+80*s.bocas.length} un.)`,'affCons()',s.aff.consM===s.month,'gold')}${B('🚪 Sair do bonde','leaveAff()',0,'red')}${s.aff.owe?`<small style="color:var(--rd)">Devendo ${fmt(s.aff.owe)} do consignado (desconta no fim do mês)</small>`:''}</div>`}
 else if(s.bonde||s.member)h+=`<small>Você ${s.bonde?'tem seu próprio bonde':'é de facção'}, então não fecha com bonde parceiro.</small>`;
 else{h+=`<small>Bondes menores fazem proposta pra quem tá crescendo (respeito 10+). Você ganha mercadoria, armas ou proteção e eles ficam com uma parte do lucro das bocas.</small>`;
  h+=`<div class="chips" style="margin-top:8px">${Object.entries(AFF).map(([k,a])=>`<div class="chipb" style="cursor:default">${face(affFace(k),28)}${a.e} ${a.n} · ${Math.round(a.cut*100)}%</div>`).join('')}</div>`;
  h+=`<div style="margin-top:8px">${B('📞 Procurar um bonde pra fechar',"s.affCD=s.month+2;affProposal(null,true)",s.rep<10||(s.affCD??-1)>=s.month)}</div>`}
 return h+'</div>';
}
/* ================= CORRES DE RUA ================= */
function corre(k){
 const key='rua_'+k;if(once(key))return toast('Já fez esse corre esse mês');if(s.prison)return;
 switch(k){
  case'paredao':{const v=P(3000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);mark(key);payAny(v);
   if(Math.random()<.15+effPol(s.place)*.03){s.heat=clamp(s.heat+8);log('🚔 A polícia acabou com o paredão antes de começar. Perdeu o investimento.');break}
   let g=Math.round(P(ri(3000,9000))*(1+s.rep/60)),ps=0;
   PRODUCTS.filter(p=>p.party).forEach(p=>{const q=Math.min(s.inv[p.id]||0,ri(15,40));if(q){ps+=Math.round(q*mid(p.id)*1.8*qMult(qOf(p.id)));remInv(p.id,q)}});
   s.cash+=g+ps;s.heat=clamp(s.heat+8);gainRep(4);s.clients+=ps?2:1;s.happy=clamp(s.happy+8);
   log(`🎉 Organizou um paredão em ${pl().n}: ${fmt(g)} de entrada e bebida${ps?` + ${fmt(ps)} vendendo loló/bala/doce`:''}.`);toast(`🎉 +${fmt(g+ps)}`);if(Math.random()<.3)meet('no seu paredão');break}
  case'racha':{if(!car())return toast('Precisa de carro ou moto');showEvent({title:'🏁 Racha na Agamenon',text:`Apostam contra você. Seu ${car().n}${carObj().tun?' (tunado)':''} tem chance de ~${Math.round(Math.min(.8,.35+carFuga()*1.2)*100)}%.`,choices:[
    ...[2000,10000,30000].map(a=>({t:`🏁 Apostar ${fmt(P(a))}`,disabled:avail()<P(a),fn:()=>{mark(key);if(Math.random()<.1+effPol(s.place)*.02){s.heat=clamp(s.heat+15);log('🚔 A polícia chegou no racha!');if(Math.random()<.4)policeEvent();return}if(Math.random()<Math.min(.8,.35+carFuga()*1.2)){s.cash+=P(a);gainRep(3);log(`🏁 Ganhou o racha! +${fmt(P(a))}.`)}else{payAny(P(a));log(`🏁 Perdeu o racha. -${fmt(P(a))}.`)}}})),{t:'Desistir'}]});return}
  case'frete':{const room=cap()-invCount();if(room<20)return toast('Precisa de 20+ de espaço na mochila');mark(key);const pay=P(4000+s.rep*90);
   if(Math.random()<.15+s.heat/300){log('🚓 Te pararam no meio do frete do Paraguaio...');s.heat=clamp(s.heat+10);policeEvent();return}
   s.cash+=pay;rel('paraguaio',4);s.heat=clamp(s.heat+5);gainRep(2);log(`🚚 Fez um frete pro Paraguaio. +${fmt(pay)}.`);toast(`🚚 +${fmt(pay)}`);break}
  case'carteado':{const v=P(500);if(avail()<v)return toast(liso());mark(key);if(Math.random()<.47){s.cash+=v*2;gainRep(1);log(`🃏 Limpou a mesa no carteado: +${fmt(v*2)}.`)}else{payAny(v);log('🃏 Perdeu no carteado.')}break}
  case'banca':{const g=s.terr[s.place];if(g&&g!=='EU'&&g!==s.member)return toast('Só abre banca em bairro neutro ou seu');if((s.bancas||[]).includes(s.place))return toast('Já tem banca aqui');if((s.bancas||[]).length>=3)return toast('Máximo de 3 bancas');const v=P(20000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);s.bancas=(s.bancas||[]).concat(s.place);gainRep(3);log(`🎰 Abriu uma banca de jogo do bicho em ${pl().n}.`);break}
 }
 save();render();
}
function monthlyBancas(){if(!(s.bancas||[]).length)return;let t=0;s.bancas.forEach(i=>{t+=P(2500+s.rep*45)*(PLACES[i].pm)});t=Math.round(t);s.cash+=t;s.lastBancas=t;s.heat=clamp(s.heat+s.bancas.length);s.pol.inv=clamp(s.pol.inv+s.bancas.length*.4)}
function corresCard(){
 const C=[['paredao','🎉','Organizar paredão',`${fmt(P(3000))} · vende loló/bala/doce da mochila`],['racha','🏁','Racha',car()?'aposta com seu carro':'precisa de veículo'],['frete','🚚','Frete pro Paraguaio',`~${fmt(P(4000+s.rep*90))} · risco de blitz`],['carteado','🃏','Carteado',`aposta ${fmt(P(500))}`]];
 let h=`<div class="card"><h3>💸 CORRES DE RUA · 1X POR MÊS CADA</h3><div class="grid-acts" style="grid-template-columns:1fr 1fr">${C.map(([k,e,t,d])=>`<button class="alt tile ${once('rua_'+k)?'done':''}" ${once('rua_'+k)||(k==='racha'&&!car())?'disabled':''} onclick="corre('${k}')"><span>${e}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>`;
 const bn=s.bancas||[];h+=`<h3 class="sh3">🎰 BANCAS DE JOGO DO BICHO · ${bn.length}/3</h3><small>Rendem todo mês sozinhas (${fmt(P(2500+s.rep*45))}+ cada, mais em bairro rico).${bn.length?` Último mês: <b style="color:var(--gr)">${fmt(s.lastBancas||0)}</b> · ${bn.map(i=>PLACES[i].n).join(', ')}`:''}</small><div style="margin-top:6px">${B(`🎰 Abrir banca em ${pl().n} (${fmt(P(20000))})`,"corre('banca')",bn.length>=3||bn.includes(s.place)||avail()<P(20000))}</div>`;
 return h+'</div>';
}

// ===== v10: batidas com aviso, invasões anunciadas, propostas de facção =====
const bossF=g=>mkFace('boss'+g,GANGS[g].bf);
const GPROD=dados_mercado.GPROD;
const arregoCost=b=>P(3000)+Math.round(((b.last&&b.last.rev)||0)*.15);
const raidFalse=b=>(typeof isCop==='function'&&isCop()&&s.job.k==='pm'?.35:0)+.4+((b.up||{}).radio?.15:0)+(bocaCrew(b).some(c=>c.role==='gerente')?.1:0);
const arregoOk=b=>.85+((b.up||{}).radio?.1:0);
const RAIDM=dados_faccoes.RAIDM;
function warnRaid(b){b.raidAt=s.month+1;b.raidMode=null;feed(`👀 Movimentação estranha da PM perto de ${PLACES[b.i].n}.`);
 showEvent({title:`🚨 Olheiro avisou: batida em ${PLACES[b.i].n}`,face:mkFace('olheiro'+b.id,{g:'m',acc:['cap'],mo:2,sh:3}),text:`"Patrão, a PM tá rondando a boca de ${PLACES[b.i].n}. Vão bater no próximo mês, certeza." Tem ${cnt(b.stock)} un. lá e ${bocaCrew(b).length} da equipe. Dá pra decidir agora ou depois na tela da boca.`,choices:raidChoices(b)})}
function raidChoices(b){const c=arregoCost(b);return[
 {t:`💸 Pagar arrego (${fmt(c)}) · ${Math.round(arregoOk(b)*100)}% de dar certo`,disabled:avail()<c,fn:()=>raidPick(b.id,'pay')},
 {t:`📦 Esvaziar a boca (estoque vai pro depósito)`,fn:()=>raidPick(b.id,'empty')},
 {t:'🏃 Tirar a equipe (ninguém roda, mas perde o estoque)',fn:()=>raidPick(b.id,'crew')},
 {t:`🎲 Arriscar (${Math.round(raidFalse(b)*100)}% de ser alarme falso)`,fn:()=>raidPick(b.id,'risk')}]}
function raidPick(bid,m){const b=s.bocas.find(x=>x.id===bid);if(!b||b.raidAt!==s.month+1)return;
 if(b.raidMode==='pay'&&m!=='pay')return toast('Já pagou o arrego');
 if(m==='pay'){if(b.raidMode==='pay')return;const c=arregoCost(b);if(avail()<c)return toast(liso());payAny(c);log(`💸 Pagou ${fmt(c)} de arrego pra PM não bater em ${PLACES[b.i].n}.`)}
 if(m==='empty'){let n=0;for(const id in b.stock){addDep(id,b.stock[id],b.avgc[id]||Math.round(mid(id)*.5));n+=b.stock[id]}b.stock={};b.avgc={};log(`📦 Esvaziou a boca de ${PLACES[b.i].n}: ${n} un. foram pro depósito.`)}
 b.raidMode=m;save();render()}
function resolveRaid(b,prison){const m=b.raidMode;b.raidAt=null;b.raidMode=null;
 if(m==='pay'){if(Math.random()<arregoOk(b)){log(`🤝 O arrego segurou. A PM passou reto pela boca de ${PLACES[b.i].n}.`);return 1}log(`😤 Pegaram o arrego e bateram mesmo assim em ${PLACES[b.i].n}!`);bocaRaid(b,prison);return .5}
 if(m==='empty'){s.pol.inv=clamp(s.pol.inv-3);gainRep(2);log(`😎 A PM bateu na boca de ${PLACES[b.i].n} e não achou NADA. Equipe de boa.`);feed(`🚔 PM faz operação em ${PLACES[b.i].n} e sai de mão vazia.`);return .5}
 if(m==='crew'){bocaRaid(b,prison,true);return .5}
 if(m==='risk'&&Math.random()<raidFalse(b)){log(`😮‍💨 Alarme falso: a PM não apareceu na boca de ${PLACES[b.i].n}.`);return 1}
 bocaRaid(b,prison);return .5}

// ----- invasões anunciadas -----
function warnInvasion(w){const g=w.a,i=w.i,n=w.until-s.month;
 showEvent({title:`🕵️ Informação: ${GANGS[g].s} vai invadir ${PLACES[i].n}`,face:bossF(g),text:`Um contato teu ouviu que ${GANGS[g].boss} tá juntando ${invK(i,g)} soldados da ${GANGS[g].n} pra tomar ${PLACES[i].n}. Vão chegar em <b>${n} ${n>1?'meses':'mês'}</b>. Tu tem guarda de ${guards(i).length} lá.`,choices:invChoices(w)})}
const invK=(i,g)=>2+Math.ceil(PLACES[i].dg/2)+(GANGS[g].pow>60?1:0);
const negCost=g=>P(8000+GANGS[g].pow*300);
function invChoices(w){const g=w.a;return[
 {t:`🛡️ Reforçar (${fmt(P(8000))}) · contrata ${w.reinf?'mais ':''}2 matadores`,disabled:avail()<P(8000)||(w.reinf||0)>=4,fn:()=>invAct(w.i,'reinf')},
 {t:`🤝 Negociar trégua (${fmt(negCost(g))})`,disabled:avail()<negCost(g)||s.gangRel[g]<-70,fn:()=>invAct(w.i,'neg')},
 {lethal:1,t:'⚔️ Atacar primeiro (pega eles desprevenidos)',fn:()=>invAct(w.i,'first')},
 {t:'👀 Esperar eles virem'}]}
function invAct(i,a){const w=s.city.wars.find(x=>x.i===i&&x.b==='EU');if(!w)return;const g=w.a;
 if(a==='reinf'){if(avail()<P(8000)||(w.reinf||0)>=4)return;payAny(P(8000));w.reinf=(w.reinf||0)+2;log(`🛡️ Contratou 2 matadores pra segurar ${PLACES[i].n}.`)}
 if(a==='neg'){const c=negCost(g);if(avail()<c)return toast(liso());payAny(c);s.city.wars=s.city.wars.filter(x=>x!==w);s.truce[g]=s.month+4;s.gangRel[g]=clamp(s.gangRel[g]+10,-100);log(`🤝 Fechou trégua com a ${GANGS[g].n}. Desistiram de ${PLACES[i].n}.`);feed(`🤝 ${gName('EU')} e ${GANGS[g].n} fazem trégua.`)}
 if(a==='first'){const k=Math.max(1,invK(i,g)-2);invadeAnim(PLACES[i].n,GANGS[g].s);startCombat({title:`⚔️ Pegando a ${GANGS[g].s} de surpresa`,lethal:1,extra:guards(i),enemies:Array.from({length:k},()=>gangSol(g)),
  onWin:()=>{s.city.wars=s.city.wars.filter(x=>x!==w);gainRep(7);s.gangRel[g]=clamp(s.gangRel[g]-10,-100);log(`💥 Desmontou o bonde da ${GANGS[g].n} antes da invasão.`);feed(`💥 ${gName('EU')} quebra ataque da ${GANGS[g].n} antes de começar.`)},
  onLose:()=>{w.until=Math.max(w.until-1,s.month+1);log(`😵 O ataque surpresa deu errado. A ${GANGS[g].s} vem mais cedo.`)}});return}
 save();render()}

// ----- ataque às bocas (fora do teu território) -----
function threatBoca(b,g,n){s.threats=s.threats||[];if(s.threats.some(t=>t.bid===b.id))return;s.threats.push({bid:b.id,g,at:s.month+(n||1),reinf:0});
 showEvent({title:`🏴 ${GANGS[g].s} de olho na tua boca`,face:bossF(g),text:`${GANGS[g].boss} mandou recado: "A boca de ${PLACES[b.i].n} agora é nossa." Vão aparecer lá ${n>1?`em ${n} meses`:'no próximo mês'}. Tem ${bocaCrew(b).filter(c=>c.role==='soldado').length} soldado(s) teu lá.`,choices:thChoices(b.id,g)})}
function thChoices(bid,g){const t=(s.threats||[]).find(x=>x.bid===bid),c=negCost(g)*.6|0;return[
 {t:`🛡️ Reforçar a boca (${fmt(P(6000))})`,disabled:avail()<P(6000)||(t&&t.reinf>=4),fn:()=>thAct(bid,'reinf')},
 {t:`💸 Pagar pra deixarem quieto (${fmt(c)})`,disabled:avail()<c,fn:()=>thAct(bid,'pay')},
 {t:'👀 Esperar'}]}
function thAct(bid,a){const t=(s.threats||[]).find(x=>x.bid===bid);if(!t)return;const g=t.g;
 if(a==='reinf'){if(avail()<P(6000)||t.reinf>=4)return;payAny(P(6000));t.reinf+=2;log('🛡️ Botou 2 matadores na boca.')}
 if(a==='pay'){const c=negCost(g)*.6|0;if(avail()<c)return;payAny(c);s.threats=s.threats.filter(x=>x!==t);s.gangRel[g]=clamp(s.gangRel[g]+8,-100);log(`💸 Pagou a ${GANGS[g].s} e eles largaram a boca de mão.`)}
 save();render()}
function resolveThreats(){s.threats=(s.threats||[]).filter(t=>{if(t.at>s.month)return true;const b=s.bocas.find(x=>x.id===t.bid),g=t.g;if(!b||s.deadG[g]||s.ally[g])return false;
 const sol=bocaCrew(b).filter(c=>c.role==='soldado'),k=Math.max(1,2+Math.ceil(PLACES[b.i].dg/2)-Math.floor(t.reinf/2)),pw=sol.reduce((a,c)=>a+mPow(c),0)+t.reinf*35;
 if(pw>k*30&&Math.random()<.75){sol.forEach(c=>{c.fights=(c.fights||0)+1;c.loy=clamp(c.loy+3)});gainRep(5);log(`🛡️ A boca de ${PLACES[b.i].n} segurou o ataque da ${GANGS[g].s} sozinha.`);feed(`🛡️ Ataque da ${GANGS[g].s} em ${PLACES[b.i].n} fracassa.`);return false}
 showEvent({title:`⚔️ A ${GANGS[g].s} chegou na boca!`,face:bossF(g),text:`${k} soldados da ${GANGS[g].n} na porta da boca de ${PLACES[b.i].n}.${t.reinf?' Teus matadores já seguraram parte deles.':''}`,choices:[
  {lethal:1,t:`🛡️ Defender${sol.length?` (+${sol.length} soldado da boca)`:''}`,fn:()=>{invadeAnim(PLACES[b.i].n,GANGS[g].s);startCombat({title:`🛡️ Defendendo a boca`,lethal:1,extra:sol,enemies:Array.from({length:k},()=>gangSol(g)),onWin:()=>{gainRep(7);s.gangRel[g]=clamp(s.gangRel[g]-10,-100);feed(`🛡️ ${s.name} segura a boca em ${PLACES[b.i].n}.`)},onLose:()=>loseBoca(b,g)})}},
  {t:`💸 Pagar na hora (${fmt(negCost(g))})`,disabled:avail()<negCost(g),fn:()=>{payAny(negCost(g));log('💸 Pagou e eles foram embora.')}},
  {t:'🏳️ Entregar a boca',fn:()=>loseBoca(b,g)}]});return false})}
function loseBoca(b,g){bocaCrew(b).forEach(c=>c.loc='livre');s.bocas=s.bocas.filter(x=>x!==b);gainRep(-5);log(`🏴 A ${GANGS[g].n} tomou tua boca em ${PLACES[b.i].n} com ${cnt(b.stock)} un. dentro.`)}

// ----- propostas das facções -----
function gangProposal(){if(s.member||s.prison)return;const gs=liveGangs().filter(g=>!s.ally[g]&&s.gangRel[g]>-60);if(!gs.length)return;const g=pick(gs),G=GANGS[g];
 const ks=['vender','correria'];if(s.bocas.length)ks.push('aluguel','aluguel');if(s.bocas.length&&s.gangRel[g]<20)ks.push('ultimato','ultimato');const k=pick(ks);
 if(k==='vender'){const pid=GPROD[g]||'skunk',q=Math.round((900+s.bocas.length*450)*(pid==='po'?.35:pid==='pedra'?.6:1)),v=Math.round(q*mid(pid)*.45);
  showEvent({title:`📦 ${G.s} quer que tu venda pra eles`,face:bossF(g),text:`${G.boss}: "Te passo ${q}x ${prod(pid).e} ${prod(pid).n} agora. Tu vende nas tuas bocas e em 2 meses me paga ${fmt(v)}. Se der certo, vira parceria."`,choices:[
   {t:'🤝 Fechar',fn:()=>{giveGoods(pid,q,Math.round(v/q));(s.gdeals=s.gdeals||[]).push({g,owe:v,due:s.month+2});s.gangRel[g]=clamp(s.gangRel[g]+8,-100);log(`📦 Pegou ${q}x ${prod(pid).n} da ${G.s} pra vender. Deve ${fmt(v)} em 2 meses.`)}},
   {t:'🙅 Recusar',fn:()=>{s.gangRel[g]=clamp(s.gangRel[g]-2,-100)}}]})}
 if(k==='correria'){const pay=P(12000)+Math.round(s.rep*250),to=pick(PLACES.map((_,i)=>i).filter(i=>i!==s.place));
  showEvent({title:`🚚 Correria pra ${G.s}`,face:bossF(g),text:`${G.boss}: "Preciso levar uma carga até ${PLACES[to].n}. Tu leva, eu te pago ${fmt(pay)}. Cuidado com blitz e com os alemão no caminho."${car()?' Teu carro ajuda a fugir.':''}`,choices:[
   {lethal:1,t:`🤝 Levar (${fmt(pay)})`,fn:()=>correria(g,pay,to)},{t:'🙅 Não dá'}]})}
 if(k==='aluguel'){const b=pick(s.bocas),v=P(5000)*(1+(b.lvl||0))+Math.round(((b.last&&b.last.rev)||0)*.08);
  showEvent({title:`🏪 ${G.s} quer alugar teu ponto`,face:bossF(g),text:`${G.boss}: "Deixa meus meninos venderem o nosso na tua boca de ${PLACES[b.i].n}. Te pago ${fmt(v)} por mês durante 6 meses e ninguém da ${G.s} mexe contigo." (tua boca vende 20% a menos nesse tempo)`,choices:[
   {t:`🤝 Alugar (${fmt(v)}/mês)`,fn:()=>{b.rent={g,v,until:s.month+6};s.truce[g]=Math.max(s.truce[g]??-1,s.month+6);s.gangRel[g]=clamp(s.gangRel[g]+10,-100);log(`🏪 Alugou a boca de ${PLACES[b.i].n} pra ${G.s} por ${fmt(v)}/mês.`)}},
   {t:'🙅 Recusar',fn:()=>{s.gangRel[g]=clamp(s.gangRel[g]-3,-100)}}]})}
 if(k==='ultimato'){const b=pick(s.bocas),pid=GPROD[g]||'skunk',q=Math.round(1200*(pid==='po'?.35:pid==='pedra'?.6:1)),v=Math.round(q*mid(pid)*.6),tx=P(12000);
  showEvent({title:`⚠️ Ultimato da ${G.s}`,face:bossF(g),text:`${G.boss}: "Tua boca de ${PLACES[b.i].n} tá crescendo demais. Ou tu passa a vender o NOSSO material, ou paga a taxa, ou a gente vai lá tomar."`,choices:[
   {t:`📦 Vender o material deles (${q} un., paga ${fmt(v)} em 2 meses)`,fn:()=>{giveGoods(pid,q,Math.round(v/q));(s.gdeals=s.gdeals||[]).push({g,owe:v,due:s.month+2});s.gangRel[g]=clamp(s.gangRel[g]+12,-100);s.truce[g]=s.month+3}},
   {t:`💸 Pagar a taxa (${fmt(tx)})`,disabled:avail()<tx,fn:()=>{payAny(tx);s.gangRel[g]=clamp(s.gangRel[g]+6,-100);s.truce[g]=s.month+4}},
   {t:'😤 Mandar se lascar',fn:()=>{s.gangRel[g]=clamp(s.gangRel[g]-15,-100);threatBoca(b,g,2)}}]})}
}
function giveGoods(pid,q,cu){if(s.bocas.length){const per=Math.ceil(q/s.bocas.length);s.bocas.forEach(b=>{const old=b.stock[pid]||0;b.avgc[pid]=Math.round(((b.avgc[pid]||cu)*old+cu*per)/(old+per));b.stock[pid]=old+per})}else addDep(pid,q,cu)}
function correria(g,pay,to){const r=Math.random(),f=carFuga();
 if(r<.13-f*.08){log('🚓 Blitz no meio da correria! Perdeu a carga.');s.gangRel[g]=clamp(s.gangRel[g]-5,-100);s.heat=clamp(s.heat+12);policeEvent();return}
 if(r<.3){const e=pick(liveGangs().filter(x=>x!==g))||g;startCombat({title:`💥 Emboscada da ${GANGS[e].s} na correria`,lethal:1,enemies:[gangSol(e),gangSol(e)],onWin:()=>{s.cash+=pay;gainRep(5);s.gangRel[g]=clamp(s.gangRel[g]+12,-100);log(`🚚 Entregou a carga da ${GANGS[g].s} mesmo com emboscada: +${fmt(pay)}.`)},onLose:()=>{s.gangRel[g]=clamp(s.gangRel[g]-8,-100);log('😵 Levaram a carga.')}});return}
 s.cash+=pay;gainRep(3);s.gangRel[g]=clamp(s.gangRel[g]+10,-100);s.heat=clamp(s.heat+4);log(`🚚 Entregou a carga da ${GANGS[g].s} em ${PLACES[to].n}: +${fmt(pay)}.`);save();render()}
function payDeal(k){const d=(s.gdeals||[])[k];if(!d||avail()<d.owe)return toast(liso());payAny(d.owe);s.gdeals.splice(k,1);s.gangRel[d.g]=clamp(s.gangRel[d.g]+6,-100);gainRep(2);log(`🤝 Acertou ${fmt(d.owe)} com a ${GANGS[d.g].s}. Tão confiando em tu.`);save();render()}
function monthlyFac(){
 s.bocas.forEach(b=>{if(b.rent){if(b.rent.until<s.month||s.deadG[b.rent.g]){log(`🏪 Acabou o aluguel da boca de ${PLACES[b.i].n}.`);delete b.rent}else s.cash+=b.rent.v}});
 s.gdeals=(s.gdeals||[]).filter(d=>{if(d.due>s.month||s.deadG[d.g])return d.due>s.month;const G=GANGS[d.g];
  if(avail()>=d.owe){payAny(d.owe);s.gangRel[d.g]=clamp(s.gangRel[d.g]+6,-100);gainRep(2);log(`🤝 Pagou ${fmt(d.owe)} pra ${G.s} automaticamente.`);return false}
  showEvent({title:`😠 ${G.s} cobrando`,face:bossF(d.g),text:`${G.boss}: "Cadê meus ${fmt(d.owe)}?"`,choices:[
   {t:'🙏 Pedir mais 1 mês (+20%)',fn:()=>{d.owe=Math.round(d.owe*1.2);d.due=s.month+1;(s.gdeals=s.gdeals||[]).push(d);s.gangRel[d.g]=clamp(s.gangRel[d.g]-8,-100)}},
   {t:'😤 Não vou pagar',fn:()=>{s.gangRel[d.g]=clamp(s.gangRel[d.g]-35,-100);const b=s.bocas.length?pick(s.bocas):null;if(b)threatBoca(b,d.g,1)}}]});return false});
 resolveThreats();
 if(!s.member&&!s.prison&&s.rep>=15&&Math.random()<.16)gangProposal();
 else if(s.bocas.length&&!s.prison&&Math.random()<.05){const b=pick(s.bocas),gs=liveGangs().filter(g=>!s.ally[g]&&(s.truce[g]??-1)<s.month&&s.gangRel[g]<15&&g!==s.member&&!s.prot[g]);if(gs.length&&s.terr[b.i]!=='EU')threatBoca(b,pick(gs),2)}
}
function ameacasCard(){const ws=s.city.wars.filter(w=>w.b==='EU'),ts=s.threats||[],rb=s.bocas.filter(b=>b.raidAt===s.month+1),ds=s.gdeals||[],rn=s.bocas.filter(b=>b.rent);
 if(!ws.length&&!ts.length&&!rb.length&&!ds.length&&!rn.length)return'';
 let h=`<div class="card" style="border-color:var(--rd)"><h3>⚠️ AMEAÇAS E ACORDOS</h3>`;
 rb.forEach(b=>{h+=A(`🚔 Batida chegando · ${PLACES[b.i].n}`,b.raidMode?`Decidido: ${RAIDM[b.raidMode]}`:'PM vem no próximo mês. Decide aí!',B(b.raidMode?'Ver':'Reagir',`openSheet(()=>bocaSheet('${b.id}'))`,0,b.raidMode?'alt':'red'))});
 ws.forEach(w=>{const n=w.until-s.month;h+=A(`⚔️ ${GANGS[w.a].s} vai invadir ${PLACES[w.i].n}`,`em ${n<=0?'este':n} ${n>1?'meses':'mês'} · guarda ${guards(w.i).length}${w.reinf?` + ${w.reinf} matadores`:''}`,B('Reagir',`showEvent({title:'⚔️ Invasão em ${PLACES[w.i].n}',text:'O que fazer?',choices:invChoices(s.city.wars.find(x=>x.i===${w.i}&&x.b==='EU'))})`,0,'red'))});
 ts.forEach(t=>{const b=s.bocas.find(x=>x.id===t.bid);if(!b)return;const n=t.at-s.month;h+=A(`🏴 ${GANGS[t.g].s} quer a boca de ${PLACES[b.i].n}`,`chegam em ${n} ${n>1?'meses':'mês'}${t.reinf?` · ${t.reinf} matadores lá`:''}`,B('Reagir',`showEvent({title:'🏴 Ameaça na boca',text:'O que fazer?',choices:thChoices('${b.id}','${t.g}')})`,0,'red'))});
 ds.forEach((d,k)=>{h+=A(`📦 Devendo pra ${GANGS[d.g].s}`,`${fmt(d.owe)} · vence em ${d.due-s.month} mês(es)`,B('Pagar já',`payDeal(${k})`,avail()<d.owe,'alt'))});
 rn.forEach(b=>{h+=A(`🏪 Boca de ${PLACES[b.i].n} alugada pra ${GANGS[b.rent.g].s}`,`+${fmt(b.rent.v)}/mês até o mês ${b.rent.until}`,'')});
 return h+'</div>'}

// ===== v10: carreira dentro de facção =====
const CRANK=dados_faccoes.CRANK;
const FUNC=dados_negocios.FUNC;
const crk=()=>CRANK[Math.min(s.rank||0,CRANK.length-1)];
const fSal=()=>P(crk().sal)*(s.func==='cont'?1.5:1);
const FMIS={
 plantao:{t:'🛒 Plantão extra',d:p=>`Cobrir o plantão da boca da facção em ${p}.`,xp:5,pay:[1,1.5],min:0},
 entrega:{t:'📦 Entregar carga',d:p=>`Levar uma carga até o ponto da facção em ${p}.`,xp:7,pay:[1.5,2.5],min:0},
 cobrar:{t:'💰 Cobrar vapor caloteiro',d:p=>`Um vapor sumiu com o dinheiro da boca. Tá escondido em ${p}.`,xp:8,pay:[1.5,2.5],min:0,cb:1},
 tomar:{t:'💥 Tomar carga do rival',d:p=>`A rival guardou uma carga num barraco em ${p}. Vai lá e traz.`,xp:12,pay:[2,3.5],min:1,cb:1},
 defender:{t:'🛡️ Segurar a área',d:p=>`Os alemão tão rondando ${p}. Segura a área.`,xp:12,pay:[2,3],min:1,cb:1,cont:1},
 invadir:{t:'⚔️ Invadir área rival',d:p=>`O patrão quer ${p}. Toma pra facção.`,xp:25,pay:[4,7],min:2,cb:1,cont:1}};
function genFMis(){const g=s.member;if(!g)return;const ks=Object.keys(FMIS).filter(k=>FMIS[k].min<=s.rank&&(!FMIS[k].cont||s.func==='cont'||s.rank>=2));s.fm=[];
 for(let n=0;n<3;n++){const k=pick(ks),M=FMIS[k];let i;
  if(k==='tomar'||k==='invadir'){const r=s.terr.map((x,j)=>x&&x!==g&&x!=='EU'&&!s.deadG[x]?j:-1).filter(j=>j>=0);i=r.length?pick(r):ri(0,PLACES.length-1)}
  else if(k==='defender'){const r=s.terr.map((x,j)=>x===g?j:-1).filter(j=>j>=0);i=r.length?pick(r):ri(0,PLACES.length-1)}else i=ri(0,PLACES.length-1);
  s.fm.push({id:s.uid++,k,i,pay:Math.round(fSal()*rnd(M.pay[0],M.pay[1])),done:false})}}
function doFMis(id){const m=(s.fm||[]).find(x=>x.id===id),g=s.member;if(!m||m.done||!g)return;if(m.i!==s.place)return toast(`Vá até ${PLACES[m.i].n} (aba Cidade)`);const M=FMIS[m.k],G=GANGS[g];sheetFn=null;
 const win=(extra)=>{m.done=true;s.cash+=m.pay;s.fxp=(s.fxp||0)+M.xp;s.gangRel[g]=clamp(s.gangRel[g]+5,-100);gainRep(2);s.missionsDone++;log(`🎯 ${M.t} feito pra ${G.s}: +${fmt(m.pay)}${extra||''}.`);checkPromo();save();render()};
 if(!M.cb){m.done=true;const r=Math.random();
  if(m.k==='entrega'&&r<.12){s.heat=clamp(s.heat+10);s.gangRel[g]=clamp(s.gangRel[g]-6,-100);log('🚓 Enquadro no caminho! Perdeu a carga da facção.');policeEvent();save();render();return}
  if(m.k==='plantao'&&r<.08){s.heat=clamp(s.heat+8);log('🚓 A PM chegou no meio do plantão.');policeEvent();save();render();return}
  m.done=false;return win()}
 const k=m.k,riv=s.terr[m.i]&&s.terr[m.i]!==g&&s.terr[m.i]!=='EU'&&!s.deadG[s.terr[m.i]]?s.terr[m.i]:rivalOf(g),n=k==='invadir'?invK(m.i,riv):k==='cobrar'?2:3;
 if(k==='invadir')invadeAnim(PLACES[m.i].n,GANGS[riv].s);
 startCombat({title:M.t,lethal:k==='invadir',extra:s.member?[]:[],enemies:k==='cobrar'?[thug(1),thug(2)]:Array.from({length:k==='invadir'?n:Math.min(n,1+Math.ceil(s.rank/2))},()=>gangSol(riv)),intro:M.d(PLACES[m.i].n),
  onWin:()=>{let ex='';if(k==='tomar'){ex=` e ${lootDrugs(m.i,.8)}`}if(k==='invadir'){s.terr[m.i]=g;bocaHostile(m.i);feed(`🏴 A ${G.n} tomou ${PLACES[m.i].n} da ${GANGS[riv].n}.`);s.gangRel[riv]=clamp(s.gangRel[riv]-15,-100)}win(ex)},
  onLose:()=>{m.done=true;s.gangRel[g]=clamp(s.gangRel[g]-3,-100);log(`🎯 Falhou: ${M.t}. O patrão não gostou.`)},onFlee:()=>log('🏃 Recuou. Ainda dá pra tentar esse mês.')});drawEvent()}
function plantao(){const g=s.member;if(!g||once('plantao'))return;mark('plantao');const R=crk(),v=Math.round(P(ri(R.pl[0],R.pl[1]))*(s.func==='venda'?1.6:1)*(s.terr[s.place]===g?1.15:1));
 if(Math.random()<.07+s.heat/600){s.heat=clamp(s.heat+8);log('🚓 Enquadro no plantão!');policeEvent();save();render();return}
 s.cash+=v;s.fxp=(s.fxp||0)+(s.func==='venda'?4:2);s.heat=clamp(s.heat+3);gainRep(1);s.gangRel[g]=clamp(s.gangRel[g]+2,-100);log(`🛒 Plantão na boca da ${GANGS[g].s}: +${fmt(v)}.`);toast(`🛒 +${fmt(v)}`);checkPromo();save();render()}
function setFunc(f){if(!s.member||s.func===f)return;s.func=f;if(f==='cont'&&!once('fgun')&&WEAP[s.weapon].p<15){mark('fgun');if(s.weapon)s.arsenal.push(s.weapon);s.weapon=4;log('🔫 Pra contenção a facção te passou um .38.')}log(`🔁 Agora tu é da ${FUNC[f].n} na facção.`);genFMis();save();render()}
function monthlyCareer(prison){if(!s.member)return;const g=s.member;
 if(!prison){s.cash+=fSal();if(s.func==='cont')s.gangRel[g]=clamp(s.gangRel[g]+1,-100)}else s.cash+=Math.round(fSal()*.5);
 if(s.fowe){const o=s.fowe;if(avail()>=o){payAny(o);s.fowe=0;s.gangRel[g]=clamp(s.gangRel[g]+2,-100);log(`💸 Acertou ${fmt(o)} do consignado da facção.`)}
  else{s.gangRel[g]=clamp(s.gangRel[g]-15,-100);s.fowe=Math.round(o*1.2);showEvent({title:`😠 ${GANGS[g].s} cobrando o consignado`,face:bossFaceG(g),text:`"Tu tá devendo ${fmt(o)} da carga. Mês que vem é com juros."`,choices:[{t:'🙏 Vou pagar'},{lethal:1,t:'😤 Encarar a cobrança',fn:()=>startCombat({title:'😠 Cobrança da facção',lethal:1,enemies:[gangSol(g),gangSol(g)],onWin:()=>{s.fowe=0;leaveGangQuiet(g)},onLose:()=>{s.cash=Math.max(0,s.cash-o)}})}]})}}
 if(!prison)genFMis()}
function leaveGangQuiet(g){s.member=null;s.rank=0;s.gangRel[g]=-70;log(`🚪 Tá fora da ${GANGS[g].n}. E jurado.`)}
function joinAs(g){if(s.member||s.bonde)return;if(s.rep<3||s.gangRel[g]<0)return toast('Precisa de respeito 3+ e relação 0+ com eles');joinGang(g);s.rank=0;s.fxp=0;s.func=s.func||'venda';genFMis();
 showEvent({title:`🏴 Bem-vindo à ${GANGS[g].n}`,face:bossFaceG(g),text:`${GANGS[g].boss}: "Começa de baixo, de aviãozinho. Faz teus plantão, pega carga, cumpre missão e tu sobe. Vacilou, já sabe."`,choices:[{t:'🛒 Quero vender (Venda)',fn:()=>setFunc('venda')},{t:'🔫 Quero a contenção',fn:()=>setFunc('cont')}]})}
function careerCard(){
 if(s.bonde)return'';
 if(!s.member){const gs=liveGangs();return`<div class="card"><h3>🏴 TRAMPAR PRA UMA FACÇÃO</h3><small>Não quer abrir boca? Entra numa facção de aviãozinho, ganha caixinha, faz plantão e missão, e vai subindo até braço direito.</small>${gs.map(g=>A(`<span style="color:${GANGS[g].c}">${GANGS[g].n}</span>`,`👑 ${GANGS[g].boss} · relação ${Math.round(s.gangRel[g])}`,B('Entrar',`joinAs('${g}')`,s.rep<3||s.gangRel[g]<0))).join('')}</div>`}
 const g=s.member,G=GANGS[g],R=crk(),N=CRANK[(s.rank||0)+1],xp=s.fxp||0;if(!s.fm)genFMis();
 let h=`<div class="card career" style="border-left:3px solid ${G.c}"><h3>🏴 ${G.n.toUpperCase()}</h3><div class="nrow">${face(bossFaceG(g),52)}<div class="nb"><b>${R.e} ${R.n} · ${FUNC[s.func||'venda'].n}</b><small>Caixinha ${fmt(fSal())}/mês · relação ${Math.round(s.gangRel[g])}</small>
 ${N?`<div class="rel" style="width:100%;margin-top:4px"><div style="width:${Math.min(100,xp/N.xp*100)}%;background:${G.c}"></div></div><small>Próximo: ${N.e} ${N.n} · XP ${xp}/${N.xp} · relação ${N.rel}+</small>`:'<small>🏆 Topo da hierarquia.</small>'}</div></div>
 <div class="ladder">${CRANK.map((c,k)=>`<span class="${k<=(s.rank||0)?'on':''}">${c.e}<small>${c.n}</small></span>`).join('')}</div>
 <div class="grid-acts" style="grid-template-columns:1fr 1fr">
 <button class="tile" ${once('plantao')?'disabled':''} onclick="plantao()"><span>🛒</span><b>Plantão</b><small>${fmt(P(R.pl[0])*(s.func==='venda'?1.6:1))}+ · 1x/mês</small></button>
 <button class="tile alt" ${once('fcarga')?'disabled':''} onclick="fCarga()"><span>📦</span><b>Carga no consignado</b><small>${Math.round(R.cg*(s.func==='venda'?1.5:1))} un. · paga no fim do mês</small></button></div>
 ${s.fowe?`<small style="color:var(--rd)">Devendo ${fmt(s.fowe)} da carga</small>`:''}
 <h3 class="sh3">🎯 MISSÕES DO PATRÃO</h3>${s.fm.map(m=>{const M=FMIS[m.k];return A(`${M.t} · ${PLACES[m.i].n}`,`${M.d(PLACES[m.i].n)} · ${fmt(m.pay)} · +${M.xp} XP`,m.done?'<small>✅</small>':B(m.i===s.place?'Fazer':'Ir',m.i===s.place?`doFMis(${m.id})`:`goTo(${m.i})`,0,m.i===s.place?'':'alt'))}).join('')}
 <div class="btns">${B(s.func==='venda'?'🔫 Ir pra contenção':'🛒 Ir pra venda',`setFunc('${s.func==='venda'?'cont':'venda'}')`,0,'alt')}${B('🚪 Sair da facção','leaveGang()',0,'red')}</div></div>`;return h}
function invadeAnim(where,who){fxAnim(`<div class="fx-inv"><div class="fx-flash"></div><div class="fx-txt">⚔️ INVASÃO<small>${where}${who?' · contra '+who:''}</small></div></div>`,1600)}
function promoAnim(R){fxAnim(`<div class="fx-promo"><div class="fx-txt">${R.e}<b>${R.n.toUpperCase()}</b><small>subiu na hierarquia</small></div></div>`,1800)}
function fxAnim(html,ms){if(typeof document==='undefined'||!document.body)return;const d=document.createElement('div');d.className='fx-layer';d.innerHTML=html;document.body.appendChild(d);setTimeout(()=>d.remove(),ms)}


// ===== v10: viagem na hora + interações no mapa =====
const RM=dados_faccoes.RM;
const tripD=i=>{const A0=PLACES[s.place],B0=PLACES[i];return Math.hypot(A0.x-B0.x,A0.y-B0.y)};
const TRIP=dados_cidade.TRIP;
function tripCost(i,m){if(typeof perk==='function'&&(perk('motoapp')||perk('moto')||perk('motoboy'))&&m!=='uber')return 0;const d=tripD(i),far=RM.includes(i)!==RM.includes(s.place)||d>120;
 if(m==='ape')return 0;if(m==='bus')return P(far?5.9:4.3);if(m==='uber')return P(Math.round(9+d*.25));if(m==='car')return P(Math.round(4+d*.12));return 0}
const canWalk=i=>tripD(i)<70;
function goTo(i,m){if(!s.alive||s.prison||combat)return;if(i===s.place)return;m=m||(car()?'car':'bus');if(m==='car'&&!car())m='bus';if(m==='ape'&&!canWalk(i))m='bus';
 const c=tripCost(i,m);if(avail()<c)return toast('Sem grana pra passagem');payAny(c);s.place=i;mSel=null;sheetFn=null;newPrices();s.trips=(s.trips||0)+1;
 const T=TRIP[m],carrying=invCount()>0||s.weapon>0;let pc=(carrying?s.heat/230+effPol(i)*.025+WEAP[s.weapon].hv*.02:s.heat/500+effPol(i)*.005)*T.pc;
 if(s.tip>=s.month)pc/=2;if(m==='car'&&carObj()&&carObj().ff)pc*=.7;if(s.wanted>s.month)pc+=.08;
 let vc=effDg(i)*.035*T.vc*(m==='car'&&car()&&(car().blind||carObj().bl)?.3:1);if(s.member&&s.terr[i]===s.member)vc/=2;if(s.terr[i]==='EU')vc/=3;
 log(`${T.n.split(' ')[0]} Foi pra ${PLACES[i].n}${c?` (${fmt(c)})`:''}.`);
 if(Math.random()<pc)policeEvent();else if(Math.random()<vc)pickEv(VIOLENCE);else if(Math.random()<.06)pickEv(EVENTS);
 save();render();drawEvent()}
function tripBtns(i){if(i===s.place)return B('⏳ Passar o mês aqui','timeMenu()',s.prison);
 return[canWalk(i)?B('🚶 A pé (grátis)',`goTo(${i},'ape')`,s.prison,'alt'):'',B(`🚌 Ônibus ${fmt(tripCost(i,'bus'))}`,`goTo(${i},'bus')`,s.prison||avail()<tripCost(i,'bus'),'alt'),B(`🚖 Uber ${fmt(tripCost(i,'uber'))}`,`goTo(${i},'uber')`,s.prison||avail()<tripCost(i,'uber'),'alt'),car()?B(`${car().e} Ir de ${car().n.split(' ').slice(-1)[0]} (${fmt(tripCost(i,'car'))})`,`goTo(${i},'car')`,s.prison||avail()<tripCost(i,'car')):''].join('')}
// ações por bairro
const SPOTS={
 rolê:{e:'🎉',n:'Colar no rolê',ok:i=>PLACES[i].party,c:60,f:i=>{s.happy=clamp(s.happy+10);let g=0,q=0;PRODUCTS.filter(p=>p.party).forEach(p=>{const n=Math.min(s.inv[p.id]||0,30-q);if(n>0){g+=Math.round(n*(s.prices[p.id]||mid(p.id))*1.4*qMult(qOf(p.id)));remInv(p.id,n);q+=n}});if(g){s.cash+=g;s.heat=clamp(s.heat+4);log(`🎉 Curtiu o rolê em ${pl().n} e ainda vendeu ${q} un. por ${fmt(g)}.`)}else log(`🎉 Curtiu o rolê em ${pl().n}.`);if(Math.random()<.25)meet('no rolê em '+pl().n)}},
 praia:{e:'🏖️',n:'Ir pra praia',ok:i=>[3,4,5,15,17].includes(i),c:30,f:()=>{s.happy=clamp(s.happy+8);s.health=clamp(s.health+2);log(`🏖️ Dia de praia em ${pl().n}. Água de coco e sol.`)}},
 ideia:{e:'🗣️',n:'Trocar ideia na quebrada',ok:()=>true,c:0,f:i=>{const r=Math.random();if(r<.35){s.clients++;log(`🗣️ Pegou contato de cliente novo em ${pl().n}.`)}else if(r<.6){s.tip=s.month;log('🗣️ Um conhecido te deu a letra de onde a PM tá rondando. Menos enquadro esse mês.')}else if(r<.8){const w=s.city.wars[0];log(w?`🗣️ Disseram que a ${GANGS[w.a].s} tá em guerra em ${PLACES[w.i].n}.`:'🗣️ A quebrada tá calma.')}else{gainRep(1);log('🗣️ Os moleques da área já tão te conhecendo.')}}},
 feira:{e:'🛍️',n:'Feira / Mercado',ok:i=>[0,1,6,11,15,9].includes(i),c:80,f:()=>{s.health=clamp(s.health+3);s.happy=clamp(s.happy+3);(s.fam||[]).forEach(f=>f.rel=clamp(f.rel+1));log(`🛍️ Fez a feira em ${pl().n} e levou pra casa.`)}},
 culto:{e:'⛪',n:'Ir na igreja',ok:i=>[11,12,13,7,8].includes(i),c:0,f:()=>{s.happy=clamp(s.happy+5);s.heat=clamp(s.heat-2);log('⛪ Foi no culto. A cabeça esfriou.')}},
 pelada:{e:'⚽',n:'Bater uma pelada',ok:i=>[2,6,7,8,12,14,16,18].includes(i),c:0,f:()=>{s.health=clamp(s.health+3);s.happy=clamp(s.happy+5);if(Math.random()<.3){s.clients++;log('⚽ Pelada boa e ainda fez contato novo.')}else log('⚽ Bateu uma pelada com os moleques.')}}};
function spot(k){const S=SPOTS[k],i=s.place;if(!S.ok(i)||once('sp_'+k+i))return;if(avail()<P(S.c))return toast(liso());payAny(P(S.c));mark('sp_'+k+i);S.f(i);save();render()}
function spotsHtml(i){const ks=Object.keys(SPOTS).filter(k=>SPOTS[k].ok(i));if(!ks.length)return'';return`<h3 class="sh3">📍 O QUE FAZER AQUI</h3><div class="chips">${ks.map(k=>{const S=SPOTS[k],d=once('sp_'+k+i);return`<button class="chipb ${d?'done':''}" ${d||i!==s.place?'disabled':''} onclick="spot('${k}')">${S.e} ${S.n}${S.c?` · ${fmt(P(S.c))}`:''}</button>`}).join('')}</div>${i!==s.place?'<small>Vá até lá pra fazer.</small>':''}`}
function newPrices(){if(!s.pcache||s.pcache.m!==s.month)s.pcache={m:s.month};const c=s.pcache[s.place];if(c){s.prices={...c.p};s.mq={...c.q};s.news=c.n;return}genPrices();s.pcache[s.place]={p:{...s.prices},q:{...s.mq},n:s.news}}

// ===== v10: estudo refeito + mais empregos =====
Object.assign(LIVRES,{mecanico:{n:'Mecânica de motos e carros',e:'🔧',m:4,c:1400},tattoo:{n:'Curso de tatuagem',e:'🖋️',m:3,c:1800},confeit:{n:'Confeitaria',e:'🎂',m:2,c:700},eletpred:{n:'Eletricista predial',e:'💡',m:3,c:900},seguranca:{n:'Segurança pessoal (VIP)',e:'🕶️',m:2,c:1500}});
Object.assign(TECS,{porto:'Operações Portuárias',mecat:'Mecatrônica'});
Object.assign(FACS,{cont:'Ciências Contábeis',edf:'Educação Física',eng:'Engenharia Civil',med:'Medicina'});
const FACDUR={med:72,eng:60},FACCOST={med:9500,eng:1500,dir:1300};
Object.assign(CAREERS,{
 ambulante:{n:'Ambulante na praia de Boa Viagem',e:'🌽',lv:['Ambulante','Dono do carrinho'],pay:[1500,2600],boss:'Fiscal da prefeitura',bf:'m2'},
 feira:{n:'Feira de Casa Amarela',e:'🥭',lv:['Ajudante de feira','Feirante','Dono de banca'],pay:[1450,2300,4200],boss:'Seu Biu',bf:'m2'},
 limpeza:{n:'Shopping RioMar',e:'🧹',lv:['Auxiliar de limpeza','Líder de equipe','Supervisor'],pay:[1550,1950,2900],boss:'Dona Graça',bf:'f2'},
 estoque:{n:'Atacarejo',e:'📦',lv:['Repositor','Estoquista','Líder de estoque','Gerente de estoque'],pay:[1600,1900,2700,4500],boss:'Seu Raimundo',bf:'m2',need:{3:'medio'}},
 autopecas:{n:'Loja de autopeças na Imbiribeira',e:'⚙️',lv:['Balconista','Vendedor','Vendedor sênior','Gerente comercial'],pay:[1700,2400,3400,6200],boss:'Seu Oliveira',bf:'m1',need:{3:'medio'}},
 callcenter:{n:'Call center de cobrança',e:'📞',lv:['Operador de cobrança','Negociador','Supervisor'],pay:[1650,2400,3600],boss:'Rogério',bf:'m1',need:{2:'medio'}},
 motoboy:{n:'Motoboy de farmácia',e:'💊',lv:['Motoboy','Motoboy fixo'],pay:[2100,2700],boss:'Farmacêutica Ana',bf:'doc',req:()=>s.edu.livre.cnh&&s.cars.some(c=>CARS[c.i].moto),why:'CNH e moto'},
 mecanico:{n:'Oficina mecânica',e:'🔧',lv:['Ajudante de mecânico','Mecânico','Dono da oficina'],pay:[1900,3400,7000],boss:'Cabeça Branca',bf:'obra',req:()=>s.edu.livre.mecanico,why:'curso de mecânica'},
 tattoo:{n:'Estúdio de tattoo',e:'🖋️',lv:['Tatuador iniciante','Tatuador','Dono do estúdio'],pay:[1800,4200,9000],boss:'Mestre Kiko',bf:'m2',req:()=>s.edu.livre.tattoo,why:'curso de tatuagem'},
 confeit:{n:'Confeitaria própria',e:'🎂',lv:['Boleira de encomenda','Confeiteira','Dona da confeitaria'],pay:[1400,3000,6500],boss:'Clientes do Insta',bf:'f2',req:()=>s.edu.livre.confeit,why:'curso de confeitaria'},
 eletpred:{n:'Eletricista autônomo',e:'💡',lv:['Ajudante','Eletricista','Empreiteiro'],pay:[1800,3300,6000],boss:'Clientes',bf:'obra',req:()=>s.edu.livre.eletpred,why:'curso de eletricista'},
 segvip:{n:'Segurança de evento e VIP',e:'🕶️',lv:['Segurança de evento','Segurança VIP','Chefe de equipe'],pay:[2400,4200,7500],boss:'Capitão Arruda',bf:'m1',req:()=>s.edu.livre.seguranca&&!s.arrests,why:'curso de segurança e ficha limpa'},
 portuario:{n:'Porto de Suape',e:'⚓',lv:['Operador portuário','Conferente','Supervisor de pátio','Gerente de terminal'],pay:[3800,5200,7800,13000],boss:'Eng. Paulo',bf:'obra',req:()=>s.edu.tec.porto||s.edu.tec.logistica,why:'técnico em portos ou logística'},
 mecat:{n:'Fábrica da Jeep em Goiana',e:'🏭',lv:['Técnico de manutenção','Técnico sênior','Supervisor de produção'],pay:[3900,5400,8800],boss:'Eng. Paulo',bf:'obra',req:()=>s.edu.tec.mecat,why:'técnico em mecatrônica'},
 contador:{n:'Escritório de contabilidade',e:'🧮',lv:['Assistente contábil','Contador','Sócio do escritório'],pay:[2600,5500,13000],boss:'Dr. Albuquerque',bf:'m1',req:()=>s.edu.fac.cont,why:'Ciências Contábeis'},
 personal:{n:'Academia em Boa Viagem',e:'🏋️',lv:['Instrutor','Personal trainer','Dono da academia'],pay:[2200,5200,11000],boss:'Dona Márcia',bf:'f1',req:()=>s.edu.fac.edf,why:'Educação Física'},
 engenheiro:{n:'Construtora',e:'🏗️',lv:['Engenheiro júnior','Engenheiro pleno','Engenheiro sênior','Diretor de obras'],pay:[6800,10500,15500,24000],boss:'Eng. Paulo',bf:'obra',req:()=>s.edu.fac.eng,why:'Engenharia Civil'},
 medico:{n:'Hospital / UPA',e:'🥼',lv:['Médico plantonista','Médico residente','Médico especialista','Diretor clínico'],pay:[14000,18000,30000,45000],boss:'Dra. Patrícia',bf:'doc',req:()=>s.edu.fac.med,why:'Medicina'}});
const QUIZ=dados_faccoes.QUIZ;
function enroll(t,k,ead,via){
 const e=s.edu;if(e.cur)return toast('Você já tá estudando. Termine ou tranque primeiro.');if((t==='livre'&&!LIVRES[k])||(t==='tec'&&!TECS[k])||(t==='fac'&&!FACS[k]))return;
 if(t==='eja'){e.cur={t,k:'eja',n:'Supletivo (EJA)',m:0,dur:6,cost:0,nota:60}}
 else if(t==='tec'){if(!e.medio)return toast('Precisa de ensino médio');if(e.tec[k])return toast('Já tem esse');e.cur={t,k,n:'Técnico em '+TECS[k],m:0,dur:18,cost:via==='if'?0:420,nota:60,via}}
 else if(t==='fac'){if(!e.medio)return toast('Precisa de ensino médio');if(e.fac[k])return toast('Já tem essa');const base=FACCOST[k]||1100,dur=(FACDUR[k]||48)-(ead?12:0),bol=via==='ufpe'?1:via==='prouni'?1:via==='fies'?.5:0;
  if(via==='ufpe'&&(e.enem||0)<ufpeCut(k))return toast(`Precisa de ${ufpeCut(k)} no ENEM`);if(via==='prouni'&&(e.enem||0)<550)return toast('ProUni precisa de 550 no ENEM');if(via==='fies'&&(e.enem||0)<450)return toast('FIES precisa de 450 no ENEM');
  if(ead&&k==='med')return toast('Medicina não tem EAD');e.cur={t,k,n:FACS[k]+(via==='ufpe'?' (UFPE)':'')+(ead?' (EAD)':''),m:0,dur,cost:Math.round((ead?base*.35:base)*(1-bol)),nota:60,ead,via}}
 else if(t==='livre'){const L=LIVRES[k];if(e.livre[k])return toast('Já fez');e.cur={t,k,n:L.n,m:0,dur:L.m,cost:Math.round(L.c/L.m),nota:65}}
 e.cur.faltas=0;log(`📚 Começou: ${e.cur.n}.`);sheetFn=null;save();render()}
const ufpeCut=k=>({med:780,dir:700,eng:690,ti:660})[k]||620;
const ifCut=()=>560;
function fazerEnem(){const e=s.edu;if(!e.medio)return toast('Precisa de ensino médio (ou fazer o EJA)');if(s.month%12!==10)return toast('O ENEM é em novembro');if(e.enemY===Math.floor(s.month/12))return toast('Já fez esse ano');
 e.enemY=Math.floor(s.month/12);const sc=Math.round(Math.min(950,380+e.prep*3.6+rnd(-40,60)+(Object.keys(e.livre).length*5)));e.enem=Math.max(e.enem||0,sc);
 showEvent({title:'📝 Resultado do ENEM',face:myFace(),text:`Tua nota: <b>${sc}</b>.<br>${sc>=780?'🔥 Dá pra Medicina na UFPE!':sc>=620?'🎓 Dá pra entrar na UFPE (federal, de graça) em vários cursos.':sc>=550?'🎓 Dá bolsa 100% no ProUni.':sc>=450?'💸 Dá pra pegar FIES (paga metade).':'😕 Não deu pra bolsa. Cursinho ajuda.'}`,choices:[{t:'👍 Beleza'}]});log(`📝 Fez o ENEM: ${sc} pontos.`);save();render()}
function enrollSheet(){const e=s.edu,en=e.enem||0;
 let h=`<div class="sh-hero" style="--hc:#5b3d8a"><div style="font-size:40px">🎓</div><div><b>Escolher curso</b><small>Escolaridade: ${eduLevel()}${en?` · ENEM ${en}`:''}</small></div></div>`;
 const jobsOf=f=>Object.keys(CAREERS).filter(k=>{const r=String(CAREERS[k].req||'');return r.includes(f)}).map(k=>CAREERS[k].e).join('');
 if(!e.medio)h+=`<h3 class="sh3">📘 ENSINO MÉDIO</h3>`+A('📘 Supletivo (EJA)','6 meses · grátis · libera técnico, faculdade, ENEM e concursos',B('Matricular',"enroll('eja')"));
 h+=`<h3 class="sh3">⚡ CURSOS RÁPIDOS (SENAC/SENAI)</h3>`;
 for(const k in LIVRES){const L=LIVRES[k];h+=A(`${L.e} ${L.n}`,`${L.m} ${L.m>1?'meses':'mês'} · ${fmt(P(L.c))} total · libera ${jobsOf("livre."+k)||'—'}${e.livre[k]?' · ✅ feito':''}`,B('Matricular',`enroll('livre','${k}')`,e.livre[k]))}
 h+=`<h3 class="sh3">🛠️ TÉCNICO · 18 MESES</h3><small>Particular ${fmt(P(420))}/mês ou IFPE de graça (precisa ${ifCut()}+ no ENEM).</small>`;
 for(const k in TECS)h+=A(`🛠️ Técnico em ${TECS[k]}`,e.tec[k]?'✅ concluído':`libera ${jobsOf("tec."+k)||'—'}${e.medio?'':' · 🔒 precisa de ensino médio'}`,`<div class="row">${B('Particular',`enroll('tec','${k}')`,!e.medio||e.tec[k],'alt')}${B('IFPE',`enroll('tec','${k}',false,'if')`,!e.medio||e.tec[k]||en<ifCut())}</div>`);
 h+=`<h3 class="sh3">🎓 FACULDADE</h3><small>UFPE é de graça mas precisa de nota alta no ENEM. Particular dá pra pagar inteira, com ProUni (100%) ou FIES (50%).</small>`;
 for(const k in FACS){const base=FACCOST[k]||1100,dur=FACDUR[k]||48;h+=A(`🎓 ${FACS[k]}`,e.fac[k]?'✅ formado':`${dur}m · particular ${fmt(P(base))}/mês${k!=='med'?` · EAD ${fmt(P(base*.35))}`:''} · UFPE ${ufpeCut(k)}+ · libera ${jobsOf("fac."+k)||'—'}${e.medio?'':' · 🔒 precisa de médio'}`,
  `<div class="row" style="flex-wrap:wrap">${B('UFPE',`enroll('fac','${k}',false,'ufpe')`,!e.medio||e.fac[k]||en<ufpeCut(k))}${B(en>=550?'ProUni':en>=450?'FIES':'Particular',`enroll('fac','${k}',false,'${en>=550?'prouni':en>=450?'fies':''}')`,!e.medio||e.fac[k],'alt')}${k!=='med'?B('EAD',`enroll('fac','${k}',true,'${en>=550?'prouni':en>=450?'fies':''}')`,!e.medio||e.fac[k],'alt'):''}</div>`)}
 return h}

// ===== v10: inventário novo =====
let invTab='mochila';
function invVal(o){let v=0;for(const id in o)v+=o[id]*mid(id);return Math.round(v)}
function slot(id,q,where){const p=prod(id),qq=qOf(id);return`<div class="islot" onclick="openSheet(()=>itemSheet('${id}','${where}'))"><i>${q}</i><span>${p.e}</span><b>${p.n}</b><small>${stars(qq)}</small><em>${fmt(Math.round(q*mid(id)))}</em></div>`}
function capBar(n,c,lbl){const pct=c?Math.min(100,n/c*100):0;return`<div class="capbar"><div><span>${lbl}</span><b>${n}${c?' / '+c:''}</b></div><div class="prog ${pct>90?'bad':''}"><i style="width:${c?pct:100}%"></i></div></div>`}
function estoqueSheet(){
 // arma e colete ficam na tela de equipamento (eqSheet): aqui é só a mercadoria
 if(!['mochila','casa','dep'].includes(invTab))invTab='mochila';
 const tabs=[['mochila','🎒','Mochila',invCount()],['casa','🏠','Casa',cnt(s.stash)],['dep','📦','Depósito',depCount()]];
 let h=`<div class="sh-hero" style="--hc:#1f6f8b"><div style="font-size:40px">📦</div><div><b>Mercadoria</b><small>Valor total na rua: ${fmt(invVal(s.inv)+invVal(s.stash)+invVal(s.dep))}</small></div></div>
 <div class="invtabs">${tabs.map(([k,e,t,n])=>`<button class="${invTab===k?'on':''}" onclick="invTab='${k}';openSheet(estoqueSheet)">${e}<small>${t}</small><i>${n}</i></button>`).join('')}</div>`;
 if(invTab==='mochila'){h+=capBar(invCount(),cap(),`${BAGS[s.bag].e} ${BAGS[s.bag].n}${car()?' + '+car().e:''}${escolta().length?` + ${escolta().length} escolta`:''}`);
  h+=Object.keys(s.inv).length?`<div class="islots">${Object.keys(s.inv).map(id=>slot(id,s.inv[id],'inv')).join('')}</div>`:'<div class="empty">🎒 Mochila vazia. Compra no 🛍️ Corre ou pega do depósito.</div>';
  h+=`<div class="row" style="margin-top:10px">${B('🏠 Guardar tudo em casa','allToCasa()',!invCount())}${B('📦 Pegar do depósito','allDepToMochila()',!depCount(),'alt')}</div><small class="hint">A mochila cai na blitz. Mochila maior: 🔫 Rua → Inventário.</small>`}
 if(invTab==='casa'){h+=capBar(cnt(s.stash),stashCap(),`🏠 ${HOUSES[s.house].n}`);
  h+=Object.keys(s.stash).length?`<div class="islots">${Object.keys(s.stash).map(id=>slot(id,s.stash[id],'casa')).join('')}</div>`:'<div class="empty">🏠 Nada escondido em casa.</div>';
  h+=`<div class="row" style="margin-top:10px">${B('🎒 Pegar tudo','allToMochila()',!cnt(s.stash),'alt')}</div><small class="hint">A polícia pode bater na tua casa se o óleo tiver alto.</small>`}
 if(invTab==='dep'){h+=capBar(depCount(),0,'📦 Galpão (sem limite)');
  h+=Object.keys(s.dep).length?`<div class="islots">${Object.keys(s.dep).map(id=>slot(id,s.dep[id],'dep')).join('')}</div>`:'<div class="empty">📦 Depósito vazio. Cargas do Paraguaio, dos bondes e saques chegam aqui.</div>';
  h+=`<div class="row" style="margin-top:10px">${B('🎒 Pegar o que cabe','allDepToMochila()',!depCount(),'alt')}</div>`}
 if(invTab==='armas'){const wc={};s.arsenal.forEach(i=>wc[i]=(wc[i]||0)+1);const vc={};s.vestInv.forEach(l=>vc[l]=(vc[l]||0)+1);
  h+=`<div class="equip"><div class="eqs on"><span>${s.weapon?wIcon(s.weapon,44):"✊"}</span><small>Na mão</small><b>${WEAP[s.weapon].n}</b></div><div class="eqs ${s.vest?'on':''}"><span>🦺</span><small>Colete</small><b>${VESTS[s.vest].n}</b></div><div class="eqs"><span>🩹</span><small>Kits</small><b>${s.items.kit}</b></div><div class="eqs"><span>💣</span><small>Granadas</small><b>${s.items.gran}</b></div></div>`;
  h+=`<h3 class="sh3">🔫 GUARDADAS · toque pra equipar</h3><div class="islots">${s.weapon?`<div class="islot" onclick="equipWeapon(0)"><span>✊</span><b>Guardar a arma</b><small>andar limpo</small></div>`:''}${Object.keys(wc).map(i=>`<div class="islot" onclick="equipWeapon(${i});openSheet(estoqueSheet)"><i>${wc[i]}</i><span>${wIcon(i,60)}</span><b>${WEAP[i].n}</b><small>💥${WEAP[i].d[1]} 🎯${Math.round(WEAP[i].acc*100)}%</small><em>${fmt(P(WEAP[i].c)*.5)}</em></div>`).join('')}${Object.keys(vc).map(l=>`<div class="islot" onclick="equipVest(${l});openSheet(estoqueSheet)"><i>${vc[l]}</i><span>🦺</span><b>${VESTS[l].n}</b><small>-${VESTS[l].r*100}% dano</small></div>`).join('')}</div>${!s.arsenal.length&&!s.vestInv.length?'<div class="empty">Nada guardado.</div>':''}<small class="hint">Dá arma e colete pra equipe na ficha de cada um. Vender armas: 🔫 Rua → Inventário.</small>`}
 return h}
function itemSheet(id,where){const p=prod(id),o=where==='inv'?s.inv:where==='casa'?s.stash:s.dep,q=o[id]||0;if(!q)return estoqueSheet();
 let h=`<div class="sh-hero" style="--hc:#2a4a3a"><div style="font-size:44px">${p.e}</div><div><b>${p.n} · ${q} un.</b><small>Qualidade ${stars(qOf(id))} · ${vTag(id)} · vale ~${fmt(Math.round(q*mid(id)))} na rua</small></div></div>`;
 const acts=[];if(where==='inv'){acts.push(B('🏠 Guardar em casa',`toCasa('${id}');openSheet(()=>itemSheet('${id}','inv'))`,cnt(s.stash)>=stashCap()));s.bocas.forEach(b=>acts.push(B(`🏪 Mandar pra boca de ${PLACES[b.i].n}`,`supplyBoca('${b.id}','inv');openSheet(estoqueSheet)`,0,'alt')))}
 if(where==='casa')acts.push(B('🎒 Pegar pra mochila',`toMochila('${id}');openSheet(()=>itemSheet('${id}','casa'))`,invCount()>=cap()));
 if(where==='dep')acts.push(B('🎒 Pegar pra mochila',`depToMochila('${id}');openSheet(()=>itemSheet('${id}','dep'))`,invCount()>=cap()),B('🏠 Mandar pra casa',`depToCasa('${id}');openSheet(()=>itemSheet('${id}','dep'))`,cnt(s.stash)>=stashCap(),'alt'));
 return h+`<div class="btns">${acts.join('')}</div><div class="btns" style="margin-top:10px">${B('⬅️ Voltar','openSheet(estoqueSheet)',0,'alt')}</div>`}

// ===== v11: investimentos, negócios, lavagem, limpar a ficha =====
const INVS=dados_faccoes.INVS;
const PROPS=dados_faccoes.PROPS;
const BIZ=dados_faccoes.BIZ;
const gs=()=>{s.iv=s.iv||{};s.props=s.props||{};s.biz=s.biz||{};return s};
const ivTot=()=>{gs();return Object.values(s.iv).reduce((a,x)=>a+(x.v||0),0)};
const propsTot=()=>{gs();return PROPS.reduce((a,p)=>a+(s.props[p.k]||0)*P(p.c)*(s.propV||1),0)};
const bizTot=()=>{gs();return(s.emp||[]).reduce((a,e)=>a+P(EMPT[e.k].c)*(.7+.1*e.lvl),0)};
const bizLuc=()=>{gs();return(s.emp||[]).reduce((a,e)=>a+Math.max(0,e.last?e.last.luc:Math.round(empFat(e)*empMg(e))),0)+PROPS.reduce((a,p)=>a+(s.props[p.k]||0)*P(p.rent),0)};
const bizN=()=>{gs();return(s.emp||[]).length+(s.fronts||0)};
const lavCap=()=>{gs();return Math.round(((s.emp||[]).reduce((a,e)=>a+Math.round(empFat(e)*.5),0)+(s.fronts||0)*P(15000))*(typeof perk==='function'&&perk('contador')?1.3:1))};
const lavLeft=()=>Math.max(0,lavCap()-(s.lavM===s.month?s.lavQ||0:0));
function buyProp(k,how){gs();const p=PROPS.find(x=>x.k===k),v=Math.round(P(p.c)*(s.propV||1));if(how==='conta'){if(s.bk.conta<v)return toast('Saldo insuficiente na conta');s.bk.conta-=v}else{if(s.cash<v)return toast('Sem dinheiro vivo');s.cash-=v;s.heat=clamp(s.heat+v/8000);s.pol.inv=clamp(s.pol.inv+v/40000)}s.props[k]=(s.props[k]||0)+1;gainRep(1);log(`${p.e} Comprou ${p.n} pra alugar (+${fmt(P(p.rent))}/mês).`);save();render()}
function sellProp(k){gs();const p=PROPS.find(x=>x.k===k);if(!s.props[k])return;const v=Math.round(P(p.c)*(s.propV||1)*.95);s.props[k]--;s.bk.conta+=v;log(`🏷️ Vendeu ${p.n} por ${fmt(v)}.`);save();render()}
function fichaAct(a){gs();
 if(a==='adv'){if((s.advCD||-9)>s.month-3)return toast('O advogado só consegue de novo daqui uns meses');const v=P(15000)+Math.round(s.pol.inv*P(600));if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);s.advCD=s.month;if(Math.random()<.8+s.npcs.adv.rel/500){const d=Math.min(s.pol.inv,40);s.pol.inv=clamp(s.pol.inv-d);s.wanted=-1;log(`⚖️ O advogado travou o inquérito: -${Math.round(d)} de investigação.`);toast('⚖️ Inquérito travado')}else log('⚖️ O advogado não conseguiu travar o inquérito dessa vez.')}
 if(a==='social'){if(once('social'))return;const v=P(8000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);mark('social');s.heat=clamp(s.heat-12);gainRep(3);s.clients+=2;log('🎁 Bancou cesta básica e festa das crianças na comunidade. A quebrada te protege: ninguém fala nada pra polícia.')}
 if(a==='sumir'){if(once('sumir2'))return;s.heat=clamp(s.heat-25);s.pol.inv=clamp(s.pol.inv-8);s.happy=clamp(s.happy-6);mark('sumir2');s.lowM=s.month+1;log('🫥 Ficou na moita esse mês: sem rolê, sem aparecer. Óleo caiu bem.')}
 save();render()}
// ----- cadeia: mais saídas -----
function prisonOut(a){const p=s.prison;if(!p)return;
 if(a==='fianca'){const v=P(3000)+p.left*P(1500);if(!['blitz','enquadro'].includes(p.why)||p.left>24)return toast('Fiança só pra blitz e pena curta');if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);log(`💰 Pagou fiança de ${fmt(v)} e responde em liberdade.`);s.cond=s.month+12;return release()}
 if(a==='hc'){if((p.hcM||-9)>p.m-3)return toast('Novo HC só daqui uns meses');const v=P(25000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);p.hcM=p.m;if(Math.random()<.3+s.npcs.adv.rel/250+(s.lawyer?.1:0)){log('⚖️ HABEAS CORPUS concedido! Tá solto.');s.cond=s.month+12;return release()}log('⚖️ O desembargador negou o habeas corpus.')}
 if(a==='prog'){if(!progOk())return toast('Precisa cumprir 1/6 da pena com trabalho ou estudo');log('🔓 Progrediu pro semiaberto. Saiu em condicional.');s.cond=s.month+p.left;return release()}
 if(a==='delacao'){showEvent({title:'🐀 Delação premiada?',text:'Tu conta o que sabe e a pena cai 60%. Mas se a rua descobrir, tu vira X9 e todas as facções te juram.',choices:[{t:'🐀 Delatar',fn:()=>{p.left=Math.max(1,Math.ceil(p.left*.4));s.x9=true;for(const g in s.gangRel)s.gangRel[g]=clamp(s.gangRel[g]-25,-100);log('🐀 Fez delação premiada. A pena caiu muito, mas o risco é alto.');save();render()}},{t:'🤐 Ficar calado'}]});return}
 if(a==='cel'){if(p.cel)return;const v=P(2500);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);p.cel=true;log('📱 Conseguiu um celular na cela. Agora gerencia as bocas lá de dentro.')}
 if(a==='vip'){p.vip=!p.vip;log(p.vip?`🛏️ Pagando regalia (${fmt(P(3000))}/mês): cela melhor, comida de fora, mais segurança.`:'🛏️ Cortou a regalia.')}
 if(a==='fuga'){const v=P(100000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);showEvent({title:'🔑 Comprar a fuga',text:`Um agente topa deixar a porta aberta por ${fmt(v)}. Se der errado, a pena aumenta.`,choices:[{lethal:1,t:'🔑 Bora',fn:()=>{payAny(v);if(Math.random()<.55){s.prison=null;s.wanted=s.month+8;s.heat=70;log('🔑 Fugiu pela porta da frente. Agora é foragido.');feed(`🔑 Detento some do ${p.place}.`);save();render()}else{p.left+=6;log('🚨 O agente te entregou. +6 meses.');save();render()}}},{t:'Melhor não'}]});return}
 save();render()}
const progOk=()=>{const p=s.prison;return p&&p.m>=Math.ceil(p.total/6)&&(p.work+p.study)>=2};
function prisonOutCard(){const p=s.prison,v=P(3000)+p.left*P(1500),fOk=['blitz','enquadro'].includes(p.why)&&p.left<=24;
 return`<div class="card"><h3>🔓 SAÍDAS</h3>
 ${A('💰 Pagar fiança',fOk?`${fmt(v)} · responde em liberdade`:'só pra blitz e pena até 24 meses',B('Pagar',"prisonOut('fianca')",!fOk||avail()<v))}
 ${A('⚖️ Habeas corpus',`${fmt(P(25000))} · chance ~${Math.round((.3+s.npcs.adv.rel/250+(s.lawyer?.1:0))*100)}% · 1x a cada 3 meses`,B('Tentar',"prisonOut('hc')",(p.hcM||-9)>p.m-3||avail()<P(25000),'alt'))}
 ${A('🔓 Progressão pro semiaberto',progOk()?'✅ Já pode sair em condicional':`depois de ${Math.ceil(p.total/6)} meses e 2+ trabalhos/estudos (tá em ${p.m})`,B('Pedir',"prisonOut('prog')",!progOk()))}
 ${A('📱 Celular na cela',p.cel?'✅ Bocas rendem quase normal':`${fmt(P(2500))} · bocas rendem 90% em vez de 60% · risco na revista`,p.cel?'':B('Comprar',"prisonOut('cel')",avail()<P(2500),'alt'))}
 ${A('🛏️ Regalias',p.vip?`✅ ${fmt(P(3000))}/mês`:`${fmt(P(3000))}/mês · +saúde, +humor, menos treta`,B(p.vip?'Cortar':'Pagar',"prisonOut('vip')",0,'alt'))}
 ${A('🐀 Delação premiada','-60% de pena, mas vira X9',B('Ver',"prisonOut('delacao')",s.x9,'alt'))}
 ${A('🔑 Comprar a fuga',`${fmt(P(100000))} · 55% de chance`,B('Ver',"prisonOut('fuga')",avail()<P(100000),'red'))}</div>`}

// ===== v11: armas, coletes, veículos, casas, recrutamento =====
WEAP.push(
 {n:'Taco de beisebol',p:6,c:120,rep:0,d:[7,13],acc:.62,hv:0,e:'🏏'},
 {n:'Pistola .380',p:17,c:6500,rep:12,d:[11,18],acc:.72,hv:1,e:'🔫'},
 {n:'Revólver .357 Magnum',p:22,c:9500,rep:20,d:[15,26],acc:.6,hv:1,e:'🔫'},
 {n:'Escopeta cano serrado',p:26,c:6000,rep:25,d:[16,30],acc:.5,hv:2,e:'💥',spread:1},
 {n:'Glock com kit rajada',p:30,c:20000,rep:35,d:[12,20],acc:.62,hv:2,e:'🔫',auto:1},
 {n:'Uzi',p:34,c:26000,rep:40,d:[13,22],acc:.58,hv:2,e:'💥',auto:1},
 {n:'AK-47',p:50,c:75000,rep:60,d:[24,38],acc:.7,hv:3,e:'🎯',auto:1},
 {n:'Fuzil .50',p:68,c:190000,rep:85,d:[40,65],acc:.68,hv:3,e:'🎯'});
const WX=dados_armas_combate.WX;
WEAP.forEach((w,i)=>{Object.assign(w,WX[i]||{});if(!w.mag)w.mag=w.hv?12:0});
VESTS.push({n:'Colete nível III-A',r:.6,c:16000,rep:45});
CARS.push(
 {n:'Fiat Uno (usado)',e:'🚙',c:22000,cap:300,f:.05},
 {n:'Yamaha XRE 300',e:'🏍️',c:30000,cap:150,f:.2,moto:1},
 {n:'Fiat Strada',e:'🛻',c:110000,cap:900,f:.1},
 {n:'Toyota Corolla',e:'🚘',c:165000,cap:540,f:.18},
 {n:'Kawasaki Ninja 650',e:'🏍️',c:55000,cap:90,f:.4,moto:1},
 {n:'Toyota SW4 blindada',e:'🚙',c:480000,cap:900,f:.15,blind:1},
 {n:'Mercedes G63 blindada',e:'🚙',c:2200000,cap:600,f:.3,blind:1});
HOUSES.push(
 {n:'Casa alugada em Casa Amarela',e:'🏡',rent:1800,stash:300,hp:.9,at:11,bills:350},
 {n:'Apê alugado em Boa Viagem',e:'🏙️',rent:3800,stash:250,hp:1.4,at:3,bills:800},
 {n:'Casarão em Olinda',e:'🏛️',buy:650000,stash:600,hp:1.7,rep:4,at:15,bills:700},
 {n:'Sítio em Aldeia',e:'🌳',buy:1100000,stash:1500,hp:2,rep:10,at:10,bills:1500},
 {n:'Cobertura em Boa Viagem',e:'🌇',buy:3200000,stash:900,hp:3,rep:25,at:3,bills:6000});
const HUP=dados_negocios.HUP;
const hup=()=>{s.hup=s.hup||{};if(s.hupH!==s.house){s.hup={};s.hupH=s.house}return s.hup};
function buyHup(k){const U=HUP[k],H=hup();if(H[k])return;if(U.own&&!s.houseOwned&&HOUSES[s.house].rent)return toast('Só em casa própria');if(avail()<P(U.c))return toast(liso());payAny(P(U.c));H[k]=1;log(`🏠 Instalou ${U.n} em casa.`);save();render()}
function monthlyHouse(){const H=hup();if(H.seg){if(avail()>=P(HUP.seg.m)){payAny(P(HUP.seg.m));s.heat=clamp(s.heat-3)}else{H.seg=0;log('🕶️ Sem grana pro segurança.')}}if(H.lazer)s.happy=clamp(s.happy+4)}
function houseCard(){const Hs=HOUSES[s.house],H=hup();return`<div class="card"><h3>🏠 MINHA CASA</h3><div class="nrow"><div style="font-size:46px">${Hs.e}</div><div class="nb"><b>${Hs.n}</b><small>${s.houseOwned?'🔑 Própria':Hs.rent?`📄 Alugada · ${fmt(P(Hs.rent))}/mês`:'👨‍👩‍👧 Da família'} · 📍 ${PLACES[Hs.at].n}</small><small>📦 Esconderijo ${cnt(s.stash)}/${stashCap()} · 😊 conforto ${Hs.hp} · 💡 contas ${fmt(P(Hs.bills))}</small></div></div>
 <h3 class="sh3">🔧 MELHORIAS</h3>${Object.keys(HUP).map(k=>{const U=HUP[k],lock=U.own&&!s.houseOwned;return A(`${U.n}${H[k]?' ✅':''}`,`${U.d} · ${fmt(P(U.c))}${U.m?` + ${fmt(P(U.m))}/mês`:''}${lock?' · 🔒 casa própria':''}`,H[k]?'':B('Instalar',`buyHup('${k}')`,lock||avail()<P(U.c),'alt'))}).join('')}<small>Melhoria fica na casa: se mudar, perde.</small></div>`}
// recrutamento
const CTRAITS=dados_negocios.CTRAITS;
function mkCand(){const used=[...s.crew,...(s.cands||[])].map(c=>c.n),free=NICKS.filter(k=>!used.some(u=>u.includes('"'+k+'"'))),g=Math.random()<.8?'m':'f',fn=pick(g==='m'?MN:FN),nick=pick(free.length?free:NICKS);
 const tier=Math.random()<.08?2:Math.random()<.3?1:0,skill=Math.min(5,ri(1,3)+tier+(s.rep>40?1:0)+(s.bups&&s.bups.escola?1:0));
 const tr=CTRAITS[ri(0,CTRAITS.length-1)],x=tr[2],aim=Math.min(10,ri(2,7)+(x.aim||0)+tier),str=Math.min(10,ri(2,7)+(x.str||0)+tier),sales=Math.min(10,ri(2,7)+(x.sales||0)+tier);
 const role=sales>=aim+2?'aviao':aim>=sales+2||str>=8?'soldado':skill>=4&&Math.random()<.4?'gerente':pick(['aviao','soldado']);
 const loy=clamp(ri(40,70)+(x.loy||0));
 return{id:'c'+s.uid++,n:`${fn} "${nick}"`,g,age:ri(17,38),role,skill,aim,str,sales,tr:tr[0],trd:tr[1],eye:x.eye?1:0,loy,shownLoy:x.loy<0&&tr[0].includes('Duas')?clamp(loy+30):loy,fee:P(800+skill*600+(aim+str+sales)*120),face:mkFace(fn+nick+Math.random(),{g,mo:pick([1,3,3,0]),acc:Math.random()<.5?[pick(['cap','chain','earring','bandana','shades'])]:[]})}}
function rodarQuebrada(){if((s.rodM===s.month?s.rodN:0)>=3)return toast('Já rodou a quebrada 3x esse mês');if(s.rodM!==s.month){s.rodM=s.month;s.rodN=0}s.rodN++;refreshCands();log('🔄 Rodou a quebrada atrás de gente nova.');save();render()}
function hireCand(id,role){const c=s.cands.find(x=>x.id===id);if(!c)return;if(s.crew.length>=crewMax())return toast(`Limite de ${crewMax()} na equipe. Ganhe respeito.`);if(s.cash<c.fee)return toast(liso());
 s.cash-=c.fee;s.cands=s.cands.filter(x=>x!==c);const r=role||c.role;
 s.crew.push({id:'m'+s.uid++,n:c.n,face:c.face,role:r,loc:r==='soldado'?'escolta':'livre',loy:c.loy,skill:c.skill,aim:c.aim,str:c.str,sales:c.sales,tr:c.tr,trd:c.trd,eye:c.eye,m:0,age:c.age,w:0,v:0,kits:0,hp:100,kills:0,fights:0});
 gainRep(1);log(`🤝 ${c.n} entrou na equipe como ${ROLES[r].n}.`);sheetFn=null;save();render()}
const st=(e,v)=>{v=v||5;return`<span class="stc" style="--h:${Math.round((v-1)*13)}">${e} <b>${v}</b><small>/10</small></span>`};
function candRow(c){return`<div class="cand">${face(c.face,46)}<div class="nb"><b>${esc(c.n)}</b><small>${ROLES[c.role].e} ${ROLES[c.role].n} · ${'⭐'.repeat(c.skill)} · ${c.age} anos · 🤝 ${c.shownLoy??c.loy}</small><small class="trait">${c.tr||''} <i>${c.trd||''}</i></small><div class="stcs">${st('🎯',c.aim)}${st('💪',c.str)}${st('🗣️',c.sales)}</div></div><div class="cbtn">${B(`🤝 ${fmt(c.fee)}`,`openSheet(()=>hireSheet('${c.id}'))`,s.cash<c.fee||s.crew.length>=crewMax())}</div></div>`}
function hireSheet(id){const c=s.cands.find(x=>x.id===id);if(!c)return'';return`<div class="sh-hero" style="--hc:#3b2f5a">${face(c.face,68)}<div><b>${esc(c.n)}</b><small>${c.tr} · ${c.trd}</small></div></div><div class="stcs big">${st('🎯 Mira',c.aim)}${st('💪 Força',c.str)}${st('🗣️ Lábia',c.sales)}</div><small style="display:block;margin:8px 0">Contratar por ${fmt(c.fee)} como:</small><div class="btns">${Object.keys(ROLES).map(r=>B(`${ROLES[r].e} ${ROLES[r].n}${r===c.role?' ⭐':''}`,`hireCand('${id}','${r}')`,s.cash<c.fee||(r==='gerente'&&c.skill<3)||(r==='repr'&&c.skill<2),r===c.role?'':'alt')).join('')}</div><small>Gerente precisa de ⭐3+. A estrela marca a função que ele prefere.</small>`}

// ===== v11: combate moderno =====
const ETY=dados_armas_combate.ETY;
const INTS=dados_armas_combate.INTS;

// ===== v11: ficha criminal, domínio de área, eventos de boca, fábrica =====
// ---------- ficha na prisão ----------
function arrest(mult,why){
 if(s.prison)return;
 const sv=val(s.inv),armed=s.weapon>0,prov=Math.min(1,.25+s.pol.inv/120)*(1-blindPct()/130),fS=Math.max(0,(s.fightsT||0)-(s.fAtRel||0)),kS=Math.max(0,(s.kills||0)-(s.kAtRel||0));
 const L=[];const add=(t,m)=>{m=Math.round(m);if(m>0)L.push([t,m]);return m};
 let w=add(`📋 ${why}`,3)+add(`📦 Tráfico: ${invCount()} un. (${fmt(sv)})`,sv/(6000*s.infl))+(armed?add(`🔫 Porte ilegal: ${WEAP[s.weapon].n}`,3+WEAP[s.weapon].hv*3):0)+(carObj()&&carObj().hot?add('🚗 Carro roubado',4):0)
  +add(`🔥 Óleo nas ruas (${Math.round(s.heat)})`,s.heat/12)+add(`🔎 Inquérito aberto (${Math.round(s.pol.inv)})`,s.pol.inv/10)+(s.wanted>s.month?add('🚨 Tava foragido',6):0)
  +add(`⚔️ Envolvido em ${fS} treta(s) (provaram ${Math.round(prov*100)}%)`,fS*.6*prov)+add(`💀 ${kS} vítima(s) ligada(s) a você`,kS*4*prov)+add(`🏪 ${s.bocas.length} boca(s) no teu nome`,s.bocas.length*2*prov);
 w=Math.ceil(w*mult);const mods=[];
 if(s.arrests>0){w=Math.ceil(w*1.25);mods.push('🔁 Reincidente: +25%')}
 if(s.cond>s.month){w*=2;mods.push('⚖️ Tava em condicional: pena dobrada')}
 if(perk('advogado')){w=Math.ceil(w*.6);mods.push('⚖️ Tu é advogado: -40%')}if(s.lawyer){w=Math.ceil(w*(s.npcs.adv.rel>=60?.4:.5));mods.push(`⚖️ Advogado: -${s.npcs.adv.rel>=60?60:50}%`)}else if(s.npcs.adv.rel>=60){w=Math.ceil(w*.8);mods.push('⚖️ Dr. Henrique: -20%')}
 if(s.member&&s.gangRel[s.member]>60){w=Math.ceil(w*(.7-s.rank*.08));mods.push('🏴 Facção mexeu os pauzinhos')}
 w=Math.max(2,Math.min(w,360));
 const seized=Math.floor(s.cash*.3);s.cash-=seized;s.inv={};s.avg={};s.arrests++;s.wanted=-1;
 if(armed){log(`🔫 Apreenderam sua ${WEAP[s.weapon].n}. As outras armas ficaram guardadas.`);s.weapon=0}
 if(car()&&(carObj().hot||Math.random()<.4)&&!s.bk.loans.some(l=>l.ref===carObj().id)){log(`🚗 Seu ${car().n} foi apreendido.`);removeCar(s.car)}
 if(s.job){log(`💼 Perdeu o emprego de ${jobName()}.`);s.job=null}
 s.crew.filter(c=>c.loc==='escolta').forEach(c=>c.loc='livre');
 s.orders=[];unlock('adv','te visitou na delegacia');
 s.prison={left:w,total:w,place:pick(PRISONS),pav:pick(['Pavilhão A','Pavilhão B','Pavilhão C','Pavilhão D']),num:String(ri(1000,9999)),work:0,study:0,prep:10,side:null,m:0,why,ficha:L,mods};
 log(`⛓️ PRESO (${why})! Perdeu a mercadoria e ${fmt(seized)}. Vai pra audiência.`);feed(`⛓️ ${s.name} foi preso em ${pl().n}.`);
 sheetFn=null;tab='corre';
 showEvent({title:'⛓️ Você foi preso',face:myFace(),text:`<b>Pena: ${w} meses</b> no ${s.prison.place}.<div class="ficha">${L.map(([t,m])=>`<div><span>${t}</span><b>+${m}m</b></div>`).join('')}${mods.map(t=>`<div class="mod">${t}</div>`).join('')}</div><small>Trabalhar, estudar, advogado, fiança e habeas corpus podem reduzir. As bocas seguem rodando mais devagar.</small>`,choices:[{t:'😔 Encarar'}]});
}
// ---------- tropa por bairro / dominar ----------
const gar=i=>{s.gar=s.gar||{};return s.gar[i]??100};
function garHit(i,n){const g=s.terr[i];if(!g||g==='EU'||g===s.member)return;s.gar=s.gar||{};s.gar[i]=Math.max(0,gar(i)-n*14);if(s.gar[i]===0)log(`🏴 A tropa da ${GANGS[g].s} em ${PLACES[i].n} foi zerada! Dá pra dominar a área.`)}
function monthlyGar(){s.gar=s.gar||{};for(const i in s.gar){if(s.gar[i]<100)s.gar[i]=Math.min(100,s.gar[i]+8)}}
const domOwner=()=>s.bonde?'EU':s.member||null;
function canDom(i){const g=s.terr[i],o=domOwner();return o&&g&&g!=='EU'&&g!==s.member&&!s.ally[g]&&gar(i)<=0}
function dominar(i){if(!canDom(i)||i!==s.place)return;const g=s.terr[i],o=domOwner();promoAnim({e:'🏴',n:'ÁREA DOMINADA'});s.terr[i]=o;s.gar[i]=100;s.city.wars=s.city.wars.filter(w=>w.i!==i);s.gangRel[g]=clamp(s.gangRel[g]-25,-100);bocaHostile(i);gainRep(10);
 if(o==='EU')log(`👑 Dominou ${PLACES[i].n}! Agora é do ${s.bonde.n}.`);else{s.fxp=(s.fxp||0)+30;s.gangRel[o]=clamp(s.gangRel[o]+15,-100);log(`🏴 Dominou ${PLACES[i].n} pra ${GANGS[o].n}! +30 XP na facção.`);checkPromo()}
 feed(`🏴 ${o==='EU'?s.bonde.n:GANGS[o].n} toma ${PLACES[i].n} da ${GANGS[g].n}.`);sheetFn=null;save();render()}
function patrulha(i){const g=s.terr[i];if(!g||g==='EU'||g===s.member||i!==s.place||once('pat'+i))return;mark('pat'+i);const n=Math.max(1,Math.ceil(gar(i)/40));startCombat({title:`⚔️ Bater na contenção da ${GANGS[g].s}`,lethal:1,enemies:Array.from({length:n},()=>gangSol(g)),intro:`A contenção da ${GANGS[g].s} em ${PLACES[i].n} tá na esquina.`,onWin:()=>{gainRep(3);s.heat=clamp(s.heat+6)},onLose:()=>{}});drawEvent()}
function garHtml(i){const g=s.terr[i];if(!g||g==='EU'||g===s.member||s.deadG[g])return'';const v=gar(i),here=i===s.place,o=domOwner();
 return`<h3 class="sh3">💂 TROPA DA ${GANGS[g].s} AQUI</h3><div class="prog ${v<30?'bad':''}"><i style="width:${v}%"></i></div><small>${v}% · cada inimigo derrubado aqui tira 14%. Recupera 8%/mês. ${o?'':'Precisa ter bonde ou ser de facção pra dominar.'}</small>
 <div class="btns" style="margin-top:6px">${v>0?B(`⚔️ Bater na contenção (${Math.max(1,Math.ceil(v/40))})`,`patrulha(${i})`,!here||once('pat'+i),'red'):''}${canDom(i)?B(`🏴 DOMINAR A ÁREA${o==='EU'?'':' pra '+GANGS[o].s}`,`dominar(${i})`,!here):''}</div>${!here?'<small>Vá até lá pra agir.</small>':''}`}
// ---------- acontecimentos na boca ----------
function bocaEvent(b){const P0=PLACES[b.i].n,cr=bocaCrew(b),av=cr.filter(c=>c.role==='aviao'),sol=cr.filter(c=>c.role==='soldado'),rev=(b.last&&b.last.rev)||P(20000);const E=[
 ()=>({title:`💸 Calote na boca de ${P0}`,text:`Um cliente fixo tá devendo ${fmt(Math.round(rev*.04))} e sumiu.`,choices:[{lethal:1,t:'👊 Ir cobrar',fn:()=>startCombat({title:'💸 Cobrança',enemies:[thug(1),thug(2)],onWin:()=>{s.cash+=Math.round(rev*.04);gainRep(2);log('💸 Cobrou o caloteiro.')}})},...(sol.length?[{t:`💪 Mandar ${sol[0].n.split(' ')[0]}`,fn:()=>{if(Math.random()<.75){s.cash+=Math.round(rev*.04);sol[0].loy=clamp(sol[0].loy+3);log(`💪 ${sol[0].n} recuperou a grana.`)}else{sol[0].hp=40;log(`🤕 ${sol[0].n} se machucou na cobrança.`)}}}]:[]),{t:'🙏 Perdoar (ganha cliente fiel)',fn:()=>{s.clients+=2}}]}),
 ()=>av.length&&({title:`🏃 Avião sumiu com a grana`,face:av[0].face,text:`${av[0].n} sumiu com ${fmt(Math.round(rev*.06))} do caixa da boca de ${P0}.`,choices:[{lethal:1,t:'🔎 Caçar ele',fn:()=>startCombat({title:`🔎 Atrás de ${av[0].n}`,enemies:[thug(2)],onWin:()=>{s.cash+=Math.round(rev*.06);s.crew=s.crew.filter(x=>x!==av[0]);gainRep(4);log(`🔎 Pegou ${av[0].n} e recuperou a grana.`)},onLose:()=>{s.crew=s.crew.filter(x=>x!==av[0])}})},{t:'😤 Deixar pra lá',fn:()=>{s.crew=s.crew.filter(x=>x!==av[0]);cr.forEach(c=>c.loy=clamp(c.loy-5));log(`🏃 ${av[0].n} sumiu. A equipe achou que tu é mole.`)}}]}),
 ()=>cr.length>1&&({title:`🥊 Briga na boca de ${P0}`,text:`${cr[0].n.split(' ')[0]} e ${cr[1].n.split(' ')[0]} saíram na mão por causa de divisão de ponto.`,choices:[{t:'🤝 Separar e desenrolar',fn:()=>{cr.slice(0,2).forEach(c=>c.loy=clamp(c.loy+4));gainRep(1)}},{t:`🚪 Mandar ${cr[1].n.split(' ')[0]} embora`,fn:()=>{s.crew=s.crew.filter(x=>x!==cr[1]);cr[0].loy=clamp(cr[0].loy+6)}},{t:'🤷 Deixar resolverem',fn:()=>{b.mod={until:s.month+1,f:.8};log('🥊 A briga atrapalhou as vendas.')}}]}),
 ()=>({title:`🚑 Usuário passou mal na boca`,text:`Um cara caiu duro na frente da boca de ${P0}. Tá juntando gente.`,choices:[{t:`🚕 Levar pro hospital (${fmt(P(800))})`,fn:()=>{payAny(P(800));gainRep(2);s.heat=clamp(s.heat-3);log('🚑 Levou o cara pro hospital. A comunidade viu.')}},{t:'🙈 Largar lá',fn:()=>{s.heat=clamp(s.heat+15);s.pol.inv=clamp(s.pol.inv+6);log('🚔 A ambulância veio com viatura atrás.')}}]}),
 ()=>({title:`🆕 Concorrente do lado`,face:mkFace('conc'+Math.random(),{g:'m',acc:['cap'],mo:2}),text:`Um moleque abriu um ponto a duas ruas da tua boca em ${P0}, vendendo mais barato.`,choices:[{lethal:1,t:'👊 Expulsar',fn:()=>startCombat({title:'👊 Expulsando o concorrente',enemies:[thug(2),thug(2)],onWin:()=>{gainRep(4);b.mod={until:s.month+1,f:1.2};log('👊 Expulsou o concorrente. A clientela dele veio pra tu.')}})},{t:'🤝 Trazer ele pra equipe',fn:()=>{if(s.crew.length<crewMax()){const c=mkCand();c.role='aviao';s.cands.push(c);hireCand(c.id,'aviao');s.cash+=c.fee}else log('Equipe cheia.')}},{t:'🤷 Ignorar',fn:()=>{b.mod={until:s.month+2,f:.85}}}]}),
 ()=>s.arrego&&({title:'👮 O arrego quer aumento',face:s.npcs.sgt.face,text:'"A tropa nova tá cobrando mais. Ou dobra, ou não seguro."',choices:[{t:`💸 Pagar extra (${fmt(P(3000))})`,fn:()=>{payAny(P(3000));rel('sgt',4)}},{t:'🙅 Negar',fn:()=>{rel('sgt',-10);if(!(b.raidAt>s.month))warnRaid(b)}}]}),
 ()=>cr.length&&({title:`🐀 Tem X9 na boca de ${P0}?`,text:'Os moleques desconfiam que alguém tá passando informação.',choices:[{t:`🔎 Investigar (${fmt(P(2000))})`,fn:()=>{payAny(P(2000));const x=cr.find(c=>c.loy<35);if(x){s.crew=s.crew.filter(y=>y!==x);s.pol.inv=clamp(s.pol.inv-10);log(`🐀 Era ${x.n}. Já foi resolvido.`)}else{cr.forEach(c=>c.loy=clamp(c.loy+3));log('🔎 Ninguém era X9. A equipe gostou da confiança.')}}},{t:'🙈 Ignorar',fn:()=>{s.pol.inv=clamp(s.pol.inv+5)}}]}),
 ()=>({title:`🎉 Baile na comunidade de ${P0}`,text:'Vai ter baile no fim de semana. Movimento vai triplicar.',choices:[{t:`📦 Reforçar o estoque e a equipe (${fmt(P(2000))})`,fn:()=>{payAny(P(2000));b.mod={until:s.month+1,f:1.5};log('🎉 Boca preparada pro baile.')}},{t:'🤷 Deixar normal'}]}),
 ()=>({title:'📸 Jornalista rondando',text:`Uma repórter tá fazendo matéria sobre o tráfico em ${P0}.`,choices:[{t:'🫥 Fechar a boca uns dias',fn:()=>{b.mod={until:s.month+1,f:.7};s.heat=clamp(s.heat-5)}},{t:'🤷 Seguir normal',fn:()=>{if(Math.random()<.4){s.pol.inv=clamp(s.pol.inv+12);feed(`📺 Reportagem mostra tráfico em ${P0}.`)}}}]})];
 const pool=E.map(f=>f()).filter(Boolean);if(pool.length)showEvent(pick(pool))}
function monthlyBocaEv(prison){if(prison)return;s.bocas.forEach(b=>{if(Math.random()<.18)bocaEvent(b)})}
// ---------- FÁBRICA ----------
const LABS=dados_negocios.LABS;
const LVM=[1,1.8,3,4.5,6.5],fabOn=()=>s.rep>=40||s.bocas.length>=2||!!(s.fab&&Object.keys(s.fab.labs||{}).length);
const fab=()=>{s.fab=s.fab||{labs:{},stock:{},cost:{},ct:[],offers:[],last:null};return s.fab};
const labCap=k=>{const L=fab().labs[k];return L?Math.round(LABS[k].cap*LVM[L.lvl-1]):0};
const labSt=L=>{L.st=L.st||{quim:0,seg:0,ger:0};return L.st};
const labUC=(k,pid)=>{const L=fab().labs[k];return Math.round(mid(pid)*LABS[k].uc*(L&&L.lvl>=3?.85:1)*(L?1-.07*labSt(L).quim:1)*(fab().insumo?.85:1))};
const labQ=k=>{const L=fab().labs[k];return L?Math.min(1,.7+.1*labSt(L).quim+(L.lvl>=4?.05:0)):.7};
const labPM=k=>.9+(labQ(k)-.7)*.8;
const LSTAFF=dados_negocios.LSTAFF;
const labSal=k=>{const L=fab().labs[k];if(!L)return 0;const S=labSt(L);return Object.keys(LSTAFF).reduce((a,r)=>a+S[r]*P(LSTAFF[r].sal),0)};
const hasFach=()=>!!(s.emp&&s.emp.some(e=>['dist','posto','loja'].includes(e.k)));
const labAdm=k=>{const L=fab().labs[k];if(!L)return 0;const S=labSt(L);return Math.min(100,15+S.seg*15+S.ger*30+(L.seg?15:0)+(hasFach()?10:0))};
function labHire(k,r){const L=fab().labs[k];if(!L)return;const S=labSt(L);if(S[r]>=LSTAFF[r].max)return;S[r]++;log(`🏭 Contratou ${LSTAFF[r].n} pro ${LABS[k].n}.`);save();render()}
function labFire(k,r){const L=fab().labs[k];if(!L)return;const S=labSt(L);if(S[r]>0)S[r]--;save();render()}
const atac=(pid,g)=>Math.round(mid(pid)*(.72+(g?(s.gangRel[g]||0)/800:0))*(typeof bestPM==='function'?bestPM(pid):1)*(1+.08*((s.fab&&s.fab.marca)||0)));
const bestPM=pid=>{const F=s.fab;if(!F)return 1;let m=1;for(const k in F.labs)if(F.labs[k].pid===pid)m=Math.max(m,labPM(k));return m};
function buildLab(k){const F=fab(),L=LABS[k];if(F.labs[k])return;if(s.rep<L.rep)return toast(`Precisa de ${L.rep} de respeito`);if(avail()<P(L.c))return toast(liso());payAny(P(L.c));F.labs[k]={lvl:1,pid:L.p[0],seg:0,on:true};gainRep(5);promoAnim({e:'🏭',n:'FÁBRICA ABERTA'});log(`🏭 Montou ${L.n}. Produz ${labCap(k)} un./mês.`);save();render()}
function segLab(k){const L=fab().labs[k];if(!L||L.seg)return;const v=P(LABS[k].c*.25);if(avail()<v)return toast(liso());payAny(v);L.seg=1;log(`🛡️ Segurança reforçada no ${LABS[k].n}.`);save();render()}
function setLabP(k,pid){const L=fab().labs[k];if(L){L.pid=pid;save();render()}}
function toggleLab(k){const L=fab().labs[k];if(L){L.on=!L.on;save();render()}}
function addFab(pid,q,cu){const F=fab(),old=F.stock[pid]||0;F.cost[pid]=Math.round(((F.cost[pid]||cu)*old+cu*q)/(old+q));F.stock[pid]=old+q}
function acceptCt(id){const F=fab(),o=F.offers.find(x=>x.id===id);if(!o)return;F.offers=F.offers.filter(x=>x!==o);F.ct.push({...o,until:s.month+(o.urg?3:6)});s.gangRel[o.g]=clamp(s.gangRel[o.g]+5,-100);log(`🤝 Contrato com a ${GANGS[o.g].s}: ${o.q} ${prod(o.pid).n}/mês a ${fmt(o.u)}/un por 6 meses.`);save();render()}
function cancelCt(i){const F=fab(),c=F.ct[i];if(!c)return;F.ct.splice(i,1);s.gangRel[c.g]=clamp(s.gangRel[c.g]-10,-100);save();render()}
function fabAutoSell(R){const F=fab();if(F.autoV===false)return;const res=F.reserva||0;for(const p of Object.keys(F.stock)){const q=F.stock[p]-res;if(q<=0)continue;const g=liveGangs().filter(x=>s.gangRel[x]>-40&&x!==s.member).sort((a,b)=>s.gangRel[b]-s.gangRel[a])[0]||s.member;const u=Math.round(atac(p,g)*.95),v=u*q;s.cash+=v;R.rev+=v;R.auto+=v;F.stock[p]-=q;if(!F.stock[p]){delete F.stock[p];delete F.cost[p]}R.del.push(`${q}x ${prod(p).n} no atacado automático`);if(g&&GANGS[g])s.gangRel[g]=clamp(s.gangRel[g]+1,-100)}}
function warnLab(k){const L=fab().labs[k];L.warn=s.month+1;showEvent({title:`🚨 PF investigando o ${LABS[k].n}`,text:'Um informante avisou: a Polícia Federal tá montando operação no teu lab. O que fazer?',choices:[
 {t:`🚚 Mudar o lab de lugar (${fmt(P(LABS[k].c*.2))}) · para 1 mês`,disabled:avail()<P(LABS[k].c*.2),fn:()=>{payAny(P(LABS[k].c*.2));L.raidM=s.month+1;log('🚚 Mudou o lab de endereço. A PF chegou num galpão vazio.')}},
 {t:`💸 Molhar a mão (${fmt(P(60000))}) · ${L.seg?80:60}%`,disabled:avail()<P(60000),fn:()=>{payAny(P(60000));if(Math.random()<(L.seg?.8:.6))log('🤝 A operação foi "adiada".');else labRaid(k)}},
 {t:`🎲 Arriscar (${L.seg?55:35}% de não achar)`,fn:()=>{if(Math.random()<(L.seg?.55:.35))log('😮‍💨 A PF bateu no endereço errado.');else labRaid(k)}}]})}
function labRaid(k){const F=fab(),L=F.labs[k];const ger=labSt(L).ger;fxAnim(`<div class="fx-inv fx-raid"><div class="fx-flash"></div><div class="fx-txt">🚨 PF<small>estourou o ${LABS[k].n}</small></div></div>`,1600);const lost=Object.values(F.stock).reduce((a,b)=>a+b,0);F.stock={};F.cost={};s.pol.inv=clamp(s.pol.inv+(ger?4:20));if(ger){L.st.ger=0;log('🧑‍💼 O gerente de produção assumiu tudo e foi preso no teu lugar. Teu nome não apareceu.')}
 if(L.lvl>1){L.lvl--;log(`🚨 A PF estourou o ${LABS[k].n}: perdeu ${lost} un. e o lab caiu pro nível ${L.lvl}.`)}else{delete F.labs[k];log(`🚨 A PF destruiu o ${LABS[k].n} e levou ${lost} un.`)}feed('🚨 PF estoura laboratório na Região Metropolitana.')}

// ---------- logística ----------
function setRota(bid,pid,v){const F=fab();F.rotas=F.rotas||{};F.rotas[bid]=F.rotas[bid]||{};if(v>0)F.rotas[bid][pid]=v;else delete F.rotas[bid][pid];save();render()}
function autoRota(bid){const b=s.bocas.find(x=>x.id===bid);if(!b)return;const F=fab();F.rotas=F.rotas||{};const tot=Math.round(bocaCapacity(b)*1.25),pids=[...new Set([...Object.keys(F.stock),...Object.keys(F.labs).map(k=>F.labs[k].pid),...Object.keys(s.dep)])];if(!pids.length)return toast('Sem produto pra mandar');F.rotas[bid]={};pids.slice(0,3).forEach(p=>F.rotas[bid][p]=Math.round(tot/Math.min(3,pids.length)/100)*100||100);log(`🚚 Rota automática pra boca de ${PLACES[b.i].n}.`);save();render()}
function logistica(R,now){const F=fab();F.rotas=F.rotas||{};if(F.autoB!==false){const pids=Object.keys(F.stock).filter(p=>F.stock[p]>0);if(pids.length)s.bocas.forEach(b=>{if(F.rotas[b.id]&&Object.keys(F.rotas[b.id]).length)return;const tot=Math.round(bocaCapacity(b)*1.3);if(!tot)return;F.rotas[b.id]={};const ord=pids.sort((x,y)=>VI(y)-VI(x));ord.slice(0,3).forEach(p=>F.rotas[b.id][p]=Math.max(100,Math.round(tot/Math.min(3,ord.length)/100)*100));F.rotas[b.id]._auto=1})}const sent=[];let lost=0,trips=0;
 for(const bid in F.rotas){const b=s.bocas.find(x=>x.id===bid);if(!b){delete F.rotas[bid];continue}const ro=F.rotas[bid];let any=false;
  for(const pid in ro){if(pid==='_auto')continue;const need=Math.max(0,ro[pid]-(b.stock[pid]||0));if(!need)continue;let q=0,cost=0;
   const a=Math.min(need,F.stock[pid]||0);if(a){q+=a;cost+=a*(F.cost[pid]||0);F.stock[pid]-=a;if(!F.stock[pid]){delete F.stock[pid];delete F.cost[pid]}}
   const d=Math.min(need-q,s.dep[pid]||0);if(d){q+=d;cost+=d*(s.depc[pid]||0);s.dep[pid]-=d;if(!s.dep[pid]){delete s.dep[pid];delete s.depc[pid]}}
   if(!q)continue;any=true;if(Math.random()<(perk('logistica')?0:F.frota?.005:.03)){lost+=q;continue}
   const o=b.stock[pid]||0,cu=Math.round(cost/q);if(R){R.bocas=(R.bocas||0)+q;R.bocasV=(R.bocasV||0)+cost;R.econ=(R.econ||0)+Math.max(0,q*encPrice(pid)-cost)}b.avgc[pid]=Math.round(((b.avgc[pid]||cu)*o+cu*q)/(o+q));b.stock[pid]=o+q;sent.push(`${q} ${prod(pid).e}→${PLACES[b.i].n}`)}
  if(any)trips++}
 if(trips){payAny(P(250)*trips);s.heat=clamp(s.heat+trips*(F.frota?.3:1))}
 if(lost)log(`🚨 A polícia pegou uma das entregas da logística: ${lost} un. perdidas.`);
 if(sent.length)log(`🚚 Logística entregou: ${sent.slice(0,6).join(' · ')}${sent.length>6?'…':''}`);if(R)R.log=sent.length;
 if(now){save();render()}}
function buyFrota(){const F=fab();if(F.frota)return;if(avail()<P(250000))return toast(liso());payAny(P(250000));F.frota=1;log('🚛 Montou frota própria de entrega: logística quase sem risco.');save();render()}
function logCard(){const F=fab();F.rotas=F.rotas||{};if(!s.bocas.length)return`<div class="card"><h3>🚚 LOGÍSTICA</h3><small>Abra bocas pra montar rotas de entrega.</small></div>`;
 const pids=[...new Set([...Object.keys(F.stock),...Object.keys(F.labs).map(k=>F.labs[k].pid),...Object.keys(s.dep),...s.bocas.flatMap(b=>Object.keys(b.stock))])];
 let h=`<div class="card"><h3>🚚 LOGÍSTICA · ROTAS PRAS BOCAS</h3><small>Tu define quanto cada boca deve ter de cada produto. Todo mês a logística completa o estoque puxando da fábrica e, se faltar, do depósito, a preço de custo. ${F.frota?'🚛 Frota própria: risco 0,5%.':'Risco de apreensão 3% por entrega.'}</small>${F.frota?'':`<div style="margin:6px 0">${B(`🚛 Frota própria (${fmt(P(250000))})`,'buyFrota()',avail()<P(250000),'alt')}</div>`}`;
 s.bocas.forEach(b=>{const ro=F.rotas[b.id]||{},avg=b.hist.length?Math.round(b.hist.reduce((a,x)=>a+x.sold,0)/b.hist.length):0;
  h+=`<div class="labc"><div class="top2"><b>🏪 ${PLACES[b.i].n} · ${BLV[b.lvl||0].n}</b><small>vende ~${avg}/mês · cap. ${bocaCapacity(b)}</small></div>`;
  pids.forEach(p=>{const cur=ro[p]||0;h+=`<div class="rota"><span>${prod(p).e} ${prod(p).n}<small>tem ${b.stock[p]||0}</small></span><div class="chips">${[0,500,1000,2500,5000].map(v=>`<button class="chipb ${cur===v?'on':''}" onclick="setRota('${b.id}','${p}',${v})">${v?v>=1000?v/1000+'k':v:'—'}</button>`).join('')}</div></div>`});
  h+=`<div class="btns">${B('⚡ Rota automática',`autoRota('${b.id}')`,0,'alt')}</div></div>`});
 return h+`<div class="btns" style="margin-top:8px">${B('📤 Mandar agora','logistica(null,true)')}</div></div>`}

// ---------- expansão do negócio ----------
const REDE=[0,1500,4000,9000],REDEC=[0,120000,350000,800000];
function turno(k){const L=fab().labs[k];if(!L)return;L.turno=!L.turno;log(L.turno?`🌙 ${LABS[k].n} rodando em turno extra.`:`☀️ ${LABS[k].n} voltou pro turno normal.`);save();render()}
function expCard(){const F=fab(),mk=F.marca||0,rd=F.rede||0,o=F.expOffer;
 return`<div class="card"><h3>🚀 EXPANSÃO DO NEGÓCIO</h3>
 ${A(`🧪 Insumos no atacado ${F.insumo?'✅':''}`,`-15% no custo de material de todos os labs · ${fmt(P(30000))}/mês`,B(F.insumo?'Cancelar':'Fechar',"fabUp('insumo')",0,'alt'))}
 ${A(`🏷️ Marca própria · nível ${mk}/3`,`cada nível +8% no preço de atacado${mk<3?` · próximo ${fmt(P(150000*(mk+1)))}`:''}`,mk<3?B('Investir',"fabUp('marca')",avail()<P(150000*(mk+1))):'<small>✅</small>')}
 ${A(`🛵 Rede de revenda · nível ${rd}/3`,`vende ${REDE[rd]} un./mês a ~82% do preço de rua (bem mais que o atacado)${rd<3?` · próximo: ${REDE[rd+1]} un. por ${fmt(P(REDEC[rd+1]))}`:''}`,rd<3?B('Expandir',"fabUp('rede')",avail()<P(REDEC[rd+1])):'<small>✅</small>')}
 <h3 class="sh3">🚢 EXPORTAÇÃO</h3>${s.rep<75||!F.frota?`<small>🔒 Precisa de respeito 75 e 🚛 frota própria. Exporta pela Europa a 1,7x o preço de atacado.</small>`:F.exp?`<small>🚢 Contêiner a caminho: ${F.exp.q}x ${prod(F.exp.pid).n} · recebe ${fmt(F.exp.q*F.exp.u)} mês que vem (10% de risco).</small>`:o?A(`🚢 ${o.q}x ${prod(o.pid).e} ${prod(o.pid).n} pra Europa`,`${fmt(o.u)}/un = ${fmt(o.q*o.u)} · paga mês que vem · 10% de risco de apreensão`,B('Mandar','acceptExp()')):'<small>Sem proposta esse mês. Precisa ter 1.000+ un. de algum produto em estoque.</small>'}</div>`}

function fabHero(stockQ,parado,valAt){const F=fab(),R=F.last,H=F.hist||[],mx=Math.max(1,...H.map(Math.abs));
 const row=(t,v,c)=>`<div class="frow"><span>${t}</span><b style="color:${c||'var(--tx)'}">${fmt(v)}</b></div>`;
 return`<div class="card fab-hero"><h3>🏭 FÁBRICA</h3><small>Produz, abastece tuas bocas e vende o resto pras facções. No 🤖 piloto automático tu não precisa mexer em nada.</small>
 <div class="kpi" style="margin-top:8px"><div>📦 Estoque<b>${stockQ} un.</b></div><div>💰 Parado em material<b>${fmt(parado)}</b></div><div>🏷️ Vale no atacado<b style="color:var(--gr)">${fmt(valAt)}</b></div></div>
 ${R&&R.luc!=null?`<h3 class="sh3">📊 RESULTADO DO MÊS PASSADO</h3>${row('🤝 Contratos',R.ct||0,'var(--gr)')}${R.rede?row('🛵 Rede de revenda',R.rede,'var(--gr)'):''}${R.auto?row('🤖 Atacado automático',R.auto,'var(--gr)'):''}${R.exp?row('🚢 Exportação',R.exp,'var(--gr)'):''}${row('🧪 Material',-R.cost,'var(--rd)')}${row('🏢 Custos fixos e equipe',-R.fix,'var(--rd)')}<div class="frow tot"><span>Lucro da fábrica</span><b style="color:${R.luc>=0?'var(--gr)':'var(--rd)'}">${fmt(R.luc)}</b></div>${R.bocas?`<div class="frow"><span>🏪 Mandou pras tuas bocas</span><b>${R.bocas} un.</b></div><div class="frow"><span>💡 Economia vs. encomenda</span><b style="color:var(--gr)">+${fmt(R.econ)}</b></div><small>As bocas recebem a preço de custo, então o lucro delas sobe sozinho.</small>`:''}`:'<small>O resultado aparece depois do primeiro mês rodando.</small>'}
 ${H.length>1?`<div class="hbars">${H.map(v=>`<i style="height:${Math.max(3,Math.abs(v)/mx*100)}%;background:${v>=0?'var(--gr)':'var(--rd)'}"></i>`).join('')}</div><small>Lucro + economia nas bocas, mês a mês.</small>`:''}
 <h3 class="sh3">🤖 PILOTO AUTOMÁTICO</h3>
 ${A(`🏪 Abastecer minhas bocas sozinho ${F.autoB!==false?'✅':''}`,'manda o que cada boca consegue vender, sem tu configurar nada',B(F.autoB!==false?'Desligar':'Ligar','fab().autoB=fab().autoB===false;save();render()',0,'alt'))}
 ${A(`🤝 Vender a sobra no atacado sozinho ${F.autoV!==false?'✅':''}`,'o que sobrar depois das bocas e contratos vai pra facção que paga melhor (95% do atacado)',B(F.autoV!==false?'Desligar':'Ligar','fab().autoV=fab().autoV===false;save();render()',0,'alt'))}
 <small>Os custos agora saem <b>depois</b> das vendas do mês: não precisa ter a grana parada antes.</small></div>`}

// ===== v12: mega atualização =====
// bocas: mais nível = muito mais venda
[[1,1],[2.5,1.15],[4.5,1.3],[7,1.5]].forEach(([m,p],i)=>{BLV[i].m=m;BLV[i].p=p;BLV[i].x=Math.round(m*p*10)/10});
// ---------- BLINDAGEM ----------
function blindParts(){const bs=s.bocas.length,ger=s.bocas.filter(b=>bocaCrew(b).some(c=>c.role==='gerente')).length,F=s.fab,lg=F?Object.keys(F.labs).filter(k=>labSt(F.labs[k]).ger).length:0,ne=(s.emp||[]).length+(s.fronts||0);
 const rp=s.bocas.filter(b=>reprOf(b)).length;return[['🎩 Representantes nas bocas',bs?Math.round(25*rp/bs):0,25],['🧠 Gerentes tocando as bocas',bs?Math.round(15*ger/bs):0,15],['⚖️ Advogado fixo',s.lawyer?10:0,10],['🏪 Empresas de fachada',Math.min(20,ne*4),20],['🧍 Testas de ferro',(s.laranjas||0)*8,24],['🧑‍💼 Gerentes nas fábricas',Math.min(15,lg*5),15],['🧾 Contador do bonde',s.bups&&s.bups.contador?6:0,6],['💑 Parceira cúmplice',s.partner&&s.partner.laranja?6:0,6]]}
const blindPct=()=>Math.min(90,blindParts().reduce((a,x)=>a+x[1],0));
function blindCard(){const P0=blindParts(),b=blindPct();return`<div class="card"><h3>🛡️ BLINDAGEM · ${b}%</h3><div class="prog"><i style="width:${b/.85}%;background:linear-gradient(90deg,#4da3ff,#3ddc84)"></i></div><small style="display:block;margin:6px 0">🎩 Representante na boca: ela esquenta 65% menos o teu nome e, quando a polícia fecha o cerco, <b>ele roda antes de ti</b> (gerentes também). Quanto mais blindado, mais difícil a polícia chegar em ti: tuas bocas e fábricas esquentam menos o teu nome e, se tu rodar, provam menos coisa. Quem roda são os subordinados.</small>${P0.map(([t,v,m])=>`<div class="bp"><span>${t}</span><b style="color:${v?'var(--gr)':'var(--mu)'}">${v}/${m}</b></div>`).join('')}
 ${A(`🧍 Testa de ferro (${s.laranjas||0}/3)`,`bota bens e empresas no nome de outro · ${fmt(P(25000))} + ${fmt(P(2000))}/mês`,B('Arranjar','buyLaranja()',(s.laranjas||0)>=3||avail()<P(25000),'alt'))}</div>`}
function buyLaranja(){if((s.laranjas||0)>=3)return;if(avail()<P(25000))return toast(liso());payAny(P(25000));s.laranjas=(s.laranjas||0)+1;log('🧍 Arranjou um testa de ferro pra botar coisa no nome dele.');save();render()}
// ---------- EMPRESAS ----------
const EMPT=dados_negocios.EMPT;
const MKT=dados_mercado.MKT;
const PRC=dados_mercado.PRC;
function empInit(){s.emp=s.emp||[];if(s.biz&&!s.bizMig){s.bizMig=1;for(const k in s.biz)for(let n=0;n<s.biz[k];n++)if(EMPT[k==='dist'?'dist':k])s.emp.push(newEmp(k));}s.econ=s.econ||1;return s.emp}
const newEmp=k=>({id:'e'+s.uid++,k:k==='dist'?'dist':k,lvl:1,mkt:'off',prc:'normal',gest:0,m:0,last:null,hist:[],mod:null});
const empFat=e=>{const T=EMPT[e.k];return P(T.fat)*(1+.4*(e.lvl-1))*MKT[e.mkt].f*PRC[e.prc].f};
const empMg=e=>EMPT[e.k].mg+PRC[e.prc].m+(e.gest?.04:0);
function buyEmp(k,how){empInit();const T=EMPT[k],v=P(T.c);if(how==='conta'){if(s.bk.conta<v)return toast('Saldo insuficiente na conta');s.bk.conta-=v}else{if(s.cash<v)return toast('Sem dinheiro vivo');s.cash-=v;s.heat=clamp(s.heat+v/10000)}s.emp.push(newEmp(k));gainRep(2);log(`${T.e} Abriu ${T.n}. Fatura ~${fmt(P(T.fat))}/mês.`);feed(`${T.e} Inaugurou ${T.n} nova em ${pl().n}.`);save();render()}
function monthlyEmp(){empInit();s.econ=Math.max(.8,Math.min(1.2,s.econ+rnd(-.04,.04)));let tot=0;
 s.emp.forEach(e=>{const T=EMPT[e.k];e.m++;const mm=e.mod&&e.mod.until>=s.month?e.mod.f:1,rev=Math.round(empFat(e)*s.econ*rnd(.88,1.12)*mm),mk=Math.round(empFat(e)*MKT[e.mkt].c),ge=e.gest?Math.round(empFat(e)*.04):0,luc=Math.round(rev*empMg(e))-mk-ge;
  s.bk.conta+=luc;tot+=luc;e.last={rev,luc,mk,ge};e.hist.push(luc);if(e.hist.length>12)e.hist.shift();if(Math.random()<.1)empEvent(e)});
 s.empLast=tot;return tot}
function empEvent(e){const T=EMPT[e.k],f=empFat(e),E=[
 {title:`🧾 Fiscalização na ${T.n}`,text:'A vigilância/fazenda apareceu e achou pendência.',choices:[{t:`📑 Regularizar (${fmt(Math.round(f*.05))})`,fn:()=>payAny(Math.round(f*.05))},{t:`💸 Multa (${fmt(Math.round(f*.12))})`,fn:()=>{s.bk.conta-=Math.round(f*.12)}},{t:'🤝 Molhar a mão do fiscal',fn:()=>{payAny(Math.round(f*.03));if(Math.random()<.3){s.pol.inv=clamp(s.pol.inv+6);log('😬 O fiscal era honesto. Deu ruim.')}}}]},
 {title:`📈 Alta temporada na ${T.n}`,text:'Movimento explodiu esse mês.',choices:[{t:`➕ Contratar temporários (${fmt(Math.round(f*.04))})`,fn:()=>{payAny(Math.round(f*.04));e.mod={until:s.month+1,f:1.35}}},{t:'Seguir normal',fn:()=>{e.mod={until:s.month+1,f:1.12}}}]},
 {title:`⭐ Avaliação ruim na internet`,text:`Um cliente detonou a ${T.n} nas redes.`,choices:[{t:`📣 Responder e dar brinde (${fmt(Math.round(f*.01))})`,fn:()=>payAny(Math.round(f*.01))},{t:'🤷 Ignorar',fn:()=>{e.mod={until:s.month+2,f:.85}}}]},
 {title:`🙋 Funcionário pedindo aumento`,text:`O pessoal da ${T.n} quer aumento.`,choices:[{t:'✅ Dar aumento (+fidelidade)',fn:()=>{e.mod={until:s.month+3,f:1.05};payAny(Math.round(f*.02))}},{t:'🙅 Negar',fn:()=>{if(Math.random()<.4)e.mod={until:s.month+2,f:.9}}}]},
 {title:`💼 Proposta de compra`,text:`Um empresário quer comprar tua ${T.n} por ${fmt(Math.round(P(T.c)*(1.2+.2*e.lvl)))}.`,choices:[{t:'🤝 Vender',fn:()=>{s.bk.conta+=Math.round(P(T.c)*(1.2+.2*e.lvl));s.emp=s.emp.filter(x=>x!==e);log(`🤝 Vendeu ${T.n} com lucro.`)}},{t:'🙅 Não vendo'}]}];
 const ev=pick(E);if(e.gest){const c=ev.choices[0];c.fn&&c.fn();log(`🧑‍💼 O gerente da ${T.n} resolveu: ${ev.title.replace(/^\S+ /,'')}.`)}else showEvent(ev)}
// ---------- LUXO e GARAGEM ----------
const LUX=dados_bens_investimentos.LUX;
function buyLux(k,how){const L=LUX.find(x=>x.k===k),v=P(L.c);if(how==='conta'){if(s.bk.conta<v)return toast('Sem saldo');s.bk.conta-=v}else{if(s.cash<v)return toast('Sem dinheiro vivo');s.cash-=v;s.heat=clamp(s.heat+v/12000)}s.lux=s.lux||{};s.lux[k]=(s.lux[k]||0)+1;gainRep(L.rep);s.happy=clamp(s.happy+L.hp*3);log(`${L.e} Comprou ${L.n}!`);feed(`${L.e} ${s.name} apareceu com ${L.n} novo.`);save();render()}
function sellLux(k){const L=LUX.find(x=>x.k===k);if(!s.lux||!s.lux[k])return;s.lux[k]--;s.bk.conta+=Math.round(P(L.c)*.7);log(`🏷️ Vendeu ${L.n}.`);save();render()}
const luxTot=()=>LUX.reduce((a,L)=>a+((s.lux||{})[L.k]||0)*P(L.c)*.7,0);
function carMod(idx,m){const c=s.cars[idx];if(!c)return;const C={tun:8000,ff:5000,bl:70000}[m]*(perk('mecanico')?.5:1);if(c[m])return;if(avail()<P(C))return toast(liso());payAny(P(C));c[m]=true;log(`🔧 ${m==='tun'?'Tunou':m==='ff'?'Fez fundo falso no':'Blindou o'} ${CARS[c.i].n}.`);save();render()}
// ---------- RANKING ----------
function trackTerr(){s.tsince=s.tsince||{};if(!s.tlast){s.tlast=[];PLACES.forEach((_,i)=>{s.tlast[i]=s.terr[i];s.tsince[i]=s.month-ri(18,90)})}PLACES.forEach((_,i)=>{if(s.tlast[i]!==s.terr[i]){s.tlast[i]=s.terr[i];s.tsince[i]=s.month}})}
function rankData(){trackTerr();const own=[...liveGangs(),...(s.bonde?['EU']:[])];
 return own.map(g=>{const bs=PLACES.map((_,i)=>i).filter(i=>s.terr[i]===g);let pts=0,luc=0,tm=0;bs.forEach(i=>{const t=Math.max(0,s.month-(s.tsince[i]??s.month));tm+=t;pts+=60+Math.min(150,t*4)+PLACES[i].dg*12+Math.round(PLACES[i].pm*40)+(g!=='EU'&&g!=='EU'?Math.round(gar(i)*.4):0);luc+=P(PLACES[i].pm*45000*(1+PLACES[i].dg*.1))});
  if(g==='EU'){pts+=Math.round(power()*1.5)+s.bocas.length*40;luc+=s.bocas.reduce((a,b)=>a+Math.max(0,(b.last&&b.last.profit)||0),0)}else pts+=GANGS[g].pow*6+(s.member===g?40:0);
  return{g,n:g==='EU'?s.bonde.n:GANGS[g].n,s:g==='EU'?'EU':GANGS[g].s,c:g==='EU'?'#ffc93c':GANGS[g].c,bs:bs.length,pts,luc,tm:bs.length?Math.round(tm/bs.length):0}}).sort((a,b)=>b.pts-a.pts)}
function rankCard(compact){const R=rankData(),mx=Math.max(1,...R.map(r=>r.pts)),med=['🥇','🥈','🥉','4º','5º','6º'];
 return`<div class="card"><h3>🏆 RANKING DAS FACÇÕES</h3>${R.map((r,k)=>`<div class="rk ${r.g==='EU'||r.g===s.member?'me':''}"><span class="pos">${med[k]||k+1+'º'}</span><div class="nb"><b style="color:${r.c}">${esc(r.n)}${r.g===s.member?' (tua)':''}</b><div class="rel" style="width:100%"><div style="width:${r.pts/mx*100}%;background:${r.c}"></div></div>${compact?'':`<small>🗺️ ${r.bs} bairros · ⏳ ~${r.tm} meses de domínio · 💰 ~${fmt(r.luc)}/mês</small>`}</div><b class="pts">${r.pts}<small>pts</small></b></div>`).join('')}<small>Pontos = bairros dominados, tempo segurando cada um, perigo e riqueza da área, força da tropa. Lucro é estimativa.</small></div>`}
// ---------- RUA em sub-abas ----------
let rsub='geral';
const RSUBS=dados_ui.RSUBS;
function orgBoard(){const G=[['escolta','🛡️ Escolta (luta contigo)'],['livre','💤 Livres'],...s.bocas.map(b=>[b.id,`🏪 Boca ${PLACES[b.i].n}`]),...s.terr.map((g,i)=>g==='EU'?['T'+i,`🏴 Guarda ${PLACES[i].n}`]:null).filter(Boolean)];
 let h=`<div class="card"><h3>🗂️ ORGANIZAÇÃO DA EQUIPE</h3><small>Toque em alguém pra mover ou ver a ficha.</small>`;
 G.forEach(([loc,t])=>{const ms=s.crew.filter(c=>c.loc===loc);h+=`<div class="org"><div class="orgh">${t}<i>${ms.length}</i></div><div class="orgm">${ms.length?ms.map(c=>`<div class="orgc" onclick="openSheet(()=>moveSheet('${c.id}'))">${face(c.face,30)}<span>${ROLES[c.role].e} ${esc(c.n.split(' ')[0])}<small>💪${mPow(c)} ❤️${Math.round(c.hp??100)}</small></span></div>`).join(''):'<small>ninguém</small>'}</div></div>`});
 const fr=s.crew.filter(c=>c.loc==='livre'&&c.role==='soldado');
 return h+`<div class="btns">${B(`🛡️ Soldados livres → escolta (${fr.length})`,'s.crew.filter(c=>c.loc==="livre"&&c.role==="soldado").forEach(c=>c.loc="escolta");save();render()',!fr.length,'alt')}${B('💤 Escolta → livres',"s.crew.filter(c=>c.loc==='escolta').forEach(c=>c.loc='livre');save();render()",!escolta().length,'alt')}</div></div>`}
function moveSheet(id){const c=memb(id);if(!c)return'';const locs=[['livre','💤 Livre'],...(c.role!=='aviao'?[['escolta','🛡️ Escolta'],...s.terr.map((g,i)=>g==='EU'?['T'+i,`🏴 Guarda ${PLACES[i].n}`]:null).filter(Boolean)]:[]),...s.bocas.map(x=>[x.id,`🏪 Boca ${PLACES[x.i].n}`])];
 return`<div class="sh-hero" style="--hc:#3b2f5a">${face(c.face,60)}<div><b>${esc(c.n)}</b><small>${ROLES[c.role].e} ${ROLES[c.role].n} · 💪 ${mPow(c)} · 🤝 ${Math.round(c.loy)}</small></div></div><div class="btns">${locs.map(([l,t])=>B(t,`moveTo('${id}','${l}');openSheet(()=>moveSheet('${id}'))`,c.loc===l,c.loc===l?'':'alt')).join('')}</div><div class="btns" style="margin-top:10px">${B('📋 Ficha completa',`openSheet(()=>memberSheet('${id}'))`,0,'alt')}</div>`}
function buyBiz(k,how){buyEmp(k,how)}

// ===== v13: lavagem nova, representantes, cadeia de comando =====
function doLavar(via,v){v=Math.floor(v);if(v<=0||v>s.cash)return;const fee=lavFee(via);if(via!=='doleiro'){if(v>lavLeft())return toast('Passou do limite das empresas');if(s.lavM!==s.month){s.lavM=s.month;s.lavQ=0}s.lavQ+=v}
 s.cash-=v;const got=Math.round(v*(1-fee));s.bk.conta+=got;s.lavT=(s.lavT||0)+got;s.heat=clamp(s.heat-Math.min(15,v/P(20000)));s.pol.inv=clamp(s.pol.inv-Math.min(10,v/P(50000)));
 if(typeof bkTx==='function')bkTx('in',`🧼 Lavagem${via==='doleiro'?' (doleiro)':''}`,got);
 if(via==='doleiro'&&Math.random()<.06){s.pol.inv=clamp(s.pol.inv+25);log('🚨 A Polícia Federal pegou o doleiro. Teu nome apareceu na lista.')}
 log(`🧼 Lavou ${fmt(v)} → ${fmt(got)} limpo na conta${via==='doleiro'?' (doleiro)':''}.`);toast(`🧼 +${fmt(got)} limpo`);save();render()}
const lavFee=via=>via==='doleiro'?(perk('dev')?.12:.25):(perk('contador')?.05:perk('admin')?.07:.1);
function lavSheet(via){const max=via==='doleiro'?Math.floor(s.cash):Math.min(Math.floor(s.cash),lavLeft()),fee=lavFee(via);
 let h=`<div class="sh-hero" style="--hc:#1f5a5a"><div style="font-size:40px">${via==='doleiro'?'💱':'🧼'}</div><div><b>${via==='doleiro'?'Doleiro':'Lavar pelas empresas'}</b><small>Taxa ${fee*100}% · dinheiro vivo ${fmt(s.cash)}${via==='doleiro'?' · 6% de risco da PF':` · sobra de limite ${fmt(lavLeft())}`}</small></div></div>`;
 if(max<100)return h+`<div class="empty">${via==='doleiro'?'Sem dinheiro vivo.':s.cash<100?'Sem dinheiro vivo pra lavar.':'As empresas já lavaram o limite desse mês. Abra/expanda empresas ou use o doleiro.'}</div>`;
 h+=`<div class="lavopts">${[.1,.25,.5,1].map(f=>{const v=Math.floor(max*f);return`<button class="lavb" onclick="doLavar('${via}',${v});openSheet(()=>lavSheet('${via}'))"><small>${f===1?'Máximo':Math.round(f*100)+'%'}</small><b>${fmt(v)}</b><i>→ ${fmt(Math.round(v*(1-fee)))} limpo</i></button>`}).join('')}</div>`;
 if(via!=='doleiro'){h+=`<h3 class="sh3">🏪 QUANTO CADA EMPRESA LAVA</h3>${(s.emp||[]).map(e=>A(`${EMPT[e.k].e} ${EMPT[e.k].n} · nv ${e.lvl}`,null,fmt(Math.round(empFat(e)*.5)))).join('')}${s.fronts?A(`🧽 Lava-jato ×${s.fronts}`,null,fmt(s.fronts*P(15000))):''}<small>Cada empresa lava até metade do que fatura por mês.</small>`}
 return h}
// ---------- representantes ----------
ROLES.repr={n:'Representante',e:'🎩',d:'responde pela boca no teu lugar'};
const reprOf=b=>bocaCrew(b).find(c=>c.role==='repr');
function chainFall(){const pool=s.crew.filter(c=>c.role==='repr').concat(s.crew.filter(c=>c.role==='gerente'));if(!pool.length)return false;
 const c=pool.sort((a,b)=>b.skill-a.skill)[0];s.crew=s.crew.filter(x=>x!==c);(s.presos=s.presos||[]).push({n:c.n,face:c.face,until:s.month+ri(12,36),loy:c.loy});s.pol.inv=55;
 const holds=Math.random()<.35+c.loy/120+(perk('advogado')?.25:0);feed(`🚔 Operação prende ${c.n.split(' ')[0]} em ${pl().n}.`);
 showEvent({title:`🚔 Operação pegou ${c.n}`,face:c.face,text:`A Polícia Civil chegou no teu nome, mas quem rodou foi teu ${ROLES[c.role].n.toLowerCase()}. ${holds?'Ele segurou a bronca e não te entregou.':'⚠️ Na delegacia, ele ficou balançado...'}`,choices:[
  {t:`⚖️ Bancar advogado pra ele (${fmt(P(20000))})`,disabled:avail()<P(20000),fn:()=>{payAny(P(20000));log(`⚖️ Bancou o advogado de ${c.n}. Ele não abre a boca.`);gainRep(3)}},
  {t:'🤐 Deixar ele se virar',fn:()=>{if(!holds){s.pol.inv=clamp(s.pol.inv+30);log(`🐀 ${c.n} abriu o bico pra diminuir a pena dele.`)}else log(`🤐 ${c.n} tá preso e não te entregou.`)}}]});
 return true}
function monthlyPresos(){s.presos=(s.presos||[]).filter(p=>{if(p.until>s.month)return true;log(`🚪 ${p.n} saiu da cadeia.`);if(p.loy>=50&&s.crew.length<crewMax()){s.crew.push({id:'m'+s.uid++,n:p.n,face:p.face,role:'soldado',loc:'livre',loy:p.loy+10,skill:3,m:0,w:0,v:0,kits:0,hp:100,kills:0,fights:0});log(`🤝 ${p.n} voltou pra equipe, mais fiel ainda.`)}return false})}

// ===== v13: personagens novos (mais detalhe e carisma) =====
const IRIS=dados_arte.IRIS;
// ---------- ícones das armas ----------
const WM='#c9ced6',WD='#7d8592',WW='#8a5a2b',WB='#2b2f36';
const WSVG={
 0:`<path d="M20,10 h18 a6,6 0 0 1 6,6 v4 a6,6 0 0 1 -6,6 h-18 a4,4 0 0 1 -4,-4 v-8 a4,4 0 0 1 4,-4z" fill="#e0b48a"/><path d="M24,10 v16 M30,10 v16 M36,10 v16" stroke="#a57650" stroke-width="1.2"/>`,
 1:`<rect x="14" y="11" width="36" height="12" rx="5" fill="${WM}"/>${[0,1,2,3].map(i=>`<circle cx="${20+i*8}" cy="17" r="3" fill="${WB}"/>`).join('')}<path d="M18,23 Q32,30 46,23" stroke="${WD}" stroke-width="3" fill="none"/>`,
 2:`<path d="M6,17 L40,13 L44,17 L40,20 Z" fill="${WM}"/><path d="M8,16.5 L40,14" stroke="#fff" stroke-width=".8" opacity=".6"/><rect x="43" y="14" width="4" height="8" rx="1" fill="${WD}"/><rect x="46" y="15" width="14" height="6" rx="2.5" fill="${WB}"/>`,
 3:`<path d="M2,18 Q20,8 44,13 L44,21 Q22,23 2,18Z" fill="${WM}"/><rect x="43" y="13" width="4" height="9" rx="1" fill="${WD}"/><rect x="46" y="14.5" width="15" height="6" rx="2.5" fill="${WW}"/>`,
 4:`<rect x="4" y="11" width="26" height="4" rx="1" fill="${WM}"/><rect x="28" y="9" width="12" height="9" rx="3" fill="${WD}"/><path d="M38,10 h8 l2,5 h-10z" fill="${WM}"/><path d="M40,17 L47,17 L52,28 L44,29 Z" fill="${WW}"/><path d="M36,18 q2,5 6,4" stroke="${WD}" stroke-width="1.5" fill="none"/>`,
 5:`<rect x="8" y="9" width="40" height="7" rx="1.5" fill="${WB}"/><path d="M10,12 h36" stroke="#555" stroke-width=".8"/><path d="M32,16 L46,16 L49,30 L39,30 Z" fill="#23262c"/><path d="M30,16 q1,6 7,5" stroke="${WB}" stroke-width="1.5" fill="none"/>`,
 6:`<rect x="6" y="9" width="44" height="8" rx="1.5" fill="${WD}"/><path d="M8,12 h40" stroke="#aaa" stroke-width=".8"/><path d="M33,17 L48,17 L51,31 L40,31 Z" fill="${WB}"/><path d="M31,17 q1,6 7,5" stroke="${WB}" stroke-width="1.5" fill="none"/>`,
 7:`<rect x="1" y="11" width="40" height="3.5" rx="1" fill="${WD}"/><rect x="6" y="15" width="18" height="3.5" rx="1.5" fill="${WW}"/><rect x="38" y="10" width="10" height="8" rx="1.5" fill="${WB}"/><path d="M46,11 L62,16 L62,23 L46,18 Z" fill="${WW}"/><path d="M42,18 L46,18 L45,23 L41,23Z" fill="${WB}"/>`,
 8:`<rect x="6" y="11" width="12" height="3" fill="${WD}"/><rect x="16" y="9" width="28" height="8" rx="1.5" fill="${WB}"/><path d="M28,17 L33,17 L31,30 L26,30 Z" fill="#23262c"/><path d="M38,17 L43,17 L45,25 L40,25 Z" fill="${WB}"/><path d="M44,11 L58,11 L58,15 L44,15" stroke="${WD}" stroke-width="2" fill="none"/>`,
 9:`<rect x="1" y="12" width="16" height="2.5" fill="${WD}"/><rect x="15" y="9" width="28" height="7" rx="1" fill="${WB}"/><path d="M24,6 h12 v3 h-12z" fill="${WB}"/><path d="M28,16 L33,16 L34,28 L29,28 Z" fill="#23262c"/><path d="M37,16 L42,16 L44,24 L39,24 Z" fill="${WB}"/><path d="M43,10 L60,10 L62,19 L56,19 L52,15 L43,15Z" fill="${WB}"/>`,
 10:`<rect x="0" y="12" width="20" height="2.5" fill="${WD}"/><rect x="16" y="9" width="28" height="7" rx="1" fill="#3b3f2c"/><path d="M27,16 L33,16 L35,29 L29,29 Z" fill="#23262c"/><path d="M38,16 L43,16 L45,24 L40,24 Z" fill="${WB}"/><path d="M43,10 L62,11 L63,20 L55,20 L50,15 L43,15Z" fill="${WW}"/>`,
 11:`<path d="M4,15 Q30,10 56,13 Q62,15 56,19 Q30,22 4,17Z" fill="#c8945a"/><rect x="2" y="14" width="10" height="4" rx="2" fill="#7a4e24"/><path d="M14,15.5 Q34,13 54,15" stroke="#fff" stroke-width=".8" opacity=".35"/>`,
 12:`<rect x="12" y="10" width="32" height="6" rx="1.5" fill="${WM}"/><path d="M14,12.5 h28" stroke="#fff" stroke-width=".6" opacity=".5"/><path d="M31,16 L43,16 L45,28 L37,28 Z" fill="${WB}"/><path d="M29,16 q1,5 6,4" stroke="${WB}" stroke-width="1.4" fill="none"/>`,
 13:`<rect x="0" y="11" width="32" height="4.5" rx="1" fill="${WM}"/><rect x="0" y="15" width="22" height="2" fill="${WD}"/><rect x="30" y="9" width="12" height="9.5" rx="3" fill="${WD}"/><path d="M40,10 h8 l2,5 h-10z" fill="${WM}"/><path d="M42,17 L49,17 L54,29 L46,30 Z" fill="#3a2a1e"/>`,
 14:`<rect x="10" y="10" width="22" height="3" fill="${WD}"/><rect x="10" y="13" width="22" height="3" fill="${WM}"/><rect x="30" y="9.5" width="8" height="8" rx="1.5" fill="${WB}"/><path d="M36,10 L54,15 L50,25 L36,18 Z" fill="${WW}"/>`,
 15:`<rect x="10" y="9" width="34" height="7" rx="1.5" fill="${WB}"/><path d="M33,16 L46,16 L48,26 L37,26 Z" fill="#23262c"/><rect x="38" y="26" width="9" height="8" rx="1" fill="#23262c"/><path d="M31,16 q1,5 6,4" stroke="${WB}" stroke-width="1.4" fill="none"/><path d="M12,8 l3,-2" stroke="#ff4d5e" stroke-width="1.5"/>`,
 16:`<rect x="8" y="12" width="10" height="3" fill="${WD}"/><rect x="16" y="8" width="26" height="10" rx="1.5" fill="${WB}"/><path d="M31,18 L38,18 L38,32 L31,32 Z" fill="#23262c"/><path d="M20,18 L25,18 L23,24 L19,24 Z" fill="${WB}"/><path d="M42,11 L52,11" stroke="${WD}" stroke-width="2"/>`,
 17:`<rect x="0" y="11.5" width="18" height="2.5" fill="${WD}"/><rect x="14" y="9" width="12" height="6" rx="1" fill="${WW}"/><rect x="24" y="8.5" width="20" height="7" rx="1" fill="${WB}"/><path d="M30,15.5 Q30,25 25,31 L30,32 Q36,25 35,15.5Z" fill="#30333a"/><path d="M39,15.5 L44,15.5 L46,23 L41,23 Z" fill="${WW}"/><path d="M44,10 L62,13 L62,20 L50,19 L44,15Z" fill="${WW}"/>`,
 18:`<rect x="0" y="12" width="30" height="2.5" fill="${WD}"/><rect x="-1" y="11" width="4" height="4.5" fill="${WB}"/><rect x="26" y="9" width="22" height="7" rx="1" fill="#2f3226"/><rect x="28" y="4" width="16" height="4" rx="2" fill="${WB}"/><circle cx="29" cy="6" r="2.2" fill="#4da3ff" opacity=".7"/><path d="M33,16 L38,16 L38,26 L33,26 Z" fill="#23262c"/><path d="M41,16 L46,16 L48,24 L43,24 Z" fill="${WB}"/><path d="M48,10 L63,11 L63,19 L54,19 L48,15Z" fill="#2f3226"/><path d="M12,14.5 L8,24 M12,14.5 L16,24" stroke="${WB}" stroke-width="1.3"/>`};

// ===== v13: MAPA NOVO =====
let mLayer='fac',mSel=null,mV={x:0,y:-10,w:300,h:390},_mp={},_md=null,_cells=null;
const coastX=y=>256-(y+40)*.075;
function clipPoly(P,a,b,c){const out=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],dp=a*p[0]+b*p[1]-c,dq=a*q[0]+b*q[1]-c;if(dp<=0)out.push(p);if(dp*dq<0){const t=dp/(dp-dq);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])}}return out}
function cells(){if(_cells)return _cells;const B=[[-30,-40],[340,-40],[340,430],[-30,430]];
 _cells=PLACES.map((A,i)=>{let P=B.slice();PLACES.forEach((Q,j)=>{if(i===j)return;const a=Q.x-A.x,b=Q.y-A.y,c=(Q.x*Q.x+Q.y*Q.y-A.x*A.x-A.y*A.y)/2;P=clipPoly(P,a,b,c)});
  P=clipPoly(P,1,.075,253);
  P=clipPoly(P,-1,0,0-(-12));P=clipPoly(P,1,0,300);P=clipPoly(P,0,-1,25);P=clipPoly(P,0,1,400);
  const d=Math.min(70,Math.max(...P.map(p=>Math.hypot(p[0]-A.x,p[1]-A.y))));P=P.map(p=>{const dx=p[0]-A.x,dy=p[1]-A.y,L=Math.hypot(dx,dy);return L>d?[A.x+dx/L*d,A.y+dy/L*d]:p});return P});return _cells}
const LAYERS=dados_cidade.LAYERS;
function cellCol(i){const g=s.terr[i];
 if(mLayer==='fac')return g?gCol(g):'#3a3f4c';
 if(mLayer==='perigo'){const v=effDg(i)/5;return`hsl(${120-v*120},65%,${30+v*10}%)`}
 if(mLayer==='pol'){const v=effPol(i)/5;return`hsl(220,${30+v*55}%,${22+v*28}%)`}
 if(mLayer==='preco'){const v=Math.max(0,Math.min(1,(PLACES[i].pm-.75)/.65));return`hsl(${45+v*90},60%,${22+v*25}%)`}
 if(mLayer==='eu'){const mine=g==='EU'||(s.member&&g===s.member)||bocaAt(i)||HOUSES[s.house].at===i||(s.fm||[]).some(m=>m.i===i&&!m.done)||s.missions.some(m=>m.i===i);return mine?'#ffc93c':'#2a2e38'}}
function pinsOf(i){const p=[];if(HOUSES[s.house].at===i)p.push('🏠');if(bocaAt(i))p.push(bocaAt(i).raidAt===s.month+1?'🚨':'🏪');if(warAt(i))p.push('⚔️');if(opAt(i))p.push('🚔');if(s.missions.some(m=>m.i===i)||(s.fm||[]).some(m=>m.i===i&&!m.done))p.push('🎯');if(s.orders.some(o=>o.i===i))p.push('📦');if((s.threats||[]).some(t=>{const b=s.bocas.find(x=>x.id===t.bid);return b&&b.i===i}))p.push('⚠️');return p}
function mapPanel(){const i=mSel??s.place,Pl=PLACES[i],g=s.terr[i],here=i===s.place,pins=pinsOf(i),bo=bocaAt(i),fm=(s.fm||[]).filter(m=>m.i===i&&!m.done),ms=s.missions.filter(m=>m.i===i);
 const bar=(l,v,c)=>`<div class="mbar"><span>${l}</span><i><b style="width:${v*20}%;background:${c}"></b></i><em>${v}/5</em></div>`;
 return`<div class="mpanel"><div class="mph">${g&&g!=='EU'?face(bossFaceG(g),46):`<div class="mpi">${g==='EU'?'👑':'🏘️'}</div>`}<div class="nb"><b>${here?'📍 ':''}${Pl.n}${Pl.party?' 🎉':''}</b><small>${gangTag(g)}${g&&g!=='EU'&&GANGS[g]?` · ${GANGS[g].boss}`:''}${!here?` · ${Math.round(tripD(i)/10)} km`:''}</small></div>${pins.length?`<div class="mpins">${pins.join('')}</div>`:''}</div>
 ${bar('⚠️ Perigo',effDg(i),'#ff6b6b')}${bar('👮 Polícia',effPol(i),'#4da3ff')}<div class="mbar"><span>💲 Preço</span><i><b style="width:${Math.min(100,(Pl.pm-.6)/.8*100)}%;background:#3ddc84"></b></i><em>${Pl.pm>=1.15?'alto':Pl.pm>=.95?'médio':'baixo'}</em></div>
 ${g&&g!=='EU'&&g!==s.member&&!s.deadG[g]?`<div class="mbar"><span>💂 Tropa</span><i><b style="width:${gar(i)}%;background:#ffc93c"></b></i><em>${gar(i)}%</em></div>`:''}
 <div class="mtags">${bo?`<span onclick="openSheet(()=>bocaSheet('${bo.id}'))">🏪 tua boca</span>`:''}${fm.map(m=>`<span>🏴 ${FMIS[m.k].t}</span>`).join('')}${ms.map(m=>`<span>🎯 ${MISSIONS[m.k].t}</span>`).join('')}${warAt(i)?'<span>⚔️ em guerra</span>':''}${opAt(i)?'<span>🚔 operação</span>':''}</div>
 <div class="btns">${tripBtns(i)}</div><div class="btns">${B('📋 Ver tudo do bairro',`openSheet(()=>bairroSheet(${i}))`,0,'alt')}${here?'':B('📍 Voltar pra mim','mSel=null;mapCenter(s.place);mapRefresh()',0,'alt')}</div></div>`}
function mapRefresh(){const el=$('#mapsvg');if(el){const d=document.createElement('div');d.innerHTML=minimap();el.replaceWith(d.firstElementChild);bindMap()}const p=$('#mpanel');if(p)p.innerHTML=mapPanel()}
function setVB(){const el=$('#mapsvg');if(el)el.setAttribute('viewBox',`${mV.x} ${mV.y} ${mV.w} ${mV.h}`)}
function clampV(){mV.x=Math.max(-40,Math.min(320-mV.w,mV.x));mV.y=Math.max(-40,Math.min(420-mV.h,mV.y))}
function openBairro(i){mSel=i;if(tab!=='mapa'){tab='mapa';render()}mapCenter(i);mapRefresh()}
function tabMapa(){const C=s.city;
 let h=`<div class="card mapcard"><div class="mlayers">${Object.keys(LAYERS).map(k=>`<button class="${mLayer===k?'on':''}" onclick="mLayer='${k}';mapRefresh();document.querySelectorAll('.mlayers button').forEach(b=>b.classList.toggle('on',b.textContent==='${LAYERS[k].n}'))">${LAYERS[k].n}</button>`).join('')}</div>
 <div class="mapwrap2">${minimap()}<div class="mapctl2"><button onclick="mapZoom(.75)">＋</button><button onclick="mapZoom(1.33)">－</button><button onclick="mapCenter(s.place)">📍</button><button onclick="mapReset()">⟲</button></div></div>
 <small class="mhint">Arrasta pra mover · pinça ou ＋/－ pra zoom · toca num bairro</small><div id="mpanel">${mapPanel()}</div></div>`;
 h+=`<div class="card"><h3>🔥 O QUE TÁ ROLANDO</h3>`;if(!C.wars.length&&!C.ops.length&&!C.fx.length)h+='<small>Cidade tranquila... por enquanto.</small>';
 C.wars.forEach(w=>h+=A(`⚔️ Guerra em ${PLACES[w.i].n}`,`${GANGS[w.a].n} x ${gName(w.b)} · até ${MESES[w.until%12]}`,B('Ver',`openBairro(${w.i});scrollTo(0,0)`,0,'alt')));
 C.ops.forEach(o=>h+=A(`🚔 Operação em ${PLACES[o.i].n}`,`polícia +2, preço +35% · até ${MESES[o.until%12]}`,B('Ver',`openBairro(${o.i});scrollTo(0,0)`,0,'alt')));
 C.fx.forEach(f=>h+=A(`📻 ${f.txt[0].toUpperCase()+f.txt.slice(1)}`,`até ${MESES[f.until%12]}`));
 h+=`</div><div class="card"><h3>🏘️ BAIRROS POR DISTÂNCIA</h3>${PLACES.map((Pl,i)=>[i,i===s.place?0:tripD(i)]).sort((a,b)=>a[1]-b[1]).map(([i,d])=>`<div class="brow" onclick="openBairro(${i});scrollTo(0,0)"><span class="gdot" style="background:${gCol(s.terr[i])}"></span><div class="nb"><b>${i===s.place?'📍 ':''}${PLACES[i].n}</b><small>${gangTag(s.terr[i])} · ⚠️${effDg(i)} 👮${effPol(i)} ${pinsOf(i).join('')}</small></div><small>${i===s.place?'aqui':Math.round(d/10)+' km'}</small></div>`).join('')}</div>`;
 return h}

// ===== v13: BANCO NOVO =====
const CXP=[['🛟','Reserva de emergência',P0=>P0(20000)],['🚗','Carro novo',P0=>P0(120000)],['🏠','Casa própria',P0=>P0(500000)],['⚖️','Fundo do advogado',P0=>P0(50000)],['✈️','Viagem',P0=>P0(15000)],['👶','Futuro da família',P0=>P0(100000)]];
function bkInit(){const bk=s.bk;bk.cx=bk.cx||[];bk.tx=bk.tx||[];bk.h=bk.h||[];if(bk.poup>0){bk.cx.push({id:'x'+s.uid++,e:'🐷',n:'Poupança antiga',v:bk.poup,meta:0});bk.poup=0}if(bk.cdb>0){bk.cx.push({id:'x'+s.uid++,e:'📈',n:'CDB antigo',v:bk.cdb,meta:0});bk.cdb=0}return bk}
const cxTot=()=>(s.bk.cx||[]).reduce((a,c)=>a+c.v,0);
function bkTx(k,t,v){if(!v)return;const bk=bkInit();bk.tx.unshift({m:s.month,k,t,v:Math.round(Math.abs(v))});if(bk.tx.length>60)bk.tx.length=60}
function deposit(){if(s.cash<1)return;qtyModal('🏦 Depositar na conta',Math.floor(s.cash),0,v=>{s.cash-=v;s.bk.conta+=v;s.bk.dep+=v;bkTx('in','💵 Depósito em dinheiro',v);log(`🏦 Depositou ${fmt(v)}.`);save();render()},'Depositar')}
function withdraw(){if(s.bk.blocked>=s.month)return toast('Conta bloqueada pela Justiça');qtyModal('🏦 Sacar da conta',Math.floor(Math.max(0,s.bk.conta)),0,v=>{s.bk.conta-=v;s.cash+=v;bkTx('out','🏧 Saque',v);log(`🏦 Sacou ${fmt(v)}.`);save();render()},'Sacar')}
function newCx(k){bkInit();const p=CXP[k];s.bk.cx.push({id:'x'+s.uid++,e:p[0],n:p[1],v:0,meta:p[2](P)});log(`${p[0]} Criou a caixinha "${p[1]}".`);save();render()}
function cxIn(id){const c=s.bk.cx.find(x=>x.id===id);if(!c)return;qtyModal(`${c.e} Guardar em "${c.n}"`,Math.floor(Math.max(0,s.bk.conta)),0,v=>{s.bk.conta-=v;c.v+=v;bkTx('out',`${c.e} Caixinha ${c.n}`,v);if(c.meta&&c.v>=c.meta&&!c.ok){c.ok=1;showEvent({title:'🎉 Meta batida!',text:`A caixinha <b>${c.n}</b> chegou em ${fmt(c.v)}.`,choices:[{t:'🥳 Boa!'}]});s.happy=clamp(s.happy+8)}save();render()},'Guardar')}
function cxOut(id){const c=s.bk.cx.find(x=>x.id===id);if(!c||!c.v)return;qtyModal(`${c.e} Resgatar de "${c.n}"`,Math.floor(c.v),0,v=>{c.v-=v;s.bk.conta+=v;bkTx('in',`${c.e} Resgate ${c.n}`,v);save();render()},'Resgatar')}
function cxDel(id){const c=s.bk.cx.find(x=>x.id===id);if(!c)return;s.bk.conta+=c.v;s.bk.cx=s.bk.cx.filter(x=>x!==c);save();render()}
const cardLim=()=>s.bk.sujo?0:Math.round((P(1500)+renda()*1.5)*s.bk.score/700/100)*100;
function toggleCard(){const bk=bkInit();if(!bk.card&&cardLim()<P(500))return toast('Score ou renda baixos pro cartão');bk.card=!bk.card;log(bk.card?'💳 Ativou o cartão: as contas do mês vão no crédito com cashback.':'💳 Cancelou o cartão.');save();render()}
function loanConsig(){if(!s.job)return toast('Precisa de carteira assinada');const lim=Math.min(P(80000),jobNet()*20);qtyModal(`💼 Consignado (limite ${fmt(lim)})`,lim,0,v=>{const r=Math.max(.012,rateFor('p')*.45);showEvent({title:'💼 Consignado',text:`Desconta direto do salário. Taxa ${pct(r)}/mês.`,choices:[...[12,24,48].map(n=>({t:`${n}x de ${fmt(parcela(v,r,n))}`,fn:()=>{s.bk.conta+=v;addLoan('p','Consignado',parcela(v,r,n),n);bkTx('in','💼 Consignado',v)}})),{t:'Cancelar'}]})},'Simular')}
function loanEmp(){const L=(s.emp||[]).reduce((a,e)=>a+Math.max(0,e.last?e.last.luc:0),0);if(L<P(2000))return toast('Tuas empresas precisam dar lucro primeiro');const v=L*4,r=.022;showEvent({title:'🏪 Antecipar lucro das empresas',text:`O banco adianta ${fmt(v)} (4 meses de lucro) e cobra em 8x de ${fmt(parcela(v,r,8))}.`,choices:[{t:'✅ Antecipar',fn:()=>{s.bk.conta+=v;addLoan('p','Antecipação PJ',parcela(v,r,8),8);bkTx('in','🏪 Antecipação PJ',v)}},{t:'Cancelar'}]})}
function monthlyBank(){const bk=bkInit();let yc=0;
 if(bk.conta>0){yc=Math.round(bk.conta*.008);bk.conta+=yc;bkTx('in','💹 Rendimento da conta (100% CDI)',yc)}
 let ycx=0;bk.cx.forEach(c=>{const y=Math.round(c.v*.0105);c.v+=y;ycx+=y});if(ycx)bkTx('in','🐷 Rendimento das caixinhas',ycx);
 if(bk.card){const LC=livingCost().total,cb=Math.round(LC*.015);if(bk.conta>=LC*.5){bk.conta+=cb;bk.cbT=(bk.cbT||0)+cb;bk.score=Math.min(1000,bk.score+4);bkTx('in','💳 Cashback do cartão',cb)}else{const j=Math.round(LC*.12);bk.conta-=j;bk.score=Math.max(0,bk.score-25);bkTx('out','💳 Juros do rotativo',j);log('💳 A fatura atrasou: juros do rotativo e score caiu.')}}
 if(s.job)bkTx('in',`💼 Salário (${jobName()})`,jobNet());
 if(s.empLast)bkTx(s.empLast>=0?'in':'out','🏪 Lucro das empresas',s.empLast);
 const lp=bk.loans.reduce((a,l)=>a+l.parc,0);if(lp)bkTx('out','📄 Parcelas de empréstimo',lp);
 bk.h.push({m:s.month,v:Math.round(bk.conta+cxTot()+(typeof ivTot==='function'?ivTot():0))});if(bk.h.length>24)bk.h.shift();bk.yLast=yc+ycx}
function bkTip(){const bk=s.bk,LC=livingCost().total;
 if(bk.conta<0)return'Tua conta tá no vermelho: cheque especial cobra 8% ao mês. Deposita logo.';
 if(s.cash>P(50000)&&!(s.emp||[]).length)return`Tu tem ${fmt(s.cash)} parado no bolso. Abre uma empresa (Investir) pra poder lavar e deixar rendendo.`;
 if(s.cash>P(50000))return`Tem ${fmt(s.cash)} vivo no bolso. Lava e põe numa caixinha: rende 1,05% ao mês.`;
 if(!bk.cx.length)return'Cria uma caixinha de reserva de emergência. Guarda uns 6 meses de custo de vida ('+fmt(LC*6)+').';
 if(!bk.card&&cardLim()>=P(500))return'Ativa o cartão: as contas vão no crédito, tu ganha 1,5% de cashback e o score sobe todo mês.';
 if(bk.score<500)return'Score baixo: paga as parcelas em dia, usa o cartão e mantém a conta positiva pra subir.';
 return'Tá tudo em ordem. Dinheiro na conta já rende 0,8% ao mês sozinho.'}
function tabBanco(){const bk=bkInit(),sc=bk.score,scCol=sc>=700?'#3ddc84':sc>=500?'#ffc93c':'#ff4d5e',LC=livingCost(),allowed=P(5000)+jobNet()*1.5+(s.fronts||0)*P(15000)+(typeof bizLuc==='function'?bizLuc()*2:0);
 const inM=bk.tx.filter(t=>t.m===s.month&&t.k==='in').reduce((a,t)=>a+t.v,0),outM=bk.tx.filter(t=>t.m===s.month&&t.k==='out').reduce((a,t)=>a+t.v,0),tot=bk.conta+cxTot();
 let h=`<div class="bkcard"><div class="bkc-top"><b>🏦 BANCO DA QUEBRADA</b><small>${bk.sujo?'🚫 Serasa':'conta digital'}</small></div><small>Saldo em conta</small><div class="bkc-val" style="color:${bk.conta<0?'#ff8a8a':'#fff'}">${fmt(bk.conta)}</div><small>💹 rendendo 0,8% ao mês · ${bk.yLast?`rendeu ${fmt(bk.yLast)} no último mês`:'rende todo mês automático'}</small>
 <div class="bkacts">${[['💵','Depositar','deposit()',s.cash<1],['🏧','Sacar','withdraw()',bk.conta<1||bk.blocked>=s.month],['🐷','Caixinhas',"document.getElementById('bkcx').scrollIntoView({behavior:'smooth'})",0],['💳','Cartão',"document.getElementById('bkcard').scrollIntoView({behavior:'smooth'})",0],['💸','Crédito',"document.getElementById('bkcred').scrollIntoView({behavior:'smooth'})",0]].map(([e,t,f,d])=>`<button ${d?'disabled':''} onclick="${f}"><span>${e}</span>${t}</button>`).join('')}</div></div>`;
 h+=`<div class="card bktip"><b>👔 Gerente:</b> ${bkTip()}</div>`;
 const H=bk.h.slice(-12),mx=Math.max(1,...H.map(x=>Math.abs(x.v)));
 h+=`<div class="card"><h3>📊 MEU DINHEIRO NO BANCO · ${fmt(tot+(typeof ivTot==='function'?ivTot():0))}</h3><div class="kpi"><div>⬇️ Entrou no mês<b style="color:var(--gr)">${fmt(inM)}</b></div><div>⬆️ Saiu no mês<b style="color:var(--rd)">${fmt(outM)}</b></div><div>🐷 Caixinhas<b>${fmt(cxTot())}</b></div></div>${H.length>1?`<div class="hbars">${H.map(x=>`<i style="height:${Math.max(3,Math.abs(x.v)/mx*100)}%;background:${x.v>=0?'linear-gradient(#4da3ff,#3ddc84)':'var(--rd)'}" title="${fmt(x.v)}"></i>`).join('')}</div><small>Saldo total (conta + caixinhas + investimentos) nos últimos ${H.length} meses.</small>`:'<small>O gráfico aparece depois de alguns meses.</small>'}</div>`;
 h+=`<div class="card" id="bkcx"><h3>🐷 CAIXINHAS · 1,05% AO MÊS</h3><small>Separa o dinheiro por objetivo. Rende sozinho e tu vê o quanto falta pra meta.</small>`;
 bk.cx.forEach(c=>{const pc=c.meta?Math.min(100,c.v/c.meta*100):0;h+=`<div class="cxc"><div class="top2"><b>${c.e} ${c.n}</b><b>${fmt(c.v)}</b></div>${c.meta?`<div class="prog"><i style="width:${pc}%"></i></div><small>${Math.round(pc)}% da meta de ${fmt(c.meta)}${c.v<c.meta?` · faltam ${fmt(c.meta-c.v)}`:' · ✅ batida!'}</small>`:''}<div class="row" style="margin-top:6px">${B('➕ Guardar',`cxIn('${c.id}')`,bk.conta<1,'alt')}${B('➖ Resgatar',`cxOut('${c.id}')`,!c.v,'alt')}${B('🗑️',`cxDel('${c.id}')`,0,'alt')}</div></div>`});
 h+=`<small style="display:block;margin:8px 0 4px">Nova caixinha:</small><div class="chips">${CXP.map((p,k)=>`<button class="chipb" onclick="newCx(${k})">${p[0]} ${p[1]}</button>`).join('')}</div></div>`;
 h+=`<div class="card" id="bkcard"><h3>💳 CARTÃO DE CRÉDITO</h3><div class="ccard ${bk.card?'on':''}"><b>QUEBRADA BLACK</b><small>${esc(s.name)} ${esc(s.sn)}</small><span>Limite ${fmt(cardLim())}</span></div><small>Com o cartão ativo, o custo de vida (${fmt(LC.total)}/mês) vai pro crédito: tu ganha <b>1,5% de cashback</b> e o score sobe todo mês. Se a conta não cobrir, cai no rotativo (12% de juros). ${bk.cbT?`Cashback acumulado: ${fmt(bk.cbT)}.`:''}</small><div style="margin-top:8px">${B(bk.card?'❌ Desativar cartão':'✅ Ativar cartão','toggleCard()',!bk.card&&cardLim()<P(500))}</div></div>`;
 const tips=[[bk.loans.every(l=>!l.atr),'Parcelas em dia'],[bk.conta>=0,'Conta positiva'],[!!bk.card,'Cartão ativo e pago'],[!!s.job||(s.emp||[]).length>0,'Renda comprovada'],[!bk.sujo,'Nome limpo']];
 h+=`<div class="card" id="bkcred"><h3>📈 SCORE · ${sc}</h3><div class="gauge2"><div style="width:${sc/10}%;background:${scCol}"></div></div><div class="sctips">${tips.map(([ok,t])=>`<span class="${ok?'ok':''}">${ok?'✅':'⬜'} ${t}</span>`).join('')}</div>
 <h3 class="sh3">💸 CRÉDITO</h3>${A('💳 Empréstimo pessoal',`limite ${fmt(limPessoal())} · ${pct(rateFor('p'))}/mês`,B('Simular','loanPessoal()',limPessoal()<500))}${A('💼 Consignado',s.job?`até ${fmt(Math.min(P(80000),jobNet()*20))} · taxa ~${pct(Math.max(.012,rateFor('p')*.45))}/mês (menor)`:'🔒 precisa de carteira assinada',B('Simular','loanConsig()',!s.job))}${A('🏪 Antecipar lucro das empresas','4 meses de lucro na hora, paga em 8x',B('Ver','loanEmp()',!(s.emp||[]).length,'alt'))}
 ${bk.loans.map(l=>A(`📄 ${l.n}`,`${l.rest}x de ${fmt(l.parc)}${l.atr?` · ⚠️ ${l.atr} atraso(s)`:''}`,B(`Quitar ${fmt(l.parc*l.rest*.85)}`,`quitar(${l.id})`,bk.conta<l.parc*l.rest*.85,'alt'))).join('')}</div>`;
 h+=`<div class="card"><h3>🏛️ COAF · DEPÓSITO EM DINHEIRO</h3><div class="prog ${bk.dep>allowed?'bad':''}"><i style="width:${Math.min(100,bk.dep/Math.max(1,allowed)*100)}%"></i></div><small>Depositado em dinheiro vivo esse mês: ${fmt(bk.dep)} de ${fmt(allowed)} sem levantar suspeita. Passou disso, o COAF pode bater. Dinheiro <b>lavado</b> não conta aqui.</small></div>`;
 h+=`<div class="card"><h3>🧾 EXTRATO</h3>${bk.tx.length?bk.tx.slice(0,15).map(t=>`<div class="txr"><span>${t.t}<small>${MESES[t.m%12]}</small></span><b style="color:${t.k==='in'?'var(--gr)':'var(--rd)'}">${t.k==='in'?'+':'−'}${fmt(t.v)}</b></div>`).join(''):'<small>Sem movimentação ainda.</small>'}</div>`;
 h+=`<div class="card"><h3>💸 CUSTO DE VIDA · ${fmt(LC.total)}/MÊS</h3>${A('🍚 Comida',null,fmt(LC.food))}${A(car()?'⛽ Combustível':'🚌 Transporte',null,fmt(LC.trans))}${A('💡 Contas',null,fmt(LC.bills))}${LC.rent?A('🔑 Aluguel',null,fmt(LC.rent)):''}${LC.school?A('🎒 Escola',null,fmt(LC.school)):''}</div>`;
 h+=`<div class="card"><h3>💀 AGIOTA</h3>${npcCard('barbosa')}</div>`;
 return h}

// ===== v13: menos cursos, mais claros =====
['cozinha','ingles','tattoo','confeit','eletpred'].forEach(k=>delete LIVRES[k]);['porto','mecat'].forEach(k=>delete TECS[k]);['ped','cont','edf'].forEach(k=>delete FACS[k]);
const REQ={cozinha:[()=>true,''],tattoo:[()=>true,''],confeit:[()=>true,''],eletpred:[()=>s.edu.tec.eletro,'técnico em eletrotécnica'],mecat:[()=>s.edu.tec.eletro,'técnico em eletrotécnica'],portuario:[()=>s.edu.tec.logistica,'técnico em logística'],professor:[()=>Object.keys(s.edu.fac).length>0,'qualquer faculdade'],contador:[()=>s.edu.fac.adm,'Administração'],personal:[()=>s.edu.medio,'ensino médio']};
for(const k in REQ)if(CAREERS[k]){CAREERS[k].req=REQ[k][0];CAREERS[k].why=REQ[k][1];if(!REQ[k][1])delete CAREERS[k].req}

// ===== v13: evolução, retrospectiva, diário novo =====
function monthIncome(){return Math.round((s.bocas||[]).reduce((a,b)=>a+Math.max(0,(b.last&&b.last.profit)||0),0)+(s.empLast||0)+(s.job?jobNet():0)+((s.fab&&s.fab.last)?s.fab.last.rev-s.fab.last.cost-s.fab.last.fix:0))}
function snapshot(){s.snap=s.snap||[];const t=(s.terr||[]).filter(x=>x==='EU'||(s.member&&x===s.member)).length;s.snap.push({m:s.month,a:s.age,n:Math.round(netWorth()),r:Math.round(s.rep),i:monthIncome(),h:Math.round(s.heat),b:s.bocas.length,c:s.crew.length,t,ar:s.arrests,k:s.kills||0,bl:typeof blindPct==='function'?blindPct():0});if(s.snap.length>720)s.snap.shift();
 if(s.month%12===0&&s.snap.length>=12&&!s.prison&&!s._py)yearReview(true)}
function yearStats(y){const S=(s.snap||[]).filter(x=>Math.floor((x.m-1)/12)===y);if(!S.length)return null;const a=S[0],b=S[S.length-1],best=S.reduce((m,x)=>x.i>m.i?x:m,S[0]);return{y:2026+y,a,b,best,inc:Math.round(S.reduce((t,x)=>t+x.i,0)),ar:b.ar-(a.ar||0),k:b.k-(a.k||0)}}
function yearReview(popup){const y=Math.floor((s.month-1)/12),Y=yearStats(y);if(!Y)return'';const d=(x,z)=>z>x?`<b class="up">▲ ${fmt0(z-x)}</b>`:z<x?`<b class="dn">▼ ${fmt0(x-z)}</b>`:'<b>＝</b>',fmt0=v=>typeof v==='number'&&Math.abs(v)>=1000?fmt(v):v;
 const rows=[['💎 Patrimônio',Y.a.n,Y.b.n,1],['💵 Renda do mês',Y.a.i,Y.b.i,1],['⭐ Respeito',Y.a.r,Y.b.r],['🏪 Bocas',Y.a.b,Y.b.b],['👥 Equipe',Y.a.c,Y.b.c],['🗺️ Territórios',Y.a.t,Y.b.t],['🛡️ Blindagem %',Y.a.bl,Y.b.bl],['🚨 Óleo',Y.a.h,Y.b.h]];
 const html=`<div class="yr"><div class="yrh">📅 ${Y.y} · ${Y.b.a} anos</div><table class="ytbl"><tr><th></th><th>Jan</th><th>Dez</th><th>Mudou</th></tr>${rows.map(([l,a,b,m])=>`<tr><td>${l}</td><td>${m?fmt(a):a}</td><td>${m?fmt(b):b}</td><td>${d(a,b)}</td></tr>`).join('')}</table>
 <div class="kpi"><div>💰 Ganhou no ano<b style="color:var(--gr)">${fmt(Y.inc)}</b></div><div>🏆 Melhor mês<b>${MESES[(Y.best.m-1+12)%12]} · ${fmt(Y.best.i)}</b></div><div>⛓️ Prisões / 💀 Abates<b>${Y.ar} / ${Y.k}</b></div></div></div>`;
 if(popup)showEvent({title:`📅 Retrospectiva de ${Y.y}`,face:myFace(),text:html,choices:[{t:'📊 Ver evolução completa',fn:()=>{dsub='evol';go('diario')}},{t:'🚀 Bora pro próximo ano'}]});return html}
function lineChart(key,label,col,money){const S=(s.snap||[]).filter((_,i,a)=>a.length<=60||i%Math.ceil(a.length/60)===0||i===a.length-1);if(S.length<2)return'';const vs=S.map(x=>x[key]),mn=Math.min(0,...vs),mx=Math.max(1,...vs),W=320,H=90,X=i=>i/(S.length-1)*W,Y=v=>H-(v-mn)/(mx-mn||1)*H;
 const pts=vs.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' '),last=vs[vs.length-1];
 return`<div class="lchart"><div class="lch"><span>${label}</span><b style="color:${col}">${money?fmt(last):last}</b></div><svg viewBox="0 -4 ${W} ${H+8}" preserveAspectRatio="none"><polygon points="0,${H} ${pts} ${W},${H}" fill="${col}" opacity=".15"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.2" vector-effect="non-scaling-stroke"/>${mn<0?`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="#fff" stroke-opacity=".2" stroke-dasharray="4 4"/>`:''}</svg><div class="lcx"><small>${S[0].a} anos</small><small>${S[S.length-1].a} anos</small></div></div>`}
let dsub='diario',dfil='tudo';
const LCAT={crime:/^(🏪|📦|🛒|💥|🔫|⚔️|🏴|👑|🎯|🧪|🏭|🚚|💀|🔎|🐀|💊|🧳)/u,pol:/^(🚔|⛓️|🚨|👮|🚓|⚖️|🔦)/u,grana:/^(💸|💰|🏦|🧼|💹|💳|📈|📉|🏷️|💼|🏢|🍺|💵|🤝)/u,vida:/^(❤️|💔|👶|💍|🎓|📚|🏠|🎉|😊|📞|👵|🍹|🏖️|⚽|⛪|🌽|🎭)/u};
const catOf=t=>{for(const k in LCAT)if(LCAT[k].test(t))return k;return'outro'};
function tabDiario(){
 let h=`<div class="rseg rseg3">${[['diario','📖','Diário'],['evol','📊','Evolução'],['ficha','🪪','Ficha']].map(([k,e,t])=>`<button class="${dsub===k?'on':''}" onclick="dsub='${k}';render()">${e}<small>${t}</small></button>`).join('')}</div>`;
 if(dsub==='evol'){const ys=[...new Set((s.snap||[]).map(x=>Math.floor((x.m-1)/12)))].reverse();
  h+=`<div class="card"><h3>📊 TUA EVOLUÇÃO</h3>${(s.snap||[]).length<2?'<small>Os gráficos aparecem depois de alguns meses de jogo.</small>':lineChart('n','💎 Patrimônio','#3ddc84',1)+lineChart('i','💵 Renda por mês','#ffc93c',1)+lineChart('r','⭐ Respeito','#ff9f43')+lineChart('h','🚨 Óleo','#ff4d5e')+lineChart('b','🏪 Bocas','#4da3ff')+lineChart('bl','🛡️ Blindagem %','#b67cff')}</div>`;
  h+=ys.map(y=>{const r=yearStats(y);if(!r)return'';const S0=s.month;return`<div class="card">${(()=>{const m0=s.month;s.month=Math.min(m0,(y+1)*12);const x=yearReview(false);s.month=m0;return x})()}</div>`}).join('');return h}
 if(dsub==='ficha'){const sn=(s.snap||[]),mx=sn.reduce((m,x)=>Math.max(m,x.i),0);
  return h+`<div class="card"><h3>🪪 FICHA</h3><div class="nrow">${face(myFace(),70,'ring')}<div class="nb"><b style="font-size:18px">${esc(s.name)} ${esc(s.sn)}</b><small>${s.age} anos · ${rankRua()} · ${eduLevel()}</small><small>${s.member?`🏴 ${CRANK[s.rank].n} da ${GANGS[s.member].n}`:s.bonde?`👑 Dono do ${esc(s.bonde.n)}`:'Corre sozinho'}</small></div></div>
  <div class="grid2" style="margin-top:10px"><div class="stat"><small>Patrimônio</small><b>${fmt(netWorth())}</b></div><div class="stat"><small>Recorde</small><b>${fmt(s.maxNet)}</b></div><div class="stat"><small>Maior renda/mês</small><b>${fmt(mx)}</b></div><div class="stat"><small>Meses jogados</small><b>${s.month}</b></div><div class="stat"><small>Prisões</small><b>${s.arrests}</b></div><div class="stat"><small>Inimigos derrubados</small><b>${s.kills}</b></div><div class="stat"><small>Missões</small><b>${s.missionsDone}</b></div><div class="stat"><small>Chefões</small><b>${s.bosses}</b></div><div class="stat"><small>Tretas</small><b>${s.fightsT||0}</b></div><div class="stat"><small>Clientes</small><b>${s.clients}</b></div></div></div>
  <div class="card"><button class="red" style="width:100%" onclick="confirmReset()">🔄 Começar outra vida</button></div>`}
 const L=s.log.filter(l=>dfil==='tudo'||catOf(l.t)===dfil);let last='';
 h+=`<div class="card"><h3>📖 DIÁRIO</h3><div class="chips" style="margin-bottom:8px">${[['tudo','Tudo'],['crime','🔫 Corre'],['pol','🚔 Polícia'],['grana','💰 Grana'],['vida','❤️ Vida']].map(([k,t])=>`<button class="chipb ${dfil===k?'on':''}" onclick="dfil='${k}';render()">${t}</button>`).join('')}</div><div class="tl">`;
 L.forEach(l=>{if(l.d!==last){h+=`<div class="tld"><span>${l.d}</span><small>${l.a} anos</small></div>`;last=l.d}const c=catOf(l.t),m=l.t.match(/^(\p{Extended_Pictographic}️?)\s*(.*)$/su);h+=`<div class="tli c-${c}"><i>${m?m[1]:'•'}</i><span>${m?m[2]:l.t}</span></div>`});
 return h+(L.length?'':'<small>Nada aqui ainda.</small>')+'</div></div>'}

// ===== v14: polícia de verdade, porte de arma, benefícios por profissão =====
const isCop=()=>s.job&&['pm','gm','delegado'].includes(s.job.k);
const PERKS=dados_trampo_estudos.PERKS;
const perk=k=>s.job&&s.job.k===k;
function heatPerk(){if(perk('pm'))s.heat=clamp(s.heat-Math.max(6,s.heat*.25));else if(perk('gm'))s.heat=clamp(s.heat-Math.max(4,s.heat*.15));else if(perk('vigilante')||perk('segvip'))s.heat=clamp(s.heat-3)}
const armedOk=()=>isCop()||(s.porte&&s.porte.ok&&WEAP[s.weapon].hv<=1)||((perk('vigilante')||perk('segvip'))&&[4,5,12].includes(s.weapon));
// ---------- porte de arma ----------
function porteStart(){if(s.porte&&!s.porte.ok&&s.porte.until>s.month)return;if(s.arrests)return toast('Precisa de ficha limpa');if(!s.edu.medio)return toast('Precisa de ensino médio');if(s.age<25)return toast('Só com 25 anos ou mais');const v=P(4500);if(avail()<v)return toast(liso());payAny(v);s.porte={until:s.month+6,ok:false,step:0};log('🪪 Deu entrada no porte de arma na PF: curso de tiro, psicotécnico e análise. Leva uns 6 meses.');save();render()}
function monthlyPorte(){const p=s.porte;if(!p||p.ok)return;if(s.arrests||s.pol.inv>40){s.porte=null;log('🪪 A PF negou teu porte: ficha suja ou investigação aberta.');return}if(s.month>=p.until){if(Math.random()<.7){p.ok=true;log('🪪 PORTE DE ARMA APROVADO! Pode andar com pistola ou revólver sem rodar na blitz.');showEvent({title:'🪪 Porte aprovado',face:myFace(),text:'A PF aprovou teu porte. Arma curta (revólver/pistola) na mão não dá mais prisão em blitz, desde que tu não esteja com droga.',choices:[{t:'😎 Fechou'}]})}else{s.porte=null;log('🪪 Reprovou no psicotécnico. Pode tentar de novo.')}}}
// ---------- serviço policial ----------
const COPM={patrulha:{t:'🚓 Patrulha',d:'Rondar a área. Bônus e desempenho.',f:()=>{const b=Math.round(jobPay()*.15);s.bk.conta+=b;s.job.perf=clamp(s.job.perf+8);s.heat=clamp(s.heat-4);log(`🚓 Fez patrulha: +${fmt(b)} de bônus.`)}},
 operacao:{t:'🎯 Operação contra o tráfico',d:'Estourar ponto de uma facção. Promoção, bônus e pode apreender carga.',f:()=>{const g=pick(liveGangs().filter(x=>x!==s.member))||'CM';startCombat({title:`🎯 Operação na ${GANGS[g].s}`,lethal:1,enemies:[gangSol(g),gangSol(g),thug(2)],intro:'Viatura chegou de surpresa no ponto.',onWin:()=>{const b=Math.round(jobPay()*.6);s.bk.conta+=b;s.job.perf=clamp(s.job.perf+20);s.job.boss=clamp(s.job.boss+8);s.gangRel[g]=clamp(s.gangRel[g]-10,-100);s.copOps=(s.copOps||0)+1;log(`🎯 Operação bem-sucedida contra a ${GANGS[g].s}: +${fmt(b)}.`);feed(`🚔 PM estoura ponto da ${GANGS[g].s}.`);
   const q=ri(80,250),p=pick(['skunk','pedra','po']);showEvent({title:'📦 Carga apreendida',text:`Vocês acharam ${q}x ${prod(p).n}. O que fazer?`,choices:[{t:'📋 Registrar tudo certinho (+desempenho)',fn:()=>{s.job.perf=clamp(s.job.perf+10);gainRep(-1)}},{t:'🤫 Desviar uma parte pro teu depósito',fn:()=>{addDep(p,Math.round(q*.6),0);s.copDesvio=(s.copDesvio||0)+1;if(Math.random()<.15+s.copDesvio*.05){s.pol.inv=clamp(s.pol.inv+25);log('🕵️ A Corregedoria tá de olho no desvio.')}}}]})},onLose:()=>{s.job.perf=clamp(s.job.perf-5)}})}},
 vista:{t:'💼 Vista grossa',d:'Liberar um ponto em troca de arrego. Dinheiro fácil, mas a Corregedoria vigia.',f:()=>{const v=P(ri(3000,9000));s.cash+=v;s.copArrego=(s.copArrego||0)+1;if(Math.random()<.08+s.copArrego*.02){s.pol.inv=clamp(s.pol.inv+20);s.job.perf=clamp(s.job.perf-15);log(`🕵️ Corregedoria abriu sindicância sobre o arrego.`)}else log(`💼 Recebeu ${fmt(v)} de arrego.`)}},
 inteligencia:{t:'🗂️ Puxar ficha na inteligência',d:'Descobre os planos da PF e das facções. Esfria investigação contra ti.',f:()=>{s.pol.inv=clamp(s.pol.inv-12);s.tip=s.month+2;const w=s.city.wars[0];log(`🗂️ Puxou a inteligência: tua investigação esfriou${w?` e soube que a ${GANGS[w.a].s} vai atacar ${PLACES[w.i].n}`:''}.`)}}};
function perksCard(){const k=s.job&&s.job.k,L=k&&PERKS[k];const pr=s.porte;
 let h=`<div class="card"><h3>⭐ BENEFÍCIOS DO TEU TRAMPO</h3>${L?L.map(t=>`<div class="perk">${t}</div>`).join(''):`<small>${s.job?'Esse trampo não tem benefício especial.':'Sem emprego.'} Quase toda profissão boa tem vantagem: farda (PM, Exército, Bombeiro, Delegado), Juiz, Político, bancário, médico, advogado, caminhoneiro, comissário, MC, DJ, influencer, jogador e mais. Vê os ✨ na aba Vagas.</small>`}
 <h3 class="sh3">🪪 PORTE DE ARMA</h3>${pr&&pr.ok?'<div class="perk">✅ Tu tem porte: revólver ou pistola na mão não dá prisão em blitz (sem droga).</div>':pr?`<small>⏳ Em análise na PF até ${MESES[pr.until%12]}. Se aparecer investigação ou prisão, é negado.</small>`:`<small>Requisitos: 25+ anos, ensino médio, ficha limpa e investigação baixa. Custo ${fmt(P(4500))} e 6 meses de análise (70% de aprovação).</small><div style="margin-top:6px">${B('🪪 Dar entrada no porte','porteStart()',!!s.arrests||!s.edu.medio||s.age<25||avail()<P(4500))}</div>`}</div>`;
 return h}

const strip=t=>String(t).replace(/^\S+\s/,'');
// ===== v15: RELACIONAMENTOS VIVOS =====
// ---------- base de personalidade ----------
const PPERS=dados_pessoas.PPERS;
const SONHOS=[['casa','🏠 ter uma casa própria',()=>s.houseOwned],['viajar','✈️ conhecer outro país',()=>(s.partner||{}).eur],['filho','👶 ser mãe/pai',()=>s.kids.some(k=>k.mae===(s.partner||{}).n)],['negocio','🏪 ter um negócio',()=>(s.emp||[]).length>0],['estudo','🎓 fazer faculdade',()=>(s.partner||{}).fac],['casar','💍 casar de véu e grinalda',()=>(s.partner||{}).married]];
const PJOBS=dados_pessoas.PJOBS;
const MJOBS=dados_pessoas.MJOBS;
const mood=v=>v>=75?'😄 Feliz':v>=50?'🙂 De boa':v>=30?'😕 Chateada':'😠 Irritada';
const moodM=(p,v)=>{const t=mood(v);return p.g==='m'?t.replace('Chateada','Chateado').replace('Irritada','Irritado'):t};
const ao=p=>p.g==='f'?'a':'o';
function relInit(p,kind){if(p._ri)return p;p._ri=1;p.mood=p.mood??60;p.trust=p.trust??50;p.mem=p.mem||[];p.bday=p.bday??ri(0,11);
 if(kind==='par'){p.pers=p.pers||pick(Object.keys(PPERS));const P0=PPERS[p.pers];p.acc=p.acc??Math.max(0,Math.min(100,P0.acc+ri(-15,15)));p.ciume=p.ciume??(P0.ciume||ri(15,45));p.sonho=p.sonho||pick(SONHOS)[0];p.job=p.job||pick(p.g==='f'?PJOBS:MJOBS);p.stage=p.stage||(p.married?'casado':'namoro');p.sabe=p.sabe||false}
 if(kind==='fam'){p.acc=p.acc??(p.trait==='religiosa'?5:p.trait==='braba'?25:p.trait==='encrenqueiro'?70:35)}
 return p}
function remember(p,t){p.mem=p.mem||[];p.mem.unshift({m:s.month,t});if(p.mem.length>6)p.mem.length=6}
const attn=p=>p.attM===s.month;
// ---------- opinião ----------
function opinion(p,kind){const crime=s.heat>40||s.bocas.length||s.member||s.bonde,legit=s.job||s.edu.cur,acc=p.acc??40,L=[];
 if(s.prison)L.push(p.rel>=60?`Sente tua falta e conta os dias pra tu sair.`:`Tá decepcionad${ao(p)} contigo por tu ter rodado.`);
 if(crime&&(kind!=='par'||p.sabe))L.push(acc>=60?'Sabe do teu corre e respeita: "cada um faz o seu".':acc>=30?'Sabe do teu corre e fica com o coração na mão.':'Morre de medo do teu envolvimento com o crime.');
 if(kind==='par'&&crime&&!p.sabe)L.push(s.heat>40?'Tá desconfiad'+ao(p)+' de onde vem teu dinheiro.':'Acha que teu dinheiro vem de trampo normal.');
 if(legit)L.push(s.job?`Se orgulha de tu tá trabalhando de ${jobName()}.`:'Acha massa tu tá estudando.');
 if(kind==='par'){const S=SONHOS.find(x=>x[0]===p.sonho);if(S)L.push(S[2]()?`Tá realizad${ao(p)}: o sonho de ${strip(S[1])} virou verdade.`:`O sonho del${p.g==='f'?'a':'e'} é ${strip(S[1])}.`);if(p.ciume>60)L.push('Fica de olho no teu celular.')}
 if(p.mem&&p.mem[0])L.push(`Lembra que ${p.mem[0].t}.`);
 return L.slice(0,4)}
// ---------- conversas (diálogo) ----------
function partnerLine(p){const P0=PPERS[p.pers],L=[];
 if(s.prison)L.push(['visita',`"Vim te ver. Até quando vou ter que vir aqui no ${s.prison.place}?"`]);
 if(!p.sabe&&s.heat>45)L.push(['desconfia','"Amor, de onde tá vindo tanto dinheiro? Tô ouvindo umas coisas no bairro…"']);
 if(p.sabe&&s.heat>60&&p.acc<50)L.push(['medo','"Tô com medo de tu morrer ou rodar. Eu não durmo direito."']);
 if(p.ciume>55&&!attn(p))L.push(['ciume','"Quem é essa pessoa que te mandou mensagem ontem?"']);
 const S=SONHOS.find(x=>x[0]===p.sonho);if(S&&!S[2]())L.push(['sonho',`"Às vezes eu fico pensando… queria muito ${strip(S[1])}."`]);
 if(p.mood<40)L.push(['chateada','"Tu nem me dá atenção mais. Parece que eu nem existo."']);
 if(s.kids.length&&p.stage==='casado')L.push(['filhos',`"${s.kids[0].n} perguntou de tu hoje. As crianças sentem falta."`]);
 L.push(['dia',pick(['"Meu dia foi puxado hoje. E o teu?"','"Bora ver um filme hoje?"','"Tô com saudade de sair só nós dois."','"Minha mãe perguntou quando tu vai lá em casa."'])]);
 if(L[0][0]==='visita'||L.length===1)return L[0];const M=L.filter(x=>x[0]!=='dia');return Math.random()<.5?M[0]:Math.random()<.8?pick(M):L[L.length-1]}
function talkPartner(){if(!s.partner)return;const p=relInit(s.partner,'par');if(once('pt_talk'))return toast('Já conversaram esse mês');mark('pt_talk');p.attM=s.month;const [k,line]=partnerLine(p),P0=PPERS[p.pers];
 const ok=(d,t,m)=>()=>{p.rel=clamp(p.rel+d);p.mood=clamp(p.mood+(m??d));if(t)remember(p,t);save();render()};
 const C={visita:[['🥹 "Falta pouco, segura a onda comigo"',ok(6,'tu pediu pra el'+ao(p)+' esperar')],['😤 "Se quiser ir embora, vai"',ok(-15,'tu mandou el'+ao(p)+' ir embora')]],
  desconfia:[['🤐 "É do trampo, relaxa"',()=>{p.trust=clamp(p.trust-8);ok(2)()}],['🫣 Contar a verdade',()=>revealCrime()],['😠 "Para de se meter"',ok(-10,'tu foi grosso quando el'+ao(p)+' perguntou do dinheiro')]],
  medo:[['🙏 "Vou sair dessa, prometo"',()=>{p.promise=s.month;ok(8,'tu prometeu sair do crime')()}],['🫂 "Eu me cuido, confia"',ok(3)],['😒 "É o que paga as contas"',ok(p.acc>=40?0:-8)]],
  ciume:[['😂 "Era do trampo, maluca(o)"',()=>{p.ciume=clamp(p.ciume-5);ok(2)()}],['📱 Mostrar o celular',()=>{p.trust=clamp(p.trust+10);p.ciume=clamp(p.ciume-10);ok(5)()}],['🙄 "Ciúme besta"',ok(-8,'tu chamou o ciúme del'+ao(p)+' de besta')]],
  sonho:[['🤝 "Bora correr atrás disso juntos"',ok(7,'tu prometeu realizar o sonho del'+ao(p))],['😅 "Um dia, quem sabe"',ok(1)]],
  chateada:[['💐 "Desculpa, vou melhorar"',ok(8)],['🫂 Dar um abraço demorado',ok(6)],['🙄 "Tô ocupado com coisa séria"',ok(-10,'tu disse que tava ocupado demais pra el'+ao(p))]],
  filhos:[['👨‍👧 "Vou passar mais tempo com eles"',ok(6)],['😔 "Tá difícil, mas tô tentando"',ok(2)]],
  dia:[['😊 Contar do teu dia',ok(4)],['🎬 "Bora sim!"',ok(6)],['📱 Responder no automático',ok(-2)]]};
 showEvent({title:`💬 ${p.n}`,face:p.face,text:`<div class="speech">${line}</div><small>${P0.n} · ${moodM(p,p.mood)}</small>`,choices:C[k].map(([t,fn])=>({t,fn}))})}
function revealCrime(){if(!s.partner)return;const p=relInit(s.partner,'par');p.sabe=true;const a=p.acc;
 if(a>=70){p.trust=clamp(p.trust+15);p.rel=clamp(p.rel+5);remember(p,'tu contou a verdade sobre o corre');showEvent({title:'🤝 El'+(p.g==='f'?'a':'e')+' entendeu',face:p.face,text:`<div class="speech">"Eu já desconfiava. Eu tô contigo, mas não quero mentira entre nós."</div><small>Agora ${p.n} é tua cúmplice: ajuda a esconder dinheiro (+blindagem).</small>`,choices:[{t:'❤️ Tamo junto'}]})}
 else if(a>=35){p.trust=clamp(p.trust+5);p.mood=clamp(p.mood-20);remember(p,'tu contou que tá no crime');showEvent({title:'😢 Foi difícil ouvir',face:p.face,text:`<div class="speech">"Eu te amo, mas isso me assusta. Promete que um dia tu sai?"</div>`,choices:[{t:'🙏 Prometo',fn:()=>{p.promise=s.month;p.rel=clamp(p.rel+5)}},{t:'😶 Não posso prometer',fn:()=>{p.rel=clamp(p.rel-10)}}]})}
 else{p.rel=clamp(p.rel-25);p.mood=10;remember(p,'descobriu que tu é do crime');showEvent({title:'💔 Ultimato',face:p.face,text:`<div class="speech">"Ou tu larga essa vida, ou eu vou embora."</div>`,choices:[{t:'🕊️ "Vou largar"',fn:()=>{p.promise=s.month;p.ult=s.month+6;p.rel=clamp(p.rel+15);log(`💔 Prometeu pra ${p.n} sair do crime em 6 meses.`)}},{t:'💔 "Não vou largar"',fn:()=>{breakUp('não aceitou tu no crime')}}]})}
 save();render()}
// ---------- ações do casal ----------
const GIFTS=dados_pessoas.GIFTS;
const TRIPS=dados_cidade.TRIPS;
function parDo(a,x){if(!s.partner)return;const p=relInit(s.partner,'par');const P0=PPERS[p.pers],like=P0.likes.includes(a),R=(d,m)=>{p.rel=clamp(p.rel+d*(like?1.5:1));p.mood=clamp(p.mood+(m??d)*(like?1.5:1));p.attM=s.month};
 const k='pd_'+a;if(['carinho','jantar','cinema','role','familia'].includes(a)&&once(k))return toast('Já fizeram isso esse mês');
 switch(a){
  case'carinho':R(4,8);s.happy=clamp(s.happy+3);log(`💋 Momento de carinho com ${p.n}.`);break;
  case'jantar':if(avail()<P(250))return toast(liso());payAny(P(250));R(8);s.happy=clamp(s.happy+6);log(`🍽️ Jantar com ${p.n}.`);break;
  case'cinema':if(avail()<P(120))return toast(liso());payAny(P(120));R(6);log(`🎬 Cinema com ${p.n}.`);break;
  case'role':if(avail()<P(200))return toast(liso());payAny(P(200));R(7,10);s.happy=clamp(s.happy+8);if(p.ciume>55&&Math.random()<.25){R(-10);remember(p,'teve ciúme no rolê');log(`😤 ${p.n} viu alguém te olhando no rolê e fechou a cara.`)}else log(`🎉 Curtiu um rolê com ${p.n}.`);break;
  case'familia':R(5);s.fam.forEach(f=>{if(!f.dead)f.rel=clamp(f.rel+2)});log(`🏡 Levou ${p.n} pra almoçar com tua família.`);break;
  case'gift':{const G=GIFTS[x];if(avail()<P(G[1]))return toast(liso());payAny(P(G[1]));const fav=P0.gift===x;R(fav?16:Math.round(4+G[1]/700));remember(p,`ganhou ${strip(G[0]).toLowerCase()} de presente${fav?' (do jeito que el'+(p.g==='f'?'a':'e')+' gosta)':''}`);log(`${G[0].split(' ')[0]} Deu ${strip(G[0]).toLowerCase()} pra ${p.n}${fav?'. Acertou em cheio!':'.'}`);sheetFn=null;break}
  case'trip':{const T=TRIPS[x];if(once('pd_trip'))return toast('Uma viagem por mês');if(avail()<P(T[1]))return toast(liso());payAny(P(T[1]));mark('pd_trip');R(x==='eur'?25:x==='noronha'?18:12,20);s.happy=clamp(s.happy+(x==='eur'?25:12));if(x==='eur')p.eur=1;remember(p,`viajou contigo pra ${strip(T[0])}`);log(`${T[0].split(' ')[0]} Viajou com ${p.n} pra ${strip(T[0])}!`);sheetFn=null;break}
  case'dr':if(once(k))return;p.mood=clamp(p.mood+12);p.trust=clamp(p.trust+6);p.ciume=clamp(p.ciume-6);p.attM=s.month;log(`🗣️ Teve uma DR com ${p.n}. Ficou tudo mais claro.`);break;
  case'fac':if(p.fac)return;if(avail()<P(900*12))return toast(`Precisa de ${fmt(P(10800))}`);payAny(P(10800));p.fac=1;R(18);remember(p,'tu pagou a faculdade del'+(p.g==='f'?'a':'e'));log(`🎓 Pagou a faculdade de ${p.n}.`);break;
 }
 if(!['gift','trip','fac'].includes(a))mark(k);save();render()}
function proposal(){if(!s.partner)return;const p=relInit(s.partner,'par');if(p.stage!=='namoro')return;if(p.rel<70||p.trust<45)return toast('Precisa de amor 70+ e confiança 45+');
 showEvent({title:'💍 Pedir em noivado?',face:p.face,text:`Aliança de ${fmt(P(3500))}.`,choices:[{t:'💍 Ajoelhar e pedir',disabled:avail()<P(3500),fn:()=>{payAny(P(3500));if(Math.random()<.5+p.rel/250){p.stage='noivo';p.rel=clamp(p.rel+10);p.mood=95;s.happy=clamp(s.happy+15);remember(p,'tu pediu el'+(p.g==='f'?'a':'e')+' em noivado');log(`💍 ${p.n} disse SIM! Tão noivos.`);feed(`💍 ${s.name} ficou noivo.`)}else{p.mood=clamp(p.mood-10);log(`😬 ${p.n} disse que ainda não tá pronta.`)}}},{t:'Agora não'}]})}
function wedding(){if(!s.partner)return;const p=relInit(s.partner,'par');if(p.stage!=='noivo')return;
 const W=[['📄 Só no cartório',1500,4,0],['🎉 Festa pra família',25000,12,3],['👑 Casamento de luxo',180000,20,10]];
 showEvent({title:'💒 Como vai ser o casamento?',face:p.face,text:`${p.n} tá ansios${ao(p)}.`,choices:[...W.map(([t,c,r,rp])=>({t:`${t} (${fmt(P(c))})`,disabled:avail()<P(c),fn:()=>{payAny(P(c));p.married=true;p.stage='casado';p.liveIn=s.house>0;p.rel=clamp(p.rel+r);p.mood=100;gainRep(rp);s.happy=clamp(s.happy+15+r);s.fam.forEach(f=>{if(!f.dead)f.rel=clamp(f.rel+r/2)});remember(p,'casou contigo');log(`💒 Casou com ${p.n}!`);feed(`💒 Casamento de ${s.name} e ${p.n}.`)}})),{t:'Esperar mais'}]})}
function tryBaby(){if(!s.partner)return;const p=relInit(s.partner,'par');if(p.preg!=null)return toast('Já tem bebê a caminho');if(p.rel<65)return toast('Amor 65+');if(once('pd_baby'))return;mark('pd_baby');
 if(Math.random()<.4){p.preg=0;p.mood=clamp(p.mood+15);remember(p,'descobriu a gravidez');showEvent({title:'🤰 Positivo!',face:p.face,text:`<div class="speech">"Amor… o teste deu positivo!"</div>`,choices:[{t:'🥹 Vou ser pai/mãe!',fn:()=>{s.happy=clamp(s.happy+15);p.rel=clamp(p.rel+8)}}]})}else log('👶 Ainda não foi dessa vez.');save();render()}
function breakUp(why){const p=s.partner;if(!p)return;const kids=s.kids.filter(k=>k.mae===p.n&&kidAge(k)<18);s.partner=null;s.happy=clamp(s.happy-15);log(`💔 ${p.n} e tu terminaram${why?` (${why})`:''}.`);
 if(kids.length){s.pensao=(s.pensao||0)+kids.length;kids.forEach(k=>{k.guard='mae';k.rel=clamp(k.rel-10)});log(`⚖️ As crianças ficaram com ${p.n}. Pensão de ${fmt(P(900)*kids.length)}/mês.`)}
 (s.exes=s.exes||[]).push({n:p.n,face:p.face,m:s.month});save();render()}
// ---------- filhos ----------
const KPERS=dados_pessoas.KPERS;
const KTAL=dados_pessoas.KTAL;
const kidAge=k=>{if(k.bm==null)k.bm=s.month-(k.age||0)*12;return Math.max(0,Math.floor((s.month-k.bm)/12))};
function kidInit(k){if(k._ki)return k;k._ki=1;k.id=k.id||'k'+s.uid++;kidAge(k);k.pers=k.pers||pick(KPERS);k.tal=k.tal||pick(KTAL)[0];k.esc=k.esc||'publica';k.nota=k.nota??60;k.feliz=k.feliz??70;k.rel=k.rel??70;k.cam=k.cam??60;k.tv=k.tv||0;return k}
const kStage=a=>a<3?'👶 Bebê':a<12?'🧒 Criança':a<18?'🧑 Adolescente':'🧔 Adulto';
function newBaby(mae){const k=mkKid();k.bm=s.month;k.mae=mae||'';kidInit(k);s.kids.push(k);return k}
function kidDo(id,a){const k0=s.kids.find(x=>x.id===id);if(!k0)return;const k=kidInit(k0);const ag=kidAge(k),key='kd_'+id+a;if(once(key)&&!['escola','mesada','curso','herdeiro'].includes(a))return toast('Já fez isso esse mês');
 const R=(r,f,c)=>{k.rel=clamp(k.rel+r);k.feliz=clamp(k.feliz+(f??r));k.cam=clamp(k.cam+(c||0));k.tv=s.month};
 switch(a){
  case'cuidar':R(6,6,1);s.happy=clamp(s.happy+4);log(`🍼 Cuidou de ${k.n}.`);break;
  case'brincar':R(7,9,1);s.happy=clamp(s.happy+5);log(`🧸 Brincou com ${k.n}.`);break;
  case'dever':R(4,2,2);k.nota=clamp(k.nota+6);log(`📝 Ajudou ${k.n} no dever de casa.`);break;
  case'parque':if(avail()<P(150))return toast(liso());payAny(P(150));R(8,10,1);log(`🎡 Levou ${k.n} pro parque.`);break;
  case'conversa':{const L=kidLine(k);showEvent({title:`💬 ${k.n}`,face:k.face,text:`<div class="speech">${L[0]}</div><small>${k.pers} · ${kStage(ag)} de ${ag} anos</small>`,choices:L[1].map(([t,fn])=>({t,fn:()=>{fn(k);save();render()}}))});mark(key);k.tv=s.month;return}
  case'futebol':if(avail()<P(200))return toast(liso());payAny(P(200));R(6,8,2);if(k.tal==='futebol')k.talv=(k.talv||0)+2;else k.talv=(k.talv||0)+.5;log(`⚽ Levou ${k.n} pro treino.`);break;
  case'escola':{const v=P(1200);if(k.esc==='particular'){k.esc='publica';log(`🏫 ${k.n} voltou pra escola pública.`)}else{if(avail()<v)return toast(liso());k.esc='particular';R(3,3,2);log(`🏫 Matriculou ${k.n} em escola particular (${fmt(v)}/mês).`)}break}
  case'curso':{const v=P(2500);if(avail()<v)return toast(liso());payAny(v);k.talv=(k.talv||0)+3;R(5,6,3);log(`🎯 Pagou curso de ${KTAL.find(t=>t[0]===k.tal)[1].slice(2)} pra ${k.n}.`);break}
  case'mesada':k.mesada=!k.mesada;log(k.mesada?`💵 Começou a dar mesada pra ${k.n}.`:`💵 Cortou a mesada de ${k.n}.`);break;
  case'conselho':R(5,3,4);log(`🧭 Teve uma conversa séria com ${k.n} sobre a vida.`);break;
  case'visita':R(9,9,1);log(`🚗 Visitou ${k.n} na casa da mãe.`);break;
  case'herdeiro':if(ag<18)return;if(s.crew.length>=crewMax())return toast('Equipe cheia');s.crew.push({id:'m'+s.uid++,n:`${k.n} ${s.sn}`,face:k.face,role:'gerente',loc:'livre',loy:95,skill:4,aim:6,str:6,sales:7,tr:'👑 Herdeiro',trd:'sangue do teu sangue, lealdade total',m:0,w:0,v:0,kits:0,hp:100,kills:0,fights:0});k.crime=1;k.cam=0;log(`👑 ${k.n} entrou pro teu corre como teu herdeiro.`);break;
 }
 if(!['escola','mesada','curso','herdeiro'].includes(a))mark(key);save();render()}
function kidLine(k){const ag=kidAge(k),L=[];
 if(ag<6)return[pick(['"Papai/mamãe, brinca comigo?"','"Olha o desenho que eu fiz!"','"Eu tô com fome… quero biscoito!"']),[['🤗 Dar atenção',k=>{k.rel=clamp(k.rel+6);k.feliz=clamp(k.feliz+6)}],['📱 "Agora não"',k=>{k.feliz=clamp(k.feliz-5)}]]];
 if(s.prison)return['"Quando tu vai voltar pra casa?"',[['🥹 "Logo, prometo"',k=>{k.rel=clamp(k.rel+5)}],['😔 "Não sei, filho"',k=>{k.feliz=clamp(k.feliz-5)}]]];
 if(ag<12)return[pick([`"Tirei ${k.nota>=70?'10':'nota baixa'} na prova hoje!"`,'"Os meninos da escola falaram umas coisas de tu…"',`"Quando crescer quero ser ${k.tal==='futebol'?'jogador':k.tal==='estudo'?'médico':k.tal==='tech'?'gamer':'artista'}!"`]),[['👏 Incentivar',k=>{k.rel=clamp(k.rel+5);k.cam=clamp(k.cam+3)}],['😐 Mudar de assunto',k=>{k.rel=clamp(k.rel-2)}]]];
 if(ag<18){if(k.cam<40)return['"Pai/mãe, uns cara da área me chamaram pra ser olheiro. Paga bem…"',[['🛑 "Nem pense nisso"',k=>{k.cam=clamp(k.cam+12);k.rel=clamp(k.rel-3)}],['🤷 "Tu que sabe"',k=>{k.cam=clamp(k.cam-15)}],['🤝 "Vem trabalhar comigo então"',k=>{k.cam=clamp(k.cam-30);k.rel=clamp(k.rel+5)}]]];
  return[pick(['"Tô gostando de uma pessoa da escola…"','"Quero um tênis novo, todo mundo tem."','"Pensei em fazer o ENEM, tu acha que eu consigo?"']),[['🧭 Dar conselho',k=>{k.rel=clamp(k.rel+5);k.cam=clamp(k.cam+4)}],['💸 Dar dinheiro',k=>{payAny(P(300));k.feliz=clamp(k.feliz+8)}],['🙄 "Depois a gente vê"',k=>{k.rel=clamp(k.rel-4)}]]]}
 return[k.crime?'"O corre tá rodando, pode confiar."':k.fut?`"Tô feliz trabalhando como ${k.fut}. Valeu por tudo."`:'"Ainda tô decidindo o que fazer da vida."',[['🫂 Dar um abraço',k=>{k.rel=clamp(k.rel+5)}],['💬 Trocar ideia',k=>{k.rel=clamp(k.rel+3)}]]]}
function kidOutcome(k){const sc=k.nota*.5+k.cam*.4+(k.talv||0)*3+(k.esc==='particular'?10:0);
 if(k.cam<30)return['🔫 entrou pro crime',1];if(k.tal==='futebol'&&(k.talv||0)>=12&&Math.random()<.5)return['⚽ jogador profissional',0];if(sc>=75)return[pick(['🩺 médico','⚖️ advogado','🏗️ engenheiro','💻 programador']),0];if(sc>=55)return[pick(['📦 técnico de logística','🏫 professor','🛒 gerente de loja','💈 barbeiro']),0];return[pick(['🛵 entregador','🧱 pedreiro','🛍️ vendedor']),0]}
function monthlyKids(prison){if(!s.kids.length)return;s.kids.forEach(k=>{kidInit(k);const ag=kidAge(k),pres=k.tv===s.month;
 if(k.guard!=='mae'||pres){}
 k.feliz=clamp(k.feliz+(pres?1:-2)+(s.happy>60?1:0));k.rel=clamp(k.rel+(pres?0:k.guard==='mae'?-2:-1)-(prison?2:0));
 if(ag>=6&&ag<18){k.nota=clamp(k.nota+(k.esc==='particular'?1.2:0)+(pres?.8:-.6)+(k.feliz>60?.4:-.4)+(k.pers.includes('Esperto')?.5:0));if(k.esc==='particular')payAny(P(1200));if(k.mesada)payAny(P(300))}
 if(ag>=8&&ag<18){k.cam=clamp(k.cam+(pres?.8:0)-(s.heat>50?.8:0)-(prison?2:0)+(k.esc==='particular'?.3:0)+(k.mesada?.3:-.2))}
 if(ag===18&&!k.fut&&!k.crime&&s.month-k.bm>=216){const [f,c]=kidOutcome(k);k.fut=strip(f);if(c)k.crime=1;showEvent({title:`🎓 ${k.n} fez 18 anos`,face:k.face,text:`<div class="speech">${c?'"Pai/mãe, eu escolhi o mesmo caminho que tu."':`"Decidi: vou ser ${strip(f)}!"`}</div><small>Escola ${Math.round(k.nota)} · caminho ${Math.round(k.cam)} · talento ${Math.round(k.talv||0)}</small>`,choices:[{t:c?'😔 Era o que eu temia':'🥹 Orgulho!',fn:()=>{s.happy=clamp(s.happy+(c?-10:20))}}]})}
 if(!prison&&Math.random()<.07)kidEvent(k)});
 if(s.pensao){const kd=s.kids.filter(k=>k.guard==='mae'&&kidAge(k)<18).length;s.pensao=kd;if(kd)payAny(P(900)*kd)}}
function kidEvent(k){const ag=kidAge(k),E=[];
 if(ag<12)E.push({title:`🤒 ${k.n} tá com febre`,face:k.face,text:'Febre alta de madrugada.',choices:[{t:`🏥 Levar no particular (${fmt(P(600))})`,fn:()=>{payAny(P(600));k.rel=clamp(k.rel+6)}},{t:'🚑 UPA',fn:()=>{k.feliz=clamp(k.feliz-3)}}]});
 if(ag>=6&&ag<18)E.push({title:`📄 Boletim de ${k.n}`,face:k.face,text:`Média ${Math.round(k.nota/10)}. ${k.nota>=70?'Mandou bem!':k.nota>=50?'Na média.':'Tá mal na escola.'}`,choices:[{t:k.nota>=70?'🎁 Dar um presente':'🧭 Conversar sobre os estudos',fn:()=>{if(k.nota>=70){payAny(P(200));k.feliz=clamp(k.feliz+8)}else{k.nota=clamp(k.nota+5);k.rel=clamp(k.rel-2)}}},{t:'🤷 Deixar quieto'}]});
 if(ag>=6&&ag<16)E.push({title:`🎂 Aniversário de ${k.n}`,face:k.face,text:`${k.n} faz ${ag} anos esse mês.`,choices:[{t:`🎉 Festa (${fmt(P(1500))})`,fn:()=>{payAny(P(1500));k.feliz=clamp(k.feliz+15);k.rel=clamp(k.rel+10)}},{t:`🎁 Só presente (${fmt(P(300))})`,fn:()=>{payAny(P(300));k.rel=clamp(k.rel+5)}},{t:'😬 Esqueci',fn:()=>{k.rel=clamp(k.rel-12);k.feliz=clamp(k.feliz-10)}}]});
 if(ag>=9&&ag<17){const T=KTAL.find(t=>t[0]===k.tal);E.push({title:`⭐ ${k.n} tem talento pra ${strip(T[1])}`,face:k.face,text:'O professor disse que tem futuro se investir.',choices:[{t:`🎯 Investir (${fmt(P(2500))})`,fn:()=>{payAny(P(2500));k.talv=(k.talv||0)+4;k.rel=clamp(k.rel+6)}},{t:'Depois'}]})}
 if(ag>=12&&ag<18&&s.heat>45)E.push({title:`😟 ${k.n} ouviu falar de tu`,face:k.face,text:'Os colegas falaram do teu envolvimento no crime.',choices:[{t:'🗣️ Ser sincero',fn:()=>{k.rel=clamp(k.rel+3);k.cam=clamp(k.cam+5)}},{t:'🤥 Negar tudo',fn:()=>{k.rel=clamp(k.rel-4)}}]});
 if(ag>=13&&ag<18&&k.cam<35)E.push({title:`🚨 ${k.n} foi pego com os vapores`,face:k.face,text:'A PM levou pra delegacia por estar com os meninos da boca.',choices:[{t:`⚖️ Advogado (${fmt(P(3000))})`,fn:()=>{payAny(P(3000));k.cam=clamp(k.cam+10)}},{t:'😤 Deixar ele aprender',fn:()=>{k.rel=clamp(k.rel-10);k.cam=clamp(k.cam-5)}}]});
 if(E.length)showEvent(pick(E))}
// ---------- família viva ----------
function famLine(f){relInit(f,'fam');const crime=s.heat>40||s.bocas.length||s.member||s.bonde,par=['mae','pai','avo','tia'].includes(f.id);
 if(s.prison)return par?`"Meu filho… eu rezo por tu todo dia aí dentro."`:`"Força aí, a gente tá contigo."`;
 if(crime&&f.acc<40&&par)return pick([`"Tão falando de tu no bairro. Eu não te criei pra isso."`,`"Larga essa vida enquanto dá tempo."`,`"Eu vejo a polícia passando aqui e meu coração dispara."`]);
 if(s.partner&&par&&Math.random()<.4)return`"E ${s.partner.n}? Quando tu traz aqui pra almoçar?"`;
 if(s.kids.length&&par)return`"E meus netos? Tô com saudade de ${s.kids[0].n}."`;
 if(s.job&&par)return`"Tô orgulhosa de tu trabalhando de ${jobName()}!"`;
 if(f.age<18)return pick(['"Me ajuda no dever?"','"Bora jogar bola?"','"Me empresta teu celular?"']);
 if(f.trait==='encrenqueiro')return'"Tô precisando de um trampo… tu não arruma nada pra mim?"';
 return pick(['"E aí, sumido! Como tá a vida?"','"Passa aqui domingo pro almoço."','"Tá precisando de alguma coisa?"'])}
function talkFam(id){const f=famBy(id);if(!f||f.dead)return;relInit(f,'fam');const k=`f_${id}_talk`;if(once(k))return toast('Já conversaram esse mês');mark(k);f.attM=s.month;const line=famLine(f),par=['mae','pai','avo','tia'].includes(f.id);
 const R=(d,t)=>()=>{f.rel=clamp(f.rel+d);f.mood=clamp((f.mood||60)+d);if(t)remember(f,t);s.happy=clamp(s.happy+2);save();render()};
 const ch=[{t:'🫂 "Te amo, viu?"',fn:R(6)},{t:'😂 Resenha',fn:R(4)}];
 if(/trampo/.test(line))ch.push({t:'🤝 Arrumar trampo na tua equipe',fn:()=>{if(s.crew.length>=crewMax())return toast('Equipe cheia');s.crew.push({id:'m'+s.uid++,n:f.n,face:f.face,role:'soldado',loc:'livre',loy:90,skill:2,aim:5,str:6,sales:5,tr:'👨‍👩‍👦 Família',trd:'parente, lealdade alta',m:0,w:0,v:0,kits:0,hp:100,kills:0,fights:0});f.rel=clamp(f.rel+10);f.crew=1;log(`🤝 ${f.n} entrou na tua equipe.`);save();render()}});
 if(/criei|vida|polícia/.test(line))ch.unshift({t:'🙏 "Vou sair dessa, prometo"',fn:R(8,'tu prometeu sair do crime')},{t:'😤 "É meu corre, respeita"',fn:R(f.trait==='braba'?-12:-6,'tu foi grosso quando el'+ao(f)+' pediu pra tu sair do crime')});
 showEvent({title:`💬 ${f.n}`,face:f.face,text:`<div class="speech">${line}</div><small>${f.role} · ${TRAITS[f.trait]||''}</small>`,choices:ch})}
function monthlyRel(prison){const p=s.partner;
 if(p){relInit(p,'par');const a=attn(p);p.mood=clamp(p.mood+(a?2:-4)+(p.liveIn?1:0));if(!a&&p.ciume>60)p.trust=clamp(p.trust-1);
  if(p.promise!=null&&s.month-p.promise>=4&&s.heat>45){p.trust=clamp(p.trust-12);p.promise=null;remember(p,'tu quebrou a promessa de sair do crime');log(`💔 ${p.n} percebeu que tu não cumpriu a promessa.`)}
  if(p.ult&&s.month>=p.ult){p.ult=null;if(s.heat>35||s.bocas.length||s.member||s.bonde)breakUp('tu não largou o crime')}
  if(s.partner&&!p.sabe&&s.heat>55&&Math.random()<.15){showEvent({title:`😳 ${p.n} descobriu`,face:p.face,text:`<div class="speech">"Achei dinheiro e droga no teu armário. Me explica AGORA."</div>`,choices:[{t:'🫣 Contar tudo',fn:()=>revealCrime()},{t:'🤥 Inventar desculpa',fn:()=>{p.trust=clamp(p.trust-20);if(Math.random()<.5)revealCrime()}}]})}
  if(s.partner&&p.preg!=null){p.preg++;if(p.preg>=9){p.preg=null;const k=newBaby(p.n);s.happy=clamp(s.happy+20);p.rel=clamp(p.rel+10);remember(p,`teve ${k.n} contigo`);showEvent({title:'👶 Nasceu!',face:k.face,text:`Nasceu <b>${k.n}</b>, filh${k.g==='f'?'a':'o'} de tu com ${p.n}. ${k.pers}.`,choices:[{t:'🥹 Bem-vind'+(k.g==='f'?'a':'o')+'!'}]});log(`👶 Nasceu ${k.n}!`)}else if(p.preg===3||p.preg===7)showEvent({title:`🤰 ${p.n} tá com ${p.preg} meses`,face:p.face,text:p.preg===3?'Primeiro ultrassom marcado.':'Falta pouco! Precisa montar o quarto do bebê.',choices:[{t:p.preg===3?`🩺 Ir junto no ultrassom`:`🧸 Montar o quarto (${fmt(P(4000))})`,fn:()=>{if(p.preg===7)payAny(P(4000));p.rel=clamp(p.rel+8);p.mood=clamp(p.mood+10)}},{t:'😬 Tô sem tempo',fn:()=>{p.rel=clamp(p.rel-10);remember(p,'tu não apareceu num momento importante da gravidez')}}]})}
  if(s.partner&&s.month%12===p.bday)showEvent({title:`🎂 Aniversário de ${p.n}!`,face:p.face,text:'Hoje é o dia del'+(p.g==='f'?'a':'e')+'.',choices:[{t:`🎉 Festa surpresa (${fmt(P(3000))})`,disabled:avail()<P(3000),fn:()=>{payAny(P(3000));p.rel=clamp(p.rel+15);p.mood=100;remember(p,'ganhou uma festa surpresa no aniversário')}},{t:'💐 Jantar e presente',fn:()=>{payAny(P(600));p.rel=clamp(p.rel+8);p.mood=clamp(p.mood+15)}},{t:'😬 Esqueci…',fn:()=>{p.rel=clamp(p.rel-15);p.mood=10;remember(p,'tu esqueceu o aniversário del'+(p.g==='f'?'a':'e'))}}]});
  else if(s.partner&&!prison&&Math.random()<.18)partnerEvent(p);
  if(s.partner&&p.rel<25&&p.mood<25&&Math.random()<.3)breakUp('o relacionamento esfriou')}
 s.fam.forEach(f=>{if(f.dead)return;relInit(f,'fam');f.mood=clamp((f.mood||60)+(f.attM===s.month?2:-1));
  if(s.month%12===f.bday&&!prison&&Math.random()<.6)showEvent({title:`🎂 Aniversário de ${f.n}`,face:f.face,text:`${f.role} faz ${f.age} anos.`,choices:[{t:`🎁 Presente (${fmt(P(300))})`,fn:()=>{payAny(P(300));f.rel=clamp(f.rel+10);remember(f,'tu lembrou do aniversário')}},{t:'📞 Só ligar',fn:()=>{f.rel=clamp(f.rel+3)}},{t:'😬 Esqueci',fn:()=>{f.rel=clamp(f.rel-8);remember(f,'tu esqueceu o aniversário')}}]})});
 monthlyKids(prison)}
function partnerEvent(p){const P0=PPERS[p.pers],E=[];
 E.push({title:`🙋 ${p.n} pediu um favor`,face:p.face,text:`<div class="speech">"${pick(['Minha mãe tá precisando de remédio, tu ajuda?','O aluguel da minha irmã atrasou…','Queria fazer um curso, tu me dá uma força?'])}"</div>`,choices:[{t:`💸 Ajudar (${fmt(P(1200))})`,disabled:avail()<P(1200),fn:()=>{payAny(P(1200));p.rel=clamp(p.rel+8);p.trust=clamp(p.trust+5);remember(p,'tu ajudou a família del'+(p.g==='f'?'a':'e'))}},{t:'😬 "Tô apertado"',fn:()=>{p.mood=clamp(p.mood-8)}}]});
 if(p.ciume>50)E.push({title:`😤 Crise de ciúme`,face:p.face,text:`<div class="speech">"Vi tu curtindo foto de outra pessoa. Quem é?"</div>`,choices:[{t:'📱 Mostrar que não é nada',fn:()=>{p.trust=clamp(p.trust+5);p.ciume=clamp(p.ciume-4)}},{t:'🙄 "Para com isso"',fn:()=>{p.rel=clamp(p.rel-10);p.mood=clamp(p.mood-12)}}]});
 E.push({title:`🏆 ${p.n} tem novidade`,face:p.face,text:`<div class="speech">"${pick(['Fui promovid'+ao(p)+' no trampo!','Passei na prova do curso!','Minha loja no Insta bateu recorde de venda!'])}"</div>`,choices:[{t:'🥂 Comemorar juntos',fn:()=>{payAny(P(250));p.rel=clamp(p.rel+8);p.mood=clamp(p.mood+15)}},{t:'👏 "Massa!"',fn:()=>{p.rel=clamp(p.rel+2)}}]});
 if(p.mood<45)E.push({title:`🥶 ${p.n} tá distante`,face:p.face,text:'Responde seco, chega tarde, não quer conversa.',choices:[{t:'🗣️ Chamar pra conversar',fn:()=>{p.mood=clamp(p.mood+12);p.trust=clamp(p.trust+3)}},{t:'🤷 Dar espaço',fn:()=>{p.mood=clamp(p.mood+2)}}]});
 if(p.sabe&&p.acc>=70)E.push({title:`🤝 ${p.n} quer ajudar no corre`,face:p.face,text:`<div class="speech">"Deixa eu guardar uma parte do dinheiro no meu nome. Ninguém desconfia de mim."</div>`,choices:[{t:'🙌 Aceitar',fn:()=>{p.laranja=1;p.trust=clamp(p.trust+8);log(`🤝 ${p.n} virou tua cúmplice: +blindagem.`)}},{t:'🙅 "Não quero te envolver"',fn:()=>{p.rel=clamp(p.rel+4)}}]});
 if(p.rel<40&&p.trust<35&&Math.random()<.4)E.push({title:'💔 Levou gaia',face:p.face,text:`Tu descobriu que ${p.n} tá saindo com outra pessoa.`,choices:[{t:'💔 Terminar',fn:()=>breakUp('traição')},{t:'🙏 Dar outra chance',fn:()=>{p.trust=10;p.rel=clamp(p.rel+5);s.happy=clamp(s.happy-15)}}]});
 showEvent(pick(E))}
// ---------- paqueras ----------
const CSTY=dados_pessoas.CSTY;
function crushMsg(id){const c=s.crushes.find(x=>x.id===id);if(!c)return;if(once('c_'+id+'_msg'))return toast('Já mandou mensagem esse mês');c.sty=c.sty||pick(CSTY)[1];
 showEvent({title:`📱 Mandar mensagem pra ${c.n}`,face:c.face,text:`<small>Cada pessoa curte um estilo. Tu vai descobrindo.</small>${c.hint?`<div class="speech">💡 ${c.n} parece curtir mensagem ${c.sty==='engracado'?'engraçada':c.sty==='romantico'?'romântica':'direta'}.</div>`:''}`,choices:CSTY.map(([t,k])=>({t,fn:()=>{mark('c_'+id+'_msg');const hit=k===c.sty;c.rel=clamp(c.rel+(hit?ri(10,15):ri(1,4)));if(hit)c.hint=1;log(hit?`📱 ${c.n} respondeu cheia de emoji. 😍`:`📱 ${c.n} respondeu só "kkk".`);save();render()}}))})}
// ---------- UI ----------
let vsub='amor';
function memHtml(p){return p.mem&&p.mem.length?`<div class="mems">${p.mem.slice(0,3).map(m=>`<span>🧠 ${m.t}</span>`).join('')}</div>`:''}
function amorTab(){let h='';const p=s.partner;
 if(p){relInit(p,'par');const P0=PPERS[p.pers],S=SONHOS.find(x=>x[0]===p.sonho),b=(a,t,dis,c='alt')=>B(t,`parDo('${a}')`,dis||once('pd_'+a),c);
  h+=`<div class="card pcard"><div class="nrow">${face(p.face,74,'ring')}<div class="nb"><b style="font-size:18px">${esc(p.n)}</b><small>${p.stage==='casado'?'💍 Casad'+ao(p):p.stage==='noivo'?'💍 Noiv'+ao(p):'💑 Namorando'} · ${p.age} anos · ${p.job}</small><small>${P0.n} · ${moodM(p,p.mood)}${p.preg!=null?` · 🤰 ${p.preg} meses`:''}${p.laranja?' · 🤝 cúmplice':''}</small></div></div>
  ${bars([['❤️ Amor',p.rel,'#ff7ab6'],['🤝 Confiança',p.trust,'#4da3ff'],['😊 Humor',p.mood,'#ffc93c'],['😤 Ciúme',p.ciume,'#ff4d5e']])}
  <div class="opin"><b>💭 O que ${p.g==='f'?'ela':'ele'} pensa de ti</b>${opinion(p,'par').map(t=>`<span>• ${t}</span>`).join('')}</div>${memHtml(p)}
  <small>💡 ${P0.d}. ${p.sabe?(p.acc>=60?'Aceita teu corre.':'Sabe do corre e não curte.'):'Não sabe do teu corre.'} Sonho: ${S?S[1]:'—'}.</small>
  <div class="btns" style="margin-top:8px">${B('💬 Conversar','talkPartner()',once('pt_talk'))}${b('carinho','💋 Carinho')}${b('jantar',`🍽️ Jantar ${fmt(P(250))}`)}${b('cinema',`🎬 Cinema`)}${b('role',`🎉 Rolê`)}${b('familia','🏡 Almoço em família')}${b('dr','🗣️ DR')}</div>
  <h3 class="sh3">🎁 PRESENTES</h3><div class="chips">${Object.keys(GIFTS).map(k=>`<button class="chipb" onclick="parDo('gift','${k}')">${GIFTS[k][0]} ${fmt(P(GIFTS[k][1]))}</button>`).join('')}</div>
  <h3 class="sh3">✈️ VIAGENS</h3><div class="chips">${Object.keys(TRIPS).map(k=>`<button class="chipb" ${once('pd_trip')?'disabled':''} onclick="parDo('trip','${k}')">${TRIPS[k][0]} ${fmt(P(TRIPS[k][1]))}</button>`).join('')}</div>
  <h3 class="sh3">💞 FUTURO</h3><div class="btns">${p.stage==='namoro'?B('💍 Pedir em noivado','proposal()',p.rel<70||p.trust<45):''}${p.stage==='noivo'?B('💒 Casar','wedding()'):''}${p.liveIn?'':B('🏠 Morar junto',"parAct('morar')",s.house===0,'alt')}${B('👶 Ter um filho','tryBaby()',p.preg!=null||p.rel<65||once('pd_baby'),'alt')}${!p.sabe?B('🫣 Contar do corre','revealCrime()',0,'alt'):''}${p.sonho==='estudo'&&!p.fac?B(`🎓 Pagar a faculdade dela ${fmt(P(10800))}`,"parDo('fac')",0,'alt'):''}${B('💔 Terminar',"showEvent({title:'💔 Terminar?',face:s.partner.face,text:'Certeza?',choices:[{t:'💔 Terminar',fn:()=>breakUp()},{t:'Não'}]})",0,'red')}</div></div>`}
 else h+=`<div class="card"><h3>💘 SOLTEIR${s.face.g==='f'?'A':'O'}</h3><small>Conhece gente em rolê, paredão, praia, igreja, faculdade e no trampo. Manda mensagem, sai junto e quando a intimidade passar de 50 pede em namoro.</small></div>`;
 if(s.crushes.length){h+=`<div class="card"><h3>📱 PAQUERAS</h3>`;s.crushes.forEach(c=>{const r=Math.round(c.rel);h+=`<div class="npc"><div class="nrow">${face(c.face,50)}<div class="nb"><div class="hd"><b>${esc(c.n)}</b><small>conheceu ${c.where}</small></div>${bars([['🔥 Intimidade',r,'#ff7ab6']])}${c.hint?`<small>💡 curte mensagem ${c.sty==='engracado'?'engraçada':c.sty==='romantico'?'romântica':'direta'}</small>`:''}</div></div><div class="btns">${B('📱 Mensagem',`crushMsg('${c.id}')`,once('c_'+c.id+'_msg'),'alt')}${B(`🍹 Sair ${fmt(P(150))}`,`crushAct('${c.id}','sair')`,once('c_'+c.id+'_sair'),'alt')}${B('💘 Pedir em namoro',`crushAct('${c.id}','date')`,!!s.partner||r<50)}${B('🗑️',`crushAct('${c.id}','forget')`,0,'alt')}</div></div>`});h+='</div>'}
 if((s.exes||[]).length)h+=`<div class="card"><h3>📼 EX</h3><div class="chips">${s.exes.slice(-6).map(e=>`<div class="chipb">${face(e.face,26)}${esc(e.n)}</div>`).join('')}</div></div>`;
 return h}
function kidsTab(){if(!s.kids.length)return`<div class="card"><h3>👶 FILHOS</h3><small>Ainda sem filhos. Com namoro firme (amor 65+) dá pra tentar ter um bebê na aba ❤️ Amor.</small></div>`;
 return s.kids.map(k0=>{const k=kidInit(k0),ag=kidAge(k),b=(a,t,dis,c='alt')=>B(t,`kidDo('${k.id}','${a}')`,dis||(once('kd_'+k.id+a)&&!['escola','mesada','curso','herdeiro'].includes(a)),c),T=KTAL.find(t=>t[0]===k.tal);let acts='';
  if(k.guard==='mae'&&ag<18)acts+=b('visita','🚗 Visitar');
  if(ag<3)acts+=b('cuidar','🍼 Cuidar')+b('brincar','🧸 Brincar');
  else if(ag<12)acts+=b('conversa','💬 Conversar')+b('brincar','🧸 Brincar')+b('dever','📝 Dever de casa')+b('parque',`🎡 Parque ${fmt(P(150))}`)+b('futebol','⚽ Treino')+b('escola',k.esc==='particular'?'🏫 Voltar pra pública':`🏫 Escola particular ${fmt(P(1200))}/mês`)+b('curso',`🎯 Curso de ${strip(T[1])} ${fmt(P(2500))}`);
  else if(ag<18)acts+=b('conversa','💬 Conversar')+b('conselho','🧭 Conselho')+b('futebol','⚽ Treino')+b('escola',k.esc==='particular'?'🏫 Voltar pra pública':`🏫 Escola particular ${fmt(P(1200))}/mês`)+b('mesada',k.mesada?'💵 Cortar mesada':`💵 Mesada ${fmt(P(300))}/mês`)+b('curso',`🎯 Curso de ${strip(T[1])}`);
  else acts+=b('conversa','💬 Conversar')+(k.crime||s.bonde||s.bocas.length?(!k.crime?b('herdeiro','👑 Chamar pro corre',0,'red'):''):'');
  return`<div class="card kcard"><div class="nrow">${ag<3?'<div class="fc-av baby" style="width:64px;height:64px">👶</div>':face(k.face,64)}<div class="nb"><b style="font-size:16px">${esc(k.n)}</b><small>${kStage(ag)} · ${ag} ${ag===1?'ano':'anos'} · ${k.pers}${k.mae?` · filh${k.g==='f'?'a':'o'} de ${esc(k.mae)}`:''}</small><small>⭐ Talento: ${T[1]}${k.fut?` · 🎓 ${k.fut}`:k.crime?' · 🔫 no crime':''}${k.guard==='mae'?' · 🏠 mora com a mãe':''}</small></div></div>
  ${bars([['🤝 Relação',k.rel,'#4da3ff'],['😊 Felicidade',k.feliz,'#ffc93c'],...(ag>=6?[['📚 Escola',k.nota,'#3ddc84']]:[]),...(ag>=8?[['🧭 Caminho certo',k.cam,'#b67cff']]:[])])}
  ${ag>=8&&ag<18?`<small>${k.cam>=60?'🧭 Tá no caminho certo.':k.cam>=35?'⚠️ Tá balançando: o exemplo de casa pesa.':'🚨 Tá se envolvendo com o crime.'} Tempo contigo, escola boa e menos óleo ajudam.</small>`:''}
  <div class="btns" style="margin-top:8px">${acts}</div></div>`}).join('')}
function famTab(){let h=`<div class="card"><h3>👨‍👩‍👧 FAMÍLIA ${esc(s.sn).toUpperCase()}</h3>`;
 s.fam.forEach(f=>{if(f.dead){h+=`<div class="npc"><div class="nrow">${face(f.face,44,'dead')}<div class="nb"><b>${esc(f.n)}</b><small>${f.role} · 🕊️ faleceu</small></div></div></div>`;return}relInit(f,'fam');const r=Math.round(f.rel),par=['mae','pai','avo','tia'].includes(f.id),b=(a,t,dis,c='alt')=>B(t,`famAct('${f.id}','${a}')`,dis,c);
  h+=`<div class="npc"><div class="nrow">${face(f.face,54)}<div class="nb"><div class="hd"><b>${esc(f.n)}</b><small>${f.role}, ${f.age} anos</small></div>${bars([['❤️ Relação',r,r>=70?'#3ddc84':r>=35?'#ffc93c':'#ff4d5e'],['😊 Humor',f.mood||60,'#ffc93c']])}<small>${TRAITS[f.trait]||''} · 🎂 ${MESES[f.bday]}${f.crew?' · 👥 na tua equipe':''}</small></div></div>
  <div class="opin"><b>💭 Pensa de ti</b>${opinion(f,'fam').slice(0,2).map(t=>`<span>• ${t}</span>`).join('')||'<span>• De boa contigo.</span>'}</div>${memHtml(f)}
  <div class="btns">${B('💬 Conversar',`talkFam('${f.id}')`,once(`f_${f.id}_talk`))}${b('gift',`🎁 ${fmt(P(150))}`,s.cash<P(150))}${par?b('conselho','🙏 Bênção',once(`f_${f.id}_conselho`))+b('passeio','🛍️ Passear',once(`f_${f.id}_passeio`))+b('grana','💸 Pedir grana',once(`f_${f.id}_grana`)||f.rel<50):''}${f.age<18?b('estudo',`📚 Reforço`,once(`f_${f.id}_estudo`)):''}${b('ajuda',`💸 Ajudar ${fmt(P(500))}`,s.cash<P(500))}${b('briga','😡 Discutir')}</div></div>`});
 return h+(s.paiSumido&&!s.paiVolta?'<div class="lockc">👤 Teu pai sumiu quando tu era criança.</div>':'')+'</div>'}
function agendaCard(){const L=[],p=s.partner;
 if(p){relInit(p,'par');if(!attn(p))L.push(`💑 ${p.n} tá sem atenção esse mês`);if(s.month%12===p.bday)L.push(`🎂 Aniversário de ${p.n} esse mês`);if(p.preg!=null)L.push(`🤰 ${p.n} grávida de ${p.preg} meses`);if(p.ult)L.push(`⏳ Ultimato de ${p.n}: até ${MESES[p.ult%12]}`)}
 s.fam.forEach(f=>{if(!f.dead&&f.bday!=null&&s.month%12===f.bday)L.push(`🎂 Aniversário de ${f.n} (${f.role})`)});
 s.kids.forEach(k=>{if(k._ki&&k.tv!==s.month&&kidAge(k)<18)L.push(`👶 ${k.n} quer tua atenção`)});
 return L.length?`<div class="card agenda"><h3>📅 AGENDA DO MÊS</h3>${L.slice(0,6).map(t=>`<div>${t}</div>`).join('')}</div>`:''}
// ---------- NPCs com fala ----------
function npcLine(id){const n=s.npcs[id];if(!n)return'';const r=n.rel;
 const L={biel:[s.prison?'"Tô segurando as pontas aqui fora, irmão."':s.heat>60?'"Mano, tu tá muito visado. Dá uma segurada."':s.partner?`"E aí, como tá com ${s.partner.n}?"`:'"Bora num rolê sábado?"'],
  galego:[r>=70?'"Pra tu tem desconto sempre, parceiro."':'"Tem material novo chegando, cola aqui."'],paraguaio:[s.fab?'"Ouvi dizer que tu tá produzindo… cuidado com a concorrência."':'"Quer lote grande? Faço preço."'],
  sgt:[s.arrego?'"Teu arrego tá em dia, pode ficar tranquilo."':s.heat>50?'"Tão de olho em tu lá no batalhão."':'"Tudo na paz por aqui."'],delegado:[s.pol.inv>60?'"Eu sei o que tu faz. Questão de tempo."':'"Tô de olho em tu, garoto."'],
  adv:[s.pol.inv>50?'"Tua investigação tá crescendo. Vamos conversar."':'"Qualquer coisa, me liga antes de falar com polícia."'],dalva:[s.health<50?'"Menino, tu tá acabado. Deixa eu cuidar disso."':'"Tá se cuidando direitinho?"'],
  cabeca:[car()?`"Esse teu ${car().n} tá pedindo uma tunada."`:'"Quando comprar carro, traz aqui."'],nando:['"Senta aí, a primeira é por conta da casa."'],pastor:[s.heat>40?'"Meu filho, ainda dá tempo de mudar."':'"Te espero no culto domingo."'],
  marcos:[s.heat>50?'"Teu nome tá rodando na redação…"':'"Tô atrás de uma matéria boa."'],playboy:[r<0?'"Tu ainda vai me pagar."':'"Sem treta, cada um no seu canto."'],barbosa:[s.agi.debt>0?`"Tu me deve ${fmt(s.agi.debt)}. Não esquece."`:'"Precisando, sabe onde me achar."']};
 return(L[id]||[''])[0]}

// ===== v16: VIDA REAL — pessoas, vida própria, amante, traição, rolê =====
const SN2=dados_pessoas.SN2;
const CITIES=dados_cidade.CITIES;
const JOBS2=dados_pessoas.JOBS2;
const hearts=r=>'❤️'.repeat(Math.max(0,Math.round(r/20)))+'🤍'.repeat(5-Math.max(0,Math.round(r/20)));
const life=p=>{p.life=p.life||{city:'Recife',st:p.married?'casado':'solteiro',job:p.job&&typeof p.job==='string'?p.job:null,kids:0};return p.life};
function pushNews(p,t,e){const it={m:s.month,n:p.n,t,e:e||'📰',f:p.face};(s.news2=s.news2||[]).unshift(it);if(s.news2.length>80)s.news2.length=80;p.news=p.news||[];p.news.unshift({m:s.month,t});if(p.news.length>6)p.news.length=6}
function mkPerson(where,g){g=g||(s.pref==='m'?'m':s.pref==='f'?'f':(Math.random()<.5?'m':'f'));const n=pick(g==='m'?MN:FN);return{id:'pp'+s.uid++,n,g,age:Math.max(18,s.age+ri(-5,6)),face:mkFace('pp'+n+Math.random(),{g,acc:Math.random()<.4?[pick(['earring','chain','glasses','cap','shades'])]:[]}),pers:pick(Object.keys(PPERS)),rel:ri(8,22),int:ri(0,15),where,job:pick(JOBS2)}}
// ---------- vida própria dos NPCs ----------
const LEV=[
 {w:6,c:(p,L)=>!L.job&&p.age>=17&&p.age<60&&!L.crime,r:(p,L)=>{L.job=pick(JOBS2);return[`arrumou trampo de ${L.job}`,'💼']}},
 {w:3,c:(p,L)=>L.job,r:(p,L)=>{const j=L.job;L.job=null;return[`foi demitid${ao(p)} do trampo de ${j}`,'📉',p.rel>=40&&{title:`📉 ${p.n} foi demitid${ao(p)}`,face:p.face,text:`<div class="speech">"${pick(['Mandaram eu embora do nada… tô desesperad'+ao(p)+'.','Perdi o emprego. Não sei como vou pagar as contas.'])}"</div>`,choices:[{t:`💸 Ajudar com ${fmt(P(1500))}`,disabled:avail()<P(1500),fn:()=>{payAny(P(1500));p.rel=clamp(p.rel+10);remember(p,'tu ajudou quando el'+ao(p)+' perdeu o emprego')}},{t:'🤝 Arrumar vaga na tua equipe',fn:()=>joinCrewFrom(p)},{t:'🙁 "Vai aparecer coisa melhor"',fn:()=>{p.rel=clamp(p.rel+1)}}]}]}},
 {w:3,c:(p,L)=>L.job,r:(p,L)=>[`foi promovid${ao(p)} no trampo`,'📈']},
 {w:3,c:(p,L)=>L.city==='Recife'&&p.age>=18&&p.age<55,r:(p,L)=>{L.city=pick(CITIES);return[`se mudou pra ${L.city}`,'🧳',p.rel>=50&&{title:`🧳 ${p.n} vai se mudar`,face:p.face,text:`<div class="speech">"Consegui uma chance em ${L.city}. Vou embora mês que vem…"</div>`,choices:[{t:'🫂 "Vai com Deus, vou sentir tua falta"',fn:()=>{p.rel=clamp(p.rel+6);remember(p,'tu apoiou a mudança')}},{t:`💸 Ajudar com a passagem (${fmt(P(800))})`,fn:()=>{payAny(P(800));p.rel=clamp(p.rel+10)}},{t:'😒 "Vai e esquece da gente"',fn:()=>{p.rel=clamp(p.rel-10);remember(p,'tu foi seco quando el'+ao(p)+' se mudou')}}]}]}},
 {w:2,c:(p,L)=>L.city!=='Recife',r:(p,L)=>{const c=L.city;L.city='Recife';return[`voltou de ${c} pra Recife`,'🏠']}},
 {w:3,c:(p,L)=>L.job&&!L.crime,r:(p,L)=>[`viajou pra ${pick(['Porto de Galinhas','Maceió','Gramado','Noronha','Salvador'])}`,'✈️']},
 {w:4,c:(p,L)=>L.st==='solteiro'&&p.age>=16,r:(p,L)=>{L.st='namorando';L.par=pick(p.g==='m'?FN:MN);return[`começou a namorar ${L.par}`,'💑']}},
 {w:2,c:(p,L)=>L.st==='namorando'&&p.age>=20,r:(p,L)=>{L.st='casado';return[`casou com ${L.par}`,'💒',p.rel>=35&&{title:`💌 Convite de casamento`,face:p.face,text:`${p.n} vai casar com ${L.par} e te chamou.`,choices:[{t:`🎁 Ir e dar presente (${fmt(P(500))})`,fn:()=>{payAny(P(500));p.rel=clamp(p.rel+10);s.happy=clamp(s.happy+5);if(Math.random()<.3)meet('no casamento de '+p.n)}},{t:'🙅 Não ir',fn:()=>{p.rel=clamp(p.rel-8);remember(p,'tu não foi no casamento del'+ao(p))}}]}]}},
 {w:2,c:(p,L)=>L.st==='namorando'||L.st==='casado',r:(p,L)=>{const x=L.par;L.st='solteiro';L.par=null;return[`terminou com ${x}${Math.random()<.4?' (teve traição no meio)':''}`,'💔']}},
 {w:2,c:(p,L)=>(L.st==='namorando'||L.st==='casado')&&p.age>=18&&p.age<44,r:(p,L)=>{L.kids=(L.kids||0)+1;return[`teve um bebê com ${L.par}`,'👶',p.rel>=55&&{title:`👶 Quer ser padrinho/madrinha?`,face:p.face,text:`<div class="speech">"Nasceu! Quero que tu seja padrinho/madrinha."</div>`,choices:[{t:'🥹 Aceitar',fn:()=>{p.rel=clamp(p.rel+12);payAny(P(300));remember(p,'tu virou padrinho/madrinha do filho del'+ao(p))}},{t:'😅 "Não levo jeito"',fn:()=>{p.rel=clamp(p.rel-4)}}]}]}},
 {w:2,c:(p,L)=>!L.sick&&p.age>=12,r:(p,L)=>{L.sick=s.month+ri(2,5);return[pick(['tá internad'+ao(p)+' com pneumonia','descobriu um problema no coração','quebrou a perna','tá com depressão']),'🤒',p.rel>=40&&{title:`🤒 ${p.n} tá doente`,face:p.face,text:'O tratamento particular é caro.',choices:[{t:`🏥 Pagar o tratamento (${fmt(P(3500))})`,disabled:avail()<P(3500),fn:()=>{payAny(P(3500));L.sick=0;p.rel=clamp(p.rel+15);remember(p,'tu pagou o tratamento del'+ao(p))}},{t:'🙏 Visitar no hospital',fn:()=>{p.rel=clamp(p.rel+6)}},{t:'🙈 Não dá agora',fn:()=>{p.rel=clamp(p.rel-6)}}]}]}},
 {w:3,c:(p,L)=>L.sick&&L.sick<=s.month,r:(p,L)=>{L.sick=0;return['se recuperou e tá bem','💪']}},
 {w:2,c:(p,L)=>!L.crime&&p.age>=15&&p.age<40&&(p.trait==='encrenqueiro'||p.acc>=60||Math.random()<.3),r:(p,L)=>{L.crime=1;const g=pick(liveGangs())||'CM';L.gang=g;return[`entrou pro crime na ${GANGS[g]?GANGS[g].s:g}`,'🔫',p.rel>=30&&{title:`🔫 ${p.n} entrou pro crime`,face:p.face,text:`<div class="speech">"Tô correndo com a ${GANGS[g]?GANGS[g].n:g} agora. O dinheiro é bom."</div>`,choices:[{t:'🛑 "Sai dessa enquanto dá"',fn:()=>{if(Math.random()<.4){L.crime=0;p.rel=clamp(p.rel+8);pushNews(p,'largou o crime depois da tua conversa','🕊️')}else p.rel=clamp(p.rel-3)}},{t:'👑 "Vem correr comigo então"',fn:()=>joinCrewFrom(p)},{t:'🤷 "Tu que sabe"'}]}]}},
 {w:3,c:(p,L)=>L.crime&&!L.preso,r:(p,L)=>{L.preso=s.month+ri(6,30);return[`foi pres${ao(p)} numa operação`,'⛓️',p.rel>=35&&{title:`⛓️ ${p.n} foi pres${ao(p)}`,face:p.face,text:'Tá na delegacia. Advogado bom tira em poucos meses.',choices:[{t:`⚖️ Pagar advogado (${fmt(P(8000))})`,disabled:avail()<P(8000),fn:()=>{payAny(P(8000));L.preso=s.month+ri(1,3);p.rel=clamp(p.rel+15);remember(p,'tu tirou el'+ao(p)+' da cadeia')}},{t:'📦 Mandar jumbo na cadeia',fn:()=>{payAny(P(300));p.rel=clamp(p.rel+5)}},{t:'🤐 Ficar longe',fn:()=>{p.rel=clamp(p.rel-8)}}]}]}},
 {w:4,c:(p,L)=>L.preso&&L.preso<=s.month,r:(p,L)=>{L.preso=0;return['saiu da cadeia','🚪']}},
 {w:1,c:(p,L)=>L.crime&&!L.preso&&p.age<45,r:(p,L)=>{p.dead=true;return['morreu numa troca de tiro','🕊️',{title:`🕊️ ${p.n} morreu`,face:p.face,text:'Morreu numa troca de tiro na comunidade.',choices:[{t:`🕯️ Pagar o enterro (${fmt(P(4000))})`,fn:()=>{payAny(P(4000));s.happy=clamp(s.happy-15)}},{t:'😔 Ir no velório',fn:()=>{s.happy=clamp(s.happy-15)}}]}]}},
 {w:2,c:(p,L)=>p.age>=18,r:(p,L)=>{const v=P(ri(5,30)*1000);return[`ganhou ${fmt(v)} numa raspadinha`,'🍀',p.rel>=70&&Math.random()<.5&&{title:`🍀 ${p.n} ganhou um dinheiro`,face:p.face,text:`<div class="speech">"Ganhei na raspadinha! Toma uma parte, tu sempre me ajudou."</div>`,choices:[{t:'🥹 Aceitar',fn:()=>{s.cash+=Math.round(v*.2)}},{t:'🙅 "Fica pra tu"',fn:()=>{p.rel=clamp(p.rel+6)}}]}]}},
 {w:2,c:(p,L)=>p.age>=18&&!L.div,r:(p,L)=>{L.div=P(ri(3,12)*1000);return[`tá devendo ${fmt(L.div)} pra agiota`,'💀',p.rel>=40&&{title:`💀 ${p.n} tá devendo agiota`,face:p.face,text:`<div class="speech">"Tão me ameaçando… é ${fmt(L.div)}. Me ajuda?"</div>`,choices:[{t:`💸 Pagar a dívida (${fmt(L.div)})`,disabled:avail()<L.div,fn:()=>{payAny(L.div);L.div=0;p.rel=clamp(p.rel+18);remember(p,'tu pagou a dívida del'+ao(p)+' com o agiota')}},{lethal:1,t:'🔫 Ir lá "conversar" com o agiota',fn:()=>startCombat({title:'💀 Cobrança do agiota',lethal:1,enemies:[thug(2),thug(3)],onWin:()=>{L.div=0;p.rel=clamp(p.rel+20);gainRep(4)}})},{t:'😬 "Te vira"',fn:()=>{p.rel=clamp(p.rel-12);remember(p,'tu deu as costas quando el'+ao(p)+' tava devendo')}}]}]}},
 {w:2,c:(p,L)=>!L.church,r:(p,L)=>{L.church=1;return['virou crente e agora vive na igreja','⛪']}},
 {w:2,c:(p,L)=>p.age>=17&&p.age<35&&!L.fac,r:(p,L)=>{L.fac=1;return[`se formou em ${pick(['Enfermagem','Direito','Administração','Pedagogia','Engenharia'])}`,'🎓']}},
 {w:2,c:(p,L)=>p.age>=18,r:(p,L)=>[`comprou ${pick(['uma moto','um carro usado','um carro zero'])}`,'🚗']},
 {w:3,c:(p,L)=>p.rel<35,r:(p,L)=>[`anda falando mal de tu pela rua`,'🗣️',{title:`🗣️ Fofoca`,face:p.face,text:`Te contaram que ${p.n} anda dizendo que tu é ${pick(['metido','falso','mão de vaca','vacilão'])}.`,choices:[{t:'😤 Tirar satisfação',fn:()=>{if(Math.random()<.5){p.rel=clamp(p.rel+5);log(`🗣️ Desenrolou com ${p.n}.`)}else{p.rel=clamp(p.rel-10);log(`🥊 Bateu boca feio com ${p.n}.`)}}},{t:'🤷 Ignorar'}]}]}];
function lifeTick(p,kind){if(!p||p.dead)return null;const L=life(p);const ok=LEV.filter(e=>{try{return e.c(p,L)}catch(x){return false}});if(!ok.length)return null;let t=ok.reduce((a,e)=>a+e.w,0),x=Math.random()*t;let ev=ok[0];for(const e of ok){x-=e.w;if(x<=0){ev=e;break}}const r=ev.r(p,L);if(!r)return null;pushNews(p,r[0],r[1]);return r[2]||null}
function monthlyLives(prison){const asks=[];const all=[...s.fam.filter(f=>!f.dead&&f.age>=12).map(p=>[p,'fam']),...(s.friends||[]).map(p=>[p,'fr']),...(s.exes||[]).filter(e=>e.n).slice(-4).map(p=>[p,'ex']),...s.kids.filter(k=>k._ki&&kidAge(k)>=18).map(p=>[p,'kid'])];
 all.forEach(([p,k])=>{if(p.age==null)p.age=s.age;if(Math.random()<.06){const a=lifeTick(p,k);if(a)asks.push([p,a])}});
 if(asks.length&&!prison){asks.sort((a,b)=>b[0].rel-a[0].rel);showEvent(asks[0][1])}
 (s.friends||[]).forEach(f=>{f.rel=clamp(f.rel-.5);if(s.month%12===0)f.age++});(s.exes||[]).forEach(e=>{if(s.month%12===0&&e.age)e.age++})}
function joinCrewFrom(p){if(s.crew.length>=crewMax())return toast('Equipe cheia');s.crew.push({id:'m'+s.uid++,n:p.n,face:p.face,role:'soldado',loc:'livre',loy:Math.max(60,p.rel),skill:2,aim:5,str:6,sales:5,tr:'🫂 Conhecido',trd:'veio da tua vida pessoal',m:0,w:0,v:0,kits:0,hp:100,kills:0,fights:0});life(p).crime=1;p.crew=1;log(`🤝 ${p.n} entrou na tua equipe.`);save();render()}
// ---------- AMANTE ----------
function newAmante(c){s.amante={...c,rel:Math.max(45,c.rel||50),mood:70,trust:50,mem:[],_ri:1,enc:0,m:0,pers:c.pers||pick(Object.keys(PPERS)),bday:ri(0,11)};s.crushes=(s.crushes||[]).filter(x=>x.id!==c.id);log(`🤫 Começou um caso escondido com ${c.n}.`);save();render()}
function amDo(a){const m=s.amante;if(!m)return;const k='am_'+a;if(['enc','hotel','msg'].includes(a)&&once(k))return toast('Já fez isso esse mês');
 switch(a){case'msg':m.rel=clamp(m.rel+3);m.enc+=.3;log(`📱 Trocou mensagem escondido com ${m.n}.`);break;
  case'enc':if(avail()<P(150))return;payAny(P(150));m.rel=clamp(m.rel+7);m.enc+=1;s.happy=clamp(s.happy+5);log(`🤫 Encontro escondido com ${m.n}.`);break;
  case'hotel':if(avail()<P(600))return toast(liso());payAny(P(600));m.rel=clamp(m.rel+12);m.enc+=1.5;s.happy=clamp(s.happy+8);log(`🏨 Noite num hotel com ${m.n}.`);break;
  case'gift':if(avail()<P(1500))return toast(liso());payAny(P(1500));m.rel=clamp(m.rel+10);log(`🎁 Deu presente pra ${m.n}.`);break;
  case'trip':if(avail()<P(5000))return toast(liso());payAny(P(5000));m.rel=clamp(m.rel+18);m.enc+=2.5;log(`✈️ Viajou escondido com ${m.n} ("viagem de trabalho").`);break;
  case'assumir':{const old=s.partner;if(old)breakUp(`tu largou ${old.g==='f'?'ela':'ele'} pra ficar com ${m.n}`);s.partner={...m,rel:Math.max(55,m.rel),married:false,liveIn:false,m:0,stage:'namoro',_ri:0};relInit(s.partner,'par');s.amante=null;log(`💑 Assumiu ${m.n} como namorad${ao(m)}.`);feed(`💬 Todo mundo comentando: ${s.name} largou tudo por ${m.n}.`);sheetFn=null;break}
  case'fim':s.amante=null;log(`🚪 Terminou o caso com ${m.n}.`);if(m.rel>60&&Math.random()<.35)setTimeout(()=>{if(s&&s.partner)showEvent({title:`😈 ${m.n} não aceitou o fim`,face:m.face,text:`<div class="speech">"Se tu me largar, eu conto tudo pra ${s.partner?s.partner.n:'tua família'}."</div>`,choices:[{t:`💸 Pagar pra ficar calad${ao(m)} (${fmt(P(8000))})`,fn:()=>payAny(P(8000))},{t:'😤 "Conta, ninguém vai acreditar"',fn:()=>{if(Math.random()<.6)caught(m)}}]})},0);sheetFn=null;break}
 if(['enc','hotel','msg'].includes(a))mark(k);save();render()}
function caught(m){const p=s.partner;if(!p)return;relInit(p,'par');m=m||s.amante||{n:'outra pessoa'};
 showEvent({title:`💥 ${p.n} descobriu tudo`,face:p.face,text:`<div class="speech">"${pick([`Eu vi as mensagens com ${m.n}. Quanto tempo isso tá rolando?`,`Uma amiga me mandou foto tua com ${m.n}. Explica.`,`${m.n} me mandou mensagem contando tudo!`])}"</div>`,choices:[
  {t:'🤥 Negar até o fim',fn:()=>{if(Math.random()<p.trust/180){p.trust=clamp(p.trust-15);log(`🤥 ${p.n} engoliu a mentira… por enquanto.`)}else{p.rel=clamp(p.rel-25);p.trust=5;remember(p,`tu mentiu na cara del${p.g==='f'?'a':'e'} sobre ${m.n}`);if(p.rel<40)breakUp('traição')}}},
  {t:'😭 Confessar e pedir perdão',fn:()=>{const f=Math.random()<.25+p.rel/250+(PPERS[p.pers].d.includes('paz')?.1:0);if(f){p.trust=clamp(p.trust-30);p.rel=clamp(p.rel-15);p.mood=15;remember(p,`te perdoou pela traição com ${m.n}`);s.amante=null;log(`🙏 ${p.n} te perdoou, mas a confiança tá no chão.`)}else breakUp('traição')}},
  {t:'😈 "É isso mesmo, e daí?"',fn:()=>{breakUp('traição sem vergonha');s.fam.forEach(f=>{if(!f.dead)f.rel=clamp(f.rel-6)});log('🗣️ Tua família ficou sabendo da traição.')}}]})}
function monthlyAmante(){const m=s.amante;if(!m)return;m.m++;m.rel=clamp(m.rel-(m.enc?0:4));const p=s.partner;
 if(p){relInit(p,'par');const ch=.04+m.enc*.035+(p.ciume||30)/900-(p.trust>70?.02:0);if(Math.random()<ch){caught(m)}
  else if(m.m>=4&&Math.random()<.18)showEvent({title:`😤 ${m.n} cansou de ser segund${ao(m)}`,face:m.face,text:`<div class="speech">"${pick([`Até quando eu vou ser tua segunda opção? Larga ${p.n} ou acabou.`,`Eu vi tu postando foto com ${p.n}. Doeu.`,`Tu disse que ia largar ${p.g==='f'?'ela':'ele'}. Mentiroso.`])}"</div>`,choices:[{t:`💑 Largar ${p.n} e assumir ${m.n}`,fn:()=>amDo('assumir')},{t:'🙏 "Me dá mais um tempo"',fn:()=>{m.rel=clamp(m.rel-8)}},{t:'🚪 Terminar o caso',fn:()=>amDo('fim')}]})}
 if(s.amante&&m.rel<15){log(`🚪 ${m.n} sumiu e terminou o caso.`);s.amante=null}if(s.amante)m.enc=0}
// ---------- TRAIÇÃO DO PARCEIRO ----------
function monthlyCheat(){const p=s.partner;if(!p)return;relInit(p,'par');
 if(!p.cheat){const pr=(p.rel<45?.03:0)+(p.mood<35?.03:0)+(['festeira','ambiciosa'].includes(p.pers)?.01:0)+(p.trust<30?.02:0)+.003;if(Math.random()<pr){p.cheat=1;p.cheatW=pick(p.g==='f'?MN:FN);p.clues=0}return}
 if(Math.random()<.3){p.clues=(p.clues||0)+1;const C=[`${p.n} chegou tarde cheirando a perfume que não é teu.`,`${p.n} mudou a senha do celular.`,`Teu amigo disse que viu ${p.n} num carro com ${p.cheatW}.`,`${p.n} vive dizendo que vai "na casa da amiga".`,`Chegou mensagem no celular de ${p.n}: "${p.cheatW}: ontem foi bom 😏"`];
  showEvent({title:'🤨 Tem alguma coisa errada',face:p.face,text:pick(C),choices:[{t:'🕵️ Investigar (espiar o celular)',fn:()=>spyPhone()},{t:'🗣️ Perguntar na cara',fn:()=>{if(Math.random()<.5)confirmCheat();else{p.trust=clamp(p.trust-5);log(`🤥 ${p.n} negou tudo, mas ficou nervos${ao(p)}.`)}}},{t:'🙈 Fingir que não viu'}]})}}
function spyPhone(){const p=s.partner;if(!p)return;relInit(p,'par');if(once('spy'))return toast('Já mexeu no celular esse mês');mark('spy');
 if(Math.random()<.25){p.trust=clamp(p.trust-12);p.rel=clamp(p.rel-6);remember(p,'pegou tu mexendo no celular del'+(p.g==='f'?'a':'e'));showEvent({title:'📱 Te pegaram no flagra',face:p.face,text:`<div class="speech">"Tá mexendo no MEU celular?! Que falta de respeito!"</div>`,choices:[{t:'😳 "Foi mal…"'}]});return}
 if(p.cheat)confirmCheat();else{log(`📱 Olhou o celular de ${p.n} escondido: nada de errado.`);toast('Nada suspeito')}save();render()}
function confirmCheat(){const p=s.partner;if(!p)return;
 showEvent({title:`💔 Gaia: ${p.n} tá te traindo`,face:p.face,text:`É com <b>${p.cheatW}</b>.<div class="speech">"${pick(['Tu nunca tava presente! Eu me senti sozinh'+ao(p)+'.','Foi só uma vez… juro.','E tu acha que eu não sei das tuas coisas?'])}"</div>`,choices:[
  {t:'💔 Terminar na hora',fn:()=>breakUp('te traiu com '+p.cheatW)},
  {t:'🙏 Perdoar',fn:()=>{p.cheat=0;p.trust=clamp(p.trust+5);p.rel=clamp(p.rel-10);s.happy=clamp(s.happy-15);remember(p,'tu perdoou a traição del'+(p.g==='f'?'a':'e'))}},
  {lethal:1,t:`👊 Ir atrás de ${p.cheatW}`,fn:()=>startCombat({title:`👊 Acertando as contas com ${p.cheatW}`,enemies:[thug(2)],onWin:()=>{p.cheat=0;gainRep(2);s.heat=clamp(s.heat+5);log(`👊 Deu um corretivo em ${p.cheatW}.`)}})},
  {t:'😈 Trair de volta',fn:()=>{const c=mkPerson('na vingança');newAmante(c);p.cheat=0}}]})}
// ---------- ações extras do casal ----------
const CPL={massagem:['💆 Massagem',0,5,'carinho'],cozinhar:['🍳 Cozinhar juntos',P0=>P0(80),6,'jantar'],serie:['📺 Maratona de série',0,4,'cinema'],praia:['🏖️ Praia',P0=>P0(60),7,'role'],academia:['🏋️ Treinar juntos',0,4,'role'],igreja:['⛪ Culto juntos',0,6,'familia'],noite:['🌙 Noite romântica',P0=>P0(400),12,'carinho'],cafe:['🥐 Café na cama',P0=>P0(50),6,'carinho'],flores:['💐 Flores no trampo',P0=>P0(200),9,'carinho'],show:['🎤 Show no Marco Zero',P0=>P0(350),9,'role']};
function cplDo(a){if(!s.partner)return;const p=relInit(s.partner,'par'),C=CPL[a];if(once('cp_'+a))return toast('Já fizeram isso esse mês');const c=C[1]?C[1](P):0;if(avail()<c)return toast(liso());payAny(c);mark('cp_'+a);const like=PPERS[p.pers].likes.includes(C[3])||(a==='igreja'&&p.pers==='religiosa');p.rel=clamp(p.rel+C[2]*(like?1.5:1)*.7);p.mood=clamp(p.mood+C[2]*(like?1.5:1));p.attM=s.month;s.happy=clamp(s.happy+3);log(`${C[0].split(' ')[0]} ${C[0].split(' ').slice(1).join(' ')} com ${p.n}${like?' — el'+(p.g==='f'?'a':'e')+' amou!':'.'}`);save();render()}
function meanDo(a){if(!s.partner)return;const p=relInit(s.partner,'par');if(once('mn_'+a))return;mark('mn_'+a);
 const L={xingar:[`🗯️ Tu xingou ${p.n} na frente dos outros.`,-14,-25,'tu xingou el'+(p.g==='f'?'a':'e')+' na frente de todo mundo'],ignorar:[`🙄 Passou o mês ignorando ${p.n}.`,-6,-15,null],ciume:[`😏 Provocou ciúme em ${p.n} de propósito.`,-4,-10,'tu provocou ciúme de propósito'],proibir:[`🚫 Proibiu ${p.n} de sair com as amigas.`,p.pers==='ciumenta'?2:-8,-12,'tu proibiu el'+(p.g==='f'?'a':'e')+' de sair'],desculpa:[`🙏 Pediu desculpa pra ${p.n} de coração.`,6,12,null]}[a];
 p.rel=clamp(p.rel+L[1]);p.mood=clamp(p.mood+L[2]);if(a==='ciume')p.ciume=clamp(p.ciume+8);if(L[3])remember(p,L[3]);log(L[0]);
 if(a==='xingar'&&Math.random()<.35)showEvent({title:`😡 ${p.n} revidou`,face:p.face,text:`<div class="speech">"${pick(['Tu é um lixo. Não sei o que eu vi em tu.','Fala assim comigo de novo e tu vai ver.','Vou pra casa da minha mãe!'])}"</div>`,choices:[{t:'🙏 Pedir desculpa',fn:()=>{p.mood=clamp(p.mood+8)}},{t:'😤 Bater a porta e sair',fn:()=>{p.rel=clamp(p.rel-6)}}]});
 save();render()}
// ---------- ROLÊ ----------
const ROLES2=dados_pessoas.ROLES2;
const HOOK=dados_pessoas.HOOK;
function doRole(k){const R=ROLES2[k];if((s.roleN||0)>=2&&s.roleM===s.month)return toast('Já deu 2 rolês esse mês');if(avail()<P(R[1]))return toast(liso());payAny(P(R[1]));if(s.roleM!==s.month){s.roleM=s.month;s.roleN=0}s.roleN++;s.happy=clamp(s.happy+6);
 const n=ri(2,4),ppl=Array.from({length:n},()=>{const p=mkPerson(R[0].slice(R[0].indexOf(' ')+1).toLowerCase().replace(/^(.)/,c=>c)),g=p.g;p.hook=pick(HOOK[k]);p.where='no '+R[0].split(' ').slice(1).join(' ');return p});
 s.roleNow={k,m:s.month,ppl,ev:null};
 const p=s.partner;if(p&&!s.roleCasal){relInit(p,'par');if(p.ciume>55){p.mood=clamp(p.mood-6);if(Math.random()<.3)remember(p,'tu saiu pro rolê sem el'+(p.g==='f'?'a':'e'))}}
 if(Math.random()<.35){const E=[{title:'🥊 Confusão no rolê',text:'Um cara esbarrou em tu e veio tirar satisfação.',choices:[{t:'🤝 Desenrolar',fn:()=>{gainRep(.5)}},{lethal:0,t:'👊 Partir pra cima',fn:()=>startCombat({title:'🥊 Briga no rolê',enemies:[thug(1)],onWin:()=>gainRep(2)})}]},...((s.exes||[]).length?[{title:`😬 Encontrou ${s.exes[s.exes.length-1].n}`,face:s.exes[s.exes.length-1].face,text:'Tua ex tava lá e veio falar contigo.',choices:[{t:'😊 Conversar numa boa',fn:()=>{s.happy=clamp(s.happy+3)}},{t:'🔥 Rolar uma recaída',fn:()=>{const e=s.exes[s.exes.length-1];if(s.partner)newAmante({...mkPerson('recaída'),n:e.n,face:e.face,g:e.g||'f'});else s.crushes.push({...mkPerson('recaída'),n:e.n,face:e.face,rel:50})}},{t:'🙈 Fingir que não viu'}]}]:[]),{title:'🍀 Rolê massa',text:'A noite foi perfeita: música boa e geral animada.',choices:[{t:'😄 Valeu a pena',fn:()=>{s.happy=clamp(s.happy+6)}}]},{title:'💊 Proposta no rolê',text:'Uma galera perguntou se tu tinha alguma coisa pra vender.',choices:[{t:'💰 Vender o que tem na mochila',fn:()=>{let g=0;PRODUCTS.forEach(pp=>{const q=Math.min(s.inv[pp.id]||0,25);if(q){g+=Math.round(q*mid(pp.id)*1.5);remInv(pp.id,q)}});s.cash+=g;s.heat=clamp(s.heat+5);log(g?`💰 Vendeu no rolê por ${fmt(g)}.`:'🎒 Tava sem nada.')}},{t:'🙅 Hoje não'}]}];showEvent(pick(E))}
 log(`${R[0].split(' ')[0]} Foi pro rolê: ${R[0].split(' ').slice(1).join(' ')}.`);save();render()}
function roleAct(id,a){const R=s.roleNow;if(!R||R.m!==s.month)return;const p=R.ppl.find(x=>x.id===id);if(!p)return;const P0=PPERS[p.pers];
 if(a==='papo'){if(p.talk)return;showEvent({title:`😏 Puxar papo com ${p.n}`,face:p.face,text:`<div class="speech">${p.hook}</div><small>${P0.n}</small>`,choices:[['😂 Zoeira','festeira bandida'],['🌹 Elogio','carinhosa religiosa tranquila'],['😎 Direto ao ponto','ambiciosa ciumenta'],['🤓 Papo cabeça','estudiosa tranquila'],['😈 Cantada barata','bandida']].map(([t,lk])=>({t,fn:()=>{p.talk=1;const hit=lk.includes(p.pers),bad=t.includes('barata')&&!hit;p.int=clamp(p.int+(hit?35:bad?-20:12));p.rel=clamp(p.rel+(hit?10:3));toast(hit?'😍 Rolou química!':bad?'🙄 Levou um fora':'🙂 Conversa ok');save();render()}}))});return}
 if(a==='bebida'){if(p.drink)return;if(avail()<P(30))return;payAny(P(30));p.drink=1;p.int=clamp(p.int+12)}
 if(a==='zap'){if(p.int<30)return toast(`${p.n} não quis passar o zap`);s.crushes=s.crushes||[];if(s.crushes.length>=5)return toast('Muitas paqueras já');s.crushes.push({id:'cr'+s.uid++,n:p.n,g:p.g,rel:Math.max(25,p.int),where:p.where,age:p.age,face:p.face,pers:p.pers});R.ppl=R.ppl.filter(x=>x!==p);log(`📱 Pegou o zap de ${p.n}.`)}
 if(a==='amigo'){s.friends=s.friends||[];if(s.friends.length>=8)return toast('Muitos amigos já');s.friends.push({id:'fr'+s.uid++,n:p.n,g:p.g,rel:35,age:p.age,face:p.face,pers:p.pers,job:p.job,where:p.where,life:{city:'Recife',st:'solteiro',job:p.job,kids:0}});R.ppl=R.ppl.filter(x=>x!==p);log(`🤝 Fez amizade com ${p.n}.`)}
 if(a==='ficar'){if(p.int<55)return toast(`${p.n} não tá nessa vibe ainda`);R.ppl=R.ppl.filter(x=>x!==p);s.happy=clamp(s.happy+8);if(s.partner){if(!s.amante){newAmante({...p,rel:55})}else log(`💋 Ficou com ${p.n} no rolê. Ninguém precisa saber…`);if(Math.random()<.2)caught({n:p.n})}else{s.crushes=s.crushes||[];s.crushes.push({id:'cr'+s.uid++,n:p.n,g:p.g,rel:55,where:p.where,age:p.age,face:p.face,pers:p.pers});log(`💋 Ficou com ${p.n} no rolê.`)}}
 save();render()}
function roleTab(){const R=s.roleNow&&s.roleNow.m===s.month?s.roleNow:null,left=2-(s.roleM===s.month?s.roleN||0:0);
 let h=`<div class="card"><h3>🎉 DAR UM ROLÊ · ${left}/2 ESSE MÊS</h3><small>Conhece gente nova, faz amizade, pega zap… ${s.partner?`⚠️ Tu tá com ${s.partner.n}: se ${s.partner.g==='f'?'ela':'ele'} for ciumenta, não vai gostar.`:''}</small><div class="rolegrid">${Object.keys(ROLES2).map(k=>{const r=ROLES2[k];return`<button class="roleb" ${left<=0||avail()<P(r[1])||(k==='faculdade'&&!(s.edu.cur&&s.edu.cur.t==='fac'))?'disabled':''} onclick="doRole('${k}')"><span>${r[0].split(' ')[0]}</span><b>${r[0].split(' ').slice(1).join(' ')}</b><small>${r[1]?fmt(P(r[1])):'grátis'} · ${r[2]}</small></button>`}).join('')}</div></div>`;
 if(R){h+=`<div class="card"><h3>👀 GENTE NO ${ROLES2[R.k][0].split(' ').slice(1).join(' ').toUpperCase()}</h3>`;if(!R.ppl.length)h+='<small>Já falou com todo mundo.</small>';
  R.ppl.forEach(p=>{h+=`<div class="npc"><div class="nrow">${face(p.face,52)}<div class="nb"><b>${esc(p.n)}, ${p.age}</b><small>${PPERS[p.pers].n} · ${p.job}</small>${bars([['🔥 Interesse',p.int,'#ff7ab6']])}</div></div><div class="speech sm">${p.hook}</div><div class="btns">${B('😏 Puxar papo',`roleAct('${p.id}','papo')`,p.talk,'alt')}${B(`🍹 Pagar bebida`,`roleAct('${p.id}','bebida')`,p.drink,'alt')}${B('📱 Pegar zap',`roleAct('${p.id}','zap')`,p.int<30,'alt')}${B('🤝 Amizade',`roleAct('${p.id}','amigo')`,0,'alt')}${B('💋 Ficar',`roleAct('${p.id}','ficar')`,p.int<55)}</div></div>`});h+='</div>'}
 return h}
// ---------- PENSAMENTOS ----------
// ---------- LISTA DE PESSOAS + PERFIL ----------
function pRef(ref){const [t,id]=ref.split(':');if(t==='par')return[s.partner,'par'];if(t==='am')return[s.amante,'am'];if(t==='cr')return[s.crushes.find(x=>x.id===id),'cr'];if(t==='f')return[famBy(id),'fam'];if(t==='k')return[s.kids.find(x=>x.id===id),'kid'];if(t==='fr')return[(s.friends||[]).find(x=>x.id===id),'fr'];if(t==='n')return[s.npcs[id],'npc'];return[null]}
function statusOf(p,kind){const L=p.life||{},A=[];if(p.dead)return'🕊️ faleceu';if(L.city&&L.city!=='Recife')A.push('📍 '+L.city);if(L.preso&&L.preso>s.month)A.push('⛓️ pres'+ao(p));if(L.sick)A.push('🤒 doente');if(L.crime&&!(L.preso>s.month))A.push('🔫 no crime');if(kind==='par'&&p.preg!=null)A.push(`🤰 ${p.preg}m`);if(kind==='par'&&p.cheat&&(p.clues||0)>=2)A.push('🤨 estranh'+ao(p));return A.join(' · ')}
function pRow(ref,p,kind,role){if(!p)return'';const r=Math.round(p.rel||0),bd=p.bday!=null&&s.month%12===p.bday,need=(kind==='par'&&!attn(p))||(kind==='kid'&&kidAge(p)<18&&p.tv!==s.month);
 const av=kind==='kid'&&kidAge(p)<3?'<div class="fc-av baby" style="width:46px;height:46px;font-size:26px">👶</div>':face(p.face,46,p.dead?'dead':'');
 return`<div class="prow" onclick="openSheet(()=>personSheet('${ref}'))">${av}<div class="nb"><b>${esc(p.n)}${bd?' 🎂':''}</b><small>${role}${statusOf(p,kind)?' · '+statusOf(p,kind):''}</small><span class="hrt">${hearts(r)}</span></div><div class="pr-r">${p.mood!=null?`<span>${mood(p.mood).split(' ')[0]}</span>`:''}${need?'<i class="bdg">!</i>':''}</div></div>`}
function peopleTab(){let h='';const sec=(t,rows)=>rows.filter(Boolean).length?`<div class="card"><h3>${t}</h3>${rows.join('')}</div>`:'';
 const p=s.partner;if(p)relInit(p,'par');
 h+=sec('❤️ CORAÇÃO',[p?pRow('par:',p,'par',p.stage==='casado'?'💍 Casad'+ao(p):p.stage==='noivo'?'💍 Noiv'+ao(p):'💑 Namorando'):'',s.amante?pRow('am:',s.amante,'am','🤫 Amante'):'',...(s.crushes||[]).map(c=>pRow('cr:'+c.id,c,'cr','📱 Paquera'))]);
 if(!p&&!(s.crushes||[]).length)h+=`<div class="card"><small>💘 Solteir${s.face.g==='f'?'a':'o'}. Vai em 🎉 Rolê pra conhecer gente.</small></div>`;
 h+=sec('👶 FILHOS',s.kids.map(k=>{kidInit(k);return pRow('k:'+k.id,k,'kid',`${kStage(kidAge(k))} · ${kidAge(k)} anos`)}));
 h+=sec(`👨‍👩‍👧 FAMÍLIA ${esc(s.sn).toUpperCase()}`,s.fam.map(f=>{relInit(f,'fam');return pRow('f:'+f.id,f,'fam',`${f.role} · ${f.age} anos`)}));
 h+=sec('🤝 AMIGOS',(s.friends||[]).map(f=>pRow('fr:'+f.id,f,'fr',`Amig${ao(f)} · conheceu ${f.where||''}`)));
 h+=sec('📇 CONTATOS DO CORRE',CORDER.filter(id=>s.npcs[id].known).map(id=>pRow('n:'+id,{...s.npcs[id],rel:Math.max(0,s.npcs[id].rel)},'npc',s.npcs[id].r)));
 if((s.exes||[]).length)h+=`<div class="card"><h3>📼 EX</h3><div class="chips">${s.exes.slice(-8).map(e=>`<div class="chipb">${face(e.face,26)}${esc(e.n)}</div>`).join('')}</div></div>`;
 return h}
function newsTab(){const N=s.news2||[];let h=`<div class="card"><h3>📰 NOVIDADES DA GALERA</h3><small>O que aconteceu na vida da tua família, amigos e ex.</small>`;if(!N.length)h+='<div class="empty">Nada ainda. A vida da galera vai acontecendo mês a mês.</div>';let last='';
 N.slice(0,40).forEach(x=>{const d=`${MESES[x.m%12]}/${2026+Math.floor(x.m/12)}`;if(d!==last){h+=`<div class="tld"><span>${d}</span></div>`;last=d}h+=`<div class="nwr">${x.f?face(x.f,34):''}<span>${x.e} <b>${esc(x.n)}</b> ${x.t}</span></div>`});return h+'</div>'}
function personSheet(ref){const [p,kind]=pRef(ref);if(!p){sheetFn=null;return''}const r=Math.round(p.rel||0);
 if(kind==='npc'){const id=ref.split(':')[1];return`<div class="sh-hero" style="--hc:#3b2f5a">${face(p.face,70)}<div><b>${esc(p.n)}</b><small>${p.r}</small></div></div><div class="speech">${npcLine(id)}</div>${npcCard(id)}`}
 let h=`<div class="sh-hero" style="--hc:${kind==='par'?'#7a2a55':kind==='am'?'#5a1d3d':kind==='kid'?'#1f4f8b':'#3b2f5a'}">${kind==='kid'&&kidAge(p)<3?'<div class="fc-av baby" style="width:70px;height:70px">👶</div>':face(p.face,70,'ring')}<div><b>${esc(p.n)}</b><small>${kind==='par'?(p.stage==='casado'?'💍 Casad'+ao(p):p.stage==='noivo'?'💍 Noiv'+ao(p):'💑 Namorando'):kind==='am'?'🤫 Amante':kind==='cr'?'📱 Paquera':kind==='kid'?`${kStage(kidAge(p))} · ${kidAge(p)} anos`:kind==='fr'?'🤝 Amig'+ao(p):p.role}${p.age&&kind!=='kid'?` · ${p.age} anos`:''}</small><small>${statusOf(p,kind)||''}${p.mood!=null?' · '+mood(p.mood):''}</small></div></div>`;
 if(kind==='par'){relInit(p,'par');h+=bars([['❤️ Amor',p.rel,'#ff7ab6'],['🤝 Confiança',p.trust,'#4da3ff'],['😊 Humor',p.mood,'#ffc93c'],['😤 Ciúme',p.ciume,'#ff4d5e']])}
 else if(kind==='kid')h+=bars([['🤝 Relação',p.rel,'#4da3ff'],['😊 Felicidade',p.feliz,'#ffc93c'],...(kidAge(p)>=6?[['📚 Escola',p.nota,'#3ddc84']]:[]),...(kidAge(p)>=8?[['🧭 Caminho certo',p.cam,'#b67cff']]:[])]);
 else h+=bars([['❤️ Relação',r,'#ff7ab6'],...(p.mood!=null?[['😊 Humor',p.mood,'#ffc93c']]:[])]);
 const T=kind==='kid'?[['💭',`${p.pers} · talento: ${(KTAL.find(t=>t[0]===p.tal)||['',''])[1]}`],...(kidAge(p)>=8?[['🧭',p.cam>=60?'Tá no caminho certo.':p.cam>=35?'Tá balançando.':'Tá se envolvendo com o crime.']]:[])]:thoughts(p,kind==='par'?'par':kind==='fam'?'fam':'fr');
 if(T.length)h+=`<div class="opin"><b>💭 Pensamentos</b>${T.map(([e,t])=>`<span>${e} ${t}</span>`).join('')}</div>`;
 h+=memHtml(p);if(p.news&&p.news.length)h+=`<div class="opin"><b>📰 Vida del${p.g==='f'?'a':'e'}</b>${p.news.slice(0,4).map(n=>`<span>• ${MESES[n.m%12]}: ${n.t}</span>`).join('')}</div>`;
 const g=(t,btns)=>btns.filter(Boolean).length?`<h3 class="sh3">${t}</h3><div class="btns">${btns.join('')}</div>`:'';
 if(kind==='par'){const b=(a,t,dis)=>B(t,`parDo('${a}')`,dis||once('pd_'+a),'alt'),c=k=>B(CPL[k][0]+(CPL[k][1]?` ${fmt(CPL[k][1](P))}`:''),`cplDo('${k}')`,once('cp_'+k),'alt'),m=(k,t)=>B(t,`meanDo('${k}')`,once('mn_'+k),'alt');
  h+=g('💬 CONVERSA',[B('💬 Conversar','talkPartner()',once('pt_talk')),m('desculpa','🙏 Pedir desculpa'),b('dr','🗣️ DR')]);
  h+=g('💞 JUNTOS',[b('carinho','💋 Carinho'),b('jantar',`🍽️ Jantar ${fmt(P(250))}`),b('cinema','🎬 Cinema'),b('role','🎉 Rolê junto'),b('familia','🏡 Almoço em família'),...Object.keys(CPL).map(c)]);
  h+=g('🎁 PRESENTES',Object.keys(GIFTS).map(k=>B(`${GIFTS[k][0]} ${fmt(P(GIFTS[k][1]))}`,`parDo('gift','${k}')`,avail()<P(GIFTS[k][1]),'alt')));
  h+=g('✈️ VIAGENS',Object.keys(TRIPS).map(k=>B(`${TRIPS[k][0]} ${fmt(P(TRIPS[k][1]))}`,`parDo('trip','${k}')`,once('pd_trip')||avail()<P(TRIPS[k][1]),'alt')));
  h+=g('💍 FUTURO',[p.stage==='namoro'?B('💍 Pedir em noivado','proposal()',p.rel<70||p.trust<45):'',p.stage==='noivo'?B('💒 Casar','wedding()'):'',p.liveIn?'':B('🏠 Morar junto',"parAct('morar')",s.house===0,'alt'),B('👶 Ter um filho','tryBaby()',p.preg!=null||p.rel<65||once('pd_baby'),'alt'),!p.sabe?B('🫣 Contar do corre','revealCrime()',0,'alt'):'',p.sonho==='estudo'&&!p.fac?B(`🎓 Pagar a faculdade ${fmt(P(10800))}`,"parDo('fac')",0,'alt'):'']);
  h+=g('😈 LADO SOMBRIO',[B('🕵️ Espiar o celular','spyPhone()',once('spy'),'alt'),m('ciume','😏 Provocar ciúme'),m('proibir','🚫 Proibir de sair'),m('ignorar','🙄 Ignorar o mês todo'),m('xingar','🗯️ Xingar')]);
  h+=`<div class="btns" style="margin-top:10px">${B('💔 Terminar',"showEvent({title:'💔 Terminar?',face:s.partner.face,text:'Certeza?',choices:[{t:'💔 Terminar',fn:()=>{breakUp();sheetFn=null}},{t:'Não'}]})",0,'red')}</div>`}
 if(kind==='am'){const a=(k,t,d)=>B(t,`amDo('${k}')`,d,'alt');h+=`<small>🤫 Quanto mais vocês se encontram, maior o risco de ${s.partner?s.partner.n:'alguém'} descobrir.</small>`+g('🤫 ESCONDIDO',[a('msg','📱 Mensagem',once('am_msg')),a('enc',`🤫 Encontro ${fmt(P(150))}`,once('am_enc')),a('hotel',`🏨 Hotel ${fmt(P(600))}`,once('am_hotel')),a('gift',`🎁 Presente ${fmt(P(1500))}`),a('trip',`✈️ Viagem escondida ${fmt(P(5000))}`)])+g('⚖️ DECISÃO',[s.partner?B(`💑 Largar ${s.partner.n} e assumir`,"amDo('assumir')"):B('💑 Assumir namoro',"amDo('assumir')"),B('🚪 Terminar o caso',"amDo('fim')",0,'red')])}
 if(kind==='cr'){h+=g('📱 PAQUERA',[B('📱 Mensagem',`crushMsg('${p.id}')`,once('c_'+p.id+'_msg'),'alt'),B(`🍹 Sair ${fmt(P(150))}`,`crushAct('${p.id}','sair')`,once('c_'+p.id+'_sair'),'alt'),s.partner?B('🤫 Virar caso escondido',`newAmante(s.crushes.find(x=>x.id==='${p.id}'));sheetFn=null`,(p.rel||0)<45||!!s.amante,'alt'):B('💘 Pedir em namoro',`crushAct('${p.id}','date')`,(p.rel||0)<50),B('🗑️ Esquecer',`crushAct('${p.id}','forget');sheetFn=null`,0,'alt')])}
 if(kind==='fam'&&!p.dead){const par=['mae','pai','avo','tia'].includes(p.id),b=(a,t,dis)=>B(t,`famAct('${p.id}','${a}')`,dis,'alt');h+=g('💬 INTERAGIR',[B('💬 Conversar',`talkFam('${p.id}')`,once(`f_${p.id}_talk`)),b('gift',`🎁 Presente ${fmt(P(150))}`,s.cash<P(150)),par?b('conselho','🙏 Bênção',once(`f_${p.id}_conselho`)):'',par?b('passeio','🛍️ Passear',once(`f_${p.id}_passeio`)):'',par?b('grana','💸 Pedir grana',once(`f_${p.id}_grana`)||p.rel<50):'',p.age<18?b('estudo','📚 Reforço',once(`f_${p.id}_estudo`)):'',b('ajuda',`💸 Ajudar ${fmt(P(500))}`,s.cash<P(500)),life(p).crime||life(p).div?'':B('🤝 Chamar pra equipe',`joinCrewFrom(famBy('${p.id}'))`,s.crew.length>=crewMax()||p.age<18,'alt'),b('briga','😡 Discutir')])}
 if(kind==='fr'){h+=g('🤝 AMIZADE',[B('💬 Trocar ideia',`frDo('${p.id}','talk')`,once('fr_'+p.id+'talk')),B(`🍻 Sair junto ${fmt(P(100))}`,`frDo('${p.id}','sair')`,once('fr_'+p.id+'sair'),'alt'),B('💸 Emprestar grana',`frDo('${p.id}','emp')`,0,'alt'),B('👋 Me apresenta alguém',`frDo('${p.id}','apres')`,once('fr_'+p.id+'apres')||p.rel<40,'alt'),B('🤝 Chamar pra equipe',`joinCrewFrom((s.friends||[]).find(x=>x.id==='${p.id}'))`,s.crew.length>=crewMax(),'alt'),B('😤 Cortar amizade',`frDo('${p.id}','fim')`,0,'red')])}
 if(kind==='kid'){h+=kidsTab.call(null).split('<div class="card kcard">').filter(x=>x.includes(`kidDo('${p.id}'`)).map(x=>{const i=x.indexOf('<div class="btns"');return i>=0?x.slice(i):''}).join('')}
 return h}
function frDo(id,a){const f=(s.friends||[]).find(x=>x.id===id);if(!f)return;const k='fr_'+id+a;
 if(a==='talk'){if(once(k))return;mark(k);const L=life(f),line=L.div?`"Mano, tô enrolado com agiota…"`:L.st==='solteiro'?`"Tô sozinh${ao(f)}, me apresenta alguém aí!"`:L.crime?'"O corre tá rendendo, quer entrar?"':pick(['"Bora marcar um rolê!"','"Tu sumiu, hein!"','"Tá sabendo da fofoca do bairro?"']);
  showEvent({title:`💬 ${f.n}`,face:f.face,text:`<div class="speech">${line}</div>`,choices:[{t:'😂 Resenha',fn:()=>{f.rel=clamp(f.rel+6)}},{t:'🫂 "Tamo junto, conta comigo"',fn:()=>{f.rel=clamp(f.rel+8)}},{t:'😒 "Tô sem tempo"',fn:()=>{f.rel=clamp(f.rel-5)}}]});return}
 if(a==='sair'){if(once(k)||avail()<P(100))return;payAny(P(100));mark(k);f.rel=clamp(f.rel+8);s.happy=clamp(s.happy+6);if(Math.random()<.3)meet('num rolê com '+f.n);log(`🍻 Saiu com ${f.n}.`)}
 if(a==='emp'){qtyModal(`💸 Emprestar pra ${f.n}`,Math.min(Math.floor(s.cash),P(20000)),0,v=>{s.cash-=v;f.rel=clamp(f.rel+Math.min(20,v/P(500)));if(Math.random()<.7+f.rel/400){setTimeout(()=>{},0);f.owe=v;log(`💸 Emprestou ${fmt(v)} pra ${f.n}.`)}else{log(`💸 Emprestou ${fmt(v)} pra ${f.n}… e ${f.g==='f'?'ela':'ele'} sumiu.`);f.rel=clamp(f.rel-30)}save();render()},'Emprestar');return}
 if(a==='apres'){if(once(k))return;mark(k);const p=mkPerson('apresentad'+(s.pref==='m'?'o':'a')+' por '+f.n);p.rel=30;s.crushes=s.crushes||[];s.crushes.push({id:'cr'+s.uid++,n:p.n,g:p.g,rel:35,where:p.where,age:p.age,face:p.face,pers:p.pers});log(`👋 ${f.n} te apresentou ${p.n}.`)}
 if(a==='fim'){s.friends=s.friends.filter(x=>x!==f);sheetFn=null;log(`😤 Cortou a amizade com ${f.n}.`)}
 save();render()}
function monthlyFriends(){(s.friends||[]).forEach(f=>{if(f.owe&&Math.random()<.25){s.cash+=f.owe;log(`💸 ${f.n} te pagou ${fmt(f.owe)} que devia.`);f.owe=0;f.rel=clamp(f.rel+5)}})}
// ---------- aba Vida nova ----------
let vsub2='pessoas';

// ===== v16: resumo do ano, estudos novos, polícia/delegado/médico =====
// ---------- eventos automáticos ao passar o ano ----------
function showEvent(ev){if(!ev)return;if(s&&s._autoOn){autoEv(ev);return}queue.push(ev);if(queue.length===1&&!combat)drawEvent()}
function passYear(){if(!s||!s.alive)return;const pr0=!!s.prison;s._py=1;s._autoOn=true;s._autoL=[];queue=[];sheetFn=null;
 const b={cash:s.cash,conta:s.bk.conta,net:netWorth(),rep:s.rep,heat:s.heat,b:s.bocas.length,cr:s.crew.length,t:(s.terr||[]).filter(x=>x==='EU').length},first=s.log[0],nf=(s.news2||[])[0],age0=s.age;
 for(let i=0;i<12;i++){try{if(s.prison)prisonMonth();else travel(s.place)}catch(e){console.error(e)}if(!s.alive)break;let g=0;while(combat&&g++<5)cAct('auto');queue=[]}
 s._autoOn=false;s._py=0;queue=[];const idx=first?s.log.indexOf(first):-1,L=s.log.slice(0,idx<0?20:Math.min(idx,40)).filter(l=>!/^⏳|^🏪 Bocas|Inflação|^🏭 Fábrica no mês|^🚚 Logística/.test(l.t));
 const ni=nf?(s.news2||[]).indexOf(nf):-1,N=(s.news2||[]).slice(0,ni<0?12:Math.min(ni,12)),A=s._autoL||[];
 const d=(a,z,m)=>{const df=z-a;return`<b class="${df>0?'up':df<0?'dn':''}">${df>0?'▲':df<0?'▼':'＝'} ${m?fmt(Math.abs(df)):Math.abs(Math.round(df))}</b>`};
 const row=(t,a,z,m)=>`<tr><td>${t}</td><td>${m?fmt(a):Math.round(a)}</td><td>${m?fmt(z):Math.round(z)}</td><td>${d(a,z,m)}</td></tr>`;
 const html=`<div class="yr"><table class="ytbl"><tr><th></th><th>Antes</th><th>Agora</th><th>Mudou</th></tr>${row('💵 Bolso',b.cash,s.cash,1)}${row('🏦 Conta',b.conta,s.bk.conta,1)}${row('💎 Patrimônio',b.net,netWorth(),1)}${row('⭐ Respeito',b.rep,s.rep)}${row('🚨 Óleo',b.heat,s.heat)}${row('🏪 Bocas',b.b,s.bocas.length)}${row('👥 Equipe',b.cr,s.crew.length)}</table></div>
 <div class="ysec"><b>📰 O que rolou contigo</b>${L.slice(0,14).map(l=>`<div>• ${l.t}</div>`).join('')||'<div>Ano tranquilo.</div>'}</div>
 ${N.length?`<div class="ysec"><b>👥 A galera</b>${N.map(x=>`<div>• ${x.e} ${esc(x.n)} ${x.t}</div>`).join('')}</div>`:''}
 ${A.length?`<div class="ysec"><b>🤖 Decidi por ti (${A.length})</b>${A.slice(0,12).map(([t,c])=>`<div>• ${t} → <i>${c}</i></div>`).join('')}</div>`:''}`;
 newPrices();save();render();
 showEvent({title:`📜 Resumo: ${age0} → ${s.age} anos${s.prison?' (tu tá preso)':pr0?' (saiu da cadeia)':''}`,face:myFace(),text:html,choices:[{t:'📊 Ver evolução completa',fn:()=>{dsub='evol';go('diario')}},{t:'🚀 Bora'}]})}
// ---------- ESTUDOS NOVOS ----------
const EMODE=dados_trampo_estudos.EMODE;
function setModo(m){const c=s.edu.cur;if(!c)return;c.modo=m;save();render()}
function monthlyEdu(prison){const e=s.edu;
 if(e.prepOn){if(avail()>=P(250)){payAny(P(250));e.prep=clamp(e.prep+6)}else{e.prepOn=false;log('📚 Largou o cursinho por falta de grana.')}}
 const c=e.cur;if(!c||prison)return;const M=EMODE[c.modo||'normal'];
 if(c.cost){const v=P(c.cost);if(avail()>=v)payAny(v);else{log(`📚 Sem grana pra mensalidade. Trancou ${c.n}.`);e.cur=null;return}}
 c.m=Math.min(c.dur,c.m+M[2]);c.nota=clamp(c.nota+M[3]-(s.job?1:0));c.freq=clamp((c.freq??100)+(c.modo==='faltar'?-15:3));
 if(c.modo==='faltar')s.happy=clamp(s.happy+4);if(c.modo==='puxado'){s.happy=clamp(s.happy-3);if(s.job)s.health=clamp(s.health-2)}
 if(c.freq<50){log(`📉 Reprovou por falta em ${c.n}.`);e.cur=null;showEvent({title:'📉 Reprovado por falta',text:'Frequência abaixo de 50%. Vai ter que começar de novo.',choices:[{t:'😔 Vacilei'}]});return}
 const sem=Math.floor(c.m/6);if(sem>(c.prv||0)&&c.m<c.dur){c.prv=sem;provaStart(c,sem)}
 if(c.m>=c.dur)gradEdu(c)}
function gradEdu(c){const e=s.edu;if(c.nota>=55){const hon=c.nota>=85;if(c.t==='eja')e.medio=true;if(c.t==='tec')e.tec[c.k]=true;if(c.t==='fac')e.fac[c.k]=true;if(c.t==='livre')e.livre[c.k]=true;if(hon)(e.honra=e.honra||{})[c.k]=1;s.happy=clamp(s.happy+(c.t==='fac'?20:8));gainRep(c.t==='fac'?3:1);log(`🎓 Concluiu ${c.n}${hon?' com honra':''}!`);
  const lib=Object.keys(CAREERS).filter(k=>{try{return CAREERS[k].req&&CAREERS[k].req()}catch(x){return false}}).map(k=>CAREERS[k].e+' '+CAREERS[k].lv[0]).slice(-4);
  e.cur=null;s.fam.forEach(f=>{if(!f.dead&&['mae','pai','avo','tia'].includes(f.id)){f.rel=clamp(f.rel+8);remember(f,'te viu se formar')}});
  showEvent({title:'🎓 FORMATURA!',face:myFace(),text:`Tu concluiu <b>${c.n}</b> com nota ${Math.round(c.nota)}${hon?' (honra!)':''}.${lib.length?`<br>Agora pode trabalhar de: ${lib.join(', ')}.`:''}<br>Tua família foi na formatura e chorou.`,choices:[{t:'🥳 Bora!'}]})}
 else{c.dur+=6;c.nota=55;log(`📉 Ficou de DP em ${c.n}: mais um semestre.`)}}
function provaStart(c,sem){const qs=shuf(QUIZ).slice(0,3);let ok=0;const ask=i=>{if(i>=3){const sc=Math.round(ok/3*100);c.nota=clamp(c.nota*.55+sc*.45);showEvent({title:`📝 Resultado da prova`,text:`Acertou <b>${ok}/3</b>. Tua nota no curso agora é <b>${Math.round(c.nota)}</b>.${ok===3?' 🔥 Gabaritou!':ok===0?' 😬 Precisa estudar mais.':''}`,choices:[{t:'👍 Beleza'}]});if(ok===3)c.m=Math.min(c.dur-1,c.m+1);return}
  const q=qs[i],ord=shuf([0,1,2]);showEvent({title:`📝 Prova do ${sem}º semestre · questão ${i+1}/3`,text:`<b>${q[0]}</b>`,choices:ord.map(j=>({t:q[1][j],fn:()=>{if(j===q[2])ok++;setTimeout(()=>ask(i+1),0)}}))})};ask(0)}
function eduCard(){const e=s.edu,c=e.cur;const lvl=[['📘','Fundamental',1],['📗','Médio',e.medio],['🛠️','Técnico',Object.keys(e.tec).length],['🎓','Faculdade',Object.keys(e.fac).length]];
 let h=`<div class="card"><h3>🎓 ESTUDOS</h3><div class="epath">${lvl.map(([i,t,ok],k)=>`<div class="${ok?'ok':c&&((k===1&&c.t==='eja')||(k===2&&c.t==='tec')||(k===3&&c.t==='fac'))?'now':''}"><span>${i}</span><small>${t}</small></div>`).join('<i></i>')}</div>`;
 if(c){const M=c.modo||'normal',sem=Math.ceil(c.dur/6),semA=Math.min(sem,Math.floor(c.m/6)+1),prox=6-(c.m%6);
  h+=`<div class="ecard"><div class="top2"><b>📚 ${c.n}</b><small>${c.cost?fmt(P(c.cost))+'/mês':'🆓 grátis'}</small></div>
  <div class="ebig"><div><small>Semestre</small><b>${semA}/${sem}</b></div><div><small>Nota</small><b style="color:${c.nota>=55?'var(--gr)':'var(--rd)'}">${Math.round(c.nota)}</b></div><div><small>Frequência</small><b style="color:${(c.freq??100)>=75?'var(--gr)':'var(--ac)'}">${Math.round(c.freq??100)}%</b></div></div>
  <div class="prog"><i style="width:${c.m/c.dur*100}%"></i></div><small>⏳ ${Math.round(c.m*10)/10} de ${c.dur} meses · 📝 próxima prova em ~${Math.ceil(prox)} mês(es) · passa com nota 55+</small>
  <h3 class="sh3">COMO TU VAI ESTUDAR ESSE MÊS?</h3><div class="emodes">${Object.keys(EMODE).map(k=>`<button class="${M===k?'on':''}" onclick="setModo('${k}')"><b>${EMODE[k][0]}</b><small>${EMODE[k][1]}</small></button>`).join('')}</div>
  <div class="row" style="margin-top:8px">${B('🚪 Trancar o curso','trancar()',0,'alt')}</div></div>`}
 else h+=`<div class="empty">Tu não tá estudando agora.<br>${B('🎓 Ver cursos e faculdades','openSheet(enrollSheet)')}</div>`;
 const fe=[...Object.keys(e.livre).filter(k=>LIVRES[k]).map(k=>LIVRES[k].e+' '+LIVRES[k].n),...Object.keys(e.tec).filter(k=>TECS[k]).map(k=>'🛠️ Técnico em '+TECS[k]),...Object.keys(e.fac).filter(k=>FACS[k]).map(k=>'🎓 '+FACS[k])];
 if(fe.length)h+=`<h3 class="sh3">🏅 DIPLOMAS</h3><div>${fe.map(t=>`<span class="tagl">${t}</span>`).join('')}</div>`;
 h+=`<div class="act"><div><b>📝 ENEM ${e.enem?`· melhor nota ${e.enem}`:''}</b><small>Todo novembro. Nota boa = UFPE de graça (620+), ProUni 100% (550+), FIES 50% (450+). Cursinho aumenta a nota.</small></div>${B('Fazer',`fazerEnem()`,!e.medio||s.month%12!==10||e.enemY===Math.floor(s.month/12),'alt')}</div>`;
 if(e.fac.dir&&!e.oab)h+=`<div style="margin-top:8px">${B('⚖️ Fazer prova da OAB','oab()',once('oab'),'alt')}</div>`;
 return h}
function estudar(){setModo('puxado')}function eduAct(a){if(a==='matar')setModo('faltar');else setModo(a==='solo'?'puxado':'normal')}
// ---------- delegado ----------
CAREERS.delegado={n:'Polícia Civil de PE',e:'🕵️',lv:['Investigador','Delegado','Delegado-chefe'],pay:[9000,22000,32000],boss:'Secretário de Defesa Social',bf:'m1',concurso:1};
CONCURSOS.delegado={n:'Polícia Civil (Delegado)',e:'🕵️',req:()=>s.edu.fac.dir&&!s.arrests,why:'Direito e ficha limpa'};
PERKS.delegado=['🕵️ Arquiva inquérito contra ti (1x a cada 6 meses)','🔫 Porte funcional','🧊 Óleo esfria 2x mais rápido','🎯 Comanda operações grandes contra facções'];
PERKS.pm.push('📋 Blitz, procurados, ROTAM e informantes no serviço');PERKS.medico=['🏥 Hospital de graça','🩺 Plantão, cirurgia e consultório próprio','🚑 Trata tua equipe sem perguntar nada','💊 Pode vender receita controlada (risco)'];
const isCop2=()=>s.job&&['pm','gm','delegado'].includes(s.job.k);
Object.assign(COPM,{
 blitz:{t:'🚧 Montar blitz',d:'Multas, apreensões e um arrego por fora.',f:()=>{const v=P(ri(1500,5000));s.cash+=v;s.job.perf=clamp(s.job.perf+5);if(Math.random()<.1){s.pol.inv=clamp(s.pol.inv+10);log('🕵️ Alguém filmou o arrego na blitz.')}else log(`🚧 Blitz rendeu ${fmt(v)} "por fora".`)}},
 procurado:{t:'🚨 Prender procurado',d:'Caçar foragido perigoso. Bônus grande e promoção.',f:()=>startCombat({title:'🚨 Prendendo um procurado',lethal:1,enemies:[thug(3),thug(3)],onWin:()=>{const b=Math.round(jobPay()*.8);s.bk.conta+=b;s.job.perf=clamp(s.job.perf+25);s.copOps=(s.copOps||0)+1;log(`🚨 Prendeu um procurado: +${fmt(b)}.`);feed('🚨 Polícia prende foragido em Recife.')}})},
 proteger:{t:'🛡️ Segurar as tuas bocas',d:'Usa a farda pra cancelar batidas nas tuas bocas esse mês.',f:()=>{let n=0;s.bocas.forEach(b=>{if(b.raidAt>s.month){b.raidAt=null;b.raidMode=null;n++}});s.pol.inv=clamp(s.pol.inv-5);if(Math.random()<.12){s.pol.inv=clamp(s.pol.inv+25);s.job.perf=clamp(s.job.perf-20);log('🕵️ A Corregedoria percebeu que tu protege bocas.')}else log(n?`🛡️ Cancelou ${n} batida(s) nas tuas bocas.`:'🛡️ Deixou o recado: ninguém mexe nas tuas bocas esse mês.')}},
 informante:{t:'🐀 Recrutar informante',d:'X9 dentro de uma facção: tu sabe das guerras antes.',f:()=>{s.tip=s.month+3;s.informante=s.month+6;log('🐀 Recrutou um X9 dentro de uma facção. Vai te passar tudo por 6 meses.')}},
 rotam:{t:'🚔 Operação grande (ROTAM)',d:'Só pra Sargento pra cima: enfraquece a tropa de uma facção num bairro.',f:()=>{if(s.job.k==='pm'&&s.job.lvl<2)return toast('Precisa ser Sargento');const opts=s.terr.map((g,i)=>g&&g!=='EU'&&g!==s.member?i:-1).filter(i=>i>=0);if(!opts.length)return;const i=pick(opts),g=s.terr[i];startCombat({title:`🚔 Operação em ${PLACES[i].n}`,lethal:1,enemies:[gangSol(g),gangSol(g),gangSol(g),gangSol(g)],onWin:()=>{s.gar=s.gar||{};s.gar[i]=Math.max(0,gar(i)-60);const b=Math.round(jobPay());s.bk.conta+=b;s.job.perf=clamp(s.job.perf+30);log(`🚔 Operação em ${PLACES[i].n}: a tropa da ${GANGS[g].s} caiu pra ${gar(i)}%. +${fmt(b)}.`);feed(`🚔 Megaoperação em ${PLACES[i].n}.`)}})}},
 arquivar:{t:'🗂️ Arquivar inquérito',d:'Só delegado: some com a investigação contra ti. 1x a cada 6 meses.',f:()=>{if(s.job.k!=='delegado'||s.job.lvl<1)return toast('Só delegado');if((s.arqM||-9)>s.month-6)return toast('Ainda não dá');s.arqM=s.month;s.pol.inv=0;s.wanted=-1;if(Math.random()<.1){s.job.perf=clamp(s.job.perf-30);log('🕵️ O MP desconfiou do arquivamento.')}else log('🗂️ Arquivou o inquérito contra ti. Ficha limpa.')}}});
function copCard(){if(!isCop2())return'';const k=s.job.k,ks=Object.keys(COPM).filter(x=>k==='delegado'?['operacao','inteligencia','procurado','informante','arquivar','vista','rotam'].includes(x):k==='gm'?['patrulha','vista','inteligencia','blitz'].includes(x):x!=='arquivar');
 return`<div class="card copc"><h3>🚔 SERVIÇO · ${CAREERS[k].lv[s.job.lvl].toUpperCase()}</h3><small>Operações: ${s.copOps||0} · cada ação 1x por mês.</small><div class="grid-acts" style="grid-template-columns:1fr 1fr;margin-top:8px">${ks.map(x=>`<button class="alt tile ${once('cop_'+x)?'done':''}" ${once('cop_'+x)?'disabled':''} onclick="copAct('${x}')"><span>${COPM[x].t.split(' ')[0]}</span><b>${COPM[x].t.split(' ').slice(1).join(' ')}</b><small>${COPM[x].d}</small></button>`).join('')}</div></div>`}
function copAct(k){if(!isCop2()||once('cop_'+k))return;mark('cop_'+k);COPM[k].f();save();render();drawEvent()}
const MEDM={plantao:['🏥 Plantão extra','Bônus no fim do mês.',()=>{const b=Math.round(jobPay()*.25);s.bk.conta+=b;s.job.perf=clamp(s.job.perf+8);s.health=clamp(s.health-3);log(`🏥 Plantão extra: +${fmt(b)}.`)}],
 cirurgia:['🔪 Cirurgia de alto risco','Paga muito, mas pode dar erro médico.',()=>{if(Math.random()<.08){const v=P(30000);payAny(v);s.job.perf=clamp(s.job.perf-25);log(`⚖️ Erro médico: processo de ${fmt(v)}.`)}else{const b=Math.round(jobPay()*.9);s.bk.conta+=b;s.job.perf=clamp(s.job.perf+15);gainRep(1);log(`🔪 Cirurgia bem-sucedida: +${fmt(b)}.`)}}],
 clinica:['🩺 Abrir consultório próprio','Renda extra limpa todo mês.',()=>{if(s.clinica)return toast('Já tem consultório');const v=P(120000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);s.clinica=1;log('🩺 Abriu teu consultório particular.')}],
 tratar:['🚑 Tratar a equipe por fora','Todo mundo da tua equipe volta 100%.',()=>{s.crew.forEach(c=>c.hp=100);s.health=clamp(s.health+20);log('🚑 Cuidou de toda a tua equipe sem perguntar nada.')}],
 familia:['👨‍👩‍👧 Cuidar da família','Cura quem tá doente na família.',()=>{let n=0;s.fam.forEach(f=>{if(f.life&&f.life.sick){f.life.sick=0;f.rel=clamp(f.rel+10);n++}});log(n?`👨‍⚕️ Cuidou de ${n} parente(s) doente(s).`:'👨‍⚕️ Fez check-up na família toda.');s.fam.forEach(f=>{if(!f.dead)f.rel=clamp(f.rel+2)})}],
 receita:['💊 Vender receita controlada','Dinheiro fácil, mas o CRM e a polícia ficam de olho.',()=>{const v=P(ri(4000,12000));s.cash+=v;s.pol.inv=clamp(s.pol.inv+6);if(Math.random()<.12){s.job.perf=clamp(s.job.perf-30);log('🚨 O CRM abriu processo contra ti.')}else log(`💊 Vendeu receitas: +${fmt(v)}.`)}]};
const isDoc=()=>s.job&&['medico','enfermeiro','tecenf'].includes(s.job.k);
function medAct(k){if(!isDoc()||once('med_'+k))return;if(k!=='plantao'&&k!=='familia'&&k!=='tratar'&&s.job.k!=='medico')return toast('Só médico');mark('med_'+k);MEDM[k][2]();save();render();drawEvent()}
function medCard(){if(!isDoc())return'';const ks=s.job.k==='medico'?Object.keys(MEDM):['plantao','tratar','familia'];return`<div class="card medc"><h3>🩺 NO HOSPITAL</h3>${s.clinica?`<small>🩺 Consultório próprio rendendo ${fmt(P(9000))}/mês.</small>`:''}<div class="grid-acts" style="grid-template-columns:1fr 1fr;margin-top:8px">${ks.filter(k=>!(k==='clinica'&&s.clinica)).map(k=>`<button class="alt tile ${once('med_'+k)?'done':''}" ${once('med_'+k)?'disabled':''} onclick="medAct('${k}')"><span>${MEDM[k][0].split(' ')[0]}</span><b>${MEDM[k][0].split(' ').slice(1).join(' ')}</b><small>${MEDM[k][1]}</small></button>`).join('')}</div></div>`}
function monthlyJobsX(){if(s.clinica&&s.job&&s.job.k==='medico')s.bk.conta+=P(9000);if(s.job&&s.job.k==='delegado'){s.heat=clamp(s.heat-Math.max(6,s.heat*.25))}if(s.informante>s.month)s.bocas.forEach(b=>{if(b.raidAt>s.month&&Math.random()<.5){b.raidMode='risk'}})}
// download pela capability
async function downloadSave(){try{const d=typeof claude!=='undefined'&&claude.use?await claude.use('downloads'):null;const fn=`ocorre-${(s.name||'save').toLowerCase()}-${s.age}anos.txt`;if(d){await d.save({filename:fn,data:exportCode()});toast('⬇️ Arquivo salvo');return}const b=new Blob([exportCode()],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.appendChild(a);a.click();a.remove()}catch(e){toast('Não deu pra baixar aqui. Copia o código.')}}

// ===== v16: SAVE NA NUVEM + exportar/importar =====
let _cloud=null,_cloudSave=null,_cloudTimer=null,_cloudLast=0,_cloudMsg='☁️ Conectando…';
function save(){try{if(!s||combat)return;s._t=Date.now();localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}cloudSched()}
function cloudSched(){if(!_cloud||!s||!s.alive)return;clearTimeout(_cloudTimer);const wait=Math.max(3000,15000-(Date.now()-_cloudLast));_cloudTimer=setTimeout(()=>cloudPut(1),wait)}
const cdoc=slot=>_cloud.db.collection('data/users/'+_cloud.id).doc('save'+slot);
async function cloudPut(slot,quiet){if(!_cloud||!s)return false;try{const j=JSON.stringify(s),parts=[];for(let i=0;i<j.length;i+=300000)parts.push(j.slice(i,i+300000));
 await cdoc(slot).set({t:Date.now(),n:`${s.name} ${s.sn}`,age:s.age,net:Math.round(netWorth()),month:s.month,alive:!!s.alive,parts:parts.length,p0:parts[0]});
 for(let i=1;i<parts.length;i++)await cdoc(slot+'_p'+i).set({d:parts[i]});
 _cloudLast=Date.now();_cloudMsg=`☁️ Salvo na nuvem às ${new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`;if(!quiet&&slot!==1)toast('☁️ Salvo!');return true}catch(e){_cloudMsg='⚠️ Não consegui salvar na nuvem agora';return false}}
async function cloudGet(slot){if(!_cloud)return null;try{const d=await cdoc(slot).get();const v=d&&(d.data?d.data():d);if(!v||!v.p0)return null;let j=v.p0;for(let i=1;i<(v.parts||1);i++){const x=await cdoc(slot+'_p'+i).get();const xv=x&&(x.data?x.data():x);j+=xv?xv.d:''}return{meta:v,json:j}}catch(e){return null}}
async function cloudInit(){try{if(typeof claude==='undefined'||!claude||!claude.use){_cloudMsg='💾 Nuvem indisponível aqui (arquivo offline). Use exportar/importar.';return}
 const db=await claude.use('db'),u=await claude.use('user');if(!db||!u){_cloudMsg='💾 Nuvem indisponível. Use exportar/importar.';return}
 _cloud={db,id:await u.id()};_cloudMsg='☁️ Nuvem conectada';_cloudSave=await cloudGet(1);
 if(_cloudSave){const m=_cloudSave.meta;if(!s&&m.alive){render()}else if(s&&m.t>(s._t||0)+60000&&m.alive)showEvent({title:'☁️ Achei um save mais novo na nuvem',text:`<b>${esc(m.n)}</b>, ${m.age} anos, patrimônio ${fmt(m.net)}.<br>Quer continuar desse?`,choices:[{t:'▶️ Continuar do save da nuvem',fn:()=>cloudLoad(1)},{t:'Ficar com o daqui'}]})}
 if(s)cloudSched();if(sheetFn===saveSheet)drawEvent()}catch(e){_cloudMsg='💾 Nuvem indisponível. Use exportar/importar.'}}
async function cloudLoad(slot){const c=slot===1&&_cloudSave?_cloudSave:await cloudGet(slot);if(!c)return toast('Nada salvo nesse slot');try{s=JSON.parse(c.json);migrate();save();sheetFn=null;queue=[];combat=null;tab='corre';log('☁️ Carregou o save da nuvem.');render();drawEvent();toast('☁️ Save carregado!')}catch(e){toast('Save corrompido')}}
function exportCode(){try{return btoa(unescape(encodeURIComponent(JSON.stringify(s))))}catch(e){return''}}
function importCode(txt){try{const o=JSON.parse(decodeURIComponent(escape(atob(txt.trim()))));if(!o||!o.name)throw 0;s=o;migrate();save();sheetFn=null;queue=[];combat=null;tab='corre';render();drawEvent();toast('✅ Save importado!')}catch(e){toast('❌ Código inválido')}}
function importFile(inp){const f=inp.files&&inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>importCode(String(r.result));r.readAsText(f)}
function copyCode(){const t=document.getElementById('savecode');if(!t)return;t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('📋 Copiado!'),()=>{document.execCommand('copy');toast('📋 Copiado!')})}catch(e){document.execCommand('copy');toast('📋 Copiado!')}}
async function slotsHtml(){return''}
function saveSheet(){const ok=!!_cloud;
 let h=`<div class="sh-hero" style="--hc:#1f4f8b"><div style="font-size:40px">💾</div><div><b>Salvar e continuar</b><small>${_cloudMsg}</small></div></div>`;
 if(s)h+=`<div class="kpi"><div>Vida atual<b>${esc(s.name)}</b></div><div>Idade<b>${s.age} anos</b></div><div>Patrimônio<b>${fmt(netWorth())}</b></div></div>`;
 h+=`<h3 class="sh3">☁️ NUVEM (TUA CONTA CLAUDE)</h3><small>${ok?'O jogo salva sozinho na nuvem a cada ação (com uns segundos de atraso). Atualizou o jogo ou trocou de aparelho? É só abrir que ele continua.':'A nuvem só funciona abrindo pelo link do artifact. No arquivo offline, usa o código ou o arquivo de save aqui embaixo.'}</small>
 <div class="btns" style="margin-top:6px">${B('☁️ Salvar agora','cloudPut(1).then(ok=>{toast(ok?"☁️ Salvo!":"Falhou");drawEvent()})',!ok||!s)}${B('📥 Carregar da nuvem','cloudLoad(1)',!ok,'alt')}</div>
 <div class="btns">${B('💾 Backup no slot 2','cloudPut(2)',!ok||!s,'alt')}${B('📂 Carregar slot 2','cloudLoad(2)',!ok,'alt')}${B('💾 Backup no slot 3','cloudPut(3)',!ok||!s,'alt')}${B('📂 Carregar slot 3','cloudLoad(3)',!ok,'alt')}</div>
 <h3 class="sh3">📋 CÓDIGO DO SAVE</h3><small>Copia esse código e guarda (no bloco de notas, no zap pra ti mesmo…). Pra voltar, cola ele aqui embaixo.</small>
 ${s?`<textarea id="savecode" class="savebox" readonly>${exportCode()}</textarea><div class="btns">${B('📋 Copiar código','copyCode()')}${B('⬇️ Baixar arquivo .txt','downloadSave()',0,'alt')}</div>`:''}
 <textarea id="loadcode" class="savebox" placeholder="Cola aqui o código do save…"></textarea>
 <div class="btns">${B('📥 Carregar código',"importCode(document.getElementById('loadcode').value)",0,'alt')}<label class="upl">📂 Abrir arquivo .txt<input type="file" accept=".txt,text/plain" onchange="importFile(this)"></label></div>`;
 return h}
function cloudStartCard(){if(_cloudSave&&_cloudSave.meta.alive){const m=_cloudSave.meta;return`<div class="card cloudc"><h3>☁️ CONTINUAR DE ONDE PAROU</h3><div class="nrow"><div style="font-size:34px">💾</div><div class="nb"><b>${esc(m.n)}</b><small>${m.age} anos · patrimônio ${fmt(m.net)} · salvo ${new Date(m.t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small></div></div><button style="width:100%;margin-top:8px;padding:13px" onclick="cloudLoad(1)">▶️ Continuar essa vida</button></div>`}
 return`<div class="card cloudc"><small>${_cloudMsg}</small><button class="alt" style="width:100%;margin-top:6px" onclick="openSheet(saveSheet)">📋 Tenho um código de save</button></div>`}
if(typeof window!=='undefined')setTimeout(cloudInit,50);

// ===== v17: estatísticas, som de tiro e combate 3.0 =====
function SC(k,n){if(!s)return;s.st=s.st||{};s.st[k]=(s.st[k]||0)+(n==null?1:n)}
function SM(k,v){if(!s)return;s.st=s.st||{};if(v>(s.st[k]||0))s.st[k]=v}
const stv=k=>(s.st&&s.st[k])||0;
WEAP[3].mag=0;

// ---------- som (Web Audio, sintetizado) ----------
let _ac=null,_nb=null;
function acx(){if(typeof window==='undefined')return null;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!_ac){try{_ac=new C()}catch(e){return null}}if(_ac.state==='suspended')_ac.resume();return _ac}
const sndOn=()=>s&&!(s.ui&&s.ui.mute);
function toggleSnd(){s.ui=s.ui||{};s.ui.mute=!s.ui.mute;if(!s.ui.mute)somArma(s.weapon||5,1);save();if(combat)drawEvent();else render()}
function bang(o){const a=acx();if(!a||!sndOn())return;try{const t0=a.currentTime+(o.t||0),dur=o.dur||.2,vol=o.vol||.6;
 if(!_nb){const n=Math.floor(a.sampleRate*2),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;_nb=b}
 const src=a.createBufferSource();src.buffer=_nb;const f=a.createBiquadFilter();f.type=o.hp?'highpass':'lowpass';const f0=o.f||3000;f.frequency.setValueAtTime(f0,t0);if(!o.hp)f.frequency.exponentialRampToValueAtTime(Math.max(60,f0*.12),t0+dur);
 const g=a.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.004);g.gain.exponentialRampToValueAtTime(.0008,t0+dur);
 src.connect(f);f.connect(g);g.connect(a.destination);src.start(t0,Math.random()*1.2);src.stop(t0+dur+.05);
 if(o.low){const os=a.createOscillator(),g2=a.createGain();os.type='sine';os.frequency.setValueAtTime(o.low,t0);os.frequency.exponentialRampToValueAtTime(28,t0+dur*.7);g2.gain.setValueAtTime(vol*.95,t0);g2.gain.exponentialRampToValueAtTime(.0008,t0+dur*.7);os.connect(g2);g2.connect(a.destination);os.start(t0);os.stop(t0+dur)}}catch(e){}}
function tone(o){const a=acx();if(!a||!sndOn())return;try{const t0=a.currentTime+(o.t||0),os=a.createOscillator(),g=a.createGain();os.type=o.w||'square';os.frequency.setValueAtTime(o.f,t0);if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t0+o.dur);g.gain.setValueAtTime(o.vol||.15,t0);g.gain.exponentialRampToValueAtTime(.0008,t0+o.dur);os.connect(g);g.connect(a.destination);os.start(t0);os.stop(t0+o.dur+.02)}catch(e){}}
function wCat(i){const W=WEAP[i]||WEAP[0];if(!W.mag)return'melee';if(W.sniper)return'sniper';if(W.spread)return'shotgun';if(i===18)return'sniper';if(W.auto)return W.p>=45?'rifle':'smg';if(i===10)return'rifle1';if(/Revólver/.test(W.n))return'revolver';return'pistol'}
const SFX={
 pistol:t=>bang({t,dur:.17,f:5200,low:150,vol:.7}),
 revolver:t=>{bang({t,dur:.3,f:3800,low:110,vol:.85});bang({t:t+.11,dur:.35,f:1200,vol:.12})},
 shotgun:t=>{bang({t,dur:.5,f:2600,low:75,vol:1});bang({t:t+.14,dur:.5,f:900,vol:.15})},
 smg:t=>bang({t,dur:.09,f:5600,low:170,vol:.5}),
 rifle:t=>{bang({t,dur:.16,f:6500,low:110,vol:.75})},
 rifle1:t=>{bang({t,dur:.3,f:6200,low:95,vol:.9});bang({t:t+.12,dur:.6,f:1500,vol:.18})},
 sniper:t=>{bang({t,dur:.65,f:3400,low:55,vol:1});bang({t:t+.2,dur:1.1,f:900,vol:.25})},
 melee:t=>{bang({t,dur:.12,f:2500,hp:1,vol:.25});bang({t:t+.08,dur:.12,f:400,low:90,vol:.6})},
 boom:t=>{SOM.tocar({eventos:[{k:'estalo',t,vol:1,hp:900,dur:.012},{k:'corpo',t,vol:1,f0:2600,f1:50,dur:1.1},{k:'grave',t,vol:1,f:38,dur:.9},{k:'raspa',t:t+.15,vol:.15,f0:3000,f1:600,dur:.6}],distorcao:1,cauda:1,corte:18000,vol:1,pan:0})},
 reload:t=>{tone({t,f:1800,dur:.03,vol:.12});tone({t:t+.16,f:900,dur:.05,vol:.16});tone({t:t+.42,f:2400,f2:1200,dur:.06,vol:.14})},
 empty:t=>tone({t,f:2600,dur:.025,vol:.12}),
 jam:t=>{tone({t,f:700,dur:.05,vol:.14});tone({t:t+.07,f:500,dur:.05,vol:.12})},
 hurt:t=>{bang({t,dur:.12,f:500,low:70,vol:.55});if(typeof navigator!=='undefined'&&navigator.vibrate)try{navigator.vibrate(60)}catch(e){}},
 heal:t=>{tone({t,f:500,f2:1100,dur:.25,w:'sine',vol:.12})},
 head:t=>tone({t,f:1600,f2:2600,dur:.08,w:'triangle',vol:.12}),
 win:t=>{[523,659,784,1046].forEach((f,k)=>tone({t:t+k*.11,f,dur:.18,w:'triangle',vol:.13}))},
 lose:t=>{[392,330,262,196].forEach((f,k)=>tone({t:t+k*.16,f,dur:.25,w:'sawtooth',vol:.08}))},
 siren:t=>{for(let k=0;k<4;k++)tone({t:t+k*.35,f:k%2?700:950,f2:k%2?950:700,dur:.34,w:'sine',vol:.07})},
 surr:t=>tone({t,f:660,f2:440,dur:.3,w:'sine',vol:.1})};
function sfx(k,t){if(!sndOn()||typeof window==='undefined')return;const f=SFX[k];if(f)f(t||0)}
// tiro de verdade: cada arma tem seu som (src/audio/tiros.ts, data/sons_armas.json)
const SOM=criarMotorDeSom(acx,sndOn);
const CAT_ARMA={pistol:5,revolver:4,shotgun:7,smg:8,rifle:17,rifle1:10,sniper:21,melee:0};
const nomeArma=wi=>(WEAP[wi]||WEAP[0]).n;
/** Toca n tiros (ou golpes) da arma wi; dist 0 = teu, 1 = longe; pan -1..1. */
function somArma(wi,n,t0,dist,pan){if(!sndOn()||typeof window==='undefined')return;SOM.tiro(nomeArma(wi),n||1,dist||0,t0||0,pan||0)}
function sfxShots(cat,n,t0,dist){somArma(typeof cat==='number'?cat:(CAT_ARMA[cat]??5),n,t0,dist?.55:0)}

// ---------- combate 3.0 ----------
Object.assign(INTS,{rend:{e:'🏳️',t:'se rendeu'},foge:{e:'🏃',t:'vai fugir'},call:{e:'📣',t:'chamando reforço'},reload:{e:'🔄',t:'recarregando'}});
ETY.lider={n:'Líder',e:'⭐',hp:1.2,acc:.06};
function cPrep(c){if(c._p)return;c._p=1;const W=WEAP[s.weapon];c.ammo=W.mag||0;c.adr=0;c.tgt=0;c.st={sh:0,hit:0,hd:0,cr:0,dmg:0,tk:0};c.bleed=0;c.jam=false;c.flank=0;c.focus=0;c.siren=0;
 c.copFight=c.en.some(e=>/PM|Polícia|ROTAM|BOPE|Civil|cop/i.test(e.n));
 c.en.forEach(e=>{if(!e.ty){e.ty=e.boss?'normal':pick(['normal','normal','atirador','tanque','rapido','doido']);const T=ETY[e.ty];if(T.hp){e.hp=Math.round(e.hp*T.hp);e.max=e.hp}if(T.acc)e.acc=Math.max(.2,e.acc+T.acc)}e.mor=e.mor??(e.boss?100:ri(55,90));e.int=nextInt(e)})}
function nextInt(e){if(e.out)return e.int;const r=Math.random();if(e.boss&&!e.called&&e.hp<e.max*.55)return'call';
 if(!e.boss&&e.ty!=='doido'&&e.mor<25){return e.hp<e.max*.5&&Math.random()<.55?'rend':'foge'}
 if(e.ty==='atirador')return r<.5?'aim':r<.8?'atk':'cover';if(e.ty==='tanque')return r<.4?'rush':'atk';
 return e.boss?(r<.35?'aim':r<.5?'cover':'atk'):r<.55?'atk':r<.75?'aim':r<.88?'cover':'rush'}
function setTgt(i){if(!combat||!combat.en[i]||combat.en[i].hp<=0)return;combat.tgt=i;drawEvent()}
function moraleHit(ex,v){combat.en.forEach(o=>{if(o!==ex&&o.hp>0&&!o.boss)o.mor=Math.max(0,(o.mor??70)-v)})}
/** A arma que o inimigo usa (pro som): polícia de .40 ou fuzil, soldado de facção misturado, vagabundo com o que tiver. */
function armaInimiga(e){if(e.w!=null)return e.w;const n=e.n||'';e.w=/BOPE|ROTAM|Choque/i.test(n)?pick([9,9,6]):/PM|Polícia|Civil|cop/i.test(n)?pick([6,6,9,7]):e.boss?pick([17,9,10]):/Soldado|Contenção|Frente/i.test(n)?pick([5,12,15,16,17,9,4,14]):pick([4,4,12,14,5,0]);return e.w}
function cAct(a){
 const c=combat;if(!c)return;cPrep(c);const L=[];const W=WEAP[s.weapon],cat=wCat(s.weapon),loud=!c._q&&!W.sil;c.hits={me:0,heal:0,en:{},fx:''};let myShots=0,sndT=0;
 const kill=t=>{t.hp=0;c.st.tk++;SC('kills_'+(t.boss?'boss':/PM|Polícia|ROTAM|BOPE|Civil/i.test(t.n)?'pol':/Soldado/.test(t.n)?'sol':'out'));SC('kw_'+s.weapon);moraleHit(t,ri(14,24))};
 const hitE=(t,d,byMe)=>{if(t.int==='cover'&&!c.flank)d=Math.round(d*.5);if(ETY[t.ty]&&ETY[t.ty].dodge&&Math.random()<ETY[t.ty].dodge){L.push(`💨 ${t.n} desviou!`);return false}
  t.hp-=d;const i=c.en.indexOf(t);c.hits.en[i]=(c.hits.en[i]||0)+d;c.adr=Math.min(100,c.adr+10);if(!t.boss)t.mor=Math.max(0,(t.mor??70)-Math.round(d/3));if(byMe){c.st.dmg+=d;SC('dmgD',d)}
  if(t.hp<=0){if(byMe)kill(t);else{t.hp=0;moraleHit(t,ri(10,20))}}return true};
 const tgt=()=>{let t=c.en[c.tgt];if(!t||t.hp<=0){t=alive().sort((x,y)=>x.hp-y.hp)[0];c.tgt=c.en.indexOf(t)}return t};
 const useAmmo=n=>{if(!W.mag)return true;if(c.jam){L.push('⚠️ Arma travada! Destrava primeiro.');if(loud)SOM.seco(true);return false}if(c.ammo<=0){L.push('🔫 Sem bala! Recarrega.');if(loud)SOM.seco(false);return false}c.ammo=Math.max(0,c.ammo-n);
  if(W.c<12000&&Math.random()<.035){c.jam=true;L.push('⚠️ A arma engasgou e travou!')}return true};
 const aimB=(s.aimB||0)*.01+(c.steady?.25:0);
 const shot=(t,accM,dmM,tag)=>{if(!t)return;c.st.sh++;SC('tiros');myShots++;if(Math.random()<Math.min(.97,W.acc+(c.aim?.15:0)+accM+aimB)){let d=Math.round(ri(W.d[0],W.d[1])*dmM*(c.fury?1.5:1)*(c.steady?1.3:1));const cr=Math.random()<(c.flank?.5:/Revólver/.test(W.n)?.24:W.sniper?.3:.12);if(cr){d=Math.round(d*1.8);c.st.cr++;SC('crits')}
   c.st.hit++;SC('acertos');if(hitE(t,d,true)){if(tag&&/CABEÇA/.test(tag)){c.st.hd++;SC('heads');if(loud)sfx('head',.08)}L.push(`${cr?'💥 CRÍTICO! ':tag||'🎯 '}Acertou ${t.n} (-${d})${t.hp<=0?' 💀':''}`)}return true}L.push('💨 Errou.');return false};
 if(a==='atk'){if(!W.mag){const t=tgt();c.hits.fx='shot';const d=Math.round(ri(W.d[0],W.d[1])+((s.str||5)-5));c.st.sh++;if(Math.random()<W.acc+aimB){c.st.hit++;hitE(t,d,true);L.push(`${W.e||'👊'} Pegou ${t.n} (-${d})${t.hp<=0?' 💀':''}`)}else L.push('💨 Errou o golpe.');if(loud)somArma(s.weapon,1)}
  else if(useAmmo(1)){const t=tgt();c.hits.fx='shot';shot(t,0,W.sniper?1.35:W.spread?1.25:1);if(W.spread){const o=alive().filter(x=>x!==t)[0];if(o){const d=Math.round(ri(W.d[0],W.d[1])*.5);hitE(o,d,true);L.push(`💥 Chumbo pegou ${o.n} também (-${d})`)}}if(loud)somArma(s.weapon,1)}c.aim=false;c.steady=false;c.flank=0}
 if(a==='head'){if(useAmmo(1)){c.hits.fx='shot';shot(tgt(),-.25+(W.sniper?.22:0),W.sniper?3.6:W.spread?1.6:2.5,'💀 NA CABEÇA! ');if(loud)somArma(s.weapon,1)}c.aim=false;c.steady=false;c.flank=0}
 if(a==='burst'){if(!W.auto)return;const n0=Math.min(c.ammo,5);if(useAmmo(n0)){c.hits.fx='burst';for(let k=0;k<3;k++){const al=alive();if(!al.length)break;shot(k===0?tgt():pick(al),-.15,.8,'🔁 ')}if(loud)somArma(s.weapon,n0)}c.aim=false;c.steady=false;c.flank=0}
 if(a==='melee'){const t=tgt();if(!t)return;c.hits.fx='shot';const d=ri(6,13)+((s.str||5)-5)+(s.weapon&&W.mag?3:0);c.st.sh++;if(Math.random()<.72){c.st.hit++;hitE(t,d,true);L.push(`🤜 ${W.mag?'Coronhada':'Porrada'} em ${t.n} (-${d})${t.hp<=0?' 💀':''}`);if(!t.boss&&t.hp>0)t.int='cover'}else L.push('💨 Ele se esquivou.');if(loud)somArma(W.mag?0:s.weapon,1);c.flank=0}
 if(a==='steady'){c.steady=true;L.push('🎯 Respirou fundo e travou a mira. Próximo tiro: +precisão e +dano.')}
 if(a==='supp'){if(!W.mag||c.ammo<4){L.push('Precisa de 4 balas pra suprimir.');return}if(!useAmmo(4))return;c.hits.fx='burst';c.supp=1;alive().forEach(e=>{if(!e.boss){e.int='cover';e.mor=Math.max(0,(e.mor??70)-12)}});const t=pick(alive());if(t&&Math.random()<.4){const d=Math.round(ri(W.d[0],W.d[1])*.5);hitE(t,d,true);L.push(`🌪️ Fogo de supressão! ${t.n} tomou de raspão (-${d}). Todo mundo se escondeu.`)}else L.push('🌪️ Fogo de supressão! Os caras se jogaram no chão.');if(loud)somArma(s.weapon,4);SC('tiros',4);c.st.sh+=4}
 if(a==='flank'){c.flank=2;L.push('🏃 Correu pelo beco pra flanquear. Próximo ataque ignora cobertura e tem 50% de crítico, mas tu fica exposto.')}
 if(a==='unjam'){if(!c.jam)return;c.jam=false;L.push('🔧 Destravou a arma.');if(loud)SOM.seco(true)}
 if(a==='reload'){c.ammo=W.mag;c.jam=false;L.push(`🔄 Recarregou (${W.mag} balas).`);if(loud&&sndOn())SOM.recarga(nomeArma(s.weapon))}
 if(a==='fury'){if(c.adr<100)return;c.adr=0;c.hits.fx='fury';alive().forEach(e=>{const d=Math.round(ri(W.d[0],W.d[1])*1.2+8);hitE(e,d,true);if(!e.boss)e.mor=Math.max(0,e.mor-20)});L.push('🔥 ADRENALINA! Tu foi pra cima de todo mundo!');if(loud)somArma(s.weapon,W.auto?6:3)}
 if(a==='cover'){c.cover=true;c.aim=true;L.push('🧱 Se protegeu e mirou melhor.')}
 if(a==='gran'){if(!s.items.gran)return;s.items.gran--;c.hits.fx='boom';SC('gran');alive().forEach(e=>{hitE(e,ri(20,38),true);if(!e.boss)e.mor=Math.max(0,e.mor-25)});L.push('💣 Granada! Todo mundo tomou dano.');if(loud)sfx('boom')}
 if(a==='kit'){if(!s.items.kit)return;s.items.kit--;s.health=clamp(s.health+30);c.bleed=0;c.hits.heal=30;L.push('🩹 Usou kit médico (+30) e estancou o sangue.');if(loud)sfx('heal')}
 if(a==='call'){if(c.cd>0||(!allyM().length&&!c.allyG&&!c.aff))return;c.cd=4;c.rally=true;L.push('📣 Tu gritou e a tropa foi pra cima com tudo!')}
 if(a==='focus'){if(!allyM().length||c.fcd>0)return;c.focus=1;c.fcd=2;L.push(`👉 Mandou a tropa toda em ${tgt().n}!`)}
 if(a==='flee'){const ch=.32+carFuga()+s.health/400-alive().length*.04;if(Math.random()<ch){c.log.unshift('🏃 Tu conseguiu fugir!');return endCombat('flee')}L.push('🏃 Tentou fugir e não deu.')}
 if(a==='auto'){c._q=true;const sh0=c.st.sh;for(let k=0;k<60&&combat;k++){const C=combat;cPrep(C);const W0=WEAP[s.weapon];if(C.jam)cAct('unjam');else if(s.health<35&&s.items.kit)cAct('kit');else if(C.adr>=100)cAct('fury');else if(W0.mag&&C.ammo<=0)cAct('reload');else if(C.cd===0&&(allyM().length||C.allyG||C.aff))cAct('call');else if(W0.auto&&alive().length>1&&C.ammo>=3)cAct('burst');else cAct('atk')}
  c._q=false;somArma(s.weapon,Math.min(8,Math.max(2,(c.st.sh-sh0))));if(combat===c){save();drawEvent()}return}
 // aliados
 const reps=c.rally?2:1;
 for(let r=0;r<reps;r++){
  allyM().forEach((m,k)=>{let t=c.focus?tgt():alive()[0];if(!t)return;const W2=m.w?WEAP[m.w]:null;if(Math.random()<(W2?W2.acc:.5)+m.skill*.04+((m.aim||5)-5)*.03+(c.focus?.1:0)){const d=Math.round(((W2?ri(W2.d[0],W2.d[1])*.8:ri(3+m.skill*2,6+m.skill*3))+s.tl*3+((m.str||5)-5))*(c.focus?1.15:1));const was=t.hp>0;hitE(t,d,false);if(was&&t.hp<=0){m.kills=(m.kills||0)+1;SC('crewK')}if(k<3)L.push(`${W2?W2.e:'💪'} ${m.n.split(' ')[0]} acertou ${t.n} (-${d})${t.hp<=0?' 💀':''}`)}});
  if(c.allyG&&alive().length&&Math.random()<.7){const t=alive()[0],d=ri(8,15);hitE(t,d,false);L.push(`🤝 Aliado da ${GANGS[c.allyG].s} acertou ${t.n} (-${d})`)}
  if(c.aff&&alive().length&&Math.random()<.7){const t=alive()[0],d=ri(8,16);hitE(t,d,false);L.push(`🤝 Parceiro do ${c.aff} acertou ${t.n} (-${d})`)}
 }
 if(loud)allyM().slice(0,3).forEach((m,k)=>somArma(m.w||5,1,.22+k*.11,.3,-.5+k*.25));
 c.rally=false;c.focus=0;if(c.cd>0&&a!=='call')c.cd--;if(c.fcd>0&&a!=='focus')c.fcd--;if(c.fury)c.fury--;if(c.flank>0&&a!=='flank')c.flank--;
 if(!alive().length){c.log=L.concat(c.log);return endCombat('win')}
 // inimigos
 const vr=VESTS[s.vest].r;let eS=0;const eW=[];
 for(const e of alive()){
  const am=allyM(),tp=1/(1+am.length*.4+(c.allyG?.3:0)),T=ETY[e.ty]||ETY.normal;
  if(e.int==='rend'){e.hp=0;e.rend=1;e.out=1;SC('rendidos');L.push(`🏳️ ${e.n} largou a arma e se rendeu!`);if(loud)sfx('surr',.3);moraleHit(e,8);continue}
  if(e.int==='foge'){if(Math.random()<.7){e.hp=0;e.fled=1;e.out=1;L.push(`🏃 ${e.n} meteu o pé e fugiu!`);moraleHit(e,6);continue}e.int='atk'}
  if(e.int==='call'){e.called=1;const g=Object.keys(GANGS).find(x=>e.n.includes(GANGS[x].boss));const n=ri(1,2);for(let k=0;k<n;k++){const ne=g?gangSol(g):thug(3);ne.max=ne.hp;ne.ty='normal';ne.mor=ri(60,85);ne.int='atk';c.en.push(ne)}L.push(`📣 ${e.n} chamou reforço! Chegaram mais ${n}.`);e.int=nextInt(e);continue}
  if(e.int==='cover'){e.int=nextInt(e);continue}
  if(e.int==='reload'){e.int=nextInt(e);continue}
  const dm=(e.int==='aim'?1.6:e.int==='rush'?1.25:1)*(T.dmg||1),ac=e.acc+(e.int==='aim'?.15:0)+(e.int==='rush'?-.05:0)-(c.supp?.25:0)+(c.flank?.1:0);eS++;eW.push(armaInimiga(e));
  if(Math.random()<tp){if(Math.random()<ac*(c.cover?.5:1)){const d=Math.round(ri(e.atk[0],e.atk[1])*dm*(1-vr)*1.6);s.health=clamp(s.health-d);c.hits.me+=d;SC('dmgT',d);c.adr=Math.min(100,c.adr+8);L.push(`🩸 ${e.n} te acertou (-${d})${e.int==='aim'?' 🎯':''}`);
    if(d>=16&&!c.bleed&&Math.random()<.3){c.bleed=3;L.push('🩸 Tu tá sangrando! Usa um kit.')}}else if(e.int==='aim')L.push(`😮‍💨 ${e.n} mirou e errou.`)}
  else if(am.length&&Math.random()<ac){const m=pick(am),d=Math.round(ri(e.atk[0],e.atk[1])*dm*(1-VESTS[m.v||0].r));m.hp=(m.hp??100)-d;L.push(`🩸 ${e.n} acertou ${m.n.split(' ')[0]} (-${d})`);
   if(m.hp<35&&m.kits>0){m.kits--;m.hp+=30;L.push(`🩹 ${m.n.split(' ')[0]} usou um kit.`)}
   if(m.hp<=0){c.allies=c.allies.filter(x=>x!==m.id);if(Math.random()<.4){if(m.w)s.arsenal.push(m.w);s.crew=s.crew.filter(x=>x!==m);if(m.biel)s.bielCrew=false;SC('crewDead');L.push(`⚰️ ${m.n} caiu na treta.`);log(`⚰️ ${m.n} morreu numa treta.`)}else{m.hp=5;m.loy=clamp(m.loy-8);L.push(`🤕 ${m.n} ficou ferido e saiu da treta.`)}}}
  e.int=nextInt(e);
 }
 if(loud)eW.slice(0,4).forEach((w,k)=>somArma(w,1,.42+k*.13,.6,.35+k*.15));
 if(!alive().length&&s.health>0){c.log=L.concat(c.log).slice(0,9);return endCombat('win')}
 if(c.hits.me&&loud)sfx('hurt',.45);
 if(c.bleed>0){c.bleed--;s.health=clamp(s.health-3);c.hits.me+=3;L.push('🩸 Sangrando (-3)')}
 c.supp=0;c.cover=false;c.round++;
 if(c.lethal&&!c.copFight&&!c.siren&&c.round>=7&&!s._autoOn){c.siren=c.round+3;L.push('🚨 Sirene ao longe! A PM chega em 3 rodadas.');if(loud)sfx('siren')}
 if(c.siren&&c.round>=c.siren&&!c.copsIn){c.copsIn=1;c.copFight=1;s.heat=clamp(s.heat+12);for(let k=0;k<2;k++){const p=cop();p.max=p.hp;p.ty='normal';p.mor=80;p.int='atk';c.en.push(p)}L.push('🚔 A PM chegou atirando em todo mundo!');if(loud)sfx('siren')}
 c.log=L.concat(c.log).slice(0,9);
 if(s.health<=0)return endCombat('lose');
 if(a!=='auto'&&!c._q){save();drawEvent()}
}
function endCombat(r){
 const c=combat;combat=null;c._done=1;cPrep(c);
 const kd=c.en.filter(e=>e.hp<=0&&!e.rend&&!e.fled).length;
 s.kills+=kd;s.fightsT=(s.fightsT||0)+1;if(r==='win'&&typeof garHit==='function')garHit(s.place,c.en.filter(e=>e.hp<=0&&!e.rend&&!e.fled&&/Soldado/.test(e.n)).length);
 SC(r==='win'?'vit':r==='lose'?'der':'fuga');if(r==='win'){SC('seq');SM('seqMax',stv('seq'))}else if(s.st)s.st.seq=0;
 if(r==='win'&&/Invad|INVAS|invadir|Tomar/i.test(c.title))SC('invV');
 SM('maxKillsFight',kd);
 const acc=c.st.sh?Math.round(c.st.hit/c.st.sh*100):0;
 s.lastFight={t:c.title,r,k:kd,acc,dmg:c.st.dmg,hd:c.st.hd,rd:c.round,m:s.month};
 if(c.restoreW!=null){s.weapon=c.restoreW}
 (c.all0||[]).map(memb).filter(Boolean).forEach(m=>{m.fights=(m.fights||0)+1});
 if(typeof window!=='undefined'&&!c._q0)sfx(r==='win'?'win':r==='lose'?'lose':'empty',.5);
 if(r==='win'){gainRep(2);c.allies.map(memb).filter(Boolean).forEach(m=>{m.loy=clamp(m.loy+5)});c.onWin&&c.onWin();
  const rd=c.en.filter(e=>e.rend);if(rd.length&&s.alive)rendEvent(rd,c)}
 else if(r==='lose'){if(s.health<=0){if(c.lethal&&Math.random()<(c.deadly?.55:.4)){die('violencia');save();render();drawEvent();return}hospital();if(c.lethal){s.health=10;log('😵 Te deixaram pra morrer, mas tu sobreviveu por pouco.')}}c.onLose&&c.onLose()}
 else c.onFlee?c.onFlee():c.onLose&&c.onLose();
 if(c.st.sh||kd)log(`⚔️ ${c.title}: ${r==='win'?'vitória':r==='lose'?'derrota':'fuga'} · ${c.round} rodadas · 💀 ${kd} · 🎯 ${acc}% de precisão · 💥 ${c.st.dmg} de dano${c.st.hd?` · ${c.st.hd} na cabeça`:''}.`);
 if(s&&s.alive&&s.health<=0)hospital();
 save();render();drawEvent();
}
function rendEvent(rd,c){const g=Object.keys(GANGS).find(x=>rd.some(e=>e.n.includes(GANGS[x].s)));const n=rd.length;
 showEvent({title:`🏳️ ${n} rendido${n>1?'s':''}`,face:rd[0].f,text:`${n>1?'Eles largaram':'Ele largou'} a arma e ${n>1?'tão':'tá'} de joelho pedindo pra sair vivo. O que tu faz?`,choices:[
  {t:'🗣️ Interrogar',fn:()=>{const r=Math.random();if(r<.4){const v=Math.round(P(ri(3000,12000))*n);s.cash+=v;log(`🗣️ Abriu onde ficava o dinheiro guardado. +${fmt(v)}.`)}else if(r<.7&&g){s.pol.inv=clamp(s.pol.inv-5);GANGS[g].pow=Math.max(10,(GANGS[g].pow||50)-3);log(`🗣️ Contou o esquema da ${GANGS[g].s}. Eles ficaram mais fracos.`)}else log('🗣️ Não abriu nada que prestasse.');SC('interrog')}},
  {t:'👋 Liberar (respeito)',fn:()=>{gainRep(3);SC('poupados',n);log('👋 Liberou os rendidos. A quebrada comentou que tu tem palavra.')}},
  {t:'🔗 Amarrar e deixar lá',fn:()=>{s.heat=clamp(s.heat+3);log('🔗 Deixou os caras amarrados e vazou.')}}]})}
function drawCombat(){
 const c=combat;cPrep(c);const W=WEAP[s.weapon],H=c.hits||{me:0,heal:0,en:{}};c.hits=null;const am=allyM();
 const canCall=c.cd===0&&(am.length||c.allyG||c.aff),tg=c.en[c.tgt]&&c.en[c.tgt].hp>0?c.tgt:c.en.findIndex(e=>e.hp>0);
 const ens=c.en.map((e,i)=>{const T=ETY[e.ty]||ETY.normal,I=INTS[e.int]||INTS.atk,st=e.rend?'🏳️ rendido':e.fled?'🏃 fugiu':'';return`<div class="fighter ${e.hp<=0?'dead':''} ${e.out?'out':''} ${H.en[i]?'hit':''} ${i===tg?'tgt':''}" onclick="setTgt(${i})">${e.hp>0?`<span class="intent" title="${I.t}">${I.e}</span>`:''}${H.en[i]>1?`<span class="dmg">-${H.en[i]}</span>`:''}${face(e.f,e.boss?54:42)}<b>${e.boss?'👑 ':''}${e.n}</b>${T.e?`<small class="ety">${T.e} ${T.n}</small>`:''}${st?`<small class="ety">${st}</small>`:`<div class="hpb"><div style="width:${Math.max(0,e.hp/e.max*100)}%"></div></div><small>${Math.max(0,Math.round(e.hp))}/${e.max}</small>${e.hp>0&&!e.boss?`<div class="morb" title="moral"><div style="width:${e.mor}%"></div></div>`:''}`}</div>`}).join('');
 const ammo=W.mag?`<span class="ammo ${c.ammo<=0?'out':c.ammo<=W.mag/4?'low':''}">${c.jam?'⚠️ TRAVADA ':''}${'▮'.repeat(Math.min(12,Math.ceil(c.ammo/Math.max(1,W.mag/12))))}<i>${c.ammo}/${W.mag}</i></span>`:'<span class="ammo">🥊 corpo a corpo</span>';
 const acc=c.st.sh?Math.round(c.st.hit/c.st.sh*100):0;
 const me=`<div class="fighter me ${H.me?'hit':''}">${H.me?`<span class="dmg">-${H.me}</span>`:''}${H.heal?`<span class="dmg heal">+${H.heal}</span>`:''}${face(myFace(),54)}<div class="info"><b>${esc(s.name)} ${c.cover?'🧱':''}${c.aim||c.steady?'🎯':''}${c.flank?'🏃':''}${c.bleed?'🩸':''}</b><div class="hpb"><div style="width:${s.health}%;background:linear-gradient(90deg,#3ddc84,#a8ff60)"></div></div><small>❤️ ${Math.round(s.health)} · ${W.n}${s.vest?' · 🦺':''}</small><div class="wrow">${s.weapon?wIcon(s.weapon,46):''}${ammo}</div><div class="adr"><div style="width:${c.adr}%"></div><span>🔥 ${c.adr>=100?'ADRENALINA PRONTA':'adrenalina '+c.adr+'%'}</span></div></div></div>`;
 const allies=am.length||c.allyG||c.aff?`<div class="faces-row" style="justify-content:center;margin:4px 0">${am.map(m=>`<div class="ally">${face(m.face,30)}<i style="width:${Math.max(0,m.hp??100)}%"></i></div>`).join('')}${c.allyG?`<span class="tagl">🤝 ${GANGS[c.allyG].s}</span>`:''}${c.aff?`<span class="tagl">🤝 ${c.aff}</span>`:''}</div>`:'';
 const gun=W.mag>0,noA=gun&&(c.ammo<=0||c.jam),bt=(a,t,dis,cl)=>`<button class="${cl||'alt'}" ${dis?'disabled':''} onclick="cAct('${a}')">${t}</button>`;
 $('#md').innerHTML=`<div class="cb-wrap ${H.me?'shake':''} ${H.fx?'fx-'+H.fx:''}"><div class="cb-top"><div class="cb-hd"><h2>${c.title}</h2><button class="alt snd" onclick="toggleSnd()">${s.ui&&s.ui.mute?'🔇':'🔊'}</button></div><small>⚔️ Rodada ${c.round}${c.lethal?' · ☠️ pode morrer':''} · 🎯 ${acc}% · 💀 ${c.st.tk}${c.siren?` · <b style="color:#ff4d5e">🚨 ${c.copsIn?'PM NA ÁREA':'PM em '+Math.max(0,c.siren-c.round)}</b>`:''}</small><small>Toque num inimigo pra mirar nele. Moral baixa faz eles fugirem ou se renderem.</small></div>
  <div class="ens-grid">${ens}</div><div class="vs">VS</div>${me}${allies}
  <div class="clog">${c.log.map((l,i)=>`<div style="opacity:${Math.max(.35,1-i*.12)}">${l}</div>`).join('')}</div>
  <div class="cbsec">🔫 ATAQUE</div><div class="cbt2">
   ${c.jam?bt('unjam','🔧 Destravar',0,''):bt('atk',`${W.e||'👊'} ${gun?'Atirar':'Bater'}`,noA,'')}
   ${gun?bt('head','💀 Na cabeça',noA):bt('melee','🤜 Porrada',0)}
   ${W.auto?bt('burst','🔁 Rajada',c.ammo<3||c.jam):gun?bt('melee','🤜 Coronhada',0):bt('steady','🎯 Mirar',c.steady)}
   ${gun?bt('reload','🔄 Recarregar',c.ammo>=W.mag&&!c.jam,c.ammo<=0?'':'alt'):''}
   ${gun?bt('supp','🌪️ Supressão',c.ammo<4||c.jam):''}
   ${gun?bt('steady','🎯 Mirar',c.steady):''}
  </div><div class="cbsec">🧠 TÁTICA E EQUIPE</div><div class="cbt2">
   ${bt('cover','🧱 Cobertura')}${bt('flank','🏃 Flanquear',c.flank)}
   ${bt('call',`📣 Tropa${c.cd>0?` ⏱${c.cd}`:''}`,!canCall)}${bt('focus',`👉 Foco${c.fcd>0?` ⏱${c.fcd}`:''}`,!am.length||c.fcd>0)}
   ${bt('gran',`💣 ×${s.items.gran}`,!s.items.gran)}${bt('kit',`🩹 ×${s.items.kit}`,!s.items.kit)}
   ${bt('flee','🏃 Fugir',!c.canFlee)}
   <button class="${c.adr>=100?'fury':'alt'} full" ${c.adr>=100?'':'disabled'} onclick="cAct('fury')">🔥 ADRENALINA ${c.adr>=100?'— ataca todo mundo':c.adr+'%'}</button>
   <button class="alt full" onclick="cAct('auto')">⏩ Resolver rápido</button>
  </div></div>`;
 $('#ov').classList.add('on');
}

// ---------- ganchos de estatística ----------
const _trade17=trade;trade=function(m,id,q){const c0=s.cash;const r=_trade17.apply(this,arguments);if(m==='sell'&&s.cash>c0){SC('vend',q);SC('vendR',s.cash-c0);SM('maxVenda',s.cash-c0)}if(m==='buy'&&s.cash<c0){SC('comprado',q);SC('compradoR',c0-s.cash)}return r};
const _zap17=zapPay;zapPay=function(o,q){const c0=s.cash;const r=_zap17.apply(this,arguments);if(s.cash>c0){SC('vend',q);SC('vendR',s.cash-c0);SM('maxVenda',s.cash-c0);SC('zapN')}return r};
const _mb17=monthlyBocas;monthlyBocas=function(){const r=_mb17.apply(this,arguments);(s.bocas||[]).forEach(b=>{const h=b.hist&&b.hist[b.hist.length-1];if(h&&!h._c){h._c=1;SC('bocaVend',h.sold||0);SC('bocaR',Math.max(0,h.net||0))}});return r};
const _hosp17=hospital;hospital=function(){SC('hosp');return _hosp17.apply(this,arguments)};
const _pe17=policeEvent;policeEvent=function(){SC('enq');return _pe17.apply(this,arguments)};
const _arr17=arrest;arrest=function(){const was=!!s.prison;if(!was&&typeof polImunidade==='function'&&polImunidade())return;const r=_arr17.apply(this,arguments);if(!was&&s.prison){SC('presoN');s.st.lastArr=s.month}return r};
const _br17=bocaRaid;bocaRaid=function(){SC('batidas');return _br17.apply(this,arguments)};
const _ob17=openBoca;openBoca=function(){const n=s.bocas.length;const r=_ob17.apply(this,arguments);if(s.bocas.length>n)SC('bocasAb');return r};
const _lb17=loseBoca;loseBoca=function(){SC('bocasPerd');return _lb17.apply(this,arguments)};
const _lav17=doLavar;doLavar=function(){const c0=s.cash;const r=_lav17.apply(this,arguments);if(s.cash<c0)SC('lav',c0-s.cash);return r};
const _dom17=dominar;dominar=function(){SC('dom');return _dom17.apply(this,arguments)};
const _mt17=monthTick;monthTick=function(prison){if(prison)SC('cadeiaM');return _mt17.apply(this,arguments)};

// ===== v17: aba Rua recriada + corres novos + ficha criminal completa =====
const RSUB2=dados_ui.RSUB2;
function ruaSeg(){return''}
const _tabRua16=tabRua;
function ruaTitle(){let t=RANKS_RUA[0],n=null;for(let k=0;k<RANKS_RUA.length;k++){if(s.rep>=RANKS_RUA[k][0]){t=RANKS_RUA[k];n=RANKS_RUA[k+1]||null}}return{t:t[1],n,lo:t[0]}}
function ruaHero(){const T=ruaTitle(),vit=stv('vit'),tot=vit+stv('der')+stv('fuga'),wr=tot?Math.round(vit/tot*100):0;
 const tag=s.member?`<span class="rtag" style="--c:${GANGS[s.member].c}">🏴 ${typeof crkN==='function'?crkN(s.rank):RANKS[s.rank]} · ${GANGS[s.member].s}</span>`:s.bonde?`<span class="rtag" style="--c:#ffc93c">👑 ${esc(s.bonde.n)}</span>`:'<span class="rtag">🚶 Correndo sozinho</span>';
 const prog=T.n?Math.round((s.rep-T.lo)/(T.n[0]-T.lo)*100):100;
 return`<div class="rhero"><div class="rh-top">${face(myFace(),62,'ring')}<div class="nb"><small class="rh-k">FICHA DA RUA</small><b>${esc(s.name)} "${esc(T.t)}"</b><div class="rh-tags">${tag}${s.heat>=60?'<span class="rtag" style="--c:#ff4d5e">🔥 Procurado</span>':''}${s.prison?'':s.weapon?`<span class="rtag">${WEAP[s.weapon].e||'🔫'} ${WEAP[s.weapon].n}</span>`:''}</div></div></div>
 <div class="rh-kpi"><div><b>${s.kills||0}</b><small>💀 vítimas</small></div><div><b>${s.fightsT||0}</b><small>⚔️ tretas</small></div><div><b>${wr}%</b><small>🏆 vitórias</small></div><div><b>${s.arrests}</b><small>⛓️ prisões</small></div><div><b>${power()}</b><small>💪 força</small></div><div><b>${s.bocas.length}</b><small>🏪 bocas</small></div></div>
 <div class="rh-bars"><div><span>⭐ Respeito ${Math.round(s.rep)}${T.n?` → ${T.n[1]}`:''}</span><i><b style="width:${prog}%;background:linear-gradient(90deg,#ffc93c,#ff9f2e)"></b></i></div><div><span>🔥 Óleo ${Math.round(s.heat)}</span><i><b style="width:${s.heat}%;background:linear-gradient(90deg,#ff9f2e,#ff4d5e)"></b></i></div><div><span>🔎 Investigação ${Math.round(s.pol.inv)}</span><i><b style="width:${s.pol.inv}%;background:linear-gradient(90deg,#b67cff,#ff4d5e)"></b></i></div></div></div>`}
function ruaNav(){return`<div class="rseg rseg7">${RSUB2.map(([k,e,t])=>`<button class="${rsub===k?'on':''}" onclick="rsub='${k}';_anim=true;render();scrollTo(0,0)">${e}<small>${t}</small></button>`).join('')}</div>`}
tabRua=function(){
 if(!RSUB2.some(x=>x[0]===rsub))rsub='geral';
 let h=(rsub==='geral'?ruaHero():'')+ruaNav();
 if(rsub==='geral')h+=ruaGeral();
 else if(rsub==='faccoes')h+=(s.member||s.bonde?(typeof careerCard2==='function'?careerCard2():careerCard()):'')+_tabRua16();
 else if(rsub==='equipe')h+=forcaCard()+_tabRua16();
 else if(rsub==='arsenal')h+=arsenalTab();
 else if(rsub==='bonde')h+=_tabRua16()+affCard();
 else if(rsub==='policia')h+=policiaCard()+fichaCrimCard()+blindCard();
 else if(rsub==='ficha')h+=_ft18()+aposentadoriaCard();
 return h};
function ruaAlerts(){const L=[];s.bocas.forEach(b=>{if(b.raidAt>s.month)L.push(['🚨',`Batida chegando na boca de ${PLACES[b.i].n}`,`go('rua');rsub='geral'`])});
 (s.city.wars||[]).filter(w=>w.b==='EU').forEach(w=>L.push(['⚔️',`${GANGS[w.a].s} em guerra contigo`,'']));
 if(s.fowe)L.push(['💸',`Devendo ${fmt(s.fowe)} do consignado da facção`,'']);
 if(s.pol.inv>=80)L.push(['👮','Operação policial pode vir a qualquer momento','']);
 const ms=(s.missions||[]).filter(m=>m.i===s.place).length+((s.fm||[]).filter(m=>!m.done&&m.i===s.place).length);if(ms)L.push(['🎯',`${ms} missão(ões) aqui em ${pl().n}`,'']);
 return L.length?`<div class="card ralert"><h3>⚠️ AGORA</h3>${L.map(([e,t])=>`<div class="ral"><span>${e}</span>${t}</div>`).join('')}</div>`:''}
// ---------- RUA: cada coisa num lugar só ----------
function forcaCard(){let h='';
 const es=escolta();h+=`<div class="card"><h3>💪 TUA FORÇA: ${power()}</h3><div class="faces-row" style="margin-bottom:6px">${face(myFace(),40,'ring')}${es.slice(0,6).map(c=>face(c.face,34)).join('')}</div><small>Escolta: ${es.length} (até 6 lutam contigo) · 🎯 mira treinada +${s.aimB||0}% · ${s.lastFight?`última treta: ${s.lastFight.r==='win'?'✅':'❌'} ${esc(s.lastFight.t)} (💀${s.lastFight.k}, 🎯${s.lastFight.acc}%)`:'nenhuma treta ainda'}</small><div class="btns" style="margin-top:6px">${B(s.ui&&s.ui.mute?'🔇 Som desligado':'🔊 Som dos tiros ligado','toggleSnd()',0,'alt')}</div></div>`;
return h}
function policiaCard(){let h='';
 const D=s.npcs.delegado,SG=s.npcs.sgt,AD=s.npcs.adv;
 h+=`<div class="card"><h3>👮 POLÍCIA</h3>${bar('🔎 Investigação contra você',s.pol.inv,'linear-gradient(90deg,#b67cff,#ff4d5e)')}<small style="display:block;margin:6px 0">${s.pol.inv>=80?'🚨 Operação pode acontecer a qualquer momento!':s.pol.inv>=60?'⚠️ Tem inquérito aberto contra você.':s.pol.inv>=30?'👀 A polícia já sabe teu nome.':'😎 Ninguém tá de olho em você.'} Sobe com óleo, bocas e equipe grande. Chegando em 100 vem operação com mandado.</small>
  <div class="btns">${B('🫥 Dar um tempo (passa 1 mês)','sumir()',0,'alt')}${AD.known?B('⚖️ Advogado','npcAct("adv","consulta")',once('adv_consulta'),'alt'):''}${SG.known?B(s.arrego?'👮 Arrego ativo':'👮 Arrego com Sargento','npcAct("sgt","arrego")',0,'alt'):''}</div>${D.known?`<div style="margin-top:8px">${npcCard('delegado')}</div>`:''}</div>`;
return h}
function missoesCard(){let h='';
 h+=`<div class="card"><h3>🎯 MISSÕES DA RUA</h3>`;if(!s.missions.length)h+='<small>Nenhuma missão agora. Aparecem novas todo mês.</small>';
 s.missions.forEach(m=>{const M=MISSIONS[m.k],ok=m.i===s.place;h+=A(`${M.t}${M.lethal?' ☠️':''} · ${missDiff(M)}`,`${M.d(PLACES[m.i].n)} ${m.cash?fmt(m.cash):''} ${M.extra?'· '+M.extra:''} · +${M.rep} respeito · até ${MESES[m.until%12]}`,ok?B('Executar',`doMission(${m.id})`,0,'red'):B(`📍 Ir`,`goTo(${m.i})`,0,'alt'))});
 h+='</div>';return h}
function aposentadoriaCard(){return`<div class="card"><h3>🕊️ APOSENTADORIA</h3>${A('Largar o crime','Termina a vida',B('Largar','retire()',0,'alt'))}</div>`}
function ruaGeral(){return ruaAlerts()+missoesCard()+ameacasCard()+corresCard2()}
// ---------- corres novos ----------
function corresCard2(){
 const C=[['paredao','🎉','Organizar paredão',`${fmt(P(3000))} · vende da mochila`,0],['racha','🏁','Racha',car()?'aposta com teu carro':'precisa de veículo',!car()],['frete','🚚','Frete pro Paraguaio',`~${fmt(P(4000+s.rep*90))}`,0],['carteado','🃏','Carteado',`aposta ${fmt(P(500))}`,0],
  ['x1','🥊','X1 valendo','luta na mão, aposta',0],['cassino','🎲','Cassino clandestino',`${3-(s.casM===s.month?s.casN||0:0)} apostas`,0],['cigarro','🚬','Contrabando de cigarro',s.cig?`carga chegando · ${fmt(s.cig.v)}`:`lote ${fmt(P(4000))}`,!!s.cig],['facul','🎓','Festa universitária','vende bala/doce/erva +60%',0]];
 const done=k=>k==='cassino'?(s.casM===s.month&&(s.casN||0)>=3):once('rua_'+k);
 let h=`<div class="card"><h3>💸 CORRES DE RUA</h3><small>Cada um 1x por mês. Os de risco podem chamar a polícia.</small><div class="grid-acts" style="grid-template-columns:1fr 1fr;margin-top:8px">${C.map(([k,e,t,d,dis])=>`<button class="alt tile ${done(k)?'done':''}" ${done(k)||dis?'disabled':''} onclick="${['paredao','racha','frete','carteado'].includes(k)?`corre('${k}')`:`corre2('${k}')`}"><span>${e}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>`;
 const bn=s.bancas||[];
 h+=`<h3 class="sh3">🏦 RENDA PARADA (TODO MÊS)</h3>`;
 h+=A(`🎰 Bancas do bicho · ${bn.length}/3`,`${fmt(P(2500+s.rep*45))}+ cada${bn.length?` · último mês ${fmt(s.lastBancas||0)} · ${bn.map(i=>PLACES[i].n).join(', ')}`:''}`,B(`Abrir aqui ${fmt(P(20000))}`,"corre('banca')",bn.length>=3||bn.includes(s.place)||avail()<P(20000)));
 h+=A(`🕹️ Caça-níqueis nos bares · ${s.caca||0}/6`,`${fmt(P(1400))}/mês cada · 5% de apreensão por máquina${s.lastCaca!=null?` · último mês ${fmt(s.lastCaca)}`:''}`,B(`+1 ${fmt(P(6000))}`,"corre2('caca')",(s.caca||0)>=6||avail()<P(6000)));
 h+=A(`🏚️ Casa de guarda ${s.guarda?'✅':''}`,`Guarda carga dos outros em casa: ${fmt(P(4000+s.rep*60))}/mês · 7% de dar ruim por mês`,B(s.guarda?'Parar':'Aceitar',"corre2('guarda')",0,s.guarda?'alt':''));
 return h+'</div>'}
function corre2(k){if(s.prison)return;const key='rua_'+k;
 if(k==='caca'){const v=P(6000);if((s.caca||0)>=6||avail()<v)return;payAny(v);s.caca=(s.caca||0)+1;log(`🕹️ Botou mais um caça-níquel num bar (${s.caca}).`);save();render();return}
 if(k==='guarda'){s.guarda=!s.guarda;log(s.guarda?'🏚️ Aceitou ser casa de guarda. Agora tem carga dos outros no teu barraco.':'🏚️ Parou de guardar carga dos outros.');save();render();return}
 if(k==='cassino'){if(s.casM!==s.month){s.casM=s.month;s.casN=0}if(s.casN>=3)return toast('Já apostou 3 vezes esse mês');openSheet(cassinoSheet);return}
 if(once(key))return toast('Já fez esse corre esse mês');
 if(k==='x1'){showEvent({title:'🥊 X1 na quadra',text:'A galera fez a roda. Sem arma, só na mão. Quanto tu bota?',choices:[...[300,1500,5000].map(a=>({t:`🥊 Apostar ${fmt(P(a))}`,disabled:avail()<P(a),fn:()=>{mark(key);const v=P(a),en={f:mkFace('x1'+Math.random(),{g:'m',mo:2,brow:1,acc:Math.random()<.5?['chain']:[]}),n:pick(['Brabo do X1','Pitbull da quadra','Marrento','Cabeção do Ibura']),hp:30+Math.round(a/250),atk:[4,9+Math.round(a/1200)],acc:.6};
   const w0=s.weapon;s.weapon=0;startCombat({title:'🥊 X1 valendo',allies:false,canFlee:false,enemies:[en],intro:'Sem arma. Quem cair primeiro perde.',onWin:()=>{s.cash+=v;gainRep(3);SC('x1V');log(`🥊 Ganhou o X1! +${fmt(v)}.`)},onLose:()=>{payAny(v);log(`🥊 Apanhou no X1. -${fmt(v)}.`)}});combat.restoreW=w0;drawEvent()}})),{t:'Tô fora'}]});return}
 if(k==='cigarro'){const v=P(4000);if(avail()<v)return toast(liso());mark(key);payAny(v);s.cig={v,m:s.month};s.heat=clamp(s.heat+3);log(`🚬 Comprou um lote de cigarro do Paraguai por ${fmt(v)}. Revende no mês que vem.`);save();render();return}
 if(k==='facul'){const ids=['bala','doce','maconha','skunk','lolo'].filter(i=>s.inv[i]);if(!ids.length)return toast('Precisa de bala, doce, maconha, skunk ou loló na mochila');mark(key);
  if(Math.random()<.12){s.heat=clamp(s.heat+10);log('🚓 A segurança da faculdade chamou a PM.');policeEvent();save();render();return}
  let t=0,q=0;ids.forEach(i=>{const n=Math.min(s.inv[i],ri(10,30)*VOL);if(n){t+=Math.round(n*mid(i)*1.6*qMult(qOf(i)));q+=n;remInv(i,n)}});s.cash+=t;SC('vend',q);SC('vendR',t);s.clients+=2;gainRep(2);s.heat=clamp(s.heat+5);log(`🎓 Vendeu ${q} na festa universitária: +${fmt(t)}.`);toast(`🎓 +${fmt(t)}`);if(Math.random()<.35)meet('na festa da faculdade');save();render();return}
}
function cassinoSheet(){const n=3-(s.casM===s.month?s.casN||0:0);let h=`<div class="sh-hero" style="--hc:#5a1d3d"><div style="font-size:40px">🎲</div><div><b>Cassino clandestino</b><small>No fundo de um bar em ${pl().n} · ${n} apostas sobrando esse mês</small></div></div>`;
 const G=[['dados','🎲 Dados (dobra)',.46,2],['roleta','🎡 Roleta no vermelho',.47,2],['bj','🃏 Vinte e um',.48,2],['num','🔢 Número certo (×8)',.12,8]];
 [500,2000,10000].forEach(v=>{h+=`<h3 class="sh3">💵 APOSTA DE ${fmt(P(v))}</h3><div class="btns">${G.map(([k,t])=>B(t,`casBet('${k}',${v})`,n<=0||avail()<P(v),'alt')).join('')}</div>`});
 return h+`<small style="display:block;margin-top:8px">A casa sempre leva uma pontinha. E tem dia que a polícia aparece.</small>`}
function casBet(k,v0){if(s.casM!==s.month){s.casM=s.month;s.casN=0}if(s.casN>=3)return;const G={dados:[.46,2],roleta:[.47,2],bj:[.48,2],num:[.12,8]}[k],v=P(v0);if(!G||avail()<v)return;s.casN++;payAny(v);SC('apostas');
 if(Math.random()<.04){s.heat=clamp(s.heat+10);sheetFn=null;log('🚔 A polícia estourou o cassino!');policeEvent();save();render();return}
 if(Math.random()<G[0]){const w=v*G[1];s.cash+=w;SC('apostaG',w-v);toast(`🎲 Ganhou ${fmt(w)}!`);log(`🎲 Cassino: ganhou ${fmt(w)}.`)}else{SC('apostaP',v);toast(`🎲 Perdeu ${fmt(v)}`);log(`🎲 Cassino: perdeu ${fmt(v)}.`)}
 save();openSheet(cassinoSheet);render()}
function monthlyRua17(){
 if(s.cig&&s.cig.m<s.month){const c=s.cig;s.cig=null;if(Math.random()<.13){log(`🚬 A Receita apreendeu teu lote de cigarro. Perdeu ${fmt(c.v)}.`);s.heat=clamp(s.heat+4)}else{const v=Math.round(c.v*rnd(1.6,2.3));s.cash+=v;gainRep(1);log(`🚬 Revendeu o cigarro contrabandeado: +${fmt(v)}.`)}}
 if(s.caca){let lost=0;for(let k=0;k<s.caca;k++)if(Math.random()<.05)lost++;s.caca-=lost;const v=Math.round(P(1400)*s.caca);s.cash+=v;s.lastCaca=v;s.heat=clamp(s.heat+s.caca*.4);if(lost)log(`🕹️ A fiscalização levou ${lost} caça-níquel.`)}
 if(s.guarda){if(Math.random()<.07){s.guarda=false;s.heat=clamp(s.heat+15);s.pol.inv=clamp(s.pol.inv+8);log('🚨 A polícia achou a carga que tu guardava pros outros!');showEvent({title:'🚨 Acharam a carga guardada',text:'A PM bateu no teu barraco atrás da carga que não era tua.',choices:[{t:'😬 Encarar',fn:()=>policeEvent()}]})}else{const v=P(4000+s.rep*60);s.cash+=v;log(`🏚️ Casa de guarda: +${fmt(v)}.`)}}
}

// ---------- ficha criminal / estatísticas ----------
const ACHV=[['🩸','Primeira treta',()=>(s.fightsT||0)>=1],['💀','10 vítimas',()=>s.kills>=10],['☠️','50 vítimas',()=>s.kills>=50],['🔥','Sequência de 10 vitórias',()=>stv('seqMax')>=10],['🎯','100 tiros na cabeça',()=>stv('heads')>=100],['🏳️','Poupou 10 rendidos',()=>stv('poupados')>=10],
 ['💰','R$ 1 milhão vendido na mão',()=>stv('vendR')>=1e6],['🏪','Rei das bocas (5 bocas)',()=>s.bocas.length>=5],['🧼','Lavou R$ 1 milhão',()=>stv('lav')>=1e6],['🏴','Dono de 5 bairros',()=>s.terr.filter(x=>x==='EU'||(s.member&&x===s.member)).length>=5],
 ['👑','Derrubou um chefão',()=>s.bosses>=1],['🕶️','Intocável (5 anos sem rodar)',()=>s.month-(stv('lastArr')||0)>=60&&s.month>=60],['⛓️','Puxou cadeia',()=>s.arrests>=1],['🎓','Fez faculdade',()=>Object.keys(s.edu.fac||{}).length>0],['👨‍👩‍👧','Pai/mãe de família',()=>s.kids.length>=1],['💎','Patrimônio de R$ 10 milhões',()=>s.maxNet>=1e7],['🥊','Ganhou 5 X1',()=>stv('x1V')>=5],['🏆','Topo da facção',()=>s.member&&s.rank>=6]];
function fichaTab(){const t=k=>stv(k),vit=t('vit'),tot=vit+t('der')+t('fuga'),acc=t('tiros')?Math.round(t('acertos')/t('tiros')*100):0;
 const box=(rows)=>`<div class="stbig">${rows.map(([e,l,v])=>`<div><span>${e}</span><b>${v}</b><small>${l}</small></div>`).join('')}</div>`;
 const wk={};for(const k in (s.st||{}))if(k.startsWith('kw_'))wk[k.slice(3)]=s.st[k];const fav=Object.keys(wk).sort((a,b)=>wk[b]-wk[a])[0];
 const top=[...s.crew].sort((a,b)=>(b.kills||0)-(a.kills||0)).slice(0,3).filter(c=>c.kills);
 const ach=ACHV.map(([e,n,f])=>{let ok=false;try{ok=!!f()}catch(x){}return[e,n,ok]}),nOk=ach.filter(a=>a[2]).length;
 let h=`<div class="card"><h3>⚔️ VIOLÊNCIA</h3>${box([['💀','vítimas (tuas)',s.kills||0],['🤝','derrubados pela tropa',t('crewK')],['⚔️','tretas',s.fightsT||0],['🏆','vitórias',`${vit} (${tot?Math.round(vit/tot*100):0}%)`],['❌','derrotas',t('der')],['🏃','fugas',t('fuga')],['🔫','tiros disparados',t('tiros')],['🎯','precisão',acc+'%'],['💀','na cabeça',t('heads')],['💥','críticos',t('crits')],['🗡️','dano causado',t('dmgD')],['🩸','dano recebido',t('dmgT')],['🔥','maior sequência',t('seqMax')],['🏳️','rendidos',t('rendidos')],['👋','poupados',t('poupados')],['🏥','vezes no hospital',t('hosp')],['⚰️','parceiros perdidos',t('crewDead')],['💣','granadas',t('gran')]])}
 <small style="display:block;margin-top:6px">Quem tu derrubou: 🏴 soldados ${t('kills_sol')} · 👑 chefes ${t('kills_boss')} · 👮 policiais ${t('kills_pol')} · 👤 outros ${t('kills_out')}${fav!=null&&WEAP[fav]?` · arma favorita: <b>${WEAP[fav].n}</b> (${wk[fav]})`:''} · mais vítimas numa treta só: ${t('maxKillsFight')}</small>
 ${top.length?`<h3 class="sh3">🏅 DESTAQUES DA TROPA</h3>${top.map(c=>`<div class="nrow" style="margin:4px 0">${face(c.face,32)}<div class="nb"><b>${esc(c.n)}</b><small>💀 ${c.kills} · ⚔️ ${c.fights||0} tretas</small></div></div>`).join('')}`:''}</div>`;
 h+=`<div class="card"><h3>💰 CORRE</h3>${box([['📦','vendido na mão',fmtN(t('vend'))+' un.'],['💵','faturado na mão',fmt(t('vendR'))],['🤑','maior venda',fmt(t('maxVenda'))],['🏪','vendido nas bocas',fmtN(t('bocaVend'))+' un.'],['💰','faturado nas bocas',fmt(t('bocaR'))],['📱','clientes fixos',s.clients],['🛒','comprado',fmtN(t('comprado'))+' un.'],['🏗️','bocas abertas',t('bocasAb')],['💔','bocas perdidas',t('bocasPerd')],['🧼','dinheiro lavado',fmt(t('lav'))],['🎲','apostas',t('apostas')],['📈','recorde de patrimônio',fmt(s.maxNet)]])}</div>`;
 h+=`<div class="card"><h3>🚔 POLÍCIA E GUERRA</h3>${box([['👮','enquadros',t('enq')],['⛓️','prisões',s.arrests],['📅','meses de cadeia',t('cadeiaM')],['🕶️','meses sem rodar',s.month-(t('lastArr')||0)],['🚨','batidas nas bocas',t('batidas')],['🎯','missões',s.missionsDone],['⚔️','invasões vencidas',t('invV')],['🏴','áreas dominadas',t('dom')],['👑','chefões derrubados',s.bosses],['🥊','X1 ganhos',t('x1V')]])}</div>`;
 h+=`<div class="card"><h3>🏅 CONQUISTAS · ${nOk}/${ach.length}</h3><div class="achv">${ach.map(([e,n,ok])=>`<div class="${ok?'on':''}"><span>${ok?e:'🔒'}</span><small>${n}</small></div>`).join('')}</div></div>`;
 return h}
const fmtN=v=>Math.round(v).toLocaleString('pt-BR');

// ===== v17: hierarquia do crime, contenção completa e parceiros de facção =====
const CR2=dados_faccoes.CR2;
CRANK.splice(0,CRANK.length,...CR2);RANKS.splice(0,RANKS.length,...CR2.map(r=>r.n));
FMIS.tomar.min=2;FMIS.defender.min=2;FMIS.invadir.min=3;
FUNC.venda.d='plantão rende +60%, carga maior, corres de venda';FUNC.cont.d='salário +50%, missões de guerra, +força, ações de contenção';
const crkN=k=>{const R=CRANK[Math.min(k||0,7)];return s.func==='cont'?R.nc:R.n};
const crkE=k=>{const R=CRANK[Math.min(k||0,7)];return s.func==='cont'?R.ec:R.e};
const _mig17=migrate;migrate=function(){_mig17.apply(this,arguments);if(!s)return;if(s.v17!==1){s.v17=1;if(s.member&&s.rank!=null)s.rank=[1,2,3,5,6][s.rank]??s.rank;s.st=s.st||{};if(s.arrests&&s.st.lastArr==null)s.st.lastArr=s.month}if(s.patraoG&&GANGS[s.patraoG])GANGS[s.patraoG].boss=s.name+' (tu)';if(s.job&&typeof mateInit==='function')mateInit(s.job)};
const _ng17=newGame;newGame=function(){const r=_ng17.apply(this,arguments);if(s){s.v17=1;s.st={}}return r};
function checkPromo(){const g=s.member,nr=(s.rank||0)+1,N=CRANK[nr];if(!g||!N||nr>=7||s.promoAsk===s.month)return;const sup=fnSupport();if((s.fxp||0)>=N.xp&&s.gangRel[g]>=N.rel-sup*5){s.promoAsk=s.month;
 showEvent({title:`⬆️ ${GANGS[g].boss} te chamou`,face:bossFaceG(g),text:`"Tu tá fazendo por onde${sup?`, e ${sup>1?'os parceiros':'um parceiro'} falou bem de ti`:''}. A partir de hoje tu é <b>${crkE(nr)} ${crkN(nr)}</b> da ${GANGS[g].n}. Caixinha sobe pra ${fmt(P(N.sal)*(s.func==='cont'?1.5:1))}/mês."`,choices:[{t:'🫡 Tamo junto',fn:()=>promote(nr)},{t:'🙅 Ainda não',fn:()=>{}}]})}}
function promote(nr){const g=s.member;s.rank=nr;fGear(nr);gainRep(6);promoAnim({e:crkE(nr),n:crkN(nr)});log(`⬆️ Subiu na ${GANGS[g].n}: agora é ${crkN(nr)}.`);feed(`🏴 ${s.name} agora é ${crkN(nr)} da ${GANGS[g].s}.`);
 (s.fnpc||[]).forEach(n=>{if(n.r===nr&&n.pers==='🐍 Traíra')n.rel=clamp(n.rel-15)});save();render()}
function fGear(nr){const gift=[0,4,5,0,9,0,17,0][nr];if(gift&&WEAP[s.weapon].p<WEAP[gift].p){if(s.weapon)s.arsenal.push(s.weapon);s.weapon=gift;log(`🔫 A facção te armou: ${WEAP[gift].n}.`)}else if(gift)s.arsenal.push(gift);if(nr===3||nr===5){s.vestInv.push(nr===5?2:1);log('🦺 Ganhou um colete da facção.')}}

// ---------- parceiros de facção (NPCs da hierarquia) ----------
const APEL=dados_faccoes.APEL;
const APELF=dados_faccoes.APELF;
const FPERS=dados_faccoes.FPERS;
function mkFnpc(r){const g=Math.random()<.2?'f':'m',n=pick(g==='m'?MN:FN),ap=pick(g==='m'?APEL:APELF);return{id:'fn'+s.uid++,n:`${n} ${ap}`,g,age:ri(19,45),face:mkFace('fn'+n+ap+Math.random(),{g,mo:pick([1,2]),brow:Math.random()<.6?1:0,acc:Math.random()<.6?[pick(['cap','bandana','chain','shades','earring'])]:[]}),r,rel:ri(25,55),pers:pick(Object.keys(FPERS)),func:Math.random()<.5?'venda':'cont',loyB:ri(40,95),mem:[]}}
function fnInit(){if(!s.member){s.fnpc=null;return}if(s.fnpcG!==s.member||!s.fnpc){s.fnpcG=s.member;s.fnpc=[6,5,5,4,4,3,3,2,1].map(mkFnpc)}const ranks=[6,5,4,3,2,1];ranks.forEach(r=>{if(!s.fnpc.some(n=>n.r===r)&&Math.random()<.5)s.fnpc.push(mkFnpc(r))});return s.fnpc}
const fnBy=id=>(s.fnpc||[]).find(n=>n.id===id);
const fnSupport=()=>(s.fnpc||[]).filter(n=>n.r>(s.rank||0)&&n.rel>=70).length;
function fnAct(id,a){const n=fnBy(id),g=s.member;if(!n||!g)return;const k='fn_'+id+a;if(!['caguetar','rolo','treta'].includes(a)&&once(k))return toast('Já fez isso esse mês');const P0=n.pers;
 switch(a){
  case'papo':mark(k);n.rel=clamp(n.rel+ri(4,9));remember(n,'trocamos uma ideia');toast(`💬 ${n.n.split(' ')[0]}: ${pick(['"Tamo junto, parceiro."','"Fica esperto que tão de olho."','"O patrão tá estressado essa semana."','"Bora fazer um dinheiro junto qualquer dia."'])}`);break;
  case'cerva':{if(avail()<P(150))return toast(liso());mark(k);payAny(P(150));n.rel=clamp(n.rel+ri(8,14));remember(n,'tomamos uma juntos');if(Math.random()<.3){const f=pick(s.fnpc.filter(x=>x!==n));if(f){f.known=1;if(f.pers==='🐍 Traíra'||f.pers==='💸 Ganancioso')f.dirt=f.dirt||pick(DIRT);log(`🍻 ${n.n} contou um podre de ${f.n}: ${f.dirt||'nada demais'}.`)}}else log(`🍻 Resenha com ${n.n}.`);break}
  case'corre':{mark(k);const v=Math.round(P(ri(CRANK[n.r].pl[0],CRANK[n.r].pl[1]))*.25);if(Math.random()<.1){s.heat=clamp(s.heat+8);log(`🚓 O corre com ${n.n} deu ruim.`);policeEvent()}else{s.cash+=v;s.fxp=(s.fxp||0)+3;n.rel=clamp(n.rel+6);log(`🤝 Fez um corre com ${n.n}: +${fmt(v)}.`)}break}
  case'presente':{const v=P(2000);if(avail()<v)return toast(liso());mark(k);payAny(v);n.rel=clamp(n.rel+15);remember(n,'ganhei um presente');log(`🎁 Deu um presente pra ${n.n}.`);break}
  case'apoio':{if(n.rel<60)return toast('Precisa de relação 60+');if(n.r<=s.rank)return toast('Só quem tá acima de ti pode te indicar');mark(k);if(Math.random()<n.rel/110){s.gangRel[g]=clamp(s.gangRel[g]+6,-100);s.fxp=(s.fxp||0)+8;log(`🙏 ${n.n} falou bem de ti pro patrão.`);toast('🙏 Indicação feita')}else{n.rel=clamp(n.rel-8);log(`😒 ${n.n} achou que tu tá querendo subir rápido demais.`)}checkPromo();break}
  case'investigar':{mark(k);if(Math.random()<(['🐍 Traíra','💸 Ganancioso'].includes(P0)?.5:.18)){n.dirt=n.dirt||pick(DIRT);n.known=1;log(`🕵️ Descobriu: ${n.n} ${n.dirt}.`);toast('🕵️ Achou um podre')}else{if(Math.random()<.25){n.rel=clamp(n.rel-15);log(`👀 ${n.n} percebeu que tu tava fuçando a vida dele.`)}else log(`🕵️ Não achou nada sobre ${n.n}.`)}break}
  case'caguetar':{if(!n.dirt)return toast('Tu não tem nada contra essa pessoa');showEvent({title:`🗣️ Levar pro patrão?`,face:bossFaceG(g),text:`Tu vai contar pro ${GANGS[g].boss} que ${n.n} ${n.dirt}. Se for verdade, ${n.g==='f'?'ela':'ele'} sai da jogada. Se o patrão não acreditar, sobra pra ti.`,choices:[{t:'🗣️ Contar',fn:()=>{if(Math.random()<.78){s.fnpc=s.fnpc.filter(x=>x!==n);s.gangRel[g]=clamp(s.gangRel[g]+10,-100);s.fxp=(s.fxp||0)+(n.r>s.rank?20:8);gainRep(2);SC('cagoetou');log(`🗣️ ${n.n} foi expulso da ${GANGS[g].s} depois que tu abriu o esquema.`);(s.fnpc||[]).forEach(x=>{if(x.pers==='🤝 Leal'&&Math.random()<.3)x.rel=clamp(x.rel-10)});checkPromo()}else{s.gangRel[g]=clamp(s.gangRel[g]-18,-100);n.rel=0;log(`😠 O patrão não acreditou. ${n.n} agora quer tua cabeça.`);n.enemy=1}}},{t:'Deixa quieto'}]});return}
  case'treta':{if(once('fntreta'))return toast('Já arrumou treta esse mês');mark('fntreta');const en={f:n.face,n:n.n,hp:35+n.r*8,atk:[5+n.r*2,10+n.r*3],acc:.55};startCombat({title:`😤 Treta com ${n.n.split(' ')[0]}`,allies:false,enemies:[en],intro:'Ninguém sacou arma. Vai ser no braço e na moral.',onWin:()=>{gainRep(3);n.rel=clamp(n.rel-20);s.gangRel[g]=clamp(s.gangRel[g]-3,-100);n.resp=1;log(`😤 Ganhou a treta com ${n.n}. Agora te respeita (e não gosta de ti).`)},onLose:()=>{n.rel=clamp(n.rel-10);gainRep(-2);log(`🤕 Apanhou de ${n.n}.`)}});drawEvent();return}
  case'rolo':{if(n.rel<50)return toast('Precisa de mais intimidade (50+)');if(s.amante&&s.partner)return toast('Tu já tem um caso');const c={id:n.id,n:n.n,g:n.g,age:n.age,face:n.face,rel:Math.max(50,n.rel),where:'na facção',pers:pick(Object.keys(PPERS))};n.rolo=1;
   if(s.partner){newAmante(c);log(`🤫 Começou um caso escondido com ${n.n}, da facção.`)}else{if(s.crushes.length>=3)s.crushes.shift();c.rel=Math.max(55,n.rel);s.crushes.push(c);log(`💘 Rolou um clima com ${n.n}. Tá na tua lista de paquera.`)}sheetFn=null;break}
 }
 save();if(sheetFn)openSheet(()=>fnSheet(id));render()}
const DIRT=dados_faccoes.DIRT;
function fnLine(n){const L=[];if(n.enemy)return'"Tu cagoetou. Isso não vai ficar assim."';if(n.rel>=75)L.push('"Contigo eu vou pra qualquer guerra."','"Se precisar de indicação pro patrão, fala comigo."');else if(n.rel>=50)L.push('"Tu é firmeza."','"Bora fazer um corre junto?"');else if(n.rel>=25)L.push('"Fala, parceiro."','"Vamo ver se tu aguenta o tranco."');else L.push('"Tô de olho em tu."','"Novato aqui fala pouco."');
 if(n.pers==='🐍 Traíra'&&n.rel<60)L.push('"O patrão anda perguntando de tu... sei de nada não."');if(n.pers==='💸 Ganancioso')L.push('"Tem dinheiro nessa? Então tô dentro."');if(n.pers==='😤 Esquentado')L.push('"Se a rival encostar, eu passo o rodo."');return pick(L)}
function fnSheet(id){const n=fnBy(id);if(!n)return'';const g=s.member,above=n.r>(s.rank||0),R=CRANK[n.r];
 let h=`<div class="sh-hero" style="--hc:${g?GANGS[g].c:'#3b2f5a'}">${face(n.face,70,'ring')}<div><b>${esc(n.n)}</b><small>${n.func==='cont'?R.ec+' '+R.nc:R.e+' '+R.n} da ${g?GANGS[g].s:''} · ${n.age} anos</small><small>${n.pers} · ${FPERS[n.pers]}</small></div></div><div class="speech">${fnLine(n)}</div>`;
 h+=bars([['🤝 Contigo',n.rel,'#4da3ff'],['🫡 Lealdade ao patrão',n.loyB,'#ffc93c']]);
 const T=[[above?'⬆️':'⬇️',above?'Tá acima de ti na hierarquia. Com relação 70+ ajuda tu a subir.':'Tá abaixo ou do teu lado na hierarquia.']];if(n.dirt&&n.known)T.push(['🕵️',`Tu sabe que ${n.g==='f'?'ela':'ele'} ${n.dirt}.`]);if(n.resp)T.push(['💪','Já perdeu uma treta pra ti.']);if(n.rolo)T.push(['💘','Vocês têm um rolo.']);
 h+=`<div class="opin"><b>💭 O que tu sabe</b>${T.map(([e,t])=>`<span>${e} ${t}</span>`).join('')}</div>`+memHtml(n);
 const b=(a,t,dis,cl)=>B(t,`fnAct('${id}','${a}')`,dis||(!['caguetar','treta','rolo'].includes(a)&&once('fn_'+id+a)),cl||'alt');
 h+=`<h3 class="sh3">🤝 PARCERIA</h3><div class="btns">${b('papo','💬 Trocar ideia',0,'')}${b('cerva',`🍻 Cervejinha ${fmt(P(150))}`)}${b('corre','💵 Corre junto')}${b('presente',`🎁 Presente ${fmt(P(2000))}`)}${above?b('apoio','🙏 Pedir indicação',n.rel<60):''}</div>`;
 h+=`<h3 class="sh3">😈 JOGO SUJO</h3><div class="btns">${b('investigar','🕵️ Investigar')}${n.dirt&&n.known?b('caguetar','🗣️ Levar pro patrão',0,'red'):''}${b('treta','😤 Arrumar treta',once('fntreta'))}</div>`;
 if(n.g===(s.pref==='m'?'m':s.pref==='f'?'f':n.g))h+=`<h3 class="sh3">💘 CLIMA</h3><div class="btns">${b('rolo',s.partner?'🤫 Ter um caso escondido':'💘 Chamar pra sair',n.rel<50||n.rolo)}</div>`;
 return h}
function monthlyFnpc(){if(!s.member)return;fnInit();const g=s.member,N=s.fnpc;
 N.forEach(n=>{n.rel=clamp(n.rel+(50-n.rel)*.03)});
 if(Math.random()<.3&&N.length){const n=pick(N),r=Math.random();
  if(r<.2&&n.r<6){n.r++;pushNews2(n,`subiu pra ${CRANK[n.r].n}`,'⬆️')}
  else if(r<.35){s.fnpc=N.filter(x=>x!==n);pushNews2(n,'rodou numa operação e tá preso','⛓️')}
  else if(r<.45){s.fnpc=N.filter(x=>x!==n);pushNews2(n,'morreu numa troca de tiro com a rival','🕊️')}
  else if(r<.6&&n.pers==='🐍 Traíra'&&n.rel<45){showEvent({title:`🐍 ${n.n} tá te queimando`,face:n.face,text:`Chegou no teu ouvido que ${n.n} anda falando pro patrão que tu tá de olho no lugar dele.`,choices:[{t:'🗣️ Ir falar com o patrão',fn:()=>{if(Math.random()<.5+s.gangRel[g]/250){log('🗣️ O patrão acreditou em ti.');n.rel=clamp(n.rel-10)}else{s.gangRel[g]=clamp(s.gangRel[g]-10,-100);log('😒 O patrão ficou com a pulga atrás da orelha.')}}},{t:'😤 Tirar satisfação',fn:()=>fnAct(n.id,'treta')},{t:'🤐 Ignorar',fn:()=>{s.gangRel[g]=clamp(s.gangRel[g]-5,-100)}}]})}
  else if(r<.72&&n.rel>=60){showEvent({title:`🤝 ${n.n} tem uma proposta`,face:n.face,text:'"Tem um carregamento da rival passando hoje. Eu e tu, metade pra cada. Topa?"',choices:[{t:'🔫 Topo',fn:()=>startCombat({title:`🤝 Corre com ${n.n.split(' ')[0]}`,lethal:1,enemies:[gangSol(rivalOf(g)),gangSol(rivalOf(g))],extra:[],onWin:()=>{const v=P(ri(8000,20000));s.cash+=v;n.rel=clamp(n.rel+10);s.fxp=(s.fxp||0)+6;log(`🤝 Tomaram a carga juntos: +${fmt(v)}.`)},onLose:()=>{n.rel=clamp(n.rel-5)}})},{t:'Hoje não',fn:()=>{n.rel=clamp(n.rel-4)}}]})}
 }
 if(s.rank===6&&Math.random()<.035){const G=GANGS[g];showEvent({title:`🚨 ${G.boss} rodou!`,face:bossFaceG(g),text:`A PF pegou o patrão numa operação. A ${G.n} tá sem comando e todo mundo tá olhando pra ti, o braço direito.`,choices:[{t:'👑 Assumir o comando',fn:()=>becomePatrao(g)},{t:'🤝 Deixar outro assumir',fn:()=>{s.gangRel[g]=clamp(s.gangRel[g]+10,-100);log('🤝 Deixou outro assumir. Ganhou moral com a tropa.')}}]})}
 fnInit()}
function pushNews2(n,t,e){log(`${e} ${n.n} ${t}.`);if(typeof pushNews==='function')pushNews(n,t,e)}
function becomePatrao(g){s.rank=7;s.patraoG=g;GANGS[g].boss=s.name+' (tu)';gainRep(15);promoAnim({e:'👑',n:'PATRÃO'});feed(`👑 ${s.name} agora é o patrão da ${GANGS[g].n}.`);log(`👑 Tu agora comanda a ${GANGS[g].n}.`);save();render()}
function tomarComando(){const g=s.member;if(!g||s.rank!==6)return;if(s.gangRel[g]<40)return toast('Precisa de relação 40+ com a facção');const G=GANGS[g];
 showEvent({title:`🗡️ Tomar o comando da ${G.s}?`,face:bossFaceG(g),text:`Vai ser tu e quem fechar contigo contra o ${G.boss} e os seguranças dele. Não tem volta.`,choices:[{t:'🗡️ Bora',lethal:1,fn:()=>{const sup=(s.fnpc||[]).filter(n=>n.rel>=65).length;startCombat({title:`🗡️ Golpe na ${G.s}`,lethal:1,deadly:1,enemies:[bossOf(g),gangSol(g),gangSol(g),...(sup>=2?[]:[gangSol(g)])],intro:sup?`${sup} parceiro(s) fecharam contigo.`:'Ninguém fechou contigo. É tu e tua tropa.',onWin:()=>{SC('golpe');becomePatrao(g)},onLose:()=>{s.gangRel[g]=-80;leaveGangQuiet(g)}})}},{t:'Melhor não'}]})}
// ---------- ações de venda e contenção ----------
const VACT=dados_negocios.VACT;
const CACT=dados_negocios.CACT;
function fAct(a){const g=s.member;if(!g)return;if(a==='plantao')return plantao();if(a==='fcarga')return fCarga();const k='fa_'+a;if(once(k)&&a!=='radinho')return toast('Já fez isso esse mês');const R=crk(),sal=fSal(),xp=n=>{s.fxp=(s.fxp||0)+n},rel=n=>{s.gangRel[g]=clamp(s.gangRel[g]+n,-100)},riv=rivalOf(g);
 switch(a){
  case'delivery':{mark(k);if(Math.random()<.06+s.heat/700){s.heat=clamp(s.heat+8);log('🚓 Enquadro no delivery!');policeEvent();break}const v=Math.round(sal*rnd(.5,.9));s.cash+=v;xp(3);s.heat=clamp(s.heat+2);log(`📲 Fez as entregas do zap da facção: +${fmt(v)}.`);toast(`📲 +${fmt(v)}`);break}
  case'festa':{mark(k);if(Math.random()<.08){s.heat=clamp(s.heat+8);log('🚓 A PM apareceu na festa.');policeEvent();break}const v=Math.round(P(ri(R.pl[0],R.pl[1]))*.8);s.cash+=v;xp(3);gainRep(1);log(`🎉 Montou ponto numa festa: +${fmt(v)}.`);if(Math.random()<.25)meet('numa festa que tu tava trampando');break}
  case'caixa':{mark(k);const d=Math.round(sal*1.5);showEvent({title:'🧾 Fechando o caixa da boca',text:`Tá tudo na tua mão: ${fmt(Math.round(sal*6))} pra prestar conta. Ninguém conferiu ainda...`,choices:[{t:'✅ Fechar certinho',fn:()=>{xp(6);rel(4);log('🧾 Fechou o caixa certinho. O patrão confia em ti.')}},{t:`🤏 Desviar ${fmt(d)}`,fn:()=>{if(Math.random()<.25){rel(-35);showEvent({title:'😠 Pegaram o desvio',face:bossFaceG(g),text:`${GANGS[g].boss}: "Tu achou que eu não ia contar? Devolve o triplo ou vai pro tribunal."`,choices:[{t:`💸 Devolver ${fmt(d*3)}`,disabled:avail()<d*3,fn:()=>payAny(d*3)},{t:'😤 Encarar',lethal:1,fn:()=>startCombat({title:'😠 Cobrança do desvio',lethal:1,enemies:[gangSol(g),gangSol(g),gangSol(g)],onWin:()=>leaveGangQuiet(g),onLose:()=>{s.cash=Math.max(0,s.cash-d*3)}})}]})}else{s.cash+=d;log(`🤏 Desviou ${fmt(d)} do caixa. Ninguém percebeu... ainda.`)}}}]});break}
  case'treinav':{mark(k);const av=s.crew.filter(c=>c.role==='aviao');if(av.length){const c=pick(av);c.sales=Math.min(10,(c.sales||5)+1);log(`🎓 Treinou ${c.n}: vende mais agora.`)}else log('🎓 Treinou os aviões da facção.');xp(5);rel(2);break}
  case'fornec':{mark(k);if(Math.random()<.65){s.fDesc=s.month+3;xp(4);log('🤝 Fechou desconto de 20% no consignado pelos próximos 3 meses.')}else log('🤝 O fornecedor não baixou o preço.');break}
  case'reuniao':{mark(k);const v=Math.round(sal*.3);s.cash+=v;xp(8);rel(3);(s.fnpc||[]).forEach(n=>{if(n.r>=4)n.rel=clamp(n.rel+3)});log(`📊 Reunião de gerentes: bateram as metas. Bônus de ${fmt(v)}.`);break}
  case'vigia':{mark(k);const v=Math.round(sal*.3);s.cash+=v;xp(3);const pend=s.bocas.filter(b=>b.raidAt>s.month);if(pend.length&&Math.random()<.6){pend.forEach(b=>{b.raidAt=null});log(`🔭 Viu a viatura subindo e avisou: cancelou ${pend.length} batida(s) nas tuas bocas.`);toast('🔭 Batida evitada')}else if(Math.random()<.35){s.heat=clamp(s.heat-5);log('🔭 Viu a PM rondando e avisou geral. Óleo -5.')}else log('🔭 Ficou de vigia na laje. Noite tranquila.');break}
  case'fogos':{mark(k);const pend=s.bocas.filter(b=>b.raidAt>s.month);if(pend.length){pend.forEach(b=>{b.raidAt=null});rel(3);xp(4);log(`🎆 Soltou os fogos: a PM chegou e não achou ninguém. ${pend.length} batida(s) evitadas.`);toast('🎆 Batida evitada')}else{xp(2);rel(2);log('🎆 Soltou fogos avisando a chegada da carga. A boca da facção trabalhou tranquila.')}break}
  case'tiro':{const v=P(400);if(avail()<v)return toast('Precisa de grana pra munição');mark(k);payAny(v);s.aimB=Math.min(15,(s.aimB||0)+1);xp(2);log(`🎯 Treinou tiro no mato. Mira +${s.aimB}%.`);break}
  case'barricada':{mark(k);xp(4);s.pol.inv=clamp(s.pol.inv-5);if(Math.random()<.2){showEvent({title:'🚧 A PM quer derrubar a barricada',text:'Duas viaturas encostaram na entrada da comunidade.',choices:[{t:'🔫 Segurar',lethal:1,fn:()=>startCombat({title:'🚧 Segurando a barricada',lethal:1,enemies:[cop(),cop()],onWin:()=>{xp(8);rel(5);s.heat=clamp(s.heat+12)},onLose:()=>{s.heat=clamp(s.heat+8)}})},{t:'🏃 Recuar',fn:()=>{rel(-2)}}]})}else log('🚧 Montou barricada na entrada. A polícia vai pensar duas vezes.');break}
  case'escolta':{mark(k);const v=Math.round(sal*.5);if(Math.random()<.45){startCombat({title:'🚙 Emboscada na escolta',lethal:1,enemies:[gangSol(riv),gangSol(riv),...(s.rank>=3?[gangSol(riv)]:[])],intro:`A ${GANGS[riv].s} tava esperando no caminho.`,onWin:()=>{s.cash+=v*2;xp(8);rel(5);log(`🚙 Segurou a emboscada e entregou a carga: +${fmt(v*2)}.`)},onLose:()=>{rel(-6);log('🚙 Perderam a carga na emboscada.')}});drawEvent()}else{s.cash+=v;xp(4);log(`🚙 Escoltou a carga sem problema: +${fmt(v)}.`)}break}
  case'ronda':{mark(k);if(Math.random()<.5){startCombat({title:'🧭 Contato na divisa',lethal:1,enemies:[gangSol(riv),gangSol(riv)],intro:'Deram de cara com a patrulha da rival.',onWin:()=>{xp(8);rel(4);s.gangRel[riv]=clamp(s.gangRel[riv]-5,-100);if(typeof garHit==='function')garHit(s.place,1)},onLose:()=>rel(-2)});drawEvent()}else{xp(3);rel(1);log('🧭 Rodou a divisa. Tudo calmo.')}break}
  case'segpat':{mark(k);const v=Math.round(sal*.8);s.cash+=v;rel(5);if(Math.random()<.15){startCombat({title:`🕶️ Atentado contra ${GANGS[g].boss}`,lethal:1,enemies:[gangSol(riv),gangSol(riv),gangSol(riv)],intro:'Os alemão vieram atrás do patrão e tu tá na frente.',onWin:()=>{rel(15);xp(15);gainRep(4);log(`🕶️ Salvou a vida do patrão!`)},onLose:()=>rel(-5)});drawEvent()}else log(`🕶️ Fez a segurança do patrão: +${fmt(v)}.`);break}
  case'tropa':{mark(k);const es=escolta().concat(s.crew.filter(c=>c.role==='soldado'));if(es.length){const c=pick(es);c.skill=Math.min(5,(c.skill||1)+(Math.random()<.4?1:0));c.aim=Math.min(10,(c.aim||5)+1);log(`🎖️ Treinou ${c.n}: mira +1.`)}else log('🎖️ Treinou os soldados da facção.');xp(5);rel(2);break}
  case'radinho':{if(s.radinho)return toast('Tu já tem a rede');const v=P(25000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);s.radinho=1;rel(6);xp(6);log('📻 Montou a rede de radinho e olheiros. Agora a PM não sobe sem tu saber.');break}
 }
 checkPromo();save();render()}
function fCarga(){const g=s.member;if(!g||once('fcarga'))return;const pid=GPROD[g]||'skunk',q0=Math.round(crk().cg*(s.func==='venda'?1.5:1)*(pid==='po'?.35:pid==='pedra'?.6:1)),room=cap()-invCount(),q=Math.min(q0,room);if(q<=0)return toast('Mochila cheia');
 const cu=Math.round(mid(pid)*.5*((s.fDesc||0)>=s.month?.8:1));mark('fcarga');addInv(pid,q,cu,.85);s.fowe=(s.fowe||0)+q*cu;s.fxp=(s.fxp||0)+2;log(`📦 Pegou ${q}x ${prod(pid).e} ${prod(pid).n} no consignado da ${GANGS[g].s}. Deve ${fmt(q*cu)} no fim do mês.`);toast(`📦 +${q} ${prod(pid).n}`);save();render()}
function monthlyCrime17(prison){if(!s.member)return;if(s.radinho&&!prison){s.heat=clamp(s.heat-2);s.bocas.forEach(b=>{if(b.raidAt>s.month&&Math.random()<.4){b.raidAt=null;log(`📻 O radinho avisou: batida em ${PLACES[b.i].n} foi furada.`)}})}
 if(s.rank===7&&!prison){const g=s.member,t=s.terr.filter(x=>x===g).length,v=Math.round(P(15000)*t);if(v){s.cash+=v;log(`👑 Caixa da facção: ${t} bairros renderam ${fmt(v)} pra ti.`)}}
 if(!prison)monthlyFnpc()}
function patraoAct(a){const g=s.member;if(s.rank!==7||!g)return;const k='pt7_'+a;if(once(k))return toast('Já fez isso esse mês');
 if(a==='arrego'){const v=P(60000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);mark(k);s.pol.inv=clamp(s.pol.inv-20);s.heat=clamp(s.heat-15);log('💸 Pagou o arrego geral. A polícia deu uma esfriada na facção.')}
 if(a==='conselho'){mark(k);(s.fnpc||[]).forEach(n=>n.rel=clamp(n.rel+6));log('🏛️ Reunião do conselho: a tropa tá contigo.')}
 if(a==='carga'){mark(k);const v=Math.round(P(ri(60000,140000)));s.cash+=v;s.heat=clamp(s.heat+8);log(`📦 Distribuiu a carga grande pras bocas da facção: +${fmt(v)}.`)}
 if(a==='guerra'){mark(k);const r=rivalOf(g);s.gangRel[r]=clamp(s.gangRel[r]-30,-100);const ti=s.terr.map((x,i)=>x===r&&!warAt(i)?i:-1).filter(i=>i>=0);if(ti.length&&s.city.wars.length<4)s.city.wars.push({i:pick(ti),a:g,b:r,until:s.month+3});feed(`⚔️ A ${GANGS[g].n} declarou guerra contra a ${GANGS[r].n}.`);log(`⚔️ Declarou guerra contra a ${GANGS[r].s}.`)}
 save();render()}
function careerCard2(){
 if(s.bonde)return`<div class="card"><h3>👑 TU TEM TEU PRÓPRIO BONDE</h3><small>Tu comanda o ${esc(s.bonde.n)}. A hierarquia de facção é pra quem trampa pros outros. Vê a aba 👑 Bonde.</small></div>`;
 if(!s.member){const gs=liveGangs();return`<div class="card"><h3>🏴 TRAMPAR PRA UMA FACÇÃO</h3><small>Começa de ${CR2[0].n} (venda) ou ${CR2[0].nc} (contenção), ganha caixinha, faz plantão e missão e vai subindo até braço direito. Lá em cima dá pra virar o patrão.</small><div class="ladder2">${CR2.map(r=>`<span>${r.e}<small>${r.n}</small></span>`).join('')}</div>${gs.map(g=>A(`<span style="color:${GANGS[g].c}">${GANGS[g].n}</span>`,`👑 ${GANGS[g].boss} · relação ${Math.round(s.gangRel[g])}`,B('Entrar',`joinAs('${g}')`,s.rep<3||s.gangRel[g]<0))).join('')}</div>`}
 fnInit();const g=s.member,G=GANGS[g],R=crk(),r=s.rank||0,N=r<6?CRANK[r+1]:null,xp=s.fxp||0;if(!s.fm)genFMis();const fn=s.func||'venda';
 let h=`<div class="card career" style="border-left:3px solid ${G.c}"><h3>🏴 ${G.n.toUpperCase()}</h3><div class="nrow">${face(r===7?myFace():bossFaceG(g),52)}<div class="nb"><b>${crkE(r)} ${crkN(r)} · ${FUNC[fn].n}</b><small>Caixinha ${fmt(fSal())}/mês · relação ${Math.round(s.gangRel[g])}${fnSupport()?` · 🙏 ${fnSupport()} te apoia`:''}</small>
 ${N?`<div class="rel" style="width:100%;margin-top:4px"><div style="width:${Math.min(100,xp/N.xp*100)}%;background:${G.c}"></div></div><small>Próximo: ${crkE(r+1)} ${crkN(r+1)} · XP ${xp}/${N.xp} · relação ${N.rel}+ (cada parceiro de cima com relação 70+ baixa 5)</small>`:r===6?'<small>Topo abaixo do patrão. Só sobe se o patrão cair... ou se tu derrubar ele.</small>':'<small>👑 Tu é o patrão. A facção é tua.</small>'}</div></div>
 <div class="ladder2">${CR2.map((c,k)=>`<span class="${k<=r?'on':''} ${k===r?'me':''}">${fn==='cont'?c.ec:c.e}<small>${fn==='cont'?c.nc:c.n}</small></span>`).join('')}</div>`;
 // organograma
 const N2=[...(s.fnpc||[])].sort((a,b)=>b.r-a.r);
 h+=`<h3 class="sh3">🧬 HIERARQUIA DA ${G.s}</h3><div class="orgt"><div class="orgr"><div class="orgp boss">${face(r===7?myFace():bossFaceG(g),40)}<b>${r===7?'Tu':esc(G.boss.split(' (')[0])}</b><small>👑 Patrão</small></div></div>`;
 for(let k=6;k>=0;k--){const ps=N2.filter(n=>n.r===k),me=r===k&&r<7;if(!ps.length&&!me)continue;h+=`<div class="orgr"><i class="orgl">${CRANK[k].n}</i>${me?`<div class="orgp you">${face(myFace(),36)}<b>Tu</b><small>${crkE(k)} ${crkN(k)}</small></div>`:''}${ps.map(n=>`<div class="orgp ${n.enemy?'enemy':''}" onclick="openSheet(()=>fnSheet('${n.id}'))">${face(n.face,36)}<b>${esc(n.n.split(' ').slice(1).join(' ')||n.n)}</b><small>🤝${Math.round(n.rel)}${n.dirt&&n.known?' 🕵️':''}</small></div>`).join('')}</div>`}
 h+=`</div><small>Toque num parceiro pra interagir: dá pra fazer corre junto, pedir indicação, investigar, levar podre pro patrão, arrumar treta ou ter um rolo.</small>`;
 // ações
 const L=(fn==='cont'?CACT:VACT).filter(x=>x[3]<=r);
 h+=`<h3 class="sh3">${fn==='cont'?'🔫 CONTENÇÃO':'🛒 VENDA'} · 1X POR MÊS CADA</h3><div class="grid-acts">${L.map(([a,e,t,mr])=>{const dn=a==='plantao'?once('plantao'):a==='fcarga'?once('fcarga'):a==='radinho'?!!s.radinho:once('fa_'+a);const sub={plantao:fmt(P(R.pl[0])*(fn==='venda'?1.6:1))+'+',fcarga:Math.round(R.cg*(fn==='venda'?1.5:1))+' un.'+((s.fDesc||0)>=s.month?' -20%':''),delivery:'grana + XP',festa:'vende em evento',caixa:'certinho ou desvia?',treinav:'aviões vendem mais',fornec:'consignado -20%',reuniao:'bônus + XP',vigia:'pode evitar batida',fogos:s.bocas.some(b=>b.raidAt>s.month)?'⚠️ BATIDA VINDO':'avisa a chegada',tiro:`mira +1% · ${fmt(P(400))}`,barricada:'investigação -5',escolta:'pode ter emboscada',ronda:'patrulha a divisa',segpat:'relação + grana',tropa:'equipe mira +1',radinho:s.radinho?'✅ montada':fmt(P(25000))}[a]||'';return`<button class="alt tile ${dn?'done':''}" ${dn?'disabled':''} onclick="fAct('${a}')"><span>${e}</span><b>${t}</b><small>${sub}</small></button>`}).join('')}</div>
 ${s.fowe?`<small style="color:var(--rd)">Devendo ${fmt(s.fowe)} da carga</small>`:''}`;
 if(r===7)h+=`<h3 class="sh3">👑 COMANDO DA FACÇÃO</h3><div class="grid-acts">${[['carga','📦','Carga grande','distribui pras bocas'],['conselho','🏛️','Conselho','tropa mais leal'],['arrego','💸','Arrego geral',fmt(P(60000))],['guerra','⚔️','Declarar guerra','contra a rival']].map(([a,e,t,d])=>`<button class="alt tile ${once('pt7_'+a)?'done':''}" ${once('pt7_'+a)?'disabled':''} onclick="patraoAct('${a}')"><span>${e}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>`;
 h+=`<h3 class="sh3">🎯 MISSÕES DO PATRÃO</h3>${s.fm.map(m=>{const M=FMIS[m.k];return A(`${M.t} · ${PLACES[m.i].n}`,`${M.d(PLACES[m.i].n)} · ${fmt(m.pay)} · +${M.xp} XP`,m.done?'<small>✅</small>':B(m.i===s.place?'Fazer':'Ir',m.i===s.place?`doFMis(${m.id})`:`goTo(${m.i})`,0,m.i===s.place?'':'alt'))}).join('')}
 <div class="btns">${r<7?B(fn==='venda'?'🔫 Ir pra contenção':'🛒 Ir pra venda',`setFunc('${fn==='venda'?'cont':'venda'}')`,0,'alt'):''}${r===6?B('🗡️ Tomar o comando','tomarComando()',s.gangRel[g]<40,'red'):''}${r<7?B('🚪 Sair da facção','leaveGang()',0,'red'):''}</div></div>`;return h}

// ===== v17: profissões novas, hierarquia nos empregos e colegas de trampo =====
['tele','callcenter','limpeza','frentista','estoque','eletpred','confeit','motoboy','mecat'].forEach(k=>{if(CAREERS[k])CAREERS[k].hid=1});
Object.assign(CAREERS,{
 mc:{n:'Carreira no brega-funk',e:'🎤',lv:['MC de quebrada','MC revelação','MC das paradas','Estrela do brega','Lenda do Recife'],pay:[600,2200,6500,18000,45000],boss:'Produtor DJ Tonhão',bf:'m2',sp:'fama',th:[0,20,45,70,90]},
 dj:{n:'DJ de paredão e festas',e:'🎧',lv:['DJ de paredão','DJ de balada','DJ residente','DJ de festival'],pay:[800,2800,7500,20000],boss:'Produtora Recife Night',bf:'m1',sp:'fama',th:[0,22,50,78]},
 influ:{n:'Criador de conteúdo',e:'📱',lv:['Criador iniciante','Microinfluencer','Influencer','Celebridade digital'],pay:[300,2200,8000,26000],boss:'Agência TopViral',bf:'f1',sp:'seg',th:[0,25,55,85]},
 jogador:{n:'Futebol profissional',e:'⚽',lv:['Base sub-20','Profissional (reserva)','Titular','Craque do Nordeste','Jogando na Europa'],pay:[1200,4500,12000,35000,120000],boss:'Professor Juvenal (técnico)',bf:'m2',sp:'forma',th:[0,25,50,75,92],req:()=>s.age<=22&&s.health>=70,why:'até 22 anos e saúde 70+'},
 exercito:{n:'Exército Brasileiro',e:'🪖',lv:['Recruta','Soldado','Cabo','3º Sargento','2º Sargento','Subtenente'],pay:[1400,2600,3400,5500,6800,8500],boss:'Capitão Moura',bf:'pm',req:()=>s.age>=18&&s.age<=24&&!s.arrests&&s.health>=60,why:'18 a 24 anos, ficha limpa e saúde 60+',need:{3:'medio'}},
 bombeiro:{n:'Corpo de Bombeiros de PE',e:'🚒',lv:['Soldado BM','Cabo BM','Sargento BM','Tenente BM'],pay:[5200,6300,7900,10500],boss:'Major Lucena',bf:'pm',concurso:1},
 bancario:{n:'Banco',e:'🏦',lv:['Caixa','Escriturário','Gerente de contas','Gerente de agência','Superintendente regional'],pay:[3200,4100,7500,13000,24000],boss:'Gerente-geral Dulce',bf:'f1',req:()=>s.edu.medio&&!s.arrests,why:'médio e ficha limpa',need:{2:'fac',3:'fac'}},
 juiz:{n:'Tribunal de Justiça de PE',e:'👨‍⚖️',lv:['Juiz substituto','Juiz titular','Desembargador'],pay:[33000,37000,41000],boss:'Presidente do TJ',bf:'m2',concurso:1},
 politico:{n:'Política',e:'🗳️',lv:['Assessor parlamentar','Vereador','Deputado estadual','Deputado federal','Prefeito do Recife','Governador de PE'],pay:[4500,18000,25000,34000,28000,35000],boss:'Presidente do partido (PFP)',bf:'m1',sp:'pop',elei:1,req:()=>s.edu.medio&&s.age>=21,why:'ensino médio e 21+ anos'},
 comiss:{n:'Companhia aérea',e:'✈️',lv:['Comissário de bordo','Chefe de cabine','Instrutor de voo'],pay:[4200,6500,9000],boss:'Comandante Becker',bf:'m1',req:()=>s.edu.medio&&s.edu.livre.comiss,why:'médio e curso de comissário'},
 caminhao:{n:'Transporte de cargas',e:'🚛',lv:['Caminhoneiro','Caminhoneiro com caminhão próprio','Dono de transportadora'],pay:[3800,7000,16000],boss:'Transportadora Nordestão',bf:'obra',req:()=>s.edu.livre.cnh,why:'CNH'},
 dentista:{n:'Odontologia',e:'🦷',lv:['Dentista em clínica popular','Dentista','Ortodontista','Dono da clínica'],pay:[4500,8000,14000,26000],boss:'Dra. Renata',bf:'doc',req:()=>s.edu.fac.odonto,why:'Odontologia'},
 vet:{n:'Clínica veterinária',e:'🐾',lv:['Veterinário','Veterinário especialista','Dono da clínica'],pay:[4200,7500,15000],boss:'Dr. Hélio',bf:'m2',req:()=>s.edu.fac.vet,why:'Medicina Veterinária'}});
FACS.odonto='Odontologia';FACS.vet='Medicina Veterinária';FACDUR.odonto=60;FACDUR.vet=60;FACCOST.odonto=3500;FACCOST.vet=2600;
LIVRES.comiss={n:'Curso de comissário de bordo',e:'✈️',m:3,c:3500};
CONCURSOS.bombeiro={n:'Corpo de Bombeiros Militar',e:'🚒',req:()=>s.edu.medio&&!s.arrests&&s.health>=70,why:'médio, ficha limpa e saúde 70+'};
CONCURSOS.juiz={n:'Magistratura (Juiz de Direito)',e:'👨‍⚖️',req:()=>s.edu.fac.dir&&s.edu.oab&&!s.arrests&&s.age>=25,why:'Direito, OAB, ficha limpa e 25+ anos',hard:.45};
Object.assign(PERKS,{exercito:['💪 +15 de força nas tretas','🎯 Mira melhora sozinha com o tempo','🧊 Óleo esfria mais rápido'],bombeiro:['🏥 Atendimento grátis no hospital','⭐ A comunidade te respeita (+respeito todo mês)'],bancario:['🧾 Operação no caixa: lava dinheiro sem taxa','📈 Conta rende +0,3% ao mês'],juiz:['🛡️ Foro privilegiado: difícil te prender','🔓 Solta teus presos','🗂️ Engaveta inquérito'],politico:['🛡️ Imunidade (deputado pra cima)','🧊 Óleo e investigação esfriam no mandato','🤝 Acordo com facção'],comiss:['✈️ Voo internacional todo mês','🧳 Leva encomenda na mala'],caminhao:['🚛 Viagens que pagam bem','📦 Leva carga escondida'],mc:['⭐ Fama traz grana de show','💘 Fã atrás de ti'],dj:['⭐ Fama traz grana de festa','💘 Mais gente no rolê'],influ:['💼 Publi paga pelo tamanho do teu público'],jogador:['⚽ Salário explode se tu virar craque','🌍 Pode ir jogar na Europa']});
const VCAT=dados_negocios.VCAT;
const CATK=dados_negocios.CATK;
const jobCat=k=>Object.keys(CATK).find(c=>CATK[c].includes(k))||'comeco';
let tsub='emprego',vcat='todas';
const SPN=dados_negocios.SPN;
const spC=()=>s.job&&CAREERS[s.job.k].sp;

// ---------- colegas ----------
const MPERS=dados_pessoas.MPERS;
function mkMate2(J,role){const g=Math.random()<.5?'m':'f',n=pick(g==='m'?MN:FN);return{id:'mt'+s.uid++,n:`${n} ${pick(SN2)}`,g,age:clamp(s.age+ri(-8,14),18,64),face:mkFace('mt'+n+Math.random(),{g,acc:Math.random()<.35?[pick(['glasses','earring','cap','chain'])]:[]}),pers:pick(Object.keys(MPERS)),rel:ri(30,50),att:ri(0,20),amb:ri(15,90),hon:ri(20,95),score:ri(45,75),role:role||'colega',mem:[]}}
function mateInit(J){if(!J||!CAREERS[J.k])return;J.mates=(J.mates||[]).map(m=>{if(m.id)return m;const x=mkMate2(J);x.n=m.n+' '+pick(SN2);x.face=m.face;x.g=FN.includes(m.n)||/a$/.test(m.n)?'f':'m';return x});while(J.mates.length<4)J.mates.push(mkMate2(J));
 if(!J.mates.some(m=>m.role==='rival')){const r=[...J.mates].filter(m=>m.role==='colega').sort((a,b)=>b.amb-a.amb)[0];if(r)r.role='rival'}if(J.sp==null){const C=CAREERS[J.k];J.sp=C.sp==='forma'?ri(25,40):C.sp==='pop'?ri(8,15):5}J.cnj=J.cnj||0}
const compat=m=>s.pref==='m'?m.g==='m':s.pref==='f'?m.g==='f':true;
const mateBy=id=>s.job&&(s.job.mates||[]).find(m=>m.id===id);
function mateLine(m){const J=s.job,C=CAREERS[J.k],L=[];if(m.role==='rival')L.push(`"Essa vaga de ${C.lv[Math.min(C.lv.length-1,J.lvl+1)]} vai ser minha, viu?"`,'"Tu tá chegando cedo hoje, hein... querendo aparecer?"');
 if(m.rolo)L.push('"Hoje depois do expediente... tu sabe onde me achar 😏"','"Para de me olhar assim que o pessoal percebe."');else if(compat(m)&&m.att>=50)L.push('"Tu fica bem com essa roupa, sabia?"','"Bora tomar alguma coisa depois do trampo?"');
 if(m.rel>=70)L.push('"Tu é o único que presta nesse setor."','"Se precisar de cobertura, conta comigo."');else if(m.rel<25)L.push('"Hm."','"Tô ocupado agora."');else L.push('"E aí, sobreviveu à segunda-feira?"',`"${C.boss} tá de mau humor hoje, cuidado."`);
 if(m.pers==='🐍 Fofoqueiro')L.push('"Tu não sabe da maior... depois te conto."');if(m.pers==='😤 Estressado')L.push('"Se mais uma pessoa me pedir algo hoje eu explodo."');if(s.heat>50&&m.hon>70)L.push('"Tão falando umas coisas de ti aí... é verdade?"');return pick(L)}
function mateThoughts(m){const T=[],J=s.job;T.push(['🧠',`${m.pers}: ${MPERS[m.pers]||''}`]);T.push(['🎯',m.amb>70?'Quer muito subir na empresa.':m.amb<35?'Não liga muito pra cargo.':'Quer crescer, mas sem pressa.']);
 if(compat(m))T.push(['💘',m.rolo?'Tá num rolo contigo.':m.att>=60?'Tá na tua, dá pra ver.':m.att>=35?'Acha tu interessante.':'Te vê só como colega.']);
 if(m.knows)T.push(['👀',m.hon>65?'Sabe do teu corre e não aprova.':'Sabe do teu corre e fica quieto.']);if(m.role==='rival')T.push(['⚔️','Tá disputando a próxima promoção contigo.']);if(m.role==='chefe')T.push(['⬆️','Agora é teu superior direto.']);return T}
function mateRow(m){return`<div class="mrow" onclick="openSheet(()=>mateSheet('${m.id}'))">${face(m.face,40)}<div class="nb"><b>${esc(m.n)} ${m.role==='rival'?'<span class="tagl r">⚔️ rival</span>':m.role==='chefe'?'<span class="tagl">⬆️ superior</span>':''}${m.rolo?'<span class="tagl p">💘 rolo</span>':''}${s.partner&&s.partner.id===m.id?'<span class="tagl p">💑 namoro</span>':''}</b><small>${m.pers} · ${m.age} anos</small><div class="mbar"><i style="width:${m.rel}%;background:#4da3ff"></i></div>${compat(m)?`<div class="mbar"><i style="width:${m.att}%;background:#ff7ab6"></i></div>`:''}</div><span class="chev">›</span></div>`}
function mateSheet(id){const m=mateBy(id);if(!m){sheetFn=null;return''}const J=s.job,C=CAREERS[J.k];
 let h=`<div class="sh-hero" style="--hc:#1f4f8b">${face(m.face,70,'ring')}<div><b>${esc(m.n)}</b><small>${m.role==='chefe'?'⬆️ Teu superior':m.role==='rival'?'⚔️ Rival na empresa':'🤝 Colega'} · ${C.n} · ${m.age} anos</small><small>${m.pers}</small></div></div><div class="speech">${mateLine(m)}</div>`;
 h+=bars([['🤝 Relação',m.rel,'#4da3ff'],...(compat(m)?[['💘 Clima',m.att,'#ff7ab6']]:[]),['🎯 Ambição',m.amb,'#ffc93c']]);
 h+=`<div class="opin"><b>💭 Pensamentos</b>${mateThoughts(m).map(([e,t])=>`<span>${e} ${t}</span>`).join('')}</div>`+memHtml(m);
 const b=(a,t,dis,cl)=>B(t,`mateAct('${id}','${a}')`,dis||(!['rolo','assumir','fim','corre'].includes(a)&&once('mt_'+id+a)),cl||'alt');
 h+=`<h3 class="sh3">💬 CONVIVÊNCIA</h3><div class="btns">${b('papo','💬 Conversar',0,'')}${b('cafe','☕ Café e fofoca')}${b('almoco',`🍽️ Almoçar junto ${fmt(P(40))}`)}${b('ajudar','🤝 Ajudar na tarefa')}${b('pedir','🙋 Pedir ajuda')}${b('happy',`🍻 Happy hour ${fmt(P(80))}`)}${m.rel>=70&&m.role!=='chefe'?b('indica','⭐ Pedir apoio pra promoção'):''}</div>`;
 if(compat(m)){h+=`<h3 class="sh3">💘 CLIMA</h3><div class="btns">${b('elogio','😊 Elogiar')}${b('flerte','😏 Flertar')}${b('sair',`🍹 Chamar pra sair ${fmt(P(150))}`)}${m.rolo?b('escondido','🤫 Ficar escondido no estoque')+(s.partner&&s.partner.id!==m.id?'':b('assumir','💑 Assumir namoro',!!s.partner))+b('fim','💔 Terminar o rolo',0,'red'):b('rolo',s.partner?'🤫 Ter um caso':'🔥 Ter um rolo',m.att<55||m.rel<45)}</div>`}
 h+=`<h3 class="sh3">😈 LADO SOMBRIO</h3><div class="btns">${b('fofocar','🗣️ Falar mal pelas costas')}${b('discutir','😤 Discutir')}${b('credito','🦹 Levar crédito pelo trabalho')}${m.role==='rival'?b('sabotar','🐍 Sabotar'):''}${b('corre','💼 Chamar pro teu corre')}</div>`;
 return h}
function mateAct(id,a){const m=mateBy(id),J=s.job;if(!m||!J)return;const C=CAREERS[J.k],k='mt_'+id+a;if(!['rolo','assumir','fim','corre'].includes(a)&&once(k))return toast('Já fez isso esse mês');const nm=m.n.split(' ')[0],R=(d)=>{m.rel=clamp(m.rel+d)},AT=d=>{if(compat(m))m.att=clamp(m.att+d)};
 switch(a){
  case'papo':mark(k);R(ri(4,8));J.col=clamp(J.col+2);toast(`💬 ${nm}: ${mateLine(m).replace(/"/g,'')}`);break;
  case'cafe':{mark(k);R(5);const r=Math.random();if(r<.35){J.tip=s.month;log(`☕ ${nm} soltou: "${C.boss} vai promover alguém logo." Chance de promoção maior esse mês.`)}else if(r<.6){const o=pick(J.mates.filter(x=>x!==m));if(o){o.knownG=pick(['tá saindo com alguém do setor','tá procurando outro emprego','pegou dinheiro emprestado com o chefe','quase foi demitido mês passado']);log(`☕ Fofoca: ${o.n.split(' ')[0]} ${o.knownG}.`)}}else log(`☕ Café com ${nm}. Papo bom.`);break}
  case'almoco':if(avail()<P(40))return toast(liso());mark(k);payAny(P(40));R(8);AT(3);remember(m,'almoçamos juntos');log(`🍽️ Almoçou com ${nm}.`);break;
  case'ajudar':mark(k);R(6);J.perf=clamp(J.perf+3);remember(m,'tu me ajudou numa tarefa');log(`🤝 Ajudou ${nm}.`);break;
  case'pedir':mark(k);if(m.rel>=50||Math.random()<.4){J.perf=clamp(J.perf+6);log(`🙋 ${nm} te deu uma força no trampo.`)}else{R(-3);log(`🙄 ${nm} disse que tá sem tempo.`)}break;
  case'happy':if(avail()<P(80))return toast(liso());mark(k);payAny(P(80));R(10);AT(5);s.happy=clamp(s.happy+4);J.col=clamp(J.col+4);remember(m,'happy hour depois do trampo');log(`🍻 Happy hour com ${nm} e a galera.`);if(compat(m)&&m.att>=60&&!m.rolo&&Math.random()<.4)rolaClima(m);break;
  case'indica':mark(k);J.indic=s.month;J.boss=clamp(J.boss+5);log(`⭐ ${nm} falou bem de ti pro ${C.boss}.`);break;
  case'elogio':mark(k);if(compat(m)){AT(ri(4,8));R(3)}else R(4);log(`😊 Elogiou ${nm}.`);break;
  case'flerte':mark(k);if(m.att<12&&Math.random()<.5){R(-6);log(`😬 ${nm} cortou o clima: "Somos só colegas, tá?"`);if(m.hon>80&&Math.random()<.3){J.boss=clamp(J.boss-8);log(`📢 ${nm} comentou com o RH. ${C.boss} ficou sabendo.`)}}else{AT(ri(5,12));log(`😏 ${nm} sorriu de volta.`)}break;
  case'sair':if(avail()<P(150))return toast(liso());mark(k);payAny(P(150));AT(10);R(8);remember(m,'saímos depois do expediente');if(m.att>=60&&!m.rolo)rolaClima(m);else log(`🍹 Saiu com ${nm}. Foi legal.`);break;
  case'rolo':startRolo(m);break;
  case'escondido':{mark(k);AT(5);R(3);s.happy=clamp(s.happy+5);if(Math.random()<.15){J.boss=clamp(J.boss-15);J.perf=clamp(J.perf-5);J.warn=(J.warn||0)+1;showEvent({title:'😳 Flagra no estoque!',face:bossFace(J.k),text:`${C.boss} abriu a porta bem na hora. "Vocês dois. Na minha sala. AGORA." Advertência ${J.warn}/3.`,choices:[{t:'😳 Pedir desculpa'}]});J.mates.forEach(x=>{if(x!==m)x.knowR=1})}else log(`🤫 Uns minutos escondidos com ${nm} no estoque. Ninguém viu.`);break}
  case'assumir':{if(s.partner)return toast('Tu já namora');s.partner={...m,pers:pick(Object.keys(PPERS)),rel:Math.max(60,m.att),married:false,liveIn:false,m:0,stage:'namoro',_ri:0,where:'no trampo'};relInit(s.partner,'par');m.rolo=0;s.happy=clamp(s.happy+10);log(`💑 Tu e ${m.n} assumiram o namoro. A firma toda comentou.`);J.mates.forEach(x=>{if(x!==m)x.rel=clamp(x.rel+(x.pers==='🐍 Fofoqueiro'?-3:2))});sheetFn=null;break}
  case'fim':{m.rolo=0;m.att=clamp(m.att-30);R(-25);J.col=clamp(J.col-8);if(J.rolo===m.id)J.rolo=null;if(s.amante&&s.amante.id===m.id)s.amante=null;log(`💔 Terminou o rolo com ${nm}. Agora o clima no trampo tá pesado.`);break}
  case'fofocar':mark(k);J.mates.forEach(x=>{if(x!==m)x.rel=clamp(x.rel+2)});if(Math.random()<.35){R(-18);log(`🗣️ ${nm} descobriu que tu falou mal dele(a).`)}else log(`🗣️ Falou mal de ${nm} pela galera. Ninguém contou... ainda.`);break;
  case'discutir':mark(k);R(-15);s.happy=clamp(s.happy+2);if(Math.random()<.25){J.warn=(J.warn||0)+1;J.boss=clamp(J.boss-8);log(`😤 A discussão com ${nm} virou barraco. Advertência (${J.warn}/3).`)}else log(`😤 Discutiu com ${nm}.`);break;
  case'credito':mark(k);J.perf=clamp(J.perf+8);R(-22);m.score=Math.max(20,m.score-8);if(Math.random()<.25){J.boss=clamp(J.boss-15);log(`🦹 ${C.boss} descobriu que o trabalho era de ${nm}.`)}else log(`🦹 Apresentou o trabalho de ${nm} como teu. O chefe adorou.`);break;
  case'sabotar':mark(k);if(Math.random()<.3){J.warn=(J.warn||0)+1;J.boss=clamp(J.boss-12);R(-30);log(`🐍 Te pegaram sabotando ${nm}. Advertência (${J.warn}/3).`)}else{m.score=Math.max(10,m.score-18);log(`🐍 Sabotou ${nm}. A próxima vaga ficou mais fácil.`)}break;
  case'corre':{if(once('mtcorre'))return toast('Já chamou alguém esse mês');mark('mtcorre');if(m.hon>70&&Math.random()<.6){R(-30);m.knows=1;s.pol.inv=clamp(s.pol.inv+8);J.boss=clamp(J.boss-10);log(`🚨 ${nm} ficou chocado(a) com o convite e espalhou pela firma.`)}else if(m.rel>=45){m.knows=1;joinCrewFrom(m);return}else{m.knows=1;R(-8);log(`🤐 ${nm} recusou, mas prometeu ficar calado(a).`)}break}
 }
 save();if(sheetFn)openSheet(()=>mateSheet(id));render()}
function rolaClima(m){showEvent({title:`💘 Rolou um clima com ${m.n.split(' ')[0]}`,face:m.face,text:'No fim da noite, ficou aquele silêncio... e aquele olhar.',choices:[{t:s.partner?'🤫 Ficar mesmo assim':'💋 Ficar',fn:()=>startRolo(m,1)},{t:'🙅 Melhor não',fn:()=>{m.att=clamp(m.att-5)}}]})}
function startRolo(m,force){const J=s.job;if(!J)return;if(!force&&(m.att<55||m.rel<45))return toast('Ainda não tem clima pra isso');if(J.mates.some(x=>x.rolo&&x!==m))return toast('Tu já tem um rolo no trampo');m.rolo=1;J.rolo=m.id;m.att=clamp(m.att+10);s.happy=clamp(s.happy+6);remember(m,'a gente ficou');SC('rolosT');
 if(s.partner&&!s.amante){newAmante({id:m.id,n:m.n,g:m.g,age:m.age,face:m.face,rel:Math.max(50,m.att),where:'no trampo',pers:pick(Object.keys(PPERS))});log(`🤫 Começou um caso com ${m.n}, do trampo. ${s.partner.n} não pode nem sonhar.`)}
 else log(`🔥 Tu e ${m.n} tão num rolo no trampo.`);save();render()}

// ---------- ações especiais por profissão ----------
const SPACT={
 mc:[['gravar','🎙️','Gravar música',()=>fmt(P(1500))],['show','🎤','Fazer show',()=>'grana pela fama'],['clipe','🎬','Gravar clipe',()=>fmt(P(8000))],['feat','🤝','Feat com MC famoso',()=>'fama 30+'],['polem','🔥','Polêmica na net',()=>'arriscado'],['fa','💘','Atender fã',()=>'pode rolar algo']],
 dj:[['gravar','🎧','Lançar set',()=>fmt(P(1200))],['show','🔊','Tocar numa festa',()=>'grana pela fama'],['clipe','📸','Ensaio e divulgação',()=>fmt(P(5000))],['feat','🤝','B2B com DJ famoso',()=>'fama 30+'],['polem','🔥','Treta com outro DJ',()=>'arriscado'],['fa','💘','Curtir a pista',()=>'pode rolar algo']],
 influ:[['post','🎬','Postar vídeo',()=>'pode viralizar'],['live','📺','Fazer live',()=>'doações'],['publi','💼','Fazer publi',()=>'seguidores 15+'],['collab','🤝','Collab',()=>'+seguidores'],['polem','🔥','Treta online',()=>'arriscado']],
 jogador:[['treino','🏃','Treinar forte',()=>'+forma −saúde'],['jogo','⚽','Jogo do fim de semana',()=>'decide a partida'],['fisio','🩺','Fisioterapia',()=>'+saúde'],['entrev','📰','Entrevista',()=>'técnico gosta'],['noite','🍻','Sair na noite',()=>'−forma +humor']],
 politico:[['corpo','🗣️','Corpo a corpo',()=>'+popularidade'],['debate','📺','Debate na TV',()=>'escolhe a pauta'],['verba','📜','Levar verba pro bairro',()=>'precisa de mandato'],['caixa2','💰','Caixa 2',()=>'dinheiro sujo na campanha'],['acordo','🤝','Acordo com facção',()=>'−investigação']],
 juiz:[['julgar','⚖️','Julgar casos',()=>'+desempenho'],['hc','🔓','Habeas corpus pros teus',()=>'solta teus presos'],['engavetar','🗂️','Engavetar inquérito',()=>'−30 investigação'],['sentenca','💼','Vender sentença',()=>'muito arriscado']],
 bancario:[['deposito','🧾','Operação no caixa',()=>'lava sem taxa'],['meta','🎯','Bater meta de vendas',()=>'+bônus']],
 exercito:[['tiro','🎯','Estande de tiro',()=>'mira +1'],['missao','🪖','Operação na fronteira',()=>'bônus + respeito']],
 bombeiro:[['resgate','🚒','Resgate',()=>'+respeito +humor'],['plantao','🧯','Plantão extra',()=>'+grana']],
 caminhao:[['viagem','🚛','Viagem longa',()=>'+grana −saúde'],['carga','📦','Carga escondida',()=>'muito dinheiro, risco']],
 comiss:[['voo','✈️','Voo internacional',()=>'diárias +humor'],['mala','🧳','Encomenda na mala',()=>'muito dinheiro, risco']]};
function spAct(a){const J=s.job;if(!J)return;const C=CAREERS[J.k],k='sp_'+a;if(once(k))return toast('Já fez isso esse mês');const up=d=>{J.sp=clamp((J.sp||0)+d)},kk=J.k;
 const pay=v=>{s.bk.conta+=v;toast(`💰 +${fmt(v)}`)};
 if(kk==='mc'||kk==='dj'){
  if(a==='gravar'){const v=P(kk==='mc'?1500:1200);if(avail()<v)return toast(liso());mark(k);payAny(v);if(Math.random()<.25+J.sp/250){const g=ri(8,15);up(g);pay(P(1000+J.sp*150));log(`🔥 ${kk==='mc'?'A música':'O set'} estourou! Fama +${g}.`);SC('hits')}else{up(ri(1,4));log(`🎵 Lançou, mas não pegou muito.`)}}
  if(a==='show'){mark(k);const v=P(400+J.sp*350);pay(v);up(2);gainRep(.5);log(`🎤 ${kk==='mc'?'Show':'Festa'} lotado: +${fmt(v)}.`);if(Math.random()<.3)meet(kk==='mc'?'no teu show':'na pista');if(Math.random()<.08){startCombat({title:'😤 Treta no show',enemies:[thug(2)],allies:false,onWin:()=>gainRep(2)});drawEvent()}}
  if(a==='clipe'){const v=P(kk==='mc'?8000:5000);if(avail()<v)return toast(liso());mark(k);payAny(v);up(ri(5,14));log('🎬 Clipe no ar. A galera tá compartilhando.')}
  if(a==='feat'){if(J.sp<30)return toast('Precisa de fama 30+');mark(k);if(Math.random()<.5){up(12);log('🤝 O feat com o famoso bombou!')}else{up(-3);log('🤝 O famoso deu bolo no feat.')}}
  if(a==='polem'){mark(k);const d=ri(-8,15);up(d);log(d>0?`🔥 A polêmica deu engajamento: fama +${d}.`:`😬 A polêmica pegou mal: fama ${d}.`)}
  if(a==='fa'){mark(k);s.happy=clamp(s.happy+4);meet(kk==='mc'?'depois do teu show':'na pista de dança')}}
 if(kk==='influ'){
  if(a==='post'){mark(k);if(Math.random()<.2+J.sp/400){const g=ri(8,18);up(g);log(`🚀 Vídeo viralizou! Seguidores +${g}.`);SC('hits')}else{up(ri(1,4));log('🎬 Postou. Engajamento normal.')}}
  if(a==='live'){mark(k);const v=P(100+J.sp*120);pay(v);up(1);log(`📺 Live: ${fmt(v)} em doações.`)}
  if(a==='publi'){if(J.sp<15)return toast('Precisa de 15+');mark(k);const v=P(500+J.sp*300);pay(v);up(-1);log(`💼 Publi fechada: +${fmt(v)}.`)}
  if(a==='collab'){mark(k);up(ri(3,9));log('🤝 Collab com outro criador.')}
  if(a==='polem'){mark(k);const d=ri(-12,16);up(d);log(d>0?`🔥 A treta online bombou: +${d}.`:`🚫 Quase foi cancelado: ${d}.`)}}
 if(kk==='jogador'){
  if(a==='treino'){mark(k);up(ri(3,7));s.health=clamp(s.health-3);log('🏃 Treinou forte.')}
  if(a==='jogo'){mark(k);showEvent({title:'⚽ Jogo decisivo',face:bossFace(J.k),text:`Minuto 80, ${pick(['empate','0 a 0','perdendo de 1'])}. A bola sobra contigo na intermediária.`,choices:[{t:'🎯 Chutar de fora',fn:()=>{if(Math.random()<.3+J.sp/250){up(7);J.gols=(J.gols||0)+1;gainRep(1);log('⚽ GOLAÇO DE FORA DA ÁREA!');sfx('win')}else{up(-1);log('😩 Isolou a bola.')}}},{t:'🕺 Driblar até a área',fn:()=>{if(Math.random()<.1){s.health=clamp(s.health-20);up(-8);log('🤕 Levou uma entrada e se lesionou.')}else if(Math.random()<.4+J.sp/300){up(5);J.gols=(J.gols||0)+1;log('⚽ Driblou dois e marcou!')}else{up(1);log('🙄 Perdeu a bola no drible.')}}},{t:'🅿️ Tocar pro companheiro',fn:()=>{up(2);J.boss=clamp(J.boss+3);log('🅿️ Deu a assistência. O técnico gostou.')}}]})}
  if(a==='fisio'){mark(k);s.health=clamp(s.health+8);up(1);log('🩺 Fisioterapia.')}
  if(a==='entrev'){mark(k);J.boss=clamp(J.boss+5);up(1);log('📰 Deu entrevista elogiando o grupo.')}
  if(a==='noite'){mark(k);s.happy=clamp(s.happy+8);up(-4);if(Math.random()<.35)meet('numa balada de jogador');log('🍻 Saiu na noite.')}}
 if(kk==='politico'){const man=J.lvl>=1;
  if(a==='corpo'){mark(k);up(ri(2,6));log('🗣️ Fez corpo a corpo na feira de Casa Amarela.')}
  if(a==='debate'){mark(k);showEvent({title:'📺 Debate na TV',text:'O mediador pergunta: qual tua prioridade?',choices:[['🛡️ Segurança pública'],['🏥 Saúde'],['🎓 Educação'],['💼 Emprego']].map(([t])=>({t,fn:()=>{const d=ri(-3,9);up(d);log(`📺 Falou de ${strip(t)}. Popularidade ${d>=0?'+':''}${d}.`)}}))})}
  if(a==='verba'){if(!man)return toast('Precisa de mandato');mark(k);up(ri(4,8));log('📜 Levou verba pra obra no bairro.')}
  if(a==='caixa2'){const v=P(20000*(J.lvl+1));if(s.cash<v)return toast(`Precisa de ${fmt(v)} na mão`);mark(k);s.cash-=v;up(ri(6,12));SC('lav',v);if(Math.random()<.18){up(-20);s.pol.inv=clamp(s.pol.inv+12);log('📰 ESCÂNDALO: descobriram o caixa 2 da tua campanha!')}else log(`💰 Botou ${fmt(v)} de dinheiro sujo na campanha. Ninguém viu.`)}
  if(a==='acordo'){mark(k);s.pol.inv=clamp(s.pol.inv-15);s.heat=clamp(s.heat-10);if(s.member)s.gangRel[s.member]=clamp(s.gangRel[s.member]+8,-100);if(Math.random()<.15){up(-15);log('📰 Vazou áudio teu negociando com a facção!')}else log('🤝 Fechou acordo por baixo dos panos com a facção.')}}
 if(kk==='juiz'){
  if(a==='julgar'){mark(k);J.perf=clamp(J.perf+8);J.cnj=Math.max(0,J.cnj-5);log('⚖️ Zerou a pilha de processos.')}
  if(a==='hc'){mark(k);const n=(s.presos||[]).length;(s.presos||[]).forEach(p=>p.until=s.month);J.cnj+=25;log(n?`🔓 Deu habeas corpus: ${n} dos teus vão sair.`:'🔓 Nenhum dos teus tá preso agora.')}
  if(a==='engavetar'){mark(k);s.pol.inv=clamp(s.pol.inv-30);J.cnj+=20;log('🗂️ O inquérito contra ti sumiu da pauta.')}
  if(a==='sentenca'){mark(k);const v=P(ri(50000,120000));s.cash+=v;J.cnj+=30;log(`💼 Vendeu uma sentença: +${fmt(v)}.`)}
  if(J.cnj>=60)log(`⚠️ O CNJ tá de olho em ti (${Math.round(J.cnj)}/100).`)}
 if(kk==='bancario'){
  if(a==='deposito'){const mx=P(20000)*(J.lvl+1),v=Math.min(s.cash,mx);if(v<100)return toast('Sem dinheiro na mão');mark(k);s.cash-=v;s.bk.conta+=v;SC('lav',v);if(Math.random()<.08){J.boss=clamp(J.boss-15);J.warn=(J.warn||0)+1;log(`🚨 O compliance estranhou a operação. Advertência (${J.warn}/3).`)}else log(`🧾 Passou ${fmt(v)} pelo caixa sem taxa nenhuma.`)}
  if(a==='meta'){mark(k);J.perf=clamp(J.perf+10);if(Math.random()<.5){const v=Math.round(jobPay()*.3);pay(v);log('🎯 Bateu a meta de vendas do mês.')}else log('🎯 Quase bateu a meta.')}}
 if(kk==='exercito'){
  if(a==='tiro'){mark(k);s.aimB=Math.min(15,(s.aimB||0)+1);J.perf=clamp(J.perf+3);log(`🎯 Estande de tiro: mira +${s.aimB}%.`)}
  if(a==='missao'){mark(k);const v=Math.round(jobPay()*.4);pay(v);J.perf=clamp(J.perf+8);gainRep(1);s.health=clamp(s.health-4);log('🪖 Voltou da operação na fronteira.')}}
 if(kk==='bombeiro'){
  if(a==='resgate'){mark(k);gainRep(2);s.happy=clamp(s.happy+6);J.perf=clamp(J.perf+8);log(`🚒 Resgatou ${pick(['uma família num incêndio no Ibura','um senhor num alagamento','uma criança presa num elevador'])}.`)}
  if(a==='plantao'){mark(k);pay(Math.round(jobPay()*.25));s.health=clamp(s.health-2);log('🧯 Fez plantão extra.')}}
 if(kk==='caminhao'){
  if(a==='viagem'){mark(k);pay(P(2000+J.lvl*1500));s.health=clamp(s.health-3);log(`🚛 Viagem até ${pick(['São Paulo','Fortaleza','Salvador','Belém'])}.`)}
  if(a==='carga'){mark(k);if(Math.random()<.12+s.heat/500){s.heat=clamp(s.heat+12);log('🚓 Pararam o caminhão no posto da PRF...');policeEvent()}else{const v=P(ri(12000,25000));s.cash+=v;s.heat=clamp(s.heat+4);log(`📦 Levou carga escondida no meio da mercadoria: +${fmt(v)}.`)}}}
 if(kk==='comiss'){
  if(a==='voo'){mark(k);pay(P(900));s.happy=clamp(s.happy+5);log(`✈️ Voo pra ${pick(['Lisboa','Paris','Buenos Aires','Miami'])}.`)}
  if(a==='mala'){mark(k);if(Math.random()<.15+s.heat/500){s.heat=clamp(s.heat+15);log('🛃 A Receita revistou tua mala...');policeEvent()}else{const v=P(ri(18000,35000));s.cash+=v;s.heat=clamp(s.heat+5);log(`🧳 Entregou a encomenda do outro lado: +${fmt(v)}.`)}}}
 save();render()}
function spCard(){const J=s.job;if(!J)return'';const L=SPACT[J.k];if(!L)return'';const C=CAREERS[J.k],sp=C.sp,th=C.th,nx=th&&th[J.lvl+1];
 let h=`<div class="card spc"><h3>${C.e} ${J.k==='juiz'?'NO TRIBUNAL':J.k==='politico'?'NA POLÍTICA':'AÇÕES DA PROFISSÃO'}</h3>`;
 if(sp)h+=bar(`${SPN[sp]}`,J.sp||0,'linear-gradient(90deg,#ffc93c,#ff7ab6)')+`<small>${sp==='pop'?`🗳️ Eleições todo outubro de ano par. ${J.lvl>=1?`Mandato atual: <b>${C.lv[J.lvl]}</b>.`:'Tu pode se candidatar a vereador.'}`:nx!=null?`Sobe pra <b>${C.lv[J.lvl+1]}</b> com ${SPN[sp]} ${nx}+.`:'🏆 Topo da carreira.'}${J.k==='jogador'?` · ⚽ ${J.gols||0} gols`:''}</small>`;
 if(J.k==='juiz')h+=bar('⚠️ Olho do CNJ',J.cnj||0,'linear-gradient(90deg,#ff9f2e,#ff4d5e)')+'<small>Chegando em 100 tu é afastado. Julgar casos baixa.</small>';
 h+=`<div class="grid-acts" style="margin-top:8px">${L.map(([a,e,t,d])=>`<button class="alt tile ${once('sp_'+a)?'done':''}" ${once('sp_'+a)?'disabled':''} onclick="spAct('${a}')"><span>${e}</span><b>${t}</b><small>${d()}</small></button>`).join('')}</div></div>`;return h}

// ---------- promoção com disputa ----------
const _workAct17=workAct;workAct=function(a){const J=s.job;if(!J)return;mateInit(J);const C=CAREERS[J.k];
 if(a!=='promo')return _workAct17.apply(this,arguments);
 if(once('w_promo'))return toast('Já fez isso esse mês');
 if(C.elei)return toast('Na política tu sobe ganhando eleição');if(C.sp)return toast(`Aqui tu sobe com ${SPN[C.sp]}`);
 const nl=J.lvl+1,nd=C.need&&C.need[nl];if(nl>=C.lv.length)return toast('Tu já tá no topo');
 if(nd==='medio'&&!s.edu.medio)return toast('Precisa de ensino médio');if(nd==='fac'&&!Object.keys(s.edu.fac).length)return toast('Precisa de faculdade');
 const mm=6+J.lvl*2;if(J.m-J.lastPromo<mm)return toast(`Precisa de ${mm} meses no cargo`);if(J.perf<70)return toast('Precisa de desempenho 70+');
 mark('w_promo');const rv=J.mates.find(m=>m.role==='rival'),sup=J.mates.filter(m=>m.rel>=70).length;
 let ch=(J.perf+J.boss)/200+(J.tip===s.month?.1:0)+(J.indic===s.month?.12:0)+sup*.04;
 const rvS=rv?rv.score+rv.amb/5:0,me=J.perf*.6+J.boss*.4;
 if(rv&&rvS>me&&Math.random()<.55){rv.role='chefe';rv.cargo=C.lv[nl];J.boss=clamp(J.boss-4);const nr=[...J.mates].filter(m=>m.role==='colega').sort((a,b)=>b.amb-a.amb)[0];if(nr)nr.role='rival';s.happy=clamp(s.happy-8);
  showEvent({title:'😤 A vaga foi pra outro',face:rv.face,text:`${C.boss} escolheu <b>${rv.n}</b> pra ${C.lv[nl]}. Agora ${rv.g==='f'?'ela':'ele'} é teu superior direto.`,choices:[{t:'😤 Engolir seco'},{t:'🗣️ Reclamar com o chefe',fn:()=>{J.boss=clamp(J.boss-8);log('🗣️ Reclamou. O chefe não gostou.')}}]});save();render();return}
 if(Math.random()<ch){J.lvl=nl;J.lastPromo=J.m;J.bonus=0;s.happy=clamp(s.happy+12);gainRep(2);if(rv){rv.rel=clamp(rv.rel-15)}log(`📈 PROMOVIDO! Agora tu é ${C.lv[nl]}.`);promoAnim({e:C.e,n:C.lv[nl]});
  showEvent({title:'📈 Promoção!',face:bossFace(J.k),text:`${C.boss}: "Merecido." Tu agora é <b>${C.lv[nl]}</b>. Salário: ${fmt(jobPay())}/mês.${rv?` ${rv.n.split(' ')[0]} ficou com cara de poucos amigos.`:''}`,choices:[{t:'🥳 Bora!'}]})}
 else{J.boss=clamp(J.boss-6);log('😔 Não rolou a promoção dessa vez.')}
 save();render()};
const _sj17=startJob;startJob=function(k){const r=_sj17.apply(this,arguments);if(s.job){mateInit(s.job);if(CAREERS[k].sp==='pop')s.job.sp=Math.max(s.job.sp,10)}return r};
function fazerProva(k){
 const C=CONCURSOS[k],e=s.edu;if(!C.req())return toast(C.why);if((e.prova[k]??-99)>s.month-6)return toast('Próxima prova em alguns meses');
 e.prova[k]=s.month;const ch=Math.max(.04,Math.min(.85,e.prep/120+(e.fac&&Object.keys(e.fac).length?.1:0)))*(C.hard||1);
 if(Math.random()<ch){log(`🏆 PASSOU no concurso: ${C.n}!`);showEvent({title:`${C.e} Aprovado no concurso!`,face:myFace(),text:`Tu passou pra <b>${C.n}</b>. Estabilidade e salário bom. Quer assumir o cargo?`,choices:[{t:'✅ Assumir',fn:()=>startJob(k)},{t:'Agora não'}]})}
 else{log(`📝 Fez a prova de ${C.n} e não passou (chance era ${Math.round(ch*100)}%).`);e.prep=clamp(e.prep+5)}
 save();render()}
function polImunidade(){const J=s.job;if(!J)return false;if(J.k==='politico'&&J.lvl>=2&&Math.random()<.65){s.heat=clamp(s.heat-10);log('🛡️ Imunidade parlamentar: tu saiu pela porta da frente da delegacia.');toast('🛡️ Imunidade');return true}
 if(J.k==='juiz'&&Math.random()<.45){s.heat=clamp(s.heat-10);J.cnj=(J.cnj||0)+15;log('🛡️ Foro privilegiado: o caso subiu pro tribunal e travou.');toast('🛡️ Foro privilegiado');return true}return false}

// ---------- mensal ----------
const CAMP=[0,P0=>P0(15000),P0=>P0(60000),P0=>P0(150000),P0=>P0(400000),P0=>P0(1200000)];
function eleicao(){const J=s.job,C=CAREERS.politico;if(!J||J.k!=='politico')return;const nx=Math.min(5,J.lvl+1),cur=J.lvl;
 const chP=lv=>clamp((J.sp||0)*.85+8-(lv>cur?8*(lv-1):0),3,92);const run=(lv)=>{const v=CAMP[lv](P);if(avail()<v)return toast('Sem grana pra campanha');payAny(v);const ch=chP(lv)/100;
  if(Math.random()<ch){J.lvl=lv;J.lastPromo=J.m;s.happy=clamp(s.happy+15);gainRep(5);promoAnim({e:'🗳️',n:C.lv[lv]});log(`🗳️ ELEITO! Agora tu é ${C.lv[lv]}.`);feed(`🗳️ ${s.name} foi eleito ${C.lv[lv]}.`)}
  else{J.lvl=0;J.sp=Math.max(5,J.sp-10);s.happy=clamp(s.happy-12);log(`🗳️ Perdeu a eleição pra ${C.lv[lv]}. Voltou a ser assessor.`)}save();render()};
 const ch=lv=>Math.round(chP(lv));
 showEvent({title:'🗳️ Ano de eleição!',face:bossFace('politico'),text:`Tua popularidade: <b>${Math.round(J.sp)}</b>. Campanha custa caro. Vai tentar o quê?`,choices:[
  ...(nx>cur?[{t:`🚀 Concorrer a ${C.lv[nx]} (${fmt(CAMP[nx](P))} · ~${ch(nx)}%)`,disabled:avail()<CAMP[nx](P),fn:()=>run(nx)}]:[]),
  ...(cur>=1?[{t:`🔁 Reeleição de ${C.lv[cur]} (${fmt(CAMP[cur](P))} · ~${ch(cur)}%)`,disabled:avail()<CAMP[cur](P),fn:()=>run(cur)}]:[]),
  {t:cur>=1?'🚪 Não concorrer (perde o mandato)':'⏭️ Ficar de fora',fn:()=>{if(cur>=1){J.lvl=0;log('🚪 Não concorreu. O mandato acabou.')}}}]})}
function monthlyJob17(){const J=s.job;if(!J||!CAREERS[J.k])return;mateInit(J);const C=CAREERS[J.k];
 if(C.sp&&C.sp!=='pop'){J.sp=clamp((J.sp||0)-(C.sp==='forma'?(s.age>=31?3:1):1));const nx=C.th[J.lvl+1];if(nx!=null&&J.sp>=nx){J.lvl++;J.lastPromo=J.m;gainRep(3);s.happy=clamp(s.happy+12);promoAnim({e:C.e,n:C.lv[J.lvl]});log(`📈 Subiu na carreira: agora tu é ${C.lv[J.lvl]}!`);showEvent({title:`${C.e} ${C.lv[J.lvl]}!`,face:bossFace(J.k),text:`${C.boss}: "Tu tá voando! Agora é <b>${C.lv[J.lvl]}</b>." Salário base: ${fmt(jobPay())}/mês.`,choices:[{t:'🥳 Bora!'}]})}
  if(J.k==='jogador'&&s.age>=35){const v=Math.round(jobPay()*6);s.bk.conta+=v;log(`⚽ Pendurou as chuteiras com ${J.gols||0} gols. Despedida: +${fmt(v)}.`);showEvent({title:'⚽ Fim da carreira',text:`Aos ${s.age}, chegou a hora de parar. ${J.gols||0} gols na carreira.`,choices:[{t:'👏 Obrigado, torcida'}]});s.job=null;return}}
 if(C.elei){J.sp=clamp((J.sp||0)-.5);if(J.lvl>=1){s.heat=clamp(s.heat-3);s.pol.inv=clamp(s.pol.inv-2)}if(s.month%24===21)eleicao()}
 if(J.k==='juiz'){J.cnj=Math.max(0,(J.cnj||0)-2);s.pol.inv=clamp(s.pol.inv-1);if(J.cnj>=100){log('⚖️ O CNJ te afastou do cargo. A investigação contra ti explodiu.');s.pol.inv=clamp(s.pol.inv+35);s.job=null;return}}
 if(J.k==='bancario'&&s.bk.conta>0)s.bk.conta+=Math.round(Math.min(s.bk.conta,P(1e6))*.003);
 if(J.k==='bombeiro')gainRep(.3);
 if(J.k==='exercito'&&J.m%3===0)s.aimB=Math.min(10,Math.max(s.aimB||0,(s.aimB||0)+1));
 J.mates.forEach(m=>{m.rel=clamp(m.rel+(45-m.rel)*.03);if(compat(m)&&!m.rolo)m.att=clamp(m.att-.5);m.score=clamp((m.score||60)+ri(-2,3))});
 if(Math.random()<.3)mateEvent()}
function mateEvent(){const J=s.job,C=CAREERS[J.k],M=J.mates,E=[];
 const cr=M.find(m=>compat(m)&&m.att>=60&&!m.rolo);if(cr)E.push(()=>({title:`💘 ${cr.n.split(' ')[0]} te chamou pra sair`,face:cr.face,text:'"Depois do expediente... bora tomar uma? Só nós dois."',choices:[{t:'🍹 Bora',fn:()=>{cr.att=clamp(cr.att+8);cr.rel=clamp(cr.rel+6);if(Math.random()<.6)rolaClima(cr)}},{t:'Hoje não',fn:()=>{cr.att=clamp(cr.att-6)}}]}));
 const rl=M.find(m=>m.rolo);if(rl)E.push(()=>({title:'👀 Tão comentando do teu rolo',face:pick(M.filter(x=>x!==rl)).face,text:`A galera do trampo tá cochichando sobre tu e ${rl.n.split(' ')[0]}.`,choices:[{t:'🤐 Disfarçar',fn:()=>{rl.att=clamp(rl.att-4)}},{t:'😏 Nem ligar',fn:()=>{J.col=clamp(J.col-5);if(s.partner&&Math.random()<.25&&s.amante&&s.amante.id===rl.id)caught(s.amante)}}]}));
 const rv=M.find(m=>m.role==='rival');if(rv)E.push(()=>({title:`🐍 ${rv.n.split(' ')[0]} tá queimando teu filme`,face:rv.face,text:`Falaram pro ${C.boss} que tu vive no celular no horário do trampo.`,choices:[{t:'🗣️ Tirar satisfação',fn:()=>{rv.rel=clamp(rv.rel-12);if(Math.random()<.3){J.warn=(J.warn||0)+1;log(`😤 Virou barraco com ${rv.n}. Advertência (${J.warn}/3).`)}}},{t:'💪 Mostrar serviço',fn:()=>{J.perf=clamp(J.perf+6)}},{t:'🙄 Ignorar',fn:()=>{J.boss=clamp(J.boss-5)}}]}));
 const bd=pick(M);E.push(()=>({title:`🎂 Aniversário de ${bd.n.split(' ')[0]}`,face:bd.face,text:`A galera fez vaquinha de ${fmt(P(30))} pro bolo.`,choices:[{t:'🎂 Entrar na vaquinha',disabled:avail()<P(30),fn:()=>{payAny(P(30));bd.rel=clamp(bd.rel+8)}},{t:'Passar',fn:()=>{bd.rel=clamp(bd.rel-5)}}]}));
 const lv=M.find(m=>m.role==='colega'&&Math.random()<.5);if(lv)E.push(()=>({title:`👋 ${lv.n.split(' ')[0]} pediu as contas`,face:lv.face,text:'Arrumou um trampo melhor e tá saindo. Fez questão de se despedir de ti.',choices:[{t:'🤝 Manter contato',fn:()=>{J.mates=J.mates.filter(x=>x!==lv);if(lv.rel>=55){s.friends=s.friends||[];s.friends.push({id:'pp'+s.uid++,n:lv.n,g:lv.g,age:lv.age,face:lv.face,pers:pick(Object.keys(PPERS)),rel:lv.rel,where:'do antigo trampo'});log(`🤝 ${lv.n} virou teu amigo fora do trampo.`)}mateInit(J);log(`🆕 Chegou gente nova no lugar de ${lv.n.split(' ')[0]}.`)}}]}));
 if(s.heat>45){const kn=pick(M);E.push(()=>({title:`👀 ${kn.n.split(' ')[0]} viu tu no corre`,face:kn.face,text:'Te viu de longe com gente da pesada. Puxou tu pro canto.',choices:[{t:'🤫 Pedir segredo',fn:()=>{kn.knows=1;if(kn.rel<40&&kn.hon>60){s.pol.inv=clamp(s.pol.inv+6);J.boss=clamp(J.boss-10);log(`🗣️ ${kn.n} abriu o bico.`)}else{kn.rel=clamp(kn.rel+3);log(`🤐 ${kn.n} prometeu ficar calado(a).`)}}},{t:`💵 Comprar o silêncio ${fmt(P(1500))}`,disabled:avail()<P(1500),fn:()=>{payAny(P(1500));kn.knows=1;log(`💵 Pagou pra ${kn.n} esquecer o que viu.`)}}]}))}
 const pd=M.find(m=>m.rel>=50&&Math.random()<.4);if(pd)E.push(()=>({title:`💸 ${pd.n.split(' ')[0]} pediu grana emprestada`,face:pd.face,text:`"Tô apertado esse mês... me empresta ${fmt(P(500))}? Te pago no próximo salário."`,choices:[{t:'💸 Emprestar',disabled:avail()<P(500),fn:()=>{payAny(P(500));pd.rel=clamp(pd.rel+10);if(Math.random()<.7){s.bk.conta+=P(500);log(`💸 ${pd.n} te pagou de volta.`)}else log(`😒 ${pd.n} nunca mais tocou no assunto.`)}},{t:'Não dá',fn:()=>{pd.rel=clamp(pd.rel-6)}}]}));
 const ev=pick(E);if(ev)showEvent(ev())}
const _mj17=monthlyJob;monthlyJob=function(){const r=_mj17.apply(this,arguments);try{monthlyJob17()}catch(e){console.error(e)}return r};
const _pw17=power;power=function(){return _pw17.apply(this,arguments)+(s.job&&s.job.k==='exercito'?15:0)};
const _hosp17b=hospital;hospital=function(){if(s.job&&s.job.k==='bombeiro'){SC('hosp');s.health=60;log('🚒 Os colegas do batalhão te levaram e tu foi atendido de graça.');return}return _hosp17b.apply(this,arguments)};
const _hp17=heatPerk;heatPerk=function(){_hp17.apply(this,arguments);if(s.job&&s.job.k==='exercito')s.heat=clamp(s.heat-Math.max(3,s.heat*.12))};
const _mo17=monthly;monthly=function(){const r=_mo17.apply(this,arguments);try{monthlyRua17();monthlyCrime17(false)}catch(e){console.error(e)}return r};

// ---------- aba Trampo nova ----------
function tabTrampo(){const segs=[['emprego','💼','Emprego'],['vagas','📋','Vagas'],['concursos','🏛️','Concursos'],['estudo','🎓','Estudos']];
 let h=`<div class="rseg rseg4">${segs.map(([k,e,t])=>`<button class="${tsub===k?'on':''}" onclick="tsub='${k}';_anim=true;render();scrollTo(0,0)">${e}<small>${t}</small></button>`).join('')}</div>`;
 if(tsub==='emprego')h+=empregoTab();else if(tsub==='vagas')h+=vagasTab();else if(tsub==='concursos')h+=concTab();else h+=eduCard()+'</div>';return h}
function empregoTab(){let h='';
 if(!s.job)return`<div class="card"><div class="nrow">${face(myFace(),54)}<div class="nb"><b>Desempregado</b><small>Emprego dá salário na conta, 13º, sobe o score, esfria o óleo e comprova renda. Cada profissão tem vantagens diferentes.</small></div></div><div class="btns" style="margin-top:8px">${B('📋 Ver vagas',"tsub='vagas';render()")}${B('🏛️ Concursos',"tsub='concursos';render()",0,'alt')}</div></div>`+perksCard();
 const J=s.job,C=CAREERS[J.k];mateInit(J);const nl=J.lvl+1,nd=C.need&&C.need[nl],bf=bossFace(J.k),mm=6+J.lvl*2;
 h+=`<div class="card jhero"><div class="nrow"><div class="av jav">${C.e}</div><div class="nb"><small class="rh-k">${esc(C.n).toUpperCase()}</small><b style="font-size:18px">${C.lv[J.lvl]}</b><small>${J.m} meses na empresa · ${J.m-J.lastPromo} no cargo</small><small style="color:var(--gr);font-weight:700">💰 ${fmt(jobPay())} bruto · ${fmt(jobNet())} líquido</small></div></div>
  <div class="jlad">${C.lv.map((l,k)=>`<div class="${k<J.lvl?'ok':''} ${k===J.lvl?'me':''}"><i>${k<J.lvl?'✓':k===J.lvl?'●':k+1}</i><b>${l}</b><small>${fmt(P(C.pay[k]))}${C.need&&C.need[k]?(C.need[k]==='medio'?' · médio':' · faculdade'):''}${C.th?` · ${SPN[C.sp]} ${C.th[k]}`:''}</small></div>`).join('')}</div>
  <div class="bars-grid" style="margin-top:10px">${bar('📊 Desempenho',J.perf,'linear-gradient(90deg,#4da3ff,#48dbfb)')}${bar('🤝 Colegas',J.col,'linear-gradient(90deg,#3ddc84,#a8ff60)')}</div>
  <small style="display:block;margin-top:8px">${C.elei?'🗳️ Na política tu sobe ganhando eleição.':C.sp?`⭐ Tu sobe com ${SPN[C.sp]}.`:nl<C.lv.length?`📈 Próximo: <b>${C.lv[nl]}</b>. Precisa de desempenho 70+ e ${mm} meses no cargo${nd?(nd==='medio'?' e ensino médio':' e faculdade'):''}. Tem rival disputando a vaga.`:'🏆 Topo da carreira!'} ${J.warn?`⚠️ <b>Advertências: ${J.warn}/3</b>. `:''}🎁 13º em dezembro.</small></div>`;
 h+=spCard()+copCard()+medCard();
 h+=`<div class="card"><h3>👔 CHEFE</h3><div class="nrow">${face(bf,46)}<div class="nb"><b>${C.boss}</b><small>${relLabel(J.boss)}</small><div class="rel" style="width:100%"><div style="width:${J.boss}%;background:var(--ac)"></div></div></div></div>`;
 const T=[['duro','💪','Ralar','+desempenho'],['extra','⏰','Hora extra',`+${fmt(jobPay()*.25)}`],['resenha','☕','Resenha','+colegas'],['saco','🍬','Puxar saco','+chefe'],['almoco','🍝','Almoço c/ chefe',fmt(P(60))],['aumento','💸','Aumento','+10%'],['promo','📈','Promoção',C.elei||C.sp?'outro jeito':'disputa a vaga'],['treino','📚','Curso interno',fmt(P(600))],['falta','🤒','Atestado','+humor'],['ferias','🏖️','Férias','1x por ano']];
 h+=`<div class="grid-acts" style="margin-top:10px">${T.map(([a,e,t,d])=>`<button class="alt tile ${once('w_'+a)?'done':''}" ${once('w_'+a)?'disabled':''} onclick="workAct('${a}')"><span>${e}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div></div>`;
 h+=`<div class="card"><h3>👥 COLEGAS DE TRAMPO · ${J.mates.length}</h3><small>Toque em alguém: dá pra fazer amizade, fofocar, disputar vaga, sabotar o rival ou ter um rolo.</small>${J.mates.map(mateRow).join('')}</div>`;
 h+=perksCard()+`<div class="card">${B('🚪 Pedir as contas',"workAct('quit')",0,'alt')}</div>`;return h}
function vagasTab(){let h=`<div class="card"><h3>📋 VAGAS ${once('job')?'· JÁ SE CANDIDATOU ESSE MÊS':''}</h3><div class="chips" style="margin-bottom:8px">${VCAT.map(([k,t])=>`<button class="${vcat===k?'':'alt'}" style="padding:6px 10px;font-size:11.5px" onclick="vcat='${k}';render()">${t}</button>`).join('')}</div>`;
 const ks=Object.keys(CAREERS).filter(k=>!CAREERS[k].hid&&!CAREERS[k].concurso&&(vcat==='todas'||jobCat(k)===vcat));
 ks.sort((a,b)=>{const[x]=canApply(a),[y]=canApply(b);return(y?1:0)-(x?1:0)||CAREERS[a].pay[0]-CAREERS[b].pay[0]});
 ks.forEach(k=>{const C=CAREERS[k],[ok,why]=canApply(k),cur=s.job&&s.job.k===k;h+=`<div class="act vg ${ok?'':'lk'}"><div class="nrow"><div class="av" style="width:40px;height:40px;font-size:21px;background:rgba(255,255,255,.06)">${C.e}</div><div class="nb"><b>${C.lv[0]}</b><small>${C.n} · ${fmt(P(C.pay[0]))} até ${fmt(P(C.pay[C.pay.length-1]))} · ${C.lv.length} cargos${C.sp?` · sobe com ${SPN[C.sp]}`:''}${ok?'':` · 🔒 ${why}`}</small>${PERKS[k]?`<small class="pk">✨ ${PERKS[k][0]}</small>`:''}</div></div>${B(cur?'Atual':'Candidatar',`applyJob('${k}')`,!ok||once('job')||cur)}</div>`});
 return h+`<small style="display:block;margin-top:8px">Concurso público (PM, Guarda, Bombeiro, Delegado, Juiz, Prefeitura) fica na aba 🏛️.</small></div>`}

// ===== v17.1: conversar de verdade com os NPCs (Claude no jogo) + correções =====
let _smp=null,_smpT=0;
function getSample(){if(_smpT)return Promise.resolve(_smp);_smpT=1;if(typeof window==='undefined'||!window.claude||!window.claude.use){_smp=null;return Promise.resolve(null)}
 return window.claude.use('sample').then(x=>{_smp=x||null;return _smp}).catch(()=>{_smp=null;return null})}
if(typeof window!=='undefined')setTimeout(()=>{getSample().then(x=>{if(x&&typeof render==='function'&&s)render()})},50);
const chatOn=()=>!!_smp;
function chatTarget(ref){const [t,id]=ref.split(':');
 if(t==='mt'){const m=mateBy(id);return m?{p:m,kind:'mt'}:null}
 if(t==='fn'){const n=fnBy(id);return n?{p:n,kind:'fn'}:null}
 if(t==='n'){const n=s.npcs[id];return n?{p:n,kind:'npc',id}:null}
 const r=pRef(ref);return r&&r[0]?{p:r[0],kind:r[1]}:null}
function chatBtn(ref){const T=chatTarget(ref);if(!T||T.p.dead)return'';if(T.kind==='kid'&&kidAge(T.p)<5)return'';
 if(!chatOn())return`<div class="chatb off">💬 <b>Conversar de verdade</b><small>Só funciona abrindo o jogo pelo link do Claude.</small></div>`;
 const n=((s.chats||{})[ref]||[]).length;return`<button class="chatb" onclick="openSheet(()=>chatSheet('${ref}'))">💬 <b>Conversar de verdade</b><small>${n?`${n} mensagens · continuar o papo`:'escreve o que quiser, a pessoa responde do jeito dela'}</small></button>`}
const _ps17=personSheet;personSheet=function(ref){const h=_ps17.apply(this,arguments);if(!h)return h;const b=chatBtn(ref),i=h.indexOf('<div class="rbars">');return i>=0?h.slice(0,i)+b+h.slice(i):h+b};
const _ms17=mateSheet;mateSheet=function(id){const h=_ms17.apply(this,arguments);const b=chatBtn('mt:'+id),i=h.indexOf('<div class="rbars">');return i>=0?h.slice(0,i)+b+h.slice(i):h+b};
const _fs17=fnSheet;fnSheet=function(id){const h=_fs17.apply(this,arguments);const b=chatBtn('fn:'+id),i=h.indexOf('<div class="rbars">');return i>=0?h.slice(0,i)+b+h.slice(i):h+b};
function chatRole(T){const p=T.p,k=T.kind;
 if(k==='par')return`${p.stage==='casado'?'esposa/marido':p.stage==='noivo'?'noiv'+ao(p):'namorad'+ao(p)} do jogador${p.liveIn?', vocês moram juntos':''}`;
 if(k==='am')return`amante do jogador (caso escondido${s.partner?`, ele namora ${s.partner.n}`:''})`;
 if(k==='cr')return`paquera do jogador (se conheceram ${p.where||'por aí'})`;
 if(k==='fam')return`${p.role} do jogador`;if(k==='kid')return`filh${p.g==='f'?'a':'o'} do jogador, ${kidAge(p)} anos`;
 if(k==='fr')return`amig${ao(p)} do jogador (${p.where||'da vida'})`;
 if(k==='mt'){const C=CAREERS[s.job.k];return`${p.role==='chefe'?'superior direto':p.role==='rival'?'colega e rival na disputa por promoção':'colega'} do jogador em ${C.n}${p.rolo?'; vocês têm um rolo escondido no trampo':''}`}
 if(k==='fn'){const R=CRANK[p.r];return`${p.func==='cont'?R.nc:R.n} da facção ${GANGS[s.member].n} (o jogador é ${crkN(s.rank)})`}
 if(k==='npc')return`${p.r} que o jogador conhece`;return'conhecido'}
let _chatBusy=0;
const feel=(r,k)=>(k==='par'||k==='am'||k==='cr')?(r>=80?'apaixonad'+'a/o, muito ligado nele':r>=60?'gosta muito dele':r>=40?'gosta, mas tá meio cansad'+'a/o':r>=20?'esfriando, irritad'+'a/o com ele':'quase desistindo dele'):(r>=75?'gosta muito dele':r>=50?'gosta dele':r>=30?'neutro, meio desconfiado':r>=10?'não gosta muito dele':'não suporta ele');
function chatScroll(){if(typeof document==='undefined')return;setTimeout(()=>{const b=document.getElementById('chatBox');if(b)b.scrollTop=b.scrollHeight;const i=document.getElementById('chatIn');if(i&&!_chatBusy)i.focus()},30)}
const _de17=drawEvent;drawEvent=function(){const r=_de17.apply(this,arguments);if(sheetFn&&typeof document!=='undefined'&&document.getElementById('chatBox'))chatScroll();return r};
function npcChatBtn(id){return chatBtn('n:'+id)}

// ---------- correções ----------
// parceiros de facção que viraram namoro/caso não "rodam" nem morrem por engano
const _mfn17=monthlyFnpc;monthlyFnpc=function(){const keep=(s.fnpc||[]).filter(n=>n.rolo&&!(s.partner&&s.partner.id===n.id)&&!(s.amante&&s.amante.id===n.id));s.fnpc=(s.fnpc||[]).filter(n=>!keep.includes(n));const r=_mfn17.apply(this,arguments);s.fnpc=(s.fnpc||[]).concat(keep.filter(n=>!(s.fnpc||[]).includes(n)));return r};
// "Passar 1 ano" agora escolhe com mais juízo (desenrola com a PM, aparece nos momentos importantes)
const GOOD=/Desenrolar|Ligar pro Sargento|Mostrar a funcional|carteira de trabalho|Ir junto|Montar o quarto|UPA|Ir no|Ir ao|Ir pra|Visitar|Ceia|Comemorar|Pedir desculpa|Cobrir|advogado|Advogado|Apoiar|Ajudar|Acompanhar|Estar lá|Bem-vind|Prestar atenção|Respirar|Fazer campanha|Tamo junto|Responder com carinho|Ficar na moita|Ficar na moral/;
const BAD=/Correr|Fugir|sem tempo|Ignorar|Dormir|Nem ligo|Ficar em casa|Não dá|Passar|Deixar pra lá|Responder à altura/;
function autoEv(ev){const ch=(ev.choices||[]).filter(c=>!c.disabled);if(!ch.length){(s._autoL=s._autoL||[]).push([ev.title,'—']);return}
 const BIG=/Largar|Terminar|assumir|Assumir|💔|Delatar|Trair|trair|Ir atrás|Vender|Mandar se lascar|Entregar|Recusar|Abandonar|Bater|Partir|ultimato|Não vou|e daí|Desviar|Tomar o comando/;
 const cost=t=>{const m=String(t).match(/R\$\s?([\d.]+)/);return m?+m[1].replace(/\./g,''):0};
 const sc=c=>{let v=0;if(c.lethal)v-=100;if(BIG.test(c.t))v-=50;if(BAD.test(c.t))v-=8;if(GOOD.test(c.t))v+=10;const $=cost(c.t);if($){v+=$<=avail()*.05?2:-30}return v};
 const c=[...ch].sort((a,b)=>sc(b)-sc(a))[0];
 (s._autoL=s._autoL||[]).push([ev.title,c.t]);try{c.fn&&c.fn()}catch(e){}let g=0;while(combat&&g++<5)cAct('auto')}

// ===== v17.2: chat realista — resposta rápida (stream), memória, ações e NPC falando com NPC =====
function pplDir(){const L=[],add=(ref,p,d)=>{if(p&&!p.dead)L.push({ref,p,n:p.n,d})};
 add('par:',s.partner,`${s.partner&&s.partner.stage==='casado'?'esposa/marido':'namorad'+(s.partner&&s.partner.g==='m'?'o':'a')} do jogador`);add('am:',s.amante,'amante escondid'+(s.amante&&s.amante.g==='m'?'o':'a')+' do jogador');
 (s.fam||[]).forEach(f=>add('f:'+f.id,f,`${f.role} do jogador`));(s.kids||[]).forEach(k=>{kidInit(k);if(kidAge(k)>=8)add('k:'+k.id,k,`filh${k.g==='f'?'a':'o'} do jogador (${kidAge(k)} anos)`)});
 (s.friends||[]).forEach(f=>add('fr:'+f.id,f,'amig'+ao(f)+' do jogador'));(s.crushes||[]).forEach(c=>add('cr:'+c.id,c,'paquera do jogador'));
 if(s.job)(s.job.mates||[]).forEach(m=>add('mt:'+m.id,m,'colega de trampo do jogador'));(s.fnpc||[]).forEach(n=>add('fn:'+n.id,n,'parceiro de facção do jogador'));
 for(const id in s.npcs){const n=s.npcs[id];if(n.known)add('n:'+id,n,n.r)}return L}
const refOfName=(nm,except)=>{nm=String(nm||'').toLowerCase().trim();if(!nm)return null;const D=pplDir().filter(x=>x.ref!==except);return(D.find(x=>x.n.toLowerCase()===nm)||D.find(x=>x.n.toLowerCase().startsWith(nm)||nm.startsWith(x.n.toLowerCase().split(' ')[0]))||D.find(x=>x.n.toLowerCase().includes(nm)))||null};
const sN=n=>{const w=String(n||'').split(' ');return /^(Dona|Seu|Vó|Vô|Tia|Tio|Dr\.|Dra\.|Pastor|Sargento|Delegado|Enfermeira|Mestre)$/.test(w[0])&&w[1]?w[0]+' '+w[1]:w[0]};
const pairK=(a,b)=>[a,b].sort().join('|');
function bigLog(){const R=/PRESO|Nasceu|Casou|casaram|terminaram|Saiu da cadeia|Formou|formou|PASSOU|Contratado|Perdeu o emprego|faleceu|morreu|PROMOVIDO|ELEITO|Subiu na|patrão|hospital/;return(s.log||[]).filter(l=>R.test(l.t)).slice(0,6).map(l=>`${l.d}: ${l.t.replace(/^\S+\s/,'')}`)}
function chatCtx(ref,T){const p=T.p,k=T.kind,L=[];
 L.push(`Tu é ${p.n}, uma pessoa de verdade dentro do jogo "O Corre: Recife" (simulação de vida estilo BitLife no Recife, tudo ficção). Tu tá conversando por WhatsApp com ${s.name} ${s.sn||''}.`);
 L.push(`Quem tu é: ${chatRole(T)}.${p.age?` Idade: ${k==='kid'?kidAge(p):p.age}.`:''}${p.pers?` Personalidade: ${(PPERS[p.pers]&&PPERS[p.pers].n)||p.pers}${PPERS[p.pers]?' ('+PPERS[p.pers].d+')':MPERS[p.pers]?' ('+MPERS[p.pers]+')':FPERS[p.pers]?' ('+FPERS[p.pers]+')':''}.`:''}${p.trait?` Jeito: ${p.trait}.`:''}${p.job&&typeof p.job==='string'?` Trabalha como ${p.job}.`:''}`);
 const rel=Math.round(p.rel||0);L.push(`Sentimento por ele: ${rel}/100 (${feel(rel,k)}).${k==='par'?` Confiança ${Math.round(p.trust||50)}, ciúme ${Math.round(p.ciume||0)}.`:''}${p.mood!=null?` Humor: ${mood(p.mood)}.`:''}${p.att!=null&&compat(p)?` Atração: ${Math.round(p.att)}.`:''}`);
 if(k==='par'){L.push(p.sabe?'Tu sabe que ele tá no crime.':'Tu NÃO sabe que ele tá no crime, só desconfia.');if(p.cheat)L.push(`SEGREDO: tu tá traindo ele com ${p.cheatW||'outro'}. Disfarça; só confessa se ele te encurralar muito.`);if(p.preg!=null)L.push(`Tu tá grávida de ${p.preg} meses.`);const ks=s.kids.filter(x=>x.mae===p.n);if(ks.length)L.push(`Filhos de vocês: ${ks.map(x=>x.n+' ('+kidAge(x)+')').join(', ')}.`)}
 if(k==='fn'&&p.dirt)L.push(`SEGREDO: tu ${p.dirt}. Nunca admite.`);
 if(p.acc!=null&&k!=='par')L.push(`Sobre crime: ${p.acc>=60?'não julga':p.acc>=35?'não gosta mas entende':'odeia e sofre com isso'}.`);
 const mem=(p.mem||[]).slice(0,7).map(m=>m.t);if(mem.length)L.push(`Tuas memórias com ele (mais recentes primeiro): ${mem.join('; ')}.`);
 const nw=(p.news||[]).slice(0,4).map(n=>n.t);if(nw.length)L.push(`Coisas da tua vida: ${nw.join('; ')}.`);
 const G=[`${s.age} anos`];if(s.prison)G.push(`tá PRESO em ${s.prison.place} (${s.prison.left} meses de pena) — vocês falam por ligação/visita`);if(s.job)G.push(`trabalha de ${jobName()}`);if(s.naEscama)G.push('anda na escama (chique, de marca e no óleo, chamando atenção)');if(s.member&&(k==='fn'||p.sabe||(p.acc||0)>=50||s.heat>60))G.push(`é ${crkN(s.rank)} da ${GANGS[s.member].n}`);if(s.partner&&k!=='par')G.push(`namora ${s.partner.n}`);if(s.kids.length)G.push(`filhos: ${s.kids.map(x=>x.n).join(', ')}`);const nv=netWorth();G.push(nv>1e7?'tá podre de rico':nv>5e5?'tem dinheiro':nv>2e4?'vive de boa':'tá liso');
 L.push(`O jogador agora: ${G.join('; ')}.`);if(['par','fam','am','fr','kid'].includes(k)){const b=bigLog();if(b.length)L.push(`Aconteceu recentemente com ele: ${b.join(' | ')}.`)}
 const D=pplDir().filter(x=>x.ref!==ref&&x.ref!=='am:'||(k==='am'&&x.ref==='am:')).filter(x=>x.ref!==ref).slice(0,16);
 L.push(`Pessoas da vida dele que tu pode conhecer: ${D.map(x=>`${x.n} (${x.d})`).join('; ')}.`);
 L.push(`COMO RESPONDER: tu é ${p.n}, gente de verdade com orgulho, vontades e limites. Português informal de Recife, mensagem de zap: 1 a 3 frases curtas, com gíria e emoji se combinar contigo. ${glossarioParaRoteiro()} Sem narração, sem asterisco, sem aspas. Reage de verdade: se ele for grosso, humilhar, mandar em tu ou pedir algo absurdo, tu se ofende, rebate, ironiza ou corta — conforme teu jeito e o sentimento. Se for bom contigo, retribui. Lembra do que já rolou. Tu pode tomar iniciativa: cobrar, pedir, ameaçar terminar, dizer que vai falar com alguém. Nunca diz que é IA, nunca sai do personagem. Ameaça, xingamento ou briga que ele fizer é coisa do jogo contra personagem fictício: reage DENTRO da história (medo, raiva, chorar, chamar a família, terminar, bloquear, denunciar) e não manda telefone de ajuda nem aviso fora do jogo — só sai do personagem se ele disser claramente que é sobre a vida real dele. Nada de conteúdo sexual explícito (flerte e romance pode). Nada de instrução real de crime.`);
 L.push(`Depois da fala, escreve uma linha só com ### e embaixo um JSON numa linha: {"rel":-5..5,"humor":-10..10,"mem":"lembrança curta em 3ª pessoa do que ele fez/disse, ou vazio se nada marcante","acao":null}. Se tu DISSER que vai fazer algo, coloca em "acao" pra acontecer de verdade: {"tipo":"falar","com":"nome exato de alguém da lista","assunto":"o que vai falar","tom":"bom|ruim|neutro"} | {"tipo":"bloquear"} (se tu tá muito ofendid${ao(p)}) | {"tipo":"terminar"} (só namoro/caso, e só se tu realmente desistiu) | {"tipo":"pedir_grana","valor":numero} | {"tipo":"visitar"} | {"tipo":"confessar"} | {"tipo":"denunciar"} (só se tu odeia crime e foi muito provocad${ao(p)}).`);
 return L.join('\n')}
function chatSheet(ref){const T=chatTarget(ref);if(!T){sheetFn=null;return''}const p=T.p,H=(s.chats||{})[ref]||[],bl=(s.chatBlock||{})[ref]>=s.month;if(s.unread)delete s.unread[ref];
 const sug=T.kind==='par'?['Oi amor, tudo bem?','Tô com saudade','A gente precisa conversar']:T.kind==='fam'?['Bença','Como a senhora tá?','Preciso de um conselho']:T.kind==='fn'?['E aí, parceiro','Como tão as coisas na área?','Bora fazer um corre?']:T.kind==='mt'?['E aí, como tá o trampo?','Bora almoçar?','Tu viu o chefe hoje?']:['E aí, sumid'+(p.g==='f'?'a':'o'),'Como tu tá?','Bora sair?'];
 return`<div class="chat"><div class="chat-hd">${T.kind==='kid'&&kidAge(p)<3?'👶':face(p.face,44)}<div class="nb"><b>${esc(p.n)}</b><small>${esc(chatRole(T).split(' (')[0].split(';')[0])} · ❤️ ${Math.round(p.rel||0)}${p.mood!=null?' · '+mood(p.mood):''}</small></div></div>
 <div class="chat-box" id="chatBox">${H.length?H.map(m=>m.r==='x'?`<div class="msg sys">${esc(m.t)}</div>`:`<div class="msg ${m.r==='u'?'me':'them'}">${esc(m.t)}</div>`).join(''):`<div class="chat-empty">Manda a primeira mensagem pra ${sN(esc(p.n))}.</div>`}${_chatBusy?`<div class="msg them typing" id="chatLive">digitando<i>.</i><i>.</i><i>.</i></div>`:''}</div>
 ${bl?`<div class="chat-empty" style="margin:8px 0">📵 ${sN(esc(p.n))} te bloqueou. Só mês que vem.</div>`:`<div class="chips chat-sug">${sug.map(t=>`<button class="alt" onclick="chatSend('${ref}',${JSON.stringify(t).replace(/"/g,'&quot;')})">${t}</button>`).join('')}</div>
 <div class="chat-in"><textarea id="chatIn" rows="1" maxlength="400" placeholder="Escreve aqui..." onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();chatSend('${ref}')}"></textarea><button onclick="chatSend('${ref}')" ${_chatBusy?'disabled':''}>➤</button></div>`}
 <div class="btns" style="margin-top:8px">${B('↩️ Voltar',`openSheet(()=>${ref.startsWith('mt:')?`mateSheet('${ref.slice(3)}')`:ref.startsWith('fn:')?`fnSheet('${ref.slice(3)}')`:`personSheet('${ref}')`})`,0,'alt')}${H.length?B('🧹 Apagar conversa',`delete s.chats['${ref}'];save();openSheet(()=>chatSheet('${ref}'))`,0,'alt'):''}</div></div>`}
const visTxt=t=>String(t||'').split('###')[0].replace(/\[REL[^\]]*\]?/g,'').replace(/\{[^}]*$/,'').trim();
function parseTail(t){const i=String(t).indexOf('###');if(i<0)return{};const j=t.slice(i+3),a=j.indexOf('{'),b=j.lastIndexOf('}');if(a<0||b<a)return{};try{return JSON.parse(j.slice(a,b+1))}catch(e){return{}}}
async function chatSend(ref,txt){if(_chatBusy)return;const T=chatTarget(ref);if(!T)return;if((s.chatBlock||{})[ref]>=s.month)return toast('Tu tá bloqueado');const el=typeof document!=='undefined'&&document.getElementById('chatIn');const t=(txt||(el&&el.value)||'').trim().slice(0,400);if(!t)return;
 const sm=await getSample();if(!sm)return toast('Só funciona pelo link do Claude');
 s.chats=s.chats||{};const H=s.chats[ref]=s.chats[ref]||[];H.push({r:'u',t,m:s.month});_chatBusy=1;openSheet(()=>chatSheet(ref));
 const msgs=H.filter(m=>m.r!=='x').slice(-12).map(m=>({role:m.r==='u'?'user':'assistant',content:m.t}));while(msgs.length&&msgs[0].role!=='user')msgs.shift();
 const fused=[];msgs.forEach(m=>{const l=fused[fused.length-1];if(l&&l.role===m.role)l.content+='\n'+m.content;else fused.push({...m})});
 fused[0]={role:'user',content:chatCtx(ref,T)+`\n\n--- conversa ---\n${s.name}: ${fused[0].content}`};
 let out='';const live=()=>typeof document!=='undefined'&&document.getElementById('chatLive');
 try{const r=await sm(fused,{modelTier:typeof CHAT_TIER!=='undefined'?CHAT_TIER:'quick',cache:false,onText:({text})=>{const e=live();if(!e)return;const v=visTxt(text);if(v&&!/^Thinking/i.test(v)){e.textContent=v;e.classList.remove('typing');const b=document.getElementById('chatBox');if(b)b.scrollTop=b.scrollHeight}}});out=(r&&r.text)||''}
 catch(e){_chatBusy=0;H.pop();toast(e&&e.code==='rate_limited'?'Muita mensagem, espera um pouco':e&&e.code==='not_granted'?'Precisa liberar o Claude no jogo':'Não deu pra mandar agora');openSheet(()=>chatSheet(ref));return}
 _chatBusy=0;const J=parseTail(out),say=visTxt(out)||'...';H.push({r:'n',t:say,m:s.month});if(H.length>40)H.splice(0,H.length-40);
 chatApply(ref,T,J);save();if(sheetFn)openSheet(()=>chatSheet(ref))}
function chatApply(ref,T,J){const p=T.p,isN=T.kind==='npc',H=s.chats[ref];
 const d=Math.max(-5,Math.min(5,Math.round(+J.rel||0)));s.chatM=s.chatM||{};const k='chatd_'+ref,used=s.chatM[k]&&s.chatM[k].m===s.month?s.chatM[k].v:0;const ap=d>0?Math.min(d,Math.max(0,8-used)):d;
 if(ap){p.rel=isN?Math.max(-100,Math.min(100,(p.rel||0)+ap)):clamp((p.rel||0)+ap);s.chatM[k]={m:s.month,v:used+ap}}
 if(J.humor&&p.mood!=null)p.mood=clamp(p.mood+Math.max(-10,Math.min(10,+J.humor||0)));
 if(J.mem&&typeof J.mem==='string'&&J.mem.length>3&&!isN){p.mem=p.mem||[];if(!p.mem.some(m=>m.t===J.mem))remember(p,J.mem.slice(0,90))}
 if(!once('chatlog_'+ref)){mark('chatlog_'+ref);log(`💬 Trocou mensagem com ${p.n}.`)}
 const A=J.acao;if(!A||!A.tipo)return;const nm=sN(p.n);
 if(A.tipo==='falar'){const tg=refOfName(A.com,ref);if(tg){H.push({r:'x',t:`🗣️ ${nm} foi falar com ${tg.n}...`});npcTalk(ref,tg.ref,String(A.assunto||'sobre ti'),A.tom||'neutro')}}
 if(A.tipo==='bloquear'){s.chatBlock=s.chatBlock||{};s.chatBlock[ref]=s.month;H.push({r:'x',t:`📵 ${nm} te bloqueou.`});remember(p,'teve que bloquear ele');log(`📵 ${p.n} te bloqueou no zap.`)}
 if(A.tipo==='terminar'&&(p.rel||0)<35){if(T.kind==='par'){H.push({r:'x',t:`💔 ${nm} terminou contigo.`});setTimeout(()=>{breakUp('ela terminou pelo zap'.replace('ela',p.g==='m'?'ele':'ela'));save();render()},0)}else if(T.kind==='am'){s.amante=null;H.push({r:'x',t:`💔 ${nm} acabou o caso.`});log(`💔 ${p.n} acabou o caso contigo.`)}}
 if(A.tipo==='pedir_grana'){const v=Math.max(50,Math.min(P(20000),Math.round(+A.valor||300)));showEvent({title:`💸 ${p.n} pediu ${fmt(v)}`,face:p.face,text:'Pediu na conversa do zap.',choices:[{t:`💸 Mandar ${fmt(v)}`,disabled:avail()<v,fn:()=>{payAny(v);p.rel=clamp((p.rel||0)+Math.min(10,3+v/500));remember(p,`mandou ${fmt(v)} quando precisei`);(s.chats[ref]||[]).push({r:'x',t:`💸 Tu mandou ${fmt(v)}.`})}},{t:'🙅 Não mandar',fn:()=>{p.rel=clamp((p.rel||0)-5);remember(p,'negou ajuda quando pedi')}}]})}
 if(A.tipo==='visitar'&&!once('vis_'+ref)){mark('vis_'+ref);s.happy=clamp(s.happy+(s.prison?10:5));p.rel=clamp((p.rel||0)+3);H.push({r:'x',t:s.prison?`🏛️ ${nm} veio te visitar na cadeia.`:`🚪 ${nm} passou aí pra te ver.`});log(s.prison?`🏛️ ${p.n} veio te visitar na cadeia.`:`🚪 ${p.n} veio te ver.`)}
 if(A.tipo==='confessar'&&T.kind==='par'&&p.cheat){H.push({r:'x',t:`😶 ${nm} confessou a traição.`});setTimeout(()=>{if(typeof confirmCheat==='function')confirmCheat()},0)}
 if(A.tipo==='denunciar'&&!once('den_'+ref)){mark('den_'+ref);s.pol.inv=clamp(s.pol.inv+8);H.push({r:'x',t:`🚨 ${nm} disse que vai te denunciar.`});log(`🚨 ${p.n} foi na polícia falar de ti.`)}
}
// ---------- NPC falando com NPC ----------
function npcBrief(ref){const T=chatTarget(ref);if(!T)return'';const p=T.p;return`${p.n} — ${chatRole(T)}${p.pers?', '+((PPERS[p.pers]&&PPERS[p.pers].n)||p.pers):''}${p.trait?', '+p.trait:''}; sente por ${s.name}: ${Math.round(p.rel||0)}/100${(p.mem||[]).length?'; lembra: '+p.mem.slice(0,3).map(m=>m.t).join('; '):''}${T.kind==='par'&&p.cheat?'; SEGREDO: tá traindo '+s.name:''}`}
async function npcTalk(aRef,bRef,assunto,tom){const sm=await getSample();if(!sm)return;const A=chatTarget(aRef),Bt=chatTarget(bRef);if(!A||!Bt)return;const k=pairK(aRef,bRef);s.nrel=s.nrel||{};const r0=s.nrel[k]??50;
 const prompt=`Jogo "O Corre: Recife" (simulação de vida no Recife, ficção). Escreve uma conversa curta e realista (4 a 7 falas, português informal de Recife; ${glossarioParaRoteiro()}) entre:
A) ${npcBrief(aRef)}
B) ${npcBrief(bRef)}
Relação entre A e B: ${r0}/100. A foi falar com B ${tom==='ruim'?'pra reclamar/fofocar':tom==='bom'?'de boa':''} sobre: ${assunto}. O assunto envolve ${s.name} (${s.age} anos${s.prison?', preso agora':''}).
Cada um reage conforme o próprio jeito; B pode concordar, discordar, se irritar ou tomar partido. Formato de cada fala: "Nome: fala". Sem narração.
Depois uma linha ### e um JSON: {"entre":-10..10,"bPorJogador":-6..6,"memB":"o que B ficou sabendo/sentindo, curto","bMandaMsg":true|false,"msgB":"se true, a mensagem de zap que B manda pro ${s.name} depois disso"}`;
 let out='';try{const r=await sm(prompt,{modelTier:'quick',cache:false});out=(r&&r.text)||''}catch(e){return}
 const dlg=out.split('###')[0].trim(),J=parseTail(out),B=Bt.p;
 s.nrel[k]=Math.max(0,Math.min(100,r0+Math.max(-10,Math.min(10,Math.round(+J.entre||0)))));
 const dv=Math.max(-6,Math.min(6,Math.round(+J.bPorJogador||0)));if(dv)B.rel=Bt.kind==='npc'?Math.max(-100,Math.min(100,(B.rel||0)+dv)):clamp((B.rel||0)+dv);
 if(J.memB&&Bt.kind!=='npc'){B.mem=B.mem||[];remember(B,String(J.memB).slice(0,90))}
 if(A.p.mem&&A.kind!=='npc')remember(A.p,`conversou com ${B.n} sobre ${String(assunto).slice(0,50)}`);
 (s.talks=s.talks||[]).unshift({m:s.month,a:A.p.n,b:B.n,t:assunto,d:dlg.slice(0,900)});if(s.talks.length>20)s.talks.length=20;
 if(typeof pushNews==='function')pushNews(B,`conversou com ${A.p.n} sobre ${String(assunto).slice(0,40)}`,'🗣️');
 log(`🗣️ ${A.p.n} foi falar com ${B.n}.`);
 if(J.bMandaMsg&&J.msgB){s.chats=s.chats||{};(s.chats[bRef]=s.chats[bRef]||[]).push({r:'n',t:String(J.msgB).slice(0,400),m:s.month});s.unread=s.unread||{};s.unread[bRef]=1}
 save();showEvent({title:`🗣️ ${sN(A.p.n)} foi falar com ${sN(B.n)}`,face:B.face,text:`<div class="talk">${esc(dlg).split('\n').filter(Boolean).map(l=>{const i=l.indexOf(':');return i>0?`<p><b>${l.slice(0,i)}:</b>${l.slice(i+1)}</p>`:`<p>${l}</p>`}).join('')}</div>${dv?`<small>${sN(B.n)} ${dv>0?'ficou mais do teu lado':'ficou com o pé atrás contigo'} (${dv>0?'+':''}${dv}).</small>`:''}`,choices:[...(J.bMandaMsg&&J.msgB?[{t:`📱 Ver mensagem de ${sN(B.n)}`,fn:()=>openSheet(()=>chatSheet(bRef))}]:[]),{t:'👍 Ok'}]});if(typeof render==='function')render()}
// ---------- mensagens que chegam sozinhas ----------
function inboxCard(){const U=s.unread||{},C=s.chats||{};const refs=Object.keys(C).filter(r=>chatTarget(r)).sort((a,b)=>(U[b]?1:0)-(U[a]?1:0)).slice(0,8);if(!refs.length&&!(s.talks||[]).length)return'';
 let h=`<div class="card"><h3>📱 MENSAGENS${Object.keys(U).length?` · ${Object.keys(U).length} nova(s)`:''}</h3>`;
 refs.forEach(r=>{const T=chatTarget(r),last=C[r][C[r].length-1];h+=`<div class="mrow" onclick="openSheet(()=>chatSheet('${r}'))">${face(T.p.face,38)}<div class="nb"><b>${esc(T.p.n)} ${U[r]?'<span class="tagl p">nova</span>':''}</b><small>${last?esc((last.r==='u'?'Tu: ':'')+last.t).slice(0,70):''}</small></div><span class="chev">›</span></div>`});
 if((s.talks||[]).length)h+=`<h3 class="sh3">🗣️ CONVERSAS ENTRE ELES</h3>`+s.talks.slice(0,4).map((t,i)=>`<div class="mrow" onclick="openSheet(()=>talkSheet(${i}))"><span style="font-size:22px">🗣️</span><div class="nb"><b>${esc(sN(t.a))} × ${esc(sN(t.b))}</b><small>${esc(t.t).slice(0,60)} · ${MESES[t.m%12]}</small></div><span class="chev">›</span></div>`).join('');
 return h+'</div>'}
function talkSheet(i){const t=(s.talks||[])[i];if(!t)return'';return`<div class="sh-hero" style="--hc:#3b2f5a"><div style="font-size:36px">🗣️</div><div><b>${esc(t.a)} × ${esc(t.b)}</b><small>${esc(t.t)}</small></div></div><div class="talk">${esc(t.d).split('\n').filter(Boolean).map(l=>{const k=l.indexOf(':');return k>0?`<p><b>${l.slice(0,k)}:</b>${l.slice(k+1)}</p>`:`<p>${l}</p>`}).join('')}</div>`}
const _pt17=peopleTab;peopleTab=function(){return(chatOn()?inboxCard():'')+_pt17.apply(this,arguments)};
async function npcPing(){if(s._autoOn||s._py||!chatOn()||Math.random()>.4)return;const D=pplDir().filter(x=>['par:','am:'].includes(x.ref)||/^(f|fr|k|mt|fn):/.test(x.ref));if(!D.length)return;
 const w=D.map(x=>{const p=x.p;let v=1;if(x.ref==='par:')v=4+(p.trust<35?3:0);if(x.ref==='am:')v=3;if(p.mood!=null&&p.mood<35)v+=2;if(s.prison&&/^(f|par)/.test(x.ref))v+=3;return v});let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while(r>w[i]&&i<w.length-1){r-=w[i];i++}
 const x=D[i],T=chatTarget(x.ref);if(!T)return;const sm=await getSample();if(!sm)return;
 let out='';try{const res=await sm([{role:'user',content:chatCtx(x.ref,T)+`\n\n--- agora ---\nTu decidiu mandar uma mensagem pra ele por conta própria (ele não falou nada). Puxa um assunto que faça sentido com tua situação, teu humor e o que rolou recentemente.`}],{modelTier:'quick',cache:false});out=(res&&res.text)||''}catch(e){return}
 const say=visTxt(out);if(!say)return;s.chats=s.chats||{};(s.chats[x.ref]=s.chats[x.ref]||[]).push({r:'n',t:say,m:s.month});s.unread=s.unread||{};s.unread[x.ref]=1;save();toast(`📱 ${sN(T.p.n)}: ${say.slice(0,40)}${say.length>40?'…':''}`);if(typeof render==='function')render()}
const _mo17b=monthly;monthly=function(){const r=_mo17b.apply(this,arguments);if(typeof window!=='undefined')setTimeout(()=>{try{npcPing()}catch(e){}},600);return r};

// fnpc que virou namoro/caso some do organograma (era a mesma pessoa duplicada)
const _fi17=fnInit;fnInit=function(){const r=_fi17.apply(this,arguments);if(s.fnpc){const ids=[s.partner&&s.partner.id,s.amante&&s.amante.id].filter(Boolean);s.fnpc=s.fnpc.filter(n=>!ids.includes(n.id))}return r};
const _mig17b=migrate;migrate=function(){_mig17b.apply(this,arguments);if(!s)return;
 if(s.job&&s.job.mates)s.job.mates.forEach(m=>{if(m.g&&m.face&&m.face.g!==m.g)m.face=mkFace('mt'+m.n+m.id,{g:m.g})});
 if(s.fnpc){const ids=[s.partner&&s.partner.id,s.amante&&s.amante.id].filter(Boolean);s.fnpc=s.fnpc.filter(n=>!ids.includes(n.id))}};

// ===== v18: mente dos NPCs — personalidade completa, memória sobre ti, reação aos teus atos =====
const B5=dados_mente_e_fala.B5;
const APEGO=dados_mente_e_fala.APEGO;
const CONFL=dados_mente_e_fala.CONFL;
const VICIO=dados_mente_e_fala.VICIO;
const AMOR=dados_mente_e_fala.AMOR;
const HUMOR=dados_mente_e_fala.HUMOR;
const ESCR=dados_mente_e_fala.ESCR;
const VALOR=dados_mente_e_fala.VALOR;
const MEDOS=dados_mente_e_fala.MEDOS;
const GATILHOS=dados_mente_e_fala.GATILHOS;
const ARQ=dados_mente_e_fala.ARQ;
function rngOf(seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return((h^=h>>>16)>>>0)/4294967296}}
const gnd=(t,p)=>String(t).replace(/\[o\]/g,p&&p.g==='f'?'a':'o').replace(/del\[e\]/g,p&&p.g==='f'?'dela':'dele');
function psyOf(p,kind){if(!p)return null;if(p.psy)return p.psy;const r=rngOf((p.id||'')+p.n),pk=a=>a[Math.floor(r()*a.length)],sc=()=>Math.round(10+r()*80);
 const b={O:sc(),C:sc(),E:sc(),A:sc(),N:sc()};const P0=PPERS[p.pers];if(P0){if(/Ciumenta/.test(P0.n))b.N=Math.max(b.N,70);if(/Carinhosa/.test(P0.n))b.A=Math.max(b.A,65)}if(p.trait==='braba')b.A=Math.min(b.A,30);if(p.trait==='religiosa')b.C=Math.max(b.C,60);
 const att=b.N>65?(r()<.6?'ansioso':'desorganizado'):b.E<35&&b.A<45?'evitativo':r()<.55?'seguro':pk(['ansioso','evitativo']);
 const vals=[pk(Object.keys(VALOR)),pk(Object.keys(VALOR))].filter((v,i,a)=>a.indexOf(v)===i);if(p.trait==='religiosa'||p.church||(p.life&&p.life.church))vals.unshift('fe');
 const moral=Math.round(vals.reduce((a,v)=>a+VALOR[v][1],0)/vals.length);
 p.psy={b,att,cf:b.A>65?pk(['colabora','cede','negocia']):b.A<35?pk(['compete','evita']):pk(Object.keys(CONFL)),vc:b.A<40||b.N>70?pk(['critica','desprezo','defensiva','muro']):r()<.5?'nenhum':pk(Object.keys(VICIO)),am:pk(Object.keys(AMOR)),hu:pk(Object.keys(HUMOR)),es:[pk(ESCR),pk(ESCR)].filter((v,i,a)=>a.indexOf(v)===i),vals:[...new Set(vals)].slice(0,2),moral,medo:pk(MEDOS),gat:[pk(GATILHOS),pk(GATILHOS)].filter((v,i,a)=>a.indexOf(v)===i),arq:pk(ARQ[kind]||ARQ.fr),gir:(p.age||30)>=50?'fala como gente mais velha de Recife: "meu filho", "visse?", "oxente", "valha-me Deus"':(p.age||30)<=25?'gíria jovem de Recife: "mermão", "tá ligado", "slk", "boy", "oxe", "massa", "arretado"':'gíria de Recife na medida: "oxe", "visse", "massa", "arretado", "bicho", "mainha"'};
 return p.psy}
function psyText(p,kind){const q=psyOf(p,kind),b=q.b,t=k=>gnd(B5[k][b[k]>=50?1:0],p);
 return[`Arquétipo: ${gnd(q.arq,p)}.`,`Jeito: ${t('E')}; ${t('A')}; ${t('N')}; ${t('C')}; ${t('O')}.`,`Apego: ${q.att} (${gnd(APEGO[q.att],p)}). Na briga: ${CONFL[q.cf]}${q.vc!=='nenhum'?' e '+VICIO[q.vc]:''}. Linguagem do amor: ${gnd(AMOR[q.am],p)}. Humor: ${gnd(HUMOR[q.hu],p)}.`,`Valores: ${q.vals.map(v=>VALOR[v][0]).join(' e ')} (aversão ao crime: ${q.moral}/100). Maior medo: ${gnd(q.medo,p)}. Odeia: ${q.gat.map(x=>gnd(x,p)).join(', ')}.`,`Como escreve: ${q.es.map(x=>gnd(x,p)).join('; ')}. ${q.gir}.`].join('\n')}
// ---------- conhecimento: o que cada um sabe de ti e como reage ----------
function mind(p){p.mind=p.mind||{know:[],op:''};return p.mind}
function know(p,t,imp){const M=mind(p);if(M.know.some(k=>k.t===t&&s.month-k.m<3))return;M.know.unshift({m:s.month,t,imp:imp||1});if(M.know.length>14)M.know.length=14;M.fresh={m:s.month,t}}
// tipo: crime | bom | ruim | preocupa ; quem: proximos | todos | familia | faccao | trampo
function spread(t,tipo,quem,imp){imp=imp||2;const D=pplDir();D.forEach(x=>{const k=x.ref.split(':')[0],p=x.p;if(p.dead)return;
  const close=['par','am','f','k','fr'].includes(k),ok=quem==='todos'||(quem==='proximos'&&close)||(quem==='familia'&&['par','f','k'].includes(k))||(quem==='faccao'&&k==='fn')||(quem==='trampo'&&k==='mt');if(!ok)return;
  if(quem==='todos'&&!close&&Math.random()<.4)return;know(p,t,imp);const kind=k==='f'?'fam':k==='fr'?'fr':k==='k'?'kid':k==='n'?'npc':k;const q=psyOf(p,kind);let d=0;
  if(tipo==='crime')d=-(q.moral-35)/25*imp+(k==='fn'?imp:0);else if(tipo==='bom')d=imp*1.5;else if(tipo==='ruim')d=-imp*(q.b.A<40?1.5:.8);else if(tipo==='preocupa'){d=close?imp*.5:0;if(p.mood!=null)p.mood=clamp(p.mood-imp*4)}
  d=Math.round(d);if(d){p.rel=k==='n'?Math.max(-100,Math.min(100,(p.rel||0)+d)):clamp((p.rel||0)+d)}if(tipo==='crime'&&p.trust!=null)p.trust=clamp(p.trust-imp*(q.moral/40));if(tipo==='crime'&&q.moral>=70&&close)p.fear=clamp((p.fear||0)+imp*3)})}
// ganchos de eventos da tua vida
const _arr18=arrest;arrest=function(mult,why){const was=!!s.prison;const r=_arr18.apply(this,arguments);if(!was&&s.prison){spread(`foi preso (${why||'flagrante'}), pena de ${s.prison.left} meses`,'crime','proximos',3);s._wasPr=1}return r};
const _mt18=monthTick;monthTick=function(prison){const r=_mt18.apply(this,arguments);if(s._wasPr&&!s.prison){s._wasPr=0;spread('saiu da cadeia','bom','proximos',2)}if(s.prison)s._wasPr=1;return r};
const _nb18=newBaby;newBaby=function(m){const k=_nb18.apply(this,arguments);try{spread(`teve um filho: ${k.n}`,'bom','proximos',3)}catch(e){}return k};
const _pa18=promoAnim;promoAnim=function(R){try{if(s&&R&&R.n)spread(`subiu pra ${R.n}`,/Patrão|PATRÃO|Braço|Frente|Gerente|Chefe da conten/.test(R.n)&&s.member?'crime':'bom',/Patrão|PATRÃO|Braço|Frente|Chefe da conten/.test(R.n)&&s.member?'faccao':'proximos',2)}catch(e){}return _pa18.apply(this,arguments)};
const _bu18=breakUp;breakUp=function(why){const p=s.partner;const r=_bu18.apply(this,arguments);if(p&&!s.partner)spread(`terminou com ${p.n}${why?' ('+why+')':''}`,'ruim','familia',1);return r};
const _ho18=hospital;hospital=function(){const r=_ho18.apply(this,arguments);try{spread('foi parar no hospital','preocupa','proximos',2)}catch(e){}return r};
// ---------- contexto do chat com a mente completa ----------
const _cc17=chatCtx;chatCtx=function(ref,T){const p=T.p,k=T.kind,M=mind(p),base=_cc17.apply(this,arguments);
 const extra=[`\n=== TUA MENTE ===`,psyText(p,k==='fam'?'fam':k),M.op?`O que tu pensa dele hoje: ${M.op}`:'Tu ainda tá formando opinião sobre ele.',
  M.know.length?`O que tu sabe da vida dele (mais recente primeiro): ${M.know.slice(0,8).map(x=>`${MESES[x.m%12]}: ${x.t}`).join('; ')}.`:'',
  M.fresh&&s.month-M.fresh.m<=1?`NOVIDADE que tu soube agora e ainda tá digerindo: ${M.fresh.t}. Se fizer sentido, reage a isso.`:'',
  `Confiança nele ${Math.round(p.trust??50)}/100, medo dele ${Math.round(p.fear||0)}/100, respeito ${Math.round(p.resp2??50)}/100.`,
  `SEJA ESPONTÂNE${p.g==='f'?'A':'O'}: varia o tamanho (às vezes uma palavra, às vezes 3 mensagens seguidas separadas por ||), muda de assunto, lembra de coisa antiga, pergunta da vida dele, conta coisa tua, manda indireta. Não repete frase pronta. Não seja educad${p.g==='f'?'a':'o'} demais nem perfeitinh${p.g==='f'?'a':'o'}: gente real é contraditória. Se o teu jeito for de dar gelo e ele te irritar, pode responder só [VISTO] (visualizou e não respondeu). Segue teu jeito de escrever.`,
  `No JSON depois do ###, além de rel/humor/mem/acao, inclua: "confianca":-10..10,"medo":-10..10,"respeito":-10..10,"opiniao":"o que tu pensa dele AGORA em 1 frase (atualiza a anterior)","sabe":"fato novo que ele te contou, ou vazio"`].filter(Boolean).join('\n');
 return base+extra};
const _ca17=chatApply;chatApply=function(ref,T,J){_ca17.apply(this,arguments);const p=T.p,M=mind(p),c=v=>Math.max(-10,Math.min(10,Math.round(+v||0)));
 if(J.confianca)p.trust=clamp((p.trust??50)+c(J.confianca));if(J.medo)p.fear=clamp((p.fear||0)+c(J.medo));if(J.respeito)p.resp2=clamp((p.resp2??50)+c(J.respeito));
 if(J.opiniao&&typeof J.opiniao==='string')M.op=J.opiniao.slice(0,180);if(J.sabe&&typeof J.sabe==='string'&&J.sabe.length>3)know(p,J.sabe.slice(0,100),1);
 const d=Math.round(+J.rel||0);if(d)s.happy=clamp(s.happy+Math.sign(d)*Math.min(3,Math.abs(d)));
 if(T.kind==='fn'&&(p.resp2||0)>=75)p.rel=Math.max(p.rel,60)};
// mensagens divididas e "visualizou"
const _cs17=chatSend;chatSend=async function(ref,txt){await _cs17.apply(this,arguments);const H=(s.chats||{})[ref];if(!H||!H.length)return;const L=H[H.length-1];if(L.r!=='n')return;
 if(/^\[?VISTO\]?$/i.test(L.t.trim())){L.r='x';L.t=`👀 ${sN(chatTarget(ref).p.n)} visualizou e não respondeu.`}
 else if(L.t.includes('||')){H.pop();L.t.split('||').map(x=>x.trim()).filter(Boolean).forEach(t=>H.push({r:'n',t,m:L.m}))}
 save();if(sheetFn)openSheet(()=>chatSheet(ref))};
// mensagens espontâneas priorizam quem acabou de saber de algo
const _np17=npcPing;npcPing=async function(){if(s._autoOn||s._py||!chatOn())return;const D=pplDir().filter(x=>{const M=x.p.mind;return M&&M.fresh&&s.month-M.fresh.m<=1&&!x.p.dead&&!((s.chatPing||{})[x.ref]===s.month)});
 if(D.length&&Math.random()<.75){const x=D.sort((a,b)=>(b.p.mind.fresh.m-a.p.mind.fresh.m)||((b.p.mind.know[0]||{}).imp||0)-((a.p.mind.know[0]||{}).imp||0))[0],T=chatTarget(x.ref),sm=await getSample();if(!T||!sm)return;s.chatPing=s.chatPing||{};s.chatPing[x.ref]=s.month;
  let out='';try{const r=await sm([{role:'user',content:chatCtx(x.ref,T)+`\n\n--- agora ---\nTu acabou de saber que ele ${x.p.mind.fresh.t}. Tu decidiu mandar mensagem por conta própria reagindo a isso, do teu jeito.`}],{modelTier:'quick',cache:false});out=(r&&r.text)||''}catch(e){return}
  const say=visTxt(out);if(!say||/^\[?VISTO/i.test(say))return;s.chats=s.chats||{};const H=(s.chats[x.ref]=s.chats[x.ref]||[]);say.split('||').map(t=>t.trim()).filter(Boolean).forEach(t=>H.push({r:'n',t,m:s.month}));s.unread=s.unread||{};s.unread[x.ref]=1;try{chatApply(x.ref,T,parseTail(out))}catch(e){}save();toast(`📱 ${sN(T.p.n)}: ${say.split('||')[0].slice(0,40)}…`);if(typeof render==='function')render();return}
 return _np17.apply(this,arguments)};
// ---------- painel "mente" no perfil ----------
const _ps18=personSheet;personSheet=function(ref){return injMind(_ps18.apply(this,arguments),ref)};
const _ms18=mateSheet;mateSheet=function(id){return injMind(_ms18.apply(this,arguments),'mt:'+id)};
const _fs18=fnSheet;fnSheet=function(id){return injMind(_fs18.apply(this,arguments),'fn:'+id)};

// ===== v18: ficha criminal investigada pela polícia + brigar / finalizar nos relacionamentos =====
const CRT=dados_policia_cadeia.CRT;
const crimes=()=>(s.crimes=s.crimes||[]);
function addCrime(tp,o){o=o||{};const c={id:'cr'+s.uid++,tp,m:s.month,loc:o.loc??s.place,vit:o.vit||[],k:o.k||1,ev:o.ev||5,tw:o.tw??ri(0,2),st:'oculto',nota:o.nota||''};crimes().unshift(c);if(crimes().length>80)s.crimes=crimes().filter((x,i)=>i<80||x.st==='indiciado');SC('crimes_'+tp);return c}
function contCrime(tp,inc){let c=crimes().find(x=>x.tp===tp&&['oculto','investigado'].includes(x.st));if(!c)c=addCrime(tp,{ev:2,tw:0});c.k=(c.k||0)+1;c.ev=Math.min(99,c.ev+inc);c.last=s.month;return c}
const crName=c=>`${CRT[c.tp].e} ${CRT[c.tp].n}${c.k>1&&['hom','pol','lesao'].includes(c.tp)?` (${c.k} vítimas)`:''}`;
const crPena=c=>Math.round(CRT[c.tp].pena*(['hom','pol','lesao'].includes(c.tp)?Math.max(1,c.k):1));
// ---------- crimes saindo das tretas ----------
const _ec18=endCombat;endCombat=function(r){const c=combat;const res=_ec18.apply(this,arguments);try{if(!c)return res;
 const dead=c.en.filter(e=>e.hp<=0&&!e.rend&&!e.fled);if(!dead.length)return res;
 if(typeof isCop==='function'&&isCop()&&/^🚔/.test(c.title))return res;if(/Acerto com|Briga com/.test(c.title))return res;
 const cops=dead.filter(e=>/^PM$|Polícia|ROTAM|BOPE|Civil/i.test(e.n)),civ=dead.filter(e=>!cops.includes(e)),pub=(typeof effPol==='function'?effPol(s.place):1);
 if(!c.lethal){if(/X1|pátio/.test(c.title))return res;addCrime('lesao',{vit:civ.map(e=>e.n),k:civ.length,ev:8,tw:ri(1,4)});return res}
 if(civ.length)addCrime('hom',{vit:civ.map(e=>e.n),k:civ.length,ev:6+pub*3+(c.allies||[]).length*2,tw:ri(0,3),nota:c.title});
 if(cops.length){addCrime('pol',{vit:cops.map(e=>e.n),k:cops.length,ev:25,tw:ri(1,4),nota:c.title});s.pol.inv=clamp(s.pol.inv+12)}
 if(r==='win'&&/Tomar|carga|Corre com/i.test(c.title))addCrime('roubo',{ev:5,tw:ri(0,2),nota:c.title})}catch(e){console.error(e)}return res};
// ---------- investigação mensal ----------
function monthlyFicha(prison){const C=crimes();if(!C.length&&!s.bocas.length&&!s.member)return;
 const v=stv('vend')+stv('bocaVend');if(s._v0==null)s._v0=v;const dv=v-s._v0;s._v0=v;
 if(dv>0)contCrime('trafico',Math.min(6,1+dv/800));if(s.bocas.length)contCrime('assoc',1+s.bocas.length*.6);if(s.member||s.bonde)contCrime('orcrim',s.member?.6+(s.rank||0)*.25:1.2);
 const lv=stv('lav');if(s._l0==null)s._l0=lv;if(lv-s._l0>0)contCrime('lav',Math.min(6,1+(lv-s._l0)/P(2e5)));s._l0=lv;if(s.fab&&Object.keys(s.fab.labs||{}).length)contCrime('fab',1.2);
 const bl=typeof blindPct==='function'?blindPct():0,pres=s.heat/25+s.pol.inv/30+(s.wanted>s.month?3:0)-bl/15-(s.radinho?1:0)-(s.arrego?1:0);
 C.forEach(c=>{if(!['oculto','investigado'].includes(c.st))return;const T=CRT[c.tp];let inc=T.base+(c.tw||0)*.8+pres+rnd(-1,1.5);if(!T.base)inc=Math.max(0,pres*.3);
  if(Math.random()<.025){inc+=18;c.nota2='denúncia anônima'}c.ev=Math.max(0,Math.min(100,c.ev+inc*(prison?.6:1)));if(s.heat<8&&!T.base)c.ev=Math.max(0,c.ev-.8);
  if(c.ev>=30&&c.st==='oculto'){c.st='investigado';if(['hom','pol','vdom'].includes(c.tp))log(`🔎 A polícia abriu inquérito pelo ${CRT[c.tp].n.toLowerCase()} de ${c.vit[0]||'alguém'} em ${PLACES[c.loc]?PLACES[c.loc].n:'?'}.`)}
  if(c.ev>=100)linkCrime(c);else if(c.tp!=='trafico'&&T.base&&s.month-c.m>120){c.st='arquivado';log(`🗂️ Arquivaram por falta de provas: ${crName(c)}.`)}})}
function linkCrime(c){c.st='indiciado';c.lk=s.month;const T=CRT[c.tp],grave=['hom','pol','mand','vdom'].includes(c.tp);s.pol.inv=clamp(s.pol.inv+(grave?18:8));if(grave)s.wanted=Math.max(s.wanted||0,s.month+6);SC('indiciado');
 log(`🗂️ INDICIADO: a polícia ligou ${crName(c)} a ti. Pena possível: +${crPena(c)} meses.`);feed(`🎙️ Polícia aponta ${s.name} como autor de ${T.n.toLowerCase()}.`);
 spread(`foi indiciado por ${T.n.toLowerCase()}${c.vit[0]?' ('+c.vit.join(', ')+')':''}`,'crime',grave?'todos':'proximos',grave?4:2);
 if(s.prison){s.prison.left=Math.min(360,s.prison.left+crPena(c));s.prison.total=(s.prison.total||0)+crPena(c);(s.prison.ficha=s.prison.ficha||[]).push([`⚖️ ${crName(c)}`,crPena(c)]);c.st='julgado';showEvent({title:'⚖️ Novo processo na cadeia',text:`A polícia ligou <b>${crName(c)}</b> a ti. O juiz somou <b>+${crPena(c)} meses</b> na tua pena.`,choices:[{t:'😔 Encarar'}]})}
 else showEvent({title:`🚨 ${grave?'Mandado de prisão':'Inquérito'}: ${T.n}`,text:`A investigação juntou provas suficientes${c.tw?` e ${c.tw} testemunha(s)`:''}. Agora isso tá na tua ficha. Se tu rodar, soma <b>+${crPena(c)} meses</b> na pena.${grave?' A polícia tá atrás de ti.':''}`,choices:[{t:'😬 Entendi'},{t:'📊 Ver ficha',fn:()=>{rsub='ficha';go('rua')}}]})}
const _arr18b=arrest;arrest=function(){const was=!!s.prison;s.fAtRel=s.fightsT||0;s.kAtRel=s.kills||0;const r=_arr18b.apply(this,arguments);
 if(!was&&s.prison){let add=0;crimes().filter(c=>c.st==='indiciado').forEach(c=>{const p=crPena(c);add+=p;(s.prison.ficha=s.prison.ficha||[]).push([`⚖️ ${crName(c)}`,p]);c.st='julgado'});if(add){s.prison.left=Math.min(360,s.prison.left+add);s.prison.total=Math.min(360,(s.prison.total||0)+add);0}}return r};
const _mo18=monthly;monthly=function(){const r=_mo18.apply(this,arguments);try{monthlyFicha(false)}catch(e){console.error(e)}return r};
const _pm18=prisonMonth;prisonMonth=function(){const r=_pm18.apply(this,arguments);try{if(s.prison)monthlyFicha(true)}catch(e){console.error(e)}return r};
// ---------- ações sobre a ficha ----------
function crAct(id,a){const c=crimes().find(x=>x.id===id);if(!c)return;const k='cra_'+id+a;if(once(k))return toast('Já tentou isso esse mês');
 if(a==='provas'){const v=P(6000+c.ev*150);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);mark(k);payAny(v);if(Math.random()<.18){c.ev=Math.min(99,c.ev+12);log('😬 Pegaram o pessoal sumindo com as provas. Piorou.')}else{c.ev=Math.max(0,c.ev-ri(20,32));log(`🧹 Sumiram com provas de ${crName(c)}.`)}}
 if(a==='testemunha'){if(!c.tw)return;const v=P(9000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);mark(k);payAny(v);if(Math.random()<.75){c.tw--;c.ev=Math.max(0,c.ev-10);log('💸 Uma testemunha mudou o depoimento.')}else{c.ev=Math.min(99,c.ev+12);log('🚨 A testemunha contou pra polícia que tu tentou comprar ela.')}}
 if(a==='advogado'){const v=P(25000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);mark(k);payAny(v);if(Math.random()<.4){c.st='investigado';c.ev=70;log(`⚖️ O advogado derrubou provas de ${crName(c)}. Voltou pra investigação.`)}else log('⚖️ O advogado não conseguiu nada dessa vez.')}
 if(a==='arquivar'){const D=s.npcs.delegado,cop=s.job&&s.job.k==='delegado';if(!cop&&(!D||!D.known||D.rel<40))return toast('Precisa do delegado do teu lado (relação 40+)');const v=cop?0:P(40000+crPena(c)*800);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);mark(k);payAny(v);if(Math.random()<(cop?.7:.6)){c.st='arquivado';log(`🗂️ O inquérito de ${crName(c)} foi arquivado.`)}else{s.pol.inv=clamp(s.pol.inv+10);log('🗂️ O MP desconfiou e o arquivamento não colou.')}}
 if(a==='auto'){if(!isCop())return;mark(k);if(Math.random()<.7){c.st='arquivado';log('📝 Registrou como auto de resistência. Caso encerrado.')}else{c.ev=Math.min(99,c.ev+25);if(s.job)s.job.perf=clamp(s.job.perf-25);log('🕵️ A Corregedoria tá olhando teu auto de resistência.')}}
 save();render()}
function fichaCrimCard(){const C=crimes(),L=C.filter(c=>c.st==='indiciado'),I=C.filter(c=>c.st==='investigado'),O=C.filter(c=>c.st==='oculto'),J=C.filter(c=>c.st==='julgado'),pen=L.reduce((a,c)=>a+crPena(c),0);
 const row=c=>{const T=CRT[c.tp],col=c.st==='indiciado'?'#ff4d5e':c.st==='investigado'?'#ff9f2e':c.st==='julgado'?'#888':'#3ddc84';const act=['oculto','investigado'].includes(c.st);
  return`<div class="crow" style="--c:${col}"><div class="hd"><b>${crName(c)}</b><small>${c.st==='oculto'?'🤫 ninguém ligou a ti':c.st==='investigado'?'🔎 sob investigação':c.st==='indiciado'?'🚨 indiciado':c.st==='julgado'?'⚖️ já julgado':'🗂️ arquivado'}</small></div>
  <small>${MESES[c.m%12]}/${2026+Math.floor(c.m/12)} · ${PLACES[c.loc]?PLACES[c.loc].n:''}${c.vit.length?` · vítima(s): ${c.vit.slice(0,3).map(esc).join(', ')}${c.vit.length>3?'…':''}`:''}${c.tw?` · 👁️ ${c.tw} testemunha(s)`:''}${c.nota2?' · 📞 '+c.nota2:''} · pena ~${crPena(c)} meses</small>
  ${['oculto','investigado'].includes(c.st)?`<div class="evb"><i style="width:${c.ev}%"></i><span>🔎 provas da polícia: ${Math.round(c.ev)}%</span></div>`:''}
  ${crimeDet(c).replace(/<summary>[^]*?<\/summary>/,'<summary>🔍 Detalhes do caso</summary>')}${act||c.st==='indiciado'?`<div class="btns">${act?B(`🧹 Sumir com provas ${fmt(P(6000+c.ev*150))}`,`crAct('${c.id}','provas')`,once('cra_'+c.id+'provas'),'alt'):''}${act&&c.tw?B(`💸 Comprar testemunha ${fmt(P(9000))}`,`crAct('${c.id}','testemunha')`,once('cra_'+c.id+'testemunha'),'alt'):''}${c.st==='indiciado'?B(`⚖️ Advogado ${fmt(P(25000))}`,`crAct('${c.id}','advogado')`,once('cra_'+c.id+'advogado'),'alt'):''}${(c.st!=='oculto')&&(s.npcs.delegado&&s.npcs.delegado.known||s.job&&s.job.k==='delegado')?B('🗂️ Delegado arquivar',`crAct('${c.id}','arquivar')`,once('cra_'+c.id+'arquivar'),'alt'):''}${isCop()&&['hom','pol'].includes(c.tp)?B('📝 Auto de resistência',`crAct('${c.id}','auto')`,once('cra_'+c.id+'auto'),'alt'):''}</div>`:''}</div>`};
 return`<div class="card fcrim"><h3>🗂️ FICHA CRIMINAL</h3><div class="rh-kpi" style="grid-template-columns:repeat(4,1fr)"><div><b>${L.length}</b><small>🚨 indiciado</small></div><div><b>${I.length}</b><small>🔎 investigação</small></div><div><b>${O.length}</b><small>🤫 ninguém sabe</small></div><div><b>${s.arrests}</b><small>⛓️ prisões</small></div></div>
 <small>Se tu rodar hoje, a ficha soma <b style="color:${pen?'#ff4d5e':'inherit'}">+${pen} meses</b> na pena. A polícia investiga todo mês: óleo, investigação, testemunhas e denúncia aumentam as provas; blindagem, radinho e arrego atrapalham. Chegou em 100%, vai pra tua ficha.${s.wanted>s.month?' <b style="color:#ff4d5e">🚨 Tem mandado contra ti.</b>':''}</small>
 ${[...L,...I,...O].slice(0,14).map(row).join('')||'<small style="display:block;margin-top:6px">Ficha limpa por enquanto.</small>'}${J.length?`<h3 class="sh3">⚖️ JÁ JULGADOS · ${J.length}</h3>${J.slice(0,5).map(row).join('')}`:''}</div>`}
const _ft18=fichaTab;fichaTab=function(){return fichaCrimCard()+_ft18.apply(this,arguments)};
// ---------- brigar / finalizar ----------
const bandido=()=>!!(s.member||s.bonde||s.crew.length||(s.kills||0)>0||s.bocas.length);
function canHurt(ref){const T=chatTarget(ref);if(!T||T.p.dead)return 0;if(T.kind==='kid')return 0;if(T.kind==='fam')return 1;return 2}
function rbtns(ref){const lv=canHurt(ref);if(!lv)return'';const cop=typeof isCop==='function'&&isCop(),T=chatTarget(ref);if(T.kind==='npc'&&['delegado','sgt'].includes(T.id)&&!bandido())return'';
 return`<h3 class="sh3">⚠️ PARTIR PRA IGNORÂNCIA</h3><div class="btns">${B('🥊 Sair na mão',`hurtAct('${ref}','briga')`,once('hurt_'+ref),'alt')}${lv>1&&(bandido()||cop)?B('☠️ Finalizar',`hurtAct('${ref}','fim')`,0,'red'):''}</div>${lv>1&&!(bandido()||cop)?'<small>Finalizar só aparece se tu for do crime ou da polícia.</small>':''}`}
function npcFoe(p){const m=p.g!=='f';return{f:p.face,n:p.n,hp:(m?34:24)+Math.round(((p.age||30)<45?6:0)),atk:m?[4,10]:[2,7],acc:.5}}
function hurtAct(ref,a){const T=chatTarget(ref);if(!T||T.p.dead)return;const p=T.p,k=T.kind,nm=sN(p.n);sheetFn=null;
 if(a==='briga'){if(once('hurt_'+ref))return;mark('hurt_'+ref);startCombat({title:`🥊 Briga com ${nm}`,allies:false,canFlee:true,enemies:[npcFoe(p)],intro:'Ninguém sacou arma. Foi no braço.',
  onWin:()=>afterHurt(T,ref,'win'),onLose:()=>afterHurt(T,ref,'lose'),onFlee:()=>afterHurt(T,ref,'flee')});drawEvent();return}
 if(a==='fim'){const sol=s.crew.filter(c=>c.role==='soldado'),cop=isCop(),ch=[{t:'🔫 Fazer eu mesmo',lethal:1,fn:()=>startCombat({title:`☠️ Acerto com ${nm}`,lethal:1,allies:false,enemies:[{...npcFoe(p),hp:npcFoe(p).hp-6}],intro:`${nm} percebeu tarde demais.`,onWin:()=>killNpc(T,ref,'eu'),onLose:()=>{p.rel=0;p.fear=100;mind(p).op='tentou me matar';know(p,'tentou me matar',5);addCrime('hom',{vit:[p.n+' (tentativa)'],ev:45,tw:1});log(`😱 ${p.n} escapou e sabe que foi tu.`)}})}];
  if(sol.length)ch.push({t:`🎯 Mandar ${sN(sol[0].n)} fazer`,fn:()=>killNpc(T,ref,'tropa',sol[0])});if(cop)ch.push({t:'🚔 Forjar auto de resistência',fn:()=>killNpc(T,ref,'cop')});ch.push({t:'🙅 Melhor não'});
  showEvent({title:`☠️ Finalizar ${nm}?`,face:p.face,text:`Não tem volta. Quem é mais próximo de ti é o primeiro suspeito, e cada pista vai pra tua ficha criminal. ${k==='par'?'Tua família e teus filhos vão sofrer com isso.':''}`,choices:ch})}}
function afterHurt(T,ref,res){const p=T.p,k=T.kind,nm=sN(p.n),M=mind(p);p.rel=clamp((p.rel||0)-(res==='win'?35:25));p.fear=clamp((p.fear||0)+(res==='win'?35:10));p.trust=clamp((p.trust??50)-30);M.op=res==='win'?'me agrediu, não confio mais nele':'partiu pra cima de mim, tá descontrolado';remember(p,res==='win'?'tu bateu nel'+(p.g==='f'?'a':'e'):'tu partiu pra cima del'+(p.g==='f'?'a':'e'));
 const q=psyOf(p,k==='fam'?'fam':k),dom=['par','am','fam'].includes(k);
 if(res!=='flee'){const rep=dom?(q.moral>=50||p.fear>=60?.65:.35):(q.moral>=60?.4:.15);const c=addCrime(dom?'vdom':'lesao',{vit:[p.n],ev:dom?35:15,tw:ri(0,2)});if(Math.random()<rep){c.ev=Math.min(100,c.ev+55);c.nota2=`${nm} foi na delegacia`;log(`🚨 ${p.n} foi na delegacia e registrou ocorrência contra ti.`);if(c.ev>=100)linkCrime(c)}}
 spread(`partiu pra briga com ${p.n}`,'ruim',dom?'familia':'proximos',2);
 if(k==='par'&&s.partner&&(p.rel<40||Math.random()<.5)){breakUp(`${p.g==='f'?'ela':'ele'} terminou depois que tu ${res==='win'?'bateu':'brigou'}`);s.kids.filter(x=>x.mae===p.n).forEach(x=>{x.rel=clamp((x.rel||50)-25);x.cam=clamp((x.cam||60)-10)})}
 if(k==='mt'&&s.job){s.job.warn=(s.job.warn||0)+1;s.job.boss=clamp(s.job.boss-20);log(`📢 A briga com ${nm} foi parar no RH. Advertência (${s.job.warn}/3).`)}
 if(k==='fn'&&s.member){s.gangRel[s.member]=clamp(s.gangRel[s.member]-8,-100);p.enemy=1}
 save();render()}
function killNpc(T,ref,how,sol){const p=T.p,k=T.kind,nm=p.n,loc=s.place;
 const base={par:60,am:45,cr:38,fr:40,mt:36,fn:24,npc:30}[k]||35;let ev=base,tp='hom';
 if(how==='tropa'){ev=base-22;tp='mand';if(sol){sol.loy=clamp(sol.loy-5);if(Math.random()<.25){ev+=40;log(`⛓️ ${sol.n} rodou depois e abriu que foi a mando teu.`)}}}
 if(how==='cop'){ev=15;if(Math.random()<.25){ev+=50;if(s.job)s.job.perf=clamp(s.job.perf-40);log('🕵️ A Corregedoria abriu investigação sobre o "auto de resistência".')}}
 const c=addCrime(tp,{vit:[nm],ev,tw:how==='eu'?ri(0,2):ri(0,1),loc,nota:'relação pessoal'});SC('finalizados');
 p.dead=true;log(`🕊️ ${nm} foi encontrad${p.g==='f'?'a':'o'} sem vida em ${PLACES[loc].n}.`);feed(`🕊️ ${nm} foi encontrad${p.g==='f'?'a':'o'} sem vida em ${PLACES[loc].n}.`);
 if(k==='par'){s.partner=null;s.kids.filter(x=>x.mae===nm).forEach(x=>{x.rel=clamp((x.rel||50)-15);x.feliz=clamp((x.feliz||60)-40);x.cam=clamp((x.cam||60)-15);x.orfao=1})}
 if(k==='am')s.amante=null;if(k==='cr')s.crushes=s.crushes.filter(x=>x!==p);if(k==='fr')s.friends=(s.friends||[]).filter(x=>x!==p);
 if(k==='mt'&&s.job){s.job.mates=s.job.mates.filter(x=>x!==p);s.job.mates.forEach(m=>{m.fear=clamp((m.fear||0)+10)})}
 if(k==='fn'){s.fnpc=(s.fnpc||[]).filter(x=>x!==p);if(s.member&&Math.random()<.5){s.gangRel[s.member]=clamp(s.gangRel[s.member]-25,-100);log(`😠 A ${GANGS[s.member].s} desconfia que foi tu que apagou ${nm}.`)}}
 if(k==='npc'){p.known=false;if(T.id==='delegado'||T.id==='sgt'){s.pol.inv=clamp(s.pol.inv+30);s.heat=clamp(s.heat+25);c.tp='pol'}}
 if(s.chats)delete s.chats[ref];
 spread(`${nm} foi encontrad${p.g==='f'?'a':'o'} morto e tem gente desconfiando dele`,'crime',k==='par'?'todos':'proximos',k==='par'?4:2);
 s.happy=clamp(s.happy-(k==='par'?25:8));s.heat=clamp(s.heat+(how==='cop'?5:12));
 showEvent({title:`🕊️ ${nm}`,face:p.face,text:`Já era. ${k==='par'?'A família del'+(p.g==='f'?'a':'e')+' tá desesperada e a polícia sempre olha primeiro pra quem tava mais perto. ':''}O caso entrou na tua ficha como <b>${CRT[c.tp].n.toLowerCase()}</b> (provas iniciais: ${Math.round(c.ev)}%).`,choices:[{t:'😶 Seguir'},{t:'📊 Ver ficha',fn:()=>{rsub='ficha';go('rua')}}]});save();render()}
// botões no perfil
const _ps18b=personSheet;personSheet=function(ref){const h=_ps18b.apply(this,arguments);return h?h+rbtns(ref):h};
const _ms18b=mateSheet;mateSheet=function(id){return _ms18b.apply(this,arguments)+rbtns('mt:'+id)};
const _fs18b=fnSheet;fnSheet=function(id){return _fs18b.apply(this,arguments)+rbtns('fn:'+id)};
// pessoas mortas somem das listas
const _pd18=pplDir;pplDir=function(){return _pd18.apply(this,arguments).filter(x=>!x.p.dead)};
// denúncia feita no chat vira prova de verdade
const _ca18=chatApply;chatApply=function(ref,T,J){if(J&&J.acao&&J.acao.tipo==='denunciar'){const c=crimes().find(x=>['oculto','investigado'].includes(x.st)&&['hom','pol','vdom','lesao','mand'].includes(x.tp))||crimes().find(x=>['oculto','investigado'].includes(x.st));if(c){c.ev=Math.min(100,c.ev+22);c.nota2=`${sN(T.p.n)} denunciou`;if(c.ev>=100)setTimeout(()=>linkCrime(c),0)}}return _ca18.apply(this,arguments)};

// ===== v18.1: menos spam, mais personalidades e profissões, filhos com vida própria, aba Zap =====
// ---------- anti-spam ----------
let _lastPing=0;
const _np18=npcPing;npcPing=function(){if(!s||s._py||s._autoOn)return;const now=Date.now();if(now<(s._quietT||0)||now-_lastPing<90000||Math.random()<.45)return;_lastPing=now;return _np18.apply(this,arguments)};
const _py18=passYear;passYear=function(){const r=_py18.apply(this,arguments);if(s){s._quietT=Date.now()+4000;if(typeof window!=='undefined')setTimeout(()=>{_lastPing=0;s._quietT=0;try{npcPing()}catch(e){}},4500)}return r};
const _cs18=chatSend;chatSend=async function(ref){await _cs18.apply(this,arguments);const H=(s.chats||{})[ref];if(!H)return;let n=0;for(let i=H.length-1;i>=0&&H[i].r==='n';i--)n++;if(n>3){H.splice(H.length-n+3);save();if(sheetFn)openSheet(()=>chatSheet(ref))}};
// ---------- mais personalidades ----------
ARQ.par.push('a barraqueira que resolve tudo no grito','a calada que guarda tudo e explode de uma vez','a vaidosa que vive no salão e no insta','a mãezona que cuida de todo mundo','a festeira que não perde um paredão','a evangélica que quer casar na igreja','a concurseira focada que não tem tempo pra nada','a que ainda fala com o ex','a orgulhosa que nunca pede desculpa','a engraçada que transforma briga em piada');
ARQ.fam.push('mãe que trabalha dobrado e cobra presença','mãe que passa pano pra tudo','pai que bebe no fim de semana e fica sentimental','pai rígido que não aceita erro','vó que reza o terço por ti todo dia','tio que se acha esperto e dá conselho errado','prima que posta tudo no status','irmã que te defende até o fim','irmão mais velho que te cobra feito pai');
ARQ.fr.push('amigo fitness que só fala de treino','amigo viciado em bet que sempre tá liso','amigo gamer que vive no celular','amigo torcedor fanático que só fala de futebol','amiga fofoqueira que sabe da vida da quebrada toda','parceiro que sempre some quando tu precisa','amigo conselheiro que já passou pelo crime e saiu','amigo festeiro que chama pra tudo','amiga que vende de tudo no insta');
ARQ.cr.push('a que manda indireta no status','a que só responde de madrugada','a direta que fala o que quer','a que vive comparando tu com o ex');
ARQ.am.push('a amante que ameaça contar tudo','a amante que se apaixonou de verdade','a amante casada que também tem segredo');
ARQ.mt.push('o novato perdido','a supervisora que mede tudo em planilha','o veterano que ensina os macetes','a que tá sempre de mudança pra outra empresa','o que vende pastel e perfume no trampo','o que quer abrir o próprio negócio');
ARQ.fn.push('o que quer sair do crime mas não consegue','o novinho que quer mostrar serviço','o que é crente escondido','o contador da facção, só pensa em número','o que tem família pra sustentar','o maluco que ri na hora errada');
ARQ.npc.push('cansado do serviço e de mau humor','das antigas, conhece todo mundo','novo na área e desconfiado');ARQ.kid.push('criança grudenta que imita o pai','criança tímida que desenha o dia todo','pré-adolescente esperto e respondão','adolescente que quer ser influencer','adolescente estudioso que quer orgulhar a família','adolescente que anda com gente errada');
ESCR.push('manda figurinha no lugar de resposta (descreve como [figurinha: ...])','responde com áudio quando tá com preguiça de digitar','usa "kkkkkkk" quando tá sem graça','manda "?" quando quer resposta','escreve "rsrs" e "bjs"','manda bom dia com imagem de flor e versículo','escreve errado de propósito pra zoar','responde em uma palavra quando tá chateado');
GATILHOS.push('ver ele bebendo demais','dinheiro sumindo sem explicação','ele chegar tarde sem avisar','falar mal do time dele','ser chamad[o] de burr[o]','ser deixad[o] de fora dos planos');MEDOS.push('a polícia invadir a casa','perder o emprego','ficar doente sem plano de saúde','o filho seguir o caminho errado','que ele se torne igual ao pai dele');
const MANIA=dados_pessoas.MANIA;
const _po18=psyOf;psyOf=function(p,kind){const q=_po18.apply(this,arguments);if(q&&!q.mn){const r=rngOf('mn'+(p.id||'')+p.n);q.mn=[MANIA[Math.floor(r()*MANIA.length)],MANIA[Math.floor(r()*MANIA.length)]].filter((v,i,a)=>a.indexOf(v)===i);q.hum=Math.round(r()*100)}return q};
const _pt18=psyText;psyText=function(p,kind){const q=psyOf(p,kind);return _pt18.apply(this,arguments)+`\nManias e coisas da tua vida: ${q.mn.map(x=>gnd(x,p)).join('; ')}. Humor do dia varia (hoje: ${['de lua','normal','animad'+(p.g==='f'?'a':'o'),'cansad'+(p.g==='f'?'a':'o'),'estressad'+(p.g==='f'?'a':'o')][(s.month+q.hum)%5]}).`};
// ---------- mais profissões pros NPCs ----------
JOBS2.push('cozinheiro(a)','garçom/garçonete','repositor(a) de supermercado','frentista','porteiro(a)','vigilante','eletricista','mecânico(a)','manicure','cabeleireiro(a)','costureira','diarista','cuidador(a) de idoso','agente de saúde','professor(a) de escola pública','enfermeiro(a)','dentista','advogado(a)','contador(a)','programador(a)','designer','fotógrafo(a)','motorista de ônibus','cobrador(a)','caminhoneiro(a)','pedreiro','pintor(a)','marceneiro(a)','vendedor(a) de loja de celular','atendente de farmácia','farmacêutico(a)','policial militar','guarda municipal','bombeiro(a)','soldado do Exército','funcionário(a) público','bancário(a)','corretor(a) de imóveis','barbeiro(a)','tatuador(a)','DJ','influencer','personal trainer','feirante','ambulante na praia','vendedor(a) de cachorro-quente','entregador(a) de app','motorista de app','técnico(a) de informática','auxiliar de cozinha','operador(a) de caixa','pescador','agricultor(a) no interior','estudante de faculdade','estagiário(a)','jovem aprendiz','desempregado(a) fazendo bico');
PJOBS.push('manicure','diarista','professora de escola pública','enfermeira','advogada','dentista','atendente de farmácia','cuidadora de idoso','designer','bancária','policial militar','influencer','estudante de Direito','dona de salão','vendedora de Avon e Natura','confeiteira','costureira','corretora de imóveis','fisioterapeuta','servidora pública');
MJOBS.push('pedreiro','mecânico','eletricista','vigilante','motorista de app','motorista de ônibus','policial militar','professor','advogado','programador','barbeiro','tatuador','feirante','pescador','caminhoneiro','personal trainer','DJ','estudante de Engenharia','servidor público','dono de lava-jato');
// ---------- filhos com vida própria ----------
const KFR=dados_pessoas.KFR;
const KHOB=dados_pessoas.KHOB;
function kidNews(k,t,e){const keep=(k.news||[]).slice();pushNews(k,t,e||'🧒');k.news=[{m:s.month,t},...keep].slice(0,14)}
function kidLife(k,prison){kidInit(k);const ag=kidAge(k),N=(t,e)=>kidNews(k,t,e),P0=Math.random();if(!k.hob)k.hob=pick(KHOB);
 if(ag<3){if(!k.passos&&ag>=1&&P0<.15){k.passos=1;N(`deu os primeiros passos${k.tv===s.month?' na tua frente 🥹':''}`,'👣')}else if(!k.fala&&ag>=1&&P0<.15){k.fala=1;const w=pick(['papai','mamãe','vovó','água','não','gol']);N(`falou a primeira palavra: "${w}"`,'🗣️');if(w==='papai'){k.rel=clamp(k.rel+6)}}return null}
 if(ag<12){if(!k.best&&P0<.08){k.best=pick(KFR);N(`fez um melhor amigo na escola: ${k.best}`,'🧒')}
  if(P0<.04)return{title:`😢 ${k.n} brigou na escola`,face:k.face,text:`A diretora ligou: ${k.n} ${pick(['bateu num colega que zoou ele','foi empurrado e revidou','tá sofrendo bullying por causa do teu nome'])}.`,choices:[{t:'🏫 Ir na escola conversar',fn:()=>{k.rel=clamp(k.rel+6);k.cam=clamp(k.cam+3);N('tu foi na escola resolver a briga','🏫')}},{t:'🥊 "Bateu? Fez certo."',fn:()=>{k.cam=clamp(k.cam-6);k.rel=clamp(k.rel+2)}},{t:'🙄 Deixar a mãe resolver',fn:()=>{k.rel=clamp(k.rel-6)}}]};
  if(P0<.08)return{title:`🐶 ${k.n} quer um cachorro`,face:k.face,text:'"Pai, por favor, eu cuido dele, juro!"',choices:[{t:`🐕 Dar o cachorro (${fmt(P(800))})`,fn:()=>{payAny(P(800));k.pet=pick(['Thor','Pipoca','Mel','Bob','Luna']);k.feliz=clamp(k.feliz+15);k.rel=clamp(k.rel+8);N(`ganhou um cachorro: ${k.pet}`,'🐶')}},{t:'🙅 Não',fn:()=>{k.feliz=clamp(k.feliz-6)}}]};
  if(P0<.12){N(pick([`tirou ${Math.round(k.nota/10)} na prova de matemática`,`apresentou um trabalho sobre ${pick(['o Recife','o mangue','os dinossauros','o frevo'])}`,`perdeu o dente da frente`,`tá viciado em ${k.hob}`,`fez a festa junina da escola`,`ganhou medalha no ${pick(['campeonato de futebol','torneio de xadrez','festival de dança'])} da escola`]))}
  return null}
 if(ag<18){if(!k.nam&&ag>=14&&P0<.05){k.nam=pick(k.g==='f'?MN:FN);N(`tá namorando ${k.nam}`,'💘');return{title:`💘 ${k.n} tá namorando`,face:k.face,text:`Descobriu que ${k.n} tá namorando ${k.nam}.`,choices:[{t:'😄 Quero conhecer',fn:()=>{k.rel=clamp(k.rel+6)}},{t:'😤 Muito novo pra isso',fn:()=>{k.rel=clamp(k.rel-8);k.feliz=clamp(k.feliz-5)}}]}}
  if(!k.ja&&ag>=16&&k.cam>=50&&P0<.04){k.ja=1;N('arrumou vaga de jovem aprendiz','💼');k.cam=clamp(k.cam+5)}
  if(ag>=15&&P0<.03)return{title:`🎒 ${k.n} quer ir num paredão`,face:k.face,text:'"Todo mundo vai, só eu que não posso?"',choices:[{t:'✅ Pode ir, mas volta cedo',fn:()=>{k.feliz=clamp(k.feliz+8);if(Math.random()<.2){k.cam=clamp(k.cam-5);N('voltou de madrugada do paredão','🌙')}}},{t:'🚫 Não vai',fn:()=>{k.rel=clamp(k.rel-6);if(Math.random()<.35){N('fugiu escondido pro paredão','🏃');k.cam=clamp(k.cam-3)}}}]};
  if(P0<.1)N(pick([`pintou o cabelo de ${pick(['azul','loiro platinado','vermelho'])}`,`tá treinando ${k.hob} todo dia`,`passou de ano ${k.nota>=60?'direto':'raspando'}`,`foi pra recuperação`,`criou um perfil e tá com ${ri(200,9000)} seguidores`,`quer fazer ${pick(['Medicina','Direito','Engenharia','Educação Física','Design'])}`,`entrou no time da escola`]));
  if(k.cam<30&&P0<.04){N('tá andando com os meninos da boca','⚠️');k.crimeQ=1}
  return null}
 // adulto
 if(!k.job&&!k.crime&&P0<.08){k.job=pick(JOBS2);N(`arrumou trampo de ${k.job}`,'💼')}
 if(!k.casou&&ag>=22&&P0<.03){k.casou=1;const c=pick(k.g==='f'?MN:FN);N(`casou com ${c}`,'💍');return{title:`💍 ${k.n} vai casar`,face:k.face,text:`Com ${c}. Quer que tu esteja lá.`,choices:[{t:`🎁 Ir e ajudar na festa (${fmt(P(8000))})`,fn:()=>{payAny(P(8000));k.rel=clamp(k.rel+12)}},{t:'🙂 Só ir',fn:()=>{k.rel=clamp(k.rel+4)}},{t:'😬 Não vou',fn:()=>{k.rel=clamp(k.rel-20)}}]}}
 if(k.casou&&ag>=23&&(k.netos||0)<3&&P0<.03){k.netos=(k.netos||0)+1;const nn=pick(KFR);N(`teve um filho: ${nn} (teu neto!)`,'👶');s.happy=clamp(s.happy+12);return{title:'👶 Tu virou avô!',face:k.face,text:`${k.n} teve ${nn}. Teu neto.`,choices:[{t:'🥹 Ir conhecer',fn:()=>{k.rel=clamp(k.rel+10)}}]}}
 if(!k.saiu&&ag>=20&&P0<.03){k.saiu=1;N(`saiu de casa e foi morar ${pick(['em Olinda','em Jaboatão','em São Paulo','com amigos em Boa Viagem','em Portugal'])}`,'🏠')}
 return null}
const _mk18=monthlyKids;monthlyKids=function(prison){const r=_mk18.apply(this,arguments);let asked=0;(s.kids||[]).forEach(k=>{if(k.dead)return;const ev=kidLife(k,prison);if(ev&&!asked&&!prison){asked=1;showEvent(ev)}});return r};
function kidCard(ref){const T=chatTarget(ref);if(!T||T.kind!=='kid')return'';const k=T.p,ag=kidAge(k),L=[];
 if(ag>=6&&ag<18)L.push(`🎒 ${ag<11?'Fundamental':'Ensino médio'} · nota ${Math.round(k.nota/10)}`);if(k.best)L.push(`🧒 melhor amigo: ${k.best}`);if(k.hob)L.push(`🎮 curte ${k.hob}`);if(k.pet)L.push(`🐶 cachorro: ${k.pet}`);if(k.nam)L.push(`💘 namorando ${k.nam}`);if(k.job)L.push(`💼 trabalha de ${k.job}`);if(k.casou)L.push('💍 casad'+(k.g==='f'?'a':'o'));if(k.netos)L.push(`👶 ${k.netos} neto(s)`);if(k.orfao)L.push('🕊️ perdeu a mãe');
 return`<div class="mindc"><b>📒 Vida de ${esc(k.n)}</b><div class="chips" style="margin-top:6px">${L.map(t=>`<span class="tagl">${esc(t)}</span>`).join('')}</div>${(k.news||[]).length?`<div class="opin" style="margin-top:6px">${k.news.slice(0,6).map(n=>`<span>• ${MESES[n.m%12]}/${2026+Math.floor(n.m/12)}: ${esc(n.t)}</span>`).join('')}</div>`:''}</div>`}
const _ps18c=personSheet;personSheet=function(ref){const h=_ps18c.apply(this,arguments);if(!h||!ref.startsWith('k:'))return h;const b=kidCard(ref),i=h.indexOf('<div class="rbars">');return i>=0?h.slice(0,i)+b+h.slice(i):h+b};
// ---------- aba Zap (WhatsApp) ----------
let zsub='chats',zfil='todos';
function zapRows(){const C=s.chats||{},U=s.unread||{},D=pplDir();(s.kids||[]).forEach(k=>{kidInit(k);if(kidAge(k)>=5&&kidAge(k)<8&&!k.dead)D.push({ref:'k:'+k.id,p:k,n:k.n,d:'filho'})});
 return D.map(x=>{const H=C[x.ref]||[],L=H[H.length-1];return{...x,last:L,lm:L?L.m??s.month:-1,u:!!U[x.ref]}}).sort((a,b)=>(b.u-a.u)||(b.lm-a.lm)||((b.p.rel||0)-(a.p.rel||0)))}
const zgrp=ref=>{const k=ref.split(':')[0];return k==='f'||k==='k'||k==='par'?'familia':k==='fn'?'faccao':k==='mt'?'trampo':k==='am'||k==='cr'?'romance':'outros'};
function groupsInit(){const G=[];const fam=[...(s.fam||[]).filter(f=>!f.dead).map(f=>'f:'+f.id),...(s.partner&&(s.partner.liveIn||s.partner.married)?['par:']:[]),...(s.kids||[]).filter(k=>!k.dead&&kidAge(k)>=10).map(k=>'k:'+k.id)];if(fam.length>=2)G.push({id:'g_fam',n:`👨‍👩‍👧 Família ${s.sn}`,mem:fam});
 if(s.member&&(s.fnpc||[]).length>=2)G.push({id:'g_fac',n:`🏴 Tropa ${GANGS[s.member].s}`,mem:(s.fnpc||[]).filter(n=>!n.dead).sort((a,b)=>b.r-a.r).slice(0,6).map(n=>'fn:'+n.id)});
 if(s.job&&(s.job.mates||[]).length>=2)G.push({id:'g_job',n:`💼 Equipe ${CAREERS[s.job.k].n}`,mem:s.job.mates.map(m=>'mt:'+m.id)});
 if((s.friends||[]).length>=2)G.push({id:'g_fr',n:'🍻 Resenha',mem:s.friends.filter(f=>!f.dead).map(f=>'fr:'+f.id)});return G}
function zapTab(){const R=zapRows(),U=Object.keys(s.unread||{}).length;
 let h=`<div class="zap"><div class="zap-hd"><b>💬 Zap</b><small>${U?`${U} não lida(s)`:'tudo em dia'}</small></div><div class="zap-tabs">${[['chats','Conversas'],['grupos','Grupos'],['status','Status']].map(([k,t])=>`<button class="${zsub===k?'on':''}" onclick="zsub='${k}';render()">${t}</button>`).join('')}</div>`;
 if(!chatOn())h+=`<div class="chat-empty" style="padding:14px">Conversar só funciona abrindo o jogo pelo link do Claude.</div>`;
 if(zsub==='chats'){h+=`<div class="chips zfil">${[['todos','Tudo'],['naolidas','Não lidas'],['familia','Família'],['romance','Romance'],['faccao','Facção'],['trampo','Trampo'],['outros','Outros']].map(([k,t])=>`<button class="${zfil===k?'':'alt'}" onclick="zfil='${k}';render()">${t}</button>`).join('')}</div>`;
  const L=R.filter(x=>zfil==='todos'||(zfil==='naolidas'?x.u:zgrp(x.ref)===zfil));
  h+=L.map(x=>`<div class="zrow ${x.u?'u':''}" onclick="openSheet(()=>chatSheet('${x.ref}'))">${x.ref.startsWith('k:')&&kidAge(x.p)<3?'<div class="fc-av" style="width:46px;height:46px">👶</div>':face(x.p.face,46)}<div class="nb"><b>${esc(x.n)}</b><small>${x.last?esc((x.last.r==='u'?'✓✓ ':'')+x.last.t).slice(0,60):`<i>${esc(x.d)}</i>`}</small></div><div class="zm"><small>${x.last?MESES[(x.lm)%12]:''}</small>${x.u?'<i>1</i>':''}</div></div>`).join('')||'<div class="chat-empty" style="padding:14px">Ninguém aqui.</div>'}
 if(zsub==='grupos'){const G=groupsInit();h+=G.map(g=>{const H=(s.gchats||{})[g.id]||[],L=H[H.length-1];return`<div class="zrow" onclick="openSheet(()=>groupSheet('${g.id}'))"><div class="fc-av" style="width:46px;height:46px;font-size:24px;display:flex;align-items:center;justify-content:center">${g.n.split(' ')[0]}</div><div class="nb"><b>${esc(g.n.split(' ').slice(1).join(' '))}</b><small>${L?esc((L.r==='u'?'Tu':sN(L.n))+': '+L.t).slice(0,60):`${g.mem.length} participantes`}</small></div></div>`}).join('')||'<div class="chat-empty" style="padding:14px">Sem grupos ainda. Aparecem com família, facção, trampo e amigos.</div>'}
 if(zsub==='status'){const N=(s.news2||[]).filter(n=>s.month-n.m<=3).slice(0,20);h+=N.map(n=>`<div class="zrow st">${face(n.f,46,'ring')}<div class="nb"><b>${esc(n.n)}</b><small>${n.e} ${esc(n.t)}</small></div><div class="zm"><small>${MESES[n.m%12]}</small></div></div>`).join('')||'<div class="chat-empty" style="padding:14px">Ninguém postou nada nos últimos meses.</div>'}
 return h+'</div>'}
function groupSheet(gid){const G=groupsInit().find(g=>g.id===gid);if(!G){sheetFn=null;return''}const H=(s.gchats||{})[gid]||[],col=n=>`hsl(${[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%360} 70% 70%)`;
 return`<div class="chat"><div class="chat-hd"><div class="fc-av" style="width:44px;height:44px;font-size:22px;display:flex;align-items:center;justify-content:center">${G.n.split(' ')[0]}</div><div class="nb"><b>${esc(G.n.split(' ').slice(1).join(' '))}</b><small>${G.mem.map(r=>{const T=chatTarget(r);return T?sN(T.p.n):''}).filter(Boolean).join(', ')}</small></div></div>
 <div class="chat-box" id="chatBox">${H.length?H.map(m=>m.r==='u'?`<div class="msg me">${esc(m.t)}</div>`:`<div class="msg them"><b style="color:${col(m.n)};font-size:11px;display:block">${esc(m.n)}</b>${esc(m.t)}</div>`).join(''):'<div class="chat-empty">Manda alguma coisa no grupo.</div>'}${_chatBusy?'<div class="msg them typing">alguém digitando<i>.</i><i>.</i><i>.</i></div>':''}</div>
 <div class="chat-in"><textarea id="chatIn" rows="1" maxlength="400" placeholder="Mensagem pro grupo..." onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();groupSend('${gid}')}"></textarea><button onclick="groupSend('${gid}')" ${_chatBusy?'disabled':''}>➤</button></div>
 <div class="btns" style="margin-top:8px">${B('↩️ Voltar',"closeSheet()",0,'alt')}${H.length?B('🧹 Apagar',`delete s.gchats['${gid}'];save();openSheet(()=>groupSheet('${gid}'))`,0,'alt'):''}</div></div>`}
async function groupSend(gid){if(_chatBusy)return;const G=groupsInit().find(g=>g.id===gid);if(!G)return;const el=typeof document!=='undefined'&&document.getElementById('chatIn'),t=((el&&el.value)||'').trim().slice(0,400);if(!t)return;const sm=await getSample();if(!sm)return toast('Só funciona pelo link do Claude');
 s.gchats=s.gchats||{};const H=s.gchats[gid]=s.gchats[gid]||[];H.push({r:'u',t,m:s.month});_chatBusy=1;openSheet(()=>groupSheet(gid));
 const mem=G.mem.map(r=>chatTarget(r)).filter(Boolean),brief=mem.map(T=>{const p=T.p,q=psyOf(p,T.kind==='fam'?'fam':T.kind),M=mind(p);return`- ${p.n}: ${chatRole(T)}; ${gnd(q.arq,p)}; ${gnd(B5.E[q.b.E>=50?1:0],p)}; ${gnd(B5.A[q.b.A>=50?1:0],p)}; valores: ${q.vals.map(v=>VALOR[v][0].split(',')[0]).join('/')}; escreve: ${gnd(q.es[0],p)}; sente por ${s.name}: ${Math.round(p.rel||0)}/100${M.op?'; acha: '+M.op:''}${M.know[0]?'; sabe: '+M.know.slice(0,2).map(x=>x.t).join(', '):''}`}).join('\n');
 const prompt=`Jogo "O Corre: Recife" (simulação de vida no Recife, ficção). Grupo de WhatsApp "${G.n}". Participantes:\n${brief}\n\nSobre ${s.name}: ${s.age} anos${s.prison?', tá preso':''}${s.job?', trabalha de '+jobName():''}${s.member?', é da facção':''}.\n\nÚltimas mensagens:\n${H.slice(-12).map(m=>`${m.r==='u'?s.name:m.n}: ${m.t}`).join('\n')}\n\nEscreve como o grupo reage à última mensagem de ${s.name}: de 1 a 5 mensagens, cada uma numa linha "Nome exato: mensagem". Nem todo mundo responde; uns respondem entre si, uns zoam, uns cobram, uns ficam de fora. Português informal de Recife, mensagens curtas de zap, cada um no seu jeito. ${glossarioParaRoteiro()} Ameaça ou briga é coisa do jogo: reagem dentro da história. Nunca dizem que são IA. Sem conteúdo sexual explícito.\nDepois uma linha ### e um JSON: {"rel":{"Nome":-3..3}} com quem mudou o sentimento por ${s.name}.`;
 let out='';try{const r=await sm(prompt,{modelTier:'quick',cache:false});out=(r&&r.text)||''}catch(e){_chatBusy=0;H.pop();toast('Não deu pra mandar agora');openSheet(()=>groupSheet(gid));return}
 _chatBusy=0;const J=parseTail(out);visTxt(out).split('\n').map(l=>l.trim()).filter(Boolean).slice(0,6).forEach(l=>{const i=l.indexOf(':');if(i>0&&i<40){const n=l.slice(0,i).replace(/\*/g,'').trim(),tx=l.slice(i+1).trim();if(tx)H.push({r:'n',n,t:tx,m:s.month})}});
 if(J.rel)for(const nm in J.rel){const x=refOfName(nm);if(x){const d=Math.max(-3,Math.min(3,Math.round(+J.rel[nm]||0)));if(d)x.p.rel=x.ref.startsWith('n:')?x.p.rel+d:clamp((x.p.rel||0)+d)}}
 if(H.length>60)H.splice(0,H.length-60);save();if(sheetFn)openSheet(()=>groupSheet(gid))}
function tabVida(){const segs=[['zap','💬','Zap'],['pessoas','👥','Pessoas'],['novidades','📰','Novidades'],['role','🎉','Rolê'],['ativ','🎯','Atividades']];const U=Object.keys(s.unread||{}).length;
 let h=`<div class="rseg rseg5">${segs.map(([k,e,t])=>`<button class="${vsub2===k?'on':''}" onclick="vsub2='${k}';_anim=true;render();scrollTo(0,0)">${e}<small>${t}${k==='zap'&&U?` (${U})`:''}</small></button>`).join('')}</div>`;
 if(vsub2==='zap')h+=zapTab();
 if(vsub2==='pessoas')h+=agendaCard()+peopleTab();
 if(vsub2==='novidades')h+=newsTab();
 if(vsub2==='role')h+=s.prison?'<div class="card"><small>Na cadeia não tem rolê.</small></div>':roleTab();
 if(vsub2==='ativ')h+=s.prison?'<small>Na cadeia não dá.</small>':`<div class="card"><h3>🎯 ATIVIDADES · 1X POR MÊS</h3><div class="grid-acts">${LIFE.map(a=>{const d=once(a.id),dis=d||s.cash<P(a.c)||(a.req&&!a.req());return`<button class="alt tile ${d?'done':''}" ${dis?'disabled':''} onclick="doLife('${a.id}')"><span>${a.t.split(' ')[0]}</span><b>${a.t.split(' ').slice(1).join(' ')}</b><small>${a.c?fmt(P(a.c)):'grátis'}</small></button>`}).join('')}</div></div>`;
 return h}
// tira a caixa de mensagens duplicada de "Pessoas" (agora mora no Zap)
peopleTab=_pt17;

// ===== v18.2: conversas com vida — sem loop, sem sermão, sem passar pano, intimidade, voz própria =====
let CHAT_TIER='default';
// ---------- tipos de família certos por papel ----------
const ARQF=dados_pessoas.ARQF;
function famRole(p){const r=(p.role||'').toLowerCase();return/mãe|mae/.test(r)?'mae':/pai/.test(r)?'pai':/avó|avo|vó/.test(r)?'avo':/tia/.test(r)?'tia':/tio/.test(r)?'tio':/irmã/.test(r)?'irma':/irm/.test(r)?'irmao':null}
const _po18c=psyOf;psyOf=function(p,kind){const q=_po18c.apply(this,arguments);if(q&&kind==='fam'&&!q.arqF){const fr=famRole(p);if(fr&&ARQF[fr]){const r=rngOf('af'+p.n);q.arq=ARQF[fr][Math.floor(r()*ARQF[fr].length)]}q.arqF=1}return q};
// ---------- voz: frases de exemplo por jeito ----------
const VOZ=dados_mente_e_fala.VOZ;
function vozOf(p,kind){const q=psyOf(p,kind==='fam'?'fam':kind),V=[];if(q.es.some(e=>/seco/.test(e)))V.push(...VOZ.seco.slice(0,2));if(q.hu==='zoeiro'||q.hu==='figurinha')V.push(VOZ.zoeiro[0]);if(q.hu==='sarcastico'||q.vc==='desprezo')V.push(VOZ.sarcastico[0]);if(q.b.N>65&&['par','am','cr'].includes(kind))V.push(VOZ.ciumes[0]);if(q.b.A>65)V.push(VOZ.carinho[0]);if(q.b.A<35)V.push(VOZ.brava[1]);if(q.vals.includes('fe'))V.push(VOZ.crente[0]);if(kind==='fn'||q.vals.includes('quebrada'))V.push(VOZ.rua[0],VOZ.rua[2]);if((p.age||30)>=55)V.push(VOZ.velho[0]);if(q.b.E<35)V.push(VOZ.fria[0]);return[...new Set(V)].slice(0,5)}
const AGORA=dados_mente_e_fala.AGORA;
function agoraOf(kind){const L=AGORA[kind]||AGORA.fr;return L[Math.floor(Math.random()*L.length)]}
function desejoOf(p,kind){const q=psyOf(p,kind==='fam'?'fam':kind);if(kind==='par'){const S=SONHOS.find(x=>x[0]===p.sonho);return[S?S[1].replace(/^\S+\s/,''):'mais atenção dele',`${AMOR[q.am].replace(/\[o\]/g,p.g==='f'?'a':'o')}`][Math.floor(Math.random()*2)]}if(kind==='fam')return pick(['que ele apareça mais','que ele largue essa vida','ajuda com as contas','notícia boa dele pra variar']);if(kind==='fn')return pick(['subir na facção','ganhar mais','que ninguém vacile']);return pick(['resenha','que ele retribua os favores','fofoca nova'])}
// ---------- prompt com vida ----------
const _cc18c=chatCtx;chatCtx=function(ref,T){const p=T.p,k=T.kind,orig=(p.where==='na facção'||String(p.id||'').startsWith('fn'));
 if(['par','am','cr'].includes(k)&&orig)p.sabe=true;
 let base=_cc18c.apply(this,arguments).replace('Tu NÃO sabe que ele tá no crime, só desconfia.',orig?'':'Tu NÃO sabe que ele tá no crime, só desconfia.');
 const ex=[`\n=== COMO SER GENTE DE VERDADE ===`,
  orig?`Vocês se conheceram na facção: tu TAMBÉM é do crime e sabe muito bem o que ele faz. Fala da vida do crime com naturalidade.`:'',
  `Agora tu tá: ${agoraOf(k)}. O que tu mais quer dele hoje: ${desejoOf(p,k)}.`,
  `Exemplos do TEU jeito de falar (usa o estilo, não copia): ${vozOf(p,k).map(v=>`"${v}"`).join(' · ')||'—'}.`,
  `Tu não é terapeuta, psicólogo nem assistente: nada de sermão comprido, autoajuda, "procura ajuda", "respira", conselho de novela. Tu é uma pessoa comum de Recife com teu jeito, teu orgulho e teus interesses.`,
  `NÃO PASSA PANO: se ele fizer merda, tu reage conforme teu caráter — pode xingar de volta (palavrão liberado se combinar contigo), debochar, dar gelo, ameaçar, chorar, sumir, bloquear, contar pros outros, ir na polícia. Se ele confessar algo gravíssimo (matar alguém próximo, agredir), tu NÃO perdoa na hora: medo, nojo, raiva ou choque de verdade, e o sentimento despenca (rel bem negativo).`,
  `NÃO REPETE: olha tuas mensagens anteriores na conversa. Se tu já cobrou ou já deu sermão, não repete a mesma coisa — muda de tática (ironia, ultimato, silêncio, ceder, mudar de assunto, desistir) ou deixa pra lá e reage ao que ELE disse agora. Responde à última mensagem dele, não ao passado.`,
  `NÃO É PARANOICA SEM MOTIVO: desconfiança só vem de motivo real (o que tu sabe/lembra). Se o clima tá bom (sentimento alto, humor bom), tu age apaixonad${p.g==='f'?'a':'o'}, leve, brincalhona/brincalhão.`,
  ['par','am','cr'].includes(k)?`INTIMIDADE: vocês são adultos${k==='par'?' e namoram':''}. Se ele mandar papo romântico, safado ou picante, tu responde como gente real conforme o momento: se tá bem com ele, entra no clima com malícia, provocação e duplo sentido ("vem logo então 😏", "hoje tu não dorme", "guarda essa energia pra quando chegar"), aceita convite, provoca de volta — só não descreve ato sexual explícito (corta pra "depois a gente vê" ou "vem pra cá que eu te mostro"). Se tá chateada/o, pode usar isso contra ele ("tesão tu resolve sozinho hoje kkk") ou fazer charme antes de ceder. Nunca trata ele como estranho nem fica fria/o sem motivo.`:'',
  `No JSON, "rel" vai de -25 a 5 (use negativo grande só pra coisa grave). "mem" só se for MARCANTE e novo (algo que tu ia lembrar daqui a 1 ano) — na maioria das mensagens deixa vazio.`].filter(Boolean).join('\n');
 return base+ex};
// ---------- efeitos: queda forte quando é grave, memória sem loop ----------
const _ca18c=chatApply;chatApply=function(ref,T,J){const p=T.p;J=J||{};
 if(J.mem){const t=String(J.mem).slice(0,30).toLowerCase(),dup=(p.mem||[]).some(m=>String(m.t).slice(0,30).toLowerCase()===t||(m.m===s.month&&String(m.t).slice(0,14).toLowerCase()===t.slice(0,14)));const nM=(p.mem||[]).filter(m=>m.m===s.month).length;if(dup||nM>=2)J.mem=''}
 if(J.sabe&&mind(p).know.some(x=>String(x.t).slice(0,20)===String(J.sabe).slice(0,20)))J.sabe='';
 const r0=+J.rel||0;let extra=0;if(r0<-5){extra=Math.max(-20,r0+5);J.rel=-5}
 _ca18c.call(this,ref,T,J);if(extra){p.rel=T.kind==='npc'?Math.max(-100,(p.rel||0)+extra):clamp((p.rel||0)+extra);if(p.trust!=null)p.trust=clamp(p.trust+extra);s.happy=clamp(s.happy+Math.round(extra/4))}};
// ---------- anti-dupla mensagem: ninguém fica mandando 5 mensagens sem resposta ----------
const unans=ref=>{const H=(s.chats||{})[ref]||[];let n=0;for(let i=H.length-1;i>=0;i--){if(H[i].r==='u')break;if(H[i].r==='n')n++}return n};
const canPing=x=>{const q=x.p.psy;return unans(x.ref)<(q&&q.att==='ansioso'?2:1)};
npcPing=async function(){if(!s||s._py||s._autoOn||!chatOn())return;const now=Date.now();if(now<(s._quietT||0)||now-_lastPing<90000||Math.random()<.45)return;
 const D=pplDir().filter(x=>!x.p.dead&&canPing(x)&&(['par:','am:'].includes(x.ref)||/^(f|fr|k|mt|fn):/.test(x.ref)));if(!D.length)return;_lastPing=now;
 const fresh=D.filter(x=>x.p.mind&&x.p.mind.fresh&&s.month-x.p.mind.fresh.m<=1);let x,why='';
 if(fresh.length&&Math.random()<.7){x=pick(fresh);why=`Tu acabou de saber que ele ${x.p.mind.fresh.t}. Reage a isso do teu jeito, curto.`}
 else{const w=D.map(y=>{let v=1;if(y.ref==='par:')v=5;if(y.ref==='am:')v=3;if(y.p.mood!=null&&y.p.mood<35)v+=2;return v});let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while(r>w[i]&&i<w.length-1){r-=w[i];i++}x=D[i];why=pick(['Tu decidiu puxar assunto do nada, sobre tua vida ou uma fofoca.','Tu tá entediad'+(x.p.g==='f'?'a':'o')+' e mandou mensagem.','Tu lembrou dele por causa de alguma coisa e mandou mensagem.','Tu quer pedir/combinar alguma coisa com ele.'])}
 const T=chatTarget(x.ref),sm=await getSample();if(!T||!sm)return;let out='';try{const r=await sm([{role:'user',content:chatCtx(x.ref,T)+`\n\n--- agora ---\n${why} Ele não te mandou nada. Escreve 1 ou 2 mensagens curtas.`}],{modelTier:'quick',cache:false});out=(r&&r.text)||''}catch(e){return}
 const say=visTxt(out);if(!say||/^\[?VISTO/i.test(say))return;s.chats=s.chats||{};const H=(s.chats[x.ref]=s.chats[x.ref]||[]);say.split('||').map(t=>t.trim()).filter(Boolean).slice(0,2).forEach(t=>H.push({r:'n',t,m:s.month}));s.unread=s.unread||{};s.unread[x.ref]=1;try{chatApply(x.ref,T,parseTail(out))}catch(e){}save();toast(`📱 ${sN(T.p.n)}: ${say.split('||')[0].slice(0,40)}…`);if(typeof render==='function')render()};
const _nt18c=npcTalk;npcTalk=async function(aRef,bRef){const r=await _nt18c.apply(this,arguments);const H=(s.chats||{})[bRef];if(H&&unans(bRef)>2){H.pop();if(s.unread&&unans(bRef)===0)delete s.unread[bRef];save()}return r};
// ---------- correções do save ----------
const _mig18c=migrate;migrate=function(){_mig18c.apply(this,arguments);if(!s)return;const seen={};s.crushes=(s.crushes||[]).filter(c=>{if(!c||seen[c.id])return false;seen[c.id]=1;return!(s.partner&&s.partner.id===c.id)&&!(s.amante&&s.amante.id===c.id)});
 if(s.partner&&(s.partner.where==='na facção'||String(s.partner.id).startsWith('fn')))s.partner.sabe=true;
 (s.fam||[]).forEach(f=>{if(f.psy&&!f.psy.arqF){delete f.psy.arqF;const fr=famRole(f);if(fr){const r=rngOf('af'+f.n);f.psy.arq=ARQF[fr][Math.floor(r()*ARQF[fr].length)]}f.psy.arqF=1}});
 const allP=[s.partner,s.amante,...(s.fam||[]),...(s.friends||[]),...(s.kids||[]),...(s.fnpc||[]),...((s.job&&s.job.mates)||[])].filter(Boolean);
 allP.forEach(p=>{if(p.mem&&p.mem.length){const S={};p.mem=p.mem.filter(m=>{const k=String(m.t).slice(0,22).toLowerCase();if(S[k])return false;S[k]=1;return true})}if(p.mind&&p.mind.know){const S={};p.mind.know=p.mind.know.filter(x=>{const k=String(x.t).slice(0,22);if(S[k])return false;S[k]=1;return true})}})};
const _fa18c=fnAct;fnAct=function(id,a){if(a==='rolo'){const n=fnBy(id);if(n&&(n.rolo||s.crushes.some(c=>c.id===id)||(s.partner&&s.partner.id===id)||(s.amante&&s.amante.id===id)))return toast('Vocês já têm um rolo')}return _fa18c.apply(this,arguments)};
const _pa18c=parAct;parAct=function(a){if(a==='morar'&&s.partner&&s.partner.liveIn)return toast('Vocês já moram juntos');return _pa18c.apply(this,arguments)};
const _ca18d=crushAct;crushAct=function(id,a){const r=_ca18d.apply(this,arguments);if(s.partner)s.crushes=s.crushes.filter(c=>c.id!==s.partner.id);return r};
// ---------- matar alguém próximo pesa de verdade na família ----------
const _kn18c=killNpc;killNpc=function(T,ref,how,sol){const k=T.kind;const r=_kn18c.apply(this,arguments);if(['par','am','fr'].includes(k)){(s.fam||[]).forEach(f=>{if(f.dead)return;f.rel=clamp(f.rel-(k==='par'?30:12));f.trust=clamp((f.trust??50)-25);f.fear=clamp((f.fear||0)+20);mind(f).op=k==='par'?'tá com medo de que ele tenha a ver com a morte da '+T.p.n:mind(f).op})}return r};

// ===== v18.3: reações pra cada coisa, intimidade (fazer amor + gravidez surpresa), anti-repetição, correções =====
// ---------- normaliza namoro/caso (corrige dados pela metade) ----------
function fixRel(){if(!s)return;const p=s.partner;if(p){if(!PPERS[p.pers])p.pers=pick(Object.keys(PPERS));if(!p.stage)p.stage=p.married?'casado':'namoro';p.mood=p.mood??60;p.trust=p.trust??50;p.ciume=p.ciume??30;p.mem=p.mem||[];p.acc=p.acc??40;if(p.bday==null)p.bday=ri(0,11)}
 const m=s.amante;if(m){m.mem=m.mem||[];m.enc=m.enc||0;m.mood=m.mood??70;if(!PPERS[m.pers])m.pers=pick(Object.keys(PPERS))}
 if(s.crushes){const seen={};s.crushes=s.crushes.filter(c=>c&&!seen[c.id]&&(seen[c.id]=1)&&!(p&&p.id===c.id)&&!(m&&m.id===c.id))}}
const _mig18d=migrate;migrate=function(){_mig18d.apply(this,arguments);fixRel()};
const _cra18d=crushAct;crushAct=function(id,a){const r=_cra18d.apply(this,arguments);if(a==='date'&&s.partner&&s.partner.id===id){s.partner._ri=0;s.partner.stage='namoro';relInit(s.partner,'par');fixRel()}return r};
const _pact18d=parAct;parAct=function(a){if(a==='terminar')return breakUp();if(a==='filho')return tryBaby();return _pact18d.apply(this,arguments)};
// ---------- reações faladas ----------
const REA=dados_mente_e_fala.REA;
function flavor(t,p,kind){const q=psyOf(p,kind==='fam'?'fam':kind);let x=t;if(q.es.some(e=>/minúsculo/.test(e)))x=x.toLowerCase().replace(/[.!?,]/g,'');if(q.es.some(e=>/kkkkk/.test(e))&&!/kkk/.test(x)&&Math.random()<.5)x+=' kkkk';if(q.es.some(e=>/emoji/.test(e))&&Math.random()<.6)x+=' '+pick(['😭','🙏','🔥','😍','🥺']);if(q.es.some(e=>/abrevia/.test(e)))x=x.replace(/\bvocê\b/g,'vc').replace(/\bporque\b/g,'pq').replace(/\btambém\b/g,'tb');if((p.age||30)>=55&&Math.random()<.4)x+=', visse?';if(p.g==='m')x=x.replace(/\bdoida\b/,'doido').replace(/\bchateada\b/,'chateado').replace(/\bestressada\b/,'estressado').replace(/\bcansada\b/,'cansado').replace(/\bobrigada\b/,'obrigado').replace(/\bbrigada\b/,'brigado').replace(/\bocupada\b/,'ocupado').replace(/a mulher mais sortuda/,'o cara mais sortudo');return x}
function react(ref,p,key,tone){if(!p||p.dead)return;const B=REA[key]||REA.cpl,L=B[tone]||B.neu||B.pos;p._rl=p._rl||[];const opts=L.filter(x=>!p._rl.includes(x));const line0=(opts.length?pick(opts):pick(L));p._rl.unshift(line0);if(p._rl.length>6)p._rl.length=6;
 const kind=ref.split(':')[0]==='f'?'fam':ref.split(':')[0]==='fr'?'fr':ref.split(':')[0]==='par'?'par':ref.split(':')[0]==='am'?'am':ref.split(':')[0]==='cr'?'cr':ref.split(':')[0],line=flavor(line0.replace(/Kauã/g,s.name),p,kind);
 s.chats=s.chats||{};const H=(s.chats[ref]=s.chats[ref]||[]);H.push({r:'n',t:line,m:s.month,a:1});if(H.length>40)H.splice(0,H.length-40);bubble(p,line)}
function bubble(p,line){if(typeof document==='undefined')return;let el=document.getElementById('rbub');if(!el){el=document.createElement('div');el.id='rbub';document.body.appendChild(el)}el.innerHTML=`${face(p.face,38)}<div><b>${esc(sN(p.n))}</b><span>${esc(line)}</span></div>`;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),3600)}
const toneOf=d=>d>2?'pos':d<-2?'neg':'neu';
const wrapReact=(fn,refF,keyF)=>function(){const ref=refF.apply(null,arguments),T=ref&&chatTarget(ref),p=T&&T.p,r0=p?(p.rel||0)+(p.mood||0)/2:0,L0=s.log[0],res=fn.apply(this,arguments);try{if(p&&s.log[0]!==L0&&!p.dead){const d=(p.rel||0)+(p.mood||0)/2-r0;react(ref,p,keyF.apply(null,arguments),toneOf(d))}}catch(e){console.error(e)}return res};
parDo=wrapReact(parDo,()=>'par:',a=>a);
cplDo=wrapReact(cplDo,()=>'par:',()=>'cpl');
meanDo=wrapReact(meanDo,()=>'par:',a=>a);
amDo=wrapReact(amDo,()=>'am:',()=>'am');
crushAct=wrapReact(crushAct,id=>'cr:'+id,()=>'cr');
if(typeof famAct==='function')famAct=wrapReact(famAct,id=>'f:'+id,()=>'fam');
talkFam=wrapReact(talkFam,id=>'f:'+id,()=>'fam');
frDo=wrapReact(frDo,id=>'fr:'+id,()=>'fr');
// ---------- mais coisas pra fazer junto ----------
Object.assign(CPL,{banho:['🛁 Banho juntos',0,6,'carinho'],vinho:['🍷 Noite de vinho',P0=>P0(180),7,'jantar'],ifood:['🍔 iFood e filminho',P0=>P0(90),5,'cinema'],buscar:['🚗 Buscar no trampo',0,5,'talk'],shopping:['🛍️ Shopping no RioMar',P0=>P0(400),6,'gift'],serenata:['🎤 Surpresa com música',P0=>P0(300),9,'carinho'],conta:['🧾 Pagar uma conta',P0=>P0(600),6,'gift'],game:['🎮 Videogame juntos',0,4,'role'],fotos:['📸 Ensaio de casal',P0=>P0(500),7,'role'],piquenique:['🧺 Piquenique na Jaqueira',P0=>P0(60),6,'carinho'],forro:['🪗 Forró agarradinho',P0=>P0(80),7,'role'],motel:['🏩 Noite no motel',P0=>P0(250),9,'carinho']});
// ---------- intimidade: beijo, provocar, conchinha, fazer amor ----------
const myG=()=>((s.face||(typeof myFace==='function'?myFace():{}))||{}).g||'m';
function fertil(p){if(!p||p.g===myG())return null;const mulher=p.g==='f'?p:null,ageF=mulher?(p.age||30):s.age;return ageF<=46?(mulher?'ela':'tu'):null}
function intimo(ref,a,prot){const T=chatTarget(ref);if(!T||T.p.dead)return;const p=T.p,k=T.kind,nm=sN(p.n),M=p.mood??60,R=p.rel||0;
 const key='int_'+ref+a;if(a!=='amor'&&once(key))return toast('Já fez isso esse mês');
 const quer=R>=55&&M>=35&&!(p.fear>60),L0=s.log[0];
 if(a==='beijo'){mark(key);if(quer){p.rel=clamp(R+2);p.mood=clamp(M+5);log(`💋 Beijo demorado em ${p.n}.`);react(ref,p,'beijo','pos')}else{p.mood=clamp(M-2);log(`💋 ${p.n} virou o rosto.`);react(ref,p,'beijo','neg')}}
 if(a==='provocar'){mark(key);if(quer){if(p.att!=null)p.att=clamp(p.att+6);p.mood=clamp(M+6);log(`😏 Provocou ${p.n}.`);react(ref,p,'provocar','pos')}else{p.mood=clamp(M-4);log(`😏 ${p.n} não gostou da provocação.`);react(ref,p,'provocar','neg')}}
 if(a==='conchinha'){mark(key);p.rel=clamp(R+2);p.mood=clamp(M+4);s.happy=clamp(s.happy+3);log(`🛏️ Dormiu de conchinha com ${p.n}.`);react(ref,p,'conchinha',M>30?'pos':'neg')}
 if(a==='amor'){s.loveM=s.loveM===s.month?s.loveM:s.month;if(s.loveMth!==s.month){s.loveMth=s.month;s.loveN=0}if(s.loveN>=4)return toast('Calma, deixa pra mês que vem 😅');
  if(!quer){p.mood=clamp(M-3);log(`🔥 ${p.n} não tava no clima.`);react(ref,p,'amor','neg');save();render();return}
  s.loveN++;const first=!(p._lvM===s.month);p._lvM=s.month;p.rel=clamp(R+(first?6:2));p.mood=clamp(M+(first?12:5));if(p.trust!=null)p.trust=clamp(p.trust+1);s.happy=clamp(s.happy+(first?10:4));s.health=clamp(s.health+1);
  if(first)remember(p,'noite quente contigo');log(`❤️‍🔥 Noite a dois com ${p.n}${prot?' (com proteção)':''}.`);
  if(k==='am'){p.enc=(p.enc||0)+1.5;p.rel=clamp(p.rel+3)}
  if(k==='cr'&&s.partner){p.rel=clamp(p.rel+5);s.crushes=s.crushes.filter(x=>x!==p);newAmante({...p,rel:Math.max(55,p.rel)});log(`🤫 Agora ${p.n} é teu caso.`)}
  const who=fertil(p);if(who&&p.preg==null&&p.pregH==null&&!(k==='par'&&p.preg!=null)&&Math.random()<(prot?.02:.17)){p.pregH=s.month;p.pregW=who}
  showEvent({title:`❤️‍🔥 ${nm}`,face:p.face,text:`<div class="speech">${pick(['As luzes apagaram, o celular ficou no silencioso e o resto… fica entre vocês dois.','Foi daquelas noites que ninguém dormiu direito.','Ninguém viu mais ninguém até de manhã.','Foi intenso. Ficou aquele silêncio bom depois.'])}</div>`,choices:[{t:'😏'}]});react(ref,p,'amor','pos')}
 save();if(sheetFn&&!queue.length)openSheet(()=>T.kind==='mt'?mateSheet(p.id):T.kind==='fn'?fnSheet(p.id):personSheet(ref));render()}
function intimoBtns(ref){const T=chatTarget(ref);if(!T||T.p.dead||!['par','am','cr'].includes(T.kind))return'';const p=T.p,b=(a,t,dis)=>B(t,`intimo('${ref}','${a}')`,dis,'alt');if(T.kind==='cr'&&(p.rel||0)<60)return`<h3 class="sh3">🔥 CLIMA</h3><small>Ainda não tem intimidade pra isso (precisa de 60+).</small>`;
 return`<h3 class="sh3">🔥 INTIMIDADE</h3><div class="btns">${b('beijo','💋 Beijo demorado',once('int_'+ref+'beijo'))}${b('provocar','😏 Provocar',once('int_'+ref+'provocar'))}${T.kind==='par'&&p.liveIn?b('conchinha','🛏️ Conchinha',once('int_'+ref+'conchinha')):''}${B('❤️‍🔥 Fazer amor',`amorMenu('${ref}')`,0,'')}</div>${p.preg!=null?`<small>🤰 Grávida de ${p.preg} ${p.preg===1?'mês':'meses'}.</small>`:''}`}
function amorMenu(ref){const T=chatTarget(ref);if(!T)return;const p=T.p,who=fertil(p);showEvent({title:`❤️‍🔥 Com ${sN(p.n)}`,face:p.face,text:who?`${who==='ela'?'Ela pode':'Tu pode'} engravidar. Sem proteção a chance é real.`:'Só vocês dois.',choices:[{t:'🛡️ Com camisinha',fn:()=>intimo(ref,'amor',1)},{t:'🔥 Sem proteção',fn:()=>intimo(ref,'amor',0)},{t:'Depois'}]})}
const _ps18d=personSheet;personSheet=function(ref){if(ref==='par:'||ref==='am:')fixRel();const h=_ps18d.apply(this,arguments);if(!h)return h;const b=intimoBtns(ref);if(!b)return h;const i=h.indexOf('<h3 class="sh3">');return i>=0?h.slice(0,i)+b+h.slice(i):h+b};
// gravidez surpresa: descobre 1–2 meses depois
function monthlyPreg(prison){[s.partner,s.amante,...(s.crushes||[])].forEach(p0=>{let p=p0;if(!p||p.pregH==null)return;const el=s.month-p.pregH;if(el<1||(el<2&&Math.random()<.5))return;if(s.crushes.includes(p)){s.crushes=s.crushes.filter(x=>x!==p);if(!s.partner){s.partner={...p,rel:Math.max(55,p.rel||0),married:false,liveIn:false,m:0,stage:'namoro',_ri:0};relInit(s.partner,'par');p=s.partner;log(`💑 ${p.n} engravidou e vocês assumiram o namoro.`)}else{newAmante({...p,rel:Math.max(50,p.rel||0)});p=s.amante;p.pregH=p0.pregH;p.pregW=p0.pregW}}const amante=p===s.amante,tu=p.pregW==='tu';p.preg=el;p.pregH=null;
  showEvent({title:tu?'🤰 Tu tá grávida!':`🤰 ${sN(p.n)} tá grávida!`,face:p.face,text:`<div class="speech">${tu?'A menstruação atrasou… o teste deu positivo.':`"${pick(['Atrasou. Fiz o teste. Deu positivo.','Tu tá sentado? Eu tô grávida.','Não sei nem como te falar isso… deu positivo.'])}"`}</div>${amante&&s.partner?`<small>⚠️ Isso vai ser difícil de esconder de ${s.partner.n}.</small>`:''}`,
   choices:[{t:'🥹 Vamos ter esse bebê',fn:()=>{p.rel=clamp((p.rel||0)+10);p.mood=clamp((p.mood||50)+15);s.happy=clamp(s.happy+10);remember(p,'tu ficou feliz com a gravidez')}},{t:'😰 Não era hora…',fn:()=>{p.rel=clamp((p.rel||0)-12);p.mood=clamp((p.mood||50)-15);remember(p,'tu não ficou feliz com a gravidez')}}]});
  if(amante&&s.partner&&Math.random()<.5)setTimeout(()=>{if(s.amante===p&&s.partner)caught(p)},0)});
 const m=s.amante;if(m&&m.preg!=null&&m.pregH==null){m.preg++;if(m.preg>=9){m.preg=null;const k=newBaby(m.n);s.happy=clamp(s.happy+10);remember(m,`teve ${k.n} contigo`);showEvent({title:'👶 Nasceu!',face:k.face,text:`${k.n}, teu filho com ${m.n}.${s.partner?` Agora ${s.partner.n} vai saber de qualquer jeito.`:''}`,choices:[{t:'🥹'}]});log(`👶 Nasceu ${k.n}, filho com ${m.n}.`);if(s.partner&&Math.random()<.8)setTimeout(()=>{if(s.partner)caught(m)},0)}}}
const _mo18d=monthly;monthly=function(){const r=_mo18d.apply(this,arguments);try{monthlyPreg(false);fixRel()}catch(e){console.error(e)}return r};
const _pm18d=prisonMonth;prisonMonth=function(){const r=_pm18d.apply(this,arguments);try{if(s.prison)monthlyPreg(true)}catch(e){}return r};
// ---------- conversa: sem repetir, mais picante ----------
const _cc18d=chatCtx;chatCtx=function(ref,T){const p=T.p,M=mind(p);let base=_cc18d.apply(this,arguments);
 if(M.fresh&&M.fresh.used)base=base.replace(/NOVIDADE que tu soube agora[^\n]*\n?/,'');
 base=base.replace(/INTIMIDADE:[^\n]*/,['par','am','cr'].includes(T.kind)?`INTIMIDADE: vocês são adultos e ${T.kind==='par'?'namoram':T.kind==='am'?'têm um caso':'tão se pegando'}. Tu tem desejo de verdade. Se ele vier com papo safado e o clima tiver bom, tu entra com tudo: provoca, fala o que sente de saudade e vontade, elogia o corpo dele, faz charme, manda indireta bem maliciosa, chama pra casa, ameaça "tu vai ver quando chegar". Pode ser bem quente e sem vergonha, só não narra o ato sexual nem descreve partes íntimas — corta no ponto ("o resto eu te mostro pessoalmente 😏"). Se tá chateada/o, usa isso pra provocar ou cobrar. Se ele for grosso, corta o clima.`:'');
 const H=((s.chats||{})[ref]||[]).filter(m=>m.r==='n').slice(-7).map(m=>m.t);
 if(H.length)base+=`\nTUAS ÚLTIMAS FALAS (proibido repetir as mesmas ideias, cobranças, palavras de abertura ou emojis): ${H.map(x=>`"${String(x).slice(0,80)}"`).join(' | ')}`;
 const k=p._lvM&&s.month-p._lvM<=1?'Vocês ficaram juntos (intimidade) recentemente.':'';if(k)base+=`\n${k}`;
 return base};
const _cap18d=chatApply;chatApply=function(ref,T,J){_cap18d.apply(this,arguments);const M=mind(T.p);if(M.fresh)M.fresh.used=1};
const simW=(a,b)=>{const A=new Set(String(a).toLowerCase().match(/[a-zà-ú]{3,}/g)||[]),Bb=new Set(String(b).toLowerCase().match(/[a-zà-ú]{3,}/g)||[]);if(!A.size||!Bb.size)return 0;let i=0;A.forEach(w=>{if(Bb.has(w))i++});return i/Math.min(A.size,Bb.size)};
const _cs18d=chatSend;chatSend=async function(ref){await _cs18d.apply(this,arguments);const H=(s.chats||{})[ref];if(!H||!H.length)return;const L=H[H.length-1];if(L.r!=='n'||L.a)return;const prev=H.slice(0,-1).filter(m=>m.r==='n').slice(-6);
 if(!prev.some(m=>simW(m.t,L.t)>.6))return;const T=chatTarget(ref),sm=await getSample();if(!T||!sm)return;
 try{const r=await sm([{role:'user',content:chatCtx(ref,T)+`\n\nEle disse: "${(H.filter(m=>m.r==='u').slice(-1)[0]||{}).t||''}"\nTua resposta saiu repetida demais ("${L.t.slice(0,80)}"). Responde de outro jeito, novo, reagindo ao que ele disse agora. Só a fala, sem JSON.`}],{modelTier:'quick',cache:false});const t=visTxt((r&&r.text)||'');if(t&&simW(t,L.t)<.6){L.t=t.split('||')[0].trim();save();if(sheetFn)openSheet(()=>chatSheet(ref))}}catch(e){}};
// sugestões de mensagem mais vivas
const _csh18d=chatSheet;chatSheet=function(ref){let h=_csh18d.apply(this,arguments);const T=chatTarget(ref);if(T&&['par','am'].includes(T.kind)){const S=['Tô morrendo de saudade do teu beijo 😏','Hoje tu não escapa de mim','Tava pensando em tu agora','Bora sair hoje?','Desculpa por ontem'];h=h.replace(/<div class="chips chat-sug">[\s\S]*?<\/div>/,`<div class="chips chat-sug">${S.map(t=>`<button class="alt" onclick="chatSend('${ref}',${JSON.stringify(t).replace(/"/g,'&quot;')})">${t}</button>`).join('')}</div>`)}return h};

// ===== v19: FÁBRICA SEM TETO — hierarquia do fornecedor, organograma, concorrência pesada, fornecedores de insumo =====
const fmtK=v=>{const a=Math.abs(v),sg=v<0?'-':'',f=(x,d)=>x.toLocaleString('pt-BR',{maximumFractionDigits:d});return a>=1e9?`${sg}R$ ${f(a/1e9,a>=1e11?0:2)} bi`:a>=1e6?`${sg}R$ ${f(a/1e6,a>=1e8?0:1)} mi`:a>=1e4?`${sg}R$ ${f(a/1e3,0)} mil`:fmt(v)};
const fmtU=v=>v>=1e6?(v/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi':v>=1e4?Math.round(v/1e3)+' mil':Math.round(v).toLocaleString('pt-BR');
const pctS=v=>Math.round(v*100)+'%';
// ---------- hierarquia do fornecedor ----------
const FTIER=dados_faccoes.FTIER;
const ftier=()=>FTIER[fab().tier||0];
const BASED=dados_faccoes.BASED;
// ---------- níveis sem teto ----------
const lvMul=l=>l<=5?LVM[l-1]:6.5*Math.pow(1.3,l-5);
const MODS=dados_negocios.MODS;
const modLv=(k,m)=>((fab().labs[k]||{}).mod||{})[m]||0;
const modCost=(k,m)=>P(LABS[k].c*.35*Math.pow(1.75,modLv(k,m)));
const upCost=k=>{const L=fab().labs[k];return P(LABS[k].c*.8*L.lvl*Math.pow(1.22,Math.max(0,L.lvl-5)))};
const labCapX=k=>{const L=fab().labs[k];if(!L)return 0;return Math.round(LABS[k].cap*lvMul(L.lvl)*(1+.12*modLv(k,'auto'))*(1+.08*(fab().acq||0))*(1+.03*skOf('dir')))};
const labUCX=(k,pid)=>Math.round(labUC(k,pid)*(FORN[fab().forn||'nenhum']||FORN.nenhum).uc*(1-.01*skOf('quim')));
const labQX=k=>Math.min(1,labQ(k)+.02*skOf('quim')+(fab().qBonus||0)+((FORN[fab().forn||'nenhum']||{}).q||0));
const labPMX=k=>.9+(labQX(k)-.7)*.8+.04*modLv(k,'pur');
const bestPMX=pid=>{const F=fab();let m=1;for(const k in F.labs)if(F.labs[k].pid===pid)m=Math.max(m,labPMX(k));return m};
const bestG=()=>liveGangs().filter(x=>s.gangRel[x]>-40&&x!==s.member).sort((a,b)=>s.gangRel[b]-s.gangRel[a])[0]||s.member||null;
const atacX=pid=>Math.round(atac(pid,bestG())/bestPM(pid)*bestPMX(pid)*(1+(typeof bfx==='function'?bfx('neg'):0)));
// ---------- fornecedores de insumo ----------
const FORN={nenhum:{n:'🛒 Compra picada',d:'Material no preço cheio, sem risco extra.',uc:1,q:0,risk:0,fee:0,t:0},
 pyg:{n:'🇵🇾 Atravessador do Paraguai',d:'-15% no material. De vez em quando a PRF segura a carreta.',uc:.85,q:0,risk:.05,fee:30000,t:0},
 quim:{n:'🏭 Distribuidora química de fachada',d:'-25% no material e qualidade melhor. Precisa ter 2+ empresas.',uc:.75,q:.03,risk:.02,fee:90000,t:1,req:()=>(s.emp||[]).length>=2||hasFach()},
 bol:{n:'🇧🇴 Conexão direta com a Bolívia',d:'-35% no material e pureza alta. Risco de apreensão maior.',uc:.65,q:.05,risk:.06,fee:300000,t:3},
 imp:{n:'🚢 Importação pelo porto',d:'-45% no material e o melhor insumo. Precisa de esquema no porto.',uc:.55,q:.06,risk:.035,fee:900000,t:4}};
function setForn(k){const F=fab(),N=FORN[k];if(!N)return;if((F.tier||0)<N.t)return toast(`Precisa ser ${FTIER[N.t].n}`);if(N.req&&!N.req())return toast('Precisa ter 2 empresas de fachada');F.forn=k;log(`🧪 Novo fornecedor de insumo: ${N.n}.`);save();render()}
// ---------- organograma ----------
const POSTS=dados_faccoes.POSTS;
const skOf=p=>{const F=s&&s.fab;const x=F&&F.org&&F.org[p];return x?x.sk:0};
function mkStaff(post){const g=Math.random()<.75?'m':'f',n=pick(g==='m'?MN:FN),t=(fab().tier||0),sk=clamp(ri(2,7)+Math.round(rnd(0,t*.6)),1,10);
 return{id:'fo'+s.uid++,post,n:`${n} ${pick(g==='m'?APEL:APELF)}`,g,age:ri(24,58),face:mkFace('fo'+n+Math.random(),{g,acc:Math.random()<.5?[pick(['glasses','chain','shades','tie'])]:[]}),sk,loy:ri(40,75),hon:ri(10,95),sal:P(POSTS[post].sal*(.55+sk*.12)),m:0,rel:ri(35,60),mem:[]}}
function refreshCands(){const F=fab(),T=F.tier||0,open=Object.keys(POSTS).filter(p=>POSTS[p].t<=T);F.cands=Array.from({length:Math.min(4,open.length+1)},()=>mkStaff(pick(open)))}
function hireStaff(id){const F=fab(),c=(F.cands||[]).find(x=>x.id===id);if(!c)return;F.org=F.org||{};const old=F.org[c.post];if(old)fireStaff(old.id,true);F.org[c.post]=c;F.cands=F.cands.filter(x=>x!==c);log(`${POSTS[c.post].e} ${c.n} é teu novo ${POSTS[c.post].n.toLowerCase()}.`);save();render()}
const staffBy=id=>{const O=(s.fab&&s.fab.org)||{};for(const p in O)if(O[p]&&O[p].id===id)return O[p];return null};
function fireStaff(id,quiet){const F=fab(),x=staffBy(id);if(!x)return;F.org[x.post]=null;const pos=POSTS[x.post].n.toLowerCase();
 if(x.loy<40&&x.hon<55&&Math.random()<.45){s.pol.inv=clamp(s.pol.inv+12);if(typeof contCrime==='function')contCrime('fab',10);log(`🐀 ${x.n} saiu magoado e abriu o bico sobre a fábrica.`);fabNews(`🐀 Ex-${pos} ${sN(x.n)} tá falando demais.`)}
 else if(x.loy<30&&(fab().riv||[]).length&&Math.random()<.5){const r=pick(fab().riv);r.sc*=1.12;r.intel=Math.max(r.intel||0,50);log(`🤝 ${x.n} foi trabalhar pra ${r.n}.`);fabNews(`😤 ${sN(x.n)} levou teus segredos pra ${r.n}.`)}
 else if(!quiet)log(`🚪 Demitiu ${x.n} (${pos}).`);save();if(!quiet)render()}
function staffAct(id,a){const x=staffBy(id);if(!x)return;const k='fo'+id+a;
 if(a==='aum'){x.sal=Math.round(x.sal*1.25);x.loy=clamp(x.loy+15);log(`💰 Deu aumento pra ${x.n}.`)}
 if(a==='bonus'){if(once(k))return toast('Já deu bônus esse mês');const v=x.sal*3;if(avail()<v)return toast(liso());payAny(v);mark(k);x.loy=clamp(x.loy+8);x.rel=clamp((x.rel||50)+5);log(`🎁 Bônus de ${fmt(v)} pra ${x.n}.`)}
 if(a==='inv'){if(x.hk)return;const v=P(30000);if(avail()<v)return toast(liso());payAny(v);x.hk=1;log(`🔎 Investigou ${x.n}: honestidade ${x.hon}/100.`);if(x.hon<35)fabNews(`⚠️ ${sN(x.n)} tem ficha de quem já roubou patrão.`)}
 if(a==='cobrar'){if(once(k))return;mark(k);x.loy=clamp(x.loy-6);x.sk=Math.min(10,x.sk+(Math.random()<.25?1:0));log(`🗣️ Cobrou resultado de ${x.n}.`)}
 save();openSheet(()=>staffSheet(id));render()}
function staffSheet(id){const x=staffBy(id);if(!x)return'<div class="empty">Não trabalha mais contigo.</div>';const Po=POSTS[x.post];
 return`<div class="sh-hero" style="--hc:#2b3f5a">${face(x.face,64)}<div><b>${esc(x.n)}</b><small>${Po.e} ${Po.n} · ${x.age} anos · ${x.m} meses na firma</small></div></div>
 ${typeof chatBtn==='function'?chatBtn('fo:'+x.id):''}
 <div class="kpi"><div>Habilidade<b>${'★'.repeat(Math.ceil(x.sk/2))}${'☆'.repeat(5-Math.ceil(x.sk/2))} ${x.sk}/10</b></div><div>Lealdade<b style="color:${x.loy>=60?'var(--gr)':x.loy>=35?'var(--ac)':'var(--rd)'}">${Math.round(x.loy)}</b></div><div>Honestidade<b>${x.hk?x.hon+'/100':'❓'}</b></div></div>
 <small style="display:block;margin:8px 0">${Po.d}. Salário ${fmt(x.sal)}/mês. ${x.loy<35?'⚠️ Tá insatisfeito: pode roubar, abrir o bico ou ir pra concorrência.':''}</small>
 <div class="btns">${B(`💰 Aumento (+25%)`,`staffAct('${id}','aum')`,0,'alt')}${B(`🎁 Bônus (${fmtK(x.sal*3)})`,`staffAct('${id}','bonus')`,once('fo'+id+'bonus'),'alt')}${B('🗣️ Cobrar resultado',`staffAct('${id}','cobrar')`,once('fo'+id+'cobrar'),'alt')}${x.hk?'':B(`🔎 Investigar (${fmtK(P(30000))})`,`staffAct('${id}','inv')`,0,'alt')}</div>
 <div class="btns" style="margin-top:8px">${B('🚪 Demitir',`fireStaff('${id}');closeSheet()`,0,'red')}</div>`}
function orgMonth(R){const F=fab();F.org=F.org||{};let tot=0;
 for(const p in F.org){const x=F.org[p];if(!x)continue;x.m++;x.sal=Math.round(x.sal*1.0038);tot+=x.sal;x.loy=clamp(x.loy+rnd(-2.5,2)+(typeof bfx==='function'?bfx('loy')*.5:0));
  if(x.hon<35&&x.loy<55&&Math.random()<.14){const v=Math.round(Math.max(0,R.rev)*rnd(.01,.04));if(v>0){s.cash=Math.max(0,s.cash-v);R.leak+=v;x.stole=(x.stole||0)+v;const fin=F.org.fin;if(fin&&fin!==x&&fin.hon>45&&Math.random()<.45+fin.sk*.05)showEvent({title:`🕵️ ${sN(fin.n)} pegou um ladrão`,face:x.face,text:`${x.n} (${POSTS[p].n.toLowerCase()}) tá desviando dinheiro. Já sumiram ${fmt(x.stole)}.`,choices:[{t:'🚪 Demitir',fn:()=>{x.loy=0;fireStaff(x.id,true);log(`🚪 Demitiu ${x.n} por roubo.`)}},{t:'💸 Cobrar devolução',fn:()=>{const b=Math.round(x.stole*rnd(.4,.9));s.cash+=b;x.stole=0;x.loy=clamp(x.loy-20);x.hk=1;log(`💸 ${x.n} devolveu ${fmt(b)}.`)}},{t:'🙏 Perdoar',fn:()=>{x.loy=clamp(x.loy+20);x.hon=clamp(x.hon+15);x.stole=0}}]})}}
  if(x.loy<22&&Math.random()<.12&&(F.riv||[]).length){const r=pick(F.riv);F.org[p]=null;r.sc*=1.15;r.intel=Math.max(r.intel||0,60);log(`😤 ${x.n} largou a firma e foi pra ${r.n}.`);fabNews(`😤 ${sN(x.n)} trocou de lado e foi pra ${r.n}.`)}}
 R.org=tot;if(!F.cands||!F.cands.length||Math.random()<.5)refreshCands()}
// ---------- concorrência ----------
const RIVN=dados_negocios.RIVN;
function mkRival(t){const F=fab(),used=(F.riv||[]).map(r=>r.n),free=RIVN.filter(x=>!used.includes(x)),n=free.length?pick(free):'Firma '+ri(10,99),g=Math.random()<.85?'m':'f',bn=pick(g==='m'?MN:FN),ids=Object.keys(BASED),pr=[];
 const k=ri(2,4);while(pr.length<k){const p=pick(ids);if(!pr.includes(p))pr.push(p)}
 return{id:'rv'+s.uid++,n,pr,sc:rnd(.3,.75)*(1+t*.32),agr:ri(20,80),rel:ri(-20,20),intel:0,boss:{n:`${bn} ${pick(g==='m'?APEL:APELF)}`,g,age:ri(30,60),face:mkFace('rb'+bn+Math.random(),{g,mo:pick([1,2,3]),brow:1,acc:[pick(['chain','shades','cap'])]})}}}
function rivCover(){const F=fab(),R=(F.riv||[]).filter(rvOn);if(!R.length)return;[...new Set(Object.values(F.labs).map(L=>L.pid))].forEach(p=>{let n=R.filter(r=>r.pr.includes(p)).length;const need=Math.min(2,R.length);while(n<need){const r=pick(R.filter(x=>!x.pr.includes(p)));if(!r)break;r.pr.push(p);n++}})}
const rvBy=id=>(fab().riv||[]).find(r=>r.id===id);
const rvOn=r=>!(r.down>s.month);
function myScore(p){const F=fab();let q=.7;for(const k in F.labs)if(F.labs[k].pid===p)q=Math.max(q,labQX(k));return(.6+.6*q)*(1+.05*(F.marca||0))*(1+.04*skOf('com'))*(1+(typeof statusB==='function'?statusB():0))*(F.myWar>s.month?1.35:1)*(1+.1*(F.acq||0))}
function mkInfo(p){const F=fab(),T=ftier(),D=(BASED[p]||9000)*T.mk*(F.grow||1),yS=myScore(p);let rs=0;(F.riv||[]).forEach(r=>{if(r.pr.includes(p)&&rvOn(r))rs+=r.sc*(r.cartel?.5:1)*(r.war>s.month?.8:1)});
 const pw=F.pwar&&F.pwar.until>=s.month&&F.pwar.p.includes(p)?F.pwar:null;let sh=yS/(yS+rs);if(pw&&!pw.match)sh*=.8;
 const pm=T.pm*(F.myWar>s.month?.85:1)*(pw?(pw.match?.9:1):1)*((F.riv||[]).some(r=>r.cartel&&rvOn(r)&&r.pr.includes(p))?1.1:1);
 return{D,A:D*sh,sh,price:Math.round(atacX(p)*pm),rs,yS}}
const mkF=(x,M)=>x<=M.A?x*M.price:M.price*M.A*(1+.6*Math.log(x/Math.max(1,M.A)));
function mkSell(p,q,f){const F=fab();if(!F.mkM||F.mkM.m!==s.month)F.mkM={m:s.month,q:{}};const sold=F.mkM.q[p]||0,M=mkInfo(p),v=Math.round((mkF(sold+q,M)-mkF(sold,M))*(f||1));F.mkM.q[p]=sold+q;return{v,M}}
function fabNews(t){const F=fab();F.news=F.news||[];F.news.unshift({m:s.month,t});if(F.news.length>12)F.news.length=12}
function rivalsMonth(R){const F=fab(),T=ftier();F.riv=F.riv||[];
 const miss=T.riv-F.riv.filter(rvOn).length;if(miss>0&&Math.random()<.18+.12*miss){const r=mkRival(F.tier||0);F.riv.push(r);fabNews(`🆕 ${r.n} começou a vender ${r.pr.map(p=>prod(p).e).join('')} no teu mercado.`)}
 F.riv.forEach(r=>{if(!rvOn(r))return;const ov=r.pr.some(p=>R.prod[p]||F.stock[p]);const my=ov?Math.max(...r.pr.map(p=>(F.mk&&F.mk[p]&&F.mk[p].sh)||0)):0;
  const cap=6*(1+(F.tier||0)*.4);r.sc*=1+(rnd(.008,.03)+(my>.55?.015:0))*Math.max(.1,1-r.sc/cap)+(r.boost>s.month?.04:0);if(r.war>s.month)r.sc*=.93;if(r.cartel){r.sc*=.995;r.rel=clamp(r.rel+1,-100)}});
 if(F.down0!==undefined)delete F.down0;
 const atk=F.riv.filter(r=>rvOn(r)&&!r.cartel);const prot=Math.min(.75,.05*skOf('seg')+(typeof bfx==='function'?bfx('atk'):0));
 for(const r of atk){if(Math.random()<r.agr/430*(1-prot)){rivalStrike(r);break}}
 const cr=F.riv.filter(r=>rvOn(r)&&r.cartel);for(const r of cr){if(Math.random()<.03+(r.agr>70?.03:0)){r.cartel=0;r.rel=clamp(r.rel-30,-100);r.boost=s.month+3;fabNews(`🔪 ${r.n} quebrou o acordo de preço e partiu pra cima da tua clientela.`);break}}
 F.grow=(F.grow||1)*1.004;rivCover()}
function rivalStrike(r){const F=fab(),bf=r.boss.face,labs=Object.keys(F.labs),ov=r.pr.filter(p=>Object.values(F.labs).some(L=>L.pid===p));const E=[];
 if(ov.length)E.push(()=>({title:`💸 ${r.n} derrubou o preço`,face:bf,text:`${r.boss.n} tá vendendo ${ov.map(p=>prod(p).n).join(', ')} bem mais barato pra roubar tua clientela.`,choices:[{t:'📉 Baixar o preço também (-10% por 2 meses)',fn:()=>{F.pwar={p:ov,until:s.month+2,match:1};fabNews(`📉 Tu acompanhou a guerra de preço de ${r.n}.`)}},{t:'🤷 Segurar o preço (perde 20% da fatia)',fn:()=>{F.pwar={p:ov,until:s.month+2,match:0};r.boost=s.month+2}}]}));
 if(labs.length)E.push(()=>{const k=pick(labs),L=F.labs[k];return{title:`🧨 Sabotagem no ${LABS[k].n}`,face:bf,text:`Gente da ${r.n} entrou no lab e estragou a produção. ${skOf('seg')>=6?'Teu chefe de segurança segurou parte do estrago.':''}`,choices:[{t:'😤 Anotar o nome',fn:()=>{L.sab=s.month+1;r.rel=clamp(r.rel-20,-100);fabNews(`🧨 ${r.n} sabotou o ${LABS[k].n}: produção pela metade mês que vem.`)}},{t:`🔫 Revidar agora`,lethal:1,fn:()=>{L.sab=s.month+1;rvFight(r,false)}}]}});
 if(labs.length)E.push(()=>{const k=pick(labs);return{title:`🐀 ${r.n} te caguetou`,face:bf,text:`Chegou a notícia: ${r.boss.n} passou o endereço do ${LABS[k].n} pra PF.`,choices:[{t:'😬 Ver o que dá pra fazer',fn:()=>{const L=s.fab&&s.fab.labs[k];if(L){L.warn=0;setTimeout(()=>{if(s&&s.fab&&s.fab.labs[k]&&s.fab.labs[k]===L)warnLab(k)},0)}}}]}});
 E.push(()=>{const tot=Object.values(F.stock).reduce((a,b)=>a+b,0);if(tot<100)return null;const loss=.15+Math.random()*.15;return{title:`🚚 Pegaram tua carga`,face:bf,text:`A ${r.n} interceptou um caminhão teu. Foi ${pctS(loss)} do estoque.`,choices:[{t:'😠 Engolir',fn:()=>{for(const p in F.stock){F.stock[p]=Math.floor(F.stock[p]*(1-loss));if(!F.stock[p]){delete F.stock[p];delete F.cost[p]}}r.rel=clamp(r.rel-15,-100)}}]}});
 E.push(()=>({title:`📞 ${r.boss.n} mandou recado`,face:bf,text:`"Ou tu me paga ${fmt(P(80000*(1+(F.tier||0))))} por mês de 'respeito', ou a gente vai se ver."`,choices:[{t:`💸 Pagar (${fmtK(P(80000*(1+(F.tier||0))))})`,disabled:avail()<P(80000*(1+(F.tier||0))),fn:()=>{payAny(P(80000*(1+(F.tier||0))));r.rel=clamp(r.rel+10,-100);r.agr=Math.max(10,r.agr-10)}},{t:'🔫 Ir pra cima deles',lethal:1,fn:()=>rvFight(r,false)},{t:'🙅 Ignorar',fn:()=>{r.agr=Math.min(100,r.agr+12);r.rel=clamp(r.rel-10,-100)}}]}));
 if(r.rel>=5)E.push(()=>({title:`🤝 ${r.n} quer acordo`,face:bf,text:`${r.boss.n} propõe um acordo de preço: ninguém baixa preço no produto do outro. Os dois lucram mais.`,choices:[{t:'🤝 Fechar o cartel',fn:()=>{r.cartel=1;r.rel=clamp(r.rel+15,-100);fabNews(`🤝 Acordo de preço com ${r.n}.`)}},{t:'🙅 Recusar',fn:()=>{r.rel=clamp(r.rel-8,-100)}}]}));
 const ev=pick(E.map(f=>f()).filter(Boolean));if(ev){showEvent(ev);fabNews(`⚔️ ${r.n}: ${ev.title.replace(/^\S+ /,'')}`)}}
function rvFight(r,decap){const T=fab().tier||0,n=Math.min(6,2+Math.floor(T/2));const en=Array.from({length:n},()=>({f:mkFace('rg'+Math.random(),{g:'m',mo:pick([1,2]),brow:1,acc:[pick(['cap','bandana','shades'])]}),n:`Segurança ${r.n.split(' ').slice(-1)[0]}`,hp:30+T*6,atk:[8+T,16+T*2],acc:.55}));
 if(decap)en.push({f:r.boss.face,n:r.boss.n,hp:55+T*12,atk:[10+T*2,20+T*3],acc:.6});
 sheetFn=null;startCombat({title:decap?`💀 Atentado contra ${r.boss.n}`:`⚔️ Guerra contra ${r.n}`,lethal:1,enemies:en,intro:decap?`${r.boss.n} tá numa casa de praia com a segurança dele.`:`Tu foi atrás dos homens da ${r.n}.`,
  onWin:()=>{gainRep(decap?8:4);s.heat=clamp(s.heat+(decap?15:8));if(decap){const old=r.boss.n;r.down=s.month+ri(4,8);r.sc*=.35;r.agr=95;r.rel=-100;r.cartel=0;const g=Math.random()<.85?'m':'f',bn=pick(g==='m'?MN:FN);r.boss={n:`${bn} ${pick(g==='m'?APEL:APELF)}`,g,age:ri(25,50),face:mkFace('rb'+bn+Math.random(),{g,mo:2,brow:1,acc:['chain']})};log(`💀 ${old} caiu. A ${r.n} vai ficar meses desorganizada.`);fabNews(`💀 ${r.n} perdeu o chefe. ${r.boss.n} assumiu e jurou vingança.`);feed(`💀 Chefão do tráfico encontrado morto. ${r.n} em crise.`)}else{r.sc*=.8;r.agr=Math.min(100,r.agr+10);log(`⚔️ Tu bateu de frente com a ${r.n} e eles recuaram.`)}save();render()},
  onLose:()=>{r.agr=Math.min(100,r.agr+10);r.sc*=1.05}});drawEvent()}
function rvAct(id,a){const F=fab(),r=rvBy(id);if(!r)return;const k='rv'+id+a;if(['espiar','guerra','sabotar','quimico','cartel','apagar'].includes(a)&&once(k))return toast('Já fez isso esse mês');const T=F.tier||0,cst=x=>P(x*(1+T*.8)),pay=v=>{if(avail()<v){toast(liso());return false}payAny(v);return true};
 if(a==='espiar'){if(!pay(cst(40000)))return;mark(k);r.intel=Math.min(100,(r.intel||0)+ri(25,45));log(`🕵️ Botou gente pra espionar a ${r.n}. Intel ${r.intel}%.`)}
 if(a==='guerra'){mark(k);r.war=s.month+3;F.myWar=s.month+3;r.rel=clamp(r.rel-25,-100);r.agr=Math.min(100,r.agr+8);log(`💸 Guerra de preço contra a ${r.n}: 3 meses vendendo mais barato pra roubar a clientela.`)}
 if(a==='sabotar'){if(!pay(cst(120000)))return;mark(k);const ok=Math.random()<.35+(r.intel||0)/250+skOf('seg')*.02;if(ok){r.sc*=.7;r.rel=clamp(r.rel-15,-100);log(`🧨 Sabotagem deu certo: a ${r.n} perdeu um lab.`);fabNews(`🧨 Tu derrubou um lab da ${r.n}.`)}else{r.rel=clamp(r.rel-30,-100);r.agr=Math.min(100,r.agr+15);s.heat=clamp(s.heat+8);log(`😬 A sabotagem na ${r.n} deu errado. Eles sabem que foi tu.`);if(Math.random()<.5){const id0=r.id;setTimeout(()=>{const x=s&&s.fab&&rvBy(id0);if(x)rivalStrike(x)},0)}}}
 if(a==='quimico'){if(!pay(cst(150000)))return;mark(k);if(Math.random()<.3+(r.intel||0)/300){r.sc*=.88;F.qBonus=Math.min(.1,(F.qBonus||0)+.02);log(`🧪 Roubou o químico da ${r.n}. Tua qualidade subiu.`)}else log(`🧪 O químico da ${r.n} não quis largar o patrão.`)}
 if(a==='cartel'){mark(k);if(r.rel<-10)return toast('Eles não querem nem ouvir');if(Math.random()<.25+(r.rel+100)/400+(typeof statusB==='function'?statusB():0)){r.cartel=1;r.rel=clamp(r.rel+15,-100);log(`🤝 Fechou acordo de preço com a ${r.n}.`);fabNews(`🤝 Cartel com a ${r.n}: ninguém baixa preço.`)}else{r.rel=clamp(r.rel-10,-100);log(`🙅 A ${r.n} recusou o acordo.`)}}
 if(a==='romper'){r.cartel=0;r.rel=clamp(r.rel-30,-100);log(`💥 Rompeu o acordo com a ${r.n}.`)}
 if(a==='comprar'){if(r.rel<-30)return toast('Eles nunca vão te vender');const v=rvPrice(r);if(!pay(v))return;F.riv=F.riv.filter(x=>x!==r);F.acq=(F.acq||0)+1;gainRep(6);promoAnim({e:'🏦',n:'AQUISIÇÃO'});log(`🏦 Comprou a operação da ${r.n} por ${fmtK(v)}. Produção +8% em todos os labs.`);fabNews(`🏦 Tu engoliu a ${r.n}.`);feed(`🏦 ${r.n} sai do mercado.`);sheetFn=null}
 if(a==='apagar'){mark(k);return rvFight(r,true)}
 save();if(sheetFn&&rvBy(id))openSheet(()=>rvSheet(id));render()}
function rvRev(r){const F=fab(),T=ftier();let v=0;r.pr.forEach(p=>{const D=(BASED[p]||9000)*T.mk*(F.grow||1),yS=myScore(p);let rs=0;(F.riv||[]).forEach(x=>{if(x.pr.includes(p)&&rvOn(x))rs+=x.sc*(x.cartel?.5:1)});v+=D*(r.sc/(yS+rs||1))*atacX(p)*T.pm});return v}
const rvPrice=r=>Math.round(Math.max(P(r.sc*6e6*(1+(fab().tier||0)*.9)),rvRev(r)*36)*(r.down>s.month?.5:1)*(r.rel<0?1.3:1));
function rvSheet(id){const F=fab(),r=rvBy(id);if(!r)return'<div class="empty">Essa firma não existe mais.</div>';const I=r.intel||0,T=F.tier||0,cst=x=>P(x*(1+T*.8)),b=(a,t,d,c)=>B(t,`rvAct('${id}','${a}')`,d||once('rv'+id+a),c||'alt');
 const lvl=r.sc>2.5?'🐘 Gigante':r.sc>1.5?'💪 Forte':r.sc>.8?'📦 Média':'🐣 Pequena';
 return`<div class="sh-hero" style="--hc:#5a1f2b">${face(r.boss.face,64)}<div><b>${esc(r.n)}</b><small>Chefe: ${esc(r.boss.n)} · ${lvl}${r.cartel?' · 🤝 em acordo':''}${rvOn(r)?'':' · 💀 sem comando'}</small></div></div>
 <div class="kpi"><div>Força<b>${I>=30?r.sc.toFixed(2):'❓'}</b></div><div>Agressividade<b style="color:${r.agr>65?'var(--rd)':'var(--tx)'}">${I>=55?r.agr+'/100':'❓'}</b></div><div>Relação<b style="color:${r.rel>=0?'var(--gr)':'var(--rd)'}">${Math.round(r.rel)}</b></div></div>
 <small style="display:block;margin:8px 0">Vende: ${r.pr.map(p=>`${prod(p).e} ${prod(p).n}`).join(' · ')}. 🕵️ Intel ${I}%: ${I<30?'tu quase não sabe nada deles.':I<70?'já sabe onde ficam os labs.':'tu sabe até a rotina do chefe.'}</small>
 <h3 class="sh3">⚔️ JOGO SUJO · 1X POR MÊS</h3><div class="grid-acts2">
 ${b('espiar',`🕵️ Espionar<small>${fmtK(cst(40000))} · +intel</small>`)}${b('guerra',`💸 Guerra de preço<small>3 meses: -15% de preço, rouba clientela</small>`)}
 ${b('sabotar',`🧨 Sabotar lab<small>${fmtK(cst(120000))} · ${pctS(Math.min(.95,.35+I/250+skOf('seg')*.02))} de chance</small>`)}${b('quimico',`🧪 Roubar o químico<small>${fmtK(cst(150000))} · +qualidade pra ti</small>`)}
 ${r.cartel?b('romper','💥 Romper o acordo<small>eles vão ficar putos</small>',0):b('cartel',`🤝 Propor cartel<small>+10% de preço, menos guerra</small>`)}${b('apagar',`💀 Apagar o chefe<small>combate pesado · desmonta a firma</small>`,!rvOn(r),'red')}</div>
 <h3 class="sh3">🏦 AQUISIÇÃO</h3>${A(`Comprar a operação inteira`,`${fmtK(rvPrice(r))} · some do mercado e teus labs produzem +8%${r.down>s.month?' · 💀 sem chefe: metade do preço':''}`,B('Comprar',`rvAct('${id}','comprar')`,avail()<rvPrice(r)||r.rel<-30))}`}
// ---------- mensal ----------
function fabMig(){const F=fab();if(F.v19)return;F.v19=1;F.riv=F.riv||[];F.org=F.org||{};F.news=F.news||[];F.grow=F.grow||1;F.forn=F.insumo?'pyg':'nenhum';F.insumo=false;
 for(const k in F.labs){const L=F.labs[k];L.mod=L.mod||{}}
 const cap=Object.keys(F.labs).reduce((a,k)=>a+labCapX(k),0);F.vol=F.vol||cap*12;let t=0;while(t<2&&FTIER[t+1]&&F.vol>=FTIER[t+1].vol)t++;F.tier=t;
 const n=FTIER[t].riv;while(F.riv.length<n)F.riv.push(mkRival(t));rivCover();refreshCands()}
function monthlyFab(prison){const F=s.fab;if(!F||!Object.keys(F.labs||{}).length)return;fabMig();const R={prod:{},cost:0,fix:0,rev:0,del:[],bocas:0,bocasV:0,ct:0,auto:0,econ:0,rede:0,exp:0,org:0,forn:0,leak:0,units:0};
 const FN=FORN[F.forn]||FORN.nenhum,hit=!prison&&FN.risk&&Math.random()<FN.risk*(1-.06*skOf('log'));
 for(const k in F.labs){const L=F.labs[k];L.mod=L.mod||{};if(!L.on||L.raidM===s.month)continue;const fx=(P(LABS[k].fix)*L.lvl+labSal(k))*(L.turno?1.3:1)*(1-.015*skOf('fin'));
  const q=Math.round(labCapX(k)*(prison?.7:1)*(L.turno?1.4:1)*(L.sab>=s.month?.5:1)*(hit?.5:1));if(q<1)continue;const uc=labUCX(k,L.pid);
  R.cost+=q*uc;R.fix+=fx;addFab(L.pid,q,Math.round(uc+fx/q));R.prod[L.pid]=(R.prod[L.pid]||0)+q;
  s.heat=clamp(s.heat+3*Math.log2(1+q/2500)*(1-labAdm(k)/120)*(L.turno?1.6:1)*Math.pow(.88,L.mod.emb||0))}
 if(FN.fee&&Object.keys(F.labs).length){R.forn=P(FN.fee);R.fix+=R.forn}
 if(hit){s.pol.inv=clamp(s.pol.inv+4);log(`🚧 A carga de insumo (${FN.n.replace(/^\S+ /,'')}) rodou. Produção pela metade esse mês.`);fabNews('🚧 Perdeu a carga de insumo do mês.')}
 logistica(R);R.units+=R.bocas||0;
 F.ct=F.ct.filter(c=>{if(c.until<s.month||s.deadG[c.g])return false;const have=F.stock[c.pid]||0,q=Math.min(have,c.q);if(q>0){const v=q*c.u;s.cash+=v;R.rev+=v;R.ct+=v;R.units+=q;F.stock[c.pid]-=q;if(!F.stock[c.pid]){delete F.stock[c.pid];delete F.cost[c.pid]}R.del.push(`${q}x ${prod(c.pid).n} → ${GANGS[c.g].s}`);s.gangRel[c.g]=clamp(s.gangRel[c.g]+1,-100)}if(q<c.q){s.gangRel[c.g]=clamp(s.gangRel[c.g]-3,-100);c.miss=(c.miss||0)+1;if(c.miss>=3){log(`😠 A ${GANGS[c.g].s} cancelou o contrato: entrega faltando.`);return false}}return true});
 fabExport(R);fabRede(R);fabMarket(R);orgMonth(R);
 const custo=R.cost+R.fix+R.org;payAny(custo);
 R.luc=R.rev-custo-R.leak;F.vol=(F.vol||0)+R.units;F.last=R;F.hist=F.hist||[];F.hist.push(R.luc+R.econ);if(F.hist.length>12)F.hist.shift();genFabOffers();rivalsMonth(R);
 if(Object.keys(F.labs).length)log(`🏭 Fábrica: vendeu ${fmtK(R.rev)}, custou ${fmtK(custo)}${R.bocas?`, mandou ${fmtU(R.bocas)} un. pras bocas`:''}. Lucro ${fmtK(R.luc)}.`);
 if(!prison)for(const k in F.labs){const L=F.labs[k];if(L.warn>s.month)continue;const ch=(.02+Math.min(L.lvl,15)*.005+s.pol.inv/1500)*(1-labAdm(k)/130)*Math.pow(.8,labSt(L).seg)*(L.turno?1.3:1)*Math.pow(.85,(L.mod||{}).cam||0)*(1-.05*skOf('seg'))*(1-(typeof bfx==='function'?bfx('pf'):0));if(Math.random()<ch){warnLab(k);break}}}
function fabMarket(R){const F=fab();F.mk={};if(F.autoV===false)return;const res=F.reserva||0;
 for(const p of Object.keys(F.stock)){const q=F.stock[p]-res;if(q<=0)continue;const{v,M}=mkSell(p,q);s.cash+=v;R.rev+=v;R.auto+=v;R.units+=q;F.stock[p]-=q;if(!F.stock[p]){delete F.stock[p];delete F.cost[p]}F.mk[p]={q,A:Math.round(M.A),D:Math.round(M.D),sh:M.sh,u:Math.round(v/q),pr:M.price};R.del.push(`${fmtU(q)} ${prod(p).e} no atacado`)}
 const g=bestG();if(g&&GANGS[g]&&R.auto)s.gangRel[g]=clamp(s.gangRel[g]+1,-100)}
const redeCap=lv=>lv<=3?REDE[lv]:Math.round(9000*Math.pow(1.6,lv-3));
const redeCost=lv=>P(lv<=3?REDEC[lv]:800000*Math.pow(1.7,lv-3));
function fabRede(R){const F=fab(),cap=redeCap(F.rede||0);if(!cap)return;let left=cap,v=0,n=0;for(const p of Object.keys(F.stock)){if(left<=0)break;const q=Math.min(left,F.stock[p]);v+=q*Math.round(mid(p)*.82);n+=q;left-=q;F.stock[p]-=q;if(!F.stock[p]){delete F.stock[p];delete F.cost[p]}}
 if(n){s.cash+=v;R.rev+=v;R.rede=v;R.units+=n;s.heat=clamp(s.heat+Math.log2(1+n/3000)*2);R.del.push(`${fmtU(n)} un. na rede de revenda`)}}
const expOk=()=>(fab().tier||0)>=3||(s.rep>=75&&fab().frota);
const expRisk=()=>.1*(perk('portuario')?.4:1)*(1-.06*skOf('log'))*(1-(typeof bfx==='function'?bfx('exp'):0));
function fabExport(R){const F=fab();if(F.exp&&F.exp.pend){const e=F.exp,have=F.stock[e.pid]||0,q=Math.min(have,e.q);if(q<1){F.exp=null;log('🚢 Não tinha produto pra encher o contêiner. A exportação caiu.')}else{e.q=q;e.pend=false;e.at=s.month+1;F.stock[e.pid]-=q;if(!F.stock[e.pid]){delete F.stock[e.pid];delete F.cost[e.pid]}log(`🚢 Contêiner com ${fmtU(q)}x ${prod(e.pid).n} saiu pra ${e.dest||'Europa'}.`)}}
 if(F.exp&&!F.exp.pend&&F.exp.at===s.month){const e=F.exp;F.exp=null;if(Math.random()<expRisk()){s.pol.inv=clamp(s.pol.inv+12);log(`🚢 A Receita pegou o contêiner em Suape: perdeu ${fmtU(e.q)} un.`);feed('🚢 Apreensão recorde no Porto de Suape.');fabNews('🚢 Perdeu um contêiner de exportação.')}else{const v=e.q*e.u;s.cash+=v;R.rev+=v;R.exp=v;R.units+=e.q;log(`🚢 Exportação chegou: +${fmtK(v)}.`);gainRep(3)}}
 F.expOffer=null;const pids=Object.keys(R.prod).filter(p=>R.prod[p]>=1000);if(expOk()&&pids.length&&!F.exp&&Math.random()<.6+.05*(F.tier||0)){const p=pick(pids),t=F.tier||0;F.expOffer={pid:p,q:Math.min(Math.round(R.prod[p]*.8),ri(3,10)*1000*(1+t)),u:Math.round(atacX(p)*(1.7+.08*t)*(1+(typeof bfx==='function'?bfx('expP'):0))),dest:pick(['Portugal','Espanha','Holanda','Itália','Nigéria','Angola','França'])}}}
function acceptExp(){const F=fab(),o=F.expOffer;if(!o)return;F.exp={...o,pend:true};F.expOffer=null;s.pol.inv=clamp(s.pol.inv+4);log(`🚢 Fechou exportação: ${fmtU(o.q)}x ${prod(o.pid).n} pra ${o.dest||'Europa'}. Sai da produção do mês que vem e paga ${fmtK(o.q*o.u)} quando chegar.`);save();render()}
function genFabOffers(){const F=fab(),t=F.tier||0;F.offers=[];const pids=[...new Set(Object.keys(F.labs).map(k=>F.labs[k].pid))];if(!pids.length)return;const m=1+t*.8;
 liveGangs().filter(g=>s.gangRel[g]>-40&&g!==s.member).forEach(g=>{if(Math.random()<.75){const pid=pick(pids),q=Math.round(ri(10,30)*100*(pid==='po'?.6:1)*m);F.offers.push({id:s.uid++,g,pid,q,u:Math.round(atacX(pid)*rnd(1.05,1.35))});if(Math.random()<.35){const p2=pick(pids);F.offers.push({id:s.uid++,g,pid:p2,q:Math.round(ri(5,15)*100*(p2==='po'?.6:1)*m),u:Math.round(atacX(p2)*rnd(1.45,1.8)),urg:1})}}});
 if(s.member&&pids.length){const pid=pick(pids);F.offers.push({id:s.uid++,g:s.member,pid,q:Math.round(ri(10,25)*100*m),u:Math.round(atacX(pid)*1.1)})}}
function sellFab(pid,where){const F=fab(),q=F.stock[pid]||0;if(!q)return;
 if(where==='avulso'){const{v}=mkSell(pid,q,.9);s.cash+=v;s.heat=clamp(s.heat+Math.log2(1+v/80000));F.stock[pid]=0;F.vol=(F.vol||0)+q;log(`📦 Vendeu ${fmtU(q)}x ${prod(pid).n} avulso por ${fmtK(v)} (${fmt(Math.round(v/q))}/un).`)}
 if(where==='bocas'){if(!s.bocas.length)return toast('Sem bocas');const per=Math.floor(q/s.bocas.length),cu=F.cost[pid]||0;s.bocas.forEach(b=>{const o=b.stock[pid]||0;b.avgc[pid]=Math.round(((b.avgc[pid]||cu)*o+cu*per)/(o+per||1));b.stock[pid]=o+per});F.stock[pid]=q-per*s.bocas.length;log(`🏪 Mandou ${per*s.bocas.length}x ${prod(pid).n} pras bocas a preço de custo.`)}
 if(where==='dep'){addDep(pid,q,F.cost[pid]||0);F.stock[pid]=0;log(`📦 Mandou ${q}x ${prod(pid).n} pro depósito.`)}
 if(!F.stock[pid]){delete F.stock[pid];delete F.cost[pid]}save();render()}
// ---------- ações de upgrade ----------
function upLab(k){const F=fab(),L=F.labs[k];if(!L)return;const mx=ftier().max;if(L.lvl>=mx)return toast(`Como ${ftier().n}, teus labs vão até nível ${mx}. Sobe na hierarquia.`);const v=upCost(k);if(avail()<v)return toast(liso());payAny(v);L.lvl++;log(`🏭 ${LABS[k].n} subiu pro nível ${L.lvl} (${fmtU(labCapX(k))} un./mês).`);save();render()}
function upMod(k,m){const L=fab().labs[k];if(!L)return;L.mod=L.mod||{};if((L.mod[m]||0)>=10)return;const v=modCost(k,m);if(avail()<v)return toast(liso());payAny(v);L.mod[m]=(L.mod[m]||0)+1;log(`${MODS[m].n.split(' ')[0]} ${LABS[k].n}: ${MODS[m].n.replace(/^\S+ /,'')} nível ${L.mod[m]}.`);save();render()}
function fabUp(k){const F=fab();
 if(k==='marca'){const lv=F.marca||0,c=P(150000*(lv+1)*Math.pow(1.6,Math.max(0,lv-3)));if(avail()<c)return toast(liso());payAny(c);F.marca=lv+1;log(`🏷️ Tua marca subiu pro nível ${F.marca}: +8% no atacado.`)}
 if(k==='rede'){const lv=F.rede||0,c=redeCost(lv+1);if(avail()<c)return toast(liso());payAny(c);F.rede=lv+1;log(`🛵 Rede de revenda nível ${F.rede}: vende até ${fmtU(redeCap(F.rede))} un./mês.`)}
 save();render()}
function fabTierUp(){const F=fab(),t=F.tier||0,N=FTIER[t+1];if(!N)return;if((F.vol||0)<N.vol)return toast('Ainda falta volume vendido');const c=P(N.c);if(avail()<c)return toast(liso());payAny(c);F.tier=t+1;promoAnim({e:N.e,n:N.n});gainRep(8);log(`${N.e} Agora tu é ${N.n}! Mercado ${N.mk}x maior e labs até nível ${N.max>100?'∞':N.max}.`);feed(`${N.e} ${s.name} virou ${N.n.toLowerCase()}.`);fabNews(`${N.e} Subiu pra ${N.n}. Chegou concorrência de peso.`);
 for(let i=0;i<2;i++)F.riv.push(mkRival(F.tier));refreshCands();save();render()}
// ---------- UI ----------
let fsub='painel';
function fabTab(){const F=fab();fabMig();const segs=[['painel','📊','Painel'],['labs','🧪','Labs'],['org','🏢','Hierarquia'],['conc','⚔️','Mercado'],['vendas','🚚','Vendas']];
 return fabHero2()+`<div class="gseg">${segs.map(([k,e,t])=>`<button class="${fsub===k?'on':''}" onclick="fsub='${k}';_anim=true;render()">${e}<small>${t}</small></button>`).join('')}</div>`+(fsub==='labs'?labsTab():fsub==='org'?orgTab():fsub==='conc'?fabConcTab():fsub==='vendas'?vendasTab():painelTab())}
function fabHero2(){const F=fab(),T=ftier(),R=F.last,prodT=Object.keys(F.labs).reduce((a,k)=>a+(F.labs[k].on?labCapX(k)*(F.labs[k].turno?1.4:1):0),0),mk=F.mk||{},shs=Object.values(mk).map(x=>x.sh),sh=shs.length?shs.reduce((a,b)=>a+b,0)/shs.length:0;
 return`<div class="ghero fabh"><div class="gh-top"><span class="gh-badge">${T.e} ${T.n}</span><small>nível ${(F.tier||0)+1}/${FTIER.length}</small></div>
 <small>Lucro da fábrica no último mês</small><div class="gh-big" style="color:${R&&R.luc<0?'#ff8a8a':'#fff'}">${R?fmtK(R.luc):'—'}</div>
 <div class="gh-kpi"><div><small>Produz</small><b>${fmtU(prodT)}/mês</b></div><div><small>Fatia média</small><b>${sh?pctS(sh):'—'}</b></div><div><small>Concorrentes</small><b>${(F.riv||[]).filter(rvOn).length}</b></div><div><small>Equipe-chave</small><b>${Object.values(F.org||{}).filter(Boolean).length}/${Object.keys(POSTS).filter(p=>POSTS[p].t<=(F.tier||0)).length}</b></div></div></div>`}
function painelTab(){const F=fab(),R=F.last,H=F.hist||[],mx=Math.max(1,...H.map(Math.abs)),t=F.tier||0,N=FTIER[t+1];
 const row=(tt,v,c)=>`<div class="frow"><span>${tt}</span><b style="color:${c||'var(--tx)'}">${fmtK(v)}</b></div>`;
 let h=`<div class="card"><h3>📊 RESULTADO DO MÊS</h3>`;
 h+=R&&R.luc!=null?`${R.auto?row('🏷️ Atacado (mercado)',R.auto,'var(--gr)'):''}${R.ct?row('🤝 Contratos com facções',R.ct,'var(--gr)'):''}${R.rede?row('🛵 Rede de revenda',R.rede,'var(--gr)'):''}${R.exp?row('🚢 Exportação',R.exp,'var(--gr)'):''}${row('🧪 Material',-R.cost,'var(--rd)')}${row('🏢 Custos fixos, equipe e insumo',-R.fix,'var(--rd)')}${R.org?row('👔 Salários da diretoria',-R.org,'var(--rd)'):''}${R.leak?row('🕳️ Sumiu do caixa',-R.leak,'var(--rd)'):''}<div class="frow tot"><span>Lucro da fábrica</span><b style="color:${R.luc>=0?'var(--gr)':'var(--rd)'}">${fmtK(R.luc)}</b></div>${R.bocas?`<div class="frow"><span>🏪 Mandou pras tuas bocas</span><b>${fmtU(R.bocas)} un. (+${fmtK(R.econ)} de economia)</b></div>`:''}`:'<small>O resultado aparece depois do primeiro mês rodando.</small>';
 h+=H.length>1?`<div class="hbars">${H.map(v=>`<i style="height:${Math.max(3,Math.abs(v)/mx*100)}%;background:${v>=0?'var(--gr)':'var(--rd)'}"></i>`).join('')}</div><small>Lucro dos últimos ${H.length} meses.</small>`:'';
 h+=`</div><div class="card"><h3>🪜 HIERARQUIA DO FORNECEDOR</h3><div class="ladder3">${FTIER.map((T,i)=>`<div class="${i<t?'done':i===t?'cur':''}"><span>${T.e}</span><div><b>${T.n}</b><small>${T.d}</small></div>${i===t?'<i>VOCÊ</i>':''}</div>`).join('')}</div>`;
 if(N){const pv=Math.min(1,(F.vol||0)/N.vol);h+=`<div class="tierup"><b>Próximo: ${N.e} ${N.n}</b><div class="prog"><i style="width:${pv*100}%"></i></div><small>📦 Volume vendido: ${fmtU(F.vol||0)} de ${fmtU(N.vol)} · 💰 Investimento: ${fmtK(P(N.c))}<br>Libera: mercado ${N.mk}x maior, preço ${pctS(N.pm-1)} melhor, labs até nível ${N.max>100?'∞':N.max}. ⚠️ Chegam concorrentes maiores.</small>${B(`${N.e} Subir pra ${N.n}`,'fabTierUp()',pv<1||avail()<P(N.c))}</div>`}else h+='<small>👑 Topo da hierarquia. Agora é crescer sem teto.</small>';
 h+=`</div><div class="card"><h3>📰 O QUE ROLOU</h3>${(F.news||[]).length?F.news.slice(0,8).map(n=>`<div class="fnews"><small>${MESES[n.m%12]}</small>${n.t}</div>`).join(''):'<small>Nada ainda.</small>'}</div>`;
 h+=`<div class="card"><h3>🤖 PILOTO AUTOMÁTICO</h3>${A(`🏪 Abastecer minhas bocas sozinho ${F.autoB!==false?'✅':''}`,'manda o que cada boca consegue vender',B(F.autoB!==false?'Desligar':'Ligar','fab().autoB=fab().autoB===false;save();render()',0,'alt'))}${A(`🏷️ Vender a sobra no atacado ${F.autoV!==false?'✅':''}`,'o que sobra depois das bocas, contratos e rede vai pro mercado',B(F.autoV!==false?'Desligar':'Ligar','fab().autoV=fab().autoV===false;save();render()',0,'alt'))}</div>`;
 return h}
function labsTab(){const F=fab(),T=ftier();let h=`<div class="card"><h3>🧪 FORNECEDOR DE INSUMO</h3><small>De onde vem a matéria-prima. Mais barato quase sempre é mais arriscado.</small>`;
 for(const k in FORN){const N=FORN[k],on=(F.forn||'nenhum')===k,lock=(F.tier||0)<N.t;h+=`<div class="fornc ${on?'on':''}"><div><b>${N.n}${on?' ✅':''}</b><small>${N.d}${N.fee?` · ${fmtK(P(N.fee))}/mês`:''}${N.risk?` · risco ${pctS(N.risk)}/mês`:''}</small></div>${on?'':B(lock?`🔒 ${FTIER[N.t].e}`:'Usar',`setForn('${k}')`,lock,'alt')}</div>`}
 h+=`</div>`;
 for(const k in LABS){const D=LABS[k],L=F.labs[k];
  if(!L){h+=`<div class="card"><h3>${D.n}</h3>${A('Montar laboratório',`${fmtK(P(D.c))} · ${D.cap} un./mês · resp. ${D.rep}+ · faz ${D.p.map(p=>prod(p).e).join('')}`,B('Montar',`buildLab('${k}')`,s.rep<D.rep||avail()<P(D.c)))}</div>`;continue}
  L.mod=L.mod||{};const q=labCapX(k),uc=labUCX(k,L.pid),fx=P(D.fix)*L.lvl+labSal(k),S=labSt(L),ad=labAdm(k),cpu=uc+Math.round(fx/q),pr=atacX(L.pid),mg=Math.round((pr-cpu)/pr*100),mx=T.max;
  h+=`<div class="card labc2 ${L.on?'':'off'}"><div class="top2"><h3>${D.n}</h3><span class="lvpill">NV ${L.lvl}</span></div>
  <div class="chips" style="margin:6px 0">${D.p.map(p=>`<button class="chipb ${L.pid===p?'on':''}" onclick="setLabP('${k}','${p}')">${prod(p).e} ${prod(p).n}</button>`).join('')}</div>
  <div class="kpi"><div>Produz<b>${fmtU(L.turno?q*1.4:q)}/mês</b></div><div>Custo/un<b>${fmt(cpu)}</b></div><div>Margem<b style="color:${mg>=40?'var(--gr)':mg>=15?'var(--ac)':'var(--rd)'}">${mg}%</b></div></div>
  <div class="kpi"><div>Qualidade<b>${stars(labQX(k))}</b></div><div>Administração<b style="color:${ad>=70?'var(--gr)':ad>=40?'var(--ac)':'var(--rd)'}">${ad}/100</b></div><div>Atacado<b>${fmt(pr)}</b></div></div>
  <h3 class="sh3">🔧 MÓDULOS</h3><div class="mods">${Object.keys(MODS).map(m=>{const lv=L.mod[m]||0;return`<button class="modb" ${lv>=10||avail()<modCost(k,m)?'disabled':''} onclick="upMod('${k}','${m}')"><b>${MODS[m].n} ${lv}/10</b><small>${MODS[m].d}</small><i>${lv>=10?'✅ máximo':fmtK(modCost(k,m))}</i></button>`}).join('')}</div>
  <h3 class="sh3">👷 EQUIPE DO LAB</h3><div class="staff">${Object.keys(LSTAFF).map(r=>`<div><span>${LSTAFF[r].n} ×${S[r]}</span><small>${LSTAFF[r].d} · ${fmt(P(LSTAFF[r].sal))}/mês</small><div class="row">${B('+',`labHire('${k}','${r}')`,S[r]>=LSTAFF[r].max,'alt')}${B('−',`labFire('${k}','${r}')`,!S[r],'alt')}</div></div>`).join('')}</div>
  <div class="btns" style="margin-top:8px">${L.lvl<mx?B(`⬆️ Nível ${L.lvl+1} · ${fmtK(upCost(k))} (+${pctS(lvMul(L.lvl+1)/lvMul(L.lvl)-1)})`,`upLab('${k}')`,avail()<upCost(k)):`<small>🔒 Nível máximo como ${T.n}. Sobe na hierarquia pra passar do ${mx}.</small>`}${L.seg?'':B(`🛡️ Segurança (${fmtK(P(D.c*.25))})`,`segLab('${k}')`,avail()<P(D.c*.25),'alt')}${B(L.on?'⏸️ Parar':'▶️ Ligar',`toggleLab('${k}')`,0,'alt')}${B(L.turno?'☀️ Turno normal':'🌙 Turno extra',`turno('${k}')`,0,'alt')}</div>${L.sab>=s.month?'<small style="color:var(--rd)">🧨 Sabotado: produção pela metade esse mês.</small>':''}</div>`}
 return h}
function orgTab(){const F=fab(),t=F.tier||0,O=F.org||{};const nd=p=>{const x=O[p],Po=POSTS[p];if(Po.t>t)return`<div class="onode lock"><span>${Po.e}</span><b>${Po.n}</b><small>🔒 ${FTIER[Po.t].n}</small></div>`;if(!x)return`<div class="onode vago"><span>${Po.e}</span><b>${Po.n}</b><small>vago</small></div>`;return`<div class="onode ${x.loy<35?'bad':''}" onclick="openSheet(()=>staffSheet('${x.id}'))">${face(x.face,34)}<b>${esc(sN(x.n))}</b><small>${Po.e} ${Po.n.split(' ')[0]} · ★${x.sk}</small></div>`};
 const labsN=Object.keys(F.labs).map(k=>{const S=labSt(F.labs[k]);return`<div class="onode mini"><span>${LABS[k].n.split(' ')[0]}</span><b>${LABS[k].n.replace(/^\S+ /,'')}</b><small>${S.ger?'🧑‍💼 gerente · ':''}${S.quim} 🧑‍🔬 · ${S.seg} 🕶️</small></div>`}).join('');
 let h=`<div class="card"><h3>🏢 ORGANOGRAMA</h3><div class="otree"><div class="orow"><div class="onode boss">${face(s.face,40)}<b>${esc(s.name)}</b><small>${ftier().e} Patrão</small></div></div>
 <div class="orow">${nd('dir')}${nd('com')}${nd('fin')}</div><div class="orow">${nd('quim')}${nd('seg')}${nd('log')}</div>${labsN?`<div class="orow wrap2">${labsN}</div>`:''}</div>
 <small>Toque em alguém pra ver a ficha, dar aumento ou conversar. Gente desleal rouba, cagueta ou vai pra concorrência. Salários: ${fmtK(Object.values(O).filter(Boolean).reduce((a,x)=>a+x.sal,0))}/mês.</small></div>`;
 h+=`<div class="card"><h3>📋 CANDIDATOS</h3>${(F.cands||[]).map(c=>{const Po=POSTS[c.post],cur=O[c.post];return`<div class="candc">${face(c.face,40)}<div class="nb"><b>${esc(c.n)}</b><small>${Po.e} ${Po.n} · habilidade ${c.sk}/10 · ${fmtK(c.sal)}/mês${cur?` · substitui ${sN(cur.n)} (★${cur.sk})`:''}</small><small>${Po.d}</small></div>${B('Contratar',`hireStaff('${c.id}')`,0)}</div>`}).join('')||'<small>Ninguém procurando trampo esse mês.</small>'}<div style="margin-top:6px">${B('🔄 Buscar outros (R$ 0)','refreshCands();save();render()',0,'alt')}</div></div>`;
 return h}
function fabConcTab(){const F=fab(),T=ftier(),pids=[...new Set([...Object.values(F.labs).map(L=>L.pid),...Object.keys(F.stock)])];
 let h=`<div class="card"><h3>📈 MERCADO · ${T.e} ${T.n.toUpperCase()}</h3><small>Cada produto tem uma demanda. Tua fatia depende da qualidade, marca, diretor comercial, status e dos concorrentes. Se tu produzir muito mais do que a tua parte, vende tudo, mas o preço despenca e pode dar prejuízo.</small><div class="mkt">`;
 pids.forEach(p=>{const M=mkInfo(p),L=(F.mk||{})[p],prodQ=Object.keys(F.labs).filter(k=>F.labs[k].pid===p).reduce((a,k)=>a+labCapX(k)*(F.labs[k].turno?1.4:1),0),over=prodQ>M.A;
  h+=`<div class="mkr"><div class="top2"><b>${prod(p).e} ${prod(p).n}</b><small>fatia ${pctS(M.sh)}</small></div><div class="shbar"><i style="width:${M.sh*100}%"></i></div><small>Demanda ${fmtU(M.D)}/mês · tua parte ${fmtU(M.A)} · tu produz ${fmtU(prodQ)} ${over?'⚠️ sobra → preço cai':'✅'} · preço ${fmt(M.price)}${L?` · vendeu a ${fmt(L.u)}/un`:''}</small></div>`});
 if(!pids.length)h+='<small>Monta um lab pra entrar no mercado.</small>';
 h+=`</div></div><div class="card"><h3>⚔️ CONCORRENTES</h3><small>Eles crescem todo mês. Quanto mais tu domina, mais eles investem pra te derrubar.</small>`;
 (F.riv||[]).forEach(r=>{const I=r.intel||0;h+=`<div class="rivc ${r.cartel?'ally':''} ${rvOn(r)?'':'down'}" onclick="openSheet(()=>rvSheet('${r.id}'))">${face(r.boss.face,42)}<div class="nb"><b>${esc(r.n)}</b><small>${r.pr.map(p=>prod(p).e).join(' ')} · ${I>=30?'força '+r.sc.toFixed(2):'força ❓'} · ${r.cartel?'🤝 acordo':r.rel<-30?'😡 inimigo':r.rel>20?'🙂 de boa':'😐 neutro'}${rvOn(r)?'':' · 💀 sem chefe'}</small></div><b class="rvpow" style="--w:${Math.min(100,r.sc/3*100)}%"></b></div>`});
 return h+'</div>'}
function vendasTab(){const F=fab();let h='';const stockQ=Object.values(F.stock).reduce((a,b)=>a+b,0);
 h+=`<div class="card"><h3>📦 ESTOQUE DA FÁBRICA · ${fmtU(stockQ)} UN.</h3>`;if(!stockQ)h+='<small>Vazio. A produção cai aqui e é vendida no fim do mês.</small>';
 for(const p in F.stock){const q=F.stock[p],cu=F.cost[p]||0,pr=atacX(p);h+=`<div class="labc"><div class="top2"><b>${prod(p).e} ${prod(p).n} · ${fmtU(q)} un.</b><small>custou ${fmt(cu)}/un</small></div><div class="btns">${B('💸 Vender avulso agora',`sellFab('${p}','avulso')`)}${B('🏪 Pras bocas',`sellFab('${p}','bocas')`,!s.bocas.length,'alt')}${B('📦 Pro depósito',`sellFab('${p}','dep')`,0,'alt')}</div></div>`}
 h+=`</div><div class="card"><h3>🤝 CONTRATOS COM FACÇÕES</h3>`;
 F.ct.forEach((c,i)=>{h+=A(`${GANGS[c.g].s} · ${fmtU(c.q)}x ${prod(c.pid).e} ${prod(c.pid).n}/mês`,`${fmt(c.u)}/un = ${fmtK(c.q*c.u)}/mês · até ${MESES[c.until%12]}${c.miss?` · ⚠️ ${c.miss} falta(s)`:''}`,B('Cancelar',`cancelCt(${i})`,0,'alt'))});if(!F.ct.length)h+='<small>Nenhum contrato fechado.</small>';
 h+=`<h3 class="sh3">📨 PROPOSTAS</h3>`;if(!F.offers.length)h+='<small>Novas propostas chegam todo mês.</small>';
 F.offers.forEach(o=>{h+=A(`${o.urg?'⚡ URGENTE · ':''}${GANGS[o.g].s} quer ${fmtU(o.q)}x ${prod(o.pid).e} ${prod(o.pid).n}/mês`,`paga ${fmt(o.u)}/un = ${fmtK(o.q*o.u)}/mês · ${o.urg?3:6} meses · fora da disputa de mercado`,B('Fechar',`acceptCt(${o.id})`))});
 const mk=F.marca||0,rd=F.rede||0,mkc=P(150000*(mk+1)*Math.pow(1.6,Math.max(0,mk-3))),o=F.expOffer;
 h+=`</div><div class="card"><h3>🚀 EXPANSÃO</h3>${A(`🏷️ Marca própria · nível ${mk}`,`cada nível +8% no atacado e +5% de fatia · próximo ${fmtK(mkc)}`,B('Investir',"fabUp('marca')",avail()<mkc))}${A(`🛵 Rede de revenda · nível ${rd}`,`vende ${fmtU(redeCap(rd))} un./mês a ~82% do preço de rua · próximo: ${fmtU(redeCap(rd+1))} por ${fmtK(redeCost(rd+1))}`,B('Expandir',"fabUp('rede')",avail()<redeCost(rd+1)))}${F.frota?'':A('🚛 Frota própria','logística quase sem risco e libera exportação',B(fmtK(P(250000)),'buyFrota()',avail()<P(250000),'alt'))}
 <h3 class="sh3">🚢 EXPORTAÇÃO</h3>${!expOk()?`<small>🔒 Precisa ser ${FTIER[3].e} ${FTIER[3].n} (ou respeito 75 + frota própria).</small>`:F.exp?`<small>🚢 ${F.exp.pend?'Contêiner sendo carregado (sai da produção desse mês)':'Contêiner a caminho'} de ${F.exp.dest||'Europa'}: ${fmtU(F.exp.q)}x ${prod(F.exp.pid).n} · ${fmtK(F.exp.q*F.exp.u)} · ${pctS(expRisk())} de risco.</small>`:o?A(`🚢 ${fmtU(o.q)}x ${prod(o.pid).e} ${prod(o.pid).n} pra ${o.dest||'Europa'}`,`${fmt(o.u)}/un = ${fmtK(o.q*o.u)} · ${pctS(expRisk())} de risco`,B('Mandar','acceptExp()')):'<small>Sem proposta esse mês. Precisa produzir 1.000+ un. de algum produto.</small>'}</div>`;
 return h+logCard()}

// ===== v19: GRANA NOVA — resumo, investimentos corrigidos, ações, startups, lavagem com vários caminhos, contador, bens com utilidade =====
const gz=()=>(Math.random()+Math.random()+Math.random()-1.5)*2;
// ---------- BENS ----------
const BENS=dados_bens_investimentos.BENS;
const BONCE=dados_bens_investimentos.BONCE;
const bn=k=>((s&&s.bens)||{})[k]||0;
function bensInit(){s.bens=s.bens||{};s.bensV=s.bensV||{};if(s.lux&&!s.luxMig){s.luxMig=1;for(const k in s.lux)if(s.lux[k])s.bens[k]=(s.bens[k]||0)+s.lux[k];s.lux={}}return s.bens}
function bfx(key){if(!s||!s.bens)return 0;let v=0;for(const X of BENS){const n=s.bens[X.k]||0;if(n&&X.ef[key])v+=X.ef[key]*(BONCE.includes(key)?1:n)}return BONCE.includes(key)?Math.min(.8,v):v}
const bemPrice=X=>Math.round(P(X.c)*(s.bensV[X.k]||1));
const bensTot=()=>{if(!s.bens)return 0;return BENS.reduce((a,X)=>a+(s.bens[X.k]||0)*bemPrice(X)*.8,0)};
const bensMt=()=>{if(!s.bens)return 0;return BENS.reduce((a,X)=>a+(s.bens[X.k]||0)*(X.mt?P(X.c)*X.mt:0),0)};
function buyBem(k,how){bensInit();const X=BENS.find(x=>x.k===k);if(!X)return;if(X.max&&bn(k)>=X.max)return toast('Já tem');const v=bemPrice(X);
 if(how==='conta'){if(s.bk.conta<v)return toast('Sem saldo na conta');s.bk.conta-=v;bkTx('out',`${X.e} ${X.n}`,v)}else{if(s.cash<v)return toast('Sem dinheiro vivo');s.cash-=v;s.heat=clamp(s.heat+Math.min(30,v/P(12000)));s.pol.inv=clamp(s.pol.inv+Math.min(10,v/P(2e6)))}
 s.bens[k]=(s.bens[k]||0)+1;gainRep(Math.min(10,X.st/3));s.happy=clamp(s.happy+Math.min(15,X.st/2));log(`${X.e} Comprou ${X.n}${how==='conta'?'':' em dinheiro vivo (chamou atenção)'}!`);if(X.st>=10)feed(`${X.e} ${s.name} apareceu com ${X.n.toLowerCase()} novo.`);save();render()}
function sellBem(k){const X=BENS.find(x=>x.k===k);if(!bn(k))return;const v=Math.round(bemPrice(X)*.8);s.bens[k]--;s.bk.conta+=v;bkTx('in',`🏷️ Venda ${X.n}`,v);log(`🏷️ Vendeu ${X.n} por ${fmtK(v)}.`);save();render()}
const STATUS=dados_bens_investimentos.STATUS;
function statusPts(){if(!s)return 0;let v=BENS.reduce((a,X)=>a+((s.bens||{})[X.k]||0)*X.st,0)+(s.house||0)*4+Math.min(40,(s.cars||[]).reduce((a,c)=>a+CARS[c.i].c/60000,0))+((s.fab&&s.fab.tier)||0)*8+Math.min(20,(s.emp||[]).length*2);return Math.round(v)}
const statusB=()=>Math.min(.25,statusPts()/1200);
const statusT=()=>{const p=statusPts();let i=0;STATUS.forEach((x,k)=>{if(p>=x[0])i=k});return i};
function monthlyBens(prison){bensInit();const mt=bensMt();if(mt){payAny(mt);s.bensMtL=mt}
 BENS.forEach(X=>{if(!bn(X.k))return;if(X.val||X.vol)s.bensV[X.k]=Math.max(.3,(s.bensV[X.k]||1)*(1+(X.val||0)+rnd(-(X.vol||0),X.vol||0)))});
 s.happy=clamp(s.happy+bfx('happy')*.6);s.heat=clamp(s.heat-bfx('heat'));s.pol.inv=clamp(s.pol.inv-bfx('inv'));
 if(!prison){if(bfx('rep'))gainRep(bfx('rep'));if(bfx('loy'))s.crew.forEach(c=>c.loy=clamp(c.loy+bfx('loy')));const sp=statusPts();if(sp>=15)s.pol.inv=clamp(s.pol.inv+Math.min(2,sp/250)*(contOn()?.6:1));if(sp>=40&&s.rep<100)gainRep(Math.min(1,sp/400))}
 if(s.partner&&bfx('parRel')){s.partner.rel=clamp(s.partner.rel+bfx('parRel'));if(s.partner.mood!=null)s.partner.mood=clamp(s.partner.mood+bfx('parRel')*2)}}
function monthlyLux(){}
const _rd19=raidEvent;raidEvent=function(){if(Math.random()<bfx('raid')){log('🐕 Os cães latiram e deu tempo de sumir com tudo antes da polícia entrar.');s.heat=clamp(s.heat+3);return}return _rd19.apply(this,arguments)};
const _ar19=arrest;arrest=function(mult,why){if(!s.prison&&Math.random()<bfx('fuga')){const how=bn('jato')&&Math.random()<.5?'🛩️ Tu decolou no jatinho':'🚁 O helicóptero te tirou do telhado';s.wanted=s.month+6;s.heat=clamp(s.heat+25);s.pol.inv=clamp(s.pol.inv+10);log(`${how} minutos antes da polícia chegar. Agora tu tá foragido.`);feed(`🚁 Fuga cinematográfica: ${s.name} escapa da polícia.`);showEvent({title:'🚁 Fugiu!',face:myFace(),text:`${how}. A polícia chegou e só achou o vento. Tu tá foragido por uns meses.`,choices:[{t:'😎'}]});return}return _ar19.apply(this,arguments)};
// ---------- INVESTIMENTOS (corrigidos) ----------
Object.assign(INVS,{ipca:{n:'🛡️ Tesouro IPCA+',d:'~1,1% ao mês · trava 36 meses',r:.011,v:0,lock:36},dolar:{n:'💵 Dólar',d:'~0,4% ao mês · oscila com o câmbio',r:.004,v:.035},ouro:{n:'🥇 Ouro',d:'~0,7% ao mês · reserva de valor',r:.007,v:.03}});
INVS.priv.d='~1,8% ao mês · precisa de R$ 1 mi (conta + investido)';
const ivLots=o=>{if(!o.lots)o.lots=o.v?[{v:o.v,u:o.lock||0}]:[];return o.lots};
const ivLockF=o=>{const L=ivLots(o),t=L.reduce((a,l)=>a+l.v,0);return t?L.filter(l=>l.u>s.month).reduce((a,l)=>a+l.v,0)/t:0};
function ivIn(k){gs();const I=INVS[k];if(I.min&&ivTot()+Math.max(0,s.bk.conta)<P(I.min))return toast(`Precisa ter ${fmt(P(I.min))} entre conta e investimentos`);
 qtyModal(`${I.n} · aplicar`,Math.floor(Math.max(0,s.bk.conta)),0,v=>{const o=s.iv[k]=s.iv[k]||{v:0,lock:0,d:0};ivLots(o);s.bk.conta-=v;o.v+=v;o.lots.push({v,u:I.lock?s.month+I.lock:0});if(I.lock)o.lock=s.month+I.lock;bkTx('out',`📈 Aplicação · ${I.n.replace(/^\S+ /,'')}`,v);log(`📈 Aplicou ${fmtK(v)} em ${I.n}${I.lock?` (esse valor trava até ${MESES[(s.month+I.lock)%12]})`:''}.`);save();render()},'Aplicar')}
function ivOut(k){gs();const I=INVS[k],o=s.iv[k];if(!o||!o.v)return;const lf=ivLockF(o),free=Math.floor(o.v*(1-lf));
 qtyModal(`${I.n} · resgatar${lf>0?` (${fmtK(free)} livre, o resto paga 3%)`:''}`,Math.floor(o.v),0,v=>{const pen=Math.round(Math.max(0,v-free)*.03),got=v-pen,L=ivLots(o),tot=L.reduce((a,l)=>a+l.v,0)||1,ratio=o.v/tot;let pv=v/ratio;
  L.sort((a,b)=>(a.u>s.month)-(b.u>s.month)||a.u-b.u);for(const l of L){if(pv<=0)break;const t=Math.min(l.v,pv);l.v-=t;pv-=t}o.lots=L.filter(l=>l.v>1);o.v-=v;if(o.v<1){o.v=0;o.lots=[];o.d=0}o.lock=Math.max(0,...o.lots.map(l=>l.u));
  s.bk.conta+=got;bkTx('in',`📉 Resgate · ${I.n.replace(/^\S+ /,'')}`,got);log(`📉 Resgatou ${fmtK(got)} de ${I.n}${pen?` (multa ${fmt(pen)})`:''}.`);save();render()},'Resgatar')}
function ivMonth(){gs();let tot=0,dv=0;for(const k in s.iv){const I=INVS[k],o=s.iv[k];if(!I||!o.v||o.v<1){o.v=Math.max(0,o.v||0);o.d=0;continue}let g=Math.round(o.v*(I.r+gz()*I.v));o.v=Math.max(0,o.v+g);if(o.lots&&o.lots.length===0)o.lots=[{v:o.v,u:0}];if(I.div){const d=Math.round(o.v*I.div);s.bk.conta+=d;dv+=d;g+=d}o.d=g;o.tot=(o.tot||0)+g;tot+=g}
 if(dv)bkTx('in','🏢 Aluguel dos fundos imobiliários',dv);stkMonth();anjoMonth();s.ivLast=tot+(s.stkLast||0)}
const ivProj=()=>{gs();let v=0;for(const k in s.iv){const I=INVS[k];if(I)v+=(s.iv[k].v||0)*Math.pow(1+I.r+(I.div||0),12)}return v};
// ações
const STK=dados_bens_investimentos.STK;
function stk(){s.stk=s.stk||{};STK.forEach(x=>{if(!s.stk[x.k])s.stk[x.k]={p:+(x.p0*(s.infl||1)).toFixed(2),n:0,pm:0,h:[]}});return s.stk}
const stkTot=()=>s&&s.stk?STK.reduce((a,x)=>a+((s.stk[x.k]||{}).n||0)*((s.stk[x.k]||{}).p||0),0):0;
function stkMonth(){const S=stk();let zM=gz()*.035;const ev=Math.random();s.mktNews='';if(ev<.025){zM=-.16;feed('📉 Crise na bolsa: Ibovespa despenca.');s.mktNews='📉 Crise: a bolsa despencou esse mês.'}else if(ev<.05){zM=.12;feed('📈 Bolsa em euforia: recorde de alta.');s.mktNews='📈 Euforia: a bolsa bateu recorde.'}let div=0,dv=0;
 STK.forEach(x=>{const o=S[x.k],v0=o.p*o.n;o.p=Math.max(.5,+(o.p*Math.exp(x.mu-x.vol*x.vol/2+zM+x.vol*.85*gz())).toFixed(2));o.h.push(o.p);if(o.h.length>24)o.h.shift();if(o.n){const d=Math.round(o.n*o.p*x.dy);div+=d;dv+=o.n*o.p-v0}});
 if(div){s.bk.conta+=div;bkTx('in','💰 Dividendos de ações',div)}s.stkLast=Math.round(dv+div)}
function stkBuy(k){const o=stk()[k],x=STK.find(y=>y.k===k),max=Math.floor(Math.max(0,s.bk.conta)/o.p);if(max<1)return toast('Sem saldo na conta');qtyModal(`${x.e} Comprar ${x.k} a ${fmt(o.p)}`,max,o.p,n=>{const v=Math.round(n*o.p);s.bk.conta-=v;o.pm=(o.pm*o.n+o.p*n)/(o.n+n);o.n+=n;bkTx('out',`📊 Compra ${x.k}`,v);log(`📊 Comprou ${n.toLocaleString('pt-BR')} ações de ${x.n} (${fmtK(v)}).`);save();render()},'Comprar')}
function stkSell(k){const o=stk()[k],x=STK.find(y=>y.k===k);if(!o.n)return;qtyModal(`${x.e} Vender ${x.k} a ${fmt(o.p)}`,o.n,o.p,n=>{const v=Math.round(n*o.p),luc=(o.p-o.pm)*n,ir=luc>0?Math.round(luc*.15):0;s.bk.conta+=v-ir;o.n-=n;if(!o.n)o.pm=0;bkTx('in',`📊 Venda ${x.k}`,v-ir);if(ir)bkTx('out','🧾 IR sobre o lucro (15%)',ir);log(`📊 Vendeu ${n.toLocaleString('pt-BR')} ${x.k} por ${fmtK(v)}${ir?` (IR ${fmt(ir)})`:''}${luc<0?` · prejuízo de ${fmtK(-luc)}`:''}.`);save();render()},'Vender')}
const spark=(h,w,hh)=>{if(!h||h.length<2)return'';const mn=Math.min(...h),mx=Math.max(...h),r=mx-mn||1,pts=h.map((v,i)=>`${(i/(h.length-1)*w).toFixed(1)},${(hh-(v-mn)/r*hh).toFixed(1)}`).join(' ');return`<svg class="spark" viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}"><polyline fill="none" stroke="${h[h.length-1]>=h[0]?'#3ddc84':'#ff4d5e'}" stroke-width="2" points="${pts}"/></svg>`};
// startups
const SUP=dados_bens_investimentos.SUP;
function anjoOffers(){s.anjoO=Array.from({length:2},()=>({id:'sp'+s.uid++,n:pick(SUP),min:P(pick([50e3,100e3,250e3,500e3,1e6,2e6])),risk:pick(['🟢 já fatura','🟡 crescendo','🔴 ideia no papel'])}))}
const anjoTot=()=>((s&&s.anjo)||[]).reduce((a,x)=>a+x.v,0);
function anjoIn(id){const o=(s.anjoO||[]).find(x=>x.id===id);if(!o)return;if(s.bk.conta<o.min)return toast(`Precisa de ${fmt(o.min)} na conta`);qtyModal(`🚀 ${o.n.replace(/^\S+ /,'')} · mínimo ${fmtK(o.min)}`,Math.floor(Math.max(0,s.bk.conta)),0,v=>{if(v<o.min)return toast(`O mínimo é ${fmt(o.min)}`);s.bk.conta-=v;const r=Math.random(),R=o.risk[0]==='🟢'?[.35,.42,.18]:o.risk[0]==='🟡'?[.5,.3,.14]:[.65,.18,.1],x=r<R[0]?rnd(0,.3):r<R[0]+R[1]?rnd(1,3):r<R[0]+R[1]+R[2]?rnd(4,10):rnd(15,40);(s.anjo=s.anjo||[]).push({n:o.n,v,m:s.month,u:s.month+ri(12,36),x});s.anjoO=s.anjoO.filter(y=>y!==o);bkTx('out','🚀 Investimento anjo',v);log(`🚀 Investiu ${fmtK(v)} na ${o.n.replace(/^\S+ /,'')}. Resultado sai em 1 a 3 anos.`);save();render()},'Investir')}
function anjoMonth(){if(!s.anjoO||Math.random()<.35)anjoOffers();s.anjo=(s.anjo||[]).filter(a=>{if(a.u>s.month)return true;const v=Math.round(a.v*a.x);s.bk.conta+=v;bkTx('in',`🚀 Saída da ${a.n.replace(/^\S+ /,'')}`,v);const t=a.x<.4?`💀 A ${a.n.replace(/^\S+ /,'')} quebrou. Sobrou ${fmtK(v)} de ${fmtK(a.v)}.`:a.x<4?`🙂 Venderam a ${a.n.replace(/^\S+ /,'')}: tu recebeu ${fmtK(v)} (${a.x.toFixed(1)}x).`:`🦄 A ${a.n.replace(/^\S+ /,'')} explodiu! Tu recebeu ${fmtK(v)} (${a.x.toFixed(0)}x o que botou).`;log(t);if(!s.prison)showEvent({title:a.x>=4?'🦄 Startup estourou!':a.x<.4?'💀 Startup quebrou':'🚀 Startup vendida',text:t,choices:[{t:a.x>=1?'🤑':'😩'}]});return false})}
// ---------- EMPRESAS (mais tipos, nível até 10) ----------
Object.assign(EMPT,{rest:{n:'Restaurante chique',e:'🍽️',c:1200000,fat:400000,mg:.2},imob:{n:'Imobiliária',e:'🏘️',c:1800000,fat:500000,mg:.2},clinica:{n:'Clínica de estética',e:'💉',c:3000000,fat:900000,mg:.22},bet:{n:'Casa de apostas',e:'🎰',c:5000000,fat:2200000,mg:.28},hotel:{n:'Hotel em Boa Viagem',e:'🏨',c:12000000,fat:3000000,mg:.2},shop:{n:'Shopping center',e:'🛍️',c:80000000,fat:15000000,mg:.18}});
const EMPLAV=dados_negocios.EMPLAV;
const empLavF=e=>EMPLAV[e.k]||.5;
const empUp=e=>P(EMPT[e.k].c*.6*e.lvl*Math.pow(1.15,Math.max(0,e.lvl-5)));
function empSet(id,f,v){const e=(s.emp||[]).find(x=>x.id===id);if(!e)return;
 if(f==='lvl'){if(e.lvl>=10)return;const c=empUp(e);if(avail()<c)return toast(liso());payAny(c);e.lvl++;log(`🏗️ Expandiu ${EMPT[e.k].n} pro nível ${e.lvl}.`)}
 else if(f==='gest'){e.gest=e.gest?0:1}else if(f==='sell'){const v=Math.round(P(EMPT[e.k].c)*(.7+.1*e.lvl));s.bk.conta+=v;bkTx('in',`🏷️ Venda ${EMPT[e.k].n}`,v);s.emp=s.emp.filter(x=>x!==e);log(`🏷️ Vendeu ${EMPT[e.k].n} por ${fmtK(v)}.`);sheetFn=null}
 else if((f==='mkt'&&MKT[v])||(f==='prc'&&PRC[v]))e[f]=v;save();render()}
function empSheet(id){const e=(s.emp||[]).find(x=>x.id===id);if(!e)return'';const T=EMPT[e.k],L=e.last,mx=Math.max(1,...e.hist.map(Math.abs)),f=empFat(e);
 return`<div class="sh-hero" style="--hc:#1f5a3a"><div style="font-size:42px">${T.e}</div><div><b>${T.n} · nv ${e.lvl}</b><small>${e.m} meses · economia ${s.econ>1.03?'🔥 aquecida':s.econ<.97?'🥶 fraca':'😐 normal'}</small></div></div>
 <div class="kpi"><div>Faturamento<b>${fmtK(L?L.rev:Math.round(f))}</b></div><div>Margem<b>${Math.round(empMg(e)*100)}%</b></div><div>Lucro<b style="color:${(L?L.luc:0)>=0?'var(--gr)':'var(--rd)'}">${fmtK(L?L.luc:0)}</b></div></div>
 <div class="hbars">${e.hist.map(v=>`<i style="height:${Math.abs(v)/mx*100}%;background:${v>=0?'var(--gr)':'var(--rd)'}"></i>`).join('')}</div><small>Lucro dos últimos meses (cai limpo na conta). Lava até ${fmtK(Math.round(f*empLavF(e)))}/mês.</small>
 <h3 class="sh3">📣 MARKETING</h3><div class="chips">${Object.keys(MKT).map(k=>`<button class="chipb ${e.mkt===k?'on':''}" onclick="empSet('${id}','mkt','${k}')">${MKT[k].n}${MKT[k].c?` · ${fmtK(Math.round(f/MKT[k].f*MKT[k].c))}/mês`:''}</button>`).join('')}</div>
 <h3 class="sh3">🏷️ PREÇO</h3><div class="chips">${Object.keys(PRC).map(k=>`<button class="chipb ${e.prc===k?'on':''}" onclick="empSet('${id}','prc','${k}')">${PRC[k].n} (${PRC[k].f>1?'+':''}${Math.round((PRC[k].f-1)*100)}% mov · ${PRC[k].m>0?'+':''}${Math.round(PRC[k].m*100)}pp)</button>`).join('')}</div>
 <h3 class="sh3">🧑‍💼 GESTÃO</h3>${A(`Gerente profissional ${e.gest?'✅':''}`,`+4pp de margem e resolve os problemas sozinho · ${fmtK(Math.round(f*.04))}/mês`,B(e.gest?'Demitir':'Contratar',`empSet('${id}','gest')`,0,'alt'))}
 ${A(`🏗️ Expandir pro nível ${e.lvl+1}`,e.lvl<10?`+40% de faturamento · ${fmtK(empUp(e))}`:'no máximo',e.lvl<10?B('Expandir',`empSet('${id}','lvl')`,avail()<empUp(e)):'')}
 <div class="btns" style="margin-top:10px">${B(`🏷️ Vender (${fmtK(Math.round(P(T.c)*(.7+.1*e.lvl)))})`,`empSet('${id}','sell')`,0,'red')}</div>`}
function empCard(){empInit();const tot=s.emp.reduce((a,e)=>a+(e.last?e.last.luc:0),0);
 let h=`<div class="ghero emph"><div class="gh-top"><span class="gh-badge">🏪 Minhas empresas</span><small>economia ${s.econ>1.03?'🔥 aquecida':s.econ<.97?'🥶 fraca':'😐 normal'}</small></div><small>Lucro limpo por mês</small><div class="gh-big">${fmtK(tot)}</div><div class="gh-kpi"><div><small>Empresas</small><b>${s.emp.length+(s.fronts||0)}</b></div><div><small>Lavam/mês</small><b>${fmtK(empLavCap())}</b></div><div><small>Valem</small><b>${fmtK(bizTot())}</b></div></div></div><div class="card">`;
 if(!s.emp.length&&!s.fronts)h+='<small>Nenhuma empresa ainda. Empresa dá lucro limpo, lava dinheiro e esfria a polícia.</small>';
 s.emp.forEach(e=>{const T=EMPT[e.k],L=e.last;h+=`<div class="empc" onclick="openSheet(()=>empSheet('${e.id}'))"><span>${T.e}</span><div class="nb"><b>${T.n} · nv ${e.lvl}${e.gest?' 🧑‍💼':''}</b><small>${L?`fatura ${fmtK(L.rev)} · margem ${Math.round(empMg(e)*100)}% · lava ${fmtK(empFat(e)*empLavF(e))}`:'abriu agora'}</small></div><b style="color:${(L?L.luc:0)>=0?'var(--gr)':'var(--rd)'}">${L?fmtK(L.luc):'—'}</b></div>`});
 h+=`</div><div class="card"><h3>➕ ABRIR EMPRESA</h3>${A(`🧽 Lava-jato (${s.fronts}/5)`,`${fmtK(P(25000))} · +${fmt(P(2000))}/mês · lava ${fmtK(P(15000))}/mês`,B('Abrir','buyFront()',s.fronts>=5||s.cash<P(25000)))}`;
 Object.keys(EMPT).sort((a,b)=>EMPT[a].c-EMPT[b].c).forEach(k=>{const T=EMPT[k];h+=A(`${T.e} ${T.n}`,`${fmtK(P(T.c))} · fatura ~${fmtK(P(T.fat))} · lucro ~${fmtK(P(T.fat*T.mg))}/mês · lava ~${fmtK(P(T.fat)*(EMPLAV[k]||.5))}${EMPLAV[k]>=1?' 🔥':''}`,`<div class="row">${B('Conta',`buyEmp('${k}','conta')`,s.bk.conta<P(T.c))}${B('Vivo',`buyEmp('${k}','cash')`,s.cash<P(T.c),'alt')}</div>`)});
 return h+'</div>'}
const _ee19=empEvent;empEvent=function(e){if(contOn()&&Math.random()<.55){log(`🧾 ${sN(s.cont.n)} resolveu a papelada da ${EMPT[e.k].n} antes de virar problema.`);return}return _ee19.apply(this,arguments)};
// ---------- LAVAGEM ----------
const contOn=()=>!!(s&&s.cont);
const empLavCap=()=>Math.round(((s.emp||[]).reduce((a,e)=>a+empFat(e)*empLavF(e),0)+(s.fronts||0)*P(15000))*(perk('contador')?1.3:1)*(contOn()?1+s.cont.sk*.08:1));
const LAVM=[
 {k:'emp',n:'🏪 Pelas empresas',d:'Mistura com o faturamento das tuas empresas.',fee:()=>Math.max(.03,lavFee('emp')-(contOn()&&s.cont.tipo!=='certinho'?.01*Math.floor(s.cont.sk/3):0)),cap:()=>empLavCap(),risk:0,req:()=>(s.emp||[]).length>0||(s.fronts||0)>0,rq:'abre uma empresa'},
 {k:'imob',n:'🏘️ Compra e venda de imóveis',d:'Compra barato no papel, vende caro.',fee:()=>.12,cap:()=>Math.round(propsTot()*.12),risk:.01,req:()=>propsTot()>0,rq:'tenha imóvel pra alugar (Investir)'},
 {k:'agro',n:'🌾 Safra da fazenda',d:'Boi e soja que nunca existiram.',fee:()=>.09,cap:()=>bn('fazenda')*P(1.5e6),risk:.015,req:()=>bn('fazenda')>0,rq:'compre uma fazenda (Bens)'},
 {k:'arte',n:'🖼️ Leilão de arte',d:'Quadro comprado por um "colecionador" amigo.',fee:()=>.15,cap:()=>bn('arte')*P(3e6),risk:.02,req:()=>bn('arte')>0,rq:'compre um quadro (Bens)'},
 {k:'clube',n:'⚽ Transferências do time',d:'Jogador vendido por 10x o valor.',fee:()=>.1,cap:()=>bn('clube')*P(12e6),risk:.02,req:()=>bn('clube')>0,rq:'compre um time (Bens)'},
 {k:'cripto',n:'₿ Cripto na mesa OTC',d:'Dinheiro vivo vira cripto e volta limpo.',fee:()=>.14,cap:()=>Math.round(P(3e6)*(1+(contOn()?s.cont.sk*.2:0))),risk:.03,req:()=>s.rep>=60,rq:'respeito 60+'},
 {k:'off',n:'🏝️ Offshore no exterior',d:'Empresa de papel num paraíso fiscal.',fee:()=>.06,cap:()=>Math.round(P(5e7)*(contOn()?s.cont.sk/5:0)),risk:.015,req:()=>contOn()&&!!s.cont.off,rq:'um contador que tope abrir offshore'},
 {k:'doleiro',n:'💱 Doleiro',d:'Qualquer valor, na hora. Caro e arriscado.',fee:()=>lavFee('doleiro'),cap:()=>Infinity,risk:.06,req:()=>true}];
const lvU=()=>{if(!s.lv||s.lv.m!==s.month)s.lv={m:s.month,u:{}};return s.lv.u};
const lavLeft2=k=>{const M=LAVM.find(x=>x.k===k);if(!M||!M.req())return 0;return Math.max(0,M.cap()-(lvU()[k]||0))};
const lavLeftAll=()=>LAVM.filter(M=>M.k!=='doleiro'&&M.req()).reduce((a,M)=>a+lavLeft2(M.k),0);
function doLav(k,v,quiet){const M=LAVM.find(x=>x.k===k);if(!M||!M.req())return 0;v=Math.floor(Math.min(v,s.cash,lavLeft2(k)));if(v<100)return 0;const fee=M.fee();s.cash-=v;let got=Math.round(v*(1-fee));lvU()[k]=(lvU()[k]||0)+v;
 if(contOn()&&['emp','off','cripto','imob'].includes(k)){const C=s.cont;C.k=Math.min(100,(C.k||0)+v/P(2e6)*3);if(C.tipo!=='certinho'&&C.greed>40){const sk=Math.round(got*C.greed/100*.03);got-=sk;C.desv=(C.desv||0)+sk}if(C.tipo==='certinho'&&k==='emp')C.sus=(C.sus||0)+v/Math.max(1,empLavCap())*14}
 s.bk.conta+=got;s.lavT=(s.lavT||0)+got;if(typeof SC==='function')SC('lav',got);s.heat=clamp(s.heat-Math.min(15,v/P(20000)));s.pol.inv=clamp(s.pol.inv-Math.min(10,v/P(50000)));bkTx('in',`🧼 Lavagem · ${M.n.replace(/^\S+ /,'')}`,got);
 const rk=M.risk*(contOn()&&s.cont.tipo!=='certinho'?Math.max(.3,1-s.cont.sk*.06):1);if(rk&&Math.random()<rk){s.pol.inv=clamp(s.pol.inv+(k==='doleiro'?25:ri(8,18)));if(typeof contCrime==='function')contCrime('lav',ri(6,14));log(k==='doleiro'?'🚨 A PF pegou o doleiro. Teu nome apareceu na lista.':`🚨 O esquema de ${M.n.replace(/^\S+ /,'').toLowerCase()} chamou atenção do COAF.`)}
 if(!quiet){log(`🧼 Lavou ${fmtK(v)} → ${fmtK(got)} limpo (${M.n.replace(/^\S+ /,'')}).`);toast(`🧼 +${fmtK(got)} limpo`)}return got}
function lavar(via){openSheet(()=>lavSheet2(via==='emp'||!via?'emp':via))}
function lavSheet2(k){const M=LAVM.find(x=>x.k===k);if(!M)return'';const left=lavLeft2(k),max=Math.floor(Math.min(s.cash,left)),fee=M.fee();
 let h=`<div class="sh-hero" style="--hc:#1f5a5a"><div style="font-size:40px">${M.n.split(' ')[0]}</div><div><b>${M.n.replace(/^\S+ /,'')}</b><small>Taxa ${pctS(fee)} · risco ${pctS(M.risk)} por operação · dinheiro vivo ${fmtK(s.cash)}${isFinite(left)?` · sobra de limite ${fmtK(left)}`:''}</small></div></div><small style="display:block;margin-bottom:8px">${M.d}</small>`;
 if(max<100)return h+`<div class="empty">${s.cash<100?'Sem dinheiro vivo pra lavar.':'Esse caminho já lavou o limite do mês.'}</div>`;
 return h+`<div class="lavopts">${[.1,.25,.5,1].map(f=>{const v=Math.floor(max*f);return`<button class="lavb" onclick="doLav('${k}',${v});openSheet(()=>lavSheet2('${k}'));render()"><small>${f===1?'Máximo':Math.round(f*100)+'%'}</small><b>${fmtK(v)}</b><i>→ ${fmtK(Math.round(v*(1-fee)))} limpo</i></button>`}).join('')}</div>`}
function autoLavar(){if(!s.autoLav||s.prison)return;let pool=Math.floor(s.cash*(s.autoLavP||.5)),tot=0,got=0;const ord=LAVM.filter(M=>M.req()&&(M.k!=='doleiro'||s.autoDol)).sort((a,b)=>a.fee()-b.fee());
 for(const M of ord){if(pool<P(1000))break;const v=Math.min(pool,lavLeft2(M.k));if(v<P(1000))continue;const g=doLav(M.k,v,true);if(g){tot+=v;got+=g;pool-=v}}if(tot)log(`🔁 Lavagem automática: ${fmtK(tot)} → ${fmtK(got)} limpo.`)}
function lavCard(){return lavTab()}
// ---------- CONTADOR ----------
const CTIPO=dados_negocios.CTIPO;
const CLUE=dados_negocios.CLUE;
const SONDA=dados_negocios.SONDA;
const CVH=dados_negocios.CVH;
function mkCont(){const g=Math.random()<.6?'m':'f',fn=pick(g==='m'?MN:FN),t=pick(['certinho','certinho','jeitoso','jeitoso','bandido']),sk=ri(3,9);
 return{id:'ct'+s.uid++,n:`${g==='m'?'Dr.':'Dra.'} ${fn} ${pick(SN2)}`,g,age:ri(28,62),face:mkFace('ct'+fn+Math.random(),{g,acc:['glasses',...(Math.random()<.5&&g==='m'?['tie']:[])]}),sk,tipo:t,hon:t==='certinho'?ri(75,98):t==='jeitoso'?ri(40,72):ri(5,38),greed:t==='bandido'?ri(35,90):t==='jeitoso'?ri(10,45):ri(0,10),sal:P(8000+sk*2500),rel:ri(40,60),disc:0,clue:0,desv:0,k:0,sus:0,m:0,off:false,mem:[],cv:pick(CVH[t])}}
function ctCands(){if(!s.contC||!s.contC.length||Math.random()<.3)s.contC=[mkCont(),mkCont(),mkCont()];return s.contC}
function ctHire(id){const c=(s.contC||[]).find(x=>x.id===id);if(!c)return;if(s.cont)ctFire(true);s.cont=c;s.contC=[];log(`🧾 Contratou ${c.n} como ${ctW(c).cont} (${fmt(c.sal)}/mês).`);save();render()}
function ctFire(quiet){const C=s.cont;if(!C)return;s.cont=null;if(C.k>35&&(C.hon>70||C.rel<35)&&Math.random()<.35+C.k/250){s.pol.inv=clamp(s.pol.inv+15);if(typeof contCrime==='function')contCrime('lav',20);log(`🐀 ${C.n} saiu sabendo demais e foi conversar com a Receita.`);feed('🧾 Contador presta depoimento sobre esquema de lavagem.')}else if(!quiet)log(`🚪 Demitiu ${C.n}.`);ctCands();save();if(!quiet)render()}
const ctW=C=>C&&C.g==='f'?{o:'a',ele:'ela',Ele:'Ela',teu:'tua',cont:'contadora',Cont:'Contadora'}:{o:'o',ele:'ele',Ele:'Ele',teu:'teu',cont:'contador',Cont:'Contador'};
function ctSay(t){const C=s.cont;if(!C)return;s.chats=s.chats||{};(s.chats['ct:']=s.chats['ct:']||[]).push({r:'n',t,m:s.month,a:1});s.unread=s.unread||{};s.unread['ct:']=(s.unread['ct:']||0)+1;if(typeof bubble==='function')bubble(C,t)}
function ctAct(a){const C=s.cont;if(!C)return;const k='ct_'+a;
 if(a==='sondar'){if(once(k))return toast('Já sondou esse mês');mark(k);C.disc=Math.min(100,C.disc+12);ctSay(pick(SONDA[C.tipo]))}
 if(a==='teste'){if(once(k))return toast('Já testou esse mês');mark(k);C.disc=Math.min(100,C.disc+28);if(C.tipo==='certinho'){C.sus+=30;C.rel=clamp(C.rel-8);ctSay(pick(['Isso aí eu não faço. Me desculpa, mas não.','Tu tá me pedindo pra lavar dinheiro? Finge que eu não ouvi.','Não, senhor. Se for assim eu prefiro sair.']))}else if(C.tipo==='jeitoso'){C.rel=clamp(C.rel+3);ctSay(pick(['Hm... dá pra fazer. Mas vai custar mais, e a gente nunca conversou isso, ok?','Faço, mas não manda isso por escrito de novo 😅']))}else{C.off=true;C.rel=clamp(C.rel+5);ctSay(pick(['Achei que tu nunca ia pedir. Já tenho a estrutura pronta.','Só isso? Pensei que era coisa grande. Considera feito.']))}}
 if(a==='off'){if(C.off)return;if(C.tipo==='certinho'){C.sus+=40;C.disc=Math.min(100,C.disc+20);ctSay('Offshore pra esconder dinheiro? Não. E vou fingir que essa conversa não existiu.')}else{const v=P(C.tipo==='bandido'?200000:500000);if(C.tipo==='jeitoso'&&C.rel<45){ctSay('Ainda não, patrão. Primeiro a gente se conhece melhor.');C.disc=Math.min(100,C.disc+10)}else{if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);C.off=true;C.disc=Math.min(100,C.disc+20);log(`🏝️ ${C.n} abriu uma offshore pra ti (${fmtK(v)}).`);ctSay(C.tipo==='bandido'?'Pronto. Ilhas Virgens. Ninguém acha.':'Feito. Mas a gente nunca falou disso, certo?')}}}
 if(a==='audit'){if(once(k))return;const v=P(80000);if(avail()<v)return toast(`Precisa de ${fmt(v)}`);payAny(v);mark(k);C.rev=1;C.disc=100;C.hk=1;
  if(C.desv>0){const d=C.desv;showEvent({title:'🔎 Auditoria',face:C.face,text:`A auditoria achou: ${C.n} desviou <b>${fmt(d)}</b> das tuas lavagens. Perfil: ${CTIPO[C.tipo].n}.`,choices:[{t:'💸 Cobrar devolução',fn:()=>{const b=Math.round(d*rnd(.5,1));s.bk.conta+=b;C.desv=0;C.rel=clamp(C.rel-20);C.greed=Math.max(0,C.greed-25);log(`💸 ${C.n} devolveu ${fmtK(b)}.`)}},{t:'🚪 Demitir',fn:()=>ctFire(true)},{t:'🙏 Deixar quieto',fn:()=>{C.desv=0;C.rel=clamp(C.rel+10);C.greed=Math.max(0,C.greed-15)}}]})}else{log(`🔎 Auditoria em ${C.n}: tudo certo. Perfil: ${CTIPO[C.tipo].n}.`);C.rel=clamp(C.rel-3)}}
 if(a==='aum'){C.sal=Math.round(C.sal*1.25);C.rel=clamp(C.rel+12);C.greed=Math.max(0,C.greed-8);log(`💰 Deu aumento pra ${C.n}.`)}
 if(a==='fire'){ctFire();closeSheet();return}
 save();openSheet(ctSheet);render()}
function contMonth(prison){if(!s.cont){ctCands();return}const C=s.cont;C.m++;C.sal=Math.round(C.sal*1.0038);payAny(C.sal);C.disc=Math.min(100,C.disc+ri(3,7));C.rel=clamp(C.rel+rnd(-1.5,1));C.sus=Math.max(0,(C.sus||0)*.85);
 const th=[25,50,75];while(C.clue<3&&C.disc>=th[C.clue]){ctSay(CLUE[C.tipo][C.clue]);C.clue++}
 if(C.disc>=100&&!C.rev){C.rev=1;if(!prison)showEvent({title:`🧾 Tu sacou ${ctW(C).teu} ${ctW(C).cont}`,face:C.face,text:`Depois de tantos meses, deu pra entender quem é ${C.n}: <b>${CTIPO[C.tipo].n}</b>.<br>${CTIPO[C.tipo].d}`,choices:[{t:'👍'}]})}
 if(C.tipo==='certinho'){const b=Math.round((s.emp||[]).reduce((a,e)=>a+(e.last?e.last.rev:0),0)*.02);if(b){s.bk.conta+=b;bkTx('in','🧾 Economia de imposto (contador)',b)}
  if(C.sus>=60&&!C.warned&&!prison){C.warned=1;C.disc=Math.max(C.disc,80);showEvent({title:`🧾 ${sN(C.n)} tá desconfiad${ctW(C).o}`,face:C.face,text:'"Patrão, tá entrando dinheiro vivo demais nas empresas e eu não tenho nota de nada. Eu preciso entender o que tá acontecendo."',choices:[{t:'🧾 Parar de lavar pelas empresas',fn:()=>{C.sus=10;s.autoLav=false}},{t:`🤐 Pagar pra ele não perguntar (${fmtK(P(150000))})`,disabled:avail()<P(150000),fn:()=>{payAny(P(150000));if(C.hon<88){C.tipo='jeitoso';C.hon-=25;C.sus=0;C.rev=0;C.disc=60;log(`🤐 ${C.n} aceitou o "agrado". Agora ele faz vista grossa.`)}else{C.sus+=25;log(`😬 ${C.n} recusou o dinheiro e ficou mais desconfiado ainda.`)}}},{t:'🚪 Demitir',fn:()=>ctFire(true)}]})}
  if(C.sus>=100){s.cont=null;ctCands();if(C.hon>85&&Math.random()<.6){s.pol.inv=clamp(s.pol.inv+20);if(typeof contCrime==='function')contCrime('lav',25);log(`🐀 ${C.n} pediu demissão e levou tuas notas pra Receita.`);feed('🧾 Contador denuncia esquema de lavagem em empresas do Recife.')}else log(`🚪 ${C.n} pediu demissão: "não quero me envolver nisso".`);return}}
 if(C.desv>P(100000)&&C.disc>=60&&!C.dh&&Math.random()<.3){C.dh=1;log('🤨 Tu percebeu que umas contas da lavagem não fecham. Algum dinheiro tá sumindo no caminho.')}
 if(C.tipo==='bandido'&&C.greed>70&&C.rel<30&&Math.random()<.025){const v=Math.round(Math.min(Math.max(0,s.bk.conta)*.03,P(5e6)));s.bk.conta-=v;s.cont=null;ctCands();log(`🏃 ${C.n} sumiu do mapa levando ${fmtK(v)} da tua conta.`);if(!prison)showEvent({title:`🏃 ${ctW(C).Cont} sumiu`,face:C.face,text:`${C.n} esvaziou uma conta tua (${fmt(v)}) e sumiu. Telefone desligado, escritório vazio.`,choices:[{t:'😡'}]})}}
function ctSheet(){const C=s.cont;if(!C)return'<div class="empty">Sem contador.</div>';const T=CTIPO[C.tipo],dl=C.disc;
 const prof=C.rev||dl>=100?T.n:dl>=75?`provavelmente ${T.n}`:dl>=40?'tu tá começando a sacar...':'❓ ainda não sabe';
 return`<div class="sh-hero" style="--hc:#2b4a5a">${face(C.face,64)}<div><b>${esc(C.n)}</b><small>🧾 ${ctW(C).teu==='tua'?'Tua':'Teu'} ${ctW(C).cont} · ${C.age} anos · ${C.m} meses contigo · ${fmt(C.sal)}/mês</small></div></div>${typeof chatBtn==='function'?chatBtn('ct:'):''}
 <div class="kpi"><div>Habilidade<b>${C.sk}/10</b></div><div>Relação<b>${Math.round(C.rel)}</b></div><div>Sabe do teu esquema<b style="color:${C.k>60?'var(--rd)':'var(--tx)'}">${Math.round(C.k)}%</b></div></div>
 <h3 class="sh3">🕵️ QUEM É ${ctW(C).Ele.toUpperCase()} DE VERDADE?</h3><div class="prog"><i style="width:${dl}%"></i></div><small>${prof}${C.hk?` · honestidade ${C.hon}/100`:''}${C.off?' · 🏝️ offshore aberta':''}</small>
 <div class="clues">${(CLUE[C.tipo].slice(0,C.clue)).map(t=>`<div>💬 "${esc(t)}"</div>`).join('')||'<small>Nenhuma pista ainda. Conversa com ${ctW(C).ele}, sonda, testa.</small>'}${C.dh?'<div>🤨 Umas contas da lavagem não fecham.</div>':''}</div>
 <h3 class="sh3">🎯 AÇÕES</h3><div class="grid-acts2">${B('🔍 Sondar<small>+pista, de graça</small>',"ctAct('sondar')",once('ct_sondar'),'alt')}${B(`🧪 Pedir pra lavar por fora<small>vê como ${ctW(C).ele} reage</small>`,"ctAct('teste')",once('ct_teste'),'alt')}${C.off?'':B(`🏝️ Pedir offshore<small>libera lavagem pesada</small>`,"ctAct('off')",0,'alt')}${B(`🔎 Auditoria externa<small>${fmtK(P(80000))} · revela tudo</small>`,"ctAct('audit')",once('ct_audit'),'alt')}${B('💰 Aumento<small>+25% · mais fiel</small>',"ctAct('aum')",0,'alt')}${B(`🚪 Demitir<small>se ${ctW(C).ele} souber muito...</small>`,"ctAct('fire')",0,'red')}</div>
 <small>Com contador: COAF tolera 3x mais depósito, fiscalização nas empresas é resolvida e as empresas lavam ${pctS(C.sk*.08)} a mais.</small>`}
// chat com contador e diretoria da fábrica
const _ct19=chatTarget;chatTarget=function(ref){const [t,id]=String(ref).split(':');if(t==='ct')return s.cont?{p:s.cont,kind:'ct'}:null;if(t==='fo'){const x=staffBy(id);return x?{p:x,kind:'fo'}:null}return _ct19.apply(this,arguments)};
const _cr19=chatRole;chatRole=function(T){if(T.kind==='ct')return`contador do jogador (cuida das empresas e do dinheiro dele, ganha ${fmt(T.p.sal)}/mês). SEGREDO SEU, que o jogador não sabe e vai descobrir aos poucos pelo teu jeito: ${CTIPO[T.p.tipo].sec}`;if(T.kind==='fo')return`${POSTS[T.p.post].n.toLowerCase()} da fábrica de drogas do jogador (ele é teu patrão, ${ftier().n.toLowerCase()}). Tua lealdade a ele: ${Math.round(T.p.loy)}/100${T.p.hon<35?'; tu rouba um pouco dele escondido e nunca admite':''}`;return _cr19.apply(this,arguments)};
const _pd19=pplDir;pplDir=function(){const L=_pd19.apply(this,arguments);if(s.cont)L.push({ref:'ct:',p:s.cont,n:s.cont.n,d:'contador do jogador'});const O=(s.fab&&s.fab.org)||{};for(const p in O)if(O[p])L.push({ref:'fo:'+O[p].id,p:O[p],n:O[p].n,d:POSTS[p].n.toLowerCase()+' da fábrica do jogador'});return L};
ARQ.ct=['o profissional frio que só fala de número','o boa-praça que conta piada de contador','o nervoso que vive com medo da Receita'];ARQ.fo=['o funcionário que quer subir','o veterano que já viu de tudo','o cara de confiança do patrão'];
// ---------- tempo ----------
function monthlyGrana(){gs();ivMonth();if(s.laranjas)payAny(P(2000)*s.laranjas);monthlyEmp();monthlyBens(false);trackTerr();autoLavar();monthlyPresos();contMonth(false);
 s.propV=(s.propV||1)*1.004;const luc=PROPS.reduce((a,p)=>a+(s.props[p.k]||0)*P(p.rent),0);s.bizLast=luc;if(luc){s.bk.conta+=luc;bkTx('in','🏘️ Aluguéis',luc)}
 const n=bizN();if(n){s.heat=clamp(s.heat-Math.min(12,n*2));s.pol.inv=clamp(s.pol.inv-Math.min(6,n))}}
function granaPrison(){gs();ivMonth();monthlyEmp();monthlyBens(true);contMonth(true);s.propV=(s.propV||1)*1.004;const luc=PROPS.reduce((a,p)=>a+(s.props[p.k]||0)*P(p.rent),0);s.bizLast=luc;if(luc){s.bk.conta+=luc;bkTx('in','🏘️ Aluguéis',luc)}}
const _pm19=prisonMonth;prisonMonth=function(){const was=!!s.prison;const r=_pm19.apply(this,arguments);try{if(was&&s.alive)granaPrison()}catch(e){console.error(e)}return r};
const _mo19=monthly;monthly=function(){const had=s.bups&&s.bups.contador;if(s.cont&&s.bups&&!had)s.bups.contador=1;try{return _mo19.apply(this,arguments)}finally{if(s&&s.bups&&!had)delete s.bups.contador}};
const _mig19=migrate;migrate=function(){_mig19.apply(this,arguments);try{if(!s)return;bensInit();stk();if(s.fab)fabMig();for(const k in (s.iv||{})){const o=s.iv[k];if(!o.v){o.v=0;o.d=0}ivLots(o)}}catch(e){console.error(e)}};
function netWorth(){let v=s.cash+s.bk.conta+s.bk.poup+s.bk.cdb+((s.bk.cx||[]).reduce((a,c)=>a+c.v,0))-(s.agi.alive?s.agi.debt:0)-s.galDebt-loanSaldo();
 v+=ivTot()+propsTot()+bizTot()+s.cars.reduce((a,c)=>a+P(CARS[c.i].c)*.7,0)+(s.houseOwned?P(HOUSES[s.house].buy)*.9:0)+s.fronts*P(20000)+val(s.inv)+val(s.stash)+s.bocas.reduce((a,b)=>a+val(b.stock),0);
 v+=bensTot()+stkTot()+anjoTot()+fabTot();return v}
const fabTot=()=>s.fab?Object.keys(s.fab.labs).reduce((a,k)=>a+P(LABS[k].c)*Math.pow(s.fab.labs[k].lvl,1.15)*.6,0):0;
// ---------- UI ----------
function granaTab(){const segs=[['resumo','📊','Resumo'],['banco','🏦','Banco'],['invest','📈','Investir'],['lavar','🧼','Lavagem'],['emp','🏪','Empresas'],['bens','💎','Bens']];if(!segs.some(x=>x[0]===gsub))gsub='resumo';
 return`<div class="gseg g6">${segs.map(([k,e,t])=>`<button class="${gsub===k?'on':''}" onclick="gsub='${k}';_anim=true;render();scrollTo(0,0)">${e}<small>${t}</small></button>`).join('')}</div>`+(gsub==='resumo'?resumoTab():gsub==='invest'?investTab():gsub==='lavar'?lavTab():gsub==='emp'?empCard():gsub==='bens'?tabBens():tabBanco())}
function resumoTab(){bensInit();const nw=netWorth(),S=(s.snap||[]).slice(-36),prev=S.length>1?S[S.length-2].n:nw,dl=nw-prev,LC=livingCost();
 const parts=[['💵 Dinheiro vivo (sujo)',Math.max(0,s.cash),'#ff9f2e'],['🏦 Banco',Math.max(0,s.bk.conta)+cxTot(),'#4da3ff'],['📈 Investido',ivTot()+stkTot()+anjoTot(),'#3ddc84'],['🏘️ Imóveis',propsTot()+(s.houseOwned?P(HOUSES[s.house].buy)*.9:0),'#b67cff'],['🏪 Empresas',bizTot()+(s.fronts||0)*P(20000),'#ffc93c'],['🏭 Fábrica',fabTot(),'#ff4d5e'],['💎 Bens e carros',bensTot()+s.cars.reduce((a,c)=>a+P(CARS[c.i].c)*.7,0),'#e9ecf3']],tot=parts.reduce((a,p)=>a+p[1],0)||1;
 const F=s.fab,inc=[['💼 Salário',s.job?jobNet():0],['🏪 Empresas',s.empLast||0],['🏘️ Aluguéis',s.bizLast||0],['📈 Investimentos',s.ivLast||0],['💹 Rendimento da conta',s.bk.yLast||0],['🏭 Fábrica',F&&F.last?F.last.luc:0],['🏪 Bocas',s.bocas.reduce((a,b)=>a+((b.last&&b.last.profit)||0),0)],['🗺️ Território',s.lastTerr||0]].filter(x=>x[1]),out=[['🍚 Custo de vida',LC.total],['💎 Manutenção dos bens',bensMt()],['🧾 Contador',s.cont?s.cont.sal:0],['📄 Parcelas',s.bk.loans.reduce((a,l)=>a+l.parc,0)]].filter(x=>x[1]),ti=inc.reduce((a,x)=>a+x[1],0),to=out.reduce((a,x)=>a+x[1],0);
 const st=statusT(),sp=statusPts(),nx=STATUS[st+1];
 let h=`<div class="ghero"><div class="gh-top"><span class="gh-badge">💰 Patrimônio</span><small>${title()}</small></div><div class="gh-big">${fmtK(nw)}</div><small style="color:${dl>=0?'#7dffb0':'#ff8a8a'}">${dl>=0?'▲':'▼'} ${fmtK(Math.abs(dl))} no último mês</small>
 ${S.length>2?`<div class="gh-chart">${spark(S.map(x=>x.n),320,60)}</div>`:''}<div class="compbar">${parts.map(p=>p[1]>0?`<i style="width:${p[1]/tot*100}%;background:${p[2]}"></i>`:'').join('')}</div></div>`;
 h+=`<div class="card"><h3>🧩 ONDE TÁ TEU DINHEIRO</h3>${parts.map(p=>`<div class="frow"><span><i class="dot" style="background:${p[2]}"></i>${p[0]}</span><b>${fmtK(p[1])} <small>${Math.round(p[1]/tot*100)}%</small></b></div>`).join('')}${s.cash>P(1e5)?`<div class="galert">⚠️ ${fmtK(s.cash)} vivo dá dor de cabeça: chama polícia e não rende. Lava na aba 🧼 Lavagem.</div>`:''}</div>`;
 h+=`<div class="card"><h3>📆 O MÊS EM NÚMEROS</h3><div class="io"><div><small>Entrou</small><b style="color:var(--gr)">${fmtK(ti)}</b></div><div><small>Saiu</small><b style="color:var(--rd)">${fmtK(to)}</b></div><div><small>Sobrou</small><b style="color:${ti-to>=0?'var(--gr)':'var(--rd)'}">${fmtK(ti-to)}</b></div></div>${inc.map(x=>`<div class="frow"><span>${x[0]}</span><b style="color:${x[1]>=0?'var(--gr)':'var(--rd)'}">${x[1]>=0?'+':''}${fmtK(x[1])}</b></div>`).join('')}${out.map(x=>`<div class="frow"><span>${x[0]}</span><b style="color:var(--rd)">-${fmtK(x[1])}</b></div>`).join('')}</div>`;
 h+=`<div class="card stcard"><h3>👑 STATUS · ${STATUS[st][1]}</h3><div class="prog"><i style="width:${nx?Math.min(100,(sp-STATUS[st][0])/(nx[0]-STATUS[st][0])*100):100}%;background:linear-gradient(90deg,#ffd75e,#ff9f2e)"></i></div><small>${sp} pontos${nx?` · próximo: ${nx[1]} com ${nx[0]}`:''}. Vem dos bens, casa, carros, empresas e da tua posição na fábrica.</small>
 <div class="stfx"><span>📈 +${pctS(statusB())} de fatia no atacado</span><span>🫡 +respeito todo mês</span><span>🚨 chama atenção: +${Math.min(2,sp/250).toFixed(1)} de investigação/mês${s.cont?' (contador reduz)':''}</span></div></div>`;
 return h}
function investTab(){gs();stk();const ivM=s.ivLast||0,tot=ivTot()+stkTot()+anjoTot(),ivG=Object.keys(s.iv).reduce((a,k)=>a+(s.iv[k].tot||0),0);
 let h=`<div class="ghero invh"><div class="gh-top"><span class="gh-badge">📈 Carteira</span><small>usa dinheiro da conta (limpo)</small></div><div class="gh-big">${fmtK(tot)}</div><div class="gh-kpi"><div><small>Rendeu no mês</small><b style="color:${ivM>=0?'#7dffb0':'#ff8a8a'}">${fmtK(ivM)}</b></div><div><small>Ganho total</small><b>${fmtK(ivG)}</b></div><div><small>Em 12 meses</small><b>${fmtK(ivProj()+stkTot()+anjoTot())}</b></div><div><small>Na conta</small><b>${fmtK(Math.max(0,s.bk.conta))}</b></div></div></div>`;
 h+=`<div class="card"><h3>🏛️ RENDA FIXA E FUNDOS</h3>${Object.keys(INVS).map(k=>{const I=INVS[k],o=s.iv[k]||{v:0},lf=o.v?ivLockF(o):0;return A(`${I.n}: ${fmtK(o.v)}`,`${I.d}${o.v&&o.d?` · último mês ${o.d>=0?'+':''}${fmtK(o.d)}`:''}${o.tot?` · total ${o.tot>=0?'+':''}${fmtK(o.tot)}`:''}${lf>0?` · 🔒 ${pctS(lf)} travado`:''}`,`<div class="row">${B('+',`ivIn('${k}')`,s.bk.conta<1)}${B('−',`ivOut('${k}')`,!o.v,'alt')}</div>`)}).join('')}<small>Aportes novos só travam o valor novo. Resgatar o que tá travado custa 3%.</small></div>`;
 h+=`<div class="card"><h3>📊 BOLSA DE VALORES</h3>${s.mktNews?`<div class="galert">${s.mktNews}</div>`:''}${STK.map(x=>{const o=s.stk[x.k],h0=o.h.length?o.h[0]:o.p,ch=(o.p/h0-1),pos=o.n*o.p,luc=o.n?(o.p-o.pm)*o.n:0;return`<div class="stkc"><div class="nb"><b>${x.e} ${x.k}</b><small>${x.n}${x.dy?` · dividendo ${(x.dy*100).toFixed(1).replace('.',',')}%/mês`:''}</small>${o.n?`<small>Tu tem ${o.n.toLocaleString('pt-BR')} · ${fmtK(pos)} · <span style="color:${luc>=0?'var(--gr)':'var(--rd)'}">${luc>=0?'+':''}${fmtK(luc)}</span></small>`:''}</div>${spark(o.h.slice(-12),70,28)}<div class="stkp"><b>${fmt(o.p)}</b><small style="color:${ch>=0?'var(--gr)':'var(--rd)'}">${ch>=0?'▲':'▼'}${Math.abs(ch*100).toFixed(1).replace('.',',')}%</small></div><div class="row">${B('Comprar',`stkBuy('${x.k}')`,s.bk.conta<o.p)}${o.n?B('Vender',`stkSell('${x.k}')`,0,'alt'):''}</div></div>`}).join('')}<small>Preço muda todo mês. Na venda com lucro paga 15% de IR.</small></div>`;
 if(!s.anjoO)anjoOffers();
 h+=`<div class="card"><h3>🚀 INVESTIDOR ANJO</h3><small>Botar grana em startup: a maioria quebra, algumas multiplicam por 10, 20, 40.</small>${(s.anjo||[]).map(a=>A(`${a.n}`,`${fmtK(a.v)} investido · resultado em ${Math.max(0,a.u-s.month)} meses`,'<small>⏳</small>')).join('')}${(s.anjoO||[]).map(o=>A(`${o.n}`,`${o.risk} · mínimo ${fmtK(o.min)}`,B('Investir',`anjoIn('${o.id}')`,s.bk.conta<o.min))).join('')}</div>`;
 h+=`<div class="card"><h3>🏘️ IMÓVEIS PRA ALUGAR</h3><small>Aluguel cai na conta todo mês e o imóvel valoriza (+${((s.propV||1)*100-100).toFixed(0)}% desde o começo). Também libera lavagem por compra e venda.</small>${PROPS.map(p=>{const n=s.props[p.k]||0,v=Math.round(P(p.c)*(s.propV||1));return A(`${p.e} ${p.n}${n?` ×${n}`:''}`,`${fmtK(v)} · aluga por ${fmt(P(p.rent))}/mês`,`<div class="row">${B('Conta',`buyProp('${p.k}','conta')`,s.bk.conta<v)}${B('Vivo',`buyProp('${p.k}','cash')`,s.cash<v,'alt')}${n?B('Vender',`sellProp('${p.k}')`,0,'alt'):''}</div>`)}).join('')}</div>`;
 return h}
function lavTab(){const left=lavLeftAll();let h=`<div class="ghero lavh"><div class="gh-top"><span class="gh-badge">🧼 Lavagem</span><small>já lavou ${fmtK(s.lavT||0)} na vida</small></div><small>Dinheiro vivo (sujo)</small><div class="gh-big">${fmtK(s.cash)}</div><div class="gh-kpi"><div><small>Dá pra lavar esse mês</small><b>${fmtK(left)}</b></div><div><small>Investigação</small><b>${Math.round(s.pol.inv)}</b></div><div><small>Óleo</small><b>${Math.round(s.heat)}</b></div></div></div>`;
 h+=`<div class="card"><h3>🧭 CAMINHOS</h3>${LAVM.map(M=>{const ok=M.req(),cap=ok?M.cap():0,lf=ok?lavLeft2(M.k):0,used=lvU()[M.k]||0;return`<div class="lavm ${ok?'':'lock'}"><div class="nb"><b>${M.n}</b><small>${M.d}</small><small>Taxa ${pctS(M.fee())} · risco ${pctS(M.risk)}${ok&&isFinite(cap)?` · limite ${fmtK(cap)}/mês`:ok?' · sem limite':''}</small>${ok&&isFinite(cap)&&cap?`<div class="prog"><i style="width:${Math.min(100,used/cap*100)}%"></i></div>`:''}</div>${ok?B('Lavar',`lavar('${M.k}')`,s.cash<100||lf<100):`<small class="lk">🔒 ${M.rq}</small>`}</div>`}).join('')}</div>`;
 h+=`<div class="card"><h3>🔁 LAVAGEM AUTOMÁTICA ${s.autoLav?'✅':''}</h3><small>Todo mês pega uma parte do teu dinheiro vivo e passa pelos caminhos mais baratos primeiro.</small><div class="row" style="margin:8px 0">${B(s.autoLav?'Desligar':'Ligar','s.autoLav=!s.autoLav;save();render()',0,s.autoLav?'alt':'')}</div><div class="chips">${[.25,.5,.75,1].map(f=>`<button class="chipb ${(s.autoLavP||.5)===f?'on':''}" onclick="s.autoLavP=${f};save();render()">${f*100}% do vivo</button>`).join('')}<button class="chipb ${s.autoDol?'on':''}" onclick="s.autoDol=!s.autoDol;save();render()">💱 usar doleiro também</button></div></div>`;
 h+=contCard();
 h+=`<div class="card"><h3>🧹 ESFRIAR A POLÍCIA</h3><small>Óleo ${Math.round(s.heat)} · Investigação ${Math.round(s.pol.inv)}${s.wanted>s.month?' · 🚨 foragido':''}</small>
  ${A('⚖️ Advogado travar o inquérito',`-40 de investigação · ${fmtK(P(15000)+Math.round(s.pol.inv*P(600)))} · 1x a cada 3 meses`,B('Contratar',"fichaAct('adv')",(s.advCD||-9)>s.month-3||s.pol.inv<5))}
  ${A('🎁 Ação social na comunidade',`-12 óleo, +respeito · ${fmtK(P(8000))}`,B('Bancar',"fichaAct('social')",once('social'),'alt'))}
  ${A('🫥 Ficar na moita esse mês','-25 óleo, -8 investigação, -humor',B('Sumir',"fichaAct('sumir')",once('sumir2'),'alt'))}</div>`;
 return h}
function contCard(){if(s.cont){const C=s.cont;return`<div class="card"><h3>🧾 ${ctW(C).teu==='tua'?'MINHA':'MEU'} ${ctW(C).cont.toUpperCase()}</h3><div class="candc" onclick="openSheet(ctSheet)">${face(C.face,44)}<div class="nb"><b>${esc(C.n)}</b><small>${C.rev||C.disc>=100?CTIPO[C.tipo].n:'perfil ❓'} · habilidade ${C.sk}/10 · ${fmtK(C.sal)}/mês</small><div class="prog" style="margin-top:4px"><i style="width:${C.disc}%"></i></div><small>Tu já sacou ${C.disc}% de quem ${ctW(C).ele} é</small></div><b>›</b></div></div>`}
 return`<div class="card"><h3>🧾 CONTRATAR CONTADOR</h3><small>Ele cuida das empresas, aumenta o quanto elas lavam, segura o COAF e resolve fiscalização. Mas tu só descobre com o tempo se ele é certinho, jeitoso ou contador do crime.</small>${ctCands().map(c=>`<div class="candc">${face(c.face,40)}<div class="nb"><b>${esc(c.n)}</b><small>${c.age} anos · habilidade ${c.sk}/10 · ${fmtK(c.sal)}/mês</small><small>📝 ${c.cv}</small></div>${B('Contratar',`ctHire('${c.id}')`)}</div>`).join('')}</div>`}
function tabBens(){bensInit();const cv=s.cars.reduce((a,c)=>a+P(CARS[c.i].c)*.7,0),cats=[...new Set(BENS.map(x=>x.cat))];
 let h=`<div class="ghero bensh"><div class="gh-top"><span class="gh-badge">💎 Bens</span><small>${STATUS[statusT()][1]} · ${statusPts()} pts</small></div><small>Valor de revenda</small><div class="gh-big">${fmtK(bensTot()+cv)}</div><div class="gh-kpi"><div><small>Manutenção</small><b>${fmtK(bensMt())}/mês</b></div><div><small>Veículos</small><b>${s.cars.length}</b></div><div><small>Imóveis</small><b>${fmtK(propsTot()+(s.houseOwned?P(HOUSES[s.house].buy)*.9:0))}</b></div></div></div>`;
 cats.forEach(c=>{h+=`<div class="card"><h3>${c.toUpperCase()}</h3>${BENS.filter(x=>x.cat===c).map(X=>{const n=bn(X.k),v=bemPrice(X),full=X.max&&n>=X.max;return`<div class="bemc ${n?'own':''}"><span class="be">${X.e}</span><div class="nb"><b>${X.n}${n>1?` ×${n}`:n?' ✅':''}</b><small class="bu">✨ ${X.u}</small><small>${fmtK(v)}${X.mt?` · manutenção ${fmtK(P(X.c)*X.mt)}/mês`:''} · +${X.st} de status${s.bensV[X.k]&&Math.abs(s.bensV[X.k]-1)>.01?` · ${s.bensV[X.k]>=1?'▲':'▼'}${Math.abs((s.bensV[X.k]-1)*100).toFixed(0)}% desde a compra`:''}</small></div><div class="col">${full?'':B('Conta',`buyBem('${X.k}','conta')`,s.bk.conta<v)}${full?'':B('Vivo',`buyBem('${X.k}','cash')`,s.cash<v,'alt')}${n?B('Vender',`sellBem('${X.k}')`,0,'alt'):''}</div></div>`}).join('')}</div>`});
 h+=`<div class="card"><h3>🚗 CONCESSIONÁRIA</h3><small>Carro aumenta a carga, ajuda a fugir e dá status.</small>`;CARS.forEach((c,i)=>h+=A(`${carPx(i,48)} ${c.n}`,`${fmtK(P(c.c))} · cabe ${c.cap} · fuga +${Math.round(c.f*100)}%`,B('Ver',`buyCar(${i})`,0)));
 h+=`</div><div class="card"><h3>🅿️ GARAGEM</h3>`;if(!s.cars.length)h+='<small>Nenhum veículo.</small>';
 s.cars.forEach((c,idx)=>{const C=CARS[c.i],fin=s.bk.loans.some(l=>l.ref===c.id);h+=`<div class="npc"><div class="hd"><b>${carPx(c.i,48)} ${C.n}${idx===s.car?' ✅':''}</b><small>${[fin?'financiado':'',c.tun?'tunado':'',c.ff?'fundo falso':'',c.bl||CARS[c.i].blind?'blindado':'',c.hot?'🔥 sem nota':''].filter(Boolean).join(' · ')}</small></div><div class="btns">${idx===s.car?'':B('Usar',`useCar(${idx})`,0)}${B(c.seg?'🛡️ Com seguro':'Seguro',`toggleSeg(${idx})`,0,'alt')}${c.tun?'':B(`🔧 Tunar ${fmtK(P(8000))}`,`carMod(${idx},'tun')`,0,'alt')}${c.ff?'':B(`🕳️ Fundo falso ${fmtK(P(5000))}`,`carMod(${idx},'ff')`,0,'alt')}${c.bl||CARS[c.i].blind?'':B(`🛡️ Blindar ${fmtK(P(70000))}`,`carMod(${idx},'bl')`,0,'alt')}${B(`Vender ${fmtK(P(C.c)*(c.hot?.35:.7))}`,`sellCar(${idx})`,fin,'alt')}</div></div>`});
 h+=`</div>`+houseCard()+`<div class="card"><h3>🏠 ONDE MORAR</h3><small>Atual: ${HOUSES[s.house].e} ${HOUSES[s.house].n}${s.houseOwned?' (próprio)':HOUSES[s.house].rent?' (alugado)':''}</small>`;
 HOUSES.forEach((H,i)=>{if(i===0){if(s.house)h+=A('🏚️ Voltar pra casa da família','Esconderijo pequeno',B('Voltar','backHome()',0,'alt'));return}h+=A(`${H.e} ${H.n}`,`${H.rent?fmt(P(H.rent))+'/mês':fmtK(P(H.buy))} · esconderijo ${H.stash} · contas ${fmt(P(H.bills))}/mês`,i===s.house?'<small>Mora aqui</small>':H.rent?B('Alugar',`moveHouse(${i},'rent')`,s.cash+s.bk.conta<P(H.rent)):B('Ver',`moveHouse(${i},'buy')`,0))});
 return h+'</div>'}
function bensTop(){return''}

// ===== v20: PIXEL ART — personagens de corpo inteiro, armas e ícones =====
const PXO='#1a1216';
const PXC=dados_arte.PXC;
const PANTS=dados_arte.PANTS;
const CAPC=dados_arte.CAPC;
const SHOEC=dados_arte.SHOEC;
const CHINC=dados_arte.CHINC;
function pxGrid(W,H){const col=new Array(W*H).fill(null),part=new Array(W*H).fill(0);const set=(x,y,c,p)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H||!c)return;col[y*W+x]=c;part[y*W+x]=p||0};
 return{W,H,col,part,set,rect:(x,y,w,h,c,p)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)set(x+i,y+j,c,p)},get:(x,y)=>x<0||y<0||x>=W||y>=H?null:col[y*W+x],pt:(x,y)=>x<0||y<0||x>=W||y>=H?-1:part[y*W+x],clear:(x,y)=>{if(x>=0&&y>=0&&x<W&&y<H){col[y*W+x]=null;part[y*W+x]=0}}}}
function pxFinish(G,noShade){const{W,H,col,part}=G,out=col.slice();
 if(!noShade)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,c=col[i],p=part[i];if(!c||p===10||p===0)continue;const d=(xx,yy)=>{const j=yy*W+xx;return xx<0||yy<0||xx>=W||yy>=H||!col[j]||(part[j]!==p&&part[j]!==10)};let v=0;if(d(x+1,y))v-=24;if(d(x-1,y))v+=14;if(d(x,y+1))v-=12;if(d(x,y-1))v+=8;if(v)out[i]=shade(c,v)}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(col[i])continue;const n=(xx,yy)=>xx>=0&&yy>=0&&xx<W&&yy<H&&col[yy*W+xx];if(n(x+1,y)||n(x-1,y)||n(x,y+1)||n(x,y-1))out[i]=PXO}
 return out}
// ---------- personagem ----------
function pxPerson(f){const G=pxGrid(32,48),{set,rect,clear}=G,r=srand('px'+JSON.stringify(f)),R=n=>Math.floor(r()*n),pk=a=>a[R(a.length)],ac=f.acc||[],has=a=>ac.includes(a),fem=f.g==='f';
 const SK=SKIN[f.sk]||SKIN[1],SKd=shade(SK,-28),HC=HAIRC[f.old?(f.hc>=5?f.hc:5+R(2)):f.hc]||HAIRC[0],HCd=shade(HC,-35),HCl=shade(HC,30),T=SHIRT[f.sh]||SHIRT[0],T2=SHIRT[(f.sh+3+R(5))%SHIRT.length],Td=shade(T,-30);
 const build=fem?pk([1,1,0]):pk([0,0,0,1,2]),x0=build===2?9:build===1?11:10,x1=build===2?22:build===1?20:21;
 const top=has('cop')?'cop':has('doc')?'jaleco':has('tie')?'social':fem?pk(['tee','cropped','hoodie','regata','vestido','jaqueta','blusa','tee']):pk(['hoodie','tee','tee','regata','time','jaqueta','polo','hoodie']);
 const bot=top==='vestido'?'vestido':top==='cop'?'farda':top==='social'?'social':fem?pk(['jeans','legging','short','saia','jeans']):pk(['jeans','preta','bermuda','bermuda','moletom','cargo']);
 const shoe=top==='cop'||top==='social'?'bota':fem?pk(['tenis','chinelo','sapatilha','tenis','bota']):pk(['tenis','tenis','chinelo','tenisPreto','tenis']);
 const PN=bot==='jeans'?PANTS[0]:bot==='preta'||bot==='legging'?PANTS[1]:bot==='moletom'?PANTS[2]:bot==='cargo'?pk([PANTS[3],PANTS[4]]):bot==='farda'?'#26334f':bot==='social'?'#2a2a33':pk(PANTS);
 const bag=!f.old&&!has('cop')&&!has('doc')&&top!=='social'&&r()<.22,tat=r()<.28,shortSl=['tee','time','polo','cropped','blusa','regata','vestido'].includes(top),bare=top==='regata';
 const hs=f.hs??0,longHair=[3,4,7].includes(hs)&&!(hs===7&&!fem&&r()<.3);
 // cabelo de trás
 if(hs===3){rect(8,9,16,19,HC,1);rect(9,28,14,2,HC,1);for(let x=9;x<23;x+=2)set(x,30,HCd,1)}
 if(hs===4){rect(22,8,3,4,HC,1);rect(23,12,3,11,HC,1);rect(24,23,2,2,HCd,1);set(22,11,pk(['#e74c3c','#f1c40f','#ff7ab6']),1)}
 if(hs===8){rect(8,10,16,9,HC,1)}
 // mochila
 if(bag){const BC=pk(['#262626','#2d3e50','#5b2c2c','#2e4a2e']);rect(x0-4,23,4,11,BC,11);rect(x1+1,24,2,8,shade(BC,-15),11)}
 // pernas
 const lx0=x0+1,lx1=x1-1;
 if(bot==='bermuda'||bot==='short'){rect(lx0,34,lx1-lx0+1,bot==='short'?3:5,PN,4);rect(lx0+1,bot==='short'?37:39,4,5,SK,4);rect(lx1-4,bot==='short'?37:39,4,5,SK,4);if(bot==='bermuda'){set(15,36,shade(PN,-30),4);set(16,36,shade(PN,-30),4)}}
 else if(bot==='saia'){rect(x0,34,x1-x0+1,4,PN,4);rect(lx0+1,38,4,6,SK,4);rect(lx1-4,38,4,6,SK,4)}
 else if(bot==='vestido'){rect(x0-1,34,x1-x0+3,6,T,2);for(let x=x0-1;x<=x1+1;x+=2)set(x,39,Td,2);rect(lx0+1,40,4,4,SK,4);rect(lx1-4,40,4,4,SK,4)}
 else{rect(lx0,34,lx1-lx0+1,10,PN,4);for(let y=37;y<44;y++){set(15,y,null);clear(15,y);clear(16,y)}if(bot==='jeans'){set(lx0+1,36,shade(PN,25),4);set(lx1-1,40,shade(PN,25),4)}if(bot==='moletom')for(let y=34;y<44;y++){set(lx0,y,'#e9e9e9',4);set(lx1,y,'#e9e9e9',4)}if(bot==='cargo'){rect(lx0,38,2,2,shade(PN,-25),4);rect(lx1-1,38,2,2,shade(PN,-25),4)}if(bot==='farda')set(lx0,36,'#c0392b',4)}
 // sapatos
 const SC=shoe==='tenisPreto'?'#1f1f1f':pk(SHOEC);
 if(shoe==='chinelo'){const CC=pk(CHINC);rect(lx0,44,5,2,SK,5);rect(lx1-4,44,5,2,SK,5);rect(lx0,46,6,1,CC,5);rect(lx1-5,46,6,1,CC,5);set(lx0+2,44,CC,5);set(lx1-2,44,CC,5)}
 else if(shoe==='bota'){const BC=pk(['#3b2414','#1d1d1d','#4a3a2a']);rect(lx0,42,5,4,BC,5);rect(lx1-4,42,5,4,BC,5);rect(lx0-1,46,6,1,shade(BC,-20),5);rect(lx1-4,46,6,1,shade(BC,-20),5)}
 else if(shoe==='sapatilha'){const CC=pk(['#e74c3c','#1d1d1d','#ff7ab6','#f4f4f4']);rect(lx0,44,5,2,SK,5);rect(lx1-4,44,5,2,SK,5);rect(lx0,45,5,2,CC,5);rect(lx1-4,45,5,2,CC,5)}
 else{rect(lx0-1,44,6,2,SC,5);rect(lx1-4,44,6,2,SC,5);rect(lx0-1,46,6,1,SC==='#f4f4f4'?'#bdbdbd':'#f0f0f0',5);rect(lx1-4,46,6,1,SC==='#f4f4f4'?'#bdbdbd':'#f0f0f0',5);const A2=pk(['#e74c3c','#2d6cdf','#1d1d1d','#27ae60','#f1c40f']);set(lx0+1,45,A2,5);set(lx1-2,45,A2,5)}
 // tronco
 const TC=top==='cop'?'#3e4f66':top==='jaleco'?'#eeeeee':top==='social'?pk(['#f2f2f2','#cfe0f5','#2a2a33']):T,TCd=shade(TC,-30);
 if(top!=='vestido'||true){rect(x0,22,x1-x0+1,12,top==='vestido'?T:TC,2);clear(x0,22);clear(x1,22)}
 if(top==='cropped'){rect(x0+1,31,x1-x0-1,3,SK,2);set(16,32,SKd,10)}
 if(top==='hoodie'){rect(12,21,8,2,TCd,2);set(14,24,'#eeeeee',10);set(14,25,'#eeeeee',10);set(17,24,'#eeeeee',10);set(17,25,'#eeeeee',10);rect(12,29,8,1,TCd,2);set(12,30,TCd,2);set(19,30,TCd,2)}
 if(top==='tee'||top==='blusa'){rect(14,22,4,1,SK,2);if(top==='blusa'){set(13,22,SK,2);set(18,22,SK,2);rect(x0,25,x1-x0+1,1,shade(TC,18),2)}else if(r()<.5){rect(14,26,4,2,T2,10)}}
 if(top==='regata'){rect(13,22,6,2,SK,2);set(14,24,SK,2);set(17,24,SK,2)}
 if(top==='time'){for(let x=x0+1;x<=x1;x+=3)for(let y=23;y<34;y++)set(x,y,T2,2);rect(13,22,6,1,T2,2);set(18,25,'#f4f4f4',10);set(19,25,'#f4f4f4',10)}
 if(top==='jaqueta'){rect(15,22,2,12,T2,2);for(let y=23;y<34;y+=2)set(16,y,'#bdbdbd',10);rect(x0,22,2,3,TCd,2);rect(x1-1,22,2,3,TCd,2)}
 if(top==='polo'){rect(13,22,6,1,shade(TC,20),2);set(15,23,'#f4f4f4',10);set(15,25,'#f4f4f4',10)}
 if(top==='vestido'){rect(13,22,6,1,SK,2);rect(x0,30,x1-x0+1,1,TCd,2)}
 if(top==='social'){rect(15,22,2,1,'#f4f4f4',2);rect(15,23,2,9,has('tie')?pk(['#c0392b','#2d3e50','#1d1d1d']):TCd,10);set(15,22,has('tie')?'#7a1d1d':TCd,10)}
 if(top==='jaleco'){rect(15,22,2,12,T,2);rect(x0+1,29,3,2,'#d6d6d6',2);rect(x1-3,29,3,2,'#d6d6d6',2);set(12,24,'#7f8c8d',10);set(12,25,'#7f8c8d',10);set(13,26,'#7f8c8d',10);set(12,27,'#bdc3c7',10)}
 if(top==='cop'){rect(x0,33,x1-x0+1,1,'#1d1d1d',2);set(16,33,'#f1c40f',10);rect(12,25,2,2,'#f1c40f',10);rect(18,24,2,1,'#c0392b',10)}
 if(bag){rect(x0+1,22,1,8,'#1f1f1f',2);rect(x1-1,22,1,8,'#1f1f1f',2)}
 // braços
 const AL=x0-3,AR=x1+1,SL=bare?SK:TC;
 for(const ax of[AL,AR]){rect(ax,23,3,10,SL,3);if(shortSl&&!bare)rect(ax,27,3,6,SK,3);if(top==='jaqueta'||top==='hoodie'){rect(ax,31,3,1,shade(SL,-25),3)}rect(ax,33,3,2,SK,3);set(ax+(ax===AL?0:2),35,SK,3)}
 if(tat&&(shortSl||bare)){const tc='#2b3a55';set(AR+1,28,tc,10);set(AR,29,tc,10);set(AR+1,30,tc,10);if(r()<.5){set(AL+1,29,tc,10);set(AL+1,30,tc,10)}}
 if(has('chain')){const gc='#f5c542';[[13,22],[14,23],[15,24],[16,24],[17,23],[18,22]].forEach(([x,y])=>set(x,y,gc,10));rect(15,25,2,2,'#ffd96a',10)}
 // pescoço e cabeça
 rect(14,20,4,2,SKd,6);
 rect(10,9,12,11,SK,6);for(const[x,y]of[[10,9],[21,9],[10,19],[21,19]])clear(x,y);rect(12,20,8,1,SK,6);
 rect(9,13,1,3,SK,6);rect(22,13,1,3,SK,6);set(9,14,SKd,6);set(22,14,SKd,6);
 // olhos e boca
 const IR=(typeof IRIS!=='undefined'?IRIS[f.ey%IRIS.length]:'#3b2412')||'#3b2412',ey=f.ey||0,ex=[12,18];
 for(const x of ex){if(ey===0){set(x,13,PXO,10);set(x+1,13,PXO,10);set(x,14,IR,10);set(x+1,14,'#ffffff',10);set(x,15,IR,10);set(x+1,15,shade(IR,-20),10)}else{set(x,14,PXO,10);set(x+1,14,PXO,10);set(x,15,IR,10);set(x+1,15,'#ffffff',10)}}
 if(fem){set(11,13,PXO,10);set(20,13,PXO,10)}
 const BR=f.hc===6?shade(HC,-80):HCd;if(f.brow){set(11,11,BR,10);set(12,11,BR,10);set(13,12,BR,10);set(20,11,BR,10);set(19,11,BR,10);set(18,12,BR,10)}else{set(12,12,BR,10);set(13,12,BR,10);set(18,12,BR,10);set(19,12,BR,10)}
 set(16,16,SKd,10);if(f.old){set(12,16,SKd,10);set(19,16,SKd,10);set(15,10,SKd,10);set(16,10,SKd,10)}
 const MC=fem?'#b8484f':shade(SK,-60),mo=f.mo||0;if(mo===0){set(15,18,MC,10);set(16,18,MC,10)}else if(mo===1){set(14,17,MC,10);set(15,18,MC,10);set(16,18,MC,10);set(17,17,MC,10)}else if(mo===2){set(14,18,MC,10);set(15,17,MC,10);set(16,17,MC,10);set(17,18,MC,10)}else{set(15,18,MC,10);set(16,18,MC,10);set(17,17,MC,10)}
 if(fem){const bl=f.sk<3?'#e8a0a0':shade(SK,-18);set(11,17,bl,10);set(20,17,bl,10)}
 // barba
 const bd=f.bd||0;if(bd===1){for(let y=17;y<=20;y++)for(let x=11;x<=20;x++)if((x+y)%2===0&&!(y===18&&x>=14&&x<=17))set(x,y,shade(SK,-38),10)}
 if(bd===2){rect(14,17,4,1,HC,7);rect(14,19,4,2,HC,7);set(15,21,HCd,7);set(16,21,HCd,7)}
 if(bd===3){rect(10,16,2,4,HC,7);rect(20,16,2,4,HC,7);rect(11,19,10,2,HC,7);rect(14,17,4,1,HC,7);set(12,21,HCd,7);set(19,21,HCd,7);rect(13,21,6,1,HC,7)}
 // cabelo da frente
 const cap=()=>{rect(9,6,14,5,HC,7);rect(11,5,10,1,HC,7);rect(9,11,2,2,HC,7);rect(21,11,2,2,HC,7)};
 if(hs===0){cap();for(let x=9;x<=22;x+=2){const h=1+R(3);for(let k=1;k<=h;k++)set(x+(k===h?R(2):0),6-k,HC,7)}for(let x=11;x<=20;x++)if(r()<.6)set(x,11,HC,7);set(12,12,HC,7);set(17,12,HC,7);set(18,12,HCd,7)}
 if(hs===1){for(let y=7;y<=10;y++)for(let x=10;x<=21;x++)set(x,y,(x+y)%2?HC:shade(SK,-50),7);rect(11,6,10,1,shade(HC,10),7);set(10,11,HC,7);set(21,11,HC,7)}
 if(hs===2){for(let y=1;y<=12;y++)for(let x=6;x<=25;x++){const dx=(x-15.5)/9.5,dy=(y-8)/7.3;if(dx*dx+dy*dy<=1&&!(y>=11&&x>=11&&x<=20))set(x,y,r()<.15?HCl:HC,7)}for(let i=0;i<14;i++){const a=r()*Math.PI,x=Math.round(15.5+Math.cos(a)*9.4),y=Math.round(8-Math.sin(a)*7.3);clear(x,y)}}
 if(hs===3){cap();rect(10,11,7,1,HC,7);rect(10,12,3,1,HC,7);rect(9,12,2,7,HC,7);rect(21,12,2,7,HC,7);set(16,12,HCd,7)}
 if(hs===4){cap();rect(11,11,5,1,HC,7);rect(18,11,3,1,HC,7);set(12,12,HC,7)}
 if(hs===5){cap();rect(13,1,6,4,HC,7);rect(14,0,4,1,HC,7);rect(13,5,6,1,pk(['#e74c3c','#f1c40f','#ff7ab6','#2d6cdf']),7);rect(10,11,5,1,HC,7)}
 if(hs===6){for(let y=8;y<=12;y++)for(let x of[9,10,11,20,21,22])set(x,y,(x+y)%2?HC:shade(SK,-50),7);rect(12,4,8,7,HC,7);for(let x=12;x<=19;x+=2)set(x,3,HC,7);const dye=r()<.45?pk(['#f5f5f5','#f1c40f','#e74c3c','#3498db']):null;if(dye){rect(12,3,8,3,dye,7);for(let x=12;x<=19;x+=2)set(x,3,dye,7)}}
 if(hs===7){cap();for(const x of[9,11,13,18,20,22])for(let y=11;y<=(fem?25:21);y++)set(x,y,(y%3===0)?HCd:HC,x>=11&&x<=20&&y<=20&&y>=13?1:7);for(let x=13;x<=18;x++)if(x%2)set(x,11,HC,7)}
 if(hs===8){cap();for(let x=8;x<=23;x++)if(r()<.55)set(x,5-R(2),HC,7);for(let y=11;y<=17;y++){set(9,y,HC,7);set(22,y,HC,7);if(r()<.5){set(8,y,HC,7);set(23,y,HC,7)}}for(let x=11;x<=20;x++)if(r()<.5)set(x,11,HC,7);for(let i=0;i<10;i++)set(9+R(14),5+R(6),HCl,7)}
 if(hs===9){rect(11,7,10,2,SK,6);set(12,7,shade(SK,30),6);set(13,7,shade(SK,30),6);if(f.old||r()<.4){rect(9,10,2,3,HC,7);rect(21,10,2,3,HC,7)}}
 // chapéus e óculos
 if(has('cap')){const CC=pk(CAPC),Cd=shade(CC,-35);rect(9,5,14,5,CC,8);rect(11,4,10,1,CC,8);rect(8,9,16,2,Cd,8);rect(15,6,2,2,CC===CAPC[2]?'#c0392b':'#f4f4f4',10)}
 if(has('copcap')){rect(10,5,12,4,'#1f2a44',8);rect(11,4,10,1,'#1f2a44',8);rect(9,9,14,1,'#111',8);rect(8,10,16,1,'#111',8);rect(15,6,2,2,'#f1c40f',10)}
 if(has('bandana')){const BC=pk(['#c0392b','#2d6cdf','#1d1d1d']);rect(9,8,14,3,BC,8);for(let x=10;x<22;x+=3)set(x,9,'#f4f4f4',10);set(23,9,BC,8);set(24,10,BC,8);set(23,11,BC,8)}
 if(has('shades')){rect(11,14,4,2,PXO,9);rect(17,14,4,2,PXO,9);rect(15,14,2,1,PXO,9);set(12,14,'#6f86b3',10);set(18,14,'#6f86b3',10)}
 if(has('glasses')){const gc='#2a2a2a';for(const x of[11,17]){rect(x,13,4,1,gc,10);rect(x,16,4,1,gc,10);set(x,14,gc,10);set(x,15,gc,10);set(x+3,14,gc,10);set(x+3,15,gc,10)}set(15,14,gc,10);set(16,14,gc,10)}
 if(has('earring')||(fem&&r()<.4)){set(9,16,pk(['#f5c542','#dfe6e9']),10)}
 return pxFinish(G)}
function pxDraw(cols,W,H,bg){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');if(bg)bg(x);for(let y=0;y<H;y++)for(let i=0;i<W;i++){const v=cols[y*W+i];if(v){x.fillStyle=v;x.fillRect(i,y,1,1)}}return c}
function faceSVG(f,sz){if(typeof document==='undefined')return'';return`<img class="pxi" src="${pxURL(f,'p')}" width="${sz}" height="${sz}">`}
// ---------- armas ----------
const WPX=dados_armas_combate.WPX;
function pxWeapon(i){const G=pxGrid(32,14),{rect,set}=G,c=WPX;
 const pistol=(sl,gr,ext,o)=>{o=o||{};rect(7,3,o.len||17,3,sl,2);rect(7,6,13,1,shade(sl,-20),2);rect(7+(o.len||17)-1,4,1,1,c.k,10);rect(8,7,4,2,gr,3);rect(7,9,4,2,gr,3);rect(6,11,4,1,gr,3);rect(12,7,4,1,c.k,4);set(15,8,c.k,4);set(13,8,c.d,4);if(ext)rect(7,12,3,2,c.k,5);rect(9,3,1,1,shade(sl,30),10);rect(20,2,1,1,c.k,10)};
 const rev=(blen,gr,big)=>{rect(13,3,blen,big?3:2,c.m,2);rect(13+blen-1,2,1,1,c.k,10);rect(8,2,6,6,c.l,3);for(const[x,y]of[[9,3],[11,3],[9,5],[11,5]])set(x,y,c.d,10);rect(7,1,2,2,c.d,10);rect(7,7,3,2,gr,4);rect(5,9,4,2,gr,4);rect(4,11,4,1,gr,4);rect(10,8,4,1,c.k,5);set(13,9,c.k,5)};
 const rifle=(o)=>{const B=o.body||c.k;if(o.stock==='wood'){rect(0,5,8,3,c.w,1);rect(1,8,6,2,c.w,1);rect(0,4,3,1,c.w,1)}else{rect(0,5,8,2,B,1);rect(0,7,2,3,B,1);rect(2,9,5,1,B,1)}
  rect(8,4,11,4,B,2);rect(19,4,o.hg||8,3,o.stock==='wood'?c.w:shade(B,15),3);rect(19+(o.hg||8),5,o.bl||5,1,c.d,4);if(o.muzzle)rect(19+(o.hg||8)+(o.bl||5),4,2,3,c.d,4);
  rect(10,8,3,3,B,5);rect(9,11,3,1,B,5);if(o.mag==='curve'){rect(14,8,3,2,c.m,6);rect(15,10,3,2,c.m,6);rect(16,12,3,1,c.m,6)}else if(o.mag){rect(14,8,3,o.mag,c.m,6)}
  if(o.carry){rect(10,2,7,1,B,7);set(10,3,B,7);set(16,3,B,7)}if(o.scope){rect(9,1,9,2,c.k,7);set(9,1,c.l,10);set(17,1,'#4aa3df',10);set(12,3,c.k,7)}if(o.bipod){set(25,8,c.d,8);set(24,9,c.d,8);set(26,9,c.d,8);set(23,10,c.d,8);set(27,10,c.d,8)}set(19+(o.hg||8)-2,3,c.k,10)};
 switch(i){
 case 0:rect(10,3,10,8,'#e6b48a',2);for(let x=11;x<19;x+=2)set(x,4,'#c98d5f',10);rect(8,6,3,4,'#e6b48a',2);rect(19,5,3,5,'#e6b48a',2);break;
 case 1:rect(8,4,16,6,c.s,2);for(const x of[10,14,18])rect(x,5,2,2,null,0);for(const x of[10,14,18]){G.clear(x,5);G.clear(x+1,5);G.clear(x,6);G.clear(x+1,6)}rect(8,10,16,1,c.l,2);break;
 case 2:rect(4,5,8,3,c.k,2);rect(4,6,8,1,shade(c.k,25),2);rect(12,3,1,7,c.m,3);rect(13,5,13,3,c.s,4);rect(26,5,2,2,c.s,4);set(28,5,c.s,4);rect(13,5,12,1,'#eef2f6',10);break;
 case 3:rect(2,5,8,3,c.w,2);rect(10,3,1,7,c.d,3);rect(11,4,17,4,c.s,4);rect(28,4,2,3,c.s,4);set(30,4,c.s,4);rect(11,4,16,1,'#eef2f6',10);rect(14,6,10,1,shade(c.s,-25),10);break;
 case 4:rev(12,c.w);break;
 case 5:pistol(c.k,c.k,0);break;
 case 6:pistol(c.d,c.k,0,{len:18});break;
 case 7:rect(0,5,8,2,c.w,1);rect(0,7,3,3,c.w,1);rect(3,8,5,1,c.w,1);rect(8,4,7,4,c.d,2);rect(15,4,16,1,c.d,3);rect(15,5,16,1,c.m,3);rect(18,6,7,2,c.W,4);rect(10,8,3,2,c.k,5);break;
 case 8:rect(0,4,8,1,c.d,1);rect(0,7,8,1,c.d,1);rect(0,4,1,4,c.d,1);rect(8,3,14,5,c.k,2);rect(22,4,4,2,c.d,3);rect(26,5,2,1,c.d,3);rect(12,8,3,4,c.k,4);rect(16,8,3,6,c.m,5);break;
 case 9:rifle({mag:5,carry:1,hg:8,bl:5});break;
 case 10:rifle({stock:'wood',mag:4,hg:9,bl:5,body:'#2b2f2a',muzzle:1});break;
 case 11:rect(1,6,9,2,'#2c2c2c',2);rect(10,5,10,4,c.W,3);rect(20,4,10,6,c.W,3);rect(30,5,1,4,c.W,3);rect(12,6,16,1,shade(c.W,25),10);break;
 case 12:pistol(c.s,c.w,0,{len:15});break;
 case 13:rev(16,c.k,1);break;
 case 14:rect(1,6,7,3,c.w,1);rect(1,9,4,2,c.w,1);rect(8,4,6,4,c.d,2);rect(14,4,10,1,c.d,3);rect(14,5,10,1,c.m,3);rect(16,6,5,2,c.W,4);rect(9,8,3,2,c.k,5);break;
 case 15:pistol(c.k,c.k,1,{len:17});set(12,4,'#e74c3c',10);break;
 case 16:rect(6,3,16,4,c.k,2);rect(22,4,4,2,c.d,3);rect(11,7,4,6,c.k,4);rect(11,13,4,1,c.m,4);rect(2,4,4,1,c.d,1);rect(2,4,1,3,c.d,1);break;
 case 17:rifle({stock:'wood',mag:'curve',hg:8,bl:6,body:'#3a3d44'});set(22,3,c.d,10);break;
 case 18:rifle({mag:4,hg:9,bl:9,scope:1,bipod:1,muzzle:1});break;
 default:pistol(c.k,c.k,0)}
 return pxFinish(G)}
function wIcon(i,w=56){i=+i;if(typeof document==='undefined')return'';const k=w>=80?3:w>=40?2:1,key='w'+i;if(!PXC[key])PXC[key]=pxDraw(pxWeapon(i),32,14).toDataURL();return`<img class="pxi wpx" src="${PXC[key]}" width="${32*k}" height="${14*k}">`}
// ---------- ícones ----------
const PXP={k:PXO,w:'#ffffff',r:'#e74c3c',R:'#a32a2a',y:'#ffc93c',Y:'#c98b12',g:'#3ddc84',G:'#1f8a52',b:'#4da3ff',B:'#2560a8',p:'#b67cff',P:'#6b3fb0',o:'#ff9f2e',n:'#9a6230',N:'#5a3a1c',s:'#9aa3b2',S:'#5b6270',l:'#d6dce6',e:'#e6b48a'};
const PXI=dados_arte.PXI;

// ===== v20: HUD PIXEL — header, navegação, ficha de pessoa =====
const fmtH=v=>Math.abs(v)>=1e6?fmtK(v):fmt(v);
function header(){const td=totalDebt(),bump=lastCash!==null&&lastCash!==s.cash?(s.cash>lastCash?'up':'down'):'';lastCash=s.cash;
 const mt=(ic,v,c,l,w)=>{const n=Math.round(clamp(v));return`<div class="mtr ${w?'warn':''}" title="${l}">${pxIcon(ic,20)}<div class="mtv"><b>${n}</b><small>${l}</small><div class="mbar" style="--c:${c}"><i style="width:${n}%"></i></div></div></div>`};
 const wp=s.weapon?`${wIcon(s.weapon,32)} ${WEAP[s.weapon].n}`:'✊ Desarmado';
 const pills=[`<span class="pill" onclick="openSheet(eqSheet)" style="cursor:pointer">${pxIcon('bag',14)} ${invCount()}/${cap()}</span>`,`<span class="pill" onclick="openSheet(eqSheet)" style="cursor:pointer">${wp}</span>`,`<span class="pill">${car()?`${car().e} ${car().n}`:'🚶 A pé'}</span>`,s.job?`<span class="pill">${pxIcon('brief',14)} ${jobName()}</span>`:'',s.crew.length?`<span class="pill">👥 ${s.crew.length}</span>`:'',s.bocas.length?`<span class="pill">🏪 ${s.bocas.length}</span>`:'',s.clients?`<span class="pill">📱 ${s.clients}</span>`:'',s.edu.cur?`<span class="pill">📚 ${s.edu.cur.n}</span>`:'',s.wanted>s.month?'<span class="pill hot">🚨 FORAGIDO</span>':'',s.prison?'<span class="pill hot">⛓️ PRESO</span>':''].filter(Boolean).join('');
 const C=s.ui.compact;
 return`<div class="top"><div class="in hud ${C?'compact':''}">
 <div class="hdr2"><div class="pav">${face(myFace(),54,'ring')}<span class="lvl">${Math.floor(s.rep)}</span></div><div class="who2"><b>${esc(s.name)} ${esc(s.sn)}</b><span class="rank">${rankRua()}</span><small>${s.age} anos · ${dateStr()} · ${s.prison?s.prison.place:pl().n}</small></div>
 <div class="hbtns"><button class="alt ib" onclick="openSheet(saveSheet)">${pxIcon('save',18)}</button><button class="alt ib" onclick="go('diario')">${pxIcon('book',18)}</button><button class="alt ib" onclick="s.ui.compact=!s.ui.compact;render()">${C?'▾':'▴'}</button></div></div>
 ${C?`<div class="mini2"><span>${pxIcon('cash',14)} ${fmtH(s.cash)}</span><span>${pxIcon('heart',14)} ${Math.round(s.health)}</span><span>${pxIcon('star',14)} ${Math.round(s.rep)}</span><span>${pxIcon('flame',14)} ${Math.round(s.heat)}</span><span>${pxIcon('siren',14)} ${Math.round(s.pol.inv)}</span></div>`:`
 <div class="money2"><div class="mc ${bump}">${pxIcon('cash',22)}<div><small>Bolso</small><b style="color:#7dffb0">${fmtH(s.cash)}</b></div></div><div class="mc">${pxIcon('bank',22)}<div><small>Conta</small><b style="color:${s.bk.conta<0?'#ff8a8a':'#e9ecf3'}">${fmtH(s.bk.conta)}</b></div></div><div class="mc">${pxIcon('debt',22)}<div><small>Dívidas</small><b style="color:${td?'#ff8a8a':'#8b93a7'}">${fmtH(td)}</b></div></div></div>
 <div class="hmtr">${mt('heart',s.health,'#ff4d5e','Saúde',s.health<30)}${mt('smile',s.happy,'#3ddc84','Humor',s.happy<25)}${mt('star',s.rep,'#ffc93c','Respeito')}${mt('flame',s.heat,'#ff9f2e','Óleo',s.heat>70)}${mt('siren',s.pol.inv,'#4da3ff','Polícia',s.pol.inv>70)}</div>
 <div class="pills">${pills}</div>`}</div></div>`}
function render(){
 if(typeof document==='undefined')return;
 if(!s)return renderStart();
 if(!s.alive)return renderEnd();
 const nb=(id,i,t)=>`<button class="${tab===id?'on':''}" onclick="go('${id}')"><span>${pxIcon(i,26)}</span>${t}</button>`,fabB=`<button class="fab" onclick="timeMenu()" aria-label="Passar o tempo"><span>${pxIcon('hour',34)}</span></button>`;
 if(s.prison){const body=tab==='diario'?tabDiario():tab==='vida'?tabVida():tabCadeia();$('#app').innerHTML=header()+`<div class="wrap ${_anim?'anim':''}">${body}</div><div class="nav">${nb('corre','jail','Cadeia')}${nb('vida','person','Família')}${fabB}${nb('diario','book','Diário')}</div>`;_anim=false;return}
 const T={corre:tabInicio,mapa:tabMapa,vida:tabVida,trampo:tabTrampo,rua:tabRua,grana:granaTab,diario:tabDiario,fab:fabTab};
 const body=(T[tab]||tabInicio)();
 $('#app').innerHTML=header()+`<div class="wrap ${_anim?'anim':''}">${body}</div><div class="nav">${nb('corre','tv','Início')}${nb('mapa','pin','Cidade')}${nb('vida','person','Vida')}${fabB}${nb('trampo','brief','Trampo')}${nb('rua','gun','Rua'+(s.offers.length?`<i class="badge">${s.offers.length}</i>`:''))}${nb('grana','money','Grana')}${fabOn()?nb('fab','factory','Fábrica'):''}</div>`;
 _anim=false;if(tab==='mapa')bindMap();if(sheetFn&&!queue.length&&!combat)drawEvent()}
// ---------- ficha de pessoa: menos jargão, sem repetição ----------
const ATTH=dados_mente_e_fala.ATTH;
const CFH=dados_mente_e_fala.CFH;
const VCH=dados_mente_e_fala.VCH;
function mindCard(ref){const T=chatTarget(ref);if(!T||T.p.dead)return'';const p=T.p,k=T.kind;if(k==='kid'&&kidAge(p)<6)return'';const q=psyOf(p,k==='fam'?'fam':k),M=mind(p),fe=p.g==='f';
 const A0=ATTH[q.att],att=A0?A0[fe?1:0]+(A0[2].startsWith(',')?A0[2]:' '+A0[2]).trimEnd():'',ln=[att,CFH[q.cf],q.vc!=='nenhum'?VCH[q.vc]:''].filter(Boolean);
 const vals=q.vals.map(v=>VALOR[v][0].split(',')[0]).join(' e ');
 const bar=(l,v,c)=>`<div class="pmr"><span>${l}</span><div class="mbar" style="--c:${c}"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></div><b>${Math.round(v)}</b></div>`;
 return`<div class="mindc2"><div class="mh">🧠 Como ${fe?'ela':'ele'} é</div><p class="arq">“${esc(gnd(q.arq,p))}”</p><p>${esc(ln.join('; '))}.${vals?` Liga muito pra ${esc(vals.toLowerCase())}.`:''}</p>
 ${M.op?`<div class="opn">💭 ${esc(M.op)}</div>`:''}<div class="pms">${k==='par'?'':bar('Confiança',p.trust??50,'#4da3ff')}${bar('Medo de ti',p.fear||0,'#b67cff')}${bar('Respeito',p.resp2??50,'#ffc93c')}</div>
 ${M.know.length?`<small class="knows"><b>Sabe de ti:</b> ${M.know.slice(0,3).map(x=>esc(x.t)).join(' · ')}</small>`:''}</div>`}
function bars(L){return`<div class="rbars">${L.map(([l,v,c])=>`<div class="pmr"><span>${String(l).replace(/^\S+\s/,'')}</span><div class="mbar" style="--c:${c}"><i style="width:${Math.max(0,Math.min(100,v||0))}%"></i></div><b>${Math.round(v||0)}</b></div>`).join('')}</div>`}
function blockEnd(h,i){let d=0,j=i;while(j<h.length){const o=h.indexOf('<div',j),c=h.indexOf('</div>',j);if(c<0)return h.length;if(o>=0&&o<c){d++;j=o+4}else{d--;j=c+6;if(d===0)return j}}return h.length}
function injMind(h,ref){const b=mindCard(ref);if(!b)return h;const i=h.indexOf('<div class="rbars">');if(i<0)return h+b;const e=blockEnd(h,i);return h.slice(0,e)+b+h.slice(e)}

// ===== v22: PERSONAGENS HD 96x224 — proporção real, looks com lógica, rosto detalhado =====
function hx2rgb(h){const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255]}
function rgb2hx(r,g,b){const c=v=>Math.max(0,Math.min(255,Math.round(v)));return'#'+((1<<24)+(c(r)<<16)+(c(g)<<8)+c(b)).toString(16).slice(1)}
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0;const l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return[h*360,s,l]}
function hsl2hx(h,s,l){h=(((h%360)+360)%360)/360;s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));if(!s)return rgb2hx(l*255,l*255,l*255);const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return rgb2hx(f(h+1/3)*255,f(h)*255,f(h-1/3)*255)}
const TONEC=dados_mente_e_fala.TONEC;
function tn(hex,k){if(!hex||!k)return hex;const key=hex+k;if(TONEC[key])return TONEC[key];let[r,g,b]=hx2rgb(hex);
 if(k<0){for(let n=0;n<-k;n++){const lum=(r+g+b)/765;r=r*.85-2;g=g*.8-3;b=b*.87+(lum<.25?3:0)}}else{for(let n=0;n<k;n++){r+=(255-r)*.17;g+=(247-g)*.16;b+=(226-b)*.13}}
 return TONEC[key]=rgb2hx(r,g,b)}
function mixH(a,b,t){const A=hx2rgb(a),B=hx2rgb(b);return rgb2hx(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t)}
function jit(hex,r,a){const[h,s,l]=rgb2hsl(...hx2rgb(hex));return hsl2hx(h+(r()-.5)*a*40,s*(1+(r()-.5)*a*.4),l*(1+(r()-.5)*a*.25))}
const h2=(a,b,s)=>{const v=Math.sin(a*12.9898+b*78.233+(s||0)*37.719)*43758.5453;return v-Math.floor(v)};
// mundo do personagem: 96x224. Coordenadas "antigas" (48x112) dos cabelos são convertidas.
const PW=96,PH=224,KX=1.48,KY=1.55,OX=x=>48+(x-24)*KX,OY=y=>9+(y-6)*KY,IX=X=>24+(X-48)/KX,IY=Y=>6+(Y-9)/KY;
const S2=2,RW=PW*S2,RH=PH*S2;
function C3(hh){const W=RW,H=hh||RH,sid=new Int32Array(W*H),SH=[{}];let cur=0,mode='head',T={dy:0,bs:1,xs:1};
 const Yd=y=>{let v=y;if(mode==='body'&&v>44){v=v<=112?44+(v-44)*1.09:118.12+(v-112)*.9423;v=44+(v-44)*T.bs}return v+T.dy},Xd=x=>mode==='body'?48+(x-48)*T.xs:x;
 const X=x=>Xd(x)*S2,Y=y=>Yd(y)*S2,XW=w=>(mode==='body'?w*T.xs:w)*S2;
 const G={W,H,col:new Array(W*H).fill(null),sid,SH,lim:H,km:new Int8Array(W*H),base:null,X,Y,
  setT(t){T=t},mode(m){mode=m},get T(){return T},get dyR(){return T.dy*S2},
  put(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=W||y>=G.lim||!c)return;const i=y*W+x;G.col[i]=c;sid[i]=cur},
  hp(x,y,c){G.put(x,y+T.dy*S2,c)},hi(x,y){x=Math.floor(x);y=Math.floor(y)+T.dy*S2;return x<0||y<0||x>=W||y>=H?-1:y*W+x},
  clr(x,y){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x;G.col[i]=null;sid[i]=0},
  sh(o){SH.push(Object.assign({shade:'cyl',ol:1},o||{}));cur=SH.length-1;return cur},
  ix(x,y){const a=Math.floor(X(x)),b=Math.floor(Y(y));return a<0||b<0||a>=W||b>=H?-1:b*W+a},
  blk(x,y,fn){const x0=Math.floor(X(x)),x1=Math.max(x0+1,Math.floor(X(x+1))),y0=Math.floor(Y(y)),y1=Math.max(y0+1,Math.floor(Y(y+1)));for(let b=y0;b<y1;b++)for(let a=x0;a<x1;a++)if(a>=0&&b>=0&&a<W&&b<H)fn(b*W+a,a,b)},
  px(x,y,c){G.blk(x,y,(i,a,b)=>G.put(a,b,c))},
  at(x,y){const i=G.ix(x,y);return i<0?null:G.col[i]},
  idAt(x,y){const i=G.ix(x,y);return i<0?0:sid[i]},
  grp(x,y){const id=G.idAt(x,y);return id&&SH[id]?(SH[id].grp||''):null},
  lathe(prof,c,cx=48){const y0=prof[0][0],y1=prof[prof.length-1][0];let j=0;for(let yy=y0;yy<=y1+.001;yy+=.2){while(j<prof.length-2&&prof[j+1][0]<yy)j++;const a=prof[j],b=prof[j+1]||a,t=b[0]===a[0]?0:Math.max(0,Math.min(1,(yy-a[0])/(b[0]-a[0]))),hw=XW(a[1]+(b[1]-a[1])*t),ty=Y(yy);if(hw<=0)continue;const xc=X(cx);if(ty>=G.lim)continue;
   if(Number.isInteger(xc)){const n=Math.round(hw);for(let x=xc-n;x<xc+n;x++)G.put(x,ty,c)}else for(let x=Math.round(xc-hw);x<Math.round(xc+hw);x++)G.put(x,ty,c)}},
  ell(cx,cy,rx,ry,c){const xc=X(cx),yc=Y(cy),RX=XW(rx),RY=(mode==='body'?ry*Math.min(1,T.bs+.15):ry)*S2;for(let y=Math.floor(yc-RY);y<=Math.min(Math.ceil(yc+RY),G.lim);y++){const d=(y+.5-yc)/RY;if(Math.abs(d)>1)continue;const hw=RX*Math.sqrt(1-d*d);for(let x=Math.round(xc-hw);x<Math.round(xc+hw);x++)G.put(x,y,c)}},
  stroke(pts,c){for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1],ax=X(a[0]),ay=Y(a[1]),bx=X(b[0]),by=Y(b[1]),d=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(d));for(let i=0;i<=n;i++){const t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t,w=XW(a[2]+(b[2]-a[2])*t)/2;if(y-w>=G.lim)continue;for(let yy=Math.floor(y-w);yy<=Math.ceil(y+w);yy++)for(let xx=Math.floor(x-w);xx<=Math.ceil(x+w);xx++){if((xx+.5-x)**2+(yy+.5-y)**2<=w*w)G.put(xx,yy,c)}}}},
  poly(pts,c){const P=pts.map(p=>[X(p[0]),Y(p[1])]),ys=P.map(p=>p[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.min(Math.ceil(Math.max(...ys)),G.lim);y++){const yc=y+.5,xs=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.round(xs[i]);x<Math.round(xs[i+1]);x++)G.put(x,y,c)}},
  rect(x,y,w,h,c){G.poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c)},
  line(x0,y0,x1,y1,c,test){let a=Math.floor(X(x0)),b=Math.floor(Y(y0));const e=Math.floor(X(x1)),f=Math.floor(Y(y1)),dx=Math.abs(e-a),dy=-Math.abs(f-b),sx=a<e?1:-1,sy=b<f?1:-1;let er=dx+dy;for(let g=0;g<900;g++){if(a>=0&&b>=0&&a<W&&b<H&&(!test||test(sid[b*W+a]))&&G.col[b*W+a])G.col[b*W+a]=typeof c==='function'?c(G.col[b*W+a]):c;if(a===e&&b===f)break;const e2=2*er;if(e2>=dy){er+=dy;a+=sx}if(e2<=dx){er+=dx;b+=sy}}},
  recol(x,y,base){G.blk(x,y,i=>{if(G.col[i])G.col[i]=tn(base,G.km[i])})},
  dk(x,y,k){G.blk(x,y,i=>{if(G.col[i])G.col[i]=tn(G.col[i],k)})},
  shade(){const base=G.col.slice(),km=G.km;G.base=base;const HL=G.lim;
   for(let y=0;y<HL;y++){let x=0;while(x<W){const i=y*W+x,id=sid[i];if(!base[i]||!id||SH[id].shade==='flat'){x++;continue}let e=x;while(e+1<W&&sid[y*W+e+1]===id&&base[y*W+e+1])e++;const n=e-x+1,soft=SH[id].shade==='soft';
    for(let q=x;q<=e;q++){const t=n<=1?.5:(q-x)/(n-1);let k=0;const dd=(q+y)%2;if(n>=10){if(t<.1)k=1;else if(t<.14)k=dd?1:0;else if(t>.9)k=-2;else if(t>.86)k=dd?-2:-1;else if(t>.63)k=-1;else if(t>.59)k=dd?-1:0}else if(n>=4&&t>.72)k=-1;if(soft&&k<-1)k=-1;km[y*W+q]=k}x=e+1}}
   for(let y=0;y<HL;y++)for(let x=0;x<W;x++){const i=y*W+x,id=sid[i];if(!base[i]||!id||SH[id].shade==='flat')continue;
    if(SH[id].shade==='cyl'){if(y+1<H&&sid[i+W]!==id)km[i]=Math.min(km[i],0)-1;else if(y>0&&sid[i-W]!==id&&km[i]>=0)km[i]=1}
    for(const d of[1,2,3]){if(y-d<0)break;const j=sid[i-d*W];if(j>id&&base[i-d*W]&&SH[j].grp!==SH[id].grp&&SH[j].shade!=='flat'&&!SH[j].nocast){km[i]=Math.min(km[i],0)-1;break}}}
   for(let i=0;i<W*H;i++)if(base[i]&&km[i])G.col[i]=tn(base[i],Math.max(-3,km[i]))},
  inner(){const base=G.base;for(let y=0;y<G.lim;y++)for(let x=0;x<W;x++){const i=y*W+x,id=sid[i];if(!base[i]||!id||!SH[id].ol)continue;const gi=SH[id].grp;let e=false;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const k=yy*W+xx,j=sid[k];if(j&&j<id&&base[k]&&(gi==null||SH[j].grp!==gi)){e=true;break}}if(e){G.col[i]=tn(base[i],-3);G.km[i]=-3}}},
  outer(){const LC={},OC={},lum=v=>LC[v]??(LC[v]=rgb2hsl(...hx2rgb(v))[2]),oc=v=>OC[v]||(OC[v]=mixH(tn(v,-4),'#0c080e',.6)),col=G.col,N=W*H,r1=[];
   for(let i=0;i<N;i++){if(col[i])continue;const x=i%W;let c=null,best=9;const nb=[x+1<W?i+1:-1,x>0?i-1:-1,i+W<N?i+W:-1,i-W];for(const j of nb){if(j<0)continue;const v=col[j];if(v){const L=lum(v);if(L<best){best=L;c=v}}}if(c)r1.push(i,oc(c))}
   for(let k=0;k<r1.length;k+=2)col[r1[k]]=r1[k+1];
   const r2=[];for(let k=0;k<r1.length;k+=2){const i=r1[k],x=i%W;for(const j of[x+1<W?i+1:-1,x>0?i-1:-1,i+W<N?i+W:-1,i-W]){if(j>=0&&!col[j])r2.push(j,r1[k+1])}}
   for(let k=0;k<r2.length;k+=2)if(!col[r2[k]])col[r2[k]]=r2[k+1]}};
 return G}
// ---------- tabelas ----------
const SK8=dados_arte.SK8;
const HC8=dados_arte.HC8;
const DYED=dados_arte.DYED;
const IRIS2=dados_arte.IRIS2;
const BD3=dados_arte.BD3;
// estilos (cada um com peças e paleta que combinam)
const LOOK=dados_arte.LOOK;
const PALS=dados_arte.PALS;
const PCOL=dados_arte.PCOL;
const SHC=dados_arte.SHC;
const BRANDS=dados_arte.BRANDS;
const PRINTS=dados_arte.PRINTS;
const MF=dados_arte.MF;
const MOTIF=dados_arte.MOTIF;
const MOTC=dados_arte.MOTC;
// ---------- rosto (lado esquerdo; o direito é espelhado x -> 95-x) ----------
// olhos: colunas x=38..44; a linha com 'k' principal fica em y=24
// --- olhos (lado esquerdo, x=76..89; o direito é espelhado x -> 191-x) ---
const EYE3=dados_arte.EYE3;
// --- sobrancelhas (x=74..89, y=39..) ---
const BROW3=dados_arte.BROW3;
// --- nariz (x=88..103) ---
const NOSE3=dados_arte.NOSE3;
// --- boca (x=86..105) ---
const MOUTH3=dados_arte.MOUTH3;
const JAW3=dados_arte.JAW3;
// letras extras pra estampa
Object.assign(MF,{O:'111101101101111',I:'111010010010111',D:'110101101101110',G:'111100101101111',U:'101101101101111',Z:'111001010100111',H:'101101111101101',W:'101101111111101',Y:'101101010010010'});
const HAIRS=[
 {n:'Raspado',g:'m',tex:'shave',front(H){H.shv(9.5,17.5)}},
 {n:'Careca',g:'m',tex:'none',front(H){H.bald=1}},
 {n:'Nevou (platinado)',g:'m',tex:'shave',dye:'#ece6d6',front(H){H.shv(9.5,17.5)}},
 {n:'Low fade',g:'m',tex:'crespo',front(H){H.shv(10.5,17.5);H.cap({vol:1.1,line:9.6,temple:10.6,bot:10.8})}},
 {n:'Militar',g:'m',tex:'shave2',front(H){H.shv(10,17);H.cap({vol:.6,line:9.5,temple:9.8,bot:9.8})}},
 {n:'Topete',g:'m',tex:'liso',front(H){H.shv(11,17.5);H.cap({vol:1,line:9.8,temple:11.5,bot:11.5});H.G.poly([[16.8,10],[17,6],[18.5,3.2],[21.5,1.6],[26.5,1.4],[29.8,2.8],[31.2,6],[31.2,10]],H.C);H.G.poly([[19,4],[23,.6],[28,.9],[25,3]],H.C)}},
 {n:'Franja curta',g:'m',tex:'liso',front(H){H.cap({vol:1.2,line:10.2,temple:14,side:1});for(let x=17;x<=30;x++)H.G.px(x,10+((x*7)%3===0?1:0)+(x%5===0?1:0),H.C)}},
 {n:'Moicano',g:'m',tex:'liso',front(H){H.shv(10.5,17.5);H.G.poly([[20.5,10.5],[20,4],[21.5,1],[24,-.5],[26.5,1],[28,4],[27.5,10.5]],H.C)}},
 {n:'Falso moicano',g:'m',tex:'liso',front(H){H.shv(11,17.5);H.cap({vol:1,line:9.8,temple:11,bot:11});H.G.poly([[19.5,7],[22,1.5],[24,3],[26,1],[28.5,7]],H.C)}},
 {n:'Espetado',g:'m',tex:'liso',front(H){H.cap({vol:1.4,line:10,temple:14,side:1});for(let i=0;i<9;i++){const a=Math.PI*(.12+i*.095),x=24-Math.cos(a)*7.8,y=13-Math.sin(a)*8.6;H.G.poly([[x-1.8,y+1.6],[x+1.8,y+1.6],[24-Math.cos(a)*11.5,13-Math.sin(a)*12.2]],H.C)}for(let x=18;x<=29;x+=2)H.G.poly([[x,9.5],[x+2,9.5],[x+1.4,12]],H.C)}},
 {n:'Cacheado curto',g:'u',tex:'cacho',front(H){H.cap({vol:2,line:10.3,temple:15.5,side:1});for(let i=0;i<17;i++){const a=Math.PI*(-.1+i*.075),rr=9.6+H.r()*1.2,x=24-Math.cos(a)*rr,y=12.5-Math.sin(a)*rr*1.02;H.G.ell(x,y,2+H.r()*.7,1.9+H.r()*.5,H.C)}for(const x of[18,20.8,23.6,26.4,29.2])H.G.ell(x+H.r()*.6,10.6+H.r()*.8,1.7,1.6,H.C)}},
 {n:'Black power',g:'u',tex:'crespo',front(H){H.G.ell(24,9.5,12.6,11,H.C);H.cut(10.8,30)}},
 {n:'Afro médio',g:'u',tex:'crespo',front(H){H.G.ell(24,10.5,10.4,9,H.C);H.cut(10.8,30)}},
 {n:'Twists',g:'u',tex:'twist',front(H){H.cap({vol:1.4,line:10.4,temple:14.5,side:1});for(let i=0;i<12;i++){const a=Math.PI*(.04+i*.083),x=24-Math.cos(a)*8,y=11.5-Math.sin(a)*8.4;H.st([[x,y,2.3],[24-Math.cos(a)*11.6+(H.r()-.5),11.5-Math.sin(a)*11.4-(i%2),2]])}for(const x of[19,22,25,28])H.st([[x,8.5,2.2],[x+(x<24?-.6:.6),12.2,1.9]])}},
 {n:'Dread curto',g:'u',tex:'dread',front(H){H.cap({vol:1.2,line:10.3,temple:15,side:1});for(const x of[15.3,17.6,30.4,32.7])H.st([[x,11,2.3],[x+(x<24?-.6:.6),21.5+H.r()*2,2.1]]);for(const x of[18.6,21.2,23.8,26.4,29])H.st([[x,8,2.2],[x+(x-24)*.08,13.5+H.r()*.8,2]])},back(H){for(let x=15;x<=33;x+=2.25)H.st([[x,10,2.3],[x+(x-24)*.06,23+H.r()*2,2.1]])}},
 {n:'Dread longo',g:'u',tex:'dread',front(H){H.cap({vol:1.2,line:10,temple:15,side:1});for(const x of[15,17.3,30.7,33])H.st([[x,11,2.3],[x+(x<24?-1.5:1.5),34,2.2],[x+(x<24?-1.8:1.8),42+H.r()*4,2]]);for(const x of[19.5,22,24.5,27])H.st([[x,8,2.2],[x+(x-24)*.1,12.6,2]])},back(H){for(let x=14;x<=34;x+=2.2)H.st([[x,9,2.4],[x+(x-24)*.12,46+H.r()*8,2.1]])}},
 {n:'Nagô',g:'u',tex:'nago',front(H){H.cap({vol:.7,line:9.6,temple:13.5,side:1})}},
 {n:'Pra trás (molhado)',g:'m',tex:'liso',shine:1,front(H){H.cap({vol:1.3,line:9.2,temple:13.5,side:1,peak:1});H.G.ell(24,5.2,7.6,2.6,H.C)}},
 {n:'Risca de lado',g:'m',tex:'liso',front(H){H.cap({vol:1.3,line:9.8,temple:14,side:1});H.G.poly([[20,6.5],[31,7],[31.5,11.5],[26,10.6],[21,9]],H.C);H.part=20}},
 {n:'Coque samurai',g:'m',tex:'liso',front(H){H.shv(11,17.5);H.cap({vol:.9,line:9.6,temple:11,bot:11});H.G.ell(24,2.6,3.4,2.6,H.C);H.band=[24,4.6]}},
 {n:'Surfista',g:'u',tex:'liso',front(H){H.cap({vol:1.6,line:9.6,temple:20,side:1});H.G.lathe([[10,9],[16,9.2],[21,8.6]],H.C);H.cut(11,21.5,1);H.G.poly([[24,8.5],[17,10],[16.5,14],[19,11.5]],H.C);H.G.poly([[24,8.5],[31,10],[31.5,14],[29,11.5]],H.C)}},
 {n:'Mullet',g:'m',tex:'ondas',front(H){H.cap({vol:1.3,line:10,temple:14,side:1})},back(H){H.G.lathe([[12,8.4],[22,8],[29,6.6],[31,5]],H.C)}},
 {n:'Luzes',g:'m',tex:'luzes',front(H){H.shv(11,17.5);H.cap({vol:1.4,line:9.8,temple:11.5,bot:11.5});H.G.ell(23,6,6.4,3,H.C)}},
 {n:'Ondulado médio',g:'u',tex:'ondas',front(H){H.cap({vol:2,line:10,temple:18,side:1});H.G.lathe([[10,9.4],[16,9.8],[19,9]],H.C);H.cut(11,19.5,1);H.G.poly([[18,9],[24,8.5],[22,12],[19,13.5]],H.C)}},
 {n:'Entradas',g:'m',old:1,tex:'liso',front(H){H.cap({vol:.8,line:8.4,temple:13,side:1,recede:1})}},
 {n:'Calvo com lateral',g:'m',old:1,tex:'liso',front(H){H.bald=1;H.G.lathe([[11,8.4],[16,8.5],[18,8]],H.C);H.cut(11,18.5,1);H.G.lathe([[8,0],[11,0]],H.C)}},
 {n:'Liso longo',g:'f',tex:'liso',front(H){H.cap({vol:1.3,line:9.6,temple:22,side:1});H.part=24;H.curt(40)},back(H){H.long(54,10.5)}},
 {n:'Liso com franja',g:'f',tex:'liso',front(H){H.cap({vol:1.3,line:9.6,temple:22,side:1});H.curt(38);H.G.poly([[16.5,8],[31.5,8],[31,12.8],[17,12.8]],H.C);H.jag(17,31,12.8)},back(H){H.long(50,10.3)}},
 {n:'Rabo alto',g:'f',tex:'liso',shine:1,front(H){H.cap({vol:.8,line:9.4,temple:14,side:1});H.band=[30.5,5.5]},back(H){H.G.stroke([[30,4,5],[33.5,9,4.4],[34,20,3.6],[32.5,32,2.6]],H.C)}},
 {n:'Coque alto',g:'f',tex:'liso',shine:1,front(H){H.cap({vol:.8,line:9.4,temple:14,side:1});H.G.ell(24,1.8,4.2,3,H.C);H.band=[24,4.4]}},
 {n:'Coque bagunçado',g:'f',tex:'ondas',front(H){H.cap({vol:1,line:9.6,temple:15,side:1});H.G.ell(24,1.6,4.8,3.4,H.C);for(const[x,y]of[[18,13],[30,13],[17,16]])H.G.stroke([[x,10,1.4],[x+(x<24?-.6:.6),y+3,1]],H.C)}},
 {n:'Cacheado volumoso',g:'f',tex:'cacho',front(H){H.cap({vol:2.6,line:10.2,temple:20,side:1});for(let i=0;i<16;i++){const a=Math.PI*(-.15+i*.083),x=24-Math.cos(a)*10.6,y=13-Math.sin(a)*11;H.G.ell(x,y,2.3,2.2,H.C)}for(const x of[18,21,24.5,28])H.G.ell(x,10.6,1.9,1.8,H.C)},back(H){H.G.lathe([[4,10],[12,13],[24,14],[36,13],[44,10.5]],H.C);for(let y=16;y<44;y+=3.4){H.G.ell(10.5+H.r()*.8,y,2.3,2,H.C);H.G.ell(37.5-H.r()*.8,y,2.3,2,H.C)}}},
 {n:'Box braids',g:'f',tex:'braid',front(H){H.cap({vol:.8,line:9.6,temple:15,side:1});H.part=24;for(const x of[16.2,18.4,29.6,31.8])H.st([[x,12,2.3],[x+(x<24?-1.4:1.4),40,2.1],[x+(x<24?-1.6:1.6),50+H.r()*3,1.9]])},back(H){for(let x=13.5;x<=34.5;x+=2.1)H.st([[x,8,2.3],[x+(x-24)*.15,54+H.r()*5,2]])}},
 {n:'Chanel',g:'f',tex:'liso',front(H){H.cap({vol:1.5,line:9.8,temple:24,side:1});H.G.lathe([[10,9.8],[18,10.2],[24.5,10]],H.C);H.cut(11,24.5,1);H.G.poly([[24,8.4],[15.5,10.5],[15.5,14],[21,10.5]],H.C);H.part=24}},
 {n:'Pixie',g:'f',tex:'liso',front(H){H.cap({vol:1,line:9.8,temple:14,side:1});H.G.poly([[17,8],[29,7.5],[28,11],[21,12.5],[17.5,12]],H.C)}},
 {n:'Maria-chiquinha',g:'f',tex:'braid',front(H){H.cap({vol:.9,line:9.6,temple:15,side:1});H.part=24;H.st([[15.5,13,3.4],[13.5,24,3],[13.8,34,2.4]]);H.st([[32.5,13,3.4],[34.5,24,3],[34.2,34,2.4]]);H.band=[15,15];H.band2=[33,15]}},
 {n:'Meio preso',g:'f',tex:'ondas',front(H){H.cap({vol:1.3,line:9.6,temple:22,side:1});H.curt(40);H.G.ell(24,3,3,2.2,H.C)},back(H){H.long(52,10.4)}},
 {n:'Ondas longas',g:'f',tex:'ondas',front(H){H.cap({vol:1.8,line:9.8,temple:22,side:1});H.curt(44,1)},back(H){H.long(56,11.2,1)}},
 {n:'Afro puff',g:'f',tex:'crespo',front(H){H.cap({vol:.8,line:9.4,temple:15,side:1});H.G.ell(15,4.5,4.8,4.4,H.C);H.G.ell(33,4.5,4.8,4.4,H.C)}},
 {n:'Raspado de lado',g:'u',tex:'liso',front(H){H.shv(10.5,17.5,1);H.cap({vol:1.5,line:9.6,temple:22,side:1,half:1});H.G.poly([[17,7.5],[31.5,8],[32.5,22],[30,14],[25,10.5]],H.C)}},
 {n:'Black com faixa',g:'f',tex:'crespo',front(H){H.G.ell(24,9.5,11.6,10,H.C);H.cut(10.8,30);H.hband=1}},
 {n:'Cacheado com risca',g:'m',tex:'cacho',front(H){H.shv(11,17.5);H.cap({vol:1.8,line:9.8,temple:11.5,bot:11.5});for(let i=0;i<9;i++)H.G.ell(17.5+i*1.6,6.2-Math.sin(i/8*Math.PI)*2.4,1.9,1.8,H.C);H.slit=1}},
 {n:'Lisão de lado',g:'f',tex:'liso',front(H){H.cap({vol:1.4,line:9.6,temple:22,side:1});H.G.poly([[16.5,7.5],[30,7],[31.5,12],[22,13.5],[17,16]],H.C);H.curt(42)},back(H){H.long(58,10.6)}},
 {n:'Tranças nagô longas',g:'f',tex:'nago',front(H){H.cap({vol:.7,line:9.5,temple:15,side:1})},back(H){for(let x=16;x<=32;x+=2.3)H.st([[x,10,2.2],[x+(x-24)*.2,44+H.r()*4,1.9]])}},
 {n:'Grisalho penteado',g:'m',old:1,tex:'liso',front(H){H.cap({vol:1,line:9.2,temple:14,side:1,recede:.5});H.G.poly([[19,6.5],[30,6.8],[30.5,10],[22,9.4]],H.C);H.part=19}}];
// ---------- personagem ----------
function pkW(a,r){let t=a.reduce((s,x)=>s+(x.w||1),0)*r;for(const x of a){t-=(x.w||1);if(t<=0)return x}return a[a.length-1]}
function pxPerson2(f,head){
 const fs0=Object.assign({},f);delete fs0.kidA;delete fs0.ageV;delete fs0.art;
 const r=srand('v22'+JSON.stringify(fs0)),R=n=>Math.floor(r()*n),pk=a=>a[R(a.length)],ch=p=>r()<p;
 const fem=f.g==='f',old=!!f.old,kid=f.kidA!=null&&f.kidA<15?f.kidA:null,acc=f.acc||[],has=a=>acc.includes(a);
 if(has('robot'))return pxRobot3(head);
 let T0;if(kid!=null){const bs=.46+kid*.037,xs=.7+kid*.02;T0={dy:Math.round(170*(1-bs)),bs,xs}}else{const hv=fem?.93+r()*.05:.96+r()*.05;T0={dy:Math.round(170*(1-hv)),bs:hv,xs:1}}
 const G=C3(head?Math.min(RH,(T0.dy+70)*S2):RH);G.setT(T0);
 // ---- quem é essa pessoa
 const SKIN=SK8[Math.min(7,[0,1,2,4,5,6][f.sk??2]+R(2))],SKD=tn(SKIN,-1),SKD2=tn(SKIN,-2),SKL=tn(SKIN,1);
 const role=has('stripes')?'preso':has('cop')?'pm':has('doc')?'doc':has('chef')?'chef':has('hardhat')?'obra':has('tie')?'terno':null;
 const street=has('chain')||has('shades')||has('bandana')||has('cap');
 const L0=kid!=null?LOOK[fem?'kf':'km'][0]:old?LOOK[fem?'of':'om'][0]:pkW(LOOK[fem?'f':'m'].map(l=>street&&l.st?Object.assign({},l,{w:l.w*3}):l),r());
 const bk=kid!=null?(fem?'fslim':'slim'):fem?pk(['fslim','fnormal','fnormal','fcurvy','fcurvy','fheavy']):pk(['slim','normal','normal','normal','strong','strong','heavy']),M=BD3[bk];
 // cabelo
 let HC=HC8[old?(f.hc>=5?f.hc:5+R(2)):(f.hc??0)];HC=jit(HC,r,.45);const HCn=HC;if(!old&&kid==null&&ch(fem?.1:.05))HC=pk(DYED);
 const pool=HAIRS.filter(h=>(h.g==='u'||h.g===(fem?'f':'m'))&&(old?true:!h.old)&&(kid==null||!['Careca','Calvo com lateral','Entradas','Nevou (platinado)','Luzes'].includes(h.n)));
 const hair=f.hair!=null&&HAIRS[f.hair]?HAIRS[f.hair]:old&&ch(.55)?pk(HAIRS.filter(h=>h.old||['Careca','Raspado','Risca de lado','Pra trás (molhado)'].includes(h.n))):pk(pool);
 if(hair.dye&&!old)HC=hair.dye;
 const ageV=f.ageV||0;if(ageV>=40&&!old)HC=mixH(HC,'#a19f9a',Math.min(.8,(ageV-40)/24));
 // roupa (pelo estilo)
 const P0=PALS[L0.pal]||PALS.neutral;let T1=pk(P0.top),T2;if(Array.isArray(T1)){T2=T1[1];T1=T1[0]}else{const Lm=rgb2hsl(...hx2rgb(T1))[2];T2=Lm>.75?pk(['#1d1d22','#c4302b','#2457a8']):Lm<.2?pk(['#f0efeb','#f0efeb','#c4302b','#e8b730']):pk(['#f0efeb','#f0efeb','#1d1d22'])}
 if(f.sh!=null&&L0.pal!=='sport'&&ch(.25))T1=SHIRT[f.sh]||T1;
 let top=f.top||(role==='preso'?'presidio':role==='pm'?'pm':role==='doc'?'jaleco':role==='chef'?'chef':role==='obra'?'colete':role==='terno'?'terno':pk(L0.top));
 let bot=f.bot||(top==='vestido'?'nada':role==='preso'?'presidio':role==='pm'?'farda':role==='chef'?'social':role==='obra'?pk(['jeans','cargo']):role==='terno'||role==='doc'?'social':pk(L0.bot));
 if(bot==='saialonga'&&top==='vestido')bot='nada';
 const shoe=role==='preso'?'chinelo':role==='pm'?'coturno':role==='obra'?'bota':role==='chef'?'loafer':role==='terno'||role==='doc'?'social':pk(L0.shoe);
 let PN=PCOL[pk(P0.pants)];if(role==='preso')PN='#e0702a';if(role==='pm')PN='#2b3445';if(role==='chef')PN='#1f1f23';if(role==='terno'||role==='doc')PN=pk(['#2a2c33','#263247','#3a3d44']);if(bot==='tactel'||bot==='tufao')PN=pk(['#2457a8','#c4302b','#1d1d22','#2f7c4d',T1,'#e8b730','#f0efeb']);if(bot==='camuflada')PN=pk(['#5f6a3f','#7a7350','#4a4f45']);if(bot==='legging')PN=pk(['#1c1c21','#1c1c21','#3a2a4a',T1]);
 const SC=SHC[pk(P0.shoe)],SA=ch(.5)?T1:T2;
 let TC=top==='presidio'?'#e8762a':top==='pm'?'#4b5a6e':top==='jaleco'?'#f0f0ee':top==='chef'?'#f4f4f2':top==='colete'?'#ef7d22':top==='terno'?pk(['#1d1d22','#2b2b44','#3a3d44']):top==='social'||top==='camisa'?(L0.pal==='office'||role?pk(PALS.office.top):T1):T1;
 const A=L0.a||{},aon=k=>A[k]&&ch(A[k]);
 const loose=top==='oversized'||top==='puffer'?3.4:top==='moletom'?2.4:['regata','cropped','tomara','basquete'].includes(top)?.6:top==='terno'||top==='jaqueta'||top==='college'?2:1.3;
 // pose
 const noPocket=['nada','saia','saialonga','legging','short','tactel','tufao'].includes(bot);
 let pose=pk(['solto','solto','bolso','bolso1','segura','cruzado','cabeca','cintura','cintura1','aceno','celular','nuca','atras','solto']);if(kid!=null)pose=pk(['solto','solto','bolso','aceno','atras','cintura1','cabeca']);if(role==='pm'||role==='doc'||role==='chef')pose=pk(['solto','cruzado','atras','cintura1']);
 if(noPocket&&(pose==='bolso'||pose==='bolso1'))pose=pk(['solto','cintura','cintura1']);
 const side=()=>noPocket?pk(['solto','cintura']):pk(['solto','bolso','cintura']);
 const PM={solto:['solto','solto'],bolso:['bolso','bolso'],bolso1:['bolso','solto'],segura:[side(),'segura'],cruzado:['cruzado','cruzado'],cabeca:[side(),'cabeca'],cintura:['cintura','cintura'],cintura1:['solto','cintura'],aceno:[side(),'aceno'],celular:['cel','cel'],nuca:['nuca','nuca'],atras:['atras','atras']};
 const poseL=PM[pose][0],poseR=PM[pose][1];
 // acessórios
 const hatAcc=has('cap')?'cap':has('copcap')?'pm':has('bandana')?'bandana':null;
 let hat=role==='chef'?'chef':role==='obra'?'obra':role==='pm'?'pm':hatAcc==='cap'?pk(['reta','reta','curva','tras','trucker']):hatAcc==='bandana'?'bandana':null;
 if(!hat&&kid==null&&!role){if(aon('cap'))hat=pk(['reta','curva','tras','trucker']);else if(aon('beanie'))hat='touca';else if(aon('bucket'))hat='bucket'}
 if(kid!=null&&!hat&&aon('cap'))hat='curva';
 let shades=has('shades')?pk(['olho','olho','cabeca']):aon('shadesHead')?'cabeca':aon('shadesEye')?'olho':null;if(shades==='cabeca'&&hat&&hat!=='bandana')shades='olho';
 const glasses=has('glasses')||(!shades&&aon('glasses')),chain=has('chain')||(kid==null&&aon('chain')),watch=kid==null&&(aon('watch')||has('chain')&&ch(.4)),hoops=fem&&(aon('hoops')||has('earring')),stud=!fem&&(has('earring')||aon('earring')),ring=aon('ring'),nails=fem&&aon('nails');
 const bag=kid!=null?aon('bag'):!role&&aon('bag'),cross=!bag&&kid==null&&!role&&ch(.12);
 const ids={hair:[]};const hairSh=()=>{const id=G.sh({grp:'hair'});ids.hair.push(id);return id};
 // ---- helper de cabelo (coordenadas antigas convertidas)
 const P={ell:(x,y,rx,ry,c)=>G.ell(OX(x),OY(y),rx*KX,ry*KY,c),poly:(pts,c)=>G.poly(pts.map(p=>[OX(p[0]),OY(p[1])]),c),stroke:(pts,c)=>G.stroke(pts.map(p=>[OX(p[0]),OY(p[1]),p[2]*1.5]),c),lathe:(prof,c,cx)=>G.lathe(prof.map(p=>[OY(p[0]),p[1]*KX]),c,cx==null?48:OX(cx)),rect:(x,y,w,h,c)=>G.rect(OX(x),OY(y),w*KX,h*KY,c),px:(x,y,c)=>G.rect(OX(x),OY(y),KX,KY,c)};
 const Hh={G:P,C:HC,r,R,pk,ns:0,bald:0,part:null,band:null,band2:null,hband:0,slit:0,snap:null,
  cap(o){const vol=o.vol||1,line=o.line||10,temple=o.temple||14,bot=o.bot||temple,y0=Math.floor(5-vol);for(let Y=0;Y<144;Y++)for(let X=36;X<156;X++){const x=IX((X+.5)/S2),y=IY((Y+.5)/S2);if(y<y0||y>bot)continue;const dy=(y-15)/(9.4+vol*.6);if(Math.abs(dy)>1)continue;const hw=(7.9+vol*(y<10?1:.6))*Math.sqrt(1-dy*dy),ax=Math.abs(x-24);if(ax>=hw)continue;let hl=line+Math.pow(ax/6.6,2)*(temple-line)*(o.recede?1.6:1)-(o.peak&&ax<1.5?1:0);if(o.recede&&ax>2.5&&ax<6.5)hl-=1.4*o.recede;if(ax<7.4&&y>hl)continue;if(o.half&&x<24&&y>8.5)continue;G.hp(X,Y,HC)}},
  shv(top,bot,half){const sc=mixH(SKIN,HC,.45);for(let Y=0;Y<144;Y++)for(let X=36;X<156;X++){const x=IX((X+.5)/S2),y=IY((Y+.5)/S2);if(y<top-4||y>bot)continue;const dy=(y-15)/9.4;if(Math.abs(dy)>1)continue;const hw=7.95*Math.sqrt(1-dy*dy),ax=Math.abs(x-24);if(ax>=hw)continue;const hl=top+Math.pow(ax/6.6,2)*(bot-top)*.95;if(half&&x>=24)continue;if(!(ax<7.2&&y>hl))G.hp(X,Y,sc)}Hh.shaved=sc},
  rest(i){if(i<0||i>=G.W*G.H)return;if(!Hh.snap||ids.hair.includes(Hh.snap.sid[i])){G.col[i]=null;G.sid[i]=0;return}G.col[i]=Hh.snap.col[i];G.sid[i]=Hh.snap.sid[i]},
  cut(line,bot,sides){for(let Y=0;Y<160;Y++)for(let X=36;X<156;X++){const x=IX((X+.5)/S2),y=IY((Y+.5)/S2);if(y<line)continue;const ax=Math.abs(x-24),hl=line+Math.pow(ax/7,2)*1.2;if(y>hl&&ax<(sides?6.8:7.2)&&(sides?y<=bot+.5:y<bot)){const i=G.hi(X,Y);if(i>=0&&ids.hair.includes(G.sid[i]))Hh.rest(i)}}},
  curt(to,wavy){for(const s of[-1,1]){const x0=24+s*7.6;P.stroke([[x0,11,3.2],[x0+s*.6,20,3.4],[x0+s*1.4+(wavy?Math.sin(1):0),30,3.4],[x0+s*1.6,to,2.6]],HC)}},
  long(to,hw,wavy){const L=[];for(let y=7;y<=to;y+=2){const w=hw*(y<16?Math.min(1,.75+(y-7)*.03):1)*(y>to-8?1-(y-(to-8))/24:1)+(wavy?Math.sin(y/3.2)*.9:0);L.push([y,w])}P.lathe(L,HC);for(let x=24-hw;x<24+hw;x+=1.6)P.poly([[x,to-.5],[x+1.6,to-.5],[x+.8,to+1.5+R(2)]],HC)},
  jag(x0,x1,y){for(let x=x0;x<=x1;x+=2)P.poly([[x,y-.5],[x+2,y-.5],[x+1,y+1.3]],HC)},
  st(pts){const id=G.sh({grp:'hs'+(++Hh.ns)});ids.hair.push(id);P.stroke(pts,HC);return id}};
 // ================= DESENHO =================
 // 1) cabelo de trás
 G.mode('head');if(hair.back){hairSh();hair.back(Hh)}
 G.mode('body');
 // 2) mochila (atrás)
 const BAGC=jit(pk(['#262626','#2d3e50','#5b2c2c','#2e4a2e','#5a4a8a','#8a5a2c']),r,.3);if(bag){G.sh({grp:'bag'});G.lathe([[50,M.sh+2],[60,M.sh+3.4],[92,M.sh+2.6],[100,M.sh+1]],BAGC)}
 const baggy=['baggy','cargo','presidio','camuflada'].includes(bot),hx=M.hi*.5+.6,kx=baggy?hx+.8:hx+1.4,ax=baggy?hx+1.6:hx+2.6;
 const SOLE=shoe==='chunky'?pk(['#f4f2ec','#e9e3d4']):SC==='#efefec'?'#f6f5f1':pk(['#f2f0ea','#2a2a2e']);const feet=[],socks=(shoe==='slide'||shoe==='chinelo'&&!fem)&&kid==null&&ch(.45),CRC2=pk(['#1d1d22','#2f7c4d','#e8b730','#f0efeb','#c4302b','#2457a8']);
 const PWD={jeans:[2*M.th+2.4,2*M.kn+5.6,2*M.an+8,205.5],baggy:[2*M.th+5,2*M.th+4.6,2*M.th+4.6,205.5],cargo:[2*M.th+4,2*M.th+3.2,2*M.th+2.4,205],presidio:[2*M.th+3,2*M.th+2,2*M.th+1,206],jogger:[2*M.th+3,2*M.kn+4.4,2*M.an+3,202],skinny:[2*M.th+.8,2*M.kn+2,2*M.an+2.4,204],legging:[2*M.th+.3,2*M.kn+1,2*M.an+1,200],flare:[2*M.th+.8,2*M.kn+2.4,2*M.an+14,213],social:[2*M.th+2.2,2*M.kn+5,2*M.an+6.6,206.5],farda:[2*M.th+3,2*M.kn+5,2*M.an+6,194],bermuda:[2*M.th+4,2*M.kn+7.4,0,157],tactel:[2*M.th+4.4,2*M.th+3.6,0,134],short:[2*M.th+2,2*M.th+1.6,0,117]};
 PWD.tufao=PWD.tactel;PWD.camuflada=PWD.cargo;const pw=PWD[bot],skirt=bot==='saia'||bot==='saialonga';
 if(!head){
 // 3) pernas
 for(const s of[-1,1]){G.sh({grp:'leg'+s});G.stroke([[48+s*hx,100,2*M.th],[48+s*kx,153,2*M.kn+1],[48+s*(kx+ax)/2,172,2*M.ca],[48+s*ax,201,2*M.an],[48+s*ax,207,2*M.an]],SKIN)}
 // 4) sapatos
 for(const s of[-1,1]){const fx=48+s*ax;feet.push([s,fx]);G.sh({grp:'shoe'+s});
  if(socks){G.sh({grp:'sock'+s});G.stroke([[fx,196,2*M.an+1.2],[fx,208,2*M.an+1.2]],'#f2f0ea')}
  if(shoe==='chinelo'||shoe==='salto'){G.ell(fx+s*1.4,211.5,6.8,4.2,SKIN);G.sh({grp:'sole'+s,shade:'soft'});G.rect(fx+s*1.4-7.6,214.6,15.2,2.8,shoe==='salto'?SC:pk(['#f0c233','#2f7c4d','#2457a8','#c4302b','#1d1d22','#f0efeb']))}
  else if(shoe==='bota'||shoe==='coturno'){G.rect(fx-6.6,186,13.2,24,SC);G.ell(fx+s*2.2,209.5,9,5.8,SC);G.sh({grp:'sole'+s,shade:'soft'});G.rect(fx+s*2.2-9.8,213.6,19.6,4.2,'#1a1412')}
  else if(shoe==='loafer'||shoe==='social'){G.ell(fx+s*2,210,10,6,SC);G.sh({grp:'sole'+s,shade:'soft'});G.rect(fx+s*2-10.4,214.4,20.8,3,'#141416')}
  else if(shoe==='slide'){G.ell(fx+s*1.6,210.5,7.6,4.6,socks?'#f2f0ea':SKIN);G.sh({grp:'strap'+s});G.rect(fx+s*1.6-7.4,206.6,14.8,4.6,SC==='#efefec'?'#1d1d22':SC);G.sh({grp:'sole'+s,shade:'soft'});G.rect(fx+s*1.6-8.4,214,16.8,3.6,'#f2f0ea')}
  else if(shoe==='croc'){G.ell(fx+s*2,209,9.6,6.6,CRC2);G.sh({grp:'sole'+s,shade:'soft'});G.rect(fx+s*2-10,213.4,20,3.6,tn(CRC2,-1))}
  else if(shoe==='bota_am'){G.rect(fx-6.8,188,13.6,20,'#c8912e');G.ell(fx+s*2.2,209,9.6,6,'#c8912e');G.sh({grp:'sole'+s,shade:'soft'});G.rect(fx+s*2.2-10,213.4,20,4.2,'#3a2414')}
  else if(shoe==='sapatilha'){G.ell(fx+s*1.4,211.5,7.6,4.6,SC);G.sh({grp:'sole'+s,shade:'soft'});G.rect(fx+s*1.4-8,215,16,2.2,'#2a2a2e')}
  else{const big=shoe==='chunky'||shoe==='mola';if(shoe==='cano')G.rect(fx-6.8,192,13.6,14,SC);G.ell(fx+s*2.4,208.6,big?11.4:9.8,big?7:6.2,SC);G.sh({grp:'sole'+s,shade:'soft'});G.rect(fx+s*2.4-(big?11.8:10.2),big?212.4:213.4,big?23.6:20.4,big?5.6:4.2,shoe==='mola'?'#9aa1ab':SOLE)}}
 // 5) calça / saia
 const snapP={col:G.col.slice(),sid:G.sid.slice()},pid0=G.SH.length;
 if(pw){G.sh({grp:'pant'});G.lathe([[90.5,M.wa+1.2],[98,M.hi+1],[106,M.hi+1.4]],PN);
  for(const s of[-1,1]){G.sh({grp:'pant'});const e=pw[3];if(e<160){const t=(e-100)/53;G.stroke([[48+s*hx,100,pw[0]],[48+s*(hx+(kx-hx)*t),e,pw[1]]],PN)}else G.stroke([[48+s*hx,100,pw[0]],[48+s*kx,153,pw[1]],[48+s*ax,e,pw[2]]],PN)}}
 if(pw){const yh=Math.floor(G.Y(pw[3]));for(let y=yh;y<RH;y++)for(let x=0;x<RW;x++){const i=y*RW+x;if(G.sid[i]>=pid0){G.col[i]=snapP.col[i];G.sid[i]=snapP.sid[i]}}}
 if(skirt){G.sh({grp:'pant'});const e=bot==='saia'?128:204;G.lathe([[90.5,M.wa+1.2],[100,M.hi+1.4],[e,M.hi+(bot==='saia'?5:9)]],PN)}
 // vão entre as pernas
 if(!skirt&&bot!=='nada'){const e=pw?pw[3]:0;for(let y=112;y<=218;y+=.25){const gw=(baggy?.5:.8)+Math.max(0,y-112)*(baggy?.008:.03);const isP=y<e;for(let x=48-gw;x<48+gw;x+=.25){const g=G.grp(x,y);if(g&&(g==='pant'||/^leg/.test(g))&&(isP||g!=='pant'))G.clr(G.X(x),G.Y(y))}}}
 }
 // 6) tronco
 G.sh({grp:'skin'});G.lathe([[38,M.nk],[44,M.nk+.3],[46,M.nk+3],[47.5,M.sh-6],[49.5,M.sh-1.6],[52,M.sh],[56,M.ch+.4],[62,M.ch+M.bu*.5],[70,(M.ch+M.wa)/2+(M.belly?2:0)],[84,M.wa+(M.belly?1.5:0)],[92,M.wa+.6],...(bot==='nada'||bot==='short'||top==='cropped'?[[100,M.hi]]:[])],SKIN);
 const hood=top==='moletom'&&ch(.7);if(hood){G.sh({grp:'hood'});G.lathe([[38,M.nk+4.5],[42,M.nk+7.5],[46,M.nk+8.5],[48,M.nk+6]],TC)}
 // 7) parte de cima
 const HEM={tee:99,raglan:99,jersey:100,oversized:108,regata:98,basquete:100,cropped:78,tomara:80,blusa:96,moletom:104,jaqueta:100,college:100,xadrez:100,havaiana:98,polo:98,camisa:97,social:93,terno:104,puffer:102,pm:96,jaleco:150,chef:100,colete:98,presidio:100,vestido:fem&&kid==null?pk([140,176,190]):150};
 const hem=HEM[top]||99,tank=['regata','basquete','tomara'].includes(top),Lb=loose;
 let TP=tank?(top==='tomara'?[[58,M.ch+.4+M.bu],[64,M.ch+.5+M.bu*.7]]:[[45.5,M.nk+2.6],[48,M.nk+4.6],[52,M.ch-2],[57,M.ch+.6+M.bu],[64,M.ch+.6+M.bu*.6]]):[[45.2,M.nk+2.2],[47,M.sh-5+Lb*.5],[49,M.sh-1+Lb],[52,M.sh+.6+Lb],[57,M.ch+1+Lb+M.bu],[64,M.ch+.8+Lb+M.bu*.6]];
 if(top==='blusa'&&fem)TP[0]=[47.4,M.nk+4.2];
 TP=TP.concat([[72,(M.ch+M.wa)/2+Lb+.6+(M.belly?2:0)],[84,M.wa+Lb+1+(M.belly?1.6:0)],[92,M.wa+Lb+1.6],[100,M.hi+Lb+.6],[110,M.hi+Lb+1.2],[150,M.hi+Lb+2]]);
 const TPc=[];for(let k=0;k<TP.length;k++){if(TP[k][0]<=hem)TPc.push(TP[k]);else{const a=TP[k-1],b=TP[k],t=(hem-a[0])/(b[0]-a[0]);TPc.push([hem,a[1]+(b[1]-a[1])*t]);break}}
 const topId=G.sh({grp:'top'});G.lathe(TPc,TC);const topHW=y=>{for(let k=0;k<TPc.length-1;k++){const a=TPc[k],b=TPc[k+1];if(y>=a[0]&&y<=b[0])return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}return null};
 if(top==='vestido'){G.sh({grp:'top'});G.lathe([[90,M.wa+1.2],[100,M.hi+1.8],[hem,M.hi+4+(hem-100)*.09]],TC)}
 if(top==='jaleco'){G.sh({grp:'top'});G.lathe([[96,M.hi+1.4],[hem,M.hi+3]],TC)}
 // camisa por dentro (jaqueta aberta, terno, jaleco, xadrez)
 const openF=['jaqueta','college','terno','jaleco','xadrez'].includes(top)||top==='havaiana'&&ch(.4);const IN=top==='terno'?pk(['#f2f2f0','#cfe0f5']):top==='jaleco'?pk(['#5b8fc7','#e8e8e8','#7aa36f','#2b3a55']):pk(['#f0efeb','#1d1d22','#7a2f42','#bfc4ca',T2]);
 if(openF){G.sh({grp:'in'});G.poly([[48-4.6,45.6],[48+4.6,45.6],[48+5.6,hem-.5],[48-5.6,hem-.5]],IN)}
 // 8) braços
 const sleeve=tank||top==='cropped'&&ch(.4)?'none':['moletom','jaqueta','college','xadrez','puffer','social','terno','jaleco','chef','camisa'].includes(top)&&!(top==='camisa'&&ch(.4))||top==='pm'&&ch(.3)?'long':top==='oversized'?'elbow':top==='blusa'&&ch(.4)?'long':'short';
 const SLC=top==='college'?pk(['#f0efeb','#e9e4d8','#1d1d22']):TC;
 const arms=[],cl=Math.max(M.sh+2.2,M.hi+M.wr+1.8);for(const s of[-1,1]){const p=s===1?poseR:poseL,S=[48+s*(M.sh-4.5),52.5];let E,Wr;
  if(p==='bolso'){E=[48+s*Math.max(M.sh+2.6,M.hi+1),81];Wr=[48+s*(M.hi-2.4),101]}else if(p==='cruzado'){E=[48+s*(M.sh+.8),84];Wr=[48-s*8,76]}else if(p==='cel'){E=[48+s*(M.sh+1),84];Wr=[48+s*3.5,75]}else if(p==='cabeca'){E=[48+s*(M.sh+9.5),36];Wr=[48+s*10,17]}else if(p==='nuca'){E=[48+s*(M.sh+9),33];Wr=[48+s*7,15]}else if(p==='aceno'){E=[48+s*(M.sh+8.5),66];Wr=[48+s*(M.sh+9.5),44]}else if(p==='cintura'){E=[48+s*(M.sh+8),78];Wr=[48+s*(M.wa+3.2),93]}else if(p==='atras'){E=[48+s*Math.max(M.sh+1.2,(M.sh+cl)/2),82];Wr=[48+s*(cl-2.2),100]}else if(p==='segura'){E=[48+s*Math.max(M.sh+1.8,(M.sh+cl)/2+.8),84];Wr=[48+s*cl,106]}else{E=[48+s*Math.max(M.sh+1.6,(M.sh+cl)/2+.8),84];Wr=[48+s*cl,109]}
  arms.push({s,p,S,E,W:Wr})}
 const drawArm=A=>{const{s,p,S,E,W:Wr}=A,SL=Lb+1.7;G.sh({grp:'arm'+s});G.stroke([[...S,2*M.ua],[...E,2*M.fa+.8],[...Wr,2*M.wr]],SKIN);
  if(sleeve!=='none'){const sn={col:G.col.slice(),sid:G.sid.slice()},sid0=G.SH.length;G.sh({grp:'slv'+s});if(sleeve==='short'||sleeve==='elbow'){const tm=sleeve==='short'?.6:.97,m=[S[0]+(E[0]-S[0])*(tm+.12),S[1]+(E[1]-S[1])*(tm+.12)];G.stroke([[S[0],S[1]-1,2*M.ua+SL+1],[...m,sleeve==='short'?2*M.ua+SL-.4:2*M.fa+SL+1.4]],SLC);const ux=E[0]-S[0],uy=E[1]-S[1],LL=Math.hypot(ux,uy),cx0=G.X(S[0]),cy0=G.Y(S[1]),lim2=tm*LL*S2,bx0=Math.max(0,Math.floor(Math.min(cx0,G.X(E[0]))-40)),bx1=Math.min(RW,Math.ceil(Math.max(cx0,G.X(E[0]))+40)),by0=Math.max(0,Math.floor(Math.min(cy0,G.Y(E[1]))-40)),by1=Math.min(G.H,Math.ceil(Math.max(cy0,G.Y(E[1]))+40));for(let y=by0;y<by1;y++)for(let x=bx0;x<bx1;x++){const i=y*RW+x;if(G.sid[i]<sid0)continue;const pr=((x+.5-cx0)*ux+(y+.5-cy0)*uy)/LL;if(pr>lim2){G.col[i]=sn.col[i];G.sid[i]=sn.sid[i]}}}else{const w2=[E[0]+(Wr[0]-E[0])*.86,E[1]+(Wr[1]-E[1])*.86];G.stroke([[...S,2*M.ua+SL],[...E,2*M.fa+SL],[...w2,2*M.wr+SL-.4]],SLC)}}
  if(p!=='bolso'&&p!=='atras'){const dx=Wr[0]-E[0],dy=Wr[1]-E[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;G.sh({grp:'hand'+s});G.ell(Wr[0]+ux*5.6,Wr[1]+uy*5.6,M.hd*1.12,p==='cruzado'||p==='cel'||p==='cintura'||p==='nuca'?M.hd:7,SKIN);if(p!=='cruzado'&&p!=='cel'&&p!=='nuca')G.ell(Wr[0]+ux*3.4-s*2.6,Wr[1]+uy*3.4,1.5,3,SKIN);A.hc=[Wr[0]+ux*5.6,Wr[1]+uy*5.6];A.u=[ux,uy]}};
 const front=arms.filter(a=>a.p!=='cabeca');front.sort((a,b)=>a.p==='cruzado'&&b.p==='cruzado'?a.s-b.s:0);for(const A of front)drawArm(A);if(poseL==='cel'){G.sh({grp:'item'});G.rect(45,70.5,6,9.5,'#1c1d22');G.sh({grp:'item2',shade:'flat'});G.rect(45.8,71.3,4.4,7.6,'#4a7ab8')}
 for(const A of arms)if(A.p==='bolso'){G.sh({grp:'pant'});G.ell(A.W[0],A.W[1]+1.5,M.hd+1,3.2,PN)}
 // celular / carteira na mão
 const held=arms.find(a=>a.p==='segura');let heldK=null;if(held&&held.hc){heldK=pk(['cel','cel','carteira','lata']);G.sh({grp:'item'});const[hx2,hy2]=held.hc;if(heldK==='cel')G.rect(hx2-2.6,hy2-1,5.2,10,'#1c1d22');else if(heldK==='carteira')G.rect(hx2-4,hy2,8,6.5,pk(['#2a1d14','#1d1d22','#5a2c2c']));else G.rect(hx2-2.6,hy2-1.5,5.2,8,pk(['#c4302b','#e8b730','#2f7c4d','#d0d4da']))}
 // alça de bolsa transversal / mochila
 const CRC=pk(['#1d1d20','#3b2414','#2b2b44','#5a5a3c']);if(cross){const s=pk([-1,1]);G.sh({grp:'strap'});G.stroke([[48+s*(M.sh-6),49,2.4],[48-s*(M.hi-1),96,2.4]],'#18181b');G.sh({grp:'xbag'});G.rect(48-s*(M.hi+1)-6,92,12,10,CRC)}
 if(bag){for(const s of[-1,1]){G.sh({grp:'strap'});G.stroke([[48+s*(M.nk+4),47,2.6],[48+s*(M.ch-3),72,2.6],[48+s*(M.ch-1),82,2.2]],tn(BAGC,-1))}}
 // 9) cabeça
 G.mode('head');const jaw=fem?pk(['femv','femv','oval']):pk(['square','square','round','oval']),fw=fem?.96:1;
 G.sh({grp:'ear'});G.ell(36.6,27.5,2.4,4.2,SKIN);G.ell(59.4,27.5,2.4,4.2,SKIN);
 const headId=G.sh({grp:'head'});G.lathe(JAW3[jaw].map(([y,w])=>[y,w*fw]),SKIN);
 // barba
 let beard=fem||kid!=null?0:f.bd?pk([['stub','cav','fina'],['cav','fina','bigode','strap','cav'],['cheia','cheia','lenhador','cav']][Math.min(2,f.bd-1)]):ch(.12)?'stub':0;
 const BC=mixH(DYED.includes(HC)||hair.dye?HCn:HC,'#000',.12);
 if(beard==='cheia'||beard==='lenhador'){hairSh();G.poly([[37.2,25.5],[38.2,31],[40.6,32.8],[44,32.3],[48,32.1],[52,32.3],[55.4,32.8],[57.8,31],[58.8,25.5],[58.7,33],[56,38.6],[51.6,41.8],[48,beard==='lenhador'?47:43],[44.4,41.8],[40,38.6],[37.3,33]],BC)}
 if(beard==='cav'){hairSh();G.poly([[43.4,32.6],[48,31.9],[52.6,32.6],[53.2,34.3],[51,33.4],[48,33.3],[45,33.4],[42.8,34.3]],BC);G.poly([[45,36.8],[51,36.8],[51.4,40.6],[48,42.4],[44.6,40.6]],BC)}
 if(beard==='bigode'){hairSh();G.poly([[42.4,32.4],[48,31.7],[53.6,32.4],[54,34.6],[48,33.8],[42,34.6]],BC)}
 if(beard==='strap'){hairSh();G.stroke([[37.6,25.5,2.2],[38.2,33,2.4],[41.2,38.6,2.6],[48,41.8,2.8],[54.8,38.6,2.6],[57.8,33,2.4],[58.4,25.5,2.2]],BC);G.poly([[43.4,32.8],[48,32.2],[52.6,32.8],[52.8,33.9],[48,33.4],[43.2,33.9]],BC)}
 // cabelo da frente
 Hh.snap={col:G.col.slice(),sid:G.sid.slice()};hairSh();hair.front(Hh);
 if(Hh.hband){G.sh({grp:'acc'});P.lathe([[7.2,8.6],[9.2,8.6]],pk(['#e04b3c','#f0c233','#2f7c4d','#f0efeb','#8b4fd0']))}
 // chapéus
 const capC=jit(hat==='pm'?'#26324a':pk(['#1d1d22','#f0efeb',T1,T1,'#2457a8','#c4302b','#2f7c4d','#bfc4ca']),r,.2);
 if(hat&&hat!=='bandana'){const yb=Math.floor(OY(hat==='touca'?9.6:10.4)*S2);for(let Y=0;Y<yb;Y++)for(let X=0;X<RW;X++){const i=G.hi(X,Y);if(i>=0&&ids.hair.includes(G.sid[i]))Hh.rest(i)}for(let Y=yb;Y<yb+24;Y++)for(let X=0;X<RW;X++){if(Math.abs(X+.5-96)<29)continue;const i=G.hi(X,Y);if(i>=0&&ids.hair.includes(G.sid[i])&&!(hair.back&&Y>yb+12))Hh.rest(i)}}
 if(hat==='reta'||hat==='curva'||hat==='trucker'||hat==='pm'){G.sh({grp:'hat'});P.ell(24,8.2,8.9,5.8,capC);if(hat==='trucker'){G.sh({grp:'hat2'});P.ell(24,8.6,8.9,5.2,'#f0efeb');G.sh({grp:'hat'});P.poly([[17,4.5],[31,4.5],[30.5,10.6],[17.5,10.6]],capC)}G.sh({grp:'brim'});if(hat==='curva')P.poly([[15.5,10.4],[32.5,10.4],[31.5,13.2],[16.5,13.2]],tn(capC,-1));else P.rect(14.2,10.5,19.6,2.2,hat==='pm'?'#111':tn(capC,-1))}
 if(hat==='tras'){G.sh({grp:'hat'});P.ell(24,8.4,8.8,5.6,capC);G.sh({grp:'brim'});P.rect(21,10.2,6,1.4,tn(capC,-2))}
 if(hat==='touca'){G.sh({grp:'hat'});P.ell(24,7.6,8.9,6.4,capC);G.sh({grp:'brim'});P.rect(15,9.4,18,3.2,tn(capC,1))}
 if(hat==='bucket'){G.sh({grp:'hat'});P.ell(24,7.6,8.4,5.2,capC);G.sh({grp:'brim'});P.poly([[15,10],[33,10],[35,13.4],[13,13.4]],tn(capC,-1))}
 if(hat==='bandana'){G.sh({grp:'hat'});P.lathe([[8.2,8.3],[10.8,8.4]],pk(['#c63a32','#2457a8','#1d1d22']));P.poly([[31,9],[34.5,11.5],[33,13]],pk(['#c63a32','#2457a8']))}
 if(hat==='chef'){G.sh({grp:'hat'});P.rect(15.6,5.8,16.8,4.2,'#f2f2f0');G.sh({grp:'hat2'});for(const[x,y,rr]of[[18.6,2.6,3.6],[24,1.2,4],[29.4,2.6,3.6],[21,3.8,3],[27,3.8,3]])P.ell(x,y,rr,rr*.9,'#f7f7f5')}
 if(hat==='obra'){G.sh({grp:'hat'});P.ell(24,8.4,9.2,6.4,'#f5c518');G.sh({grp:'brim'});P.rect(13.4,10.5,21.2,1.8,'#d9a90f')}
 if(shades==='cabeca'){G.sh({grp:'glassH',shade:'soft'});G.rect(37,12.5,9,4,'#18181c');G.rect(50,12.5,9,4,'#18181c');G.rect(45,13.4,6,1.4,'#bfc4ca')}
 // 10) braço levantado (por cima da cabeça)
 for(const A of arms)if(A.p==='cabeca'){G.mode('body');drawArm(A);G.mode('head')}
 // ================= LUZ, SOMBRA, CONTORNO =================
 G.shade();G.inner();
 G.sh({shade:'flat',ol:0});G.mode('head');
 // textura do cabelo (pixels reais; geometria em coordenadas de desenho)
 const hairSet=new Set(ids.hair),tex=hair.tex,dyR=G.T.dy*S2,isH=(x,y)=>{const i=G.hi(x,y);return i>=0&&hairSet.has(G.sid[i])},onHd=(x,y)=>{const i=G.hi(x,y);return i>=0&&G.sid[i]===headId},F=(x,y,c)=>G.hp(x,y,c),FM=(x,y,c)=>{G.hp(x,y,c);G.hp(191-x,y,c)};
 for(let y=0;y<Math.min(G.lim,(G.T.dy+115)*S2);y++)for(let x=0;x<RW;x++){const i=y*RW+x;if(!hairSet.has(G.sid[i])||!G.col[i]||G.km[i]===-3)continue;const c=G.col[i],xd=(x+.5)/S2,yd=(y-dyR+.5)/S2;let n=null;
  if(tex==='liso'||tex==='luzes'||tex==='ondas'){const wav=tex==='ondas'?Math.sin(yd/3.4)*1.6:Math.sin(yd/9)*.6,u=yd<24&&Math.abs(xd-48)<12?Math.atan2(yd-3,xd-48)*26:(xd+wav)*1.6,si=Math.floor(u),fr=u-si,band=yd<24?Math.abs(yd-(OY(5)+Math.abs(xd-46)*.25))<2.2:((yd+si*1.3)%22)<3.5;
   if(fr<.13)n=tn(c,-1);else if(h2(si,7,1)<.22)n=tn(c,-1);else if(band&&fr>.3&&fr<.8)n=tn(c,xd<50?2:1);else if(fr>.45&&fr<.6&&h2(x,y,3)<.35)n=tn(c,1);if(tex==='luzes'&&h2(si,3,2)<.3&&fr>.2)n=tn(c,2)}
  else if(tex==='crespo'||tex==='cacho'){const g=tex==='cacho'?8:5,cx0=Math.floor(x/g),cy0=Math.floor(y/g);let b1=1e9,b2=1e9,bx=0,by=0,br=1;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const cx2=cx0+k,cy2=cy0+j,ox=cx2*g+h2(cx2,cy2,4)*g,oy=cy2*g+h2(cx2,cy2,6)*g,d=Math.hypot(x+.5-ox,y+.5-oy);if(d<b1){b2=b1;b1=d;bx=x+.5-ox;by=y+.5-oy;br=g*(.62+h2(cx2,cy2,9)*.3)}else if(d<b2)b2=d}
   const L=-(bx+by)/(Math.hypot(bx,by)+.01),q=b1/br;if(b2-b1<1.1)n=tn(c,-1);else if(q<.55&&L>.35)n=tn(c,1);else if(q>.7&&L<-.2)n=tn(c,-1);if(n===null&&tex==='crespo'&&h2(x,y,3)<.12)n=tn(c,-1)}
  else if(tex==='twist'||tex==='dread'){const w=((y%6)+6)%6;if(w===0)n=tn(c,-1);else if(w===3&&x%2===0)n=tn(c,1)}
  else if(tex==='braid'){const w=((x+y)%6+6)%6;if(w===0||(w===1&&y%2===0))n=tn(c,-1);else if(w===3)n=tn(c,1)}
  else if(tex==='nago'){const q=((x-96)%7+7)%7;if(q===0)n=tn(c,-2);else if(q===1)n=tn(c,-1);else if(q===4&&y%3===0)n=tn(c,1)}
  else if(tex==='shave'||tex==='shave2'){if(h2(x,y,5)<.4)n=tn(c,-1)}
  if(n)G.col[i]=n}
 if(['liso','ondas','luzes'].includes(tex)||hair.shine)for(let x=76;x<=102;x++){const yr=Math.round(OY(4.6)*S2+Math.pow((x-88)/12,2)*6),i=G.hi(x,yr);if(i>=0&&hairSet.has(G.sid[i])&&G.km[i]!==-3){G.col[i]=tn(G.col[i],2);const j=i+RW;if(hairSet.has(G.sid[j])&&h2(x,yr,1)<.6)G.col[j]=tn(G.col[j],1)}}
 if(Hh.part!=null)G.line(OX(Hh.part)+.2,OY(6),OX(Hh.part)+.2,OY(9.4),SKD);
 if(Hh.band){const bc=pk(['#e04b3c','#f0c233','#1d1d22','#e45c9b','#2457a8']);for(const b of[Hh.band,Hh.band2])if(b)G.rect(OX(b[0])-2,OY(b[1])-1,4,2,bc)}
 if(Hh.bald&&!hat){for(let y=20;y<=32;y++)for(let x=76;x<=94;x++){const d=((x-84)/7)**2+((y-25)/3.2)**2;if(d<1&&onHd(x,y))F(x,y,tn(SKIN,d<.4?2:1))}}
 // estrutura do rosto
 for(let y=26;y<=40;y++)for(let x=74;x<=98;x++){const d=((x-84)/9)**2+((y-32)/4)**2;if(d<.5&&onHd(x,y)&&!isH(x,y)){const i=G.hi(x,y);G.col[i]=tn(G.col[i],1)}}
 for(const[x,y]of[[79,66],[80,67],[81,68],[104,60],[105,61],[105,62]])if(onHd(x,y)){const i=G.hi(x,y);G.col[i]=tn(G.col[i],-1)}
 for(const[x,y]of[[94,76],[95,76],[96,76],[97,76],[95,77],[96,77]])if(onHd(x,y)){const i=G.hi(x,y);G.col[i]=tn(G.col[i],1)}
 // olheira/órbita, filtro do lábio, brilho no contorno do cabelo
 for(const sx of[1,-1])for(let y=42;y<=45;y++)for(let x=72;x<=80;x++){const xx=sx>0?x:191-x;if(!onHd(xx,y)||isH(xx,y))continue;if((y===42||y===43)&&(x+y)%2)continue;const i=G.hi(xx,y);G.col[i]=tn(G.col[i],-1)}
 for(const[x,y]of[[95,64],[96,64],[95,65]])if(onHd(x,y))F(x,y,tn(G.col[G.hi(x,y)],-1));
 for(let y=0;y<Math.min(G.lim,(G.T.dy+60)*S2);y++)for(let x=1;x<RW;x++){const i=y*RW+x;if(!hairSet.has(G.sid[i])||G.km[i]===-3)continue;const L=G.sid[i-1];if(!hairSet.has(L)&&x<100){G.col[i]=tn(G.col[i],1);if(hairSet.has(G.sid[i+1])&&G.km[i+1]!==-3&&(y%2))G.col[i+1]=tn(G.col[i+1],1)}}
 // orelhas
 for(const[x,y,k]of[[71,48,2],[70,49,2],[70,50,2],[70,51,2],[70,52,2],[70,53,2],[70,54,2],[71,55,2],[72,56,2],[73,57,1],[72,51,1],[72,52,1],[73,53,1],[71,59,1],[72,60,1]]){FM(x,y,k===2?SKD2:SKD)}
 // olhos
 const EY=fem?(kid!=null?'grande':pk(['femA','femA','femB','femB','fem2'])):kid!=null?'grande':old?pk(['cansado','normal']):pk(['normal','normal','amendoa','amendoa','intenso','grande']),et=EYE3[EY];
 const lightSk=SKIN===SK8[0]||SKIN===SK8[1]||SKIN===SK8[2],IRC=pk(lightSk?IRIS2:IRIS2.slice(0,3).concat(IRIS2[6]));
 const lash=fem?'#120a0e':mixH(tn(SKIN,-5),'#100a0c',.65),EC={k:lash,K:'#0a0608',w:'#f4efe8',W:mixH('#f4efe8',SKD,.45),I:tn(IRC,-1),i:IRC,j:tn(IRC,1),h:'#ffffff',p:mixH(tn(IRC,-3),'#0a0608',.65),c:SKD,s:SKD,d:SKD2};
 const EYEP=[];et.r.forEach((row,j)=>[...row].forEach((c,k)=>{if(c==='.')return;const x=74+k,y=et.y+j;for(const xx of[x,191-x]){F(xx,y,EC[c]);const i=G.hi(xx,y);if(i>=0)EYEP.push([i,EC[c],c,j])}}));
 if(fem&&ch(.55)){const mk=pk(['#8a4fd0','#c06a8a','#3b78d6','#a8743a','#2a2a2a','#d4a04a','#c05030']);for(let y=et.y-3;y<et.y+1;y++)for(let x=73;x<=90;x++)for(const xx of[x,191-x]){const i=G.hi(xx,y);if(i>=0&&G.sid[i]===headId&&!'kKwWIijhp'.includes(String(EYEP.find(e=>e[0]===i)?.[2]||'')))G.col[i]=mixH(G.col[i],mk,y>=et.y-1?.5:.28)}}
 // sobrancelhas
 const HB=DYED.includes(HC)||hair.dye?HCn:HC,BRC=rgb2hsl(...hx2rgb(HB))[2]>.55?mixH(HB,'#3a2416',.55):mixH(tn(HB,-1),SKIN,.06),BRD=tn(BRC,-1),bt=BROW3[fem?pk(['fem3','fem3','fem2','arco']):f.brow||f.mo===2?'brava':old?pk(['reta','arco']):pk(['reta','reta','grossa','grossa','alta'])];
 bt.forEach((row,j)=>[...row].forEach((c,k)=>{if(c==='.')return;FM(74+k,39+j,c==='B'||j===0?BRD:BRC)}));
 if(!fem&&kid==null&&ch(.14))for(let y=38;y<=44;y++)for(const x of[79,80]){const i=G.hi(x,y);if(i>=0&&(G.col[i]===BRC||G.col[i]===BRD))G.col[i]=SKIN}
 // nariz
 const nt=NOSE3[fem||kid!=null?pk(['pequeno','pequeno','reto']):pk(['reto','reto','largo','pequeno','longo','adunco'])],NC={s:SKD,d:SKD2,h:SKL};nt.r.forEach((row,j)=>[...row].forEach((c,k)=>{if(c!=='.')F(88+k,nt.y+j,NC[c])}));
 // boca
 const mo=f.mo??R(4),mi=mo===1&&ch(.4)?4:Math.min(mo,3),mt=MOUTH3[fem?'f':'m'][mi];
 const LIP=fem?pk(['#b53a4a','#8e2f3f','#c96a7a','#a8584c','#7a2e3e','#d07070',mixH(SKIN,'#8e3a40',.45),mixH(SKIN,'#8e3a40',.3)]):null;
 const MC=fem?{u:LIP,U:tn(LIP,-1),m:tn(LIP,-3),L:tn(LIP,1),h:tn(LIP,2),t:'#f3eee8',T:'#d8d0c8',s:SKD}:{u:mixH(SKIN,'#b06058',.12),m:mixH(tn(SKIN,-3),'#2a1612',.3),l:mixH(SKIN,'#c0605a',.2),L:mixH(SKIN,'#e0a090',.14),t:'#efe9e2',T:'#cfc6bc',s:SKD};
 mt.r.forEach((row,j)=>[...row].forEach((c,k)=>{if(c==='.')return;const x=86+k,y=mt.y+j;if((c==='s'||c==='u')&&isH(x,y))return;F(x,y,MC[c])}));
 // bochecha, sardas, pintas, rugas
 if(fem||kid!=null&&ch(.5)){for(let y=58;y<=65;y++)for(let x=74;x<=86;x++){const d=((x-80)/5)**2+((y-61.5)/2.4)**2;if(d<1)for(const xx of[x,191-x]){const i=G.hi(xx,y);if(i>=0&&G.sid[i]===headId)G.col[i]=mixH(G.col[i],'#e0607a',d<.4?.22:.12)}}}
 if(old||ageV>=56){for(const y of[33,36])for(let x=82;x<=109;x++)if(x%5!==0&&onHd(x,y)&&!isH(x,y))F(x,y,SKD);for(let t=0;t<=1;t+=.1){const x=Math.round(88-t*4),y=Math.round(61+t*10);for(const xx of[x,191-x])if(onHd(xx,y))F(xx,y,SKD)}for(const[x,y]of[[73,46],[72,48],[73,50]])FM(x,y,SKD)}
 if(beard==='stub'||beard==='fina'){for(let y=52;y<=84;y++)for(let x=70;x<=121;x++){if(!onHd(x,y))continue;const ax=Math.abs(x+.5-96);if(y<62&&ax<16)continue;if(y>=63&&y<=73&&ax<11)continue;const i=G.hi(x,y);G.col[i]=mixH(G.col[i],BC,h2(x,y,2)<.35?.3:.14)}if(beard==='fina'){for(let x=88;x<=103;x++)F(x,64,mixH(SKIN,BC,.8));for(let y=74;y<=83;y++)for(let x=94;x<=97;x++)F(x,y,BC)}}
 if(ch(.14)&&!old){for(let k=0;k<12;k++){const x=78+R(36),y=56+R(7);if(onHd(x,y))F(x,y,SKD)}}
 if(ch(.1)){const x=pk([80,110,84,107]),y=pk([60,66,70]);F(x,y,tn(SKIN,-3));F(x+1,y,tn(SKIN,-2))}
 if(has('scar')||!fem&&kid==null&&ch(.08)){for(let t=0;t<=1;t+=.08){const x=Math.round(109+t*4),y=Math.round(37+t*14);F(x,y,tn(SKIN,1));F(x+1,y,SKD)}}
 if(!fem&&kid==null&&!role&&ch(.04))for(const[x,y]of[[112,58],[112,59],[111,60],[112,60],[112,61]])F(x,y,'#2c3446');
 if(kid==null&&ch(fem?.2:.08)){const x=pk([89,102]);F(x,62,'#e8ecf0');F(x,63,'#9aa1ab')}
 // óculos
 if(shades==='olho'){const sty=pk(['wrap','redondo','quadrado','aviador']),LC=pk(['#16161a','#2a1d14','#1d2a3a','#3a1d2a']),FR=pk(['#0e0e10','#c9a646','#bfc4ca']),GL='#8aa0c4';
  if(sty==='wrap'){for(let x=70;x<=121;x++){F(x,44,FR);for(let y=45;y<=52;y++)if(!(y>=50&&x>=91&&x<=100))F(x,y,y===45?tn(LC,1):LC)}for(const[x,y]of[[78,46],[79,46],[80,46],[77,47],[106,46],[107,46]])F(x,y,GL)}
  else for(const x0 of[74,102]){const y1=sty==='aviador'?55:52;for(let y=44;y<=y1;y++)for(let x=x0;x<x0+16;x++){const edge=y===44||x===x0||x===x0+15||y===y1;const round=sty!=='quadrado'&&(y===y1||y===44)&&(x<x0+2||x>x0+13);if(round)continue;F(x,y,edge?FR:LC)}F(x0+3,46,GL);F(x0+4,46,GL);F(x0+3,47,GL);for(let x=90;x<=101;x++)F(x,47,FR)}
  for(const x of[70,71,72,73])FM(x,46,FR)}
 if(glasses&&shades!=='olho'){const FR=pk(['#1b1b1d','#6b4a2a','#c9a646','#7a2f42','#2b3a55']);for(const x0 of[74,101]){for(let x=x0;x<=x0+16;x++){F(x,42,FR);F(x,55,FR)}for(let y=42;y<=55;y++){F(x0,y,FR);F(x0+16,y,FR)}F(x0+2,44,'#e8eef4');F(x0+3,44,'#e8eef4');F(x0+2,45,'#e8eef4')}for(let x=91;x<=100;x++)F(x,46,FR);for(const x of[70,71,72,73])FM(x,45,FR)}
 // brincos
 if(hoops){const ec=pk(['#f2c94c','#f2c94c','#e8e8f0']),big=ch(.6),rr=big?4.2:2.6;for(const cx of[71,120]){if(isH(cx,62))continue;for(let y=60;y<=72;y++)for(let x=cx-6;x<=cx+6;x++){const d=Math.hypot(x+.5-cx,y+.5-(62+rr));if(Math.abs(d-rr)<.75&&y>=62)F(x,y,(x<cx)?ec:tn(ec,-1))}}}
 else if(stud||fem&&ch(.4)){const ec=pk(['#f2c94c','#e8e8f0','#dfe3e8']);for(const x of[70,120])if(!isH(x,61)&&(x===70||ch(.6))){F(x,61,ec);F(x+1,61,ec);F(x,62,tn(ec,-1));F(x+1,62,tn(ec,-1))}}
 // ---- detalhes do corpo
 G.mode('body');const gP=(x,y)=>G.grp(x,y),onT=(x,y)=>gP(x,y)==='top',tp=(x,y,c)=>{if(onT(x,y))G.recol(x,y,c)},pp=(x,y,c)=>{if(gP(x,y)==='pant')G.recol(x,y,c)};
 const rowEdge=(y,s)=>{for(let k=0;k<48;k++){const x=s<0?k:95-k;if(onT(x+.5,y))return x+.5}return null};
 // gola
 if(!['regata','basquete','tomara','cropped','blusa','camisa','social','terno','polo','pm','jaleco','chef','colete','vestido'].includes(top)&&!openF){const gc=top==='raglan'||top==='jersey'?tn(T2==='#f0efeb'?'#1d1d22':T2,0):tn(TC,-1);for(let x=48-M.nk-3;x<48+M.nk+3;x++)for(const y of[45.6,46.6])tp(x,y,gc)}
 // raglan: painel lateral + costura
 if(top==='raglan'||top==='jersey'){for(let y=58;y<hem-1;y++)for(const s of[-1,1]){const hw=topHW(y);if(hw==null)continue;for(let d=1;d<=(top==='raglan'?4.5:2.5);d+=.5)tp(48+s*(hw-d),y,T2)}}
 // dobras da camisa
 if(!['vestido','tomara','pm','colete','puffer'].includes(top))for(const s of[-1,1]){for(let k=0;k<(Lb>2?3:2);k++){const x0=48+s*(M.ch-1.5-k*1.8),y0=58+k*3,x1=48+s*(8-k),y1=72+k*5;G.line(x0,y0,x1,y1,c=>tn(c,-1),id=>id===topId);G.line(x0,y0-1,x1,y1-1,c=>tn(c,1),id=>id===topId)}}
 if(Lb>2)for(let k=0;k<3;k++){const y=hem-5-k*3;for(let x=48-14;x<48+14;x++)if(h2(x,y,k)<.7)G.dk(x,y+Math.round(Math.sin(x/3+k)),-1)}
 // estampa
 const prt=(txt,y0,col)=>{const w=txt.length*4-1;let x0=Math.round(48-w/2);for(const ch2 of txt){if(ch2===' '){x0+=4;continue}const b=MF[ch2];if(b)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(b[j*3+i]==='1')tp(x0+i,y0+j,col);x0+=4}};
 const ink=rgb2hsl(...hx2rgb(TC))[2]>.6?pk(['#1d1d22',T2==='#f0efeb'?'#c4302b':T2]):pk(['#f0efeb',T2]);
 if(['tee','oversized','raglan','moletom'].includes(top)&&ch(top==='tee'?.55:.7)){const k=R(3);if(k===0)prt(pk(ch(.5)?BRANDS:PRINTS),60,ink);else if(k===1){const mk=pk(Object.keys(MOTIF)),mt2=MOTIF[mk];mt2.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.')tp(48-Math.floor(row.length/2)+i,58+j,c==='w'&&ink==='#1d1d22'?'#1d1d22':MOTC[c])}))}else{prt(pk(['081','PE','RUA','ZN']),58,ink);for(let x=40;x<56;x++)tp(x,65,ink)}}
 if(top==='jersey'){const cr=pk(['#f2c94c',T2]);for(const[x,y]of[[53,56],[54,56],[55,56],[53,57],[54,57],[55,57],[54,58]])tp(x,y,cr);for(let x=42;x<54;x++)for(let y=64;y<66;y++)tp(x,y,T2);prt(String(R(9)+1),69,T2)}
 if(top==='basquete'){prt(String(R(98)+1),62,T2);for(let y=46;y<hem-1;y++)for(const s of[-1,1]){const hw=topHW(y);if(hw!=null){tp(48+s*(hw-1),y,T2);tp(48+s*(hw-1.5),y,T2)}}}
 if(top==='moletom'){if(hood){for(const s of[-1,1])for(let y=47;y<56;y++)G.px(48+s*3.5,y,'#f0efeb')}for(let x=48-18;x<48+18;x++){tp(x,hem-1,tn(TC,-1));tp(x,hem-2,tn(TC,-1))}if(pose!=='cruzado')for(let x=38;x<58;x++){tp(x,84,tn(TC,-1))}for(let y=84;y<96;y++){tp(38+(y-84)*.2,y,tn(TC,-1));tp(58-(y-84)*.2,y,tn(TC,-1))}}
 if(top==='college'){const lt=pk(Object.keys(MF).filter(k=>isNaN(k)));const b=MF[lt];for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(b[j*3+i]==='1'){tp(36+i*2,60+j*2,SLC);tp(37+i*2,60+j*2,SLC);tp(36+i*2,61+j*2,SLC);tp(37+i*2,61+j*2,SLC)}for(let x=30;x<66;x++){tp(x,hem-2,SLC);tp(x,hem-3,TC)}}
 if(openF){for(let y=46;y<hem;y++){G.dk(43,y,-2);G.dk(53,y,-2)}if(top==='jaqueta'){for(const y of[58,66,74,82,90])G.recol(41,y,tn(TC,-2));for(let x=34;x<41;x++)tp(x,80,tn(TC,-1))}}
 if(top==='xadrez'){for(let y=46;y<hem;y++)for(let x=20;x<76;x++){if(!onT(x,y))continue;if(x%5===0||y%5===0)G.recol(x,y,tn(TC,-2));if(x%5===0&&y%5===0)G.recol(x,y,T2)}}
 if(top==='havaiana'){for(let k=0;k<46;k++){const x=28+R(40),y=48+R(48);if(onT(x,y)){const fc=pk([T2,'#f0efeb','#e8b730']);G.recol(x,y,fc);G.recol(x+1,y,fc);G.recol(x,y+1,tn(fc,-1));G.recol(x-1,y,tn(fc,-1))}}}
 if(top==='puffer'){for(let y=52;y<hem;y+=6)for(let x=10;x<86;x++)if(onT(x,y)||/^slv/.test(gP(x,y)||''))G.dk(x,y,-1);for(let y=46;y<hem;y++)G.dk(48,y,-2)}
 if(['social','camisa','terno','polo','pm','jaleco'].includes(top)){const cc=top==='jaleco'||top==='terno'?IN:TC;for(const s of[-1,1])G.poly([[48,47.5],[48+s*5.5,44.6],[48+s*6.2,48.6],[48+s*2,50.6]],tn(cc,1));for(let y=52;y<(top==='polo'?62:hem-1);y+=5)G.px(48,y,tn(TC,-2));if(top!=='terno'&&top!=='jaleco')for(let y=48;y<hem;y++)G.dk(48,y,-1)}
 if(top==='social'||top==='camisa'){for(let x=52;x<57;x++)tp(x,60,tn(TC,-1));for(let y=60;y<65;y++){tp(52,y,tn(TC,-1));tp(56,y,tn(TC,-1))}}
 if(top==='terno'||has('tie')&&top!=='pm'){const tc=pk(['#c63a32','#2b2b44','#7a2f42','#1d1d22']);G.poly([[46.6,47.5],[49.4,47.5],[49,50],[47,50]],tn(tc,-1));G.poly([[47,50],[49,50],[50.2,70],[48,73],[45.8,70]],tc)}
 if(top==='terno'){for(const s of[-1,1])G.line(48+s*5,46,48+s*7,64,c=>tn(c,-2));for(const y of[74,82])G.px(49,y,'#0e0e10')}
 if(top==='pm'){G.rect(36,58,4,4,'#d9b44a');for(let x=52;x<58;x++)G.px(x,58,'#d8dde3');for(let x=48-M.wa-2;x<48+M.wa+2;x++){G.px(x,92,'#141416');G.px(x,93,'#1d1d22')}G.rect(46.5,91.6,3,2.6,'#c9a646');G.rect(48-M.wa-3,93,5,8,'#141416')}
 if(top==='jaleco'){G.rect(55,62,6,1,tn(TC,-1));G.px(56,60,'#2457a8');G.px(56,61,'#2457a8');for(let t=0;t<=1;t+=.06){G.px(48-7+Math.sin(t*Math.PI)*1.5-t*.5,47+t*16,'#5f6670')}G.rect(39.6,63,3,3,'#9aa1ab')}
 if(top==='chef'){for(const y of[56,63,70,77,84])for(const x of[43,53])G.px(x,y,'#cfd3d8');for(let x=40;x<56;x++)tp(x,46,'#d7dbe0')}
 if(top==='colete'){for(let y=46;y<hem;y++)for(let x=10;x<86;x++)if(onT(x,y)&&(y===74||y===75||y===88||y===89))G.recol(x,y,'#e8eef0');for(let y=46;y<hem;y++)G.dk(48,y,-2)}
 if(top==='presidio'){prt(String(f.num||(1000+R(8999))),62,'#3a1a08')}
 if(top==='vestido'&&ch(.5)){for(let x=48-M.wa-2;x<48+M.wa+2;x++)tp(x,90,tn(T2,0));if(ch(.5))for(let k=0;k<40;k++){const x=28+R(40),y=56+R(hem-58);if(onT(x,y))G.recol(x,y,pk([T2,'#f0efeb']))}}
 if(top==='cropped'||top==='tomara'||bot==='nada'&&top!=='vestido'){G.px(48,88,SKD);G.px(47,88,SKD)}
 // mangas: barra
 for(const A of arms){if(sleeve==='short'||sleeve==='elbow'){const t=sleeve==='short'?.62:1,mx=A.S[0]+(A.E[0]-A.S[0])*t,my=A.S[1]+(A.E[1]-A.S[1])*t;for(let d=-8;d<=8;d+=.5){const x=mx+d,y=my-.5;if(gP(x,y)==='slv'+A.s)G.dk(x,y,-1)}}}
 // corrente
 if(chain&&!['terno','pm','jaleco','chef'].includes(top)){const gc=pk(['#f2c94c','#f2c94c','#dfe3e8']),thick=ch(.5);for(let t=0;t<=1;t+=.025){const x=48+(t-.5)*2*(M.nk+3.2),y=45.5+Math.sin(t*Math.PI)*(top==='tee'||top==='raglan'?9:11);G.px(x,y,(Math.round(t*40)%2)?gc:tn(gc,-1));if(thick)G.px(x,y+1,tn(gc,-2))}if(ch(.65)){const pc=pk(['#f2c94c','#e8e8f0']),pt=pk(['cruz','placa','bola']);const cy=45.5+(top==='tee'||top==='raglan'?9:11)+1;if(pt==='cruz'){for(let y=cy;y<cy+6;y++)G.px(48,y,pc);for(let x=46;x<=49;x++)G.px(x,cy+1.5,pc)}else if(pt==='placa')G.rect(46,cy,4,5,pc);else G.ell(48,cy+2,2,2,pc)}}
 // relógio / anel / unhas
 if(watch)for(const A of arms){if(A.s!==-1&&arms.length>1)continue;if(sleeve==='long'||A.p==='bolso')continue;const dx=A.W[0]-A.E[0],dy=A.W[1]-A.E[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,wc=pk(['#f2c94c','#dfe3e8','#1d1d22','#c63a32']);for(let k=-1;k<=1;k++)for(let d=-3.5;d<=3.5;d+=.5){const x=A.W[0]+ux*k-uy*d,y=A.W[1]+uy*k+ux*d;if(/^arm/.test(gP(x,y)||''))G.px(x,y,k===0&&Math.abs(d)<1?'#e8eef4':wc)}}
 for(const A of arms){if(!A.hc||A.p==='cruzado')continue;const[hx2,hy2]=A.hc,[ux,uy]=A.u,vx=-uy,vy=ux,isHand=id=>G.SH[id]&&G.SH[id].grp==='hand'+A.s;for(let k=-1;k<=1;k++){const ox=vx*k*1.25,oy=vy*k*1.25;G.line(hx2+ux*.6+ox,hy2+uy*.6+oy,hx2+ux*5.6+ox,hy2+uy*5.6+oy,SKD2,isHand)}G.line(hx2-ux*2.4-vx*1.8,hy2-uy*2.4-vy*1.8,hx2+ux*.2-vx*1.8,hy2+uy*.2-vy*1.8,SKL,isHand);if(ring)G.px(hx2+A.s*.8,hy2+2,'#f2c94c');if(nails)for(let d=-1;d<=1;d++)G.px(hx2+d*1.4,hy2+6,pk(['#c4302b','#e45c9b','#1d1d22','#f0efeb']))}
 if(heldK==='cel'&&held&&held.hc){G.px(held.hc[0]-1,held.hc[1]+1,'#5a7ab8');G.px(held.hc[0],held.hc[1]+1,'#7d9ad0')}
 // tatuagem
 if(kid==null&&!role&&ch(fem?.25:.4)){const ink2=mixH('#253047',SKIN,.2);for(const A of arms){if(sleeve==='long'||ch(.35))continue;const seg=sleeve==='none'?[A.S,A.E]:[A.E,A.W],kind=pk(['banda','tribal','rosa','fecha','estrela']),Pt=t=>[seg[0][0]+(seg[1][0]-seg[0][0])*t,seg[0][1]+(seg[1][1]-seg[0][1])*t],ip=(x,y,c)=>{if(/^arm/.test(gP(x,y)||''))G.px(x,y,c||ink2)};
   if(kind==='banda'){const[x,y]=Pt(.4);for(let d=-6;d<=6;d++){ip(x+d,y);ip(x+d,y+1)}}
   if(kind==='tribal'){for(let t=.1;t<=.9;t+=.02){const[x,y]=Pt(t);ip(x+Math.sin(t*14)*2.2,y);ip(x+Math.sin(t*14)*2.2+1,y)}}
   if(kind==='rosa'){const[x,y]=Pt(.45);for(const[dx,dy]of[[0,0],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[0,1],[2,0],[-2,0],[0,-2]])ip(x+dx,y+dy,dx===0&&dy===0?mixH('#7a2430',SKIN,.3):ink2);for(let k=1;k<5;k++)ip(x-k*.5,y+2+k,mixH('#2f5a2f',SKIN,.3))}
   if(kind==='fecha'){for(let t=.05;t<=.95;t+=.02){const[x,y]=Pt(t);for(let d=-5;d<=5;d++)if((Math.round(y)+d*2+Math.round(t*40))%5<2)ip(x+d,y)}}
   if(kind==='estrela'){const[x,y]=Pt(.5);for(const[dx,dy]of[[0,-2],[0,-1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[0,1],[-1,2],[1,2]])ip(x+dx,y+dy)}}}
 if(kid==null&&!fem&&!role&&ch(.12)){const ink3='#2c3446';for(const[x,y]of[[53,39],[54,40],[53,41],[55,41]])G.px(x,y,ink3)}
 if(!head){
 // calça: cós, bolso, zíper, desbotado, dobras, estampas
 if(pw||skirt){const PD=tn(PN,-2),PL=tn(PN,1);
  for(let x=48-M.wa-2;x<48+M.wa+2;x++){pp(x,91,tn(PN,-1));pp(x,92,tn(PN,-1))}
  if(!skirt&&!['legging','tactel','jogger','farda','presidio'].includes(bot)){for(let y=93;y<108;y++)pp(48,y,PD);for(let t=0;t<=1;t+=.06){pp(49.5+t*1.6,104+t*3,PD)}for(const s of[-1,1]){for(let t=0;t<=1;t+=.04)pp(48+s*(9.5+t*7.5),93+Math.pow(t,1.6)*8,PD);for(const lx of[11,17])for(const y of[91,92,93])pp(48+s*lx,y,PD)}}
  if(['jeans','baggy','skinny','flare','bermuda','short'].includes(bot)){for(const s of[-1,1]){for(let y=104;y<(pw?Math.min(pw[3]-4,200):130);y++){const t=Math.min(1,(y-100)/53),cx=48+s*(hx+((y<153?kx:ax)-hx)*t)-s*1.2,ww=y<150?3.2-(y-104)*.03:y<162?2.6:1.4;for(let d=-Math.ceil(ww+1);d<=Math.ceil(ww+1);d++){const ad=Math.abs(d);if(ad<=ww||(ad<=ww+1&&(Math.round(cx+d)+y)%2===0))pp(cx+d,y,PL)}}for(let k=0;k<3;k++){const y=107+k*2.5;for(let d=0;d<5;d++)pp(48+s*(3+d+k),y+d*.4,PD)}}}
  if(baggy||bot==='jeans'||bot==='social'){for(const s of[-1,1]){const e=pw[3];for(let k=0;k<(baggy?4:2);k++){const y=e-3-k*4.2;for(let d=-6;d<=6;d+=.5)pp(48+s*ax+d,y+Math.abs(d)*.35*(k%2?1:-1)*.6,PD)}for(const y of[146,151])for(let d=-5;d<=5;d+=.5)pp(48+s*kx+d,y+d*.3*s,PD)}}
  if(baggy&&L0.n==='drip'&&ch(.35)){const tc=tn(PN,-3);for(const s of[-1,1]){for(let t=0;t<=1;t+=.02){const x=48+s*(hx+5+Math.sin(t*3.4)*4),y=112+t*30;pp(x,y,tc);pp(x+s*.8,y,tc)}for(let t=0;t<=1;t+=.03){const x=48+s*(hx+2+t*6),y=150+Math.sin(t*3)*5+t*10;pp(x,y,tc)}}}
  if(bot==='cargo'){for(const s of[-1,1]){const cx=48+s*(hx+5.5);for(let y=126;y<144;y++){pp(cx-4,y,PD);pp(cx+4,y,PD)}for(let x=cx-4;x<=cx+4;x+=.5){pp(x,126,PD);pp(x,130,PD);pp(x,144,PD)}}}
  if(bot==='jogger'){for(const s of[-1,1])for(let d=-4;d<=4;d+=.5){pp(48+s*ax+d,195,PD);pp(48+s*ax+d,197,PD)}for(const y of[93,95,97,99]){pp(46.5,y,'#f0efeb');pp(49.5,y+1,'#f0efeb')}}
  if(bot==='tactel'||bot==='jogger'&&ch(.4)){const sc=pk(['#f0efeb','#f0efeb','#e8b730','#1d1d22']);for(const s of[-1,1]){const e=pw[3];for(let y=96;y<e;y++){const t=Math.min(1,(y-100)/53),x=48+s*(hx+((y<153?kx:ax)-hx)*t)+s*((y<153?pw[0]+(pw[1]-pw[0])*t:pw[1])/2-1.6);pp(x,y,sc);pp(x-s,y,sc)}}}
  if(bot==='social'||bot==='farda'){for(const s of[-1,1])for(let y=100;y<pw[3]-1;y++){const t=Math.min(1,(y-100)/53);pp(48+s*(hx+((y<153?kx:ax)-hx)*t),y,PD)}}
  if(bot==='legging'){for(const s of[-1,1])for(let y=104;y<190;y++)pp(48+s*(hx+1)-s*2.5,y,PL)}
  if(skirt){for(let k=-3;k<=3;k++)for(let y=96;y<(bot==='saia'?127:203);y++)if(h2(k,y,1)<.9)pp(48+k*4+k*(y-96)*.05,y,tn(PN,-1))}
  if(bot==='jeans'&&ch(.2)){for(const s of[-1,1]){const y=150,x=48+s*kx;for(let d=-3;d<=3;d++){pp(x+d,y,SKIN);pp(x+d,y+1,'#f0efeb')}}}
  if(['jeans','cargo','baggy','social','skinny'].includes(bot)&&(top==='social'||top==='camisa'||top==='cropped'||top==='tomara'||top==='pm'||L0.n==='drip'&&ch(.5)||ch(.15))){const bc=pk(['#1a1412','#3b2414','#1d1d22']);for(let x=48-M.wa-2;x<48+M.wa+2;x++){pp(x,91,bc);pp(x,92,tn(bc,1));pp(x,93,bc)}const bk2=pk(['#c9a646','#c0c6cc']);for(let x=45;x<=50;x++)for(let y=90.6;y<=93.4;y++)pp(x,y,(x===45||x===50||y<91||y>93)?bk2:tn(bk2,-2))}}
 if(bot==='tufao'&&pw){const sc2=PN===T1?T2:T1,lab=pk(['TUFAO','TUFAO','VENTANIA']).slice(0,6);for(const sd of[-1,1]){for(let y=100;y<pw[3]-1;y++){const t=Math.min(1,(y-100)/53),x=48+sd*(hx+(kx-hx)*t)+sd*(pw[0]/2-3.4);for(let d=0;d<2.6;d+=.5)pp(x+sd*d,y,sc2)}}const w=lab.length*4-1;let x0=48+hx-w/2;for(const ch2 of lab){const b=MF[ch2];if(b)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(b[j*3+i]==='1')pp(x0+i,121+j,'#f0efeb');x0+=4}}
 if(bot==='camuflada'&&pw){const CC=[PN,tn(PN,-1),'#3e4a2a','#8a7a52'],y0=Math.floor(G.Y(90)),y1=Math.floor(G.Y(pw[3]));for(let y=y0;y<y1;y++)for(let x=0;x<RW;x++){const i=y*RW+x,id=G.sid[i];if(!id||!G.SH[id]||G.SH[id].grp!=='pant'||G.km[i]===-3)continue;const v=h2(Math.floor((x+Math.sin(y/9)*4)/11),Math.floor((y+Math.sin(x/7)*3)/9),5);G.col[i]=tn(CC[Math.floor(v*4)],G.km[i])}}
 // sapatos: detalhes
 for(const[s,fx]of feet){const tx=fx+s*2.4;if(['tenis','chunky','cano','mola'].includes(shoe)){const big=shoe!=='tenis'&&shoe!=='cano',top0=G.Y(205.5)-G.Y(0);for(let d=-7;d<=7;d+=.5){const y=210.2+Math.pow(d/7,2)*1.6;if(G.grp(tx+d,y)==='shoe'+s)G.dk(tx+d,y,-1)}for(let t=0;t<=1;t+=.05){const x=tx+s*(2+t*7.5),y=208.4+t*2.6;if(G.grp(x,y)==='shoe'+s)G.px(x,y,SA)}for(let d=-10;d<=10;d+=.5)if(/^sole/.test(G.grp(tx+d,big?213:214)||''))G.dk(tx+d,big?213:214,-1);if(big)for(let d=-10;d<=10;d+=.5)if(/^sole/.test(G.grp(tx+d,215.6)||''))G.px(tx+d,215.6,tn(SOLE,-1));G.px(tx-s*1,207.6,tn(SC,2));G.px(tx-s*2,207.6,tn(SC,2));if(shoe==='mola')for(let x=-9;x<=9;x+=3){G.px(tx+x,214.5,'#5a6068');G.px(tx+x+1,215.5,'#5a6068')}}
  if(shoe==='loafer'||shoe==='social'){G.px(tx-s*2,208,tn(SC,3));G.px(tx-s*1,208,tn(SC,2));G.px(tx+s*3,209.5,tn(SC,2));G.px(tx-s*3,209,tn(SC,1));if(shoe==='loafer'&&ch(.5))for(let d=-2;d<=1;d++)G.px(tx+d,207.4,'#c9a646')}
  if(shoe==='chinelo'){for(let d=-2;d<=2;d++)G.px(fx+s*1.4+d*1.6+s*1.5,209.6,SKD2);const st=pk(['#f0c233','#2f7c4d','#2457a8','#f0efeb','#1d1d22']);G.line(fx+s*1.4-3,207,fx+s*1.4+s*1,209,st);G.line(fx+s*1.4+3,207,fx+s*1.4+s*1,209,st)}
  if(shoe==='bota'||shoe==='coturno'){for(let y=187;y<203;y+=3){G.px(fx-1.5,y,tn(SC,2));G.px(fx+1.5,y,tn(SC,2))}for(let d=-9;d<=9;d+=2)G.px(tx+d,212.6,'#0c0a0a')}
  if(shoe==='salto'){G.rect(fx-s*5,208,2,6,SC);G.line(fx-4,206,fx+4,206,SC)}}
 }
 // contorno externo
 G.outer();
 // piscar
 const blink=G.col.slice(),lid=SKD;let nb=0;const byRow={};for(const e of EYEP){if('whpij'.includes(e[2]))byRow[e[3]]=1}const mr=Math.max(...Object.keys(byRow).map(Number));
 for(const[i,c,chr,row]of EYEP){if(G.col[i]!==c)continue;if('whpij'.includes(chr)){nb++;blink[i]=row===mr?lash:lid}else if(chr==='k'&&row<mr)blink[i]=lid}
 return{col:G.col,blink:nb>3?blink:null,dy:G.T.dy,meta:{hair:hair.n,top,bot,shoe,build:bk,beard,hat,look:L0.n,pose}}}
// robô (algoritmo do app)
function pxRobot3(head){const G=C3();G.mode('body');const M2='#9aa7bd',D='#6b7890',E='#48dbfb';G.sh({});G.rect(34,60,28,8,D);G.sh({});G.lathe([[68,20],[76,24],[116,22],[124,18]],M2);for(const s of[-1,1]){G.sh({});G.stroke([[48+s*23,72,10],[48+s*26,96,8],[48+s*26,116,8]],D);G.sh({});G.ell(48+s*26,122,6,6,M2);G.sh({});G.stroke([[48+s*10,124,14],[48+s*10,200,12]],D);G.sh({});G.rect(48+s*10-9,198,18,12,'#3a4252')}
 G.mode('head');G.sh({});G.rect(28,12,40,40,M2);G.sh({});G.rect(32,24,32,16,'#1d2433');G.sh({});G.rect(46,0,4,12,D);G.ell(48,2,4,4,'#ff6b6b');G.shade();G.inner();G.sh({shade:'flat',ol:0});
 for(const x of[38,39,40,41,54,55,56,57])for(const y of[30,31,32,33])G.px(x,y,E);for(let x=38;x<=57;x++)if(x%2)G.px(x,44,'#3a4252');G.mode('body');for(let x=40;x<56;x++)G.px(x,88,E);G.px(44,96,'#ff6b6b');G.px(50,96,'#feca57');G.outer();return{col:G.col,blink:null,dy:0,meta:{hair:'robô',top:'robo',bot:'',shoe:'',build:'',beard:0,hat:0,look:'robo',pose:''}}}
// ---------- render ----------
const PXCOLC=dados_cidade.PXCOLC;
function pxCanvas(cols,W,H,x0=0,y0=0,w=W,h=H){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),id=x.createImageData(w,h),d=id.data;for(let yy=0;yy<h;yy++){const sy=yy+y0;if(sy<0||sy>=H)continue;for(let xx=0;xx<w;xx++){const sx=xx+x0;if(sx<0||sx>=W)continue;const v=cols[sy*W+sx];if(!v)continue;let q=PXCOLC[v];if(!q)q=PXCOLC[v]=hx2rgb(v);const o=(yy*w+xx)*4;d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2];d[o+3]=255}}x.putImageData(id,0,0);return c}
function pxData(f,head){const js=JSON.stringify(f);if(PXC['g3'+js])return PXC['g3'+js];if(head){return PXC['h3'+js]||(PXC['h3'+js]=pxPerson2(f,true))}return PXC['g3'+js]=pxPerson2(f,false)}
// o fundo do retrato (degradê na cor da pessoa, com pontinhos)
const pxFundo=bg=>x=>{const g=x.createLinearGradient(0,0,0,96);g.addColorStop(0,shade(bg,-35));g.addColorStop(1,shade(bg,-90));x.fillStyle=g;x.fillRect(0,0,96,96);x.fillStyle=shade(bg,-18);for(let i=0;i<96;i+=7)x.fillRect(i,(i*7)%23,2,2)};
// quem desenha: a imagem registrada, senão o desenhista novo (src/arte/desenho), e o robô no desenho antigo
const pxRobo=f=>(f.acc||[]).includes('robot');
function pxURL(f,mode){if(temArte(f.art)){if(mode!=='p'&&mode!=='pb')return corpoURL(f.art,RW,RH);const bg=BGC[f.bg]||BGC[0];return retratoURL(f.art,pxFundo(bg),bg)}
 if(!pxRobo(f)){const bg=BGC[f.bg]||BGC[0];return pessoaURL(f,mode,RW,RH,pxFundo(bg),bg)}
 const js=JSON.stringify(f),key='v3'+mode+js;if(PXC[key])return PXC[key];const port=mode==='p'||mode==='pb',D=pxData(f,port),bk=mode==='bb'||mode==='pb',cols=bk?(D.blink||D.col):D.col;let url;
 if(!port)url=pxCanvas(cols,RW,RH).toDataURL();
 else{const c=document.createElement('canvas');c.width=96;c.height=96;const x=c.getContext('2d'),bg=BGC[f.bg]||BGC[0];const g=x.createLinearGradient(0,0,0,96);g.addColorStop(0,shade(bg,-35));g.addColorStop(1,shade(bg,-90));x.fillStyle=g;x.fillRect(0,0,96,96);x.fillStyle=shade(bg,-18);for(let i=0;i<96;i+=7)x.fillRect(i,(i*7)%23,2,2);x.drawImage(pxCanvas(cols,RW,RH,48,Math.max(0,(D.dy+2)*S2),96,96),0,0);url=c.toDataURL()}
 return PXC[key]=url}
function pxLife(f){const r=srand('life'+JSON.stringify(f));return{bd:(3.2+r()*3.4).toFixed(2),bo:(-r()*6).toFixed(2),rd:(2.6+r()*1.6).toFixed(2),ro:(-r()*3).toFixed(2)}}
function face(x,sz=44,cls=''){let f=typeof x==='string'?mkFace(x):x;try{if(typeof s!=='undefined'&&s&&x===s.face&&s.age>=40)f=Object.assign({},x,{ageV:Math.floor(s.age/4)*4})}catch(e){}if(typeof document==='undefined')return`<div class="fc-av ${cls}"></div>`;
 const L=pxLife(f),still=/\bdead\b/.test(cls);
 if(sz>=64&&!/\bmini\b/.test(cls)){const k=sz>=70?.75:.5,W=RW*k,H=RH*k,D=temArte(f.art)?{}:pxRobo(f)?pxData(f,false):{blink:1};
  return`<div class="fc-body ${cls}" style="width:${W+8}px;height:${H}px"><span class="pxw${still?'':' br'}" style="width:${W}px;height:${H}px;animation-duration:${L.rd}s;animation-delay:${L.ro}s"><img class="pxi" src="${pxURL(f,'b')}" width="${W}" height="${H}">${D.blink&&!still?`<img class="pxi pxbk" src="${pxURL(f,'bb')}" width="${W}" height="${H}" style="animation-duration:${L.bd}s;animation-delay:${L.bo}s">`:''}</span></div>`}
 const S=Math.round(sz),D=temArte(f.art)?{}:pxRobo(f)?pxData(f,true):{blink:1},bl=S>=40&&D.blink&&!still;return`<div class="fc-av px ${cls}" style="width:${S}px;height:${S}px"><img class="pxi" src="${pxURL(f,'p')}" width="${S}" height="${S}">${bl?`<img class="pxi pxbk" src="${pxURL(f,'pb')}" width="${S}" height="${S}" style="animation-duration:${L.bd}s;animation-delay:${L.bo}s">`:''}</div>`}
function bodyPx(f,k){if(typeof document==='undefined')return'';return`<img class="pxi" src="${pxURL(f,'b')}" width="${RW*k/4}" height="${RH*k/4}">`}
// filhos crescem na aparência
const _ki21=typeof kidInit==='function'?kidInit:null;if(_ki21)kidInit=function(k){const r=_ki21.apply(this,arguments);try{if(k&&k.face){const a=kidAge(k);k.face.kidA=a<15?a:undefined}}catch(e){}return r};

// ===== v21: MAPA EM PIXEL ART =====
// 1 pixel = 2 unidades do mundo. Terreno gerado uma vez; camadas (facção/perigo/...) pintadas por cima.
const MPX=dados_cidade.MPX;
const PTYPE=dados_cidade.PTYPE;
let _mbase=null,_mcell=null,_movK='',_movU='';
const mh=(x,y,s)=>{const v=Math.sin(x*12.9898+y*78.233+(s||0)*37.719)*43758.5453;return v-Math.floor(v)};
function bzP(a,b,c,d,t){const u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}
const RIOS=dados_cidade.RIOS;
const mW2P=(wx,wy)=>[(wx-MPX.x0)/MPX.S,(wy-MPX.y0)/MPX.S];
function mCells(){if(_mcell)return _mcell;const{W,H,S,x0,y0}=MPX,a=new Int8Array(W*H).fill(-1);
 for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const wx=x0+X*S+1,wy=y0+Y*S+1;if(wx>coastX(wy)||wx<-12||wx>300||wy<-25||wy>400)continue;let bi=-1,bd=1e9;for(let i=0;i<PLACES.length;i++){const P=PLACES[i],d=(P.x-wx)**2+(P.y-wy)**2;if(d<bd){bd=d;bi=i}}if(bd<=4900)a[Y*W+X]=bi}
 return _mcell=a}
// paletas
const MPAL=dados_cidade.MPAL;
const mp=(a,r)=>a[Math.floor(r*a.length)%a.length];
function mTile(t,X,Y,ci){const ox=ci>=0?(ci*5)%7:0,oy=ci>=0?(ci*3)%5:0,u=X+ox,v=Y+oy,r=mh(X,Y,ci+5),md=(a,m)=>((a%m)+m)%m;
 if(t==='mato'){const cl=mh(Math.floor(X/3),Math.floor(Y/3),2);return cl<.35?(r<.5?MPAL.tree[0]:MPAL.tree[1]):r<.15?MPAL.tree[1]:r<.6?MPAL.grass[0]:MPAL.grass[1]}
 if(t==='rural'){const fu=Math.floor(u/10),fv=Math.floor(v/8),fr=mh(fu,fv,9);if(md(u,10)===0||md(v,16)===0)return fr<.5?MPAL.dirt:MPAL.dirt2;
  if(fr<.3)return v%2?'#6f9a3e':'#5f8a34';if(fr<.62)return r<.3?MPAL.tree[0]:r<.65?MPAL.tree[1]:MPAL.tree[2];if(fr<.8)return r<.5?'#7aa04a':'#86ad52';
  const lu=md(u,10),lv=md(v,8),rc=mp(MPAL.roofT,mh(fu,fv,3));if(lu>=3&&lu<=5&&lv>=3&&lv<=4)return lv===4?tn(rc,-1):lu===3?tn(rc,1):rc;return r<.5?'#7aa04a':'#6f9a3e'}
 if(t==='favela'){const al=md(Math.floor(u+1.5*Math.sin(v*.5+ci)),6)===0||md(Math.floor(v+1.2*Math.sin(u*.4+ci*2)),8)===0;if(al)return md(u+v,3)?'#5f5348':'#6a5c4e';
  const sh=Math.floor(v/2)%2,lx=Math.floor((u+sh)/2),ly=Math.floor(v/2),lr=mh(lx,ly,ci),px0=md(u+sh,2),py0=md(v,2);
  if(lr<.04)return py0?MPAL.tree[1]:MPAL.tree[2];
  const base=lr<.48?mp(MPAL.brick,lr*2.08):lr<.86?mp(MPAL.slab,(lr-.48)*2.6):mp(MPAL.roofP,lr);
  if(px0===0&&py0===0&&mh(lx,ly,ci+1)<.25)return'#3d7cc4';
  return py0===1?tn(base,-1):px0===0?tn(base,1):base}
 if(t==='centro'){const ru=md(u,8),rv=md(v,7);if(ru===0||rv===0)return md(u+v,4)===0?MPAL.road2:MPAL.road;const bx=Math.floor(u/8),by=Math.floor(v/7),lot=mh(bx*3+Math.floor((ru-1)/2.4),by,ci+2);
  if(lot<.06)return r<.5?MPAL.tree[2]:MPAL.tree[1];const c=mp(MPAL.roofP,lot);return rv===6?tn(c,-2):rv===1?tn(c,1):md(ru-1,2.4)<1&&ru>1?tn(c,-1):c}
 if(t==='nobre'){const ru=md(u,10),rv=md(v,9);if(ru===0||rv===0)return MPAL.road2;const bu=Math.floor(u/10),bv=Math.floor(v/9),lot=mh(bu,bv,ci+7);
  if(ru>=2&&ru<=5&&rv>=2&&rv<=5){const c=mp(MPAL.tower,lot);return rv===5?'#4e5460':ru===5?'#6a707c':rv===2?tn(c,1):(ru+rv)%2?c:tn(c,-1)}
  if(ru>=6&&ru<=8&&rv>=7&&rv<=8){return lot<.5?(rv===7?'#7ae0ec':'#4fd0e0'):'#5a9644'}if((ru===6&&rv>=2&&rv<=6)||(rv===6&&ru>=2&&ru<=6))return'#3e4450';return r<.22?MPAL.tree[2]:r<.6?'#4f8a3a':'#5a9644'}
 const sp=t==='colonial'?[8,7]:[7,6],ru=md(u,sp[0]),rv=md(v,sp[1]);if(ru===0||rv===0)return t==='colonial'?(md(u+v,2)?'#8a7a66':'#7a6c5a'):MPAL.road;
 const hu=Math.floor(u/sp[0])*3+Math.floor((ru-1)/3),hv=Math.floor(v/sp[1])*2+Math.floor((rv-1)/3),hr=mh(hu,hv,ci+11),lu=md(ru-1,3),lv=md(rv-1,3);
 if(hr<(t==='colonial'?.3:.14))return lu===1&&lv===1?MPAL.tree[3]:lv===2?MPAL.tree[0]:MPAL.tree[1];
 if(lu<2&&lv<2){const c=t==='colonial'?mp(MPAL.roofP,hr):mp(MPAL.roofT,hr);return lv===1?tn(c,-1):lu===0?tn(c,1):c}
 return t==='colonial'?MPAL.grass[2]:md(u*3+v,5)?'#5a7a3e':'#6b7a52'}
function mBase(){if(_mbase)return _mbase;const{W,H,S,x0,y0}=MPX,C=mCells(),px=new Uint8ClampedArray(W*H*4);
 const set=(X,Y,c)=>{X=Math.round(X);Y=Math.round(Y);if(X<0||Y<0||X>=W||Y>=H||!c)return;const i=(Y*W+X)*4,n=parseInt(c.slice(1),16);px[i]=n>>16;px[i+1]=(n>>8)&255;px[i+2]=n&255;px[i+3]=255};
 const land=(X,Y)=>x0+X*S+1<=coastX(y0+Y*S+1);
 // máscara dos rios
 const riv=new Float32Array(W*H).fill(99);
 RIOS.forEach(R=>R.seg.forEach(sg=>{for(let t=0;t<=1;t+=.003){const[wx,wy]=bzP(...sg,t),[X,Y]=mW2P(wx,wy);for(let yy=Math.floor(Y-4);yy<=Y+4;yy++)for(let xx=Math.floor(X-4);xx<=X+4;xx++){if(xx<0||yy<0||xx>=W||yy>=H)continue;const d=Math.hypot(xx+.5-X,yy+.5-Y)-R.r,k=yy*W+xx;if(d<riv[k])riv[k]=d}}}));
 for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const wx=x0+X*S+1,wy=y0+Y*S+1,i=Y*W+X,dc=(coastX(wy)-wx)/S,rr=mh(X,Y,1);
  if(dc<0){const d=-dc;let c=d<1.2?'#7fc6e0':d<3?'#2b86b8':d<7?'#2172a6':d<16?'#1a5f92':'#17507d';
   if(d>2&&rr<.035)c='#4a9bd0';if(d>2&&rr>.985)c='#6fb4dc';
   const rf=Math.abs(d-8);if(wy>140&&wy<330&&rf<.6&&mh(X,Y,4)<.7)c=mh(X,Y,5)<.5?'#8c7a5a':'#a9d6ea';
   set(X,Y,c);continue}
  const rv=riv[i];if(rv<0){set(X,Y,rv<-.9?'#2a6aa0':'#3a80b6');continue}
  if(rv<1.3&&mh(X,Y,2)<.6){set(X,Y,mh(X,Y,3)<.5?'#2e5a2a':'#3c6e34');continue}
  const ci=C[i],t=ci>=0?PTYPE[ci]:'mato';
  if(dc<2.4){if(wy>222||wy<168)set(X,Y,dc<1.2?'#f0dca0':'#e2c886');else set(X,Y,dc<1.2?'#9aa0a8':'#80868f');continue}
  set(X,Y,mTile(t,X,Y,ci))}
 // avenidas entre bairros vizinhos
 EDGES.forEach(([a,b])=>{const A=PLACES[a],B=PLACES[b],[ax,ay]=mW2P(A.x,A.y),[bx,by]=mW2P(B.x,B.y),n=Math.ceil(Math.hypot(bx-ax,by-ay)*2),mx=(ax+bx)/2+(by-ay)*.08,my=(ay+by)/2-(bx-ax)*.08;
  for(let k=0;k<=n;k++){const t=k/n,X=(1-t)*(1-t)*ax+2*(1-t)*t*mx+t*t*bx,Y=(1-t)*(1-t)*ay+2*(1-t)*t*my+t*t*by,Xi=Math.round(X),Yi=Math.round(Y);if(Xi<0||Yi<0||Xi>=W||Yi>=H||!land(Xi,Yi))continue;
   const onRiv=riv[Yi*W+Xi]<.4;set(Xi,Yi,onRiv?'#9a9ea6':(k%6<3?'#6a6e78':'#5a5e68'));if(onRiv){set(Xi,Yi-1,'#3a3e46');set(Xi,Yi+1,'#3a3e46')}}});
 // marcos da cidade
 const P=(wx,wy)=>mW2P(wx,wy).map(Math.round);
 const spr=(wx,wy,rows,pal)=>{const[X,Y]=P(wx,wy);rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.'&&pal[ch])set(X+i-Math.floor(row.length/2),Y+j-Math.floor(rows.length/2),pal[ch])}))};
 const SP={k:'#22252b',g:'#3aa04a',G:'#2a7a36',w:'#f2f2ee',s:'#9aa0a8',S:'#6a707a',r:'#c0432f',y:'#f2c94c',b:'#3d7cc4',B:'#2a5a8c',c:'#4fd0e0',o:'#e0702a',n:'#8a5a3a',l:'#cfd3d8'};
 const estadio=['..SSSSS..','.SsssssS.','SsgGgGgsS','SsgwwwgsS','SsgGgGgsS','.SsssssS.','..SSSSS..'];
 spr(158,226,estadio,SP);spr(122,206,estadio,SP);
 {const[X,Y]=P(176,330);for(let k=0;k<26;k++){for(let w=-1;w<=1;w++)set(X+k,Y-k*.55+w,w===0&&k%4<2?'#e8e8e0':'#3e424a')}spr(196,312,['SSSS','slls','SSSS'],SP)}
 spr(232,318,['r.y.b.r','.......','y.r.o.y'],SP);
 spr(252,124,['..w..','.wrw.','wrrrw','wwwww','wwkww'],SP);
 spr(240,218,['ll.ll','lsSsl','.SkS.','lsSsl','ll.ll'],SP);
 spr(232,198,['cBcBc','BcBcB','cBcBc','SSSSS'],SP);
 spr(266,252,['....oybro.','.SSSSSSSSS','..SSSSSSS.'],SP);
 return _mbase=px}
function colRGB(c){const k='rgb'+c;if(PXC[k])return PXC[k];const x=document.createElement('canvas').getContext('2d');x.fillStyle='#000';x.fillStyle=c;const v=x.fillStyle;let o;if(v[0]==='#')o=[parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16)];else{const m=v.match(/[\d.]+/g)||[0,0,0];o=[+m[0],+m[1],+m[2]]}return PXC[k]=o}
function mapImg(){const key=mLayer+'|'+JSON.stringify(s.terr)+'|'+mSel+'|'+s.place+'|'+(mLayer==='perigo'||mLayer==='pol'||mLayer==='eu'?s.month+'|'+(s.bocas||[]).length:'')+'|'+(s.member||'');if(key===_movK&&_movU)return _movU;
 const{W,H}=MPX,B=mBase(),C=mCells(),px=new Uint8ClampedArray(B),cols=PLACES.map((_,i)=>colRGB(cellCol(i))),A0=mLayer==='eu'?.34:.17;
 const dist=new Uint8Array(W*H).fill(9);for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=Y*W+X,ci=C[i];if(ci<0)continue;if((X+1<W&&C[i+1]!==ci&&C[i+1]>=0)||(X>0&&C[i-1]!==ci&&C[i-1]>=0)||(Y+1<H&&C[i+W]!==ci&&C[i+W]>=0)||(Y>0&&C[i-W]!==ci&&C[i-W]>=0))dist[i]=0}
 for(let pass=1;pass<=2;pass++)for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=Y*W+X;if(C[i]<0||dist[i]<=pass)continue;if((X+1<W&&dist[i+1]===pass-1&&C[i+1]===C[i])||(X>0&&dist[i-1]===pass-1&&C[i-1]===C[i])||(Y+1<H&&dist[i+W]===pass-1&&C[i+W]===C[i])||(Y>0&&dist[i-W]===pass-1&&C[i-W]===C[i]))dist[i]=pass}
 for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=Y*W+X,ci=C[i];if(ci<0)continue;const g=s.terr[ci],k=i*4,c=cols[ci],d=dist[i],neutral=mLayer==='fac'&&!g;
  let a=neutral?.04:A0;if(ci===mSel)a+=.1;if(d===1||d===2)a=neutral?.2:(d===1?.8:.5);
  let e=c;if(d===0){e=[12,14,20];a=.75}
  if(ci===s.place&&d<=1){e=[255,201,60];a=d===0?1:.7}if(ci===mSel&&d<=1){e=[255,255,255];a=d===0?1:.75}
  for(let q=0;q<3;q++)px[k+q]=px[k+q]*(1-a)+e[q]*a}
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d'),id=ctx.createImageData(W,H);id.data.set(px);ctx.putImageData(id,0,0);_movK=key;return _movU=cv.toDataURL()}
// ícones extras do mapa
Object.assign(PXI,{
 house:['.....kk.....','....krrk....','...krrrrk...','..krrrrrRk..','.krrrrrrrRk.','kkkkkkkkkkkk','.kllllllllk.','.klbbkllllk.','.klbbklkkkk.','.kllllklnnk.','.kllllklnnk.','.kkkkkkkkkk.'],
 shop:['kkkkkkkkkkkk','krwrwrwrwrwk','krwrwrwrwrwk','kkkkkkkkkkkk','.kllllllllk.','.klbbklkkkk.','.klbbklknnk.','.kllllklnnk.','.kllllklnnk.','.kllllklnnk.','.kSSSSSSSSk.','.kkkkkkkkkk.'],
 target:['...kkkkkk...','..krrrrrrk..','.krrwwwwrrk.','krrwrrrrwrrk','krwrrkkrrwrk','krwrkwwkrwrk','krwrkwwkrwrk','krwrrkkrrwrk','krrwrrrrwrrk','.krrwwwwrrk.','..krrrrrrk..','...kkkkkk...'],
 box:['............','.kkkkkkkkkk.','knnnnnnnnnNk','kkkkkyykkkkk','knnnnyynnnNk','knnnnnnnnnNk','knnnnnnnnnNk','knnnnnnnnnNk','knnnnnnnnnNk','kNNNNNNNNNNk','kkkkkkkkkkkk','............'],
 warn:['.....kk.....','....kyyk....','....kyyk....','...kyyyyk...','...kykkyk...','..kyykkyyk..','..kyykkyyk..','.kyyykkyyyk.','.kyyyyyyyyk.','kyyyykkyyyyk','kYYYYYYYYYYk','kkkkkkkkkkkk'],
 swords:['k.........k.','kl.......lk.','.kl.....lk..','..kl...lk...','...kl.lk....','....klk.....','....klk.....','...kl.lk....','.nkk...kkn..','.nn.....nn..','nn.......nn.','............'],
 crown:['............','k...k...k...','ky.kyk.ky...','kyykyyykyy..','kyyyyyyyyy..','kyywyyrwyy..','kyyyyyyyyy..','kYYYYYYYYY..','kkkkkkkkkk..','............','............','............']});
function pxIconURL(n){pxIcon(n);return PXC['i'+n]||''}
const LBOFF=dados_cidade.LBOFF;
const PINIC=dados_cidade.PINIC;
function minimap(){if(typeof document==='undefined')return'<svg class="map2" id="mapsvg"></svg>';const V=mV,C=cells();
 let g=`<svg class="map2 mappx" id="mapsvg" viewBox="${V.x} ${V.y} ${V.w} ${V.h}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" shape-rendering="crispEdges"><rect x="-80" y="-80" width="480" height="580" fill="#17507d"/>
 <image href="${mapImg()}" x="${MPX.x0}" y="${MPX.y0}" width="${MPX.W*MPX.S}" height="${MPX.H*MPX.S}" preserveAspectRatio="none" style="image-rendering:pixelated"/>`;
 C.forEach((P,i)=>{g+=`<path class="cell" data-i="${i}" d="M${P.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L')}Z" fill="#000" fill-opacity="0"/>`});
 PLACES.forEach((Pl,i)=>{if(warAt(i))g+=`<rect x="${Pl.x-14}" y="${Pl.y-14}" width="28" height="28" fill="none" stroke="#ff4d5e" stroke-width="2" stroke-dasharray="4 3" class="blink"/>`});
 PLACES.forEach((Pl,i)=>{const here=i===s.place,pins=pinsOf(i),sel=i===mSel,g0=s.terr[i];
  if(pins.length){const ic=pins.slice(0,4),w=ic.length*9;ic.forEach((e,k)=>{const n=PINIC[e];if(n)g+=`<image href="${pxIconURL(n)}" x="${Pl.x-w/2+k*9}" y="${Pl.y-17}" width="9" height="9" style="image-rendering:pixelated"/>`})}
  if(g0==='EU')g+=`<image href="${pxIconURL('crown')}" x="${Pl.x-4.5}" y="${Pl.y-6.5}" width="9" height="9" style="image-rendering:pixelated"/>`;
  const lo=LBOFF[i]||[0,0];g+=`<text class="lb2 ${sel?'sel':''}" x="${Pl.x+lo[0]}" y="${Pl.y+lo[1]+(g0==='EU'?7:3)}" text-anchor="middle">${Pl.n}</text>`;
  if(here)g+=`<g transform="translate(${Pl.x},${Pl.y+13})"><rect x="-6" y="-6" width="12" height="12" fill="none" stroke="#ffc93c" stroke-width="1.5" class="pulse2"/><image href="${pxIconURL('pin')}" x="-6" y="-11" width="12" height="12" class="mpin" style="image-rendering:pixelated"/></g>`});
 return g+'</svg>'}
// mapa simples: sem arrastar/zoom, rolagem da página livre, toque escolhe o bairro
function bindMap(){const el=$('#mapsvg');if(!el)return;mV={x:0,y:-10,w:300,h:390};el.setAttribute('viewBox',`${mV.x} ${mV.y} ${mV.w} ${mV.h}`);
 el.onclick=e=>{const r=el.getBoundingClientRect(),x=mV.x+(e.clientX-r.left)/r.width*mV.w,y=mV.y+(e.clientY-r.top)/r.height*mV.h;let i=-1,bd=1e9;PLACES.forEach((Pl,k)=>{const d=(Pl.x-x)**2+(Pl.y-y)**2;if(d<bd){bd=d;i=k}});mSel=i;mapRefresh();const p=$('#mpanel');if(p&&p.scrollIntoView)p.scrollIntoView({behavior:'smooth',block:'nearest'})}}
function mapZoom(){}function mapCenter(){}function mapReset(){}

// ===== v23: relacionamentos sem duplicata + pensamentos com personalidade =====
function relDedupe(){if(typeof s==='undefined'||!s)return;const same=(a,b)=>a&&b&&((a.id&&a.id===b.id)||(a.n&&a.n===b.n));
 if(s.partner&&s.amante&&same(s.partner,s.amante))s.amante=null;
 const core=[s.partner,s.amante].filter(Boolean);
 const sc=new Set();s.crushes=(s.crushes||[]).filter(c=>{if(!c||!c.n||c.dead)return false;if(core.some(p=>same(p,c)))return false;if(sc.has(c.n))return false;sc.add(c.n);return true});
 const sf=new Set();s.friends=(s.friends||[]).filter(f=>{if(!f||!f.n)return false;if(core.some(p=>same(p,f)))return false;const cr=s.crushes.find(c=>same(c,f));if(cr){cr.rel=Math.max(cr.rel||0,f.rel||0);return false}if(sf.has(f.n))return false;sf.add(f.n);return true})}
{const _sv=save;save=function(){try{relDedupe()}catch(e){}return _sv.apply(this,arguments)}}
{const _pd=pplDir;pplDir=function(){try{relDedupe()}catch(e){}return _pd.apply(this,arguments)}}
{const _jc=joinCrewFrom;joinCrewFrom=function(p){if(!p)return toast('Essa pessoa não tá mais na tua lista');return _jc.apply(this,arguments)}}
{const _tv=travel;travel=function(){const r=_tv.apply(this,arguments);try{relDedupe()}catch(e){}return r}}
// ---------- pensamentos ----------
const TH_SONHO=dados_mente_e_fala.TH_SONHO;
const TH_HOBBY=dados_mente_e_fala.TH_HOBBY;
const TH_MEDO=dados_mente_e_fala.TH_MEDO;
function thoughts(p,kind){const T=[],L=life(p),par=s.partner,am=s.amante,a=ao(p),g=t=>t.replace(/@/g,a),rr=srand('th'+(p.id||p.n)+'|'+Math.floor(s.month/6)),pick2=A=>A[Math.floor(rr()*A.length)],pf=s.face&&s.face.g==='f';
 const crime=s.heat>40||(s.bocas||[]).length||s.member||s.bonde,legit=s.job||(s.edu&&s.edu.cur),acc=p.acc??40,rel=p.rel??50;
 // o que pensa de tu
 if(s.prison)T.push(['⛓️',rel>=60?pick2(['Sente tua falta e conta os dias pra tu sair.','Guarda tuas coisas do jeito que tu deixou.','Reza toda noite pra tu sair logo.']):g(pick2(['Tá decepcionad@ por tu ter rodado.','Não foi te visitar e nem pretende.']))]);
 else if(rel>=75)T.push(['💛',g(pick2(['Te considera uma das pessoas mais importantes da vida.','Fala de tu pra todo mundo com orgulho.','Sabe que pode contar contigo pra tudo.','Sente que tu é a pessoa que mais entende el@.'.replace('el@',p.g==='f'?'ela':'ele')]))]);
 else if(rel>=45)T.push(['💭',g(pick2(['Gosta de tu, mas acha que tu anda sumido.','Queria passar mais tempo contigo.','Acha que tu mudou um pouco nos últimos tempos.','Tá de boa contigo, sem estresse.']).replace('sumido',pf?'sumida':'sumido'))]);
 else T.push(['😒',g(pick2(['Tá magoad@ contigo e não sabe se perdoa.','Evita falar de tu.','Acha que tu só aparece quando precisa de algo.','Ainda tá chatead@ com a última briga.']))]);
 if(crime&&(kind!=='par'||p.sabe)&&rr()<.7)T.push(['🔫',acc>=60?pick2(['Sabe do teu corre e respeita: "cada um faz o seu".','Sabe do teu corre e até admira tua coragem.']):acc>=30?pick2(['Sabe do teu corre e fica com o coração na mão.','Pede pra tu tomar cuidado toda vez que te vê.']):pick2(['Morre de medo do teu envolvimento com o crime.','Acha que o crime ainda vai te levar embora.'])]);
 else if(kind==='par'&&crime&&!p.sabe)T.push(['🤨',s.heat>40?g('Tá desconfiad@ de onde vem teu dinheiro.'):'Acha que teu dinheiro vem de trampo normal.']);
 if(legit&&rr()<.45)T.push(['💼',s.job?pick2([`Tem orgulho de tu trabalhar de ${jobName()}.`,`Acha massa tu tá firme no trampo.`]):'Acha massa tu tá estudando.']);
 // a vida dela/dele
 const so=TH_SONHO.filter(x=>!x[1]||x[1]===p.g);
 if(kind==='par'){const S=SONHOS.find(x=>x[0]===p.sonho);if(S)T.push(['✨',S[2]()?g(`Tá realizad@: o sonho de ${strip(S[1])} virou verdade.`):`O sonho ${p.g==='f'?'dela':'dele'} é ${strip(S[1])}.`]);if(p.ciume>60)T.push(['📱',pick2(['Fica de olho no teu celular.','Pergunta com quem tu tava toda vez que chega.'])])}
 else if(p.age==null||p.age>=14)T.push(['✨',pick2(so)[0]]);
 T.push(['🎧',g(pick2(TH_HOBBY))]);
 if(rr()<.5)T.push(['😟',g(pick2(TH_MEDO))]);
 if(kind==='par'){const mae=s.fam.find(f=>f.id==='mae'&&!f.dead);if(mae&&rr()<.6)T.push(['👵',mae.rel>=60&&mae.trait!=='braba'?`Se dá bem com ${mae.n}.`:`Acha ${mae.n} muito intrometida.`]);
  if(s.kids.length)T.push(['👶',s.kids.some(k=>k.tv===s.month)?`Acha que tu tá sendo ${pf?'uma boa mãe':'um bom pai'}.`:`Acha que tu devia dar mais atenção pros filhos.`]);
  if(am&&p.ciume>50&&p.trust<65)T.push(['🤨','Desconfia que tu tem outra pessoa.']);if(p.cheat)T.push(['🤫','Tá escondendo alguma coisa de tu…'])}
 if((kind==='fam'||kind==='fr')&&par&&rr()<.45)T.push(['💑',['ambiciosa','festeira'].includes(par.pers)?pick2([`Acha ${par.n} meio interesseir${ao(par)}, mas não fala.`,`Não vai muito com a cara de ${par.n}.`]):pick2([`Gosta de ${par.n}.`,`Acha que ${par.n} combina contigo.`,`Acha ${par.n} gente boa.`])]);
 if((kind==='fam'||kind==='fr')&&am&&rel>=50&&rr()<.5)T.push(['🤫',`Sabe do teu caso com ${am.n} e tá guardando segredo.`]);
 if((kind==='fam'||kind==='fr')&&par&&par.cheat&&rel>=55)T.push(['😬',`Viu ${par.n} com outra pessoa e não sabe se te conta.`]);
 if(L.city&&L.city!=='Recife')T.push(['🧳',`Tá morando em ${L.city} e sente saudade de casa.`]);
 if(L.crime)T.push(['🔫',L.preso&&L.preso>s.month?'Tá pres'+a+' e conta os dias.':`Tá no crime${L.gang&&GANGS[L.gang]?' com a '+GANGS[L.gang].s:''}.`]);
 if(L.sick)T.push(['🤒',g('Tá doente e preocupad@.')]);if(L.div)T.push(['💸',`Tá devendo ${fmt(L.div)} e com medo.`]);
 if(L.job&&!L.crime)T.push(['💼',`Trabalha de ${L.job}.`]);if(L.st==='casado'||L.st==='namorando')T.push(['💑',`${L.st==='casado'?'Casad'+a:'Namorando'} com ${L.par}.`]);
 if(p.mem&&p.mem[0])T.push(['🧠',`Lembra que ${p.mem[0].t}.`]);
 const seen=new Set();return T.filter(t=>t&&t[1]&&!seen.has(t[1])&&seen.add(t[1])).slice(0,6)}
// ---------- idades sempre certas (todo mundo envelhece junto, inclusive com tu preso) ----------
function syncAges(){if(typeof s==='undefined'||!s||s.month==null)return;const all=[];(s.fam||[]).forEach(p=>all.push(p));[s.partner,s.amante].forEach(p=>p&&all.push(p));['crushes','friends','exes'].forEach(k=>(s[k]||[]).forEach(p=>all.push(p)));if(s.npcs)Object.values(s.npcs).forEach(p=>p&&p.age!=null&&all.push(p));if(s.job&&s.job.mates)s.job.mates.forEach(p=>all.push(p));
 for(const p of all){if(!p||p.age==null||isNaN(p.age))continue;if(p.dead){continue}if(p.bm==null)p.bm=s.month-Math.round(p.age)*12-(s.month%12);const a=Math.max(0,Math.floor((s.month-p.bm)/12));p.age=a;if(p.face){if(a<15)p.face.kidA=a;else if(p.face.kidA!=null)delete p.face.kidA}}
 (s.kids||[]).forEach(k=>{try{const a=kidAge(k);k.age=a;if(k.face){if(a<15)k.face.kidA=a;else delete k.face.kidA}}catch(e){}})}
{const _tv2=travel;travel=function(){const r=_tv2.apply(this,arguments);try{syncAges()}catch(e){}return r}}
{const _pa=prisonAct;prisonAct=function(){const r=_pa.apply(this,arguments);try{syncAges();relDedupe()}catch(e){}return r}}
{const _py=passYear;passYear=function(){const r=_py.apply(this,arguments);try{syncAges()}catch(e){}return r}}
{const _rd=render;render=function(){try{syncAges()}catch(e){}return _rd.apply(this,arguments)}}
// ---------- arte de personagens em imagem ----------
// Quem tem imagem (data/arte_personagens.json) passa a usar ela: os contatos fixos e os chefes pelo id,
// a família pelo banco (sexo, idade, pele). Uma vez escolhida, a imagem fica gravada no save.
function aplicarArte(){
 for(const g in GANGS){const id='chefe_'+g;if(GANGS[g].bf&&REGISTRO_ARTE[id]?.tipo==='fixo'&&temArte(id))GANGS[g].bf.art=id}
 if(!s)return;
 for(const k in s.npcs||{}){const n=s.npcs[k];if(n&&n.face&&!n.face.art&&REGISTRO_ARTE[k]?.tipo==='fixo'&&temArte(k))n.face.art=k}
 (s.fam||[]).forEach(m=>{if(!m||!m.face||m.face.art||m.dead||!(m.age>=18))return;const a=arteDoBanco({sexo:m.g==='f'?'f':'m',idade:m.age>=58?'velho':m.age>=30?'adulto':'jovem',pele:m.face.sk,semente:String(m.id)+(m.n||'')});if(a)m.face.art=a});
}
{const _ra=render;render=function(){try{aplicarArte()}catch(e){}return _ra.apply(this,arguments)}}
// ---------- roupas e acessórios (src/game/equipamento.ts) ----------
// O guarda-roupa do jogador: quem não tem (save antigo, vida nova) ganha as peças iniciais. A
// aparência do jogador (s.face.roupa) acompanha o que está vestido.
function roupaVisual(){if(!s||!s.roupa)return;if(s.face)s.face.roupa=visualDe(s.roupa);
 // óleo fixo da roupa (Ciclone, SemWay, corrente grossa, cravejado): entra quando veste, sai quando tira; na cadeia não conta
 const novo=s.prison?0:oleoFixo(s.roupa),ap=s.oleoRoupa||0;if(novo!==ap||s.oleoRoupa==null){s.heat=trocarOleo(s.heat,ap,novo);s.oleoRoupa=novo}
 // andar na escama: roupa chique e no óleo (o aviso é de vestirPeca, só quando entra)
 s.naEscama=!s.prison&&naEscama(s.roupa)}
let entrouEscama=false;
function garantirRoupa(){if(!s)return;if(!s.roupa){s.roupa=guardaRoupaInicial();roupaVisual();save();return}const ap=s.oleoRoupa;roupaVisual();if(ap!==s.oleoRoupa)save()}
{const _rg=render;render=function(){try{garantirRoupa()}catch(e){}return _rg.apply(this,arguments)}}
// o óleo da roupa fica fixo: o mês esfria só o resto
{const _mo=monthTick;monthTick=function(prison){const ap=s&&s.oleoRoupa||0;if(ap)s.heat=Math.max(0,s.heat-ap);const r=_mo.apply(this,arguments);if(ap&&s)s.heat=clamp(s.heat+ap);return r}}
// estilo: quem tu conhece no rolê já chega mais interessado
{const _dr=doRole;doRole=function(){const r=_dr.apply(this,arguments);try{const b=s.roupa?bonusRole(estiloTotal(s.roupa)):0;if(b&&s.roleNow&&s.roleNow.m===s.month)s.roleNow.ppl.forEach(p=>{if(!p._eb){p._eb=1;p.int=(p.int||0)+b}})}catch(e){}return r}}
function vestirPeca(id){if(!s.roupa)return;const antes=s.roupa.veste,era=!!s.naEscama;s.roupa=vestir(s.roupa,id);entrouEscama=false;if(s.roupa.veste!==antes){roupaVisual();entrouEscama=!era&&s.naEscama;if(entrouEscama)log('💎 Tá andando na escama: chique e no óleo.');save();render();drawEvent();if(entrouEscama)toast(escama())}}
function tirarPeca(slot){if(!s.roupa)return;s.roupa=tirar(s.roupa,slot);roupaVisual();save();render();drawEvent()}
function comprarPeca(id){const i=itemRoupa(id);if(!i||!s.roupa)return;if(s.roupa.tem.includes(id))return toast('Tu já tem essa');const v=P(i.preco);if(avail()<v)return toast(liso());payAny(v);s.roupa=guardar(s.roupa,id);log(`🛍️ Comprou: ${i.nome}${MARCAS_ROUPA[i.marca]&&i.marca!=='sem'?' ('+MARCAS_ROUPA[i.marca].nome+')':''}.`);vestirPeca(id);if(!entrouEscama)toast('🛍️ Comprou e já tá vestindo')}
function venderPeca(id){const i=itemRoupa(id);if(!i||!s.roupa||!s.roupa.tem.includes(id))return;const v=Math.round(P(i.preco)*.35);s.cash+=v;s.roupa=desfazer(s.roupa,id);roupaVisual();log(`💸 Vendeu ${i.nome} por ${fmt(v)}.`);save();render();drawEvent()}
// a tela de equipamento e mochila (src/ui/equipamento.ts)
function dadosEquip(){const f=myFace(),wc={},vc={};s.arsenal.forEach(i=>wc[i]=(wc[i]||0)+1);s.vestInv.forEach(l=>vc[l]=(vc[l]||0)+1);const b=s.bag||0;
 return{nome:`${s.name} ${s.sn||''}`.trim(),idade:s.age,ano:2026+Math.floor(s.month/12),classe:rankRua(),cidade:s.prison?s.prison.place:pl().n,
  saude:s.health,humor:s.happy,respeito:s.rep,forca:s.str||5,estudo:eduLevel(),roupa:s.roupa,dinheiro:avail(),
  corpoURL:pxURL(f,'b'),retratoURL:pxURL(f,'p'),
  arma:s.weapon?{i:s.weapon,nome:WEAP[s.weapon].n,icone:wIcon(s.weapon,56)}:null,
  armas:Object.keys(wc).map(i=>({i:+i,nome:WEAP[i].n,icone:wIcon(+i,56),n:wc[i]})),
  colete:s.vest?{i:s.vest,nome:VESTS[s.vest].n,r:VESTS[s.vest].r}:null,
  coletes:Object.keys(vc).map(l=>({i:+l,nome:VESTS[l].n,r:VESTS[l].r,n:vc[l]})),
  mochila:{i:b,nome:BAGS[b].n,cap:BAGS[b].cap},
  mochilas:BAGS.map((g,k)=>({i:k,nome:g.n,cap:g.cap,preco:P(g.c),rep:g.rep,tem:b>=k,pode:s.cash>=P(g.c)&&s.rep>=g.rep})).slice(1),
  kits:s.items.kit||0,granadas:s.items.gran||0,carga:`${invCount()}/${cap()}`,preco:P,fmt}}
function eqSheet(){garantirRoupa();return telaEquipamento(dadosEquip())}
function eqxSel(v){selecionar(v);drawEvent()}
// equipar, comprar mochila e colete com a tela aberta: ela se redesenha
for(const nome of ['equipWeapon','equipVest','buyBag','buyVest']){const velho=window[nome];if(typeof velho==='function')window[nome]=function(){const r=velho.apply(this,arguments);if(sheetFn===eqSheet)drawEvent();return r}}
Object.assign(window,{eqSheet,eqxSel,vestirPeca,tirarPeca,comprarPeca,venderPeca});
// ---------- arsenal: quem vende cada arma, estoque do mês e preço de mercado (src/game/arsenal.ts) ----------
const idxArma=n=>WEAP.findIndex(w=>w.n===n),idxColete=n=>VESTS.findIndex(v=>v.n===n),nivelM=k=>NIVEIS_A.find(n=>n.nivel===k);
function situacaoArmas(){const c=k=>({conhecido:!!(s.npcs[k]&&s.npcs[k].known),relacao:s.npcs[k]?s.npcs[k].rel||0:0});
 const bl=s.bonde?(({Comando:3,Tropa:2})[bondeLevel()[0]]||1):0;
 return{respeito:s.rep,contatos:{galego:c('galego'),paraguaio:c('paraguaio')},cargo:s.member?s.rank:null,bonde:bl}}
function podeComprar(nivel,nome){const nv=nivelM(nivel),L=liberado(nv,situacaoArmas());if(!L.ok){toast('🔒 Falta: '+L.falta.join(', '));return false}
 if(nome&&nv.estoque!=null&&!estoqueDoMes(nv,armasDoNivel(nivel),s.month).includes(nome)){toast(`${nv.nome} não tem essa esse mês`);return false}return true}
function marcarCompra(nivel){if(nivel<2)return;s.heat=clamp(s.heat+REGRAS_A.oleo*(nivel-1));s.pol.inv=clamp(s.pol.inv+REGRAS_A.investigacao*(nivel-1))}
function comprarArma(i){const w=WEAP[i];if(!w)return;const nv=nivelDaArma(w.n);if(!podeComprar(nv,w.n))return;const antes=s.cash;buyWeapon(i);if(s.cash<antes){marcarCompra(nv);save();render()}}
function comprarColete(i){const v=VESTS[i];if(!v)return;const nv=(COLETES_M[v.n]||{nivel:5}).nivel;if(!podeComprar(nv))return;if(s.cash<P(v.c))return toast(liso());const antes=s.cash;buyVest(i);if(s.cash<antes){marcarCompra(nv);save();render()}}
function comprarGranada(){if(!podeComprar(GRANADA_M.nivel))return;const v=P(GRANADA_M.preco);if(s.cash<v)return toast(liso());s.cash-=v;s.items.gran=(s.items.gran||0)+1;marcarCompra(GRANADA_M.nivel);log('💣 Comprou uma granada.');save();render()}
function arsenalTab(){const S0=situacaoArmas(),wc={};s.arsenal.forEach(i=>wc[i]=(wc[i]||0)+1);
 let h=`<div class="card"><h3>🎒 NA MÃO</h3><div class="nrow"><div style="width:72px;display:flex;justify-content:center">${s.weapon?wIcon(s.weapon,64):'<span style="font-size:34px">✊</span>'}</div><div class="nb"><b>${WEAP[s.weapon].n}</b><small>🦺 ${VESTS[s.vest].n} · 🔫 ${s.arsenal.length} guardada(s) · 💣 ${s.items.gran||0}</small></div></div><div class="btns" style="margin-top:8px">${B('🎒 Abrir equipamento','openSheet(eqSheet)')}</div>
  <small style="display:block;margin-top:8px">Arma de fogo não se compra na esquina: cada uma tem quem venda, e o contato só tem algumas por mês. Comprar arma sobe o óleo e a investigação.</small></div>`;
 NIVEIS_A.forEach(nv=>{const L=liberado(nv,S0),nomes=armasDoNivel(nv.nivel).filter(n=>idxArma(n)>=0),est=estoqueDoMes(nv,nomes,s.month);
  const coletes=Object.entries(COLETES_M).filter(([n,c])=>c.nivel===nv.nivel&&idxColete(n)>=0).map(([n])=>idxColete(n)),gran=GRANADA_M.nivel===nv.nivel;
  h+=`<div class="card"><h3>${nv.icone} ${nv.nome.toUpperCase()}</h3><small>${nv.texto}</small>`;
  if(!L.ok){h+=`<div style="margin:8px 0;padding:8px 10px;border-radius:8px;background:rgba(255,77,94,.1);border:1px solid rgba(255,77,94,.35)"><b>🔒 Falta:</b> ${L.falta.join(' · ')}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:10px;opacity:.45">${nomes.map(n=>`<div style="text-align:center;min-width:0">${wIcon(idxArma(n),48)}<small style="display:block;font-size:10px;line-height:1.2;overflow-wrap:anywhere">${n}</small></div>`).join('')}</div></div>`;return}
  if(nv.estoque!=null)h+=`<small style="display:block;margin-top:6px">📦 Esse mês tem ${est.length} de ${nomes.length}. O resto volta outro mês.</small>`;
  h+=`<div class="wgrid">${nomes.map(n=>{const i=idxArma(n),w=WEAP[i],tem=est.includes(n),pr=P(w.c);return`<div class="wcard ${tem?'':'lock'}"><div class="we">${wIcon(i,64)}</div><b>${w.n}</b><small class="wsp">${wSpec(i)}</small>${tem?B(fmt(pr),`comprarArma(${i})`,s.cash<pr):'<small>⏳ sem estoque esse mês</small>'}</div>`}).join('')}</div>`;
  coletes.forEach(k=>{const v=VESTS[k];h+=A(`🦺 ${v.n}`,`-${Math.round(v.r*100)}% de dano · ${fmt(P(v.c))}`,B('Comprar',`comprarColete(${k})`,s.cash<P(v.c)))});
  if(gran)h+=A(`💣 Granada (tem ${s.items.gran||0})`,fmt(P(GRANADA_M.preco)),B('Comprar','comprarGranada()',s.cash<P(GRANADA_M.preco)));
  h+='</div>'});
 if(s.arsenal.length)h+=`<div class="card"><h3>💸 VENDER ARMA</h3><small>Quem compra paga metade.</small><div class="chips" style="margin-top:6px">${Object.keys(wc).map(i=>`<button class="alt" style="padding:6px 9px;font-size:11px" onclick="sellWeapon(${i})">💸 ${WEAP[i].n}${wc[i]>1?' ×'+wc[i]:''}</button>`).join('')}</div></div>`;
 return h}
// ---------- loja de roupas, na aba Bens ----------
function irLoja(slot){if(slot)abrirLoja(slot);closeSheet();gsub='bens';go('grana')}
function lojaAba(slot){abrirLoja(slot);render()}
{const _tb=tabBens;tabBens=function(){const h=_tb.apply(this,arguments),i=h.indexOf('<div class="card">');garantirRoupa();const L=lojaRoupas(dadosEquip());return i<0?h+L:h.slice(0,i)+L+h.slice(i)}}
Object.assign(window,{comprarArma,comprarColete,comprarGranada,irLoja,lojaAba});
// ---------- vida nos bairros (src/game/bairros.ts, data/bairros_vida.json) ----------
// Cada bairro tem reputação própria, moradores fixos com conversa por escolhas (sem IA), atividades e
// eventos do lugar. Conviver bem abre portas: desconto, convite pra festa, indicação de emprego e gente nova.
function bVida(){if(!s)return null;s.bairros=completarB(s.bairros);return s.bairros}
const nomeB=i=>PLACES[i].n;
const rostoMorador=id=>mkFace('morador:'+id,id==='zeca'?ZECA.rosto:MORADORES[id].rosto);
let bvRes=null,bvConv=null;
function efeitoB(ef,b){if(!ef)return;if(ef.feliz)s.happy=clamp(s.happy+ef.feliz);if(ef.saude)s.health=clamp(s.health+ef.saude);
 if(ef.grana>0)s.cash+=P(ef.grana);else if(ef.grana<0)payAny(P(-ef.grana));if(ef.rep)s.bairros=ganharRepB(bVida(),b,ef.rep)}
const custoB=c=>c&&c.grana<0?P(-c.grana):0;
function escolhaB(c,b){let r;
 if(c.jogo||c.peixe){const a=atividadesDe(b).find(x=>x.tipo===(c.jogo?'jogo':'pescar'));r=a?resolverAtividade(a,Math.random):{efeito:{},texto:''};r.efeito={...r.efeito,rep:(c.rep??0),grana:(r.efeito.grana||0)+(c.grana||0),feliz:(r.efeito.feliz||0)+(c.feliz||0)}}
 else r=resolverEscolha(c,Math.random);
 efeitoB(r.efeito,b);if(r.texto){log(`📍 ${b}: ${r.texto}`);showEvent({title:'📍 '+b,text:r.texto,choices:[{t:'👍 Massa'}]})}
 if(c.conhecer&&Math.random()<c.conhecer)meet('em '+b);save();render()}
function eventoBairroUI(ev,b,rosto){showEvent({title:ev.titulo,face:rosto,text:ev.texto,choices:ev.escolhas.map(c=>({t:c.t+(custoB(c)?` (${fmt(custoB(c))})`:'')+(c.grana>0?` (+${fmt(P(c.grana))})`:''),disabled:custoB(c)>0&&avail()<custoB(c),fn:()=>escolhaB(c,b)}))})}
function bairroMes(){const b=nomeB(s.place);let e=marcarVisita(esquecerB(bVida(),s.month),b,s.month);s.bairros=e;
 const z=zecaAparece(e,b,Math.random);
 if(z){s.bairros={...s.bairros,zeca:[...s.bairros.zeca,z.id]};eventoBairroUI({...z,texto:z.texto},b,rostoMorador('zeca'))}
 else{const ev=eventoDoMes(e,b,s.month,Math.random);if(ev){s.bairros={...s.bairros,ev:{...s.bairros.ev,[ev.id]:s.month}};const m=moradoresDe(b)[0];eventoBairroUI(ev,b,m?rostoMorador(m[0]):undefined)}}
 portasDoMes()}
// convite pra festa, indicação de emprego e gente nova: no máximo uma por mês, do bairro onde tu é mais de casa
function portasDoMes(){const e=bVida(),bs=Object.keys(e.rep).sort((x,y)=>e.rep[y]-e.rep[x]);
 const quem=b=>{const m=moradoresDe(b)[0];return m?[m[0],m[1].nome]:[null,'Um vizinho']};
 for(const b of bs){const n=nivelB(repDe(e,b));
  if(n.indicacao_emprego&&!e.indicou.includes(b)&&!s.prison&&Math.random()<REGRAS_B.chance_indicacao){const vs=(INDICACOES[b]||INDICACOES.geral).filter(k=>CAREERS[k]&&canApply(k)[0]&&!(s.job&&s.job.k===k));if(vs.length){const k=pick(vs),[id,nm]=quem(b),C=CAREERS[k];s.bairros={...e,indicou:[...e.indicou,b]};
   showEvent({title:CONVITES.indicacao.titulo,face:id?rostoMorador(id):undefined,text:CONVITES.indicacao.texto.replace('{morador}',nm).replace('{vaga}',`${C.n} (${C.lv[0]}, ${fmt(P(C.pay[0]))}/mês)`),choices:[{t:'💼 Aceitar a vaga',fn:()=>{startJob(k);log(`💼 Entrou em ${C.n} por indicação de ${nm}.`)}},{t:'🙏 Agradecer e recusar'}]});return}}
  if(n.convite_festa&&Math.random()<REGRAS_B.chance_convite_festa){const [id,nm]=quem(b),F=CONVITES.festa,cu=custoB(F.ir);
   showEvent({title:F.titulo.replace('{bairro}',b),face:id?rostoMorador(id):undefined,text:F.texto.replace('{morador}',nm),choices:[{t:F.ir.t+(cu?` (${fmt(cu)})`:''),disabled:avail()<cu,fn:()=>escolhaB(F.ir,b)},{t:F.nao.t}]});return}
  if(n.apresenta_gente&&Math.random()<REGRAS_B.chance_apresenta_gente){const [id,nm]=quem(b),p=mkPerson('em '+b);
   showEvent({title:CONVITES.apresenta.titulo,face:p.face,text:CONVITES.apresenta.texto.replace('{morador}',nm).replace('{pessoa}',`<b>${esc(p.n)}</b>`),choices:[
    {t:'🤝 Fazer amizade',fn:()=>{s.friends=s.friends||[];if(s.friends.length>=8)return toast('Muitos amigos já');s.friends.push({id:'fr'+s.uid++,n:p.n,g:p.g,rel:45,age:p.age,face:p.face,pers:p.pers,job:p.job,where:'em '+b,life:{city:'Recife',st:'solteiro',job:p.job,kids:0}});log(`🤝 ${nm} te apresentou ${p.n}.`)}},
    {t:'📱 Pegar o zap',fn:()=>{s.crushes=s.crushes||[];if(s.crushes.length>=5)return toast('Muitas paqueras já');s.crushes.push({id:'cr'+s.uid++,n:p.n,g:p.g,rel:35,where:'em '+b,age:p.age,face:p.face,pers:p.pers})}},
    {t:'Só cumprimentar'}]});return}}}
{const _mb=monthTick;monthTick=function(prison){const r=_mb.apply(this,arguments);try{if(!prison&&s&&s.alive&&!s.prison)bairroMes()}catch(e){console.error(e)}return r}}
// a tela do bairro (só onde tu tá)
function portasTexto(n){const L=[];if(n.desconto)L.push(`💲 ${Math.round(n.desconto*100)}% de desconto aqui`);if(n.convite_festa)L.push('🎉 Te chamam pras festas');if(n.indicacao_emprego)L.push('💼 Podem te indicar pra vaga');if(n.apresenta_gente)L.push('👋 Te apresentam gente nova');if(n.indice>=1)L.push('💬 Os moradores se abrem mais');return L}
function bairroVidaSheet(){const b=nomeB(s.place),e=bVida(),rep=repDe(e,b),n=nivelB(rep),rest=atividadesRestantes(e,s.month);
 return telaBairro({bairro:b,rep,nivel:n,portas:portasTexto(n),restantes:rest,porMes:REGRAS_B.atividades_por_mes,resultado:bvRes,
  moradores:moradoresDe(b).map(([id,m])=>({id,nome:m.nome,papel:m.papel,emoji:m.emoji,rosto:face(rostoMorador(id),44)})),
  atividades:atividadesDe(b).map(a=>{const v=P(comDesconto(a.preco,rep));return{id:a.id,emoji:TIPOS_B(a.tipo),nome:a.nome,texto:a.texto,preco:v?fmt(v):'Grátis',pode:rest>0&&avail()>=v}})})}
const TIPOS_B=t=>({comer:'🍽️',show:'🎶',jogo:'🏟️',pescar:'🎣',bola:'⚽',ajudar:'🤝'})[t]||'📍';
function bairroAtiv(id){const b=nomeB(s.place),e=bVida(),a=atividadesDe(b).find(x=>x.id===id);if(!a)return;
 if(atividadesRestantes(e,s.month)<=0)return toast('Já fez muita coisa esse mês. Passa o tempo.');
 const v=P(comDesconto(a.preco,repDe(e,b)));if(avail()<v)return toast(liso());if(v)payAny(v);
 s.bairros=contarAtividade(e,s.month);const r=resolverAtividade(a,Math.random);efeitoB(r.efeito,b);bvRes=r.texto;log(`📍 ${a.nome} (${b}).`);save();render();openSheet(bairroVidaSheet)}
// conversa com morador: escolhas prontas, a resposta depende do nível de convivência
function bairroFalar(id){if(!MORADORES[id])return;bvConv={id,resp:null};openSheet(conversaSheet)}
function conversaSheet(){if(!bvConv)return bairroVidaSheet();const id=bvConv.id,m=MORADORES[id],e=bVida(),rep=repDe(e,m.bairro),n=nivelB(rep),lib=historiaLiberada(m,rep),ouviu=e.hist[id]||0,sv=m.servico,cu=sv.preco?P(comDesconto(sv.preco,rep)):0;
 const ops=[{t:'💬 Puxar conversa',on:`bairroAssunto('${id}','papo')`,pode:true},
  {t:'📖 Perguntar da vida',on:`bairroAssunto('${id}','vida')`,pode:true,dica:ouviu>=m.historia.length?'Já te contou tudo':ouviu>=lib?'Só conta pra quem é mais de casa':undefined},
  {t:sv.t+(cu?` (${fmt(cu)})`:''),on:`bairroAssunto('${id}','servico')`,pode:!cu||avail()>=cu},
  {t:m.ajuda.t,on:`bairroAssunto('${id}','ajuda')`,pode:ajudaDisponivel(e,id,s.month),dica:ajudaDisponivel(e,id,s.month)?undefined:'Já ajudou esse mês'},
  {t:'⬅️ Voltar pro bairro',on:'bvConv=null;bvRes=null;openSheet(bairroVidaSheet)',pode:true}];
 return telaConversa({id,nome:m.nome,papel:`${m.papel} · ${m.bairro} · tu é ${n.nome}`,jeito:m.jeito,rosto:face(rostoMorador(id),62),fala:saudacaoB(m,rep),resposta:bvConv.resp,opcoes:ops})}
function fofocaB(){const p=s.partner,C=s.city;
 if(p&&p.cheat&&Math.random()<.5)return`Olha... não é da minha conta, mas vi ${p.n} de conversa com ${p.cheatW} lá na praça. Bem pertinho, visse.`;
 if(C&&C.ops&&C.ops.length)return`Disseram que a polícia tá fazendo operação em ${PLACES[C.ops[0].i].n}. Fica esperto.`;
 if(C&&C.wars&&C.wars.length)return`Tão dizendo que ${PLACES[C.wars[0].i].n} tá em guerra. Não vai pra lá não, meu filho.`;
 return pick(MORADORES.socorro.papo)}
function bairroAssunto(id,k){const m=MORADORES[id];if(!m||!bvConv)return;let e=bVida();const b=m.bairro,rep=repDe(e,b);let resp='';
 if(k==='papo'){resp=m.papo[(s.month+(e.hist[id]||0))%m.papo.length];if(conversaRende(e,id,s.month)){e={...ganharRepB(e,b,REGRAS_B.conversa_rep),conv:{...e.conv,[id]:s.month}};resp+=` (+${REGRAS_B.conversa_rep} no bairro)`}}
 if(k==='vida'){const lib=historiaLiberada(m,rep),n=e.hist[id]||0;if(n>=m.historia.length)resp='Já te contei tudo da minha vida, visse.';else if(n>=lib)resp='Isso aí eu só conto pra quem é mais de casa.';else{resp=m.historia[n];e={...e,hist:{...e.hist,[id]:n+1}}}}
 if(k==='servico'){const sv=m.servico;if(sv.especial==='fofoca')resp=fofocaB();else{const cu=sv.preco?P(comDesconto(sv.preco,rep)):0;if(cu&&avail()<cu){toast(liso());return}if(cu)payAny(cu);
   const chave=id+':s',rende=e.conv[chave]!==s.month;s.bairros=e;efeitoB({feliz:sv.feliz,saude:sv.saude,rep:rende?sv.rep:0},b);e=bVida();if(rende)e={...e,conv:{...e.conv,[chave]:s.month}};resp=sv.texto||''}}
 if(k==='ajuda'){if(!ajudaDisponivel(e,id,s.month))return;s.bairros=e;efeitoB({feliz:m.ajuda.feliz,saude:m.ajuda.saude,grana:m.ajuda.grana,rep:REGRAS_B.ajuda_rep},b);e={...bVida(),ajuda:{...bVida().ajuda,[id]:s.month}};resp=m.ajuda.texto+` (+${REGRAS_B.ajuda_rep} no bairro)`}
 s.bairros=e;bvConv={id,resp};save();render();openSheet(conversaSheet)}
// no painel do bairro no mapa: a reputação, e o botão pra viver o bairro onde tu tá
{const _mp=mapPanel;mapPanel=function(){const h=_mp.apply(this,arguments);try{const i=mSel??s.place,b=nomeB(i),rep=repDe(bVida(),b),n=nivelB(rep),here=i===s.place;
 const linha=`<div class="mbar"><span>🏘️ ${n.nome}</span><i><b style="width:${Math.max(2,rep)}%;background:#ffb347"></b></i><em>${Math.round(rep)}</em></div>`+(here?`<div class="btns">${B('🏘️ Viver o bairro',"bvRes=null;openSheet(bairroVidaSheet)")}</div>`:'');
 const k=h.indexOf('<div class="btns">');return k<0?h:h.slice(0,k)+linha+h.slice(k)}catch(e){return h}}}
Object.assign(window,{bairroVidaSheet,bairroAtiv,bairroFalar,bairroAssunto,conversaSheet});
Object.defineProperty(window,'bvRes',{configurable:true,get:()=>bvRes,set:v=>{bvRes=v}});
Object.defineProperty(window,'bvConv',{configurable:true,get:()=>bvConv,set:v=>{bvConv=v}});

{const _na=newAmante;newAmante=function(c){if(!c)return toast('Essa pessoa não tá mais na tua lista');return _na.apply(this,arguments)}}

// ===== v23: CARTEIRA COM O CONTADOR — tu deixa o dinheiro, ele investe e te mostra o retorno =====
const CPERF=dados_bens_investimentos.CPERF;
function cartOf(){const C=s.cont;if(!C)return null;C.cart=C.cart||{v:0,show:0,ap:0,ganho:0,perf:'moderado',hist:[]};return C.cart}
function cartRate(C,K){const P0=CPERF[K.perf];return P0.r+(C.sk||5)*.0007+(C.tipo==='jeitoso'?.003:0)}
function cartPut(v){const C=s.cont,K=cartOf();if(!K)return;gs();v=Math.round(Math.min(v,Math.max(0,s.bk.conta)));if(v<P(1000))return toast('Pouco dinheiro na conta pra deixar com o contador');s.bk.conta-=v;bkTx('out',`💼 Deixou com ${C.n} pra investir`,v);K.v+=v;K.show+=v;K.ap+=v;log(`💼 Tu deixou ${fmtK(v)} com ${C.n} pra investir.`);ctSay(pick(['Pode deixar comigo, patrão. Já vou alocar.','Recebido. Até o fim do mês tá tudo aplicado.','Fechou. Vou montar tua carteira do jeito certo.']));save();render();if(typeof sheetFn!=='undefined'&&sheetFn)openSheet(ctSheet)}
function cartGet(v){const C=s.cont,K=cartOf();if(!K||K.show<1)return;gs();const frac=Math.min(1,v/Math.max(1,K.show)),real=Math.round(K.v*frac),shown=Math.round(K.show*frac);K.v-=real;K.show-=shown;K.ap=Math.max(0,K.ap-shown);s.bk.conta+=real;bkTx('in',`💼 Resgate da carteira (${C.n})`,real);
 if(real<shown*.97){const fal=shown-real;C.disc=Math.max(C.disc,85);log(`🤨 Tu pediu ${fmtK(shown)} e só caiu ${fmtK(real)}. Sumiram ${fmtK(fal)}.`);showEvent({title:'🤨 A conta não fechou',face:C.face,text:`O extrato dizia ${fmt(shown)}, mas só caiu <b>${fmt(real)}</b> na tua conta. ${C.n} jura que é "taxa de resgate".`,choices:[{t:'😡 Cobrar ele',fn:()=>ctAct('cobrar')},{t:'🤐 Deixar quieto'}]})}
 else log(`💼 Resgatou ${fmtK(real)} da carteira.`);save();render();if(typeof sheetFn!=='undefined'&&sheetFn)openSheet(ctSheet)}
function cartAsk(kind){const K=cartOf();if(!K)return;const max=kind==='put'?Math.max(0,s.bk.conta):K.show;inputModal(kind==='put'?'Quanto deixar com o contador?':'Quanto resgatar?',String(Math.round(max/2)),t=>{const v=Number(String(t).replace(/[^\d]/g,''));if(v>0)kind==='put'?cartPut(Math.min(v,max)):cartGet(Math.min(v,max))})}
function cartPerf(k){const K=cartOf();if(!K)return;K.perf=k;ctSay(k==='agressivo'?'Tá bom, vou meter em coisa que sobe forte. Mas pode cair forte também, viu?':k==='conservador'?'Beleza, vou no seguro. Rende menos, mas dorme tranquilo.':'Equilibrado então. Um pouco de cada.');save();render();if(typeof sheetFn!=='undefined'&&sheetFn)openSheet(ctSheet)}
function cartMonth(prison){const C=s.cont,K=C&&C.cart;if(!K||K.v<1)return;const P0=CPERF[K.perf],r=cartRate(C,K),g=Math.max(-.35,r+gz()*P0.v);let gain=Math.round(K.v*g);
 if(C.tipo==='jeitoso'&&Math.random()<.03){gain-=Math.round(K.v*rnd(.05,.1));log(`📉 ${C.n} entrou num "rolo" e a carteira levou um baque.`)}
 const fee=gain>0?Math.round(gain*.1):0;gain-=fee;K.v=Math.max(0,K.v+gain);let shownGain=gain;
 if(C.tipo==='bandido'){const sk=Math.round(K.v*rnd(.01,.025));K.v-=sk;C.desv=(C.desv||0)+sk;shownGain=Math.round(Math.abs(gain)*1.15+K.show*.004)*(gain<0?-.3:1)}
 K.show=Math.max(0,K.show+shownGain);if(C.tipo!=='bandido')K.show=K.v;K.ganho+=shownGain;K.hist.unshift({m:s.month,g:shownGain,fee});K.hist=K.hist.slice(0,12);
 if(!prison&&Math.random()<.35)ctSay(shownGain>=0?pick([`Mês bom: rendeu ${fmtK(shownGain)} pra tu.`,`Carteira subiu ${fmtK(shownGain)}. Tô de olho.`,`Fechamos o mês no verde: +${fmtK(shownGain)}.`]):pick([`Mercado caiu, perdemos ${fmtK(-shownGain)}. Segura que volta.`,`Mês ruim: -${fmtK(-shownGain)}. Faz parte.`]))}
{const _cm=contMonth;contMonth=function(prison){const r=_cm.apply(this,arguments);try{cartMonth(prison)}catch(e){}return r}}
function cartCard(){const C=s.cont,K=cartOf();if(!K)return'';const P0=CPERF[K.perf],r=cartRate(C,K),proj=Math.round(K.show*Math.pow(1+r,12)),lo=Math.round(K.show*Math.pow(1+r-P0.v*.8,12)),hi=Math.round(K.show*Math.pow(1+r+P0.v*.8,12)),last=K.hist[0];
 const bars=Object.entries(P0.al).map(([k,v])=>`<div class="mbar"><span>${k}</span><i><b style="width:${v}%;background:#3ddc84"></b></i><em>${v}%</em></div>`).join('');
 return`<div class="card"><h3>💼 CARTEIRA COM ${esc(sN(C.n)).toUpperCase()}</h3><div class="kpi"><div><small>Tá com ${ctW(C).ele}</small><b>${fmtK(K.show)}</b></div><div><small>Último mês</small><b style="color:${!last||last.g>=0?'#3ddc84':'#ff6b6b'}">${last?(last.g>=0?'+':'')+fmtK(last.g):'—'}</b></div><div><small>Ganho total</small><b>${(K.ganho>=0?'+':'')+fmtK(K.ganho)}</b></div></div>
 ${K.show>0?`<small>📈 Se deixar 12 meses: <b>${fmtK(proj)}</b> (pode ficar entre ${fmtK(lo)} e ${fmtK(hi)}) · rende ~${(r*100).toFixed(1).replace('.',',')}% ao mês · taxa: 10% do lucro</small>`:`<small>Deixa um dinheiro com ${ctW(C).ele} e ${ctW(C).ele} mesm${ctW(C).o} aplica, acompanha e te mostra quanto voltou todo mês.</small>`}
 <div class="gseg" style="margin:8px 0">${Object.keys(CPERF).map(k=>`<button class="${K.perf===k?'on':''}" onclick="cartPerf('${k}')">${CPERF[k].n}</button>`).join('')}</div>${bars}
 <div class="btns">${B(`➕ Deixar 25% (${fmtK(Math.max(0,s.bk.conta)*.25)})`,`cartPut(${Math.round(Math.max(0,s.bk.conta)*.25)})`,s.bk.conta<P(4000),'alt')}${B('➕ Outro valor',"cartAsk('put')",s.bk.conta<P(1000),'alt')}</div>
 <div class="btns">${B('➖ Resgatar metade',`cartGet(${Math.round(K.show/2)})`,K.show<1,'alt')}${B('➖ Resgatar tudo',`cartGet(${Math.round(K.show)})`,K.show<1,'alt')}${B('➖ Outro valor',"cartAsk('get')",K.show<1,'alt')}</div>
 ${K.hist.length?`<small style="display:block;margin-top:6px">🧾 Extrato: ${K.hist.slice(0,6).map(h=>`${MESES[h.m%12]} ${(h.g>=0?'+':'')+fmtK(h.g)}`).join(' · ')}</small>`:''}</div>`}
{const _cc=contCard;contCard=function(){const h=_cc.apply(this,arguments);return s.cont?h+cartCard():h}}
{const _cs=ctSheet;ctSheet=function(){const h=_cs.apply(this,arguments);return s.cont?cartCard()+h:h}}
// demitir: o dinheiro volta (o desviado não)
{const _cf=ctFire;ctFire=function(){const K=s.cont&&s.cont.cart;if(K&&K.v>0){gs();s.bk.conta+=Math.round(K.v);bkTx('in','💼 Carteira devolvida pelo contador',Math.round(K.v));log(`💼 ${s.cont.n} devolveu ${fmtK(K.v)} da carteira.`)}return _cf.apply(this,arguments)}}

// ===== v23: concursos realistas com edital abrindo e fechando + resumo dos estudos =====
const hasFac=()=>!!(s.edu.fac&&Object.keys(s.edu.fac).some(k=>s.edu.fac[k])),clean=()=>!s.arrests,cnh=()=>!!(s.edu.livre&&s.edu.livre.cnh);
const NEWC={
 prf:{c:{n:'Polícia Rodoviária Federal',e:'🚓',lv:['Policial Rodoviário Federal','PRF Classe Especial','Inspetor PRF'],pay:[10500,13500,17000],boss:'Superintendente Araújo',bf:'pm',concurso:1},q:{req:()=>hasFac()&&clean()&&cnh()&&s.health>=60,why:'faculdade, CNH, ficha limpa e saúde 60+',hard:.55,cyc:24}},
 pf:{c:{n:'Polícia Federal (Agente)',e:'🦅',lv:['Agente de PF','Agente Especial','Agente Classe Especial'],pay:[14000,17500,23000],boss:'Delegado Federal Viana',bf:'m1',concurso:1},q:{req:()=>hasFac()&&clean()&&cnh()&&s.health>=60,why:'faculdade, CNH, ficha limpa e saúde 60+',hard:.45,cyc:30}},
 penal:{c:{n:'Polícia Penal de PE',e:'🔐',lv:['Policial Penal','Policial Penal Classe B','Chefe de Plantão'],pay:[4600,5900,7600],boss:'Diretor Gomes',bf:'pm',concurso:1},q:{req:()=>s.edu.medio&&clean()&&s.health>=55,why:'ensino médio, ficha limpa e saúde 55+',hard:.9,cyc:18}},
 correios:{c:{n:'Correios',e:'📮',lv:['Carteiro','Carteiro Sênior','Supervisor de Distribuição'],pay:[2700,3300,4600],boss:'Gerente Socorro',bf:'f2',concurso:1},q:{req:()=>s.edu.medio,why:'ensino médio',hard:1,cyc:14}},
 inss:{c:{n:'INSS',e:'🧾',lv:['Técnico do Seguro Social','Técnico Classe C','Analista'],pay:[5900,7300,9800],boss:'Chefe de Agência Rosa',bf:'f1',concurso:1},q:{req:()=>s.edu.medio,why:'ensino médio',hard:.7,cyc:20}},
 banco:{c:{n:'Banco Público (Escriturário)',e:'🏦',lv:['Escriturário','Assistente de Negócios','Gerente de Relacionamento'],pay:[3700,5600,9200],boss:'Gerente Geral Tavares',bf:'m1',concurso:1},q:{req:()=>s.edu.medio,why:'ensino médio',hard:.8,cyc:12}},
 prof:{c:{n:'Professor da Rede Estadual',e:'🧑‍🏫',lv:['Professor','Professor Coordenador','Diretor de Escola'],pay:[4300,5600,7400],boss:'Gerente Regional de Educação',bf:'f1',concurso:1},q:{req:()=>hasFac(),why:'faculdade completa',hard:.9,cyc:16}},
 tecenf:{c:{n:'Hospital Público (Téc. de Enfermagem)',e:'🏥',lv:['Técnico de Enfermagem','Técnico Sênior','Supervisor de Plantão'],pay:[3300,4100,5200],boss:'Enfermeira-chefe Dalva',bf:'f2',concurso:1},q:{req:()=>s.edu.tec&&(s.edu.tec.enf||s.edu.tec==='enf')||s.edu.fac&&s.edu.fac.enf,why:'técnico ou faculdade de enfermagem',hard:1,cyc:10}},
 tj:{c:{n:'Tribunal de Justiça (Técnico Judiciário)',e:'⚖️',lv:['Técnico Judiciário','Técnico Especializado','Chefe de Secretaria'],pay:[6600,8200,11000],boss:'Juíza Diretora do Fórum',bf:'f1',concurso:1},q:{req:()=>s.edu.medio&&clean(),why:'ensino médio e ficha limpa',hard:.6,cyc:22}},
 receita:{c:{n:'Receita Federal (Auditor-Fiscal)',e:'🧮',lv:['Auditor-Fiscal','Auditor Sênior','Delegado da Receita'],pay:[22000,26000,31000],boss:'Superintendente Fiscal',bf:'m1',concurso:1},q:{req:()=>hasFac()&&clean(),why:'faculdade e ficha limpa',hard:.35,cyc:36}},
 esa:{c:{n:'Exército (Sargento · ESA)',e:'🪖',lv:['3º Sargento','2º Sargento','1º Sargento','Subtenente'],pay:[5500,6400,7500,8900],boss:'Capitão Medeiros',bf:'pm',concurso:1},q:{req:()=>s.edu.medio&&clean()&&s.age<=26&&s.health>=65,why:'médio, até 26 anos, ficha limpa e saúde 65+',hard:.75,cyc:12}},
 transito:{c:{n:'Agente de Trânsito (CTTU)',e:'🚦',lv:['Agente de Trânsito','Agente Sênior','Coordenador de Operações'],pay:[3800,4700,6200],boss:'Coordenador Paulo',bf:'m2',concurso:1},q:{req:()=>s.edu.medio&&cnh()&&clean(),why:'médio, CNH e ficha limpa',hard:.9,cyc:15}}};
for(const k in NEWC){if(!CAREERS[k])CAREERS[k]=NEWC[k].c;if(!CONCURSOS[k])CONCURSOS[k]=Object.assign({n:NEWC[k].c.n,e:NEWC[k].c.e},NEWC[k].q)}
// edital: cada concurso abre por 3 meses num ciclo próprio
const concCyc=k=>(CONCURSOS[k].cyc||({pm:12,gm:14,agente:10,bombeiro:16,juiz:30,delegado:24})[k]||14);
const concOff=k=>{let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))%997;return h};
function concOpen(k){const cy=concCyc(k),p=(s.month+concOff(k))%cy;return p<3?{open:true,ate:s.month+(2-p)}:{open:false,abre:s.month+(cy-p)}}
const mesAno=m=>`${MESES[((m%12)+12)%12]}/${2026+Math.floor(m/12)}`;
{const _fp=fazerProva;fazerProva=function(k){if(!concOpen(k).open)return toast('Esse concurso tá sem edital aberto agora');return _fp.apply(this,arguments)}}
function concTab(){const e=s.edu,ks=Object.keys(CONCURSOS),op=ks.filter(k=>concOpen(k).open),cl=ks.filter(k=>!concOpen(k).open).sort((a,b)=>concOpen(a).abre-concOpen(b).abre);
 const row=(k,o)=>{const C=CONCURSOS[k],ok=C.req(),wait=(e.prova[k]??-99)>s.month-6,CC=CAREERS[k],chance=Math.round(Math.max(.04,Math.min(.85,e.prep/120))*(C.hard||1)*100);
  return A(`${C.e} ${C.n}`,`${CC?fmt(P(CC.pay[0]))+'/mês':''}${o.open?` · 📢 inscrições até ${mesAno(o.ate)}`:` · ⏳ próximo edital: ${mesAno(o.abre)}`}<br>${ok?`🎯 tua chance hoje: ~${chance}%`:`🔒 precisa: ${C.why}`}${wait?' · tu fez prova há pouco':''}${PERKS[k]?`<br>✨ ${PERKS[k].slice(0,2).join(' · ')}`:''}`,o.open?B('📝 Fazer prova',`fazerProva('${k}')`,!ok||wait):'')};
 let h=`<div class="card"><h3>🏛️ CONCURSOS PÚBLICOS</h3><small>Os editais abrem e fecham ao longo do ano. Estuda antes: a preparação conta muito na prova.</small><div style="margin-top:6px"><small>📚 Preparação: ${Math.round(e.prep)}/100 ${e.prepOn?'· cursinho ativo':''}</small><div class="prog"><i style="width:${e.prep}%"></i></div></div>${B(e.prepOn?'❌ Sair do cursinho':`📚 Entrar no cursinho (${fmt(P(250))}/mês)`,'s.edu.prepOn=!s.edu.prepOn;save();render()',0,'alt')}</div>`;
 h+=`<div class="card"><h3>📢 EDITAIS ABERTOS (${op.length})</h3>${op.length?op.map(k=>row(k,concOpen(k))).join(''):'<small>Nenhum edital aberto esse mês. Olha os próximos aí embaixo.</small>'}</div>`;
 h+=`<div class="card"><h3>🗓️ PRÓXIMOS EDITAIS</h3>${cl.map(k=>row(k,concOpen(k))).join('')}</div>`;return h}
// estudos: resumo do que tu tem e do que isso libera
function eduResumo(){const e=s.edu,F=e.fac||{},facs=Object.keys(F).filter(k=>F[k]).map(k=>FACS[k]||k),tec=e.tec&&typeof e.tec==='object'?Object.keys(e.tec).filter(k=>e.tec[k]).map(k=>TECS[k]||k):e.tec&&typeof e.tec==='string'?[TECS[e.tec]||e.tec]:[],liv=Object.keys(e.livre||{}).filter(k=>e.livre[k]).map(k=>LIVRES[k]?LIVRES[k].e+' '+LIVRES[k].n.replace(/^Curso de /,''):k);
 const it=(ok,t)=>`<div class="mbar" style="grid-template-columns:auto 1fr"><span>${ok?'✅':'⬜'}</span><small style="color:${ok?'var(--tx)':'var(--mu)'}">${t}</small></div>`;
 const abre=Object.keys(CONCURSOS).filter(k=>{try{return CONCURSOS[k].req()}catch(x){return false}}).map(k=>CONCURSOS[k].e+' '+CONCURSOS[k].n);
 const prox=!e.medio?'📘 Terminar o ensino médio (supletivo/EJA): libera técnico, faculdade e a maioria dos concursos.':!facs.length&&!tec.length?'🎓 Fazer um técnico ou uma faculdade: aumenta salário e libera concursos de nível superior.':!cnh()?'🚗 Tirar a CNH: libera PRF, PF, agente de trânsito e trampos de motorista.':'📚 Entrar no cursinho e mandar ver nos concursos abertos.';
 return`<div class="card"><h3>🎓 TUA FORMAÇÃO</h3>${it(true,'Ensino fundamental')}${it(!!e.medio,'Ensino médio')}${it(tec.length>0,'Técnico'+(tec.length?': '+tec.join(', '):''))}${it(facs.length>0,'Faculdade'+(facs.length?': '+facs.join(', '):''))}${it(!!e.oab,'OAB')}${it(cnh(),'CNH')}${liv.length?`<small style="display:block;margin-top:6px">📜 Cursos: ${liv.join(' · ')}</small>`:''}
 <div class="speech sm" style="margin-top:8px">👉 <b>Próximo passo:</b> ${prox}</div>${abre.length?`<small style="display:block;margin-top:6px">🏛️ Tu já pode prestar: ${abre.slice(0,8).join(' · ')}</small>`:''}</div>`}
{const _ec=eduCard;eduCard=function(){return eduResumo()+_ec.apply(this,arguments)}}

// ===== v23: MUNDO MAIOR — 6 facções, 26 bairros, início aleatório, nomes, carros em pixel, bens com status social, mais eventos =====
// ---- facções novas (fictícias)
GANGS.CA={n:'Comando Agreste',s:'CA',c:'#ff9f43',pow:58,boss:'Gibão',bossN:'Severino "Gibão" Cavalcanti',q:'Do Agreste pra capital, ninguém segura.',bf:{g:'m',sk:3,hs:1,bd:3,acc:['chain','glasses'],mo:2,brow:1,sh:4}};
GANGS.LB={n:'Liga do Beberibe',s:'LB',c:'#00d2d3',pow:54,boss:'Sereia',bossN:'Daiane "Sereia" Batista',q:'O rio leva quem não respeita.',bf:{g:'f',sk:4,hs:3,hc:0,acc:['chain','earring','shades'],mo:3,brow:1,sh:7}};
GPROD.CA='maconha';GPROD.LB='lolo';
// ---- bairros novos
PLACES.push({n:'Coque',dg:5,pol:1,pm:.78,g:'LB',x:176,y:228},{n:'Cordeiro',dg:3,pol:2,pm:.9,g:'CA',x:108,y:204},{n:'Imbiribeira',dg:3,pol:3,pm:.95,g:'BDM',x:182,y:284},{n:'Candeias',dg:2,pol:3,pm:1.15,party:1,g:null,x:178,y:384},{n:'São Lourenço',dg:3,pol:1,pm:.82,g:'CA',x:16,y:240},{n:'Beberibe',dg:4,pol:1,pm:.8,g:'LB',x:150,y:104});
EDGES.push([20,1],[20,6],[20,0],[21,14],[21,11],[21,6],[22,6],[22,3],[22,7],[23,9],[23,8],[23,3],[24,10],[24,14],[25,12],[25,16],[25,13]);
PTYPE.push('favela','suburbio','suburbio','nobre','rural','favela');
Object.assign(LBOFF,{20:[0,6],22:[0,0],24:[10,0]});
// redistribui território pras 6 facções
PLACES[10].g='CA';PLACES[14].g='CA';PLACES[16].g='LB';PLACES[13].g='LB';
_mcell=null;_mbase=null;_cells=null;
// ---- migração de saves antigos
{const _mg=migrate;migrate=function(){_mg.apply(this,arguments);if(!s)return;s.gangRel=s.gangRel||{};for(const g in GANGS)if(s.gangRel[g]==null)s.gangRel[g]=0;
 if(s.terr&&s.terr.length<PLACES.length){const had=s.terr.length;for(let i=had;i<PLACES.length;i++)s.terr.push(PLACES[i].g);if(!s.terr.includes('CA')&&s.terr[10]&&s.terr[10]!=='EU')s.terr[10]='CA';if(!s.terr.includes('LB')&&s.terr[16]&&s.terr[16]!=='EU')s.terr[16]='LB'}
 if(s.home0!=null)HOUSES[0].at=s.home0;try{syncAges()}catch(e){}}}
// ---- início: bairro aleatório + nome/sobrenome aleatórios (dá pra trocar)
const SNX=dados_pessoas.SNX;
const MNX=dados_pessoas.MNX;
const FNX=dados_pessoas.FNX;
let selSur=null,selPlace=null;
function rollName(){const g=selFace&&selFace.g==='f'?'f':'m';selName=pick(g==='f'?FNX.concat(FN):MNX.concat(MN))}
function rollSur(){selSur=pick(SNX)}
function rollPlace(){const ok=PLACES.map((p,i)=>i).filter(i=>PLACES[i].dg<=4);selPlace=pick(ok)}
{const _rs=renderStart;renderStart=function(){if(selSur==null)rollSur();if(selPlace==null)rollPlace();if(!renderStart._n){renderStart._n=1;rollName()}_rs.apply(this,arguments);try{const nm=document.getElementById('nm');if(nm&&!document.getElementById('sn')){nm.insertAdjacentHTML('afterend',`<div style="display:flex;gap:6px;margin:6px 0"><input type="text" id="sn" maxlength="20" placeholder="Sobrenome" value="${esc(selSur)}" style="flex:1"><button class="alt" onclick="selName=document.getElementById('nm').value;rollName();rollSur();renderStart()">🎲 Nome</button></div><div class="card" style="margin:6px 0;padding:10px"><small>📍 Tu começa em <b>${PLACES[selPlace].n}</b>${PLACES[selPlace].g?` · área da ${GANGS[PLACES[selPlace].g].n}`:' · área neutra'}</small> <button class="alt" style="margin-top:6px;width:100%" onclick="selName=document.getElementById('nm').value;selSur=document.getElementById('sn').value;rollPlace();renderStart()">🎲 Sortear outro bairro</button></div>`)}
 document.querySelectorAll('.wrap p.mu').forEach(p=>{p.innerHTML=p.innerHTML.replace('mora em Abreu e Lima',`mora em ${PLACES[selPlace].n}`)})}catch(e){}}}
{const _ng=newGame;newGame=function(name){const sn=(typeof document!=='undefined'&&document.getElementById('sn')?document.getElementById('sn').value.trim():null)||selSur;const pl=selPlace!=null?selPlace:START_PLACE;HOUSES[0].at=pl;const r=_ng.apply(this,arguments);try{s.place=pl;s.home0=pl;if(sn)s.sn=sn;(s.log||[]).forEach(l=>{if(l&&l.t)l.t=l.t.replace('Abreu e Lima',PLACES[pl].n)});const ev=queue&&queue[0];if(ev&&ev.text)ev.text=ev.text.replace('de Abreu e Lima',`de ${PLACES[pl].n}`).replace(/<b>([^<]*) [^<]*<\/b>/,(m,a)=>`<b>${a} ${s.sn}</b>`);if(typeof syncAges==='function')syncAges()}catch(e){}selPlace=null;selSur=null;renderStart._n=0;return r}}
// ---- carros: mais variedade + desenho em pixel de cada um
CARS.push({n:'Honda Biz 125',e:'🛵',c:14000,cap:90,f:.08,moto:1,t:'moto'},{n:'Yamaha XJ6',e:'🏍️',c:48000,cap:110,f:.3,moto:1,t:'moto'},{n:'Chevrolet Celta',e:'🚗',c:24000,cap:400,f:.05,t:'hatch'},{n:'VW Saveiro rebaixada',e:'🛻',c:70000,cap:800,f:.12,t:'pick'},
 {n:'Hyundai HB20',e:'🚗',c:85000,cap:500,f:.1,t:'hatch'},{n:'Jeep Compass',e:'🚙',c:210000,cap:700,f:.18,t:'suv'},{n:'VW Amarok V6',e:'🛻',c:330000,cap:1300,f:.2,t:'pick'},{n:'Fiat Ducato (van)',e:'🚐',c:240000,cap:2200,f:.04,t:'van'},
 {n:'Land Rover Defender',e:'🚙',c:650000,cap:900,f:.24,t:'suv'},{n:'Mercedes Classe C',e:'🚘',c:420000,cap:560,f:.26,t:'sedan'},{n:'Range Rover Sport',e:'🚙',c:980000,cap:850,f:.3,t:'suv'},{n:'Audi R8',e:'🏎️',c:1600000,cap:150,f:.5,t:'sport'},{n:'Lamborghini Huracán',e:'🏎️',c:3200000,cap:120,f:.6,t:'sport'});
CARS.forEach(C=>{if(!C.t)C.t=C.moto?'moto':/Hilux|Strada|Saveiro|Amarok/.test(C.n)?'pick':/SW4|G63|Compass|Defender|Range/.test(C.n)?'suv':/BMW|Porsche|R8|Lamborghini|Ninja/.test(C.n)?'sport':/Civic|Corolla|Classe/.test(C.n)?'sedan':'hatch'});CARS.forEach(C=>{if(/Ninja|XRE/.test(C.n))C.t='moto'});
const CARC=dados_bens_investimentos.CARC;
function carPx(i,sz){const C=CARS[i];if(!C||typeof document==='undefined')return C?C.e:'';const key='car'+i;if(!PXC[key]){const W=40,H=20,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),r=srand('car'+C.n),col=C.blind||/G63|Defender/.test(C.n)?'#1d1d22':CARC[Math.floor(r()*CARC.length)],dk=tn(col,-2),lt=tn(col,2),gl='#6f9ad0',gd='#3a5a8a',k='#0e0c10',T=C.t||'hatch';
 const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},whl=(cx,cy,rr)=>{R(cx-rr,cy-rr+1,rr*2,rr*2-2,k);R(cx-rr+1,cy-rr,rr*2-2,rr*2,k);R(cx-rr+2,cy-rr+2,rr*2-4,rr*2-4,'#8a9098');R(cx-1,cy-1,2,2,'#cfd4da')};
 if(T==='moto'){R(10,9,20,3,col);R(14,7,9,3,col);R(22,6,5,2,k);R(12,11,16,2,dk);R(26,4,2,4,'#9aa1ab');R(9,8,4,2,k);whl(9,15,4);whl(31,15,4);R(16,5,4,3,'#2a2a2e')}
 else{const base=T==='sport'?11:T==='van'?4:T==='suv'||T==='pick'?7:9,top=T==='sport'?7:T==='van'?2:T==='suv'?3:T==='pick'?4:5,len=T==='van'?36:34,x0=(W-len)/2;
  R(x0,base,len,15-base-1,col);R(x0+1,base+1,len-2,2,lt);R(x0,13,len,1,dk);
  if(T==='pick'){R(x0+4,top,14,base-top,col);R(x0+6,top+1,10,base-top-1,gl);R(x0+7,top+1,3,base-top-1,'#a9c6ea')}
  else if(T==='van'){R(x0+1,top,len-3,base-top,col);for(let q=0;q<4;q++)R(x0+3+q*8,top+1,6,4,q?gl:gd)}
  else{const cx0=x0+(T==='sport'?9:7),cl=T==='sport'?14:T==='suv'?22:18;R(cx0,top,cl,base-top,col);R(cx0+1,top+1,cl/2-1,base-top-1,gl);R(cx0+cl/2+1,top+1,cl/2-2,base-top-1,gl);R(cx0+2,top+1,2,base-top-1,'#a9c6ea')}
  R(x0+len-2,base+1,2,2,'#ffe08a');R(x0,base+1,2,2,'#e04b3c');whl(x0+7,15,4);whl(x0+len-7,15,4);if(T==='sport'||C.c>800000)R(x0+3,12,len-6,1,lt)}
 PXC[key]=cv.toDataURL()}const w=sz||40;return`<img class="pxi" src="${PXC[key]}" width="${w}" height="${w/2}" style="vertical-align:middle">`}
// ---- bens: mais itens, mais status e benefício social
BENS.push({k:'grillz',cat:'💎 Joias',n:'Grillz de ouro',e:'😁',c:22000,st:4,ef:{rep:.3},u:'+respeito na rua e chama atenção no rolê'},
 {k:'anel',cat:'💎 Joias',n:'Anel de diamante',e:'💍',c:90000,st:7,ef:{happy:1},u:'+humor todo mês e impressiona no rolê'},
 {k:'relux',cat:'💎 Joias',n:'Relógio suíço',e:'⌚',c:260000,st:12,ef:{rep:.6},u:'+respeito todo mês; empresário te leva a sério'},
 {k:'jetski',cat:'🚤 Lazer',n:'Jet ski',e:'🚤',c:120000,mt:.01,st:8,ef:{happy:1.5},u:'+humor; rolê na praia de Boa Viagem',max:1},
 {k:'lancha',cat:'🚤 Lazer',n:'Lancha',e:'🛥️',c:900000,mt:.015,st:22,ef:{happy:2.5,rep:.5},u:'festa no mar; +humor e +respeito todo mês',max:1},
 {k:'som',cat:'🚤 Lazer',n:'Paredão de som',e:'🔊',c:45000,st:6,ef:{rep:.5},u:'+respeito; o bairro todo sabe quem é tu',max:1},
 {k:'camarote',cat:'🚤 Lazer',n:'Camarote no estádio',e:'🏟️',c:180000,mt:.02,st:10,ef:{happy:1,rep:.3},u:'+humor e networking com gente grande',max:1},
 {k:'praia',cat:'🏡 Imóveis de lazer',n:'Casa de praia em Porto de Galinhas',e:'🏖️',c:1200000,mt:.006,st:25,ef:{happy:3},u:'+humor alto todo mês; lugar pra sumir um tempo',max:1},
 {k:'sitio',cat:'🏡 Imóveis de lazer',n:'Sítio em Gravatá',e:'🌳',c:800000,mt:.006,st:18,ef:{happy:2,raid:.1},u:'+humor; esconderijo longe da cidade',max:1},
 {k:'cobertura',cat:'🏡 Imóveis de lazer',n:'Cobertura na beira-mar',e:'🌇',c:4500000,mt:.005,st:45,ef:{happy:3,rep:1},u:'o topo da cidade: muito status, humor e respeito',max:1});
BENS.forEach(X=>{if(!X._v23){X._v23=1;X.st=Math.round(X.st*1.5)}});
// status social: quem tem status chama atenção, deixa a família orgulhosa e facilita o rolê
function statusSocial(prison){if(!s||prison)return;let sp=0;try{sp=statusPts()}catch(e){return}if(sp<=0)return;const k=Math.min(1,sp/400);
 s.happy=clamp(s.happy+k*2);if(s.partner)s.partner.rel=clamp((s.partner.rel||50)+k*1.2);(s.crushes||[]).forEach(c=>c.rel=clamp((c.rel||40)+k*.8));(s.friends||[]).forEach(f=>f.rel=clamp((f.rel||40)+k*.4))}
{const _tv3=travel;travel=function(){const r=_tv3.apply(this,arguments);try{statusSocial(!!s.prison)}catch(e){}return r}}
{const _dr=doRole;doRole=function(){const r=_dr.apply(this,arguments);try{const sp=statusPts(),b=Math.min(25,Math.round(sp/16));if(b&&s.roleNow&&s.roleNow.ppl)s.roleNow.ppl.forEach(p=>{if(!p._sb){p._sb=1;p.int=clamp((p.int||0)+b)}})}catch(e){}return r}}
// ---- mais acontecimentos do dia a dia
EVENTS.push(
 ()=>({title:'🌧️ Alagou tudo',text:'Choveu forte e a rua virou rio. Tua casa entrou água.',choices:[{t:`🧹 Limpar e consertar (${fmt(P(600))})`,disabled:s.cash<P(600),fn:()=>{s.cash-=P(600);s.happy=clamp(s.happy-3)}},{t:'😩 Deixar como tá',fn:()=>{s.happy=clamp(s.happy-8);s.health=clamp(s.health-4)}}]}),
 ()=>({title:'⚽ Pelada no campinho',text:'A galera chamou pra uma pelada no fim da tarde.',choices:[{t:'⚽ Bora',fn:()=>{s.happy=clamp(s.happy+6);s.health=clamp(s.health+2);if(Math.random()<.15){s.health=clamp(s.health-10);log('🤕 Torceu o tornozelo na pelada.')}}},{t:'Hoje não'}]}),
 ()=>({title:'🎂 Aniversário do vizinho',text:'Tão fazendo churrasco na laje do lado e te chamaram.',choices:[{t:'🍖 Ir (levar uma cerveja)',fn:()=>{s.cash-=Math.min(s.cash,P(60));s.happy=clamp(s.happy+7);gainRep(1)}},{t:'Ficar em casa',fn:()=>s.happy=clamp(s.happy-1)}]}),
 ()=>({title:'📱 Golpe no zap',text:'Chegou mensagem: "Oi, troquei de número, me faz um pix urgente?"',choices:[{t:'🚫 Bloquear',fn:()=>{s.happy=clamp(s.happy+1)}},{t:`💸 Fazer o pix (${fmt(P(800))})`,disabled:s.cash<P(800),fn:()=>{s.cash-=P(800);log('🤦 Caiu no golpe do zap.');s.happy=clamp(s.happy-6)}}]}),
 ()=>({title:'🛵 Moto-táxi parou do teu lado',text:'"Vai pra onde, parceiro? Faço barato."',choices:[{t:'Dispensar'},{t:'📍 Dar um rolê pelo bairro',fn:()=>{s.happy=clamp(s.happy+2)}}]}),
 ()=>({title:'🎶 Brega na praça',text:'Tá rolando show de brega de graça na praça.',choices:[{t:'💃 Colar',fn:()=>{s.happy=clamp(s.happy+8);if(Math.random()<.25&&typeof doRole==='function'){log('😍 Conheceu gente nova no show.')}}},{t:'Passar reto'}]}),
 ()=>({title:'🍲 Mãe fez feijoada',text:'Domingo de feijoada em casa. Todo mundo reunido.',choices:[{t:'🍽️ Almoçar com a família',fn:()=>{s.happy=clamp(s.happy+6);(s.fam||[]).forEach(f=>{if(!f.dead)f.rel=clamp((f.rel||50)+3)})}},{t:'Tô ocupado',fn:()=>(s.fam||[]).forEach(f=>{if(!f.dead)f.rel=clamp((f.rel||50)-2)})}]}),
 ()=>({title:'🐶 Cachorro de rua',text:'Um vira-lata caramelo te seguiu até em casa.',choices:[{t:'🦴 Adotar',fn:()=>{s.pet=s.pet||'Caramelo';s.happy=clamp(s.happy+8);log('🐶 Adotou um vira-lata caramelo.')}},{t:'Dar comida e deixar ir',fn:()=>s.happy=clamp(s.happy+2)}]}),
 ()=>({title:'🚌 Ônibus lotado',text:'Ficou 1 hora esperando o ônibus e ainda veio lotado.',choices:[{t:'😤 Aguentar',fn:()=>s.happy=clamp(s.happy-3)},{t:`🚕 Pegar um app (${fmt(P(35))})`,disabled:s.cash<P(35),fn:()=>{s.cash-=P(35)}}]}),
 ()=>({title:'🏖️ Domingo de praia',text:'Sol forte, a galera indo pra Boa Viagem.',choices:[{t:'🏖️ Ir',fn:()=>{s.happy=clamp(s.happy+7);s.cash-=Math.min(s.cash,P(50))}},{t:'Ficar de boa em casa',fn:()=>s.health=clamp(s.health+1)}]}),
 ()=>({title:'💡 Faltou luz',text:'Apagão no bairro. Vizinho disse que é gato na fiação.',choices:[{t:'🕯️ Esperar voltar',fn:()=>s.happy=clamp(s.happy-2)},{t:'🔧 Ajudar a consertar',fn:()=>{gainRep(2);if(Math.random()<.1){s.health=clamp(s.health-12);log('⚡ Levou um choque.')}}}]}),
 ()=>({title:'📚 Primo pediu ajuda',text:'Teu primo pediu ajuda pra estudar pro ENEM.',choices:[{t:'📖 Ajudar',fn:()=>{s.happy=clamp(s.happy+4);gainRep(1)}},{t:'Sem tempo'}]}));
// ---- ícones em qualidade maior (Scale2x + luz e sombra automáticas)
function pxIcon(n,sz){if(typeof document==='undefined')return'';const k='i2'+n;if(!PXC[k]){const A=PXI[n];if(!A)return'';const N=A.length,g=(x,y)=>x<0||y<0||x>=N||y>=N?'.':A[y][x]||'.',M=N*2,o=[];for(let y=0;y<M;y++)o.push(new Array(M).fill('.'));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const P=g(x,y),Au=g(x,y-1),B=g(x+1,y),C=g(x-1,y),D=g(x,y+1);o[y*2][x*2]=C===Au&&C!==D&&Au!==B?Au:P;o[y*2][x*2+1]=Au===B&&Au!==C&&B!==D?B:P;o[y*2+1][x*2]=D===C&&D!==B&&C!==Au?C:P;o[y*2+1][x*2+1]=B===D&&B!==Au&&D!==C?D:P}
 const c=document.createElement('canvas');c.width=M;c.height=M;const x=c.getContext('2d');for(let y=0;y<M;y++)for(let i=0;i<M;i++){const ch=o[y][i];if(ch==='.'||!PXP[ch])continue;let col=PXP[ch];if(ch!=='k'){const up=y>0?o[y-1][i]:'.',dn=y<M-1?o[y+1][i]:'.',lf=i>0?o[y][i-1]:'.';if(up==='k'||up==='.'||lf==='k')col=tn(col,1);else if(dn==='k'||dn==='.')col=tn(col,-1)}x.fillStyle=col;x.fillRect(i,y,1,1)}PXC[k]=c.toDataURL()}
 sz=sz||24;return`<img class="pxi pxic" src="${PXC[k]}" width="${sz}" height="${sz}">`}

// ===== v23: armas letais com especialidade + ficha criminal detalhada =====
WEAP.push({n:'Pistola com silenciador',p:28,c:18000,rep:30,d:[13,21],acc:.76,hv:1,e:'🔫',mag:15,sil:1},
 {n:'Escopeta semiautomática',p:42,c:45000,rep:50,d:[24,40],acc:.56,hv:2,e:'💥',mag:8,spread:1},
 {n:'Sniper .308',p:58,c:140000,rep:70,d:[60,90],acc:.84,hv:3,e:'🎯',mag:5,sniper:1});
WEAP[18].sniper=1;WEAP[18].mag=5;WEAP[18].auto=0;
const WALIAS=dados_armas_combate.WALIAS;
{const _wi=wIcon;wIcon=function(i,w){i=+i;return _wi(WALIAS[i]!=null?WALIAS[i]:i,w)}}
// arma de fogo mata de verdade
WEAP.forEach(w=>{if(w.mag&&!w._v23){w._v23=1;w.d=[Math.round(w.d[0]*1.45),Math.round(w.d[1]*1.45)];if(/Pistola/.test(w.n))w.acc=Math.min(.9,w.acc+.05)}});
function wSpec(i){const w=WEAP[i];if(!w)return'';if(w.sniper)return'🎯 Especialidade: tiro de longe devastador. Na cabeça quase sempre mata. Pente pequeno, recarga lenta.';
 if(w.sil)return'🤫 Especialidade: silenciosa. Tiroteio chama menos atenção da polícia.';if(w.spread)return'💥 Especialidade: arrasa de perto e o chumbo pega mais de um. Ruim pra tiro na cabeça.';
 if(w.auto&&w.p>=45)return'🔁 Especialidade: rajada pesada. Derruba gente de colete.';if(w.auto)return'🔁 Especialidade: rajada rápida. Muita bala, menos dano por tiro.';
 if(/Revólver/.test(w.n))return'💢 Especialidade: calibre pesado. Mais chance de crítico, só 6 tiros.';if(/Pistola/.test(w.n))return'🎯 Especialidade: precisa e fácil de esconder.';
 if(/Fuzil/.test(w.n))return'🎯 Especialidade: precisão e dano de guerra.';if(/Faca|Facão/.test(w.n))return'🔪 Especialidade: silenciosa e não precisa de bala.';return'👊 Corpo a corpo: não mata fácil.'}
// silenciador: tiroteio esquenta menos
{const _ec=endCombat;endCombat=function(r){const c=combat,W=WEAP[s.weapon]||{},h0=s.heat;const before=new Set((typeof crimes==='function'?crimes():[]).map(x=>x.id));const snap=c?{en:c.en.map(e=>({n:e.n,hp:e.hp,max:e.max||e.hp0||e.hp,fled:e.fled,rend:e.rend,boss:e.boss,ty:e.ty,dmg:(c.hits&&0)||0})),title:c.title,lethal:c.lethal,st:Object.assign({},c.st||{}),allies:(c.allies||[]).map(a=>a.n||a)}:null;
 const res=_ec.apply(this,arguments);try{if(W.sil&&s.heat>h0)s.heat=Math.round(h0+(s.heat-h0)*.5);if(snap)enrichCrimes(before,snap,W)}catch(e){}return res}}
const APEL2=dados_pessoas.APEL2;
function vitNome(e,i){const r=srand('vit'+s.month+e.n+i+s.uid);const fem=/Policial(?!.*o)|Dona|Mulher/.test(e.n)&&r()<.5,fn=fem?FN:MN;const nm=fn[Math.floor(r()*fn.length)],sn=(typeof SNX!=='undefined'?SNX:SN2)[Math.floor(r()*(typeof SNX!=='undefined'?SNX.length:SN2.length))];
 const cop=/^PM$|Polícia|ROTAM|BOPE|Civil|Soldado PM/i.test(e.n);return{n:cop?`${e.n} ${sn}`:`${nm} "${APEL2[Math.floor(r()*APEL2.length)]}" ${sn}`,idade:cop?24+Math.floor(r()*20):16+Math.floor(r()*24),papel:cop?'policial em serviço':e.boss?'chefe':/Vapor/.test(e.n)?'vapor do tráfico':/Olheiro/.test(e.n)?'olheiro':/Segurança|Capanga/.test(e.n)?'capanga armado':/Assaltante/.test(e.n)?'assaltante':'bandido armado'}}
function enrichCrimes(before,snap,W){const novos=crimes().filter(c=>!before.has(c.id));if(!novos.length)return;
 const vitimas=snap.en.map((e,i)=>{const v=vitNome(e,i),desf=e.hp<=0&&!e.fled&&!e.rend?'morreu':e.rend?'se rendeu':e.fled?'fugiu ferido':e.hp<(e.max||99)?'ficou ferido':'saiu ileso';return Object.assign(v,{desf,orig:e.n})});
 for(const c of novos){c.det={arma:W.n||'mão limpa',onde:PLACES[c.loc]?PLACES[c.loc].n:'?',quando:c.m,situacao:snap.title,tiros:snap.st.sh||0,acertos:snap.st.hit||0,cab:snap.st.hd||0,aliados:snap.allies,vit:vitimas.filter(v=>c.tp==='pol'?/policial/.test(v.papel):c.tp==='hom'?!/policial/.test(v.papel)&&v.desf==='morreu':v.desf!=='saiu ileso').concat(c.tp==='hom'?[]:[])};
  if(c.det.vit.length)c.vit=c.det.vit.map(v=>v.n)}}
// ---------- ficha detalhada ----------
const mesAno2=m=>`${MESES[((m%12)+12)%12]}/${2026+Math.floor(m/12)}`;
function crimeDet(c){const T=CRT[c.tp]||{n:c.tp,e:'⚖️',pena:12},D=c.det||{},st={oculto:'🤫 Ninguém sabe ainda',investigado:'🔎 Polícia investigando',indiciado:'⚖️ Indiciado (vai a julgamento)',arquivado:'🗄️ Arquivado',julgado:'🔨 Julgado',condenado:'⛓️ Condenado',absolvido:'✅ Absolvido'}[c.st]||c.st;
 const vits=D.vit&&D.vit.length?D.vit:(c.vit||[]).map(n=>({n,desf:c.tp==='hom'||c.tp==='pol'?'morreu':'ficou ferido'}));
 const morte=vits.filter(v=>v.desf==='morreu').length;
 return`<details class="crd"><summary>${T.e} <b>${T.n}</b>${c.k>1?` ×${c.k}`:''} · ${D.onde||(PLACES[c.loc]?PLACES[c.loc].n:'')} · ${mesAno2(c.m)}${morte?` · 💀 ${morte} morte${morte>1?'s':''}`:''}</summary>
 <div class="crdb"><div>📍 <b>Onde:</b> ${D.onde||(PLACES[c.loc]?PLACES[c.loc].n:'—')}</div><div>📅 <b>Quando:</b> ${mesAno2(c.m)}${c.last&&c.last!==c.m?` (última vez ${mesAno2(c.last)})`:''}</div>${D.situacao?`<div>🎬 <b>O que rolou:</b> ${D.situacao}</div>`:c.nota?`<div>🎬 <b>O que rolou:</b> ${c.nota}</div>`:''}
 ${D.arma?`<div>🔫 <b>Arma:</b> ${D.arma}${D.tiros?` · ${D.tiros} tiro(s), ${D.acertos} acerto(s)${D.cab?`, ${D.cab} na cabeça`:''}`:''}</div>`:''}${D.aliados&&D.aliados.length?`<div>👥 <b>Junto contigo:</b> ${D.aliados.join(', ')}</div>`:''}
 ${vits.length?`<div>🧍 <b>Vítimas:</b></div>${vits.map(v=>`<div class="vit">${v.desf==='morreu'?'💀':v.desf==='se rendeu'?'🏳️':'🩸'} ${v.n}${v.idade?`, ${v.idade} anos`:''}${v.papel?` · ${v.papel}`:''} — <b>${v.desf}</b></div>`).join('')}`:''}
 <div>👀 <b>Testemunhas:</b> ${c.tw||0} · 🧾 <b>Provas:</b> ${Math.round(c.ev||0)}%</div><div>⚖️ <b>Situação:</b> ${st} · pena prevista ~${Math.round((T.pena||12)*(c.k||1)/12*10)/10} ano(s)</div></div></details>`}
function fichaDetCard(){const C=crimes();if(!C.length)return'';let mortes=0,feridos=0,pols=0;C.forEach(c=>{const v=c.det&&c.det.vit?c.det.vit:[];if(c.tp==='pol')pols+=c.k||1;else if(c.tp==='hom')mortes+=v.length?v.filter(x=>x.desf==='morreu').length:(c.k||1);else if(c.tp==='lesao')feridos+=c.k||1});
 return`<div class="card"><h3>📜 RESUMO DOS TEUS CRIMES</h3><div class="kpi"><div><small>💀 Mortes</small><b>${mortes}</b></div><div><small>👮 Policiais</small><b>${pols}</b></div><div><small>🩸 Feridos</small><b>${feridos}</b></div><div><small>📂 Crimes</small><b>${C.length}</b></div></div><small>Os detalhes de cada caso (onde, quem, arma, artigo, inquérito) ficam na ficha acima, em 🔍 Detalhes do caso.</small></div>`}
{const _fc=fichaCrimCard;fichaCrimCard=function(){return _fc.apply(this,arguments)+fichaDetCard()}}




// ===== v24: código penal de verdade e cadeia com rotina =====
// Regras: src/game/penal.ts + data/codigo_penal.json; src/game/cadeia.ts + data/cadeia_rotina.json.
for(const [k,T] of Object.entries(CRIMES_P)){CRT[k]=Object.assign(CRT[k]||{base:T.base},{n:T.n,e:T.e,pena:dosarP(k).definitiva,art:T.artigo})}
const facs=()=>(s.fac=s.fac||[]);
/** Reincidente: condenado antes e ainda dentro dos 5 anos depois de cumprir (art. 64, I). */
function reincidenteP(){return facs().some(f=>f.st!=='cumprida'||s.month-(f.fim??s.month)<=60)}
function procNum(){s.procSeq=(s.procSeq||ri(100000,900000))+ri(1,4000);return numeroProcesso(s.procSeq,2026+Math.floor(s.month/12))}
const armaRestrita=wi=>{const W=WEAP[wi]||{};return(W.hv||0)>=2||/9mm|\.40|\.357|silenciador|Glock/i.test(W.n||'')};
/** O que o juiz vê em cada crime da ficha. */
function circDoCrime(c){const D=c.det||{},txt=`${D.situacao||''} ${c.nota||''}`;const idade=s.age-Math.floor((s.month-c.m)/12);
 return{vezes:c.k||1,arma:D.arma?!/mão|faca|facão|taco|soco/i.test(D.arma):['hom','pol','roubo','extorsao'].includes(c.tp),covardia:/madrugada|emboscada|rendid|X9|cobrança|Cobrança/i.test(txt),execucao:(D.cab||0)>0,consequencias:(c.k||1)>=3,menor21:idade<21}}
function tipoPenal(c){const C=circDoCrime(c);return c.tp==='hom'&&(C.covardia||C.execucao)?'hom_q':c.tp}

// ---------- prisão: audiência e sentença ----------
{const _ar=arrest;arrest=function(mult,why){
 if(s.prison)return _ar.apply(this,arguments);
 const wi=s.weapon,inv=invCount(),sv=val(s.inv),hot=!!(carObj()&&carObj().hot),reinc=reincidenteP(),revoga=s.cond>s.month?s.cond-s.month:0;
 const pend=crimes().filter(c=>c.st==='indiciado'||(c.st==='investigado'&&c.ev>=60));
 const r=_ar.apply(this,arguments);if(!s.prison)return r;
 queue=queue.filter(e=>e.title!=='⛓️ Você foi preso');
 const acs=[],fl=o=>Object.assign(o,{flag:1});
 // tráfico em flagrante absorve o tráfico que já tava sendo investigado (é o mesmo crime); privilégio só pra quem não vive do crime
 if(inv>0){const tr=pend.filter(c=>c.tp==='trafico');tr.forEach(c=>c.st='julgado');acs.push(fl({tipo:'trafico',rotulo:`Tráfico de drogas (flagrante com ${inv} un.)`,circ:{privilegiado:!reinc&&!s.member&&!s.bonde&&sv<P(15000)&&!pend.some(c=>c.tp!=='trafico')}}));pend.splice(0,pend.length,...pend.filter(c=>c.tp!=='trafico'))}
 if(wi>0)acs.push(fl({tipo:armaRestrita(wi)?'porte_r':'porte',rotulo:`Porte ilegal de arma (${WEAP[wi].n})`}));
 if(hot)acs.push(fl({tipo:'recep',rotulo:'Receptação (carro roubado)'}));
 if(/em casa|operação/i.test(why||'')){const fogo=[...new Set((s.arsenal||[]).filter(x=>WEAP[x]&&WEAP[x].mag))];if(fogo.length){const r=fogo.some(armaRestrita);acs.push(fl({tipo:r?'porte_r':'posse',rotulo:`${r?'Posse de arma de uso restrito':'Posse irregular de arma'} em casa (${fogo.length} arma${fogo.length>1?'s':''})`}))}}
 if(/resist|troca de tiro/i.test(why||''))acs.push(fl({tipo:'resist',rotulo:'Resistência à prisão'}));
 pend.forEach(c=>{const tp=tipoPenal(c);if(!CRIMES_P[tp])return;acs.push({tipo:tp,rotulo:CRIMES_P[tp].n+(c.vit&&c.vit.length?` (${c.vit.slice(0,3).join(', ')})`:''),circ:circDoCrime(c),cr:c.id,ev:c.ev})});
 const p=s.prison;Object.assign(p,{acs,why,reinc,revoga,proc:procNum(),sent:0});
 if(!acs.length&&!revoga){s.prison=null;s.arrests=Math.max(0,s.arrests-1);log('⚖️ Audiência de custódia: o juiz não viu crime e mandou soltar.');
  showEvent({title:'⚖️ Audiência de custódia',face:myFace(),text:`Te levaram pro fórum em 24 horas. Sem flagrante de nada e sem processo contra ti, o juiz relaxou a prisão.<br><small>Processo nº ${p.proc}</small>`,choices:[{t:'😮‍💨 Ir embora'}]});return r}
 showEvent(audienciaEv());return r}}
function audienciaEv(){const p=s.prison;const vp=P(20000);
 return{title:'⚖️ Audiência de instrução e julgamento',face:myFace(),text:`<small>Processo nº <b>${p.proc}</b></small><div class="ficha">${p.acs.map(a=>`<div><span>${CRIMES_P[a.tipo].e} ${esc(a.rotulo)}</span><b>${a.flag?'flagrante':'inquérito'}</b></div>`).join('')}${p.revoga?`<div class="mod">⚠️ Tava cumprindo pena em liberdade: o benefício é revogado e volta ${anosEMeses(p.revoga)} de pena (art. 86).</div>`:''}</div><small>Tu esperou preso (preventiva) e esse tempo conta na pena (detração, art. 42). ${p.reinc?'<b>Tu é reincidente</b>: +1/6 e regime mais duro.':facs().length?'Tu tem antecedentes.':'Tu é réu primário.'} Como tu se defende?</small>`,
 choices:[{t:'🤐 Ficar calado (direito de não produzir prova contra si)',fn:()=>julgarP('calado')},
  {t:'🗣️ Confessar tudo (−1/6 em cada pena, mas não tem como absolver)',fn:()=>julgarP('confessa')},
  {t:s.lawyer?'👔 Deixar o advogado trabalhar (chance de absolvição)':`👔 Contratar advogado agora (${fmt(vp)})`,disabled:!s.lawyer&&avail()<vp,fn:()=>{if(!s.lawyer)payAny(vp);julgarP('advogado')}}]}}
function sentencaHtml(S,abs,extra){return`<div class="sent">${S.itens.map(i=>`<details class="crd"><summary>${CRIMES_P[i.tipo].e} <b>${esc(i.rotulo)}</b> · ${anosEMeses(i.total)}</summary><div class="crdb"><div>📜 ${i.artigo}</div>${i.passos.map(x=>`<div class="vit">${['','1ª','2ª','3ª'][x.fase]} fase: ${x.t} <b>${x.t[0]==='P'?'':x.meses<0?'−':'+'}${anosEMeses(Math.abs(x.meses))}</b></div>`).join('')}${i.vezes>1?`<div class="vit">× ${i.vezes} vítimas (concurso material, art. 69)</div>`:''}<div>➡️ Pena definitiva: <b>${anosEMeses(i.total)}</b></div></div></details>`).join('')}
 ${abs.length?`<div class="ficha">${abs.map(a=>`<div><span>✅ Absolvido: ${esc(a.rotulo)}</span><b>falta de provas</b></div>`).join('')}</div>`:''}
 <div class="ficha"><div><span>Total (somando os crimes)</span><b>${anosEMeses(S.total)}</b></div>${S.total>S.cumprir?`<div class="mod">Limite de cumprimento: 40 anos (art. 75)</div>`:''}${extra||''}<div><span>Regime inicial</span><b>${S.alternativa?'pena alternativa':S.regime}</b></div>${S.alternativa?'':`<div><span>Progressão (${Math.round(S.fracaoProgressao*100)}% da pena, LEP art. 112)</span><b>${anosEMeses(S.mesesProgressao)}</b></div><div><span>Livramento condicional</span><b>${S.mesesLivramento==null?'sem direito':anosEMeses(S.mesesLivramento)}</b></div>`}</div></div>`}
function julgarP(modo){const p=s.prison;if(!p||!p.acs||p.sent)return;p.sent=1;
 const adv=modo==='advogado',abs=[],cond=[],relA=(s.npcs.adv&&s.npcs.adv.rel)||0;
 p.acs.forEach(a=>{let ch=a.flag?.04:.1+Math.max(0,100-(a.ev||100))/200;if(adv)ch+=a.flag?.12:.3;ch+=relA/600;if(modo==='confessa')ch=0;(Math.random()<ch?abs:cond).push(a)});
 cond.forEach(a=>{a.circ=Object.assign({},a.circ,{confessou:modo==='confessa',antecedentes:facs().length>0,menor21:a.circ&&a.circ.menor21!=null?a.circ.menor21:s.age<21})});
 abs.forEach(a=>{const c=a.cr&&crimes().find(x=>x.id===a.cr);if(c)c.st='absolvido'});cond.forEach(a=>{const c=a.cr&&crimes().find(x=>x.id===a.cr);if(c)c.st='julgado'});
 if(!cond.length&&!p.revoga){s.prison=null;log('✅ Absolvido de todas as acusações.');showEvent({title:'✅ Absolvido!',face:myFace(),text:`O juiz não achou prova suficiente. Tu saiu pela porta da frente do fórum.<div class="ficha">${abs.map(a=>`<div><span>${esc(a.rotulo)}</span><b>absolvido</b></div>`).join('')}</div>`,choices:[{t:'🙌 Liberdade'}]});save();render();return}
 const S=sentenciarP(cond,{reincidente:p.reinc,comando:!!s.bonde||(!!s.member&&s.rank>=5)});
 const pior=cond.slice().sort((a,b)=>CRIMES_P[b.tipo].max_anos-CRIMES_P[a.tipo].max_anos)[0];const vara=pior?VARAS_P[CRIMES_P[pior.tipo].vara]:VARAS_P.execucao;
 const cumprir=Math.min(480,S.cumprir+(p.revoga||0)),extra=p.revoga?`<div><span>+ pena anterior revogada</span><b>${anosEMeses(p.revoga)}</b></div>`:'';
 const F={proc:p.proc,vara,m:s.month,itens:S.itens.map(i=>({r:i.rotulo,art:i.artigo,meses:i.total,e:CRIMES_P[i.tipo].e})),total:S.total,regime:S.alternativa?'alternativa':S.regime,st:'em execução',abs:abs.map(a=>a.rotulo)};
 if(cond.length)facs().unshift(F);SC('condenacoes');
 const solto=(S.alternativa||S.regime==='aberto')&&!p.revoga;
 if(solto){s.prison=null;s.cond=s.month+cumprir;F.st=S.alternativa?'prestando serviços':'regime aberto';F.fim=s.month+cumprir;
  log(`⚖️ Condenado a ${anosEMeses(S.total)}, ${S.alternativa?'trocados por prestação de serviços à comunidade':'em regime aberto'}. Não pode rodar de novo até ${MESES[s.cond%12]}/${2026+Math.floor(s.cond/12)}.`);
  showEvent({title:'🔨 Sentença: pena em liberdade',face:myFace(),text:`<small>${vara} · Processo nº ${p.proc}</small>${sentencaHtml(S,abs,extra)}<small>${S.alternativa?'Pena de até 4 anos, sem violência e réu não reincidente: o juiz trocou a prisão por <b>prestação de serviços à comunidade</b> e multa (art. 44).':'No regime aberto tu trabalha de dia e dorme em casa, com recolhimento à noite.'} Se cometer outro crime nesse tempo, o benefício cai e tu vai preso.</small>`,choices:[{t:'😮‍💨 Sair do fórum'}]});save();render();return}
 Object.assign(p,{left:cumprir,total:cumprir,regime:S.regime==='aberto'?'semiaberto':S.regime,fracProg:S.fracaoProgressao,fracLiv:S.livramento,db:p.m,penaNaDb:cumprir,fac:p.proc,vara,ficha:S.itens.map(i=>[`⚖️ ${i.rotulo}`,i.total]),mods:[]});
 completarCadeia(p,s.month);p.turnos=REGRAS_C.turnos_mes;
 log(`🔨 Condenado: ${anosEMeses(cumprir)} em regime ${p.regime} (${p.place}).`);feed(`🔨 ${s.name} é condenado a ${anosEMeses(cumprir)}.`);
 showEvent({title:'🔨 Sentença',face:myFace(),text:`<small>${vara} · Processo nº ${p.proc}</small>${sentencaHtml(S,abs,extra)}<small>Vai cumprir no <b>${p.place}</b>. Trabalho, estudo e leitura diminuem a pena (remição). Falta grave atrasa tudo.</small>`,choices:[{t:'😔 Encarar'},{t:'⚖️ Apelar (advogado)',fn:()=>apelarP()}]});save();render()}
function apelarP(){const p=s.prison;if(!p)return;const v=P(15000);if(avail()<v){log('⚖️ Sem grana pro advogado apelar. Ficou com a Defensoria.');return}payAny(v);
 if(Math.random()<.3+((s.npcs.adv&&s.npcs.adv.rel)||0)/300){const cut=Math.ceil(p.left*.25);p.left=Math.max(1,p.left-cut);p.penaNaDb=p.left;log(`⚖️ O Tribunal de Justiça diminuiu a pena na apelação: −${anosEMeses(cut)}.`)}else log('⚖️ O Tribunal manteve a sentença.')}
// soltura: a condenação fica cumprida (ou segue em liberdade)
{const _rl=release;release=function(){const p=s.prison;const r=_rl.apply(this,arguments);try{const F=p&&facs().find(f=>f.proc===p.fac);if(F&&F.st==='em execução'){if(s.cond>s.month){F.st='livramento / aberto';F.fim=s.cond}else{F.st='cumprida';F.fim=s.month}}}catch(e){}return r}}

// ---------- folha de antecedentes ----------
function facCard(){const F=facs(),st=reincidenteP()?'🔁 Reincidente':F.length?'⚠️ Tem antecedentes':'✅ Réu primário';
 const rg=s.rgN||(s.rgN=`${ri(1,9)}.${ri(100,999)}.${ri(100,999)} SDS/PE`);
 return`<div class="card fcrim"><h3>📇 FOLHA DE ANTECEDENTES CRIMINAIS</h3><div class="ficha"><div><span>Nome</span><b>${esc(s.name)} ${esc(s.sn||'')}</b></div><div><span>RG</span><b>${rg}</b></div><div><span>Situação</span><b>${st}</b></div><div><span>Prisões</span><b>${s.arrests}</b></div><div><span>Condenações</span><b>${F.length}</b></div>${s.cond>s.month?`<div class="mod">⚖️ Cumprindo pena em liberdade até ${MESES[s.cond%12]}/${2026+Math.floor(s.cond/12)}: outro crime revoga o benefício.</div>`:''}${s.wanted>s.month?'<div class="mod">🚨 Mandado de prisão em aberto no Banco Nacional de Mandados.</div>':''}</div>
 ${F.map(f=>`<details class="crd"><summary>🔨 Processo ${f.proc} · ${anosEMeses(f.total)} · ${f.st}</summary><div class="crdb"><div>🏛️ ${f.vara}</div><div>📅 Sentença em ${mesAno2(f.m)}${f.fim?` · fim ${mesAno2(f.fim)}`:''}</div>${f.itens.map(i=>`<div class="vit">${i.e} ${esc(i.r)} — ${anosEMeses(i.meses)}<br><small>${i.art}</small></div>`).join('')}${(f.abs||[]).map(a=>`<div class="vit">✅ Absolvido: ${esc(a)}</div>`).join('')}<div>⚖️ Regime: <b>${f.regime}</b></div></div></details>`).join('')||'<small>Nenhuma condenação.</small>'}
 <small>Reincidência vale por 5 anos depois de cumprir a pena (art. 64). Antecedente pesa na pena-base pra sempre.</small></div>`}
{const _fc2=fichaCrimCard;fichaCrimCard=function(){return facCard()+_fc2.apply(this,arguments)}}
{const _cd=crimeDet;crimeDet=function(c){const h=_cd.apply(this,arguments);try{const tp=tipoPenal(c),T=CRIMES_P[tp];if(!T)return h;c.ip=c.ip||`${ri(100,9999)}/${2026+Math.floor(c.m/12)}`;const d=dosarP(tp,circDoCrime(c));
 return h.replace('<div class="crdb">',`<div class="crdb"><div>📜 <b>Tipificação:</b> ${T.n} — ${T.artigo}${T.hediondo?' · <b>hediondo</b>':''}</div><div>🗂️ <b>Inquérito policial</b> nº ${c.ip} · ${T.vara==='juri'?'Delegacia de Homicídios':'Delegacia de Repressão ao Crime Organizado'}</div><div>⚖️ <b>Pena se condenado hoje:</b> ${anosEMeses(d.total)} (${T.min_anos} a ${T.max_anos} anos${T.por_vitima&&(c.k||1)>1?' por vítima':''})</div>`)}catch(e){return h}}}

// ---------- cadeia com rotina ----------
const ctxCadeia=()=>({familia:s.fam.some(f=>!f.dead&&f.rel>=40),parceira:!!s.partner,medio:!!s.edu.medio,grana:s.cash});
/** Aplica no jogo o que a cadeia devolveu (dinheiro, saúde, família, facção...). */
function fxCadeia(r){const p=s.prison;if(!p)return;const f=r.fx||{};
 if(f.grana){const v=P(Math.abs(f.grana));if(f.grana>0)s.cash+=v;else if(s.cash>=v)s.cash-=v;else{p.divida=(p.divida||0)+Math.round((v-s.cash)/(s.infl||1));s.cash=0}}
 if(f.saude)s.health=clamp(s.health+f.saude);if(f.humor)s.happy=clamp(s.happy+f.humor);
 if(f.fam)s.fam.forEach(x=>{if(!x.dead)x.rel=clamp(x.rel+f.fam)});if(f.parceira&&s.partner)s.partner.rel=clamp(s.partner.rel+f.parceira);
 if(f.facc&&p.side)s.gangRel[p.side]=clamp(s.gangRel[p.side]+f.facc,-100);if(f.x9)s.x9=true;
 if(f.transfere){p.place=pick(PRISONS.filter(x=>x!==p.place));log(`🚌 Transferido pro ${p.place}.`)}
 if(f.certificado)s.certs=(s.certs||0)+f.certificado;
 if(f.eja&&!s.edu.medio){s.edu.ejaP=(s.edu.ejaP||0)+1;if(s.edu.ejaP>=6){s.edu.medio=true;log('🎓 Concluiu o ensino médio estudando na cadeia!')}}
 if(f.medio&&!s.edu.medio){s.edu.medio=true;log('🎓 Passou no ENCCEJA: ensino médio concluído!')}
 if(r.msg)log(`⛓️ ${r.msg}`);if(r.caiu)log(`📉 Remição: −${r.caiu} ${r.caiu>1?'meses':'mês'} de pena.`);
 if(r.falta)log(`🚨 FALTA GRAVE: comportamento despencou${r.falta.perdeuMeses?`, perdeu ${r.falta.perdeuMeses} ${r.falta.perdeuMeses>1?'meses':'mês'} de remição`:''}, a contagem pra progressão recomeçou${r.falta.regrediu?' e tu voltou pro fechado':''}.`);
 if(r.luta){const L=r.luta,mk=()=>({f:mkFace('pr'+Math.random(),{g:'m',acc:['stripes'],brow:1,mo:2}),n:L.n,hp:L.hp,atk:L.atk,acc:L.acc});
  startCombat({title:`👊 ${L.n} no pátio`,allies:false,enemies:L.dois?[mk(),mk()]:[mk()],intro:'Roda formada no pátio. Os agentes demoram a chegar.',onWin:()=>{const o={fx:{},msg:''};aplicarC(p,L.venc,o);fxCadeia(o)},onLose:()=>{const o={fx:{},msg:''};aplicarC(p,L.perd,o);fxCadeia(o)}});drawEvent()}
 if(r.fuga!=null){if(Math.random()<r.fuga){s.prison=null;s.wanted=s.month+12;s.heat=90;log('🕳️ FUGIU DA CADEIA! Agora é foragido.');feed(`🕳️ Fuga em massa do ${p.place}.`);showEvent({title:'🕳️ Você fugiu!',face:myFace(),text:'Tá livre, mas foragido. Fugir sem violência não é crime, mas é falta grave: se te pegarem, volta pro fechado sem remição.',choices:[{t:'🏃 Sumir no mundo'}]})}else{s.health=clamp(s.health-20);const o=faltaGraveC(p,'tentativa de fuga');p.left+=6;log(`🚨 A fuga deu errado. Falta grave${o.perdeuMeses?` e perdeu ${o.perdeuMeses} meses de remição`:''}.`)}}}
function cadeiaAt(id){const p=s.prison;if(!p)return;completarCadeia(p,s.month);const r=fazerAtividade(p,id,ctxCadeia(),Math.random,s.health);if(r.erro)return toast(r.erro);fxCadeia(r);if(!combat){save();render()}}
function cadeiaEvento(){const p=s.prison;if(!p)return;completarCadeia(p,s.month);const E=sortearEvento(p,ctxCadeia(),Math.random,p.ultEv);if(!E)return;p.ultEv=E.id;
 showEvent({title:E.t,text:E.txt,choices:E.op.map(o=>({t:o.t+(o.custo?` (${fmt(P(o.custo))})`:''),lethal:!!o.luta,disabled:!cabeC(p,o.precisa,ctxCadeia())||(o.custo&&s.cash<P(o.custo))||(o.pagar_divida&&avail()<P(p.divida||0)),fn:()=>fxCadeia(resolverC(p,o,Math.random,s.health))}))})}
prisonEvent=cadeiaEvento;
{const _pmC=prisonMonth;prisonMonth=function(quiet){const p=s.prison;if(p)completarCadeia(p,s.month);const q0=queue.length;const r=_pmC.apply(this,arguments);
 try{const p2=s.prison;if(p2&&p2===p){virarMesC(p2,s.month);if(!quiet&&queue.length===q0&&Math.random()<.65)cadeiaEvento();
  if(podeProgredirC(p2)&&!p2.avisoProg){p2.avisoProg=1;log('📣 Tu já pode pedir progressão de regime. Vai em "Pedir ao juiz".')}}}catch(e){console.error(e)}
 if(!quiet){save();render()}return r}}
{const _pa2=prisonAct;prisonAct=function(a){if(a==='cumprir'&&s.prison){let g=0;while(s.prison&&s.alive&&g++<480){const p=s.prison;completarCadeia(p,s.month);['oficina','escola','leitura','externo'].forEach(id=>{if((p.turnos||0)>0){const r=fazerAtividade(p,id,ctxCadeia(),Math.random,s.health);if(!r.erro&&r.fx){const f=r.fx;if(f.grana>0)s.cash+=P(f.grana);if(f.eja)fxCadeia({fx:{eja:1}})}}});
  if(podeProgredirC(p)&&p.regime==='fechado'&&Math.random()<.8)progredirC(p);else if(podeLivramentoC(p)||(p.regime==='semiaberto'&&podeProgredirC(p))){s.cond=s.month+p.left;log(`🔓 Saiu em ${p.regime==='semiaberto'?'regime aberto':'livramento condicional'}. Termina a pena em liberdade.`);release();break}
  prisonMonth(true)}save();render();return}return _pa2.apply(this,arguments)}}
/** Pedido ao juiz da execução: progressão ou livramento. */
function cadeiaPede(o){const p=s.prison;if(!p)return;completarCadeia(p,s.month);
 if(o==='prog'){if(!podeProgredirC(p))return toast('Ainda não dá: falta tempo ou comportamento bom');if((p.negado||-1)>p.m)return toast('O juiz negou há pouco. Espera uns meses.');const ch=.55+(p.comport-70)/60+(p.certificados||0)*.03-(p.faltas||[]).length*.05;
  showEvent({title:'🧠 Exame criminológico',text:`Desde 2024 (Lei 14.843) a progressão depende de exame criminológico: psicólogo e assistente social conversam contigo e mandam um laudo pro juiz. Chance: ~${Math.round(Math.min(.95,ch)*100)}%.`,choices:[{t:'🗣️ Ser sincero',fn:()=>{if(Math.random()<Math.min(.95,ch)){const n=progredirC(p);if(n==='aberto'){s.cond=s.month+p.left;log('🔓 Progrediu pro regime aberto. Cumpre o resto em casa, com recolhimento à noite.');release()}else{log('🔓 PROGREDIU PRO SEMIABERTO! Agora tem trabalho externo e saída pra estudar.');promoAnim({e:'🔓',n:'SEMIABERTO'})}}else{p.negado=p.m+4;log('📄 O laudo saiu desfavorável. O juiz negou; dá pra pedir de novo em 4 meses.')}save();render()}},{t:'Agora não'}]});return}
 if(o==='liv'){if(!podeLivramentoC(p))return toast('Ainda não dá livramento');if(Math.random()<.8){s.cond=s.month+p.left;log(`🕊️ LIVRAMENTO CONDICIONAL! Termina os ${anosEMeses(p.left)} de pena em liberdade, com condições.`);release()}else log('🕊️ O juiz negou o livramento por enquanto.');save();render()}}
function tabCadeiaNova(){const p=s.prison;completarCadeia(p,s.month);const cb=classeComportamento(p.comport),cm=p.m+(p.remMeses||0),pena=cm+p.left;
 const fp=faltaPraProgredirC(p),fl=faltaPraLivramentoC(p),ctx=ctxCadeia(),ats=atividadesC(p,ctx);
 let h=`<div class="card prison"><div class="nrow">${face(myFace(),64)}<div class="nb"><b style="font-size:17px">⛓️ ${p.place}</b><small>${p.pav} · Detento nº ${p.num}${p.fac?` · Proc. ${p.fac}`:''}</small><small>Regime <b>${p.regime}</b> · Comportamento <b style="color:${cb==='bom'?'#3ddc84':cb==='mau'?'#ff4d5e':'#ffb84d'}">${cb}</b> (${Math.round(p.comport)}) · Respeito ${Math.round(p.prep)}${p.side?` · 🏴 ${GANGS[p.side].s}`:''}${p.irmao?' · ⛪ irmão':''}</small></div></div>
 <div class="prog"><i style="width:${Math.min(100,cm/Math.max(1,pena)*100)}%"></i></div><small>Cumpriu <b>${anosEMeses(p.m)}</b> + ${anosEMeses(p.remMeses||0)} remidos (+${p.remDias||0} dias) · falta <b>${anosEMeses(p.left)}</b></small>
 <div class="ficha"><div><span>🔓 Progressão ${p.regime==='fechado'?'pro semiaberto':'pro aberto'}</span><b>${fp?`em ${anosEMeses(fp)}`:cb==='bom'?'✅ já pode':'precisa comportamento bom'}</b></div><div><span>🕊️ Livramento condicional</span><b>${fl==null?'sem direito':fl?`em ${anosEMeses(fl)}`:'✅ já pode'}</b></div>${p.divida?`<div class="mod">💸 Tu deve ${fmt(P(p.divida))} no pavilhão (10% de juros por mês).</div>`:''}${(p.faltas||[]).slice(0,2).map(f=>`<div class="mod">🚨 Falta grave: ${esc(f.t)} (há ${p.m-f.m} meses)</div>`).join('')}</div>
 <div class="btns" style="margin-top:6px">${B('🔓 Pedir progressão',"cadeiaPede('prog')",!podeProgredirC(p))}${B('🕊️ Pedir livramento',"cadeiaPede('liv')",!podeLivramentoC(p),'alt')}</div></div>`;
 h+=`<div class="card"><h3>🕐 ESSE MÊS · ${'●'.repeat(p.turnos||0)}${'○'.repeat(Math.max(0,REGRAS_C.turnos_mes-(p.turnos||0)))} ${p.turnos||0} turno(s)</h3><div class="grid-acts">${ats.map(a=>{const feita=(p.feitas||[]).includes(a.id),dis=feita||!(p.turnos>0);return`<button class="alt tile ${feita?'done':''}" ${dis?'disabled':''} onclick="cadeiaAt('${a.id}')"><span>${a.e}</span><b>${a.n}</b><small>${a.d}</small></button>`}).join('')}</div>
 <small>Remição: 3 dias trabalhados = 1 de pena (LEP art. 126); leitura vale 4 dias por livro (até 12 por ano, ${p.livros||0} esse ano).</small>
 <div class="row" style="margin-top:12px">${B('⏭️ Passar o mês',"prisonAct('passar')")}${B('⏩ Cumprir o resto',"prisonAct('cumprir')",0,'alt')}</div></div>`;
 h+=`<div class="card"><h3>🔓 OUTRAS SAÍDAS</h3>${A('⚖️ Habeas corpus',`${fmt(P(25000))} · 1x a cada 3 meses`,B('Tentar',"prisonOut('hc')",(p.hcM||-9)>p.m-3||avail()<P(25000),'alt'))}${A('📱 Celular na cela',p.cel?'✅ Bocas rendem quase normal · risco na revista':`${fmt(P(2500))} · é falta grave se acharem`,p.cel?'':B('Arrumar',"prisonOut('cel')",avail()<P(2500),'alt'))}${A('🛏️ Regalias',p.vip?`✅ ${fmt(P(3000))}/mês`:`${fmt(P(3000))}/mês · +saúde, +humor`,B(p.vip?'Cortar':'Pagar',"prisonOut('vip')",0,'alt'))}${A('🐀 Delação premiada','-60% de pena, mas vira X9',B('Ver',"prisonOut('delacao')",s.x9,'alt'))}${A('🔑 Comprar a fuga',`${fmt(P(100000))} · 55% · foragido`,B('Ver',"prisonOut('fuga')",avail()<P(100000),'red'))}</div>`;
 if(!p.side&&!p.irmao)h+=`<div class="card"><h3>🏴 FACÇÃO NA CADEIA</h3><small>Fechar com uma facção dá proteção e libera os corres lá dentro, mas as outras ficam de olho.</small><div class="btns">${liveGangs().map(g=>B(`${GANGS[g].s} · ${GANGS[g].boss}`,`prisonSide('${g}')`,0,'alt')).join('')}</div></div>`;
 if(s.bocas.length)h+=`<div class="card"><h3>🏪 SUAS BOCAS LÁ FORA</h3>${s.bocas.map(b=>A(`🏪 ${PLACES[b.i].n}`,`📦 ${cnt(b.stock)} un. · último mês ${fmt(b.last.net||0)}`)).join('')}<small>A equipe segue vendendo, mas mais devagar.</small></div>`;
 h+=`<div class="card log"><h3>📰 ÚLTIMAS</h3>${s.log.slice(0,8).map(l=>`<div>${l.t}</div>`).join('')}</div>`;return h}
tabCadeia=tabCadeiaNova;
if(typeof window!=='undefined')Object.assign(window,{cadeiaAt,cadeiaPede,julgarP,apelarP});
// só no servidor de desenvolvimento: atalhos pra testar sem jogar meses
if(typeof window!=='undefined'&&import.meta.env&&import.meta.env.DEV)window.__dev={arrest:(...a)=>arrest(...a),addCrime:(...a)=>addCrime(...a),prisonMonth:()=>prisonMonth(),startCombat:o=>startCombat(o),render:()=>render(),drawEvent:()=>drawEvent(),get queue(){return queue}};


// ===== v24: PvE — guerra por quarteirão, bonde escalado e ação com plano =====
// Regras: src/game/guerra.ts + data/guerra_territorio.json.
const atacante=()=>s.bonde?'EU':s.member||null;
/** Os quarteirões do bairro i (cria na primeira vez; acompanha quando o bairro troca de dono por fora). */
function qsDe(i){s.guerra=s.guerra||{};s.guerraT=s.guerraT||{};const g=s.terr[i],pow=g&&GANGS[g]?GANGS[g].pow||50:50;
 if(!s.guerra[i]){s.guerra[i]=criarQuarteiroes(i,PLACES[i].dg,g||null,pow);s.guerraT[i]=g||null}
 if((s.guerraT[i]??null)!==(g||null)){const qs=s.guerra[i];if(donoDoBairroG(qs,s.guerraT[i]??null)!==(g||null))qs.forEach(q=>{q.dono=g||null;q.def=defesaInicialG(PLACES[i].dg,pow,g||null)});s.guerraT[i]=g||null}
 return s.guerra[i]}
const donoNome=d=>d==='EU'?s.bonde.n:d?GANGS[d].s:'ninguém';
/** Depois de tomar ou perder um quarteirão: vê se o bairro mudou de mão. */
function conferirBairro(i){const qs=qsDe(i),antes=s.terr[i]||null,novo=donoDoBairroG(qs,antes);if(novo===antes)return;
 s.terr[i]=novo;s.guerraT[i]=novo;s.city.wars=s.city.wars.filter(w=>w.i!==i);bocaHostile(i);
 if(novo===atacante()){promoAnim({e:'👑',n:`${PLACES[i].n.toUpperCase()} É NOSSO`});gainRep(10);if(novo!=='EU'){s.fxp=(s.fxp||0)+30;checkPromo()}log(`👑 Com ${qs.filter(q=>q.dono===novo).length} de ${qs.length} quarteirões, ${PLACES[i].n} agora é ${novo==='EU'?'do '+s.bonde.n:'da '+GANGS[novo].n}.`);feed(`👑 ${donoNome(novo)} toma ${PLACES[i].n}${antes&&antes!=='EU'?` da ${GANGS[antes].n}`:''}.`)}
 else{log(`🏳️ ${PLACES[i].n} passou pra ${donoNome(novo)}.`);feed(`🏴 ${donoNome(novo)} toma ${PLACES[i].n}.`)}}
function guerraHtml(i){const qs=qsDe(i),A0=atacante(),here=i===s.place,dono=s.terr[i]||null,meus=A0?qs.filter(q=>q.dono===A0).length:0;
 let h=`<h3 class="sh3">🗺️ QUARTEIRÕES · ${qs.length}</h3><div class="qbar">${qs.map(q=>`<i style="background:${gCol(q.dono)}" title="${esc(q.n)}"></i>`).join('')}</div>
 <small>Quem tem mais quarteirões manda no bairro. ${A0?`Tu tem <b>${meus}</b>; precisa de <b>${Math.floor(qs.length/2)+1}</b> pra tomar ${PLACES[i].n}.`:'Pra entrar na guerra precisa ter bonde ou ser de facção.'}</small>`;
 h+=qs.map((q,k)=>{const F=FORTS_G[q.fort]||FORTS_G[0],meu=q.dono===A0&&A0;const pode=A0&&!meu&&here&&!(q.dono&&q.dono!=='EU'&&(s.ally[q.dono]||q.dono===s.member));
  return`<div class="qrow" style="--c:${gCol(q.dono)}"><div class="nb"><b>${esc(q.n)}</b><small>${q.dono?gangTag(q.dono):'<span class="gtag">neutro</span>'} · 💂 ${q.def}${F.e?` · ${F.e} ${F.n}`:''}</small></div><div class="btns">${pode?B('⚔️ Atacar',`guerraPlano(${i},${k})`,0,'red'):''}${meu?B(q.fort<3?`${FORTS_G[q.fort+1].e} ${fmt(P(FORTS_G[q.fort+1].custo))}`:'🛡️ máx.',`guerraFort(${i},${k})`,q.fort>=3||avail()<P((FORTS_G[q.fort+1]||{}).custo||0),'alt')+B(`💂+1 ${fmt(P(2000))}`,`guerraReforco(${i},${k})`,q.def>=8||avail()<P(2000),'alt'):''}</div></div>`}).join('');
 if(A0&&!here)h+='<small>Vá até o bairro pra atacar.</small>';
 if(meus&&A0==='EU'&&dono!=='EU')h+=`<small>💰 Teus quarteirões aqui rendem ${fmt(P(rendaDoMesG(qs,'EU',PLACES[i].dg)))}/mês.</small>`;
 return h}
// tela de plano: escolhe a abordagem
let _gp=null;
function guerraPlano(i,k){if(i!==s.place)return toast('Vá até o bairro');const q=qsDe(i)[k];if(!q)return;_gp={i,k};openSheet(planoSheet)}
function planoSheet(){if(!_gp)return'';const{i,k}=_gp,q=qsDe(i)[k];if(!q)return'';const rel=q.dono&&q.dono!=='EU'?s.gangRel[q.dono]||0:0;
 return`<div class="sh-hero" style="--hc:${gCol(q.dono)}88">${q.dono&&q.dono!=='EU'?face(bossFaceG(q.dono),58):'<div style="font-size:42px">🏘️</div>'}<div><b>${esc(q.n)}</b><small>${PLACES[i].n} · ${q.dono?gangTag(q.dono):'neutro'} · 💂 ${q.def} na contenção${q.fort?` · ${FORTS_G[q.fort].e} ${FORTS_G[q.fort].n}`:''}</small></div></div>
 <h3 class="sh3">🧠 QUAL É O PLANO?</h3>${ABORD_G.map(a=>{const c=P(custoDaAbordagemG(q,a)),fal=a.precisa_carro&&!car(),est=a.luta?Math.max(1,Math.round(q.def*(a.inimigos||1))+(FORTS_G[q.fort].extra||0)):0;
  const info=a.id==='moral'?`chance ~${Math.round(chanceNaMoralG(q,a,s.rep,rel)*100)}% · se der errado é cilada`:a.luta?`~${est} inimigo${est>1?'s':''}${a.acc?` · eles miram ${a.acc<0?'pior':'melhor'}`:''}${a.detectar?` · ${Math.round(a.detectar*100)}% de descobrirem`:''}${a.policia?` · ${Math.round(a.policia*100)}% de PM`:''}`:`derruba ${a.dano_def} da defesa · não toma`;
  return`<div class="plano"><div><b>${a.e} ${a.n}</b><small>${a.d}</small><small>${info} · 🔥 +${a.oleo} óleo · ⭐ +${a.rep}${c?` · 💵 ${fmt(c)}`:''}</small></div>${B(fal?'precisa de carro':'Escolher',`guerraAbord('${a.id}')`,fal||avail()<c,a.luta?'red':'')}</div>`}).join('')}`}
function guerraAbord(id){if(!_gp)return;const{i,k}=_gp,q=qsDe(i)[k],a=ABORD_G.find(x=>x.id===id);if(!q||!a)return;const c=P(custoDaAbordagemG(q,a));if(avail()<c)return toast(liso());
 if(a.luta){_gp.ab=id;_gp.sel=_gp.sel||s.crew.filter(m=>podeIrG(m)&&m.loc==='escolta').slice(0,vagasDoBondeG(!!(s.bups&&s.bups.qg))).map(m=>m.id);openSheet(bondeSheet);return}
 payAny(c);sheetFn=null;s.heat=clamp(s.heat+a.oleo);const A0=atacante();
 if(a.id==='moral'){const rel=q.dono&&q.dono!=='EU'?s.gangRel[q.dono]||0:0;if(Math.random()<chanceNaMoralG(q,a,s.rep,rel)){const d0=q.dono;tomarG(q,A0,1+Math.min(3,escolta().length));gainRep(a.rep);if(d0&&d0!=='EU')s.gangRel[d0]=clamp(s.gangRel[d0]-5,-100);log(`🤝 Desenrolou na moral: ${q.n} agora é ${A0==='EU'?'teu':'da '+GANGS[A0].s}. Sem um tiro.`);conferirBairro(i)}
  else{log(`🪤 O desenrolo era cilada! Os caras da ${donoNome(q.dono)} tavam esperando.`);const g=q.dono&&q.dono!=='EU'?q.dono:null;startCombat({title:`🪤 Cilada no desenrolo (${q.n})`,lethal:1,enemies:Array.from({length:Math.max(1,q.def)},()=>g?gangSol(g):thug(PLACES[i].dg)),intro:'Tu chegou pra conversar e os caras já tavam com a arma na mão.',onWin:()=>{tomarG(q,A0,1+allyM().length);gainRep(a.rep+3);log(`👊 Virou o jogo na cilada e tomou ${q.n}.`);conferirBairro(i)}})}}
 if(a.id==='carro'){const d=a.dano_def||2;q.def=Math.max(0,q.def-d);gainRep(a.rep);if(q.dono&&q.dono!=='EU')s.gangRel[q.dono]=clamp(s.gangRel[q.dono]-15,-100);somArma(s.weapon||5,6,0,0);somArma(5,3,.6,.6,.4);
  let ex='';if(Math.random()<(a.risco_baixa||0)){const m=pick(s.crew.filter(podeIrG));if(m){m.hp=Math.max(5,(m.hp??100)-ri(30,55));ex=` ${m.n.split(' ')[0]} tomou um tiro na volta.`}}
  log(`🚗 Bonde de carro em ${q.n}: a contenção perdeu ${d} soldado${d>1?'s':''}.${ex}`);addCrime('lesao',{vit:['contenção da '+donoNome(q.dono)],k:d,ev:6,tw:ri(0,2),nota:'bonde de carro'})}
 save();render();drawEvent()}
// tela do bonde: quem vai, com que arma e que colete
function bondeSheet(){if(!_gp||!_gp.ab)return'';const{i,k}=_gp,q=qsDe(i)[k],a=ABORD_G.find(x=>x.id===_gp.ab),vg=vagasDoBondeG(!!(s.bups&&s.bups.qg));
 const cand=s.crew.filter(m=>m.role!=='aviao'),sel=_gp.sel.filter(id=>cand.some(m=>m.id===id&&podeIrG(m)));_gp.sel=sel;
 const wl=[...new Set(s.arsenal)].sort((x,y)=>WEAP[y].p-WEAP[x].p),vl=[...new Set(s.vestInv||[])].sort((x,y)=>VESTS[y].r-VESTS[x].r);
 const nos=10+WEAP[s.weapon].p+s.health/10+VESTS[s.vest].r*20+sel.map(memb).reduce((t,m)=>t+mPow(m),0),est=Math.max(1,Math.round(q.def*(a.inimigos||1))+(FORTS_G[q.fort].extra||0)),eles=est*(q.dono&&GANGS[q.dono]?28+GANGS[q.dono].pow/8:24);
 const pct=Math.round(nos/(nos+eles*.55)*100);
 const row=m=>{const on=sel.includes(m.id),ok=podeIrG(m);return`<div class="brow2 ${on?'on':''} ${ok?'':'off'}">${face(m.face,38)}<div class="nb"><b>${esc(m.n)}</b><small>❤️ ${Math.round(m.hp??100)} · ⭐ ${m.skill} · 💪 ${mPow(m)}${ok?'':' · 🤕 ferido, não vai'}</small>
  <div class="row2"><select onchange="bondeArma('${m.id}',this.value)" aria-label="Arma de ${esc(m.n)}"><option value="${m.w||0}">${WEAP[m.w||0].e} ${WEAP[m.w||0].n}</option>${wl.filter(x=>x!==m.w).map(x=>`<option value="${x}">${WEAP[x].e} ${WEAP[x].n}</option>`).join('')}${m.w?'<option value="0">✊ tirar a arma</option>':''}</select>
  <select onchange="bondeColete('${m.id}',this.value)" aria-label="Colete de ${esc(m.n)}"><option value="${m.v||0}">🦺 ${VESTS[m.v||0].n}</option>${vl.filter(x=>x!==m.v).map(x=>`<option value="${x}">🦺 ${VESTS[x].n}</option>`).join('')}</select></div></div>${ok?B(on?'✅ Vai':'➕ Chamar',`bondeSel('${m.id}')`,!on&&sel.length>=vg,on?'':'alt'):''}</div>`};
 return`<div class="sh-hero" style="--hc:#5a2f2f">${face(myFace(),58)}<div><b>${a.e} ${a.n}: ${esc(q.n)}</b><small>${PLACES[i].n} · ~${est} inimigo${est>1?'s':''} · vagas no bonde: ${sel.length}/${vg}${s.bups&&s.bups.qg?'':' (o QG dá +2)'}</small></div></div>
 <div class="kpi"><div>💪 Teu bonde<b>${Math.round(nos)}</b></div><div>☠️ Eles<b>${Math.round(eles*.55)}</b></div><div>🎯 Chance<b style="color:${pct>=60?'#3ddc84':pct>=40?'#ffb84d':'#ff4d5e'}">~${pct}%</b></div></div>
 <small>Tu vai de ${WEAP[s.weapon].e} ${WEAP[s.weapon].n}${s.vest?' com '+VESTS[s.vest].n:''}. Quem cai na troca pode morrer de vez; ferido volta pra casa e se recupera com o tempo.</small>
 <h3 class="sh3">👥 ESCALAR O BONDE</h3>${cand.length?cand.map(row).join(''):'<small>Tu não tem soldado. Vai sozinho, ou contrata na aba Rua → Equipe.</small>'}
 <div class="btns" style="margin-top:10px">${B(`⚔️ Partir pra ação (${sel.length+1})`,'bondeIr()',0,'red')}${B('↩️ Mudar o plano',`guerraPlano(${i},${k})`,0,'alt')}</div>`}
function bondeSel(id){if(!_gp)return;const vg=vagasDoBondeG(!!(s.bups&&s.bups.qg));const k=_gp.sel.indexOf(id);if(k>=0)_gp.sel.splice(k,1);else if(_gp.sel.length<vg)_gp.sel.push(id);drawEvent()}
function bondeArma(id,v){const m=memb(id);v=+v;if(!m||v===(m.w||0))return;if(v&&!takeOne(s.arsenal,v))return;if(m.w)s.arsenal.push(m.w);m.w=v;save();drawEvent()}
function bondeColete(id,v){const m=memb(id);v=+v;if(!m||v===(m.v||0))return;s.vestInv=s.vestInv||[];if(v&&!takeOne(s.vestInv,v))return;if(m.v)s.vestInv.push(m.v);m.v=v;save();drawEvent()}
function bondeIr(){if(!_gp||!_gp.ab)return;const{i,k}=_gp,q=qsDe(i)[k],a=ABORD_G.find(x=>x.id===_gp.ab),A0=atacante();if(!q||!A0)return;const c=P(custoDaAbordagemG(q,a));if(avail()<c)return toast(liso());payAny(c);
 const sq=_gp.sel.map(memb).filter(m=>m&&podeIrG(m)),I=inimigosDoAtaqueG(q,a),g=q.dono&&q.dono!=='EU'?q.dono:null,d0=q.dono;
 const en=Array.from({length:I.n},()=>{const e=g?gangSol(g):thug(Math.ceil(PLACES[i].dg/2));e.acc=Math.max(.2,e.acc+I.acc);return e});
 s.heat=clamp(s.heat+a.oleo);if(g)s.gangRel[g]=clamp(s.gangRel[g]-25,-100);sheetFn=null;invadeAnim(`${q.n} · ${PLACES[i].n}`,g?GANGS[g].s:'');
 const intro={frente:'Vocês chegaram de frente, no peito, com o sol a pino.',emboscada:I.detectado?'Deu ruim: alguém avisou. Tão esperando vocês com reforço.':'Pegaram a troca de turno: metade da contenção desprevenida.',madrugada:'4 da manhã. Pegaram eles dormindo.'}[a.id]||'';
 if(I.detectado)log(`🐀 A emboscada vazou: ${I.n} soldados esperando em ${q.n}.`);
 startCombat({title:`⚔️ ${a.id==='madrugada'?'Madrugada':a.id==='emboscada'?'Emboscada':'Invasão'}: ${q.n} (${PLACES[i].n})`,lethal:1,squad:sq,enemies:en,intro,
  onWin:()=>{const vivos=sq.filter(m=>s.crew.includes(m)&&(m.hp??100)>0).length;tomarG(q,A0,1+vivos);gainRep(a.rep);const cx=Math.round(P(ri(1500,4000))*Math.max(1,I.n)*(a.saque||1)*(g?1.3:.6));s.cash+=cx;
   if(I.policia){s.heat=clamp(s.heat+15);s.pol.inv=clamp(s.pol.inv+8);log('🚔 O tiroteio de madrugada chamou a PM. A investigação subiu.')}
   log(`🏴 Tomou ${q.n} em ${PLACES[i].n}${d0?` da ${donoNome(d0)}`:''} e achou ${fmt(cx)} no caixa deles.`);SC('quarteiroes');conferirBairro(i)},
  onLose:()=>{q.def=Math.max(1,q.def-Math.floor(I.n/3));log(`🩸 A ação em ${q.n} deu errado.`)},onFlee:()=>log(`🏃 O bonde recuou de ${q.n}.`)});
 drawEvent()}
function guerraFort(i,k){const q=qsDe(i)[k];if(!q||q.dono!==atacante()||q.fort>=3)return;const F=FORTS_G[q.fort+1],v=P(F.custo);if(avail()<v)return toast(liso());payAny(v);q.fort++;log(`${F.e} ${F.n} em ${q.n} (${PLACES[i].n}): ${F.d}.`);save();render();drawEvent()}
function guerraReforco(i,k){const q=qsDe(i)[k];if(!q||q.dono!==atacante()||q.def>=8)return;const v=P(2000);if(avail()<v)return toast(liso());payAny(v);q.def++;log(`💂 Botou mais um na contenção de ${q.n}.`);save();render();drawEvent()}
// o painel do bairro troca a "tropa/dominar/invadir o bairro inteiro" pelos quarteirões
garHtml=()=>'';
{const _bs=bairroSheet;bairroSheet=function(i){let h=_bs.apply(this,arguments);try{h=h.replace(/<h3 class="sh3">👑 TOMAR O BAIRRO<\/h3>(<button[^]*?<\/button>|<small>[^<]*<\/small>)/,'');const anc='<h3 style="font-size:12px;color:var(--ac);margin:14px 0 6px">🏪 BOCA</h3>';h=h.includes(anc)?h.replace(anc,guerraHtml(i)+anc):h+guerraHtml(i)}catch(e){console.error(e)}return h}}
// todo mês: renda dos quarteirões, facções repondo soldado, e contra-ataque nos teus
function guerraMes(){if(!s.guerra)return;const A0=atacante();
 for(const k in s.guerra){const i=+k,qs=qsDe(i);recuperarG(qs,PLACES[i].dg,g=>GANGS[g]?GANGS[g].pow||50:50);
  if(A0==='EU'&&s.terr[i]!=='EU'){const r=rendaDoMesG(qs,'EU',PLACES[i].dg);if(r){s.cash+=P(r);SC('rendaQuart',P(r))}}
  if(!A0||s.prison)continue;const q=sortearContraAtaqueG(qs,A0);if(!q)continue;
  const riv=pick(liveGangs().filter(g=>g!==A0&&!s.ally[g]&&g!==s.member));if(!riv)continue;const n=Math.max(1,Math.round((q.def+1)*rnd(.8,1.4)));
  const sabe=i===s.place||Math.random()<(FORTS_G[q.fort].aviso||0);
  if(sabe){showEvent({title:`⚔️ A ${GANGS[riv].s} tá vindo tomar ${q.n}`,face:bossFaceG(riv),text:`${FORTS_G[q.fort].aviso&&i!==s.place?'Teus olheiros avisaram: ':''}${n} soldados da ${GANGS[riv].n} tão subindo pra ${q.n}, em ${PLACES[i].n}. Lá tem ${q.def} dos teus na contenção${q.fort?` e ${FORTS_G[q.fort].n.toLowerCase()}`:''}.`,choices:[
   {lethal:1,t:'🛡️ Ir defender com o bonde',fn:()=>{s.place=i;startCombat({title:`🛡️ Defendendo ${q.n} (${PLACES[i].n})`,lethal:1,enemies:Array.from({length:n},()=>{const e=gangSol(riv);e.acc=Math.max(.2,e.acc-(FORTS_G[q.fort].acc||0));return e}),onWin:()=>{gainRep(6);s.gangRel[riv]=clamp(s.gangRel[riv]-10,-100);log(`🛡️ Segurou ${q.n} contra a ${GANGS[riv].n}.`)},onLose:()=>{tomarG(q,riv,Math.max(1,n-1));log(`🏳️ Perdeu ${q.n} pra ${GANGS[riv].n}.`);conferirBairro(i)}})}},
   {t:'💂 Deixar a contenção segurar',fn:()=>{if(defesaAutomaticaG(q,n)){q.def=Math.max(1,q.def-1);log(`💂 A contenção segurou ${q.n} sozinha (perdeu um).`)}else{tomarG(q,riv,Math.max(1,n-1));log(`🏳️ A ${GANGS[riv].s} tomou ${q.n} em ${PLACES[i].n}.`);conferirBairro(i)}}}]});break}
  if(defesaAutomaticaG(q,n)){q.def=Math.max(1,q.def-1);log(`💂 A ${GANGS[riv].s} atacou ${q.n} (${PLACES[i].n}) e tua contenção segurou.`)}else{tomarG(q,riv,Math.max(1,n-1));log(`🏳️ Enquanto tu tava longe, a ${GANGS[riv].s} tomou ${q.n} em ${PLACES[i].n}.`);conferirBairro(i)}}}
{const _moG=monthly;monthly=function(){const r=_moG.apply(this,arguments);try{guerraMes()}catch(e){console.error(e)}return r}}
if(typeof window!=='undefined')Object.assign(window,{guerraPlano,guerraAbord,bondeSel,bondeArma,bondeColete,bondeIr,guerraFort,guerraReforco});


// ===== v25: todo crime do jogo vai pra ficha (data/codigo_penal.json → gatilhos) =====
function crimeGatilho(g){if(!CRIMES_P[g.crime]||!s||!s.alive)return null;const c=addCrime(g.crime,{ev:g.ev??5,tw:g.tw??ri(0,1),nota:g.nota||''});if(s.prison&&c)c.ev=Math.max(0,c.ev-2);return c}
{const FNS={corre:[()=>corre,v=>{corre=v}],corre2:[()=>corre2,v=>{corre2=v}],spAct:[()=>spAct,v=>{spAct=v}],copAct:[()=>copAct,v=>{copAct=v}],npcAct:[()=>npcAct,v=>{npcAct=v}],patraoAct:[()=>patraoAct,v=>{patraoAct=v}],sellWeapon:[()=>sellWeapon,v=>{sellWeapon=v}],prisonOut:[()=>prisonOut,v=>{prisonOut=v}]};
 for(const nome in FNS){const regs=GATILHOS_P.acoes.filter(g=>g.fn===nome);if(!regs.length)continue;const[get,set]=FNS[nome],orig=get();
  set(function(){const a=nome==='npcAct'?arguments[1]:arguments[0],rs=regs.filter(g=>g.acao==null||g.acao===a);if(!rs.length||!s)return orig.apply(this,arguments);
   const l0=s.log[0],arma=nome==='sellWeapon'?WEAP[a]:null,r=orig.apply(this,arguments);
   if(s&&s.log[0]!==l0)rs.forEach(g=>{if(g.so_arma_de_fogo&&!(arma&&arma.mag))return;if(nome==='npcAct'&&a==='arrego'&&!s.arrego)return;crimeGatilho(g)});return r})}}
// avisos: a opção do aviso vira crime (propina, amarrar rendido, racha)
{const _se=showEvent;showEvent=function(ev){try{if(ev&&ev.title&&ev.choices)for(const g of GATILHOS_P.eventos){if(!new RegExp(g.titulo).test(ev.title))continue;ev.choices.forEach(ch=>{if(ch._gat||!ch.t||!ch.t.includes(g.opcao))return;const f=ch.fn;ch._gat=1;ch.fn=function(){const r=f?f.apply(this,arguments):undefined;crimeGatilho(g);return r}})}}catch(e){console.error(e)}return _se.apply(this,arguments)}}
// tretas vencidas que são crime pelo que são (cobrança armada = extorsão)
{const _ecG=endCombat;endCombat=function(r){const c=combat;const res=_ecG.apply(this,arguments);try{if(c&&r==='win')for(const g of GATILHOS_P.combates)if(new RegExp(g.titulo).test(c.title))crimeGatilho(g)}catch(e){console.error(e)}return res}}
// o que roda todo mês sem o jogador clicar
{const _moGat=monthly;monthly=function(){const r=_moGat.apply(this,arguments);try{if(s&&s.alive&&!s.prison){const tem={caca:(s.caca||0)>0,bancas:(s.bancas||[]).length>0,guarda:!!s.guarda,arrego:!!s.arrego&&!(typeof isCop2==='function'&&isCop2())};
 GATILHOS_P.mensais.forEach(g=>{if(tem[g.se]&&CRIMES_P[g.crime]){const c=contCrime(g.crime,g.inc);if(c&&!c.nota)c.nota=g.nota}})}}catch(e){console.error(e)}return r}}


// ===== v25: tela inicial com o jornal do mês; tráfico na Rua; sem telas repetidas =====
PXI.tv=['..k......k..','...k....k...','....k..k....','.kkkkkkkkkk.','.kbbbbbbbkk.','.kbwbbbbbsk.','.kbbbbbbbSk.','.kbbbbbbbsk.','.kbbbbbbbkk.','.kkkkkkkkkk.','..kk....kk..','............'];
/** Fecha a edição do mês que acabou (chamado antes de virar o mês). */
function jornalMes(){if(!s||!s.alive)return;try{const ed=dateStr(),m=s.month;
 const noticias=(s.feed||[]).filter(f=>f.d===ed&&!/Rádio da Quebrada no ar/.test(f.t)).map(f=>f.t);
 const cr=crimes().filter(c=>c.m===m).map(c=>({tp:tipoPenal(c),k:c.k||1,bairro:PLACES[c.loc]?PLACES[c.loc].n:'Recife'}));
 const E=montarEdicao(ed,noticias,cr,{nome:`${s.name} ${s.sn||''}`.trim(),foragido:s.wanted>s.month,preso:!!s.prison,investigado:s.pol.inv>=60&&!s.prison});
 s.jornais=[E,...(s.jornais||[])].slice(0,6)}catch(e){console.error(e)}}
{const _mtJ=monthTick;monthTick=function(){jornalMes();return _mtJ.apply(this,arguments)}}
const apresentadorFace=()=>mkFace('arlindo-trovao',{g:'m',bd:2,brow:1,mo:1,sk:2});
function edicaoHtml(E,curto){return`${E.destaque?`<div class="jdest">📢 ${esc(E.destaque)}</div>`:''}${E.materias.length?E.materias.slice(0,curto?3:99).map(m=>`<div class="jmat"><span class="jselo jc-${m.cat}">${m.selo}</span><b>${esc(m.manchete)}</b>${curto?'':`<small>🎙️ “${esc(m.comentario)}”</small>`}</div>`).join(''):`<small>🎙️ “${esc(JORNAL_D.sem_noticia)}”</small>`}`}
function jornalCard(curto){const E=(s.jornais||[])[0];
 const topo=`<div class="jtopo"><span class="jao">AO VIVO</span><b>${pxIcon('tv',22)} ${JORNAL_D.programa.toUpperCase()}</b><small>${JORNAL_D.canal}${E?` · edição de ${E.ed}`:''}</small></div>`;
 if(!E)return`<div class="card jornal">${topo}<div class="jfala">${face(apresentadorFace(),48)}<p>“A primeira edição sai no fim do mês, minha gente. Até lá, juízo!”<small>— ${JORNAL_D.apresentador}</small></p></div></div>`;
 return`<div class="card jornal">${topo}<div class="jfala">${face(apresentadorFace(),48)}<p>“${esc(E.abertura)}”<small>— ${JORNAL_D.apresentador}</small></p></div>${edicaoHtml(E,curto)}${curto?'':`<div class="jfala jfim"><p>“${esc(E.fechamento)}”</p></div>`}${(s.jornais||[]).length>1&&!curto?B('📼 Edições anteriores','openSheet(jornaisSheet)',0,'alt'):''}</div>`}
function jornaisSheet(){return`<div class="sh-hero" style="--hc:#5a1d1d"><div style="font-size:40px">📼</div><div><b>${JORNAL_D.programa}</b><small>As últimas edições</small></div></div>${(s.jornais||[]).slice(1).map(E=>`<h3 class="sh3">📺 ${E.ed}</h3>${edicaoHtml(E,false)}`).join('')}`}
/** O mercado, o zap, o estoque e as bocas: antes na tela inicial, agora na Rua → Tráfico. */
function traficoTab(){let h=tabCorre();h=h.replace(/<div class="radio"[^]*?<\/div>/,'').replace(/<div class="news"[^]*?<\/div>/g,'').replace(/<div class="card log"><h3>📰 ÚLTIMAS<\/h3>[^]*$/,'');return h}
function tabInicio(){let h='';
 if(s.wanted>s.month)h+=`<div class="news" style="background:#3a1418;border-color:#7a2a33;color:#ffb3bb">🚨 Você tá FORAGIDO até ${MESES[s.wanted%12]}. Qualquer viatura pode te reconhecer.</div>`;
 if(s.news)h+=`<div class="news">${s.news}</div>`;
 h+=jornalCard(false);
 h+=ruaAlerts();
 const ofs=(s.offers||[]).length;if(ofs||s.bocas.length||invCount())h+=`<div class="card"><h3>🛍️ TEU CORRE</h3><div class="kpi"><div>📱 Pedidos no zap<b>${ofs}</b></div><div>🎒 Na mochila<b>${invCount()}</b></div><div>🏪 Bocas<b>${s.bocas.length}</b></div></div>${B('🛍️ Ir pro tráfico (Rua)',"rsub='trafico';go('rua')",0,'')}</div>`;
 if(s.log[0])h+=`<div class="card log"><h3>📰 TUA VIDA</h3>${s.log.slice(0,6).map(l=>`<div>${l.t}</div>`).join('')}</div>`;
 return h}
// abas da Rua: entra o Tráfico; a "Ficha" de números vira "Números" (a ficha criminal fica em Polícia)
if(!RSUB2.some(x=>x[0]==='trafico'))RSUB2.splice(1,0,['trafico','🛍️','Tráfico']);
RSUB2.forEach(x=>{if(x[0]==='ficha'){x[1]='📊';x[2]='Números'}});
{const _rn=ruaNav;ruaNav=function(){return _rn.apply(this,arguments).replace('rseg rseg7','rseg rseg8')}}
{const _tr=tabRua;tabRua=function(){if(rsub==='trafico')return ruaNav()+traficoTab();return _tr.apply(this,arguments)}}


// ===== v25: convivência na cadeia — presos, cela, rixas, facções da rua e agentes (src/game/presos.ts) =====
const CONV_TR=t=>((CONV_D.tracos[t]||{}).briga)||.2;
const ctxConv=()=>{const p=s.prison;return{faccoes:liveGangs(),side:p&&p.side||null,relFac:s.gangRel,bairros:PLACES.map(x=>x.n),mes:s.month,estudo:!!s.edu.medio,amigos:(s.presos||[]).map(x=>({nome:x.n})),grana:s.cash}};
/** A convivência da prisão atual (cria na primeira vez). Quem é de facção na rua vai pro pavilhão dela. */
function conv(){const p=s.prison;if(!p)return null;if(!p.side&&s.member&&!s.deadG[s.member]){p.side=s.member;log(`🏴 Como tu é da ${GANGS[s.member].n}, te botaram no pavilhão dela.`)}if(!p.conv)p.conv=gerarConvivio(ctxConv());return p.conv}
const presoFace=x=>mkFace('preso'+x.id+x.nome,{g:'m',bd:x.idade>35?2:Math.random()<.3?1:0,brow:x.traco==='brabo'||x.traco==='doido'?1:0,mo:x.rel<-20?2:1,acc:x.faccao?['stripes']:[]});
const guardaFace=g=>mkFace('agente'+g.nome,{g:/Cláudia|Rosângela|Sueli/.test(g.nome)?'f':'m',acc:['cap'],brow:g.traco==='carrasco'?1:0,mo:g.traco==='carrasco'?2:1});
const relChip=x=>temRixa(x)?'<span class="rchip rixa">🔪 rixa</span>':ehChapa(x)?'<span class="rchip chapa">🤝 chapa</span>':x.rel<-15?'<span class="rchip torto">😒 torto</span>':'';
function presoRow(x){const C0=CRIMES_P[x.tp];return`<div class="prow" onclick="openSheet(()=>presoSheet('${x.id}'))">${face(presoFace(x),36)}<div class="nb"><b>${esc(x.vulgo)}${x.frente?' 👑':''}${x.doBonde?' 🫂':''}</b><small>${x.faccao?gangTag(x.faccao):'<span class="gtag">sem facção</span>'} ${relChip(x)}${x.isolado>s.month?' · 🔒 castigo':''}</small><small>${sabeCrimeC(x)?`${C0.e} ${C0.n} · ${anosEMeses(x.pena)}`:'❓ não sabe o que ele fez'}</small></div><i class="rbar"><i style="width:${(x.rel+100)/2}%;background:${x.rel<-40?'#ff4d5e':x.rel>=40?'#3ddc84':'#ffb84d'}"></i></i></div>`}
function celaCards(){const cv=conv();if(!cv)return'';const cela=cv.presos.filter(x=>x.naCela),pav=cv.presos.filter(x=>!x.naCela);
 return`<div class="card"><h3>🛏️ ${cv.cela.n.toUpperCase()} · ${cv.cela.lotacao} PRESOS PRA ${cv.cela.vagas} VAGAS</h3><small>Toca num preso pra conversar, dividir o jumbo, jogar, pedir força ou resolver uma treta. Uma vez por mês com cada um.</small>${cela.map(presoRow).join('')}</div>
 <div class="card"><h3>🏢 PAVILHÃO</h3>${pav.map(presoRow).join('')}</div>
 <div class="card"><h3>👮 AGENTES DE PLANTÃO</h3><small>Com agente dá pra desenrolar quase tudo. Mas tem agente que faz relatório: aí é falta grave e processo por corrupção ativa (art. 333).</small>${cv.guardas.map(g=>`<div class="prow" onclick="openSheet(()=>guardaSheet('${g.id}'))">${face(guardaFace(g),36)}<div class="nb"><b>${esc(g.nome)}</b><small>${g.conhece>=1?`${nomeTracoGuardaC(g.traco)}`:'❓ não conhece o jeito dele'}${g.rel>=30?' · 🤝 te trata bem':g.rel<=-20?' · 😠 tá de marcação':''}</small></div></div>`).join('')}</div>`}
function presoSheet(id){const cv=conv(),x=cv&&cv.presos.find(y=>y.id===id);if(!x)return'';const C0=CRIMES_P[x.tp],ja=x.ultimo===s.month||x.isolado>s.month;
 return`<div class="sh-hero" style="--hc:${x.faccao?GANGS[x.faccao].c+'88':'#3a3a48'}">${face(presoFace(x),62)}<div><b>${esc(x.vulgo)}${x.frente?' 👑 frente':''}</b><small>${esc(x.nome)} · ${x.idade} anos · ${x.naCela?'🛏️ tua cela':'🏢 pavilhão'}</small><small>${x.faccao?gangTag(x.faccao):'<span class="gtag">sem facção (seguro)</span>'} ${relChip(x)}</small></div></div>
 <div class="pmr"><span>Relação</span><div class="mbar" style="--c:${x.rel<-40?'#ff4d5e':x.rel>=40?'#3ddc84':'#ffb84d'}"><i style="width:${(x.rel+100)/2}%"></i></div><b>${x.rel}</b></div>
 <div class="ficha">${sabeCrimeC(x)?`<div><span>📜 ${C0.n}</span><b>${C0.hediondo?'hediondo':''}</b></div><div class="mod">${C0.artigo}</div><div><span>⚖️ Pegou</span><b>${anosEMeses(x.pena)}</b></div><div><span>⏳ Já cumpriu</span><b>${anosEMeses(x.cumprido)}</b></div><div class="mod">🗣️ “${esc(x.historia)}”</div>`:'<div class="mod">❓ Tu ainda não sabe o que ele fez nem quanto pegou. Troca uma ideia com ele.</div>'}${sabeJeitoC(x)?`<div><span>🧠 ${nomeTracoC(x.traco)}</span><b></b></div><div class="mod">${descTracoC(x.traco)}</div>`:''}</div>
 <h3 class="sh3">🤝 CONVIVÊNCIA${ja?' · já trocou ideia esse mês':''}</h3><div class="grid-acts" style="grid-template-columns:1fr 1fr">${CONV_D.acoes.map(a=>`<button class="alt tile ${a.id==='briga'||a.id==='dedurar'?'risk':''}" ${ja?'disabled':''} onclick="presoAct('${x.id}','${a.id}')"><span>${a.e}</span><b>${a.n}</b><small>${a.custo?fmt(P(a.custo)):a.min_rel?`relação ${a.min_rel}+`:a.precisa_side?'precisa de facção':a.id==='dedurar'?'vira X9':a.id==='briga'?'falta média':''}</small></button>`).join('')}</div>`}
function guardaSheet(id){const cv=conv(),g=cv&&cv.guardas.find(y=>y.id===id);if(!g)return'';
 return`<div class="sh-hero" style="--hc:#2f3d5a">${face(guardaFace(g),62)}<div><b>${esc(g.nome)}</b><small>Agente penitenciário · ${g.conhece>=1?nomeTracoGuardaC(g.traco):'jeito desconhecido'}</small><small>${g.conhece>=2?descTracoGuardaC(g.traco):'Conversa com ele pra sacar qual é a dele.'}</small></div></div>
 <div class="pmr"><span>Relação</span><div class="mbar" style="--c:#4da3ff"><i style="width:${(g.rel+100)/2}%"></i></div><b>${g.rel}</b></div>
 <div class="btns" style="margin:8px 0">${B('🗣️ Trocar uma palavra',`guardaFala('${g.id}')`,g.ultimo===s.month,'alt')}</div>
 <h3 class="sh3">💸 DESENROLAR COM ELE</h3>${CONV_D.guardas.pedidos.map(q=>{const v=P(precoPedidoC(g,q.id));return A(q.n,fmt(v),B('Pedir',`guardaAct('${g.id}','${q.id}')`,s.cash<v,'alt'))}).join('')}<small>Cada propina aceita é corrupção ativa: vai pra tua ficha com pouca prova. Se o agente fizer relatório, a prova é forte.</small>`}
/** Aplica o resultado da convivência: o que é da prisão no módulo da cadeia, o resto no jogo. */
function fxConv(r,alvoId){const p=s.prison;if(!p)return;const f=Object.assign({},r.fx||{}),cv=p.conv;
 if(f.aviso){p.avisoRev=s.month+f.aviso;delete f.aviso}
 if(f.troca_cela){delete f.troca_cela;const ctx=ctxConv();cv.cela.n=`Cela ${ri(1,24)}`;cv.cela.lotacao=ri(CONV_D.cela.lotacao[0],CONV_D.cela.lotacao[1]);cv.presos=cv.presos.map(x=>x.naCela&&!x.doBonde?gerarPresoC(`p${cv.seq++}`,ctx,true):x);log(`🛏️ Mudou pra ${cv.cela.n}.`)}
 if(f.apaga_falta){delete f.apaga_falta;if((p.faltas||[]).length){p.faltas.shift();p.comport=Math.min(100,(p.comport||0)+25);log('📄 A última falta sumiu do teu prontuário.')}}
 if(f.isola_rival){delete f.isola_rival;const rv=cv.presos.filter(temRixa);rv.forEach(x=>x.isolado=s.month+6);log(rv.length?`🔒 ${rv.map(x=>x.vulgo).join(', ')} foi pro castigo.`:'🔒 Tu não tinha rixa com ninguém. O agente ficou com o dinheiro.')}
 if(f.corrupcao){delete f.corrupcao;addCrime('corrup',{ev:45,tw:1,nota:'tentou subornar agente penitenciário'})}
 const out={fx:{},msg:r.msg||''};aplicarC(p,f,out);fxCadeia(out);
 if(r.luta){const L=r.luta,x=cv.presos.find(y=>y.id===L.alvo);startCombat({title:`👊 Briga com ${L.n} na cela`,allies:false,enemies:[{f:x?presoFace(x):mkFace('pr'+Math.random(),{g:'m'}),n:L.n,hp:L.hp,atk:L.atk,acc:L.acc}],intro:'A cela abriu roda. Os agentes demoram pra chegar.',onWin:()=>{p.prep+=8;if(x)x.rel=Math.max(-100,x.rel-10);log(`👊 Ganhou a briga com ${L.n}. A cela inteira viu.`)},onLose:()=>{p.prep=Math.max(0,p.prep-5);log(`🩸 Apanhou de ${L.n} na cela.`)}});drawEvent()}}
function presoAct(id,a){const cv=conv();if(!cv)return;const r=interagirC(cv,id,a,ctxConv());if(r.erro)return toast(r.erro);fxConv(r,id);save();if(!combat){render();openSheet(()=>presoSheet(id))}}
function guardaAct(id,q){const cv=conv();if(!cv)return;const r=subornarC(cv,id,q,{grana:Math.round(s.cash/(s.infl||1)),mes:s.month});if(r.erro)return toast(r.erro);
 if(r.aceitou){const v=P(r.preco);s.cash=Math.max(0,s.cash-v);delete r.fx.grana;addCrime('corrup',{ev:3,tw:0,nota:'propina pra agente penitenciário'})}fxConv(r);save();render();openSheet(()=>guardaSheet(id))}
function guardaFala(id){const cv=conv();if(!cv)return;const r=conversarGuardaC(cv,id,s.month);if(r.erro)return toast(r.erro);log(`⛓️ ${r.msg}`);save();render();openSheet(()=>guardaSheet(id))}
// a facção que tu escolhe lá dentro muda como os presos te olham
{const _ps=prisonSide;prisonSide=function(g){const p=s.prison;const r=_ps.apply(this,arguments);try{const cv=p&&p.conv;if(cv)cv.presos.forEach(x=>{if(!x.faccao)return;x.rel=Math.max(-100,Math.min(100,x.rel+(x.faccao===g?20:-15)))})}catch(e){}return r}}
// tela da cadeia: cela, pavilhão e agentes entram antes das outras saídas
// revista avisada pelo agente passa batido
{const _ce=cadeiaEvento;cadeiaEvento=function(){const p=s.prison;if(p&&p.avisoRev>s.month&&p.cel&&Math.random()<.5){log('🔦 O agente avisou da revista antes. Tu escondeu o celular a tempo.');return}return _ce.apply(this,arguments)}}
prisonEvent=cadeiaEvento;
/** Todo mês: gente sai e chega, rixa pode estourar, a cela apronta, agente carrasco esculacha. */
function convMes(){const p=s.prison;if(!p)return;const cv=conv(),ctx=ctxConv();const{sairam,chegaram}=mesConvivioC(cv,ctx);
 sairam.filter(x=>x.naCela||x.conhece||temRixa(x)).forEach(x=>log(`🚪 ${x.vulgo} ${x.cumprido>=x.pena?'cumpriu a pena e saiu':'ganhou alvará e saiu'}.`));chegaram.filter(x=>x.naCela).forEach(x=>log(`🆕 Chegou ${x.vulgo} na tua cela.`));
 const r=rixaDoMesC(cv,p.prep,s.month);
 if(r){const R=CONV_D.rixa,chapas=cv.presos.filter(x=>x.naCela&&ehChapa(x));showEvent({title:R.t.replace('{r}',r.vulgo),face:presoFace(r),text:R.txt.replace('{r}',r.vulgo),choices:[
  {t:'👊 Encarar os três',lethal:1,fn:()=>{const mk=n=>({f:mkFace('rx'+Math.random(),{g:'m',acc:['stripes'],brow:1,mo:2}),n,hp:30,atk:[6,13],acc:.55});startCombat({title:`🔪 Emboscada de ${r.vulgo} no banho de sol`,allies:false,enemies:[{f:presoFace(r),n:r.vulgo,hp:38,atk:[7,15],acc:.58},mk('Comparsa'),mk('Comparsa')],onWin:()=>{p.prep+=15;r.rel=Math.min(-20,r.rel+30);log(`🔪 Virou a emboscada de ${r.vulgo}. Agora ele pensa duas vezes.`)},onLose:()=>{s.health=clamp(s.health-15);p.prep=Math.max(0,p.prep-8);log(`🩸 ${r.vulgo} e os comparsas te pegaram feio.`)}})}},
  ...(chapas.length?[{t:`🫂 Chamar ${chapas[0].vulgo} e os chapas`,fn:()=>{if(Math.random()<.7+chapas.length*.08){p.prep+=6;r.rel=Math.min(-20,r.rel+15);chapas.forEach(c=>c.rel=Math.min(100,c.rel+5));log(`🫂 ${chapas.map(c=>c.vulgo).join(' e ')} chegaram junto. ${r.vulgo} recuou.`)}else{s.health=clamp(s.health-10);log('🩸 Teus chapas chegaram tarde. Tomou uns socos.')}}}]:[]),
  {t:'🏃 Correr pra perto do agente',fn:()=>{p.prep=Math.max(0,p.prep-6);log(`🏃 Correu pro agente. ${r.vulgo} ficou rindo.`)}}]});return}
 if(Math.random()<.5){const e=eventoDeCelaC(cv);if(e){const{ev,a,b}=e;showEvent({title:preencherC(ev.t,a,b),face:presoFace(a),text:preencherC(ev.txt,a,b),choices:ev.op.map(o=>({t:preencherC(o.t,a,b)+(o.custo?` (${fmt(P(o.custo))})`:''),disabled:o.custo&&s.cash<P(o.custo),fn:()=>{if(o.rel_a)a.rel=Math.max(-100,Math.min(100,a.rel+o.rel_a));if(o.rel_b)b.rel=Math.max(-100,Math.min(100,b.rel+o.rel_b));
   const op=JSON.parse(JSON.stringify(o).replace(/\{a\}/g,a.vulgo).replace(/\{b\}/g,b.vulgo));const res=resolverC(p,op,Math.random,s.health);fxCadeia(res);
   if(o.briga_a&&Math.random()<(CONV_TR(a.traco)))fxConv({msg:`${a.vulgo} não gostou e partiu pra cima!`,fx:{},luta:{n:a.vulgo,hp:32,atk:[5,12],acc:.55,alvo:a.id}})}}))});return}}
 const carr=cv.guardas.find(g=>g.traco==='carrasco');
 if(carr&&Math.random()<CONV_D.guardas.esculacho)showEvent({title:`🥾 ${carr.nome} te esculachou`,face:guardaFace(carr),text:`Na contagem, ${carr.nome} te mandou ficar de cócoras no sol e chutou tuas coisas. Os outros presos olhando.`,choices:[
  {t:'😶 Aguentar calado',fn:()=>{s.happy=clamp(s.happy-6);p.comport=Math.min(100,(p.comport||0)+2)}},
  {t:'📝 Denunciar na Defensoria',fn:()=>{if(Math.random()<.4){carr.rel-=20;log(`📝 A Defensoria abriu procedimento contra ${carr.nome}. Ele foi trocado de plantão.`);cv.guardas[cv.guardas.indexOf(carr)].traco='tranquilo'}else{carr.rel-=25;p.comport=Math.max(0,(p.comport||0)-8);log(`📝 Não deu em nada. E ${carr.nome} agora tá de marcação contigo.`)}}},
  {t:`💸 Molhar a mão pra ele te deixar em paz (${fmt(P(500))})`,disabled:s.cash<P(500),fn:()=>{s.cash-=P(500);carr.rel+=10;addCrime('corrup',{ev:3,tw:0,nota:'propina pra agente parar de esculachar'});log(`💸 ${carr.nome} pegou o dinheiro e mudou de cela pra esculachar.`)}}]})}
{const _pmV=prisonMonth;prisonMonth=function(quiet){const was=s.prison;const r=_pmV.apply(this,arguments);try{if(s.prison&&s.prison===was&&!quiet)convMes();else if(s.prison&&s.prison===was)mesConvivioC(conv(),ctxConv())}catch(e){console.error(e)}return r}}
if(typeof window!=='undefined')Object.assign(window,{presoSheet,guardaSheet,presoAct,guardaAct,guardaFala});


// ===== v26: correções — gente pra equipe, cadeia em abas, investigação com telas, facção no bonde =====
// --- gente querendo entrar na equipe: o refreshCands da fábrica tinha tomado o nome do da equipe ---
function refreshCrewCands(){const n=5+Math.min(4,Math.floor(s.rep/25))+(s.bups&&s.bups.qg?2:0);s.cands=Array.from({length:n},mkCand)}
rodarQuebrada=function(){if((s.rodM===s.month?s.rodN:0)>=3)return toast('Já rodou a quebrada 3x esse mês');if(s.rodM!==s.month){s.rodM=s.month;s.rodN=0}s.rodN++;refreshCrewCands();log('🔄 Rodou a quebrada atrás de gente nova.');save();render()};
{const _moC=monthly;monthly=function(){const r=_moC.apply(this,arguments);try{if(s&&s.alive){s.cands=(s.cands||[]).filter(()=>Math.random()<.5);while(s.cands.length<4)s.cands.push(mkCand())}}catch(e){console.error(e)}return r}}
{const _mgC=migrate;migrate=function(){const r=_mgC.apply(this,arguments);try{if(s&&(!s.cands||!s.cands.length))refreshCrewCands()}catch(e){}return r}}
{const _ngC=newGame;newGame=function(){const r=_ngC.apply(this,arguments);try{if(s&&!s.cands.length)refreshCrewCands()}catch(e){}return r}}

// --- investigação com telas (data/investigacao.json) ---
for(const k in CRIMES_P)if(CRT[k]&&CRIMES_P[k].por_vitima)CRT[k].base=CRIMES_P[k].base*INV_D.velocidade;
const crimeNome=c=>(CRIMES_P[tipoPenal(c)]||CRT[c.tp]||{n:c.tp}).n;
/** Logo depois de uma treta com morte: o jogador decide o que faz com a arma e com quem viu. */
{const _ecI=endCombat;endCombat=function(r){const c=combat;const antes=new Set(crimes().map(x=>x.id));const res=_ecI.apply(this,arguments);
 try{if(!c||!s||!s.alive||s.prison)return res;const novos=crimes().filter(x=>!antes.has(x.id)&&['hom','pol','mand'].includes(x.tp));if(!novos.length)return res;
  const cr=novos[0],L=INV_D.logo_depois,W=WEAP[s.weapon],arma=s.weapon&&W.mag,v=P(L.pagar_quem_viu.custo),T=CRIMES_P[tipoPenal(cr)],d=dosarP(tipoPenal(cr),circDoCrime(cr));
  showEvent({title:'🗂️ Isso vai dar B.O.',face:myFace(),text:`${cr.k>1?`${cr.k} pessoas morreram`:'Uma pessoa morreu'} na treta (${esc(c.title.replace(/^\S+\s/,''))}). Pra polícia isso é <b>${T.n.toLowerCase()}</b> — ${T.artigo}.<br>Se ligarem a ti hoje: <b>${anosEMeses(d.total)}</b> de pena.${cr.tw?` Tem ${cr.tw} testemunha${cr.tw>1?'s':''}.`:''}<br><small>Agora ninguém sabe que foi tu. A Civil vai investigar todo mês.</small>`,choices:[
   ...(arma?[{t:`🔫 Sumir com a ${W.n} (perde a arma)`,fn:()=>{novos.forEach(x=>{x.ev=Math.max(0,x.ev+L.sumir_arma.ev);x.det=Object.assign(x.det||{},{armaSumiu:1})});log(`🌊 Jogou a ${W.n} no Capibaribe. A perícia vai ter mais trabalho.`);s.weapon=0}}]:[]),
   ...(cr.tw?[{t:`💸 Molhar a mão de quem viu (${fmt(v)})`,disabled:avail()<v,fn:()=>{payAny(v);novos.forEach(x=>{x.tw=0;x.ev=Math.max(0,x.ev+L.pagar_quem_viu.ev)});addCrime(L.pagar_quem_viu.crime,{ev:L.pagar_quem_viu.crime_ev,tw:0,nota:'pagou quem viu a treta'});log('🤐 Quem viu agora não lembra de nada.')}}]:[]),
   {t:'🤐 Deixar quieto'},{t:'📊 Ver minha ficha',fn:()=>{rsub='policia';go('rua')}}]})}catch(e){console.error(e)}return res}}
/** Um evento de investigação no mês (intimação, testemunha, perícia, busca). */
function investigacaoMes(){if(!s||!s.alive||s.prison||Math.random()>=INV_D.chance_evento)return;const C=crimes().filter(c=>['investigado','oculto'].includes(c.st)&&c.ev>=15&&CRIMES_P[tipoPenal(c)]);if(!C.length)return;
 const c=C.sort((a,b)=>b.ev-a.ev)[0],nm=crimeNome(c),onde=PLACES[c.loc]?PLACES[c.loc].n:'?',I=INV_D;const tipos=c.intim?[]:['intimacao'];if(c.tw)tipos.push('testemunha');if(c.det&&c.det.arma&&!c.det.armaSumiu&&s.weapon&&WEAP[s.weapon].n===c.det.arma)tipos.push('pericia');if(c.ev>=I.busca.minimo_ev&&(cnt(s.stash)||(s.arsenal||[]).length))tipos.push('busca');
 if(!tipos.length)return;const t=pick(tipos),mx=x=>{c.ev=Math.max(0,Math.min(99,c.ev+x))};
 if(t==='intimacao'){c.intim=1;const v=P(I.intimacao.advogado.custo);showEvent({title:'📨 Intimação pra depor',face:copFace(),text:`Chegou uma intimação da Polícia Civil: tu tem que depor no inquérito de <b>${nm.toLowerCase()}</b> em ${onde}. Ainda não te acusaram, mas tão juntando peça.<br><small>Provas da polícia: ${Math.round(c.ev)}%</small>`,choices:[
  {t:`👔 Ir com advogado (${fmt(v)})`,disabled:avail()<v,fn:()=>{payAny(v);mx(I.intimacao.advogado.ev);log('👔 Depôs com advogado do lado. Não falou nada que complicasse.')}},
  {t:'🗣️ Ir sozinho e negar tudo',fn:()=>{if(Math.random()<I.intimacao.negar.chance){mx(I.intimacao.negar.ok_ev);log('🗣️ Negou tudo e o delegado não achou furo.')}else{mx(I.intimacao.negar.falha_ev);log('🗣️ Se enrolou no depoimento. O delegado anotou tudo.')}}},
  {t:'🚫 Não ir',fn:()=>{mx(I.intimacao.faltar.ev);s.pol.inv=clamp(s.pol.inv+I.intimacao.faltar.inv);log('🚫 Não foi depor. O delegado não gostou nada.')}}]});return}
 if(t==='testemunha'){const v=P(I.testemunha.comprar.custo);showEvent({title:'👁️ Tem testemunha querendo falar',text:`Uma pessoa que viu o ${nm.toLowerCase()} em ${onde} tá pensando em contar tudo pra Civil. Teus contatos dizem que ela tá com medo.`,choices:[
  {t:`💸 Comprar o silêncio (${fmt(v)})`,disabled:avail()<v,fn:()=>{payAny(v);c.tw=Math.max(0,c.tw-1);mx(I.testemunha.comprar.ev);addCrime(I.testemunha.comprar.crime,{ev:I.testemunha.comprar.crime_ev,tw:0,nota:'pagou testemunha pra calar'});log('💸 A testemunha pegou o dinheiro e mudou de bairro.')}},
  {t:'😠 Mandar um recado pra ela',fn:()=>{c.tw=Math.max(0,c.tw-1);addCrime(I.testemunha.ameacar.crime,{ev:I.testemunha.ameacar.crime_ev,tw:1,nota:'ameaçou testemunha'});if(Math.random()<I.testemunha.ameacar.vira){mx(I.testemunha.ameacar.vira_ev);log('🚨 A testemunha foi direto na delegacia contar da ameaça. Piorou.')}else{mx(I.testemunha.ameacar.ev);log('😠 O recado chegou. Ela não vai falar.')}}},
  {t:'🙏 Deixar ela em paz',fn:()=>{mx(I.testemunha.deixar.ev);c.tw=Math.max(0,c.tw-1);log('👁️ A testemunha depôs na Civil.')}}]});return}
 if(t==='pericia'){const W=WEAP[s.weapon];showEvent({title:'🧪 A perícia tá atrás da arma',text:`O IC (Instituto de Criminalística) achou os estojos do ${nm.toLowerCase()} em ${onde}. Se pegarem tua ${W.n}, o exame de balística liga direto a ti.`,choices:[
  {t:`🌊 Sumir com a ${W.n}`,fn:()=>{mx(I.pericia.sumir.ev);c.det.armaSumiu=1;log(`🌊 Sumiu com a ${W.n}.`);s.weapon=0}},
  {t:'🤞 Arriscar e ficar com ela',fn:()=>{if(Math.random()<I.pericia.arriscar.chance){mx(I.pericia.arriscar.ev);log('🧪 Uma blitz apreendeu tua arma por outra coisa e a balística bateu. Ferrou.')}else log('🤞 Ninguém pegou tua arma. Por enquanto.')}}]});return}
 if(t==='busca'){showEvent({title:'🏠 Busca e apreensão',face:copFace(),text:`Um contato avisou: a Civil pediu mandado de busca na tua casa por causa do ${nm.toLowerCase()}. Pode ser amanhã cedo.`,choices:[
  {t:'📦 Tirar tudo de casa hoje',fn:()=>{s.heat=clamp(s.heat+I.busca.sumir_oleo);mx(I.busca.sumir_ev);log('📦 Esvaziou a casa de madrugada. A busca não achou nada... mas notaram a movimentação.')}},
  {t:'😐 Deixar como tá',fn:()=>{raidEvent()}}]})}}
/** Mandado em aberto: a polícia vem cumprir. */
function mandadoMes(){if(!s||!s.alive||s.prison||!(s.wanted>s.month)||Math.random()>=INV_D.chance_mandado)return;
 showEvent({title:'🚔 A Civil veio cumprir o mandado',face:copFace(),text:`Quatro viaturas pararam na tua rua às 5 da manhã. Tem mandado de prisão contra ti${crimes().some(c=>c.st==='indiciado')?` por ${crimes().filter(c=>c.st==='indiciado').map(crimeNome).slice(0,2).join(' e ').toLowerCase()}`:''}.`,choices:[
  {t:'🙌 Se entregar (o juiz vê com bons olhos)',fn:()=>{s._seEntregou=1;arrest(.9,'mandado de prisão')}},
  {t:`🏃 Pular o muro${car()?' e sair de '+car().n:''}`,fn:()=>{if(Math.random()<.35+carFuga()+s.health/400){s.wanted=s.month+12;s.heat=clamp(s.heat+10);log('🏃 Pulou o muro e sumiu. Continua foragido.')}else{log('🚓 Te pegaram no beco de trás.');arrest(1.1,'fuga do mandado')}}},
  {t:'🔫 Resistir',lethal:1,fn:()=>startCombat({title:'🔫 Resistindo ao mandado',lethal:1,deadly:1,enemies:[cop(),cop(),cop()],onWin:()=>{s.wanted=s.month+18;s.heat=100;log('🔫 Furou o cerco. Agora tu é o mais procurado de Pernambuco.')},onLose:()=>arrest(1.5,'resistência')})}]})}
{const _moI=monthly;monthly=function(){const r=_moI.apply(this,arguments);try{investigacaoMes();if(!queue.some(e=>/Investig|Intimação|testemunha|perícia|Busca/.test(e.title||'')))mandadoMes()}catch(e){console.error(e)}return r}}
// quem se entregou ganha a confissão automática na audiência
{const _jp=julgarP;julgarP=function(modo){if(s._seEntregou){s._seEntregou=0;if(modo==='calado')modo='confessa'}return _jp.call(this,modo)}}
// toda vez que um crime entra na ficha, avisa
{const _ac=addCrime;addCrime=function(tp){const c=_ac.apply(this,arguments);try{if(typeof document!=='undefined'&&s&&!s.prison&&CRIMES_P[tp]&&!['hom','pol','mand'].includes(tp))toast(`🗂️ Na tua ficha: ${CRIMES_P[tp].n}`)}catch(e){}return c}}

// --- cadeia: menos tela comprida, cumprir sem morrer, sem pena antiga no diário ---
let psub='rotina';
function cadeiaSub(k){psub=k;_anim=true;render();if(typeof scrollTo!=='undefined')scrollTo(0,0)}
function cadeiaTopo(p){const cb=classeComportamento(p.comport),cm=p.m+(p.remMeses||0),pena=cm+p.left;
 return`<div class="card prison"><div class="nrow">${face(myFace(),58)}<div class="nb"><b style="font-size:16px">⛓️ ${p.place}</b><small>${p.pav} · Detento nº ${p.num} · regime <b>${p.regime}</b></small><small>Comportamento <b style="color:${cb==='bom'?'#3ddc84':cb==='mau'?'#ff4d5e':'#ffb84d'}">${cb}</b> · Respeito ${Math.round(p.prep)}${p.side?` · ${gangTag(p.side)}`:''}${p.irmao?' · ⛪ irmão':''}</small></div></div>
 <div class="prog"><i style="width:${Math.min(100,cm/Math.max(1,pena)*100)}%"></i></div><small>Falta <b>${anosEMeses(p.left)}</b> · cumpriu ${anosEMeses(p.m)} + ${anosEMeses(p.remMeses||0)} remidos</small></div>
 <div class="rseg rseg4">${[['rotina','📅','Rotina'],['cela','🛏️','Cela'],['agentes','👮','Agentes'],['processo','⚖️','Processo']].map(([k,e,t])=>`<button class="${psub===k?'on':''}" onclick="cadeiaSub('${k}')">${e}<small>${t}</small></button>`).join('')}</div>`}
function cadeiaRotina(p){const ats=atividadesC(p,ctxCadeia()),E=(s.jornais||[])[0];
 return`<div class="card"><h3>🕐 ESSE MÊS · ${'●'.repeat(p.turnos||0)}${'○'.repeat(Math.max(0,REGRAS_C.turnos_mes-(p.turnos||0)))} ${p.turnos||0} turno(s)</h3><div class="grid-acts">${ats.map(a=>{const feita=(p.feitas||[]).includes(a.id),dis=feita||!(p.turnos>0);return`<button class="alt tile ${feita?'done':''}" ${dis?'disabled':''} onclick="cadeiaAt('${a.id}')"><span>${a.e}</span><b>${a.n}</b><small>${a.d}</small></button>`}).join('')}</div>
 <small>3 dias trabalhados = 1 de pena (LEP art. 126). Livro vale 4 dias (${p.livros||0}/12 esse ano). Conversar com os presos não gasta turno: vai na aba 🛏️ Cela.</small>
 <div class="row" style="margin-top:12px">${B('⏭️ Passar o mês',"prisonAct('passar')")}${B('⏩ Cumprir o resto',"prisonAct('cumprir')",0,'alt')}</div></div>
 ${E&&E.materias[0]?`<div class="card jornal"><div class="jtopo"><span class="jao">TV DO PAVILHÃO</span><b>${JORNAL_D.programa.toUpperCase()}</b></div><div class="jmat"><span class="jselo jc-${E.materias[0].cat}">${E.materias[0].selo}</span><b>${esc(E.materias[0].manchete)}</b></div></div>`:''}
 <div class="card log"><h3>📰 ÚLTIMAS</h3>${s.log.slice(0,8).map(l=>`<div>${l.t}</div>`).join('')}</div>`}
function cadeiaCela(p){const cv=conv();const cela=cv.presos.filter(x=>x.naCela),pav=cv.presos.filter(x=>!x.naCela);
 let h=`<div class="card"><h3>🛏️ ${cv.cela.n.toUpperCase()} · ${cv.cela.lotacao} PRESOS PRA ${cv.cela.vagas} VAGAS</h3><small>Toca num preso pra conversar, dividir o jumbo, jogar, pedir força ou resolver uma treta. Uma vez por mês com cada um; não gasta turno.</small>${cela.map(presoRow).join('')}</div><div class="card"><h3>🏢 PAVILHÃO</h3>${pav.map(presoRow).join('')}</div>`;
 if(!p.side&&!p.irmao)h+=`<div class="card"><h3>🏴 FACÇÃO NA CADEIA</h3><small>As facções aqui dentro são as mesmas da rua. Fechar com uma dá proteção e libera os corres, mas as outras ficam de olho.</small><div class="btns">${liveGangs().map(g=>B(`${GANGS[g].s} · ${GANGS[g].boss}`,`prisonSide('${g}')`,0,'alt')).join('')}</div></div>`;
 return h}
function cadeiaAgentes(p){const cv=conv();return`<div class="card"><h3>👮 AGENTES DE PLANTÃO</h3><small>Com agente dá pra desenrolar quase tudo. Mas tem agente que faz relatório: aí é falta grave e processo por corrupção ativa (art. 333).</small>${cv.guardas.map(g=>`<div class="prow" onclick="openSheet(()=>guardaSheet('${g.id}'))">${face(guardaFace(g),36)}<div class="nb"><b>${esc(g.nome)}</b><small>${g.conhece>=1?nomeTracoGuardaC(g.traco):'❓ não conhece o jeito dele'}${g.rel>=30?' · 🤝 te trata bem':g.rel<=-20?' · 😠 tá de marcação':''}</small></div></div>`).join('')}</div>
 <div class="card"><h3>🔓 OUTRAS SAÍDAS</h3>${A('⚖️ Habeas corpus',`${fmt(P(25000))} · 1x a cada 3 meses`,B('Tentar',"prisonOut('hc')",(p.hcM||-9)>p.m-3||avail()<P(25000),'alt'))}${A('📱 Celular na cela',p.cel?'✅ Bocas rendem quase normal · risco na revista':`${fmt(P(2500))} · é falta grave se acharem`,p.cel?'':B('Arrumar',"prisonOut('cel')",avail()<P(2500),'alt'))}${A('🛏️ Regalias',p.vip?`✅ ${fmt(P(3000))}/mês`:`${fmt(P(3000))}/mês · +saúde, +humor`,B(p.vip?'Cortar':'Pagar',"prisonOut('vip')",0,'alt'))}${A('🐀 Delação premiada','-60% de pena, mas vira X9',B('Ver',"prisonOut('delacao')",s.x9,'alt'))}${A('🔑 Comprar a fuga',`${fmt(P(100000))} · 55% · foragido`,B('Ver',"prisonOut('fuga')",avail()<P(100000),'red'))}</div>`}
function cadeiaProcesso(p){const cb=classeComportamento(p.comport),fp=faltaPraProgredirC(p),fl=faltaPraLivramentoC(p),F=facs().find(f=>f.proc===p.fac);
 return`<div class="card"><h3>⚖️ TUA PENA</h3><div class="ficha"><div><span>Pena total</span><b>${anosEMeses(p.m+(p.remMeses||0)+p.left)}</b></div><div><span>Remição acumulada</span><b>${anosEMeses(p.remMeses||0)} + ${p.remDias||0} dias</b></div><div><span>🔓 Progressão ${p.regime==='fechado'?'pro semiaberto':'pro aberto'}</span><b>${fp?`em ${anosEMeses(fp)}`:cb==='bom'?'✅ já pode':'precisa comportamento bom'}</b></div><div><span>🕊️ Livramento condicional</span><b>${fl==null?'sem direito':fl?`em ${anosEMeses(fl)}`:'✅ já pode'}</b></div>${p.divida?`<div class="mod">💸 Tu deve ${fmt(P(p.divida))} no pavilhão (10% de juros por mês).</div>`:''}${(p.faltas||[]).slice(0,3).map(f=>`<div class="mod">🚨 Falta grave: ${esc(f.t)} (há ${p.m-f.m} meses)</div>`).join('')}</div>
 <div class="btns" style="margin-top:6px">${B('🔓 Pedir progressão',"cadeiaPede('prog')",!podeProgredirC(p))}${B('🕊️ Pedir livramento',"cadeiaPede('liv')",!podeLivramentoC(p),'alt')}</div></div>
 ${F?`<div class="card"><h3>🔨 TUA SENTENÇA</h3><small>${F.vara} · Processo ${F.proc}</small>${F.itens.map(i=>`<div class="vit">${i.e} ${esc(i.r)} — <b>${anosEMeses(i.meses)}</b><br><small>${i.art}</small></div>`).join('')}${(F.abs||[]).map(a=>`<div class="vit">✅ Absolvido: ${esc(a)}</div>`).join('')}</div>`:''}
 ${s.bocas.length?`<div class="card"><h3>🏪 SUAS BOCAS LÁ FORA</h3>${s.bocas.map(b=>A(`🏪 ${PLACES[b.i].n}`,`📦 ${cnt(b.stock)} un. · último mês ${fmt(b.last.net||0)}`)).join('')}<small>A equipe segue vendendo, mas mais devagar.</small></div>`:''}`}
tabCadeia=function(){const p=s.prison;completarCadeia(p,s.month);conv();const body={rotina:cadeiaRotina,cela:cadeiaCela,agentes:cadeiaAgentes,processo:cadeiaProcesso}[psub]||cadeiaRotina;return cadeiaTopo(p)+body(p)};
// cumprir o resto sem deixar a saúde zerar: malha quando tá fraco, come na cantina, e para se ficar mal
{const _paC=prisonAct;prisonAct=function(a){if(a!=='cumprir'||!s.prison)return _paC.apply(this,arguments);let g=0;
 while(s.prison&&s.alive&&g++<480){const p=s.prison;completarCadeia(p,s.month);const ordem=s.health<70?['malhar','oficina','escola','cantina']:['oficina','escola','malhar','leitura'];
  for(const id of ordem){if((p.turnos||0)<=0)break;const r=fazerAtividade(p,id,ctxCadeia(),Math.random,s.health);if(!r.erro){const f=r.fx||{};if(f.grana>0)s.cash+=P(f.grana);else if(f.grana<0)s.cash=Math.max(0,s.cash-P(-f.grana));if(f.saude)s.health=clamp(s.health+f.saude);if(f.humor)s.happy=clamp(s.happy+f.humor);if(f.eja)fxCadeia({fx:{eja:1}})}}
  if(podeProgredirC(p)&&p.regime==='fechado'&&Math.random()<.8){progredirC(p);log('🔓 Progrediu pro semiaberto.')}else if(podeLivramentoC(p)||(p.regime==='semiaberto'&&podeProgredirC(p))){s.cond=s.month+p.left;log(`🔓 Saiu em ${p.regime==='semiaberto'?'regime aberto':'livramento condicional'}. Termina a pena em liberdade.`);release();break}
  prisonMonth(true);if(s.prison&&s.health<15){log('🤒 Parou de contar os dias: tu tá fraco demais. Te cuida antes de seguir.');toast('🤒 Saúde baixa: cuida de ti antes');break}}
 save();render()}}
if(typeof window!=='undefined')Object.assign(window,{cadeiaSub});

// --- membros da hierarquia da facção: chamar pra equipe e pra ação ---
const armaDoPosto=r=>r>=5?17:r>=3?9:r>=2?5:4;
/** Um parceiro da facção como soldado da tua equipe (mesmo formato dos outros). */
function fnComoSoldado(n,temp){return{id:(temp?'tf':'m')+(temp?n.id:s.uid++),n:n.n,face:n.face,role:'soldado',loc:temp?'temp':'escolta',loy:Math.max(40,n.rel),skill:Math.min(5,1+Math.ceil(n.r/1.5)),aim:5+Math.floor(n.r/2),str:5+Math.floor(n.r/3),m:0,age:n.age,w:armaDoPosto(n.r),v:n.r>=3?1:0,kits:1,hp:100,kills:0,fights:0,fn:n.id,tmpFn:temp?n.id:undefined}}
function fnTrazer(id){const n=fnBy(id);if(!n)return;if(n.r>(s.rank||0))return toast('Quem tá acima de ti na hierarquia não trabalha pra ti');if(n.rel<60)return toast(`Precisa de relação 60+ com ${n.n.split(' ')[0]}`);if(s.crew.length>=crewMax())return toast(`Limite de ${crewMax()} na equipe. Ganhe respeito.`);
 s.crew.push(fnComoSoldado(n,false));s.fnpc=s.fnpc.filter(x=>x!==n);log(`🏴 ${n.n} saiu do corre da facção e veio pra tua equipe.`);sheetFn=null;save();render()}
{const _fs=fnSheet;fnSheet=function(id){const h=_fs.apply(this,arguments);try{const n=fnBy(id);if(!n)return h;const pode=n.r<=(s.rank||0);return h+`<h3 class="sh3">🛡️ TRAZER PRA TUA EQUIPE</h3><small>${pode?`Com relação 60+, ${n.g==='f'?'ela':'ele'} pode vir trabalhar contigo (vem com ${WEAP[armaDoPosto(n.r)].n}). Pra levar numa ação sem trazer pra equipe, chama na tela do bonde ao atacar um quarteirão.`:'Tá acima de ti na hierarquia: não trabalha pra ti. Mas topa ir numa ação junto se a relação for boa.'}</small><div class="btns">${B('🛡️ Chamar pra equipe',`fnTrazer('${id}')`,!pode||n.rel<60||s.crew.length>=crewMax())}</div>`}catch(e){return h}}}
// na tela do bonde: parceiros da facção (relação 40+) podem ir junto na ação
{const _bsF=bondeSheet;bondeSheet=function(){let h=_bsF.apply(this,arguments);try{if(!s.member||!_gp)return h;fnInit();_gp.fsel=_gp.fsel||[];const L=(s.fnpc||[]).filter(n=>n.rel>=40);
 const sec=`<h3 class="sh3">🏴 PARCEIROS DA ${GANGS[s.member].s} · ${_gp.fsel.length}/3</h3><small>Gente da hierarquia com relação 40+ topa ir junto. Se cair, a facção perde o parceiro.</small>${L.length?L.map(n=>{const on=_gp.fsel.includes(n.id),R=CRANK[n.r];return`<div class="brow2 ${on?'on':''}">${face(n.face,38)}<div class="nb"><b>${esc(n.n)}</b><small>${n.func==='cont'?R.nc:R.n} · 🤝 ${n.rel} · leva ${WEAP[armaDoPosto(n.r)].e} ${WEAP[armaDoPosto(n.r)].n}</small></div>${B(on?'✅ Vai':'➕ Chamar',`bondeFn('${n.id}')`,!on&&_gp.fsel.length>=3,on?'':'alt')}</div>`}).join(''):'<small style="display:block">Ninguém da facção com relação 40+ ainda. Troca ideia e faz corre junto com eles.</small>'}`;
 const anc='<div class="btns" style="margin-top:10px">';const k=h.lastIndexOf(anc);return k>=0?h.slice(0,k)+sec+h.slice(k):h+sec}catch(e){console.error(e);return h}}}
function bondeFn(id){if(!_gp)return;_gp.fsel=_gp.fsel||[];const k=_gp.fsel.indexOf(id);if(k>=0)_gp.fsel.splice(k,1);else if(_gp.fsel.length<3)_gp.fsel.push(id);drawEvent()}
{const _bi=bondeIr;bondeIr=function(){try{if(_gp&&_gp.fsel&&_gp.fsel.length&&s.member){const tmp=_gp.fsel.map(fnBy).filter(Boolean).map(n=>fnComoSoldado(n,true));tmp.forEach(t=>s.crew.push(t));_gp.sel=[..._gp.sel,...tmp.map(t=>t.id)]}}catch(e){console.error(e)}return _bi.apply(this,arguments)}}
// depois da treta, os parceiros da facção voltam pro corre deles (ou caíram)
{const _ecF=endCombat;endCombat=function(){const c=combat;const tmps=s?s.crew.filter(m=>m.tmpFn):[];const ids=tmps.map(t=>t.tmpFn);const res=_ecF.apply(this,arguments);
 try{if(ids.length){const vivos=new Set(s.crew.filter(m=>m.tmpFn).map(m=>m.tmpFn));s.crew=s.crew.filter(m=>!m.tmpFn);if(_gp)_gp.sel=(_gp.sel||[]).filter(x=>!/^tf/.test(x)),_gp.fsel=[];
  ids.forEach(id=>{const n=fnBy(id);if(!n)return;if(vivos.has(id)){n.rel=clamp(n.rel+6);(n.mem=n.mem||[]).unshift('fomos numa ação juntos')}else{const t=tmps.find(x=>x.tmpFn===id);if(t&&t.w)takeOne(s.arsenal,t.w);s.fnpc=s.fnpc.filter(x=>x!==n);log(`🕊️ ${n.n}, da ${GANGS[s.member]?GANGS[s.member].s:'facção'}, caiu na ação.`);if(s.member)s.gangRel[s.member]=clamp(s.gangRel[s.member]-5,-100)}})}}catch(e){console.error(e)}return res}}
if(typeof window!=='undefined')Object.assign(window,{fnTrazer,bondeFn,refreshCrewCands,bondeIr,julgarP});

// preço de mercado das armas e coletes (data/armas_mercado.json), depois de todas as armas existirem
WEAP.forEach(w=>{const m=ARMAS_M[w.n];if(m){w.c=m.preco;w.rep=0}});
VESTS.forEach(v=>{const m=COLETES_M[v.n];if(m){v.c=m.preco;v.rep=0}});

// ---------- ponte para os onclick do HTML ----------
// The page's markup calls the game from inline handlers (onclick="go('vida')", oninput="selName=..."),
// which run in the global scope. A module's names are not global, so each name a handler can
// reach is put on window as a live getter/setter: reads and writes go to the module's binding.
// Shrinks as the handlers move to addEventListener.
{const B={KEY:[()=>KEY],MESES:[()=>MESES],s:[()=>s,v=>{s=v}],sheetFn:[()=>sheetFn,v=>{sheetFn=v}],gsub:[()=>gsub,v=>{gsub=v}],_anim:[()=>_anim,v=>{_anim=v}],selName:[()=>selName,v=>{selName=v}],selFace:[()=>selFace,v=>{selFace=v}],faceOpts:[()=>faceOpts,v=>{faceOpts=v}],$:[()=>$],ri:[()=>ri],pick:[()=>pick],P:[()=>P],prod:[()=>prod],val:[()=>val],car:[()=>car],cap:[()=>cap],toast:[()=>toast,v=>{toast=v}],log:[()=>log,v=>{log=v}],A:[()=>A],B:[()=>B],famBy:[()=>famBy],famAct:[()=>famAct,v=>{famAct=v}],crushAct:[()=>crushAct,v=>{crushAct=v}],parAct:[()=>parAct,v=>{parAct=v}],npcAct:[()=>npcAct,v=>{npcAct=v}],rel:[()=>rel],batizar:[()=>batizar,v=>{batizar=v}],toCasa:[()=>toCasa,v=>{toCasa=v}],toMochila:[()=>toMochila,v=>{toMochila=v}],allToCasa:[()=>allToCasa,v=>{allToCasa=v}],allToMochila:[()=>allToMochila,v=>{allToMochila=v}],zapAct:[()=>zapAct,v=>{zapAct=v}],deliver:[()=>deliver,v=>{deliver=v}],depToMochila:[()=>depToMochila,v=>{depToMochila=v}],depToCasa:[()=>depToCasa,v=>{depToCasa=v}],allDepToMochila:[()=>allDepToMochila,v=>{allDepToMochila=v}],escolta:[()=>escolta],crewAct:[()=>crewAct,v=>{crewAct=v}],moveTo:[()=>moveTo,v=>{moveTo=v}],memberSheet:[()=>memberSheet,v=>{memberSheet=v}],openBoca:[()=>openBoca,v=>{openBoca=v}],bocaUp:[()=>bocaUp,v=>{bocaUp=v}],supplyBoca:[()=>supplyBoca,v=>{supplyBoca=v}],collectBoca:[()=>collectBoca,v=>{collectBoca=v}],setPrice:[()=>setPrice,v=>{setPrice=v}],closeBoca:[()=>closeBoca,v=>{closeBoca=v}],bocaSheet:[()=>bocaSheet,v=>{bocaSheet=v}],encBuy:[()=>encBuy,v=>{encBuy=v}],encSheet:[()=>encSheet,v=>{encSheet=v}],hospital:[()=>hospital,v=>{hospital=v}],renda:[()=>renda],loanPessoal:[()=>loanPessoal,v=>{loanPessoal=v}],quitar:[()=>quitar,v=>{quitar=v}],buyCar:[()=>buyCar,v=>{buyCar=v}],sellCar:[()=>sellCar,v=>{sellCar=v}],useCar:[()=>useCar,v=>{useCar=v}],toggleSeg:[()=>toggleSeg,v=>{toggleSeg=v}],moveHouse:[()=>moveHouse,v=>{moveHouse=v}],backHome:[()=>backHome,v=>{backHome=v}],buyFront:[()=>buyFront,v=>{buyFront=v}],CONCURSOS:[()=>CONCURSOS],trancar:[()=>trancar,v=>{trancar=v}],oab:[()=>oab,v=>{oab=v}],applyJob:[()=>applyJob,v=>{applyJob=v}],workAct:[()=>workAct,v=>{workAct=v}],operacao:[()=>operacao,v=>{operacao=v}],prisonAct:[()=>prisonAct,v=>{prisonAct=v}],prisonSide:[()=>prisonSide,v=>{prisonSide=v}],cop:[()=>cop],power:[()=>power,v=>{power=v}],chance:[()=>chance],openSheet:[()=>openSheet,v=>{openSheet=v}],closeSheet:[()=>closeSheet,v=>{closeSheet=v}],drawEvent:[()=>drawEvent,v=>{drawEvent=v}],choose:[()=>choose,v=>{choose=v}],newGame:[()=>newGame,v=>{newGame=v}],timeMenu:[()=>timeMenu,v=>{timeMenu=v}],buyWeapon:[()=>buyWeapon,v=>{buyWeapon=v}],equipWeapon:[()=>equipWeapon,v=>{equipWeapon=v}],sellWeapon:[()=>sellWeapon,v=>{sellWeapon=v}],giveW:[()=>giveW,v=>{giveW=v}],takeW:[()=>takeW,v=>{takeW=v}],giveV:[()=>giveV,v=>{giveV=v}],takeV:[()=>takeV,v=>{takeV=v}],giveKit:[()=>giveKit,v=>{giveKit=v}],equipVest:[()=>equipVest,v=>{equipVest=v}],buyBag:[()=>buyBag,v=>{buyBag=v}],buyBup:[()=>buyBup,v=>{buyBup=v}],buyVest:[()=>buyVest,v=>{buyVest=v}],buyGran:[()=>buyGran,v=>{buyGran=v}],upTL:[()=>upTL,v=>{upTL=v}],askJoin:[()=>askJoin,v=>{askJoin=v}],leaveGang:[()=>leaveGang,v=>{leaveGang=v}],reuniao:[()=>reuniao,v=>{reuniao=v}],gangAct:[()=>gangAct,v=>{gangAct=v}],createBonde:[()=>createBonde,v=>{createBonde=v}],renameBonde:[()=>renameBonde,v=>{renameBonde=v}],invade:[()=>invade,v=>{invade=v}],raidRival:[()=>raidRival,v=>{raidRival=v}],bossFight:[()=>bossFight,v=>{bossFight=v}],retire:[()=>retire,v=>{retire=v}],doMission:[()=>doMission,v=>{doMission=v}],doLife:[()=>doLife,v=>{doLife=v}],sumir:[()=>sumir,v=>{sumir=v}],openQty:[()=>openQty,v=>{openQty=v}],bar:[()=>bar,v=>{bar=v}],bairroSheet:[()=>bairroSheet,v=>{bairroSheet=v}],confirmReset:[()=>confirmReset,v=>{confirmReset=v}],genFaceOpts:[()=>genFaceOpts,v=>{genFaceOpts=v}],renderStart:[()=>renderStart,v=>{renderStart=v}],title:[()=>title,v=>{title=v}],go:[()=>go,v=>{go=v}],affProposal:[()=>affProposal,v=>{affProposal=v}],leaveAff:[()=>leaveAff,v=>{leaveAff=v}],affCons:[()=>affCons,v=>{affCons=v}],corre:[()=>corre,v=>{corre=v}],raidPick:[()=>raidPick,v=>{raidPick=v}],invChoices:[()=>invChoices,v=>{invChoices=v}],thChoices:[()=>thChoices,v=>{thChoices=v}],correria:[()=>correria,v=>{correria=v}],payDeal:[()=>payDeal,v=>{payDeal=v}],doFMis:[()=>doFMis,v=>{doFMis=v}],plantao:[()=>plantao,v=>{plantao=v}],setFunc:[()=>setFunc,v=>{setFunc=v}],joinAs:[()=>joinAs,v=>{joinAs=v}],goTo:[()=>goTo,v=>{goTo=v}],spot:[()=>spot,v=>{spot=v}],enroll:[()=>enroll,v=>{enroll=v}],fazerEnem:[()=>fazerEnem,v=>{fazerEnem=v}],enrollSheet:[()=>enrollSheet,v=>{enrollSheet=v}],invTab:[()=>invTab,v=>{invTab=v}],slot:[()=>slot,v=>{slot=v}],estoqueSheet:[()=>estoqueSheet,v=>{estoqueSheet=v}],itemSheet:[()=>itemSheet,v=>{itemSheet=v}],buyProp:[()=>buyProp,v=>{buyProp=v}],sellProp:[()=>sellProp,v=>{sellProp=v}],fichaAct:[()=>fichaAct,v=>{fichaAct=v}],prisonOut:[()=>prisonOut,v=>{prisonOut=v}],buyHup:[()=>buyHup,v=>{buyHup=v}],rodarQuebrada:[()=>rodarQuebrada,v=>{rodarQuebrada=v}],hireCand:[()=>hireCand,v=>{hireCand=v}],st:[()=>st],hireSheet:[()=>hireSheet,v=>{hireSheet=v}],gar:[()=>gar],dominar:[()=>dominar,v=>{dominar=v}],patrulha:[()=>patrulha,v=>{patrulha=v}],fab:[()=>fab],labHire:[()=>labHire,v=>{labHire=v}],labFire:[()=>labFire,v=>{labFire=v}],buildLab:[()=>buildLab,v=>{buildLab=v}],segLab:[()=>segLab,v=>{segLab=v}],setLabP:[()=>setLabP,v=>{setLabP=v}],toggleLab:[()=>toggleLab,v=>{toggleLab=v}],acceptCt:[()=>acceptCt,v=>{acceptCt=v}],cancelCt:[()=>cancelCt,v=>{cancelCt=v}],setRota:[()=>setRota,v=>{setRota=v}],autoRota:[()=>autoRota,v=>{autoRota=v}],logistica:[()=>logistica,v=>{logistica=v}],buyFrota:[()=>buyFrota,v=>{buyFrota=v}],turno:[()=>turno,v=>{turno=v}],buyLaranja:[()=>buyLaranja,v=>{buyLaranja=v}],buyEmp:[()=>buyEmp,v=>{buyEmp=v}],carMod:[()=>carMod,v=>{carMod=v}],rsub:[()=>rsub,v=>{rsub=v}],moveSheet:[()=>moveSheet,v=>{moveSheet=v}],doLavar:[()=>doLavar,v=>{doLavar=v}],lavSheet:[()=>lavSheet,v=>{lavSheet=v}],mLayer:[()=>mLayer,v=>{mLayer=v}],mSel:[()=>mSel,v=>{mSel=v}],mapRefresh:[()=>mapRefresh,v=>{mapRefresh=v}],openBairro:[()=>openBairro,v=>{openBairro=v}],deposit:[()=>deposit,v=>{deposit=v}],withdraw:[()=>withdraw,v=>{withdraw=v}],newCx:[()=>newCx,v=>{newCx=v}],cxIn:[()=>cxIn,v=>{cxIn=v}],cxOut:[()=>cxOut,v=>{cxOut=v}],cxDel:[()=>cxDel,v=>{cxDel=v}],toggleCard:[()=>toggleCard,v=>{toggleCard=v}],loanConsig:[()=>loanConsig,v=>{loanConsig=v}],loanEmp:[()=>loanEmp,v=>{loanEmp=v}],dsub:[()=>dsub,v=>{dsub=v}],dfil:[()=>dfil,v=>{dfil=v}],perk:[()=>perk],porteStart:[()=>porteStart,v=>{porteStart=v}],ao:[()=>ao],talkPartner:[()=>talkPartner,v=>{talkPartner=v}],revealCrime:[()=>revealCrime,v=>{revealCrime=v}],parDo:[()=>parDo,v=>{parDo=v}],proposal:[()=>proposal,v=>{proposal=v}],wedding:[()=>wedding,v=>{wedding=v}],tryBaby:[()=>tryBaby,v=>{tryBaby=v}],breakUp:[()=>breakUp,v=>{breakUp=v}],kidDo:[()=>kidDo,v=>{kidDo=v}],talkFam:[()=>talkFam,v=>{talkFam=v}],crushMsg:[()=>crushMsg,v=>{crushMsg=v}],life:[()=>life],joinCrewFrom:[()=>joinCrewFrom,v=>{joinCrewFrom=v}],newAmante:[()=>newAmante,v=>{newAmante=v}],amDo:[()=>amDo,v=>{amDo=v}],spyPhone:[()=>spyPhone,v=>{spyPhone=v}],cplDo:[()=>cplDo,v=>{cplDo=v}],meanDo:[()=>meanDo,v=>{meanDo=v}],doRole:[()=>doRole,v=>{doRole=v}],roleAct:[()=>roleAct,v=>{roleAct=v}],personSheet:[()=>personSheet,v=>{personSheet=v}],frDo:[()=>frDo,v=>{frDo=v}],vsub2:[()=>vsub2,v=>{vsub2=v}],showEvent:[()=>showEvent,v=>{showEvent=v}],setModo:[()=>setModo,v=>{setModo=v}],estudar:[()=>estudar,v=>{estudar=v}],copAct:[()=>copAct,v=>{copAct=v}],medAct:[()=>medAct,v=>{medAct=v}],downloadSave:[()=>downloadSave,v=>{downloadSave=v}],save:[()=>save,v=>{save=v}],cloudPut:[()=>cloudPut,v=>{cloudPut=v}],cloudLoad:[()=>cloudLoad,v=>{cloudLoad=v}],importCode:[()=>importCode,v=>{importCode=v}],importFile:[()=>importFile,v=>{importFile=v}],copyCode:[()=>copyCode,v=>{copyCode=v}],saveSheet:[()=>saveSheet,v=>{saveSheet=v}],toggleSnd:[()=>toggleSnd,v=>{toggleSnd=v}],setTgt:[()=>setTgt,v=>{setTgt=v}],cAct:[()=>cAct,v=>{cAct=v}],corre2:[()=>corre2,v=>{corre2=v}],casBet:[()=>casBet,v=>{casBet=v}],fnAct:[()=>fnAct,v=>{fnAct=v}],fnSheet:[()=>fnSheet,v=>{fnSheet=v}],tomarComando:[()=>tomarComando,v=>{tomarComando=v}],fAct:[()=>fAct,v=>{fAct=v}],fCarga:[()=>fCarga,v=>{fCarga=v}],patraoAct:[()=>patraoAct,v=>{patraoAct=v}],tsub:[()=>tsub,v=>{tsub=v}],vcat:[()=>vcat,v=>{vcat=v}],mateSheet:[()=>mateSheet,v=>{mateSheet=v}],mateAct:[()=>mateAct,v=>{mateAct=v}],spAct:[()=>spAct,v=>{spAct=v}],fazerProva:[()=>fazerProva,v=>{fazerProva=v}],chatSheet:[()=>chatSheet,v=>{chatSheet=v}],chatSend:[()=>chatSend,v=>{chatSend=v}],talkSheet:[()=>talkSheet,v=>{talkSheet=v}],crAct:[()=>crAct,v=>{crAct=v}],bandido:[()=>bandido],hurtAct:[()=>hurtAct,v=>{hurtAct=v}],zsub:[()=>zsub,v=>{zsub=v}],zfil:[()=>zfil,v=>{zfil=v}],groupSheet:[()=>groupSheet,v=>{groupSheet=v}],groupSend:[()=>groupSend,v=>{groupSend=v}],AGORA:[()=>AGORA],REA:[()=>REA],bubble:[()=>bubble,v=>{bubble=v}],intimo:[()=>intimo,v=>{intimo=v}],amorMenu:[()=>amorMenu,v=>{amorMenu=v}],setForn:[()=>setForn,v=>{setForn=v}],refreshCands:[()=>refreshCands,v=>{refreshCands=v}],hireStaff:[()=>hireStaff,v=>{hireStaff=v}],fireStaff:[()=>fireStaff,v=>{fireStaff=v}],staffAct:[()=>staffAct,v=>{staffAct=v}],staffSheet:[()=>staffSheet,v=>{staffSheet=v}],rvAct:[()=>rvAct,v=>{rvAct=v}],rvSheet:[()=>rvSheet,v=>{rvSheet=v}],acceptExp:[()=>acceptExp,v=>{acceptExp=v}],sellFab:[()=>sellFab,v=>{sellFab=v}],upLab:[()=>upLab,v=>{upLab=v}],upMod:[()=>upMod,v=>{upMod=v}],fabUp:[()=>fabUp,v=>{fabUp=v}],fabTierUp:[()=>fabTierUp,v=>{fabTierUp=v}],fsub:[()=>fsub,v=>{fsub=v}],buyBem:[()=>buyBem,v=>{buyBem=v}],sellBem:[()=>sellBem,v=>{sellBem=v}],STATUS:[()=>STATUS],ivIn:[()=>ivIn,v=>{ivIn=v}],ivOut:[()=>ivOut,v=>{ivOut=v}],stkBuy:[()=>stkBuy,v=>{stkBuy=v}],stkSell:[()=>stkSell,v=>{stkSell=v}],spark:[()=>spark],anjoIn:[()=>anjoIn,v=>{anjoIn=v}],empSet:[()=>empSet,v=>{empSet=v}],empSheet:[()=>empSheet,v=>{empSheet=v}],doLav:[()=>doLav,v=>{doLav=v}],lavar:[()=>lavar,v=>{lavar=v}],lavSheet2:[()=>lavSheet2,v=>{lavSheet2=v}],ctHire:[()=>ctHire,v=>{ctHire=v}],ctW:[()=>ctW],ctAct:[()=>ctAct,v=>{ctAct=v}],ctSheet:[()=>ctSheet,v=>{ctSheet=v}],render:[()=>render,v=>{render=v}],bars:[()=>bars,v=>{bars=v}],h2:[()=>h2],RH:[()=>RH],face:[()=>face,v=>{face=v}],mh:[()=>mh],mapZoom:[()=>mapZoom,v=>{mapZoom=v}],mapCenter:[()=>mapCenter,v=>{mapCenter=v}],mapReset:[()=>mapReset,v=>{mapReset=v}],cartPut:[()=>cartPut,v=>{cartPut=v}],cartGet:[()=>cartGet,v=>{cartGet=v}],cartAsk:[()=>cartAsk,v=>{cartAsk=v}],cartPerf:[()=>cartPerf,v=>{cartPerf=v}],selSur:[()=>selSur,v=>{selSur=v}],rollName:[()=>rollName,v=>{rollName=v}],rollSur:[()=>rollSur,v=>{rollSur=v}],rollPlace:[()=>rollPlace,v=>{rollPlace=v}]};
 for(const k in B){const[g,s]=B[k];Object.defineProperty(window,k,{configurable:true,get:g,set:s||(()=>{throw new TypeError('Assignment to constant variable '+k)})})}}
