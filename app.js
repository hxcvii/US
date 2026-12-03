const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
// tabs
$$('.tab button').forEach(b=>b.onclick=()=>{$$('.tab button').forEach(x=>x.classList.toggle('on',x==b));$$('.scr').forEach(s=>s.classList.toggle('on',s.id==b.dataset.t))});
// chips
$$('.ch button').forEach(b=>b.onclick=()=>{$$('.ch button').forEach(x=>x.classList.toggle('on',x==b));$$('.pane').forEach(p=>p.classList.toggle('on',p.id==b.dataset.p))});
// counter
function countTo(to){const el=$('#days'),t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1300),e=1-Math.pow(1-k,3);el.textContent=fa(Math.round(to*e));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
// draggable sheet
(()=>{const sh=$('#hs'),gr=sh.querySelector('.gr'),sc=sh.querySelector('.sc');const LOW=280,HIGH=104;let y0,t0,mv=false;
const set=u=>{sh.classList.remove('drag');sh.style.setProperty('--st',(u?HIGH:LOW)+'px');sh.dataset.up=u?1:0};
gr.onpointerdown=e=>{y0=e.clientY;t0=sh.offsetTop;mv=false;gr.setPointerCapture(e.pointerId);sh.classList.add('drag')};
gr.onpointermove=e=>{if(y0==null)return;const d=e.clientY-y0;if(Math.abs(d)>4)mv=true;sh.style.setProperty('--st',Math.min(LOW,Math.max(HIGH,t0+d))+'px')};
gr.onpointerup=e=>{if(y0==null)return;const d=e.clientY-y0;y0=null;if(!mv)set(sh.dataset.up!=1);else set(sh.offsetTop<(LOW+HIGH)/2+((sh.dataset.up==1)?40:-40))};
sc.addEventListener('wheel',e=>{if(sh.dataset.up!=1&&e.deltaY>0)set(true)},{passive:true});
})();
// calendar
const ev={12:['۲۰:۳۰','شام دونفره'],19:['۱۸:۰۰','تماشای فیلم با هم'],26:['۱۰:۰۰','سالگرد آشنایی']};
const g=$('#grid');['ش','ی','د','س','چ','پ','ج'].forEach(h=>g.insertAdjacentHTML('beforeend',`<div class="hh">${h}</div>`));g.insertAdjacentHTML('beforeend','<div></div>');
for(let i=1;i<=30;i++)g.insertAdjacentHTML('beforeend',`<div class="d${ev[i]?' ev':''}${i==12?' today':''}" data-d="${i}">${fa(i)}</div>`);
g.onclick=e=>{const d=e.target.closest('.d');if(!d)return;g.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));d.classList.add('sel');const n=d.dataset.d,c=$('#evc');$('#evh').textContent='رویدادهای '+fa(n)+' آذر';if(ev[n]){c.style.display='flex';c.querySelector('small').textContent=ev[n][0];c.querySelector('b').textContent=ev[n][1]}else c.style.display='none'};
// notes
const send=()=>{const i=$('#inp');if(!i.value.trim())return;const n=document.createElement('div');n.className='note me';n.append(i.value);const s=document.createElement('small');s.textContent='من — الان';n.append(s);$('#notes').append(n);i.value='';$('#lsc').scrollTop=1e5};
$('#sb').onclick=send;$('#inp').onkeydown=e=>{if(e.key=='Enter')send()};
