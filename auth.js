const CFG=window.US_CONFIG||{},DEMO=!CFG.url;
const E=u=>u+'@usapp.app';
const show=id=>$$('.ov').forEach(o=>o.classList.toggle('on',o.id==id));
const say=(s,t)=>{$(s).textContent=t||''};
let sb,me,sp,names={},chan,mode='in',link='';
const T=n=>new Date(n.created_at).toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'});
function addNote(n){if($('#n'+n.id))return;const d=document.createElement('div');d.id='n'+n.id;d.className='note'+(n.user_id==me.id?' me':'');d.append(n.body);const s=document.createElement('small');s.textContent=(names[n.user_id]||'او')+' — '+T(n);d.append(s);$('#notes').append(d)}
async function route(s){
 if(!s){me=null;return show('auth')}
 me=s.user;const md=me.user_metadata||{};
 await sb.from('profiles').upsert({id:me.id,name:md.name||md.full_name||(me.email||'').split('@')[0]},{ignoreDuplicates:true});
 const {data:m}=await sb.from('members').select('space_id,spaces(start_date)').eq('user_id',me.id).maybeSingle();
 if(!m){const c=localStorage.getItem('us_join');if(c){$('#jc').value=c;say('#perr','کد دعوت پیدا شد. برای اتصال، دکمه اتصال را بزنید.')}return show('pair')}
 sp=m;enter();
}
async function enter(){
 show('');countTo(Math.max(0,Math.floor((Date.now()-new Date(sp.spaces.start_date))/864e5)));
 const {data:ms}=await sb.from('members').select('user_id').eq('space_id',sp.space_id);
 const {data:ps}=await sb.from('profiles').select('id,name').in('id',(ms||[]).map(x=>x.user_id));
 names={};(ps||[]).forEach(p=>names[p.id]=p.name);
 const o=[...(ps||[])].sort((a,b)=>(b.id==me.id)-(a.id==me.id));
 $$('.av').forEach(a=>a.querySelectorAll('i').forEach((i,k)=>i.textContent=((o[k]||{}).name||'؟')[0]));
 const {data:ns}=await sb.from('notes').select('*').eq('space_id',sp.space_id).order('created_at').limit(200);
 $('#notes').innerHTML='';(ns||[]).forEach(addNote);$('#lsc').scrollTop=1e5;
 if(chan)sb.removeChannel(chan);
 chan=sb.channel('n'+sp.space_id).on('postgres_changes',{event:'INSERT',schema:'public',table:'notes',filter:'space_id=eq.'+sp.space_id},p=>{addNote(p.new);$('#lsc').scrollTop=1e5}).subscribe();
}
async function invite(){
 const {data:c,error}=await sb.rpc('create_invite');
 if(error)return say('#perr',error.message=='full'?'شما هر دو متصل هستید.':'خطا: '+error.message);
 showInvite(c);
}
function showInvite(c){
 link=location.origin+'/?join='+c;$('#ic').textContent=c;
 const q=qrcode(0,'M');q.addData(link);q.make();$('#qr').innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});show('inv');
}
function boot(){
 $('#ld').classList.remove('on');
 const h=location.hash.slice(1);
 if(DEMO){countTo(412);if(['auth','pair'].includes(h))show(h);if(h=='inv')showInvite('K7M2QX9P');return}
 const j=new URLSearchParams(location.search).get('join');if(j){localStorage.setItem('us_join',j.toUpperCase());history.replaceState({},'',location.pathname)}
 sb=supabase.createClient(CFG.url,CFG.key);show('ld');
 sb.auth.onAuthStateChange((ev,s)=>{if(ev!='TOKEN_REFRESHED')setTimeout(()=>route(s),0)});
}
$$('.seg button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;$$('.seg button').forEach(x=>x.classList.toggle('on',x==b));$('#nmw').style.display=mode=='up'?'block':'none';$('#go').textContent=mode=='up'?'ساخت حساب':'ورود';$('#pw').autocomplete=mode=='up'?'new-password':'current-password'});
$('#go').onclick=async()=>{
 const u=$('#un').value.trim().toLowerCase(),p=$('#pw').value,n=$('#nm').value.trim();
 if(DEMO)return say('#aerr','برای فعال شدن، فایل config.js را تنظیم کنید.');
 if(!/^[a-z0-9_.]{3,20}$/.test(u))return say('#aerr','نام کاربری: ۳ تا ۲۰ حرف انگلیسی، عدد، _ یا .');
 if(p.length<8)return say('#aerr','رمز عبور حداقل ۸ کاراکتر باشد.');
 if(mode=='up'&&!n)return say('#aerr','نام نمایشی را بنویسید.');
 say('#aerr','لطفاً صبر کنید…');
 const r=mode=='up'?await sb.auth.signUp({email:E(u),password:p,options:{data:{name:n}}}):await sb.auth.signInWithPassword({email:E(u),password:p});
 if(r.error){const m=r.error.message;return say('#aerr',/Invalid login/i.test(m)?'نام کاربری یا رمز اشتباه است.':/registered|already/i.test(m)?'این نام کاربری قبلاً گرفته شده.':'خطا: '+m)}
 if(!r.data.session)say('#aerr','تأیید ایمیل در Supabase باید خاموش باشد (راهنمای نصب).');
};
$('#gg').onclick=()=>DEMO?say('#aerr','ابتدا Supabase را تنظیم کنید.'):sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});
$('#mk').onclick=async()=>{const {error}=await sb.rpc('create_space',{p_start:$('#sd').value||null});if(error)return say('#perr','خطا: '+error.message);invite()};
$('#jn').onclick=async()=>{const c=$('#jc').value.trim().toUpperCase();if(!c)return;const {error}=await sb.rpc('accept_invite',{p_code:c});if(error)return say('#perr','کد نامعتبر، استفاده‌شده یا منقضی است.');localStorage.removeItem('us_join');route((await sb.auth.getSession()).data.session)};
$('#goapp').onclick=async()=>route((await sb.auth.getSession()).data.session);
$('#sh').onclick=()=>navigator.share?navigator.share({title:'US',text:'به فضای مشترک ما بپیوند',url:link}).catch(()=>{}):navigator.clipboard.writeText(link);
$('#cp').onclick=()=>{navigator.clipboard.writeText(link);$('#cp').textContent='کپی شد ✓'};
$('#mi').onclick=()=>DEMO?showInvite('K7M2QX9P'):invite();
$('#lo').onclick=$('#so1').onclick=()=>sb&&sb.auth.signOut();
$('#sd').value=new Date().toISOString().slice(0,10);
// notes
const sendR=async()=>{const i=$('#inp'),t=i.value.trim();if(!t||DEMO||!sp)return;i.value='';const {data}=await sb.from('notes').insert({space_id:sp.space_id,user_id:me.id,body:t.slice(0,500)}).select().single();if(data){addNote(data);$('#lsc').scrollTop=1e5}};
if(!DEMO){$('#sb').onclick=sendR;$('#inp').onkeydown=e=>{if(e.key=='Enter')sendR()}}
// PWA
let ip;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;$('#ins').style.display='flex'});
$('#ins').onclick=()=>ip&&ip.prompt();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')&&!DEMO)navigator.serviceWorker.register('sw.js').catch(()=>{});
boot();
