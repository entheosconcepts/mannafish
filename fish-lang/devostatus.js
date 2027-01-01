/* Ken, 1 Jan: "when the user logs in, under the three dots, it should tell them which devotional they are signed up for, and if they are not, prompt them."
   Adds one line at the top of the ••• menu (#mfDm, #menu or #siteMenu) for signed-in people. Asks /api/my-signup with the account token; the answer is kept for 10 minutes. */
(function(){
  if(window.__mfDevo) return; window.__mfDevo=1;
  var KEY='mf-devo-st';
  function signedIn(){ try{ return Object.keys(localStorage).some(function(k){ return /^sb-.*-auth-token$/.test(k); }); }catch(e){ return false; } }
  if(!signedIn()) return;
  var es=(function(){ try{ return localStorage.getItem('mf-lang')==='es'; }catch(e){ return false; } })();
  var ST=null;   /* {freq, confirmed} or 0 for not signed up */
  var NAME={Daily:'Daily',Weekly:'Weekly',Monthly:'Monthly',Year:'Bible in a year (two a day)'};
  function cached(){ try{ var c=JSON.parse(sessionStorage.getItem(KEY)||'null'); if(c&&Date.now()-c.t<600000) return c; }catch(e){} return null; }
  function get(cb){
    var c=cached(); if(c){ cb(c.v); return; }
    function go(){ window.MFacct.load().then(function(){ return window.MFacct.token(); }).then(function(t){ if(!t) return; return fetch('/api/my-signup',{headers:{authorization:'Bearer '+t}}); })
      .then(function(r){ return r&&r.ok?r.json():null; }).then(function(j){ if(!j) return; var v=j.signup||0; try{ sessionStorage.setItem(KEY,JSON.stringify({t:Date.now(),v:v})); }catch(e){} cb(v); }).catch(function(){}); }
    if(window.MFacct&&window.MFacct.load) go(); else { var s=document.createElement('script'); s.src='/fish-lang/account.js'; s.onload=go; document.head.appendChild(s); }
  }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function html(v){
    if(v&&v.confirmed===false) return '<b>Devotional: check your email</b><small>Tap the confirm link we sent to start '+esc(NAME[v.freq]||'your devotional')+'.</small>';
    if(v) return '<b>Your devotional: '+esc(NAME[v.freq]||v.freq)+'</b><small>Tap to change it.</small>';
    return '<b>You are not signed up for a devotional</b><small>Daily, weekly, monthly, or the Bible in a year devotional. Tap here to sign up, it is free.</small>';
  }
  function put(menu){
    if(!menu||menu.hidden||menu.querySelector('.devoStat')) return;
    get(function(v){ if(menu.hidden||menu.querySelector('.devoStat')) return;
      var a=document.createElement('a'); a.className='devoStat'; a.setAttribute('role','menuitem'); a.href='/?today=1#signup-section'; a.innerHTML=html(v);
      a.style.cssText='display:block;padding:12px 14px;margin:0 0 4px;border-radius:10px;background:rgba(230,185,74,.14);color:inherit;text-decoration:none';
      var sm=a.querySelector('small'); if(sm) sm.style.cssText='display:block;font-weight:500;opacity:.75;margin-top:2px;font-size:.78rem';
      menu.insertBefore(a,menu.firstChild); });
  }
  function watch(){
    ['mfDm','menu','siteMenu'].forEach(function(id){ var m=document.getElementById(id); if(!m||m.__devo) return; m.__devo=1;
      new MutationObserver(function(){ put(m); }).observe(m,{attributes:true,attributeFilter:['hidden','class','style']});
      new MutationObserver(function(){ put(m); }).observe(m,{childList:true}); });
  }
  watch(); setInterval(watch,1500);
})();
