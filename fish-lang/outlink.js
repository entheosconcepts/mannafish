/* Ken, 30 Nov (screenshot of stepbible.org on his phone): "Whatever link takes you to this STEP Bible leaves you with no option
   to go back to where you were in the MannaFish Bible app."
   Study links to STEP Bible, Blue Letter Bible and OpenBible now open in a full-screen window inside MannaFish, with
   "‹ Back to MannaFish" at the top (and the phone's own back gesture) returning to the same place, plus "Open the site ↗"
   in case the site will not show inside the window. Any page that loads this file gets it; nothing else changes. */
(function(){
  if(window.MFout) return;
  var HOSTS=/(^|\.)(stepbible\.org|blueletterbible\.org|openbible\.info)$/i;
  var TX={en:['Back to MannaFish','Open the site','If the page stays blank, tap Open the site.'],
          es:['Volver a MannaFish','Abrir el sitio','Si la página queda en blanco, toca Abrir el sitio.']};
  function lang(){ var l=(window.MF&&window.MF.lang)||''; try{ l=l||localStorage.getItem('mf-lang')||''; }catch(e){} l=(l||document.documentElement.lang||'en').slice(0,2); return TX[l]?l:'en'; }
  function T(i){ return TX[lang()][i]; }
  var box=null, pushed=false;
  function style(){ var s=document.createElement('style');
    s.textContent='.mfout{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:#0b1622;color:#fff}'
      +'.mfout[hidden]{display:none}'
      +'.mfout .mfob{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 8px;background:#0b1622;border-bottom:1px solid rgba(255,255,255,.14)}'
      +'.mfout .mfob button,.mfout .mfob a{display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:0 14px;border-radius:999px;font:700 .95rem system-ui,-apple-system,sans-serif;text-decoration:none;cursor:pointer}'
      +'.mfout .mfok{border:0;background:#fff;color:#0b1622}'
      +'.mfout .mfoo{margin-left:auto;border:1px solid rgba(255,255,255,.35);color:#fff;background:none}'
      +'.mfout .mfoh{padding:4px 12px;font:.78rem system-ui,sans-serif;color:#9fb0c2;text-align:center}'
      +'.mfout iframe{flex:1;width:100%;border:0;background:#fff}'
      +'.mfout button:focus-visible,.mfout a:focus-visible{outline:3px solid #6c9cf0;outline-offset:2px}';
    document.head.appendChild(s); }
  function build(){ style(); box=document.createElement('div'); box.className='mfout'; box.hidden=true; box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true');
    box.innerHTML='<div class="mfob"><button type="button" class="mfok"><span aria-hidden="true">&#8249;</span><span class="mfol"></span></button>'
      +'<a class="mfoo" target="_blank" rel="noopener"><span class="mfoa"></span><span aria-hidden="true">&#8599;&#xFE0E;</span></a></div>'
      +'<div class="mfoh"></div>';
    box.querySelector('.mfok').addEventListener('click',function(){ close(true); });
    box.querySelector('.mfoo').addEventListener('click',function(){ setTimeout(function(){ close(true); },0); });
    box.addEventListener('keydown',function(e){ if(e.key==='Escape') close(true); });
    document.body.appendChild(box); }
  var bodyOv='';
  function open(url){ if(!box) build();
    box.querySelector('.mfol').textContent=T(0); box.querySelector('.mfoa').textContent=T(1); box.querySelector('.mfoh').textContent=T(2);
    box.querySelector('.mfoo').href=url;
    /* a fresh frame each time, given its address before it goes in: changing a frame's address adds to the back history, and then the
       phone's back gesture would step back inside the study page instead of closing the window */
    var old=box.querySelector('iframe'); if(old) old.remove(); var f=document.createElement('iframe'); f.title='Study page'; f.referrerPolicy='no-referrer'; f.src=url; box.appendChild(f);
    box.hidden=false;
    bodyOv=document.documentElement.style.overflow; document.documentElement.style.overflow='hidden';
    try{ history.pushState({mfout:1},''); pushed=true; }catch(e){ pushed=false; }
    box.querySelector('.mfok').focus(); }
  function close(fromButton){ if(!box||box.hidden) return; box.hidden=true; var f=box.querySelector('iframe'); if(f) f.remove();
    document.documentElement.style.overflow=bodyOv;
    if(fromButton&&pushed){ pushed=false; try{ history.back(); }catch(e){} } else pushed=false; }
  window.addEventListener('popstate',function(){ if(box&&!box.hidden){ pushed=false; close(false); } });
  document.addEventListener('click',function(e){ if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey) return;
    var a=e.target.closest&&e.target.closest('a[href]'); if(!a||(box&&box.contains(a))) return;
    var u; try{ u=new URL(a.href); }catch(er){ return; }
    if(!/^https?:$/.test(u.protocol)||!HOSTS.test(u.hostname)) return;
    e.preventDefault(); e.stopPropagation(); open(u.href); },true);
  window.MFout={open:open,close:function(){ close(true); }};
})();
