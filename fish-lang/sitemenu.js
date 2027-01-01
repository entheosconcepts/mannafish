/* Ken, 19 Dec: the ••• menu on every page (the pages that had no menu). One small script: a button in the page's top bar (or floating top right when the page has no bar) and a short list of places to go.
   A page can add its own lines before this loads: window.MF_MENU_EXTRA=[{t:'Text',h:'/link'}]. Hidden inside frames (the fish card, previews). */
(function(){
  if(window.__mfDots||window.self!==window.top) return; window.__mfDots=1;
  var d=document;
  function ls(k){ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function signedIn(){ try{ return Object.keys(localStorage).some(function(k){ return /^sb-.*-auth-token$/.test(k); }); }catch(e){ return false; } }
  var es=ls('mf-lang')==='es', T=function(a,b){ return es?b:a; };
  var st=d.createElement('style');
  st.textContent='.mfdots{flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;margin-left:8px;border-radius:50%;border:1px solid rgba(127,127,127,.45);background:transparent;color:inherit;cursor:pointer;padding:0;font:inherit}'
   +'.mfdots.fl{position:fixed;top:10px;right:10px;z-index:90;background:rgba(15,18,24,.92);color:#fff}'
   +'.mfdm{position:fixed;z-index:95;right:12px;width:min(320px,calc(100vw - 24px));max-height:calc(100vh - 80px);overflow:auto;background:#14181f;color:#f2f4f7;border:1px solid #333;border-radius:14px;padding:6px;box-shadow:0 12px 34px rgba(0,0,0,.55);font:600 .95rem/1.3 system-ui,sans-serif}'
   +'.mfdm[hidden]{display:none}.mfdm a{display:block;padding:12px 14px;border-radius:10px;color:inherit;text-decoration:none}.mfdm a:hover,.mfdm a:focus{background:rgba(127,127,127,.18)}.mfdm small{display:block;font-weight:500;opacity:.7;margin-top:2px}.mfdm hr{border:0;border-top:1px solid #2a2f38;margin:4px 8px}';
  d.head.appendChild(st);
  /* signed-in people get the admin script too (it does nothing unless the account is the owner's), on pages that do not load basket.js */
  if(signedIn()){ try{ var ds=d.createElement('script'); ds.src='/fish-lang/devostatus.js'; ds.defer=true; d.head.appendChild(ds); }catch(e){} }
  if(signedIn()&&!window.MFadmin){ try{ var as=d.createElement('script'); as.src='/fish-lang/adminbar.js'; as.defer=true; d.head.appendChild(as); }catch(e){} }
  function build(){
    var b=d.createElement('button'); b.type='button'; b.className='mfdots'; b.id='mfDots'; b.setAttribute('aria-haspopup','menu'); b.setAttribute('aria-expanded','false'); b.setAttribute('aria-label',T('More','Más'));
    b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
    var h=d.querySelector('body > header, header.top, body > .top, .wrap > .top, .top');
    if(h&&h.offsetParent!==null){ h.appendChild(b); } else { b.className+=' fl'; d.body.appendChild(b); }
    var m=d.createElement('div'); m.className='mfdm'; m.id='mfDm'; m.setAttribute('role','menu'); m.hidden=true; d.body.appendChild(m);
    function fill(){
      var who=ls('mf-who'), inn=signedIn()||!!who, x=(window.MF_MENU_EXTRA||[]), s='';
      s+=inn?'<a role="menuitem" href="/you/">'+T('Signed in','Sesión iniciada')+'<small>'+esc(who||T('Your account','Tu cuenta'))+' · '+T('My stuff','Mis cosas')+'</small></a><hr>'
            :'<a role="menuitem" href="/signin/">'+T('Sign in or sign up','Entrar o registrarse')+'<small>'+T('Free. Keeps your notes and favorites on every phone.','Gratis. Guarda tus notas y favoritos en cada teléfono.')+'</small></a><hr>';
      s+='<a role="menuitem" href="/">'+T('Home','Inicio')+'</a>'
        +'<a role="menuitem" href="/?today=1">'+T('Today’s MannaFish devotional','Devocional MannaFish de hoy')+'</a>'
        +'<a role="menuitem" href="/bible/?books=1">'+T('Bible','Biblia')+'<small>'+T('Every book and chapter','Cada libro y capítulo')+'</small></a>'
        +'<a role="menuitem" href="/dash/">'+T('My dashboard','Mi panel')+'</a>';
      if(x.length){ s+='<hr>'; x.forEach(function(e){ s+='<a role="menuitem" href="'+esc(e.h)+'">'+esc(e.t)+'</a>'; }); }
      if(window.MFadmin&&MFadmin.owner()) s+='<hr><a role="menuitem" href="#" data-adm="1">🛠 Admin<small>Edit this fish, the edit sheet, admin pages</small></a>';
      m.innerHTML=s;
    }
    function place(){ var r=b.getBoundingClientRect(); m.style.top=Math.max(8,Math.round(r.bottom+6))+'px'; }
    function close(){ m.hidden=true; b.setAttribute('aria-expanded','false'); }
    b.addEventListener('click',function(e){ e.stopPropagation(); if(!m.hidden){ close(); return; } fill(); place(); m.hidden=false; b.setAttribute('aria-expanded','true'); });
    d.addEventListener('click',function(e){ if(!m.hidden&&!e.target.closest('#mfDm,#mfDots')) close(); });
    d.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
    m.addEventListener('click',function(e){ var a=e.target.closest('a'); if(a&&a.dataset.adm){ e.preventDefault(); close(); setTimeout(function(){ MFadmin.panel(); },0); return; } if(a) close(); });
  }
  if(d.readyState==='loading') d.addEventListener('DOMContentLoaded',build); else build();
})();
