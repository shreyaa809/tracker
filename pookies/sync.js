const db=supabase.createClient('https://jnttlpfjcargilbvkzed.supabase.co','sb_publishable_jugyByDLMM8lgZFOYxUbqQ_acLe16F3');
let posts=[],signed=false;
const localDraw=draw;

draw=function(){
  if(!signed){$('m').innerHTML=box('Sign in','<input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password"><button onclick="login()">Sign in</button>');return}
  localDraw();
  const theirs=posts.filter(p=>p.sender!=S.me);
  if(tab=='home'){const t=theirs.filter(p=>p.day==key());
    $('m').insertAdjacentHTML('afterbegin',box(`From ${partner()}`,t.map(show).join('')||'<p>Nothing yet today.</p>'))}
  if(tab=='past')$('m').insertAdjacentHTML('afterbegin',theirs.map(p=>box(`${esc(p.sender)}, ${p.day}`,show(p))).join(''));
};

function show(p){const b=p.body;
  return `<p style="white-space:pre-line">${esc(b.text)}</p>`+(String(b.pic).startsWith('data:image/')?`<img src="${esc(b.pic)}" alt="Selfie">`:'')}

async function login(){
  const {error}=await db.auth.signInWithPassword({email:$('em').value.trim(),password:$('pw').value});
  if(error)return alert(error.message);
  boot();
}

async function boot(){
  const {data}=await db.auth.getSession();
  if(!data.session)return draw();
  const {data:name,error}=await db.rpc('me');
  if(error||!name)return alert(error?error.message:'This email is not in the members table.');
  signed=true;S.me=name;save();draw();refresh();
}

async function refresh(){
  if(!signed)return;
  const {data,error}=await db.from('posts').select().order('id',{ascending:false}).limit(60);
  if(error)return;
  // keep only the newest check-in per person per day
  const seen={},next=data.filter(p=>p.kind=='note'||!seen[p.sender+p.day]&&(seen[p.sender+p.day]=1));
  const changed=next[0]?.id!==posts[0]?.id;
  posts=next;
  if(changed&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))draw();
}

async function post(kind,body){
  const {error}=await db.from('posts').insert({sender:S.me,day:key(),kind,body});
  if(error){alert('Not sent: '+error.message);return false}
  refresh();return true;
}

addNote=async function(){
  const v=$('note').value.trim();
  if(!v||!await post('note',{text:v}))return;
  (S.notes[key()]||=[]).push(v);save();draw();
};

send=async function(){
  const d=day();d.hi=$('hi').value;save();
  const text=`Done: ${list().filter(x=>x.d).map(x=>x.t).join(', ')||'nothing yet'}\nHighlight: ${d.hi||'-'}\n`
    +S.trackers.map(t=>`${t.q} ${t.on[key()]?'yes':'no'}`).join('\n');
  if(await post('day',{text,pic:d.pic}))alert('Sent to '+partner());
};

setInterval(refresh,30000);
document.addEventListener('visibilitychange',refresh);
boot();
