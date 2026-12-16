/* Ken, 16 Dec: a Back button on each page instead of a lone X. Any element with data-mfback goes back to the page the person came from
   (this site only); with no earlier page it goes to its own href (the dashboard unless the page says otherwise). */
(function(){
  try{ var st=document.createElement('style'); st.textContent='.mfback{border:1px solid rgba(128,128,128,.5);border-radius:999px;padding:7px 12px;font-weight:700;font-size:.85rem;color:inherit;text-decoration:none;white-space:nowrap;background:none;cursor:pointer}'; document.head.appendChild(st); }catch(e){}
  function go(el,e){ e.preventDefault(); var ok=false; try{ ok=history.length>1&&document.referrer&&new URL(document.referrer).origin===location.origin; }catch(x){}
    if(ok) history.back(); else location.href=el.getAttribute('data-fallback')||el.getAttribute('href')||'/dash/'; }
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-mfback]'); if(b) go(b,e); });
})();
