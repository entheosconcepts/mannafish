/* Ken, 26 Dec: "I need back buttons in admin mode". A slim bar at the top of every admin page: Back (to where you came from) and Admin home. */
(function(){ if(window.self!==window.top||document.getElementById('mfAdmBack')) return;
  function go(){ var home=/^\/admin\/?$/.test(location.pathname);
    var b=document.createElement('div'); b.id='mfAdmBack'; b.setAttribute('translate','no');
    b.style.cssText='display:flex;gap:8px;align-items:center;padding:8px 10px;background:#15191f;border-bottom:1px solid rgba(255,255,255,.15);font:800 .9rem system-ui,sans-serif;position:relative;z-index:50';
    var st='background:#c0392b;color:#fff;border:0;border-radius:999px;padding:8px 14px;font:inherit;text-decoration:none;cursor:pointer';
    var back=document.createElement('button'); back.type='button'; back.textContent='‹ Back'; back.style.cssText=st;
    back.addEventListener('click',function(){ var same=false; try{ same=document.referrer&&new URL(document.referrer).origin===location.origin; }catch(e){} if(same&&history.length>1) history.back(); else location.href=home?'/':'/admin/'; });
    b.appendChild(back);
    if(!home){ var h=document.createElement('a'); h.href='/admin/'; h.textContent='🏠 Admin home'; h.style.cssText=st+';background:#2a3340'; b.appendChild(h); }
    var lg=document.createElement('a'); lg.href='/'; lg.setAttribute('aria-label','MannaFish home'); lg.style.cssText='margin-left:auto;display:flex;align-items:center'; lg.innerHTML='<img src="/brand/mannafish-wordmark-fish.webp" alt="MannaFish" style="height:28px;width:auto">'; b.appendChild(lg);
    document.body.insertBefore(b,document.body.firstChild); }
  if(document.body) go(); else document.addEventListener('DOMContentLoaded',go); })();
