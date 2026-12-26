'use strict';
const $=id=>document.getElementById(id);
const N=ESTACOES.length,semMov=matchMedia('(prefers-reduced-motion: reduce)');
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const relogio=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
/* ---------- capas ---------- */
const svg=b=>`<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${b}</svg>`;
const motivo=e=>e.motif.replace(/="([ABC])"/g,(_,x)=>`="${e.pal['ABC'.indexOf(x)]}"`);
/* cor do rótulo: a da rádio se der leitura; senão, preto ou branco */
const luz=h=>{const [r,g,b]=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const contraste=(a,b)=>{const [x,y]=[luz(a),luz(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)};
const corTexto=p=>[p[1],p[2],'#111216','#ffffff'].find(c=>contraste(c,p[0])>=4.5)||'#111216';
const rotulo=(t,e)=>`<path fill="${e.pal[0]}" d="M0 86h100v14H0z"/><text x="6" y="95" fill="${corTexto(e.pal)}" font-weight="800" font-size="${Math.min(7,150/t.length)}" font-family="Plus Jakarta Sans,sans-serif">${esc(t)}</text>`;
const capaRadio=e=>svg(`<path fill="${e.pal[0]}" d="M0 0h100v100H0z"/>${motivo(e)}${rotulo(e.name,e)}`);
function capaFaixa(e,item){
 if(item.capa)return`<img src="${esc(item.capa)}" alt="">`;
 const i=Math.max(0,FAIXAS.filter(f=>f.radio===e.id).indexOf(item)),g=(i>>2)%3,p=e.pal,[a,b,c]=g===0?p:g===1?[p[2],p[0],p[1]]:[p[1],p[2],p[0]],v={...e,pal:[a,b,c]},m=motivo(v);
 const corpo=[`<g transform="translate(50 46) scale(1.45) translate(-50 -46)">${m}</g>`,
  `<path fill="${c}" d="M0 0h100v100H0z"/><circle cx="50" cy="44" r="38" fill="${a}"/><g transform="translate(50 44) scale(.62) translate(-50 -46)">${m}</g>`,
  rep(4,j=>`<g transform="translate(${j%2*50} ${(j>>1)*43}) scale(.5 .43)">${m}</g>`),
  `<path fill="${b}" d="M0 0h30v100H0z"/><g transform="translate(22 6) scale(.8)">${m}</g>`][i%4];
 return svg(`<path fill="${a}" d="M0 0h100v100H0z"/>${corpo}${rotulo(item.titulo,v)}`);
}
$('adart').innerHTML=svg('<path fill="#d9dbe3" d="M0 0h100v100H0z"/><circle cx="50" cy="50" r="22" fill="none" stroke="#777d8c"/><path stroke="#555b69" stroke-width="2" d="M38 46v8M44 39v22M50 33v34M56 41v18M62 46v8"/>');
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12.500-7.500z"/></svg>',PAUSA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.500h4v15H6zM14 4.500h4v15h-4z"/></svg>';
/* ---------- cards abaixo da vitrola ---------- */
const capaAd=e=>svg(`<path fill="${e.pal[1]}" d="M0 0h100v100H0z"/><path fill="${e.pal[0]}" d="M20 42h12l22-16v44L32 54H20z"/><path fill="none" stroke="${e.pal[0]}" stroke-width="5" stroke-linecap="round" d="M64 38c5 5 5 15 0 20M73 30c10 10 10 26 0 36"/>`);
const ICONE={
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 grade:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
 estilo:'<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
 humor:'<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500c2 2 5 2 7 0M9 9.500v.5M15 9.500v.5"/>',
 hora:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
 povo:'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.500 2.500 3.500 5.500"/>',
 sede:'<path d="M12 21c4-5 7-8 7-11.500a7 7 0 0 0-14 0C5 13 8 16 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
 bula:'<path d="M12 4l9 16H3zM12 10v4.500M12 17v.3"/>'};
const icone=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONE[n]}</svg>`;
document.querySelectorAll('[data-ico]').forEach(x=>x.insertAdjacentHTML('afterbegin',icone(x.dataset.ico)));
/* avatar ilustrado de ouvinte, nas cores da rádio */
const PELE=['#f1c9a5','#8d5a3b','#d79f74','#5f3b28','#e8b48c'];
const CABELO=['<path d="M28 44c-3-30 47-30 44 0-8-9-14-13-22-13s-14 4-22 13z"/>',
 '<path d="M26 66c-6-52 54-52 48 0l-8-2c2-20-4-28-16-28s-18 8-16 28z"/>',
 '<circle cx="50" cy="17" r="9"/><path d="M29 42c0-24 42-24 42 0-12-10-30-10-42 0z"/>',
 '<circle cx="33" cy="33" r="11"/><circle cx="46" cy="25" r="12"/><circle cx="60" cy="27" r="12"/><circle cx="69" cy="37" r="9"/>',
 '<path d="M27 36c2-19 44-19 46 0zM60 33h24v5H60z"/>'];
const EXTRA=['<path d="M35 47h12v7H35zM53 47h12v7H53zM47 50h6"/>','','<path d="M27 50a23 23 0 0 1 46 0M24 46v12M76 46v12" stroke-width="6"/>','<path d="M42 65c5-4 11-4 16 0"/>',''];
function avatar(e,i){
 const [a,b,c]=e.pal,f=[b,c,a][i%3],r=[c,a,b][i%3],escuro=['#242321','#4d2a12','#111216','#3a2f4a','#7a3b1c'][i%5],pele=PELE[(i+(i/5|0)*2+ESTACOES.indexOf(e))%5];
 return `<svg class="av" viewBox="0 0 100 100" aria-hidden="true"><path fill="${f}" d="M0 0h100v100H0z"/><path fill="${r}" d="M14 100c0-22 16-28 36-28s36 6 36 28z"/><path fill="${pele}" d="M43 62h14v14a7 7 0 0 1-14 0z"/><circle cx="50" cy="49" r="20" fill="${pele}"/><g fill="${escuro}">${CABELO[i%5]}</g><g fill="#111216"><circle cx="42" cy="51" r="2.200"/><circle cx="58" cy="51" r="2.200"/></g><path d="M44 60h12" stroke="#111216" stroke-width="2.200" stroke-linecap="round"/><g fill="none" stroke="#111216" stroke-width="2.500" stroke-linecap="round">${EXTRA[(i+(i/5|0)*3)%5]}</g></svg>`;
}
/* cinco recados à vista; o botão mostra os demais */
let todosRecados=false;
function poeRecados(e){
 const l=todosRecados?e.recados:e.recados.slice(0,5);
 $('recados').innerHTML=l.map(([u,q,t],i)=>`<li>${avatar(e,i)}<div><b>${esc(u)}</b><small>${esc(q)}</small><p>${esc(t)}</p></div></li>`).join('');
 $('maisRecados').textContent=todosRecados?'Mostrar menos':`Ver mais ${e.recados.length-5} recados`;
}
$('maisRecados').onclick=()=>{todosRecados=!todosRecados;poeRecados(ESTACOES[cur])};
function abaChat(sim){
 $('pChat').hidden=!sim;$('pRecados').hidden=sim;$('cChat').setAttribute('aria-pressed',sim);$('cRecados').setAttribute('aria-pressed',!sim);
 Chat.abre(sim);anim($(sim?'pChat':'pRecados'),12);
}
$('cChat').onclick=()=>abaChat(true);$('cRecados').onclick=()=>abaChat(false);
function cards(e){
 $('iname').textContent=e.name;$('ifreq').textContent=e.f;$('islogan').textContent=e.slogan;$('idesc').textContent=e.desc;
 $('host').innerHTML=`${retrato(e)}<span><b>${esc(e.host)}</b>${esc(e.bio)}</span>`;
 poeRecados(e);
 const h=new Date().getHours(),horas=e.grid.map(g=>parseInt(g));let ja=horas.reduce((m,x,i)=>x<=h&&(m<0||x>horas[m])?i:m,-1);
 if(ja<0)ja=horas.indexOf(Math.max(...horas));
 $('grid').innerHTML=e.grid.map((g,i)=>`<li${i===ja?' class="ja"':''}><b>${g.slice(0,3)}</b><span>${g.slice(4)}</span>${i===ja?'<em>Agora</em>':''}</li>`).join('');
}
$('verFicha').onclick=()=>{const e=ESTACOES[cur],x=e.ficha,l=(i,t,c)=>`<div><dt>${icone(i)}${t}</dt><dd>${c}</dd></div>`;
 /* a cena se repete aqui: os ids internos ganham outro nome para não colidir com os da vitrola */
 $('fbody').innerHTML=`<div class="fcapa">${cena(e).replace(/id="(\w+)"/g,'id="$1F"').replace(/url\(#(\w+)\)/g,'url(#$1F)').replace(/href="#(\w+)"/g,'href="#$1F"')}<span class="avatar">${logo(e)}</span><h3>${esc(e.name)}</h3><p class="freq">${esc(e.f)} FM · ${esc(e.genre)}</p><p>${esc(e.slogan)}</p></div>`+
  `<dl class="fcorpo"><div class="fhost">${retrato(e)}<div><small>No microfone</small><b>${esc(e.host)}</b><p>${esc(e.bio)}</p></div></div>`+l('estilo','Estilos',x.estilos.map(t=>`<span class="tag">${esc(t)}</span>`).join(''))+l('humor','Humor da casa',esc(e.mood))+l('hora','Melhor horário para ouvir',esc(x.hora))+l('povo','Quem escuta',esc(x.publico))+l('sede','Estúdio',esc(x.sede))+l('bula','Contraindicação',esc(x.bula))+'</dl>';
 $('ficha').showModal();$('fbody').scrollTop=0};
/* "Nesta fita": a música atual e as próximas; o botão mostra a lista inteira */
let tudo=false;
const tempoTotal=l=>{const m=Math.round(l.reduce((t,f)=>t+f.duracao,0)/60);return m<60?m+' min':Math.floor(m/60)+'h'+String(m%60).padStart(2,'0')};
function fita(e,item){
 const todas=FAIXAS.filter(f=>f.radio===e.id),lista=tudo?todas:[...(item.ad?[]:[item]),...Player.proximas.filter(f=>f!==item)].slice(0,5);
 $('fitaInfo').textContent=`${todas.length} músicas · ${tempoTotal(todas)}`;
 $('tracks').innerHTML=lista.map(f=>`<button>${capaFaixa(e,f)}<span>${esc(f.titulo)}</span><small>${esc(f.artista)} · ${relogio(f.duracao)}</small></button>`).join('')+`<button>${capaAd(e)}<span>Intervalo</span><small>Comerciais da rádio</small></button>`;
 [...$('tracks').children].forEach((b,i)=>{b.item=lista[i];b.onclick=()=>{modoVideo(false);b.item?Player.escolhe(b.item):Player.comercial()}});
 $('verTudo').hidden=todas.length<6;$('verTudo').textContent=tudo?'Mostrar só as próximas':`Ver as ${todas.length} músicas`;$('verTudo').setAttribute('aria-expanded',tudo);
}
$('verTudo').onclick=()=>{tudo=!tudo;const t=Player.tela;fita(ESTACOES[t.k],t.item);marca(t.item)};
function marca(item){[...$('tracks').children].forEach(b=>{const s=item.ad?!b.item:b.item===item;b.classList.toggle('sel',s);b.setAttribute('aria-pressed',s)})}
/* ---------- comandos ---------- */
const noAr=()=>Player.tela.tocando,tocar=()=>Player.toca(),alternar=()=>Player.alterna(),avancar=()=>Player.proxima();
/* ---------- pintura ---------- */
/* o spin mostra 5 posições: com menos de 6 rádios, cada uma aparece em mais de uma vaga da roda */
const VAGAS=N*Math.ceil(6/N);
const itens=Array.from({length:VAGAS},(_,i)=>{const e=ESTACOES[i%N];const b=document.createElement('div');b.className='item';b.dataset.i=i%N;b.vaga=i;
 b.innerHTML=`<div class="knob">${logo(e)}</div><span><b>${e.name}</b><small>${e.genre}</small></span><button class="go">Ouvir</button>`;$('wheel').append(b);return b});
$('wave').innerHTML=rep(36,i=>`<i style="--i:${i}"></i>`);
const anim=(el,y,d=0)=>semMov.matches||el.animate([{opacity:0,translate:`0 ${y}px`},{opacity:1,translate:'0 0'}],{duration:600,delay:d,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
/* ---------- troca de rádio: a agulha sai, o disco vira e a agulha volta ---------- */
let discoRadio=-1,viraDisco=false,trocaN=0;
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function poeDisco(){
 const t=Player.tela,e=ESTACOES[t.k],ad=!!t.item.ad;viraDisco=false;
 if(discoRadio!==t.k){$('cena').innerHTML=cena(e);anim($('cena'),0);if(ad)$('label').innerHTML=capaRadio(e)}
 discoRadio=t.k;$('tvLogo').innerHTML=logo(e);$('tvCores').innerHTML=e.espectro.map(c=>`<i style="background:${c}"></i>`).join('');
 if(!ad){$('art').innerHTML=capaFaixa(e,t.item);$('label').innerHTML=t.item.capa?capaRadio(e):capaFaixa(e,t.item);if(!document.body.classList.contains('troca'))anim($('art'),14)}
 $('adart').style.opacity=ad?1:0;
}
async function trocaDisco(){
 viraDisco=true;
 /* no celular o spin cobre a tela: a troca começa quando ele fecha */
 if($('tuner').open)return;
 const n=++trocaN,corpo=document.body.classList,fim=()=>corpo.remove('troca');
 if(semMov.matches||document.hidden||video){fim();return poeDisco()}
 const disco=$('vira'),capa=$('cover');[disco,capa].forEach(x=>x.getAnimations().forEach(a=>a instanceof CSSTransition||a.cancel()));
 corpo.add('troca');await espera(420);if(n!==trocaN)return;
 const sai={duration:300,easing:'cubic-bezier(.55,0,.85,.4)',fill:'forwards'},volta={duration:520,easing:'cubic-bezier(.16,1,.3,1)'};
 const a=disco.animate([{transform:'none'},{transform:'translateY(-7%) scale(1.07) rotateY(90deg)'}],sai),b=capa.animate([{translate:'0 0',opacity:1},{translate:'-14% 0',opacity:0}],sai);
 await espera(300);if(n!==trocaN)return;
 poeDisco();a.cancel();b.cancel();
 disco.animate([{transform:'translateY(-7%) scale(1.07) rotateY(-90deg)'},{transform:'none'}],volta);capa.animate([{translate:'-14% 0',opacity:0},{translate:'0 0',opacity:1}],volta);
 await espera(430);if(n===trocaN)fim();
}
let visto='',fitaVista='',vistaRadio=-1,cur=0;
function pinta(msg=''){
 const t=Player.tela,e=ESTACOES[t.k],on=noAr(),ad=!!t.item.ad;
 if(cur!==t.k){cur=t.k;alvo+=mod(cur-alvo+N/2)-N/2}
 e.espectro.forEach((c,i)=>$('wave').style.setProperty('--e'+(i+1),c));document.body.classList.toggle('playing',on);document.querySelector('.deck').classList.toggle('on',on);
 /* computador: "No ar" é só um indicador, sem clique. Celular: no lugar dele, o botão que volta para a tela */
 itens.forEach((x,i)=>{const g=x.querySelector('.go'),ar=on&&i%N===cur,t=!ar?'Ouvir':desk.matches?'No ar':'Continuar ouvindo';if(g.textContent!==t){g.textContent=t;g.disabled=t==='No ar';g.classList.toggle('volta',t==='Continuar ouvindo')}});
 if($('play').on!==on){$('play').on=on;$('play').innerHTML=on?PAUSA:PLAY;$('play').setAttribute('aria-label',on?'Pausar':'Tocar')}
 if(on)$('ligar').hidden=true;
 $('note').textContent=msg;
 const chave=cur+'|'+t.item.arquivo;
 if(chave!==visto){visto=chave;
  if(discoRadio!==cur&&discoRadio>=0)trocaDisco();else if(!viraDisco)poeDisco();
  $('title').textContent=t.item.titulo;$('sub').textContent=t.item.artista;anim($('title'),10);
 }
 if(cur!==vistaRadio){vistaRadio=cur;todosRecados=false;$('cdisc').innerHTML=logo(e);$('console').style.setProperty('--cor',e.cor);$('cname').textContent=e.name;$('cmeta').textContent=e.genre;tudo=false;cards(e);anim($('cname'),20,60);anim($('cmeta'),14,120)}
 if(!tudo&&chave!==fitaVista||fitaVista.split('|')[0]!==String(cur)){fita(e,t.item)}fitaVista=chave;
 pedeRitmo(Player.proximas[0]);marca(t.item);if(window.Chat)Chat.segue(cur,chave);
 const r=Player.falta;$('inext').textContent=ad?'No ar: intervalo comercial':r?`Comercial em ${r} ${r===1?'música':'músicas'}`:'Comercial logo depois desta música';
 if('mediaSession'in navigator&&on){
  bloqueio(e,t.item);navigator.mediaSession.playbackState='playing';
  if(navigator.mediaSession.setPositionState&&t.duracao>=t.tempo&&t.duracao)navigator.mediaSession.setPositionState({duration:t.duracao,position:t.tempo,playbackRate:1});
 }else if('mediaSession'in navigator)navigator.mediaSession.playbackState='paused';
}
/* tela de bloqueio: título, artista e capa. A capa da próxima já fica pronta, para trocar em segundo plano */
const capas=new Map();let noBloqueio='';
function capaImagem(e,item){
 const k=e.id+item.arquivo;if(capas.has(k))return capas.get(k);
 if(capas.size>12)capas.delete(capas.keys().next().value);
 capas.set(k,'');const im=new Image(),c=document.createElement('canvas');c.width=c.height=512;
 im.onload=()=>{c.getContext('2d').drawImage(im,0,0,512,512);capas.set(k,c.toDataURL('image/png'));const t=Player.tela;if(t.tocando&&t.item===item)bloqueio(e,item)};
 im.src=item.capa||'data:image/svg+xml,'+encodeURIComponent((item.ad?capaAd(e):capaFaixa(e,item)).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" '));
 return'';
}
function bloqueio(e,item){
 const img=capaImagem(e,item),k=e.id+item.arquivo+!!img;const prox=Player.proximas[0];if(prox)capaImagem(e,prox);
 if(k===noBloqueio)return;noBloqueio=k;
 navigator.mediaSession.metadata=new MediaMetadata({title:item.titulo,artist:item.artista,album:e.name,artwork:img?[{src:img,sizes:'512x512',type:'image/png'}]:[]});
}
if('mediaSession'in navigator){navigator.mediaSession.setActionHandler('play',tocar);navigator.mediaSession.setActionHandler('pause',()=>Player.pausa());navigator.mediaSession.setActionHandler('nexttrack',avancar)}
$('play').onclick=alternar;
/* ---------- vitrola ou vídeo ----------
   O vídeo ainda está em desenvolvimento: mostra um aviso no lugar da vitrola e a rádio segue tocando. */
let video=false;
function modoVideo(sim){
 $('pista').style.setProperty('--v',+sim);if(sim===video)return;video=sim;$('breve').inert=!sim;document.body.classList.toggle('video',sim);
 $('mVideo').setAttribute('aria-pressed',sim);$('mAudio').setAttribute('aria-pressed',!sim);
}
$('mVideo').onclick=()=>modoVideo(true);$('mAudio').onclick=()=>modoVideo(false);
/* com o dedo: arrastar para a direita traz a TV, e para a esquerda traz a vitrola de volta */
{const pista=$('pista');let g=null;
 const solta=e=>{if(!g)return;const {puxou,d,v}=g,sim=e.type==='pointercancel'?video:puxou?(Math.abs(v)>.35?v>0:(video?1:0)+d>.5):video;g=null;pista.classList.remove('puxa');if(puxou)requestAnimationFrame(()=>modoVideo(sim))};
 pista.onpointerdown=e=>{if(e.isPrimary&&!e.button)g={x:e.clientX,y:e.clientY,d:0,v:0,u:e.clientX,t:e.timeStamp,puxou:false}};
 pista.onpointermove=e=>{if(!g)return;const x=e.clientX-g.x,y=e.clientY-g.y;
  if(!g.puxou){if(Math.hypot(x,y)<8)return;if(Math.abs(y)>Math.abs(x)){g=null;return}g.puxou=true;pista.setPointerCapture(e.pointerId);pista.classList.add('puxa')}
  g.v=(e.clientX-g.u)/Math.max(1,e.timeStamp-g.t);g.u=e.clientX;g.t=e.timeStamp;g.d=x/pista.clientWidth;
  pista.style.setProperty('--v',Math.min(1,Math.max(0,(video?1:0)+g.d)))};
 pista.onpointerup=pista.onpointercancel=solta;pista.ondragstart=e=>e.preventDefault()}
/* ---------- janelas ---------- */
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('#credits,#lab').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
/* a faixa do sistema acompanha a tela que está aberta */
const faixa=document.querySelector('meta[name=theme-color]'),pintaFaixa=()=>{faixa.content=$('tuner').open&&innerWidth<=500?'#f3f6fd':$('ficha').open||$('cheia').open&&innerWidth<=768?'#F9FAFC':'#E5E6F3'};
['tuner','ficha','cheia'].forEach(i=>new MutationObserver(pintaFaixa).observe($(i),{attributeFilter:['open']}));
$('openCredits').onclick=()=>{
 const daRadio=e=>FAIXAS.filter(f=>f.radio===e.id);
 $('cbody').innerHTML='<p>Todas as músicas têm licença livre ou estão em domínio público. Os arquivos foram convertidos para AAC e tiveram o volume e o silêncio das pontas ajustados, com fade no começo e no fim. As capas são ilustrações da própria rádio. Rádios, locutores, anunciantes e recados de ouvintes são fictícios.</p>'+
  ESTACOES.map(e=>`<details><summary>${e.name}<small>${daRadio(e).length} músicas · ${tempoTotal(daRadio(e))}</small></summary><ul>${daRadio(e).map(f=>`<li><b>${esc(f.titulo)}</b><small>${esc(f.artista)} · ${relogio(f.duracao)}${f.autores?`<br>Gravação: ${esc(f.ano)}. Autoria: ${esc(f.autores)}`:""}</small><div><a href="${esc(f.link)}" target="_blank" rel="noopener">Página da música</a><a href="${esc(f.licencaUrl)}" target="_blank" rel="noopener">${f.autores?"":"Licença "}${esc(f.licenca)}</a></div></li>`).join('')}</ul></details>`).join('')+
  `<h3>Comerciais</h3><p>Anunciantes fictícios, com vozes sintéticas em português do Brasil. O fundo musical dos comerciais novos usa trechos, com volume reduzido, de músicas creditadas acima: Chillin Hard e Dream Culture (Kevin MacLeod), Green Leaves e Nice And Easy (Jason Shaw), No.02 (Room For A Ghost), One Knife (Every Now and Every Then), Neon Laser Horizon, Ethernight Club e Dances and Dames (Kevin MacLeod), Good Kids Inst e Phases (HoliznaRAPS), Steak Fingers (C. Scott), Fender Funk, Chi Town Funk (Mr Smith), Sunny Side Groove (Veslair music), Take Four, Cool Struttin’ (Geoff Harvey - Purple Planet Music), Perdão, Emília (Mário Pinheiro) e Isto É Bom (Bahiano).</p><ul>${VOZES.map(v=>`<li><b>${esc(v.radio)}</b><small>${esc(v.voz)}</small><div>${v.links.map(l=>`<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('')}</div></li>`).join('')}</ul>`;
 $('credits').showModal()};
/* ---------- volume e timer ---------- */
let vol=.3,mudo=false;
/* o iPhone não deixa a página mudar o volume: ali fica só o botão de mudo, e o volume é o do aparelho */
$('console').classList.toggle('semvol',!Player.temVolume);
function volume(v,m=false){vol=Math.min(1,Math.max(0,v));mudo=m;Player.volume(vol,mudo);
 const p=Math.round(vol*100);$('fill').style.width=$('thumb').style.left=p+'%';$('vnum').textContent=mudo?'––':p;
 $('mute').classList.toggle('m',mudo);$('mute').setAttribute('aria-pressed',mudo);$('mute').setAttribute('aria-label',mudo?'Ligar o som (M)':'Tirar o som (M)');$('waves').style.display=mudo?'none':'';$('slider').setAttribute('aria-valuenow',mudo?0:p)}
const sl=$('slider'),arrasta=e=>{const r=sl.getBoundingClientRect();volume((e.clientX-r.left)/r.width)};
sl.onpointerdown=e=>{sl.setPointerCapture(e.pointerId);arrasta(e)};
sl.onpointermove=e=>{if(sl.hasPointerCapture(e.pointerId))arrasta(e)};
sl.addEventListener('wheel',e=>{e.preventDefault();volume(vol-Math.sign(e.deltaY)*.04)},{passive:false});
$('mute').onclick=()=>volume(vol,!mudo);
/* ---------- dial ---------- */
const mod=n=>((n%N)+N)%N,desk=matchMedia('(min-width:769px)'),wh=$('wheel');
/* computador: linha fina que acompanha a curva do spin, com uma seta em cada ponta */
const trilho=document.createElement('div');trilho.id='trilho';trilho.setAttribute('aria-hidden','true');
trilho.innerHTML='<svg aria-hidden="true"><mask id="vao" maskUnits="userSpaceOnUse" x="-20" y="-50" width="400" height="900"><path fill="#fff" d="M-20-50h400v900H-20z"/>'+'<circle/>'.repeat(VAGAS)+'</mask><g mask="url(#vao)"><path/></g></svg>';
const vaos=[...trilho.querySelectorAll('circle')],SOBRA=22;let meio=0,raio=0,pontas=[];
function poeTrilho(h){
 const it=passo-12;meio=h/2+SOBRA;raio=it/2+1;const X=d=>18+it/2+15*d*d,f=Math.min(2.68,(h/2+4)/passo),p=[];
 for(let i=0;i<=40;i++){const d=f*(i/20-1);p.push(X(d).toFixed(1)+' '+(meio+d*passo).toFixed(1))}
 /* a ponta da seta faz parte da mesma linha: nasce exatamente onde o arco termina e segue a inclinação dele */
 const g=Math.atan2(passo,30*f),asa=9,seta=s=>{const x=X(f),y=meio+s*f*passo,r=k=>`${(x-asa*Math.cos(g+k*.62)).toFixed(1)} ${(y-s*asa*Math.sin(g+k*.62)).toFixed(1)}`;return `M${r(-1)}L${x.toFixed(1)} ${y.toFixed(1)}L${r(1)}`};
 pontas=[-1,1].map(s=>[X(f),meio+s*f*passo]);
 trilho.querySelector('g path').setAttribute('d','M'+p.join('L')+seta(-1)+seta(1));trilho.firstChild.setAttribute('height',h+2*SOBRA);
}
let passo=118,pos=0,alvo=0,mao=null,girando=0,dente=0;
function arruma(){
 itens.forEach((e,i)=>{const d=naRoda(i-pos),a=Math.abs(d);
  e.style.transform=`translate(${Math.min(170,15*d*d)}px,${d*passo+Math.sign(d)*Math.min(1,a)*4}px) rotate(${d*10}deg) scale(${1-a*.07})`;
  e.style.opacity=Math.max(0,Math.min(1-a*.2,(2.6-a)*1.8));e.style.visibility=a>2.58?'hidden':'';e.style.zIndex=9-Math.round(a);
  e.classList.toggle('sel',a<.4);
  const v=vaos[i];v.setAttribute('cx',18+raio+Math.min(170,15*d*d));v.setAttribute('cy',meio+d*passo+Math.sign(d)*Math.min(1,a)*4);v.setAttribute('r',Math.max(0,(raio-2)*(1-a*.07)*Math.min(1,(2.6-a)*4)))});
 const n=Math.round(pos);if(n!==dente){dente=n;if(!mudo)Player.clique()}
}
/* distância até o centro, dando a volta na roda */
const naRoda=n=>((n+VAGAS/2)%VAGAS+VAGAS)%VAGAS-VAGAS/2;
const mede=()=>{const h=wh.clientHeight;if(!h)return;passo=Math.max(66,Math.min(116,h/5.15));wh.style.setProperty('--item',passo-12+'px');poeTrilho(h)};addEventListener('resize',mede);
let giroEm=0;
function gira(t){
 if(!$('tuner').open&&!desk.matches){girando=0;return}
 const dt=Math.min(.1,Math.max(0,(t-giroEm)/1000));giroEm=t;
 if(!mao){pos+=(alvo-pos)*(semMov.matches?1:1-Math.exp(-9*dt));if(Math.abs(alvo-pos)<.008){pos=alvo;if(mod(alvo)!==cur)Player.sintoniza(mod(alvo))}}
 arruma();girando=requestAnimationFrame(gira);
}
const liga=()=>{mede();alvo=cur;pos=cur-1.5;dente=Math.round(pos);arruma();if(!girando)girando=requestAnimationFrame(gira)};
$('change').onclick=()=>{$('tuner').showModal();liga()};
/* celular: soltou o dedo na rádio, ela já toca por trás; o spin só fecha quando a pessoa toca em Continuar ouvindo ou no card da rádio do meio */
function escolheu(){const k=mod(alvo);if(k!==cur)Player.sintoniza(k);if(!noAr())tocar()}
$('tuner').addEventListener('close',()=>{if(viraDisco)trocaDisco()});
$('tuner').addEventListener('click',e=>{if(e.target===$('tuner'))$('tuner').close()});
/* computador: dial aberto à esquerda e player acima do toca-discos; celular: player e seletor em tela cheia */
function lugar(){
 if(desk.matches){$('tuner').close();document.querySelector('main>section:last-child').prepend($('console'));$('arc').append(trilho,wh);liga()}
 else{$('arc').prepend($('console'));$('tuner').append(trilho,wh)}
}
desk.addEventListener('change',()=>{lugar();pinta()});
/* as setas são só desenho: um toque nelas não pode cair na rádio vizinha */
const naSeta=e=>{const r=trilho.getBoundingClientRect();return pontas.some(([x,y])=>Math.hypot(e.clientX-r.x-x,e.clientY-r.y-y)<22)};
wh.onpointerdown=e=>{wh.setPointerCapture(e.pointerId);mao={y:e.clientY,p:pos,item:e.target.closest('.item'),go:e.target.closest('.go'),last:e.clientY,t:e.timeStamp,v:0,moveu:false,seta:naSeta(e)}};
wh.onpointermove=e=>{if(!mao)return;const dt=Math.max(1,e.timeStamp-mao.t);mao.v=(e.clientY-mao.last)/dt;mao.last=e.clientY;mao.t=e.timeStamp;if(Math.abs(e.clientY-mao.y)>6)mao.moveu=true;pos=mao.p-(e.clientY-mao.y)/passo};
wh.onpointerup=wh.onpointercancel=e=>{if(!mao)return;if(mao.seta&&!mao.moveu){mao=null;return}if(e.type==='pointerup')acende();
 if(mao.moveu)alvo=Math.round(pos-(e.timeStamp-mao.t<90?Math.max(-2,Math.min(2,mao.v))*1.1:0));
 else if(mao.go&&e.type==='pointerup'){const g=mao.go;mao=null;ouvir(g);return}
 else{const d=mao.item?Math.round(naRoda(mao.item.vaga-pos)):0;
  if(mao.item&&!d&&$('tuner').open&&e.type==='pointerup'){mao=null;if(!noAr())tocar();$('tuner').close();return}
  alvo=Math.round(pos+d)}
 mao=null;if($('tuner').open&&e.type==='pointerup')escolheu()};
function ouvir(g){const k=+g.parentNode.dataset.i;if(k!==cur)Player.sintoniza(k);if(!noAr())tocar();if($('tuner').open)$('tuner').close()}
/* pelo teclado; com o dedo ou o mouse, quem resolve é o pointerup */
wh.onclick=e=>{const g=e.target.closest('.go');if(g&&!e.detail)ouvir(g)};
/* ---------- teclado ---------- */
const SETA={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1};
addEventListener('keydown',e=>{
 const k=e.key,dir=SETA[k];if(e.target.closest('input,textarea'))return;
 if($('tuner').open){if(dir){e.preventDefault();alvo+=dir}else if(k==='Enter'&&!e.target.closest('.go')){e.preventDefault();escolheu()}return}
 if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
 if(dir){e.preventDefault();e.target===sl?volume(vol+(k=='ArrowUp'||k=='ArrowRight'?.05:-.05)):Player.sintoniza(mod(cur+dir))}
 else if(k>='1'&&k<=String(N))Player.sintoniza(+k-1);
 else if(k==' '&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)alternar()}
 else if(k.toLowerCase()=='n')avancar();
 else if(k.toLowerCase()=='m')volume(vol,!mudo);
 else if(k=='L'&&e.shiftKey)abreLab();
});
/* ---------- lab (escondido) ---------- */
function abreLab(){if(!$('lab').open)$('lab').showModal()}
$('lEnd').onclick=()=>Player.lab.fim();$('lNext').onclick=()=>Player.proxima();$('lAd').onclick=()=>Player.comercial();$('lFail').onclick=()=>Player.lab.falha();
$('upM').onchange=e=>e.target.files[0]&&Player.lab.musica(e.target.files[0]);$('upC').onchange=e=>e.target.files[0]&&Player.lab.comercial(e.target.files[0]);
const peloEndereco=()=>{if(location.hash==='#lab')abreLab()};addEventListener('hashchange',peloEndereco);
/* ---------- animação viva ---------- */
/* O ritmo de cada música já vem medido do próprio áudio (pasta ritmo/): 12 faixas de som, do grave ao agudo, 20 vezes por segundo.
   Assim as ondas seguem a batida em qualquer aparelho, inclusive no iPhone, onde a página não pode ler o som enquanto toca. */
const RITMO=window.RITMO={},pedidos=new Set(),LETRAS='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',VALOR=Object.fromEntries([...LETRAS].map((c,i)=>[c,i/63]));
const chaveRitmo=item=>item.arquivo.split('/').pop().replace(/\.\w+$/,'');
function pedeRitmo(item){if(!item||!/^(audio|comerciais)\//.test(item.arquivo))return;const k=chaveRitmo(item);if(pedidos.has(k))return;pedidos.add(k);
 const c=document.createElement('script');c.src=`ritmo/${k}.js`;c.onerror=()=>{c.remove();setTimeout(()=>pedidos.delete(k),5000)};c.onload=()=>c.remove();document.head.append(c)}
const faixas=new Float32Array(12);let relTempo=-1,relEm=0;
function leRitmo(x,on,t){
 pedeRitmo(x.item);
 /* o relógio do áudio anda aos saltos em alguns celulares; entre um salto e outro, o tempo é estimado */
 if(x.tempo!==relTempo){relTempo=x.tempo;relEm=t}
 const r=RITMO[chaveRitmo(x.item)];if(!on||!r){for(let b=0;b<12;b++)faixas[b]*=.86;return}
 const q=(x.tempo+Math.min(.3,(t-relEm)/1000))*20,n=r.length/12,a=Math.min(n-1,q|0),p=Math.min(n-1,a+1),m=q-(q|0);
 for(let b=0;b<12;b++)faixas[b]=VALOR[r[a*12+b]]*(1-m)+VALOR[r[p*12+b]]*m;
}
let esperando=0,vel=0,ang=0,antes=0;
const rolos=[...document.querySelectorAll('.reel circle')],barras=[...$('wave').children];
/* ---------- estilos da onda: barras, pontos, onda e fitas, sempre no degradê da rádio ---------- */
const ONDAS=[['Barras','<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>'],
 ['Pontos','<path stroke-width="3" d="M5 12h.01M12 5h.01M12 12h.01M12 19h.01M19 12h.01M8.500 8.500h.01M8.500 15.500h.01M15.500 8.500h.01M15.500 15.500h.01"/>'],
 ['Onda','<path fill="currentColor" stroke-linejoin="round" d="M2 12c4 0 4-7 7-7s3 4 5 4 3-2 8 3c-5 5-6 3-8 3s-2 4-5 4-3-7-7-7z"/>'],
 ['Fitas','<path d="M2 12c4-11 6-11 10 0s6 11 10 0M2 12c4-5 6-5 10 0s6 5 10 0M2 12c4 8 6 8 10 0s6-8 10 0"/>']];
$('wave').insertAdjacentHTML('beforeend','<svg viewBox="0 0 360 88" preserveAspectRatio="none"><linearGradient id="grau" gradientUnits="userSpaceOnUse" x1="0" x2="360">'+[1,2,3,4].map(i=>`<stop offset="${(i-1)/3}" style="stop-color:var(--e${i})"/>`).join('')+'</linearGradient>'+rep(5,()=>'<path/>')+'</svg>');
const tracos=[...$('wave').querySelectorAll('path')];let onda=0;
function poeOnda(n){onda=(n%4+4)%4;const [nome,i]=ONDAS[onda],b=$('estilo');$('wave').dataset.estilo=onda;b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>`;b.title='Estilo da onda: '+nome;b.setAttribute('aria-label',`Estilo da onda: ${nome}. Toque para trocar`);try{localStorage.setItem('onda',onda)}catch{}}
$('estilo').onclick=()=>{poeOnda(onda+1);anim($('wave'),0)};
{let n=0;try{n=+localStorage.getItem('onda')||0}catch{}poeOnda(n)}
const curva=p=>p.map(([x,y],i)=>i?`Q${p[i-1][0].toFixed(1)} ${p[i-1][1].toFixed(1)} ${((x+p[i-1][0])/2).toFixed(1)} ${((y+p[i-1][1])/2).toFixed(1)}`:`${x} ${y}`).join('')+`L${p.at(-1)[0]} ${p.at(-1)[1].toFixed(1)}`;
const media=(a,b)=>{let s=0;for(let i=a;i<b;i++)s+=faixas[i];return s/(b-a)};
let fase=0,brilho=0;
function desenha(alturas,t,dt){
 const grave=media(0,4),medio=media(4,8),agudo=media(8,12);fase+=dt*(.5+2.2*(grave+medio)/2);
 if(onda===2)[[grave,1.5,.5],[medio,2.5,-.8],[agudo,4.5,1.2]].forEach(([e,f,v],j)=>{
  const lado=s=>Array.from({length:61},(_,i)=>{const u=i/60;return[u*360,44+s*(.9+43*Math.min(1,e*1.25)*Math.sin(Math.PI*u)**1.5*Math.abs(Math.sin(Math.PI*f*(u-.5)+fase*v+(j?0:Math.PI/2)))**1.3)]});
  tracos[j].setAttribute('d','M'+curva(lado(-1))+'L'+curva(lado(1).reverse())+'Z')});
 else tracos.forEach((c,j)=>{const e=[grave,medio,(grave+medio)/2,agudo,(medio+agudo)/2][j]*.8+grave*.2;
  c.setAttribute('d','M'+curva(Array.from({length:61},(_,i)=>{const u=i/60;return[u*360,44+42*Math.min(1,e*1.3)*Math.sin(Math.PI*u)**1.2*Math.sin(u*(15+j*2.5)+j*.9-fase*(2.2+j*.35))]})))});
}
function quadro(t){
 const dt=Math.min(.05,(t-antes)/1000);antes=t;const x=Player.tela,on=x.tocando&&!x.carregando;
 {const gira=on&&!semMov.matches&&!document.body.classList.contains('troca');vel+=((gira?200:0)-vel)*Math.min(1,dt*(gira?2.5:on?5:1.4))}ang=(ang+vel*dt)%360;
 $('vinyl').style.transform=`rotate(${ang}deg)`;$('sheen').style.transform=`rotate(${Math.sin(ang*Math.PI/180)*7}deg)`;
 rolos.forEach(r=>r.style.transform=`rotate(${ang}deg)`);
 leRitmo(x,on,t);
 {const g=media(0,4);brilho+=((on?.1+g*.3:0)-brilho)*Math.min(1,dt*(on&&g*.3+.1>brilho?12:3));$('luz').style.opacity=brilho.toFixed(3);$('luz').style.transform=semMov.matches?'':`scale(${(.92+brilho*.4).toFixed(3)})`}
 /* grave no centro, agudo nas pontas */
 const alturas=barras.map((el,i)=>{const d=Math.floor(Math.abs(i-17.5))*11/17,b=d|0,v=faixas[b]+(faixas[Math.min(11,b+1)]-faixas[b])*(d-b);return Math.min(1,Math.max(.08,v**.85*(1.05-.3*Math.sin(i*2.4)**2)))});
 if(onda<2)barras.forEach((el,i)=>{const a=onda?(2*Math.round(alturas[i]*5)+1)/11:alturas[i];el.style.clipPath=`inset(${50-50*a}% 0 round ${onda?0:9}px)`});else desenha(alturas,t,dt);
 if(!x.tocando||!x.carregando)esperando=t;$('play').classList.toggle('espera',t-esperando>350);
 $('now').textContent=relogio(x.tempo);$('total').textContent=relogio(x.duracao);$('bar').style.width=(x.duracao?Math.min(100,x.tempo/x.duracao*100):0)+'%';
 if($('lab').open){const r=Player.lab.resumo;$('lmsg').textContent=`${ESTACOES[cur].name}: ${r.desdeAd} de ${r.proxAd} músicas até o comercial. Carregados: ${r.decks.filter(Boolean).map(a=>a.split('/').pop()).join(' e ')||'nenhum'}.`}
 requestAnimationFrame(quadro);
}
/* ---------- ao abrir: uma rádio sorteada já entra no ar ---------- */
function acende(){if(!$('ligar').hidden&&!noAr())tocar()}
Player.aoMudar(pinta);volume(vol);Player.sintoniza(Math.random()*N|0);pinta();lugar();peloEndereco();requestAnimationFrame(quadro);
/* se o navegador barrar o som sem toque, o primeiro toque ou tecla em qualquer lugar liga */
Player.abre().catch(()=>{if(Player.tela.tocando)return;$('ligar').hidden=false;
 document.addEventListener('click',acende);
 addEventListener('keydown',e=>{if(!['Tab','Escape','Shift','Control','Alt','Meta'].includes(e.key)&&!e.target.closest('button,a,input'))acende()});
});
