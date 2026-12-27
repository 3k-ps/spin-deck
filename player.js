'use strict';
/* Player: rádio ao vivo pelo relógio. Cada estação tem uma programação fixa (duas músicas, um comercial…) e o
   relógio diz em que ponto dela a rádio está: quem abre a página ou troca de estação entra no meio do que está no ar.
   Só a faixa atual e a próxima são carregadas. Avisa a tela pela função `aviso`. */
const Player=(()=>{
 /* as músicas já trazem o fade gravado (entrada 2,5 s, saída 5 s); aqui só se decide quando a próxima entra */
 const CRUZA=4.5,A_CADA=2,ESPERA=15000,ATRASO_MAX=45;
 const SILENCIO='data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA';
 const st=ESTACOES.map(e=>({id:e.id,atual:null,n:-1,prox:-1,tempo:0,todas:FAIXAS.filter(f=>f.radio===e.id),
  comerciais:e.comerciais.map(([arquivo,artista,duracao])=>({ad:true,arquivo,titulo:'Intervalo comercial',artista,duracao}))}));
 let ctx,master,analyser,decks=[],ativo=null,cur=0,gen=0,vol=.7,mudo=false,estado='parado',resgatado=null,sono=0,erros=0,falhar=false,avulsa=null,mostrado=null,vigia=0,aviso=()=>{};
 const agora=()=>ctx.currentTime;
 /* Celular: o som sai direto do <audio>, sem passar pelo Web Audio. É o que deixa a rádio tocar
    com o navegador minimizado ou a tela bloqueada, porque ali o Web Audio pode ser suspenso. */
 const iOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const direto=iOS||matchMedia('(pointer:coarse)').matches;
 /* no iPhone a página não controla o volume; a sobreposição mínima evita que o som pare */
 const temVolume=!iOS,EMENDA=.35;
 /* locução por cima da música: a música cai para BAIXO enquanto o comercial fala e volta quando ele termina.
    No iPhone não dá para abaixar: o comercial só entra quando o fade gravado já deixou a música quase muda. */
 const BAIXO=.16,ANTES_AD=temVolume?14:.7,DEPOIS_AD=temVolume?6:.5;

 /* ---------- programação ----------
    A grade é a mesma em todos os aparelhos: o sorteio parte do nome da rádio e do número da volta, e não do acaso.
    Uma volta passa por todas as músicas algumas vezes, sempre em outra ordem, e tem duração constante. */
 const INICIO=Date.UTC(2026,0,1);
 const semente=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let x=Math.imul(h^h>>>15,1|h);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}};
 function embaralha(a,sorte){a=[...a];for(let i=a.length-1;i>0;i--){const j=sorte()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
 /* evita dois seguidos do mesmo artista */
 function separa(a){const r=[];while(a.length){const u=r[r.length-1],i=Math.max(0,a.findIndex(f=>!u||f.artista!==u.artista));r.push(a.splice(i,1)[0])}return r}
 const passada=(s,volta,p)=>separa(embaralha(s.todas,semente(s.id+'|'+volta+'|'+p)));
 function monta(s,volta){
  const P=A_CADA*s.comerciais.length,itens=[];let antes=passada(s,volta-1,P-1),j=0;
  for(let p=0;p<P;p++){
   const l=passada(s,volta,p);
   /* a volta nova não começa pela música que acabou de tocar */
   if(l.length>2&&l[0]===antes[antes.length-1])l.splice(l.length>>1,0,l.shift());
   for(const f of l){itens.push(f);if(++j%A_CADA===0)itens.push(s.comerciais[(j/A_CADA-1)%s.comerciais.length])}
   antes=l;
  }
  /* quanto cada item fica no ar antes de o seguinte entrar por cima. As sobreposições daqui valem para todos os aparelhos */
  let t=0;const comeca=itens.map((x,i)=>{const c=t,y=itens[(i+1)%itens.length];t+=x.duracao-(x.ad?6:y.ad?14:CRUZA);return c});
  return{itens,comeca,total:t};
 }
 /* a duração da volta não muda, então dá para achar a volta certa só com uma divisão */
 function grade(s,volta){
  if(!s.voltas)s.voltas=new Map();
  if(!s.voltas.has(volta)){if(s.voltas.size>2)s.voltas.delete(s.voltas.keys().next().value);s.voltas.set(volta,monta(s,volta))}
  return s.voltas.get(volta);
 }
 const tamanho=s=>s.tam||(s.tam=grade(s,0).itens.length),total=s=>s.total||(s.total=grade(s,0).total);
 const vaga=(s,n)=>grade(s,Math.floor(n/tamanho(s))).itens[n%tamanho(s)];
 const comecaEm=(s,n)=>{const v=Math.floor(n/tamanho(s));return INICIO+1000*(v*total(s)+grade(s,v).comeca[n%tamanho(s)])};
 /* o que está no ar neste instante: posição na programação, item e segundo */
 function vivo(s,quando=Date.now()){
  const t=(quando-INICIO)/1000,v=Math.floor(t/total(s)),g=grade(s,v),x=t-v*total(s);let a=0,b=g.itens.length-1;
  while(a<b){const m=a+b+1>>1;g.comeca[m]<=x?a=m:b=m-1}
  return{n:v*g.itens.length+a,item:g.itens[a],pos:x-g.comeca[a]};
 }
 /* quanto a rádio deste aparelho está atrás da programação, em segundos */
 const atraso=()=>{const s=st[cur];return ativo&&ativo.item&&!avulsa&&s.n>=0?(Date.now()-comecaEm(s,s.n))/1000-ativo.el.currentTime:0};
 /* depois de uma faixa escolhida vem o que estiver no ar na hora em que ela acabar */
 function itemSeguinte(s){
  if(!avulsa)return vaga(s,s.prox);
  const el=ativo&&ativo.item===avulsa?ativo.el:null,resta=el&&isFinite(el.duration)?Math.max(0,el.duration-el.currentTime-CRUZA):0;
  return vivo(s,Date.now()+resta*1000).item;
 }
 const horaDoAd=s=>!avulsa&&!!vaga(s,s.prox).ad;

 /* ---------- decks ---------- */
 function criaDeck(){
  const el=new Audio();el.preload='auto';el.playsInline=true;
  const d={el,g:null,v:0,rampa:0,item:null,blob:'',livre:false};
  if(!direto){d.g=ctx.createGain();d.g.gain.value=0;ctx.createMediaElementSource(el).connect(d.g);d.g.connect(master)}
  /* o sistema pausou (ligação, fone desconectado): o botão da tela acompanha */
  el.addEventListener('pause',()=>{
   if(!direto||d!==ativo||!d.item||estado!=='tocando'||!el.paused||el.ended||el.readyState<2)return;
   if(document.hidden&&Date.now()-d.entrou<3000&&resgata(d))return;
   pausa();
  });
  el.addEventListener('error',()=>{if(d.item)erro(d)});
  el.addEventListener('ended',()=>{if(d===ativo&&d.item)passa()});
  el.addEventListener('timeupdate',verifica);
  /* entrada no meio da faixa: confere o ponto quando o arquivo abre, porque o relógio andou enquanto carregava */
  el.addEventListener('loadedmetadata',()=>{
   if(!d.item||d!==ativo)return;const p=d.alvo?Math.min(d.alvo(),el.duration-1):d.inicio;if(!(p>1)||Math.abs(el.currentTime-p)<1.2)return;
   const k=el.seekable;if(!d.tentouBlob&&(!k.length||k.end(k.length-1)<p)){porBlob(d);return}
   el.currentTime=p;
  });
  el.addEventListener('playing',()=>{if(d===ativo&&d.item){erros=0;clearTimeout(vigia);aviso()}});
  el.addEventListener('waiting',()=>{if(d===ativo)vigiar()});
  return d;
 }
 function inicia(){
  if(ctx)return;
  if(navigator.audioSession)navigator.audioSession.type='playback';
  ctx=new(window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=mudo?0:vol;
  analyser=ctx.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.7;
  master.connect(analyser);analyser.connect(ctx.destination);if(direto)dorme();
  decks=[criaDeck(),criaDeck()];
 }
 function solta(d){
  d.item=null;d.alvo=null;if(d.baixa){d.baixa.abort();d.baixa=null}d.el.pause();d.el.removeAttribute('src');d.el.load();
  /* sem isto, o ponto pedido para uma faixa que nem chegou a abrir valeria para a seguinte */
  d.el.currentTime=0;
  if(d.blob){URL.revokeObjectURL(d.blob);d.blob=''}
 }
 async function porBlob(d){
  const item=d.item,corta=new AbortController();d.tentouBlob=true;d.baixa=corta;
  try{
   const r=await fetch(item.arquivo,{signal:corta.signal});if(!r.ok)throw 0;
   const b=await r.blob();if(d.baixa!==corta)return;d.baixa=null;
   d.blob=URL.createObjectURL(new Blob([b],{type:item.arquivo.endsWith('.mp4')?'audio/mp4':'audio/mpeg'}));d.el.src=d.blob;
   if(d===ativo&&estado==='tocando'){if(d.inicio)d.el.currentTime=d.inicio;d.el.play().catch(()=>{})}
  }catch(e){if(d.baixa===corta){d.baixa=null;erro(d)}}
 }
 function carrega(d,item,inicio=0){
  solta(d);d.item=item;d.inicio=inicio;d.tentouBlob=item.arquivo.startsWith('blob:');
  if(falhar&&!item.ad){falhar=false;d.tentouBlob=true;d.el.src='audio/arquivo-inexistente.mp3';return}
  /* página isolada: o som só passa pelo analisador se vier de um blob.
     No celular a próxima é baixada inteira, para a troca não depender da rede em segundo plano */
  if(!d.tentouBlob&&(direto?d!==ativo:self.origin==='null')){porBlob(d);return}
  d.el.src=item.arquivo;if(inicio)d.el.currentTime=inicio;
 }
 const outro=()=>decks.find(d=>d!==ativo);
 function vigiar(){clearTimeout(vigia);const d=ativo,g=gen;vigia=setTimeout(()=>{if(g===gen&&d===ativo&&estado==='tocando'&&d.el.readyState<3){d.tentouBlob=true;erro(d)}},ESPERA)}

 /* falhou o arquivo: tenta baixar inteiro uma vez; se não der, segue para a próxima */
 function erro(d){
  if(!d.tentouBlob){porBlob(d);return}
  const s=st[cur];solta(d);
  if(d!==ativo){if(!avulsa)s.prox++;if(++erros<=s.todas.length)prepara();return}
  if(estado!=='tocando')return;
  if(++erros>s.todas.length){pausa();s.atual=null;erros=0;aviso('Não consegui carregar as músicas. Confira a internet e toque de novo.');return}
  passa();
 }

 /* ---------- transições ---------- */
 function rampa(d,ate,t){
  clearInterval(d.rampa);const de=d.v,t0=performance.now(),poe=()=>{const k=t?Math.min(1,(performance.now()-t0)/1000/t):1;d.v=de+(ate-de)*k;aplica(d);if(k===1)clearInterval(d.rampa)};
  if(t)d.rampa=setInterval(poe,40);poe();
 }
 const aplica=d=>{d.el.muted=mudo;if(temVolume)d.el.volume=d.v*vol};
 function zera(d){if(direto){clearInterval(d.rampa);d.v=0;aplica(d)}else{d.g.gain.cancelScheduledValues(0);d.g.gain.value=0}}
 function sobe(d,t,ate=1){if(direto){d.v=0;return rampa(d,ate,t)}const p=d.g.gain,n=agora();p.cancelScheduledValues(n);p.setValueAtTime(0,n);p.linearRampToValueAtTime(ate,n+t)}
 function desce(d,t){if(direto)return rampa(d,0,t);const p=d.g.gain,n=agora(),v=p.value;p.cancelScheduledValues(n);p.setValueAtTime(v,n);p.linearRampToValueAtTime(0,n+t)}
 function nivel(d,ate,t){if(direto)return rampa(d,ate,t);const p=d.g.gain,n=agora(),v=p.value;p.cancelScheduledValues(n);p.setValueAtTime(v,n);p.linearRampToValueAtTime(ate,n+t)}
 function entra(d,item,inicio,fade,ate=1){
  const s=st[cur];ativo=d;s.atual=item;s.tempo=inicio;
  /* se a próxima ainda está baixando em segundo plano, toca direto do endereço em vez de esperar o arquivo inteiro */
  if(d.item!==item||(direto&&d.baixa))carrega(d,item,inicio);else if(inicio&&Math.abs(d.el.currentTime-inicio)>1)d.el.currentTime=inicio;
  d.inicio=inicio;const n=s.n;d.alvo=inicio&&!avulsa?()=>(Date.now()-comecaEm(s,n))/1000:null;
  d.entrou=Date.now();sobe(d,fade,ate);d.el.play().catch(()=>{});vigiar();aviso();
  if(direto){const g=gen,t0=d.el.currentTime;setTimeout(()=>{if(g===gen&&d===ativo&&d.item===item&&estado==='tocando'&&d.el.readyState>2&&d.el.currentTime===t0)resgata(d)},1500)}
 }
 /* o sistema recusou a troca em segundo plano: tenta uma vez no <audio> que já estava tocando */
 function resgata(d){
  const item=d.item,n=outro();if(item===resgatado)return false;resgatado=item;
  const p=d.inicio||0,alvo=d.alvo;clearTimeout(n.saindo);n.saindo=0;solta(n);n.item=item;n.inicio=p;n.alvo=alvo;n.tentouBlob=true;
  /* o blob passa de um para o outro */
  if(d.blob){n.blob=d.blob;d.blob=''}n.el.src=n.blob||item.arquivo;if(p)n.el.currentTime=p;solta(d);
  ativo=n;n.entrou=Date.now();sobe(n,.05);n.el.play().catch(()=>{});vigiar();aviso();return true;
 }
 function prepara(){
  const d=outro(),it=itemSeguinte(st[cur]);
  if(d.saindo||(d.item&&d.item.arquivo===it.arquivo))return;
  carrega(d,it);
 }
 /* passa para a posição seguinte da programação. Volta ao ponto certo depois de uma faixa escolhida, ou quando a rádio
    ficou para trás: no iPhone os comerciais não entram por cima da música, e isso soma alguns segundos por intervalo */
 function avanca(s,fundo){
  const v=vivo(s);
  if(avulsa){avulsa=null;s.n=v.n;s.prox=v.n+1;return v.pos}
  const novo=s.prox,tarde=(Date.now()-comecaEm(s,novo))/1000;
  if(tarde>ATRASO_MAX&&(v.n===novo||!fundo)){s.n=v.n;s.prox=v.n+1;return v.pos}
  s.n=novo;s.prox=novo+1;return 0;
 }
 function passa(rapido=false){
  if(estado!=='tocando'||!ativo)return;
  const s=st[cur],velho=ativo,novo=outro(),g=gen,fundo=direto&&document.hidden;
  /* pulou de novo com a tela bloqueada antes de a anterior começar: a que ainda soa segura a sessão de áudio */
  if(fundo&&novo.saindo&&!novo.el.paused&&!velho.el.currentTime){const p=avanca(s,true);solta(velho);entra(velho,vaga(s,s.n),p>2?p:0,.05);return}
  if(novo.saindo){clearTimeout(novo.saindo);novo.saindo=0;solta(novo)}
  const p=avanca(s,fundo),item=vaga(s,s.n),inicio=p>2?p:0;if(novo.item&&novo.item!==item)solta(novo);
  /* pulo: corta rápido. Troca natural: a que sai segue até o fim, já com o próprio fade */
  const fade=rapido&&temVolume?.4:0,resta=velho.item&&isFinite(velho.el.duration)?Math.min(ANTES_AD+1,Math.max(0,velho.el.duration-velho.el.currentTime)):0,sobra=rapido?(temVolume?.4:0):resta;
  const locucao=temVolume&&!rapido&&velho.item,sobAd=locucao&&velho.item.ad&&!item.ad;
  if(locucao&&item.ad)nivel(velho,BAIXO,.7);
  if(velho.item&&fundo){
   /* em segundo plano, só solta a anterior quando a nova já está tocando; sem som, o iPhone encerra a rádio */
   const ate=Date.now()+8000,larga=()=>{velho.saindo=0;if(g!==gen)return;if(!ativo.el.currentTime&&Date.now()<ate){velho.saindo=setTimeout(larga,150);return}solta(velho)};
   velho.saindo=setTimeout(larga,Math.max(EMENDA,sobra)*1000);
  }else if(velho.item){if(rapido)desce(velho,fade);velho.saindo=setTimeout(()=>{velho.saindo=0;if(g===gen)solta(velho)},sobra*1000+100)}
  entra(novo,item,inicio,inicio?1:.05,sobAd?BAIXO:1);
  if(sobAd)setTimeout(()=>{if(g===gen&&ativo===novo&&novo.item===item)nivel(novo,1,1.8)},Math.max(0,sobra-.3)*1000);
 }
 function verifica(){
  /* parada, a rádio segue no ar: a tela acompanha a programação */
  if(estado!=='tocando'){const x=avulsa?null:vivo(st[cur]).item;if(x&&x!==mostrado){mostrado=x;aviso()}return}
  const d=ativo;if(!d||!d.item)return;
  const t=d.el.currentTime,D=d.el.duration;
  st[cur].tempo=t;
  if(!isFinite(D))return;
  const r=D-t,s=st[cur],corte=d.item.ad?DEPOIS_AD:horaDoAd(s)?ANTES_AD:CRUZA;
  if(r<=corte&&D>corte*2){passa();return}
  /* a próxima só começa a baixar quando a atual já está garantida */
  const b=d.el.buffered,fim=b.length?b.end(b.length-1):0;
  if(!outro().item&&!outro().saindo&&t>3&&(fim>=D-1||r<45||direto))prepara();
 }
 setInterval(verifica,200);

 /* ---------- comandos ---------- */
 function toca(){
  inicia();gen++;clearTimeout(vigia);estado='tocando';erros=0;
  acorda();resgatado=null;
  decks.forEach(d=>{clearTimeout(d.saindo);d.saindo=0;zera(d);
   /* no iPhone cada deck precisa ser liberado dentro do toque */
   if(!d.livre){d.livre=true;d.el.src=SILENCIO;d.el.play().catch(()=>{})}});
  /* sem faixa escolhida, entra no ponto em que a programação está agora */
  const s=st[cur];let item,inicio;
  if(avulsa){item=avulsa;inicio=s.tempo}else{const v=vivo(s);s.n=v.n;s.prox=v.n+1;item=v.item;inicio=v.pos>2?v.pos:0}
  const d=ativo&&ativo.item===item?ativo:decks[0];
  decks.forEach(x=>{if(x!==d||x.item!==item){x.el.pause();if(x.item)solta(x)}});
  entra(d,item,inicio,inicio?1.2:.5);
 }
 function pausa(){
  if(estado!=='tocando')return;
  estado='parado';gen++;clearTimeout(vigia);const g=gen;
  decks.forEach(d=>{clearTimeout(d.saindo);if(d!==ativo&&d.saindo){d.saindo=0;solta(d)}});
  if(ativo&&direto){clearInterval(ativo.rampa);ativo.el.pause()}
  else if(ativo){const d=ativo;desce(d,.15);setTimeout(()=>{if(g===gen)d.el.pause()},170)}
  aviso();
 }
 /* no celular o Web Audio só acorda para o clique e o chiado do dial */
 function dorme(){clearTimeout(sono);sono=setTimeout(()=>ctx.suspend(),900)}
 function acorda(){if(direto&&document.hidden)return;ctx.resume();if(direto)dorme()}
 function chiado(){
  if(!ctx||(direto&&document.hidden))return;acorda();const n=agora(),b=ctx.createBuffer(1,ctx.sampleRate*.35,ctx.sampleRate),x=b.getChannelData(0);
  for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(500,n);f.frequency.exponentialRampToValueAtTime(5000,n+.3);g.gain.value=.25;
  s.connect(f);f.connect(g);g.connect(master);s.start();
 }
 function clique(){
  if(!ctx||document.hidden)return;if(direto)acorda();else if(ctx.state!=='running')return;const n=agora(),o=ctx.createOscillator(),g=ctx.createGain();
  o.type='triangle';o.frequency.value=1900;g.gain.setValueAtTime(.05,n);g.gain.exponentialRampToValueAtTime(.0001,n+.03);o.connect(g);g.connect(master);o.start(n);o.stop(n+.04);
 }
 /* voltou para a página e o som tinha sido barrado: retoma */
 document.addEventListener('visibilitychange',()=>{if(direto&&!document.hidden&&estado==='tocando'&&ativo&&ativo.item&&ativo.el.paused){if(atraso()>ATRASO_MAX)toca();else ativo.el.play().catch(()=>pausa())}});
 return{
  direto,temVolume,st,clique,toca,pausa,
  aoMudar(f){aviso=f},
  proxima(){estado==='tocando'?passa(true):toca()},
  /* toca uma faixa escolhida na lista, do começo, no lugar da programação */
  escolhe(item){avulsa=item;st[cur].tempo=0;if(ativo&&ativo.item===item)ativo.el.currentTime=0;toca()},
  comercial(){const l=st[cur].comerciais;this.escolhe(l[Math.random()*l.length|0])},
  /* larga a faixa escolhida e volta para o que está no ar; se a rádio estava parada, continua parada */
  aoVivo(){if(!avulsa)return false;avulsa=null;if(estado==='tocando')toca();else aviso();return true},
  /* tenta tocar assim que a página abre; o navegador pode exigir um toque antes */
  async abre(){const a=new Audio(SILENCIO);await a.play();if(estado!=='tocando')toca()},
  alterna(){estado==='tocando'?pausa():toca()},
  sintoniza(k){if(k===cur)return;avulsa=null;cur=k;
   if(estado==='tocando'){decks.forEach(d=>{clearTimeout(d.saindo);d.saindo=0;solta(d)});chiado();toca()}else{decks.forEach(solta);aviso()}},
  volume(v,m){vol=v;mudo=m;if(master)master.gain.setTargetAtTime(m?0:v,agora(),.02);if(direto)decks.forEach(aplica)},
  /* o que mostrar: tocando, o que se ouve; parada, o que está no ar */
  get tela(){const s=st[cur],on=estado==='tocando',v=on||avulsa?null:vivo(s),item=avulsa||(on&&s.atual)||(v||vivo(s)).item,el=!v&&ativo&&ativo.item===item?ativo.el:null;
   return{k:cur,item,tocando:on,carregando:on&&(!el||el.readyState<3),escolhida:!!avulsa,
    tempo:v?v.pos:el?el.currentTime:s.tempo,duracao:el&&isFinite(el.duration)&&el.duration?el.duration:item.duracao}},
  /* as próximas músicas da programação */
  get proximas(){const s=st[cur],n=estado==='tocando'&&!avulsa?s.n:vivo(s).n,l=[];for(let i=n+1;l.length<6&&i<n+20;i++){const x=vaga(s,i);if(!x.ad&&!l.includes(x))l.push(x)}return l},
  /* quantas músicas faltam até o comercial */
  get falta(){const s=st[cur],n=estado==='tocando'&&!avulsa?s.n:vivo(s).n;let q=0;while(!vaga(s,n+1+q).ad)q++;return q},
  get analyser(){return direto?null:analyser},
  lab:{fim(){if(ativo&&ativo.item&&isFinite(ativo.el.duration))ativo.el.currentTime=Math.max(0,ativo.el.duration-(ativo.item.ad?4:12))},
   
   falha(){const d=outro();if(d&&d.item&&!d.saindo)solta(d);falhar=true;passa()},
   musica(f){Player.escolhe({titulo:f.name.replace(/\.\w+$/,''),artista:'Arquivo de teste',arquivo:URL.createObjectURL(f),duracao:0})},
   comercial(f){Player.escolhe({ad:true,titulo:'Intervalo comercial',artista:'Comercial de teste',arquivo:URL.createObjectURL(f),duracao:0})},
   vivo:(k=cur,quando)=>vivo(st[k],quando),vaga:(k,n)=>vaga(st[k],n),comecaEm:(k,n)=>comecaEm(st[k],n),
   get resumo(){return{decks:decks.map(d=>d.item&&d.item.arquivo),n:st[cur].n,atraso:atraso(),falta:Player.falta}}}
 };
})();
