'use strict';
/* Player: música inteira → música… → comercial a cada 2 músicas → …
   Só a faixa atual e a próxima são carregadas. Avisa a tela pela função `aviso`. */
const Player=(()=>{
 /* as músicas já trazem o fade gravado (entrada 2,5 s, saída 5 s); aqui só se decide quando a próxima entra */
 const CRUZA=4.5,A_CADA=2,CHANCE_AD=.35,ESPERA=15000;
 const SILENCIO='data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA';
 const st=ESTACOES.map(e=>({fila:[],pos:0,atual:null,tempo:0,desdeAd:0,proxAd:A_CADA,voltas:0,todas:FAIXAS.filter(f=>f.radio===e.id),comerciais:e.comerciais,ads:[]}));
 let ctx,master,analyser,decks=[],ativo=null,cur=0,gen=0,vol=.7,mudo=false,estado='parado',resgatado=null,sono=0,erros=0,falhar=false,trocouNoAd=false,vigia=0,aviso=()=>{};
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

 /* ---------- programação ---------- */
 function embaralha(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
 /* evita dois seguidos do mesmo artista */
 function separa(a){const r=[];while(a.length){const u=r[r.length-1],i=Math.max(0,a.findIndex(f=>!u||f.artista!==u.artista));r.push(a.splice(i,1)[0])}return r}
 const ordem=a=>a.map(f=>f.arquivo).join();
 function novaFila(s){
  if(!s.voltas++){s.fila=separa(embaralha(s.todas));s.pos=0;return}
  const antes=s.fila,ultima=antes[antes.length-1];let n=antes;
  /* outra ordem, sem repetir a última música logo em seguida */
  for(let i=0;i<40;i++){n=separa(embaralha(s.todas));if((n[0]!==ultima||n.length<2)&&(ordem(n)!==ordem(antes)||n.length<3))break}
  s.fila=n;s.pos=0;
 }
 function espia(s){if(s.pos>=s.fila.length)novaFila(s);return s.fila[s.pos]}
 const horaDoAd=s=>s.desdeAd>=s.proxAd;
 /* os comerciais da rádio rodam todos, em ordem sorteada, antes de repetir; nunca o mesmo duas vezes seguidas */
 function comercial(s){
  if(!s.ads.length){s.ads=embaralha(s.comerciais);if(s.ads.length>1&&s.ads[0]===s.ultimoAd)s.ads.push(s.ads.shift())}
  return{ad:true,arquivo:s.ads[0][0],titulo:'Intervalo comercial',artista:s.ads[0][1],duracao:0};
 }
 const itemSeguinte=s=>horaDoAd(s)?comercial(s):espia(s);
 function consome(s,item){
  if(item.ad){if(s.ads[0]&&s.ads[0][0]===item.arquivo)s.ultimoAd=s.ads.shift();s.desdeAd=0;s.proxAd=A_CADA}else{if(s.fila[s.pos]===item)s.pos++;s.desdeAd++}
 }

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
  d.item=null;if(d.baixa){d.baixa.abort();d.baixa=null}d.el.pause();d.el.removeAttribute('src');d.el.load();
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
  const s=st[cur],item=d.item;solta(d);
  if(d!==ativo){consome(s,item);if(!item.ad)s.desdeAd--;if(++erros<=s.todas.length)prepara();return}
  if(estado!=='tocando')return;
  if(!item.ad)s.desdeAd=Math.max(0,s.desdeAd-1);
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
  if(d.item!==item||(direto&&d.baixa))carrega(d,item,inicio);
 
  d.entrou=Date.now();sobe(d,fade,ate);d.el.play().catch(()=>{});vigiar();aviso();
  if(direto){const g=gen,t0=d.el.currentTime;setTimeout(()=>{if(g===gen&&d===ativo&&d.item===item&&estado==='tocando'&&d.el.readyState>2&&d.el.currentTime===t0)resgata(d)},1500)}
 }
 /* o sistema recusou a troca em segundo plano: tenta uma vez no <audio> que já estava tocando */
 function resgata(d){
  const item=d.item,n=outro();if(item===resgatado)return false;resgatado=item;
  clearTimeout(n.saindo);n.saindo=0;solta(n);n.item=item;n.inicio=0;n.tentouBlob=true;
  /* o blob passa de um para o outro */
  if(d.blob){n.blob=d.blob;d.blob=''}n.el.src=n.blob||item.arquivo;solta(d);
  ativo=n;n.entrou=Date.now();sobe(n,.05);n.el.play().catch(()=>{});vigiar();aviso();return true;
 }
 function prepara(){
  const d=outro(),it=itemSeguinte(st[cur]);
  if(d.saindo||(d.item&&d.item.arquivo===it.arquivo))return;
  carrega(d,it);
 }
 /* música pulada antes de 30 segundos não conta para o intervalo */
 function descontaPulo(s){if(s.atual&&!s.atual.ad&&s.desdeAd>0&&(ativo&&ativo.item===s.atual?ativo.el.currentTime:s.tempo)<30)s.desdeAd--}
 function passa(rapido=false){
  if(estado!=='tocando'||!ativo)return;
  const s=st[cur],velho=ativo,novo=outro(),g=gen,fundo=direto&&document.hidden;
  if(rapido)descontaPulo(s);
  /* pulou de novo com a tela bloqueada antes de a anterior começar: a que ainda soa segura a sessão de áudio */
  if(fundo&&novo.saindo&&!novo.el.paused&&!velho.el.currentTime){const it=itemSeguinte(s);consome(s,it);solta(velho);entra(velho,it,0,.05);return}
  if(novo.saindo){clearTimeout(novo.saindo);novo.saindo=0;solta(novo)}
  const quer=itemSeguinte(s);if(novo.item&&novo.item.arquivo!==quer.arquivo)solta(novo);
  const item=novo.item||quer;
  /* pulo: corta rápido. Troca natural: a que sai segue até o fim, já com o próprio fade */
  const fade=rapido&&temVolume?.4:0,resta=velho.item&&isFinite(velho.el.duration)?Math.min(ANTES_AD+1,Math.max(0,velho.el.duration-velho.el.currentTime)):0,sobra=rapido?(temVolume?.4:0):resta;
  const locucao=temVolume&&!rapido&&velho.item,sobAd=locucao&&velho.item.ad&&!item.ad;
  if(locucao&&item.ad)nivel(velho,BAIXO,.7);
  consome(s,item);
  if(velho.item&&fundo){
   /* em segundo plano, só solta a anterior quando a nova já está tocando; sem som, o iPhone encerra a rádio */
   const ate=Date.now()+8000,larga=()=>{velho.saindo=0;if(g!==gen)return;if(!ativo.el.currentTime&&Date.now()<ate){velho.saindo=setTimeout(larga,150);return}solta(velho)};
   velho.saindo=setTimeout(larga,Math.max(EMENDA,sobra)*1000);
  }else if(velho.item){if(rapido)desce(velho,fade);velho.saindo=setTimeout(()=>{velho.saindo=0;if(g===gen)solta(velho)},sobra*1000+100)}
  entra(novo,item,0,.05,sobAd?BAIXO:1);
  if(sobAd)setTimeout(()=>{if(g===gen&&ativo===novo&&novo.item===item)nivel(novo,1,1.8)},Math.max(0,sobra-.3)*1000);
 }
 function verifica(){
  const d=ativo;if(estado!=='tocando'||!d||!d.item)return;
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
 function toca(op={}){
  inicia();gen++;clearTimeout(vigia);estado='tocando';erros=0;
  acorda();resgatado=null;
  decks.forEach(d=>{clearTimeout(d.saindo);d.saindo=0;zera(d);
   /* no iPhone cada deck precisa ser liberado dentro do toque */
   if(!d.livre){d.livre=true;d.el.src=SILENCIO;d.el.play().catch(()=>{})}});
  const s=st[cur];let item,inicio=0;
  if(op.ad){item=comercial(s);consome(s,item)}
  else if(s.atual&&!op.nova){item=s.atual;inicio=item.ad?0:s.tempo}
  else{item=itemSeguinte(s);consome(s,item)}
  const d=ativo&&ativo.item===item?ativo:decks[0];
  decks.forEach(x=>{if(x!==d||x.item!==item){x.el.pause();if(x.item)solta(x)}});
  entra(d,item,inicio,.5);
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
 document.addEventListener('visibilitychange',()=>{if(direto&&!document.hidden&&estado==='tocando'&&ativo&&ativo.item&&ativo.el.paused)ativo.el.play().catch(()=>pausa())});
 return{
  direto,temVolume,st,clique,toca,pausa,
  aoMudar(f){aviso=f},
  proxima(){if(estado==='tocando')return passa(true);const s=st[cur];if(s.atual)descontaPulo(s);else if(!s.desdeAd)espia(s),s.pos++;toca({nova:true})},
  comercial(){toca({ad:true})},
  /* toca uma faixa escolhida nos cards e segue a programação dali */
  escolhe(item){const s=st[cur];espia(s);const i=s.fila.indexOf(item,s.pos);if(i>=0){s.fila.splice(i,1);s.fila.splice(s.pos++,0,item)}
   if(s.atual!==item)s.desdeAd++;s.atual=item;s.tempo=0;if(ativo&&ativo.item===item)ativo.el.currentTime=0;toca()},
  /* tenta tocar assim que a página abre; o navegador pode exigir um toque antes */
  async abre(){const a=new Audio(SILENCIO);await a.play();if(estado!=='tocando')toca()},
  alterna(){estado==='tocando'?pausa():toca()},
  sintoniza(k){if(k===cur)return;const on=estado==='tocando';if(ativo)st[cur].tempo=ativo.el.currentTime||0;
   cur=k;if(on){decks.forEach(d=>{clearTimeout(d.saindo);d.saindo=0;solta(d)});chiado();
    /* às vezes a rádio escolhida está no intervalo; nunca em duas trocas seguidas */
    const ad=!trocouNoAd&&Math.random()<CHANCE_AD;trocouNoAd=ad;toca({ad,nova:!ad&&!!st[k].atual&&!!st[k].atual.ad})}else{decks.forEach(solta);aviso()}},
  volume(v,m){vol=v;mudo=m;if(master)master.gain.setTargetAtTime(m?0:v,agora(),.02);if(direto)decks.forEach(aplica)},
  /* o que mostrar: item atual (ou o próximo da fila, antes do play), tempo e duração */
  get tela(){const s=st[cur],item=s.atual||espia(s),el=ativo&&ativo.item===item?ativo.el:null;
   return{k:cur,item,tocando:estado==='tocando',carregando:estado==='tocando'&&(!el||el.readyState<3),
    tempo:el?el.currentTime:item===s.atual?s.tempo:0,duracao:el&&isFinite(el.duration)&&el.duration?el.duration:item.duracao}},
  get proximas(){const s=st[cur];espia(s);return s.fila.slice(s.pos)},
  get falta(){return Math.max(0,st[cur].proxAd-st[cur].desdeAd)},
  get analyser(){return direto?null:analyser},
  lab:{fim(){if(ativo&&ativo.item&&isFinite(ativo.el.duration))ativo.el.currentTime=Math.max(0,ativo.el.duration-(ativo.item.ad?4:12))},
   
   falha(){const d=outro();if(d&&d.item&&!d.saindo)solta(d);falhar=true;passa()},
   musica(f){st[cur].atual={titulo:f.name.replace(/\.\w+$/,''),artista:'Arquivo de teste',arquivo:URL.createObjectURL(f),duracao:0};st[cur].tempo=0;toca()},
   comercial(f){st[cur].ads=[[URL.createObjectURL(f),'Comercial de teste']];toca({ad:true})},
   get resumo(){const s=st[cur];return{decks:decks.map(d=>d.item&&d.item.arquivo),desdeAd:s.desdeAd,proxAd:s.proxAd,fila:s.fila.map(f=>f.titulo),pos:s.pos}}}
 };
})();
