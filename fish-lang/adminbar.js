// Admin view (Ken, 3 Nov: "an admin button on this user side so when I get help testing ... toggle between admin and user to make
// initial tweaks before launching a family and friends version"). Anyone with the admin password (MF_ADMIN_KEY, the edit sheet's
// password; it is checked by the server, never kept in the page) can switch a phone or computer to Admin view: a small 🛠 Admin
// button stays in the corner with Edit this fish, the edit sheet, the admin pages and the test checklist, and "Switch to user view"
// puts everything back exactly as a visitor sees it. Loaded on every page by basket.js.
//   MFadmin.on()  MFadmin.toggle()  window.MFadminFish = function(){ return {word, key} }   (the fish on screen, for Edit this fish)
(function(){
  if(window.MFadmin||window.self!==window.top) return;   /* not inside frames (the fish card on the Bible page showed a second button) */
  function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k)||''; if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){ return ''; } }
  function on(){ return ls('mf-admin-on')==='1'&&!!ls('mf-admin-key'); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  var CHECK='https://claude.ai/artifact/2gfCAuZVbo3gFVsn2o3HVn';
  function css(){ if(document.getElementById('mfAdmCss')) return; var s=document.createElement('style'); s.id='mfAdmCss';
    s.textContent='.mfadm{position:fixed;left:10px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:95;font:700 .85rem Archivo,system-ui,sans-serif}'
      +'.mfadm>button{border:0;border-radius:999px;background:#c0392b;color:#fff;padding:8px 13px;font:800 .82rem Archivo,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 20px -8px #000}'
      +'.mfadm .p{position:absolute;left:0;bottom:44px;width:min(290px,86vw);max-height:70vh;overflow:auto;background:#15191f;color:#eaf0f0;border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:8px;box-shadow:0 20px 50px -10px #000}'
      +'.mfadm.hd>button{display:none}.mfadm.hd .p{position:fixed;left:auto;right:12px;bottom:auto}.mfadm .p[hidden]{display:none}.mfadm .p a,.mfadm .p button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;text-decoration:none;padding:9px 10px;border-radius:10px;font:700 .9rem Archivo,system-ui,sans-serif;cursor:pointer}'
      +'.mfadm .p a:hover,.mfadm .p button:hover{background:rgba(255,255,255,.08)}.mfadm .p small{display:block;color:#9fb2b6;font-weight:400;font-size:.76rem}.mfadm .p hr{border:0;border-top:1px solid rgba(255,255,255,.12);margin:6px 0}'
      +'.mfadm .p .u{color:#f5d76e}.mfadm .p .hdr{position:sticky;top:-8px;z-index:2;display:flex;align-items:center;justify-content:space-between;background:#15191f;margin:-8px -8px 4px;padding:10px 10px 8px;border-bottom:1px solid rgba(255,255,255,.15)}.mfadm .p .hdr button{width:auto;background:#c0392b;color:#fff;padding:7px 13px;border-radius:999px}';
    document.head.appendChild(s); }
  var EL=null;
  function dots(){ return document.getElementById('dots')||document.getElementById('mfDots'); }
  /* Ken, 23 Dec: "move the admin button to go underneath the 3 dots": on pages that have the ••• button, Admin is a line in its menu and opens the list right under the dots */
  function panel(){ if(!ls('mf-admin-key')) return toggle(); if(!on()){ ls('mf-admin-on','1'); bar(); try{ window.dispatchEvent(new CustomEvent('mf-admin')); }catch(e){} }
    if(!EL) return; var p=EL.querySelector('.p'), d=dots(); if(!p.hidden&&!window.__mfAdmJust){ p.hidden=true; return; } fill(p); p.hidden=false; EL.classList.toggle('hd',!!d);
    if(d){ var r=d.getBoundingClientRect(); p.style.top=Math.max(8,Math.round(r.bottom+6))+'px'; p.style.maxHeight='calc(100vh - '+(Math.round(r.bottom)+20)+'px)'; }
    setTimeout(function(){ document.addEventListener('click',function c(e){ if(!e.target.closest('.mfadm')){ p.hidden=true; document.removeEventListener('click',c); } }); },0); }
  function owner(){ return on()||ls('mf-admin-auto')==='1'; }
  /* Ken, 24 Dec: "a red admin button up top of my 3 dots, only for my account": a small red Admin pill sits right beside the ••• button (owner account only) */
  var PILL=null;
  /* Ken, 1 Jan: "the red admin button under the 3 dots. Logged in as admin up top; a button to log in as user instead. Only for people with admin access." */
  function pill(){ var d=dots(), want=!!d&&owner()&&!!ls('mf-admin-key');
    if(!want){ if(PILL){ PILL.remove(); PILL=null; } return; }
    css(); var isAdmin=on();
    if(!PILL){ PILL=document.createElement('div'); PILL.className='mfpill'; PILL.setAttribute('translate','no');
      PILL.style.cssText='position:fixed;z-index:96;display:flex;gap:6px;align-items:center;font:800 .78rem Archivo,system-ui,sans-serif';
      document.body.appendChild(PILL); }
    var key=isAdmin?'a':'u';
    if(PILL.dataset.m!==key){ PILL.dataset.m=key; var B='border:0;border-radius:999px;color:#fff;padding:0 12px;height:30px;font:inherit;cursor:pointer;box-shadow:0 6px 16px -6px #000;';
      PILL.innerHTML='<button type="button" data-p="lbl" style="'+B+(isAdmin?'background:#c0392b':'background:#3b4a63')+'">'+(isAdmin?'🛠 Logged in as admin':'Logged in as user')+'</button>'
        +'<button type="button" data-p="sw" style="'+B+(isAdmin?'background:#3b4a63':'background:#c0392b')+'">'+(isAdmin?'Log in as user':'🛠 Log in as admin')+'</button>';
      PILL.onclick=function(e){ e.stopPropagation(); var b=e.target.closest('button'); if(!b) return;
        if(b.dataset.p==='sw'){ if(on()){ ls('mf-admin-on',''); } else { ls('mf-admin-on','1'); } bar(); try{ window.dispatchEvent(new CustomEvent('mf-admin')); }catch(x){} }
        else if(on()) panel(); }; }
    var r=d.getBoundingClientRect(); PILL.style.top=Math.round(r.bottom+6)+'px'; PILL.style.right=Math.max(6,Math.round(innerWidth-r.right))+'px'; PILL.style.display=(r.bottom<0||r.top>innerHeight||d.getClientRects().length===0)?'none':'flex'; }
  var pt=0; function pillSoon(){ if(pt) return; pt=requestAnimationFrame(function(){ pt=0; pill(); }); }
  window.addEventListener('scroll',pillSoon,true); window.addEventListener('resize',pillSoon); setInterval(pill,1500);
  /* Ken, 23 Dec: signed in as the owner's account, the admin password comes by itself (/api/admin-auto). In user view a small chip brings Admin view back. */
  var CHIP=null;
  function chip(){ var want=!on()&&ls('mf-admin-auto')==='1'&&!!ls('mf-admin-key')&&!dots();
    if(!want){ if(CHIP){ CHIP.remove(); CHIP=null; } return; } css(); if(CHIP) return;
    CHIP=document.createElement('div'); CHIP.className='mfadm'; CHIP.setAttribute('translate','no'); CHIP.innerHTML='<button type="button" style="background:#444">🛠 Admin view</button>'; document.body.appendChild(CHIP);
    CHIP.firstChild.addEventListener('click',function(){ ls('mf-admin-on','1'); bar(); try{ window.dispatchEvent(new CustomEvent('mf-admin')); }catch(e){} }); }
  function bar(){ chip(); pill(); if(!on()){ if(EL){ EL.remove(); EL=null; } document.documentElement.classList.remove('mf-admin'); return; }
    document.documentElement.classList.add('mf-admin'); css(); if(EL){ EL.classList.toggle('hd',!!dots()); return; }
    EL=document.createElement('div'); EL.className='mfadm'; EL.setAttribute('translate','no');
    EL.classList.toggle('hd',!!dots());
    EL.innerHTML='<button type="button" data-a="tog" aria-expanded="false">🛠 Admin</button><div class="p" hidden></div>'; document.body.appendChild(EL);
    EL.addEventListener('click',function(e){ var b=e.target.closest('[data-a]'); if(!b) return; var a=b.dataset.a, p=EL.querySelector('.p');
      if(a==='tog'){ var open=p.hidden; p.hidden=!open; b.setAttribute('aria-expanded',String(open)); if(open) fill(p); }
      else if(a==='close'){ p.hidden=true; var tb=EL.querySelector('[data-a=tog]'); if(tb) tb.setAttribute('aria-expanded','false'); }
      else if(a==='user'){ toggle(); }
      else if(a==='out'){ logout(); }
      else if(a==='fb'&&window.MFfeedback){ p.hidden=true; MFfeedback.open(); } }); }
  function fill(p){ var f=window.MFadminFish?window.MFadminFish():null, ed='';
    if(f&&f.word){ var k=String(f.key||''), set=/^D\d/.test(k)?'daily':/^[WX]\d/.test(k)?'new':'';
      ed='<a href="/edit/?find='+encodeURIComponent(f.word)+(set?'&set='+set:'&code=en')+'">✏️ Edit this fish: '+esc(f.word)+'<small>Word size, place, lines, on the edit sheet</small></a><hr>'; }
    p.innerHTML='<div class="hdr"><b>🛠 Admin</b><button type="button" data-a="close">✕ Hide</button></div>'+ed
      +'<a href="/admin/">🏠 MannaFish dashboard<small>Everything in one place</small></a><hr>'
      +'<a href="/edit/">✏️ Edit sheet<small>Every fish; templates for word size and place</small></a><a href="/infra/">📊 Infrastructure<small>Sign-ups, running costs, sponsors</small></a><a href="/edit/rule/">⚙️ Fish rule tool<small>Word size by letters, live samples, save</small></a>'
      +'<a href="/fish/review/">✅ Review all fish<small>Tick Edit or Remove on every fish</small></a>'
      +'<a href="/fish/">🐟 The 153<small>Print, edit or ask for a change</small></a><a href="/fish/?year=1">📅 The 365</a><a href="/edit/words/">📋 364 daily words<small>List view: check any to swap</small></a>'
      +'<a href="/voices/">🎙 Voices<small>Hear the 20 voices, pick favorites</small></a>'
      +'<a href="/hubs/admin/">📍 Hubs admin</a><a href="/pond/admin/">🎣 Pond admin</a><a href="/stories/admin/">💬 Fish stories to approve</a>'
      +'<a href="/print/orders/">🛒 Card orders<small>Requests from Make the back yours</small></a>'+'<a href="/admin/status/">⚙ Settings status<small>Which settings are set</small></a><a href="/print/admin/">🖨 Print runs</a><a href="/prayers/admin/">🙏 Prayers<small>Approve prayers, add your own</small></a><a href="/flip/">🔄 Show a customer: card flip<small>Front and back, English or Spanish</small></a><a href="/proof/">🔍 Proofreading</a>'
      +'<a href="'+CHECK+'" target="_blank" rel="noopener">✅ Test checklist<small>Opens in Claude</small></a>'
      +(window.MFfeedback?'<button type="button" data-a="fb">📝 Note something to change</button>':'')
      +'<hr><button type="button" class="u" data-a="user">👤 Switch to user view<small>See it exactly as visitors do</small></button>'
      +'<button type="button" class="u" data-a="out">🚪 Log out of admin<small>Forget the admin password on this device</small></button>'; }
  // turning it on asks for the admin password once; the server checks it (the same password as the edit sheet)
  function toggle(){ if(on()){ ls('mf-admin-on',''); bar(); try{ window.dispatchEvent(new CustomEvent('mf-admin')); }catch(e){} return Promise.resolve(false); }
    var k=ls('mf-admin-key'); var ask=function(){ var v=window.prompt('Admin password (the edit sheet’s password):'); return v?v.trim():''; };
    var go=function(key){ if(!key) return Promise.resolve(false);
      return fetch('/api/edit-save',{headers:{'x-mf-key':key},cache:'no-store'}).then(function(r){
        if(r.status===401){ ls('mf-admin-key',null); window.alert('That password is not right.'); return false; }
        ls('mf-admin-key',key); ls('mf-admin-on','1'); bar(); try{ window.dispatchEvent(new CustomEvent('mf-admin')); }catch(e){} return true; })
        .catch(function(){ window.alert('Can’t reach the server just now.'); return false; }); };
    return go(k||ask()); }
  // Ken, 17 Dec: a real log out. It forgets the admin password and the admin switch on this device, so no admin button or admin tool stays anywhere.
  function logout(){ if(ls('mf-admin-auto')==='1') ls('mf-admin-auto','0'); ls('mf-admin-on',null); ls('mf-admin-key',null); bar(); try{ window.dispatchEvent(new CustomEvent('mf-admin')); }catch(e){} return Promise.resolve(false); }
  // an admin switch changed in another tab or window: follow it here too
  window.addEventListener('storage',function(e){ if(e.key==='mf-admin-on'||e.key==='mf-admin-key'||e.key===null){ bar(); try{ window.dispatchEvent(new CustomEvent('mf-admin')); }catch(x){} } });
  window.addEventListener('pageshow',function(){ bar(); });
  window.addEventListener('load',function(){ bar(); });
  function autoAdmin(){ var TK='sb-oblttpxqjvaglwfdszdg-auth-token', raw=ls(TK);
    if(!raw){ ls('mf-admin-no',null); ls('mf-admin-no2',null); if(ls('mf-admin-auto')==='1'||ls('mf-admin-auto')==='0'){ ls('mf-admin-auto',null); ls('mf-admin-on',null); ls('mf-admin-key',null); bar(); try{ window.dispatchEvent(new CustomEvent('mf-admin')); }catch(e){} } return; }   // signed out: the automatic admin goes too
    if(ls('mf-admin-auto')==='0') return;                                                      // logged out of admin on purpose: stays out until sign-out and sign-in
    if(ls('mf-admin-auto')==='1'&&ls('mf-admin-key')) return;                                  // already done on this device
    var no=+ls('mf-admin-no2')||0; if(Date.now()-no<6e4) return;   /* Ken, 1 Jan: a 'no' used to block for a whole day (and survived sign-out), so a newly added admin never got the button; now one minute, and only for a failed ask */                                // not the owner's account: ask again only after a day
    var tok=function(){ try{ var o=JSON.parse(raw); if(o&&o.access_token&&(!o.expires_at||o.expires_at*1000>Date.now()+30000)) return Promise.resolve(o.access_token); }catch(e){}
      if(window.MFacct&&MFacct.load) return MFacct.load().then(function(){ return MFacct.token(); }).catch(function(){ return ''; }); return Promise.resolve(''); };
    tok().then(function(t){ if(!t) return; return fetch('/api/admin-auto',{headers:{authorization:'Bearer '+t},cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).then(function(j){
      if(!j||!j.key){ ls('mf-admin-no2',String(Date.now())); return; }
      ls('mf-admin-key',j.key); ls('mf-admin-auto','1'); if(!ls('mf-admin-seen')){ ls('mf-admin-seen','1'); ls('mf-admin-on','1'); }
      bar(); try{ window.dispatchEvent(new CustomEvent('mf-admin')); }catch(e){} }); }).catch(function(){}); }
  window.MFadmin={on:on,toggle:toggle,logout:logout,refresh:bar,panel:panel,owner:owner};
  // Ken, 17 Dec: Admin view is no longer in the menus (visitors do not see it). Open any page with ?admin=1 to turn it on (the password is asked once).
  try{ var q=new URLSearchParams(location.search); if(q.get('admin')==='1'){ q.delete('admin'); history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash); if(!on()) setTimeout(function(){ toggle(); },600); } }catch(e){}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ bar(); autoAdmin(); }); else { bar(); autoAdmin(); }
  /* Ken, 1 Jan: the button did not show right after signing in. Try again every 3 seconds for a minute until the admin key arrives. */
  (function(){ var n=0, iv=setInterval(function(){ if(ls('mf-admin-key')||++n>20){ clearInterval(iv); return; } autoAdmin(); },3000); })();
})();
