'use strict';
/* ---------- logos das rádios (avatar) e cenários do card da vitrola ---------- */
const LOGO={
 /* caneca com código de barras */
 boleto:`<path fill="#e9dfca" d="M0 0h100v100H0z"/><circle cx="50" cy="52" r="37" fill="#f4eddd"/>
  <path fill="none" stroke="#c98a2e" stroke-width="4" stroke-linecap="round" d="M39 31c-5-5 5-8 0-13M50 31c-5-5 5-8 0-13M61 31c-5-5 5-8 0-13"/>
  <path fill="none" stroke="#242321" stroke-width="6" d="M71 47h4a8.500 8.500 0 0 1 0 17h-5"/>
  <path fill="#242321" d="M27 38h46v24a16 16 0 0 1-16 16H43a16 16 0 0 1-16-16z"/>
  <path fill="#f4eddd" d="M34 46h3v18h-3zM39 46h1.500v18H39zM43 46h4v18h-4zM49 46h1.500v18H49zM53 46h2.500v18H53zM58 46h1.500v18H58zM62 46h4v18h-4z"/>`,
 /* sol nascendo na boca do violão */
 gratiluz:`<path fill="#d5e6e7" d="M0 0h100v100H0z"/><circle cx="50" cy="50" r="36" fill="#8a4f24"/><circle cx="50" cy="50" r="30.500" fill="none" stroke="#e9c79a" stroke-width="2"/><circle cx="50" cy="50" r="25" fill="#4d2a12"/>
  <clipPath id="boca"><circle cx="50" cy="50" r="25"/></clipPath><g clip-path="url(#boca)"><circle cx="50" cy="60" r="15" fill="#f0bd4f"/><path stroke="#f0bd4f" stroke-width="3.500" stroke-linecap="round" d="M50 40v-9M36 45l-6-6.500M64 45l6-6.500M31 57h-9M69 57h9"/><path fill="#6b3b19" d="M20 61h60v20H20z"/></g>
  <path stroke="#fbf3e2" stroke-width="1.300" d="M42 0v100M47.300 0v100M52.700 0v100M58 0v100"/>`,
 /* palheta com raio, presa por um prego torto */
 tetano:`<path fill="#f3e6dd" d="M0 0h100v100H0z"/><path fill="#d9432f" d="M50 86c-7 0-33-34-33-52 0-13 16-18 33-18s33 5 33 18c0 18-26 52-33 52z"/><path fill="none" stroke="#ffffff55" stroke-width="2.500" stroke-linecap="round" d="M25 33c1-6 11-9 21-9.500"/>
  <path fill="#fbf4ea" d="M56 27L36 52h12l-5 21 22-28H52z"/><path fill="#111216" d="M69 15l14-7 3 6-14 7zM75 20l4-2 7 16-1.500 5-3.500-3z"/>`,
 /* sol no horizonte e a estrada como equalizador */
 marginal:`<path fill="#16213b" d="M0 0h100v100H0z"/><clipPath id="ceu"><path d="M0 0h100v55H0z"/></clipPath><g clip-path="url(#ceu)"><circle cx="50" cy="50" r="29" fill="#ef7a55"/><path fill="#16213b" d="M0 35h100v2.500H0zM0 42h100v3.500H0zM0 49.500h100v4H0z"/></g>
  <path fill="#24335a" d="M0 57h100v43H0z"/><path fill="#8fa6d8" d="M46 57h8l30 43H16z"/><path fill="#16213b" d="M47.500 57h5l24 43h-53z"/><path fill="#f6d9c9" d="M49.300 60h1.400l.5 6h-2.400zM48.600 70h2.800l.7 9h-4.200zM47.600 84h4.800l1 16h-6.800z"/>`};
const logo=e=>`<svg viewBox="0 0 100 100" aria-hidden="true">${LOGO[e.id].replace(/(boca|ceu)(?=["\)])/g,'$1'+(logo.n=(logo.n||0)+1))}</svg>`;

const rep_=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const CENA={
 /* quarto à noite, chuva na janela, gato no parapeito */
 boleto:`<path fill="#f1ece2" d="M0 0h600v430H0z"/><path fill="#e9e2d5" d="M0 352h600v78H0z"/><path fill="#f8f5ee" d="M0 348h600v6H0z"/>
  <g transform="translate(-4 14)"><rect x="34" y="50" width="214" height="152" rx="16" fill="#fbf9f4"/><clipPath id="vidro"><rect x="44" y="60" width="194" height="134" rx="9"/></clipPath>
  <g clip-path="url(#vidro)"><path fill="#d9dee6" d="M40 50h210v200H40z"/><circle class="respira" cx="112" cy="94" r="21" fill="#f8efd9"/><g transform="translate(0 -56)"><path fill="#c9d0db" d="M40 212h28v-30h26v18h20v-46h32v34h22v-20h28v52h50v60H40z"/><path fill="#efdfb9" d="M122 166h6v7h-6zM134 182h6v7h-6zM76 194h6v7h-6zM204 182h6v7h-6z"/></g>
  <g class="chuva" stroke="#f5f7fa" stroke-width="2" stroke-linecap="round">${rep_(26,i=>`<path d="M${46+i*37%196} ${i*53%200-130}l-3 15M${46+i*37%196} ${i*53%200+70}l-3 15"/>`)}</g></g>
  <path fill="#fbf9f4" d="M138 56h6v144h-6z"/><rect x="24" y="194" width="234" height="13" rx="6.500" fill="#fffdf8"/>
  <g fill="#8f8778" transform="translate(-136 -70)"><path class="rabo" d="M214 262c14 0 20 10 15 24-2 6-8 4-6-1 3-9 0-14-10-14z"/><path d="M186 264c-3-22 5-36 17-36s20 14 17 36z"/><path d="M190 226l-2-17 10 7h9l10-7-2 17a12.500 12.500 0 0 1-25 0z"/></g></g>
  <path stroke="#cfc5b1" stroke-width="3" d="M556 0v74"/><path class="respira" fill="#f9efd6" d="M530 100h52l44 160H486z"/><path fill="#d8c9aa" d="M536 74h40l14 28h-68z"/>`,
 /* varanda, morros, varal de luzes e samambaia ao vento */
 gratiluz:`<path fill="#edf4f4" d="M0 0h600v430H0z"/><circle class="respira" cx="150" cy="156" r="86" fill="#f8f0d8"/><circle cx="150" cy="156" r="54" fill="#f6e2b0"/>
  <g class="nuvem" fill="#fbfdfd"><path d="M40 128a18 18 0 0 1 34-7 14 14 0 0 1 22 12 11 11 0 0 1-3 21H44a13 13 0 0 1-4-26z"/><path d="M430 74a16 16 0 0 1 31-6 13 13 0 0 1 20 11 10 10 0 0 1-3 19h-44a12 12 0 0 1-4-24z"/></g>
  <path fill="#dfeae6" d="M0 262c80-60 150-50 230-8s210 30 370-44v220H0z"/><path fill="#d2e1db" d="M0 312c110-44 200-22 300 4s200 14 300-26v140H0z"/>
  <path fill="#efe5d6" d="M0 366h600v64H0z"/><path fill="#f8f2e8" d="M0 360h600v8H0z"/><path stroke="#f8f2e8" stroke-width="7" d="${rep_(16,i=>`M${18+i*38} 318v46`)}"/><path fill="#fbf7ef" d="M0 310h600v10H0z"/>
  <path fill="none" stroke="#c9b99c" stroke-width="2" d="M0 22q150 62 300 20t300-8"/><g fill="#f3d58f">${rep_(9,i=>`<circle class="pisca" style="animation-delay:${-i*.9}s" cx="${36+i*66}" cy="${[41,52,58,56,49,41,38,38,40][i]}" r="7"/>`)}</g>
  <g class="balanca" style="transform-origin:566px 40px"><path stroke="#c2ab88" stroke-width="2.500" d="M566 38v92"/><path fill="none" stroke="#a9c6b6" stroke-width="9" stroke-linecap="round" d="M566 146c-26-8-38 10-40 42M566 146c-14 2-20 26-18 56M566 146c4 12 4 36 2 66M566 146c14 2 20 26 20 52M566 146c24-6 34 8 38 34"/><path fill="#d9b48c" d="M546 128h40l-6 26h-28z"/></g>`,
 /* garagem: portão, lâmpada pendurada e caixa de som vibrando */
 tetano:`<path fill="#f5ebe7" d="M0 0h600v430H0z"/><g fill="#eee0db">${rep_(8,i=>`<path d="M0 ${20+i*42}h600v5H0z"/>`)}</g><path fill="#e8dbd6" d="M0 356h600v74H0z"/><path fill="#fbf5f2" d="M0 352h600v6H0z"/>
  <g transform="rotate(-4 76 160)"><rect x="34" y="98" width="86" height="118" rx="6" fill="#fdf9f6"/><path fill="#e9b3a9" d="M82 112l-28 40h16l-8 38 32-48H78z"/></g>
  <g class="balanca" style="transform-origin:186px 0"><path stroke="#cbb5ae" stroke-width="3" d="M186 0v96"/><circle class="tremula" cx="186" cy="124" r="50" fill="#fbf0d6"/><path fill="#b9a49d" d="M177 92h18v17h-18z"/><path fill="#f4dc9e" d="M178 108h16c0 8 9 11 9 22a17 17 0 0 1-34 0c0-11 9-14 9-22z"/></g>
  <g><rect x="536" y="212" width="110" height="152" rx="12" fill="#d8c8c2"/><rect x="545" y="236" width="92" height="118" rx="8" fill="#e6d9d4"/><circle class="cone" cx="586" cy="296" r="38" fill="#cdbab3"/><circle class="cone" cx="586" cy="296" r="15" fill="#e9b3a9"/><g fill="#f7efeb"><circle cx="552" cy="224" r="4"/><circle cx="565" cy="224" r="4"/><circle cx="578" cy="224" r="4"/></g></g>
  <path fill="none" stroke="#d3b3aa" stroke-width="5" stroke-linecap="round" d="M540 340c-60 0-40 46-130 44S250 350 170 384 60 400-10 388"/>`,
 /* cidade ao anoitecer, carros passando no viaduto */
 marginal:`<path fill="#e9ebf5" d="M0 0h600v430H0z"/><circle class="respira" cx="150" cy="184" r="104" fill="#f3e6e4"/><circle cx="150" cy="184" r="78" fill="#f5cfc0"/><path fill="#e9ebf5" d="M60 184h180v5H60zM60 204h180v7H60zM60 226h180v9H60z"/>
  <g fill="#ffffff">${rep_(12,i=>`<circle class="pisca" style="animation-delay:${-i*.8}s" cx="${20+i*137%570}" cy="${22+i*61%110}" r="2.200"/>`)}</g>
  <path fill="#d6dbec" d="M0 262h44v-46h40v66h30v-36h44v46h34v-70h26v58h330v-90h30v-44h22v150h30v110H0z"/><path fill="#c8cfe5" d="M0 300h26v-52h34v60h50v-28h38v30h400v-84h34v52h18v130H0z"/>
  <g fill="#f8e3c9">${rep_(12,i=>`<path class="pisca" style="animation-delay:${-i*1.7}s" d="M${[34,44,60,70,132,120,556,566,10,574,556,46][i]} ${[262,276,232,248,292,292,240,256,276,270,278,292][i]}h6v8h-6z"/>`)}</g>
  <path fill="#bcc4de" d="M0 344h600v6H0z"/><path fill="#dadfef" d="M0 350h600v80H0z"/><path stroke="#f4f6fc" stroke-width="4" stroke-dasharray="34 26" d="M0 392h600"/>
  <g class="carro"><rect x="-60" y="365" width="40" height="8" rx="4" fill="#f5a68e"/></g><g class="carro volta"><rect x="620" y="407" width="46" height="8" rx="4" fill="#fffaf0"/></g>`};
const cena=e=>`<svg viewBox="0 0 600 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${CENA[e.id]}</svg>`;
