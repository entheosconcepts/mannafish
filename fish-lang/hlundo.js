// Undo and redo for highlights (Ken, 17 Dec: "for highlighting scripture in verses, we need an undo and redo, Control-Z and the other command").
// Every change to the highlight list (localStorage "mf-hl": a drag, a tap, a colour, clear this chapter, clear all) is one step. Ctrl/Cmd+Z undoes it,
// Ctrl+Y or Ctrl/Cmd+Shift+Z redoes it, and pages can call MFhlUndo.undo() / .redo() from buttons. The account copy follows (removed ones are told to the
// cloud, put-back ones are sent again). Pages repaint on the "mf-hl-undo" event. Steps are kept for this visit only (the last 100).
(function(){
  if(window.MFhlUndo) return;
  var K='mf-hl', U=[], R=[], busy=false, open=false, raw=Storage.prototype.setItem, rem=Storage.prototype.removeItem;
  function cur(){ try{ return localStorage.getItem(K)||'{}'; }catch(e){ return '{}'; } }
  function note(prev){ if(busy||open) return; open=true; setTimeout(function(){ open=false; if(cur()!==prev){ U.push(prev); if(U.length>100) U.shift(); R=[]; ui(); } },0); }
  Storage.prototype.setItem=function(k,v){ if(this===window.localStorage&&k===K&&!busy&&!open){ var p=cur(); raw.apply(this,arguments); if(String(v)!==p) note(p); else { /* no change */ } return; } return raw.apply(this,arguments); };
  Storage.prototype.removeItem=function(k){ if(this===window.localStorage&&k===K&&!busy&&!open){ var p=cur(); rem.apply(this,arguments); if(p!=='{}') note(p); return; } return rem.apply(this,arguments); };
  function J(s){ try{ return JSON.parse(s)||{}; }catch(e){ return {}; } }
  function refVer(key,x){ return x&&x.kind==='note'?[key,'note']:[(x&&x.ref)||key,(x&&x.ver)||'']; }
  function sync(before,after){ var cl=window.MFcloudHl&&MFcloudHl.on&&MFcloudHl.on(), G=[]; try{ G=JSON.parse(localStorage.getItem('mf-hl-del')||'[]')||[]; }catch(e){}
    Object.keys(before).forEach(function(k){ if(after[k]) return; var rv=refVer(k,before[k]); if(cl) MFcloudHl.del(rv[0],rv[1]); else if(before[k].kind!=='note') G.push(rv); });
    Object.keys(after).forEach(function(k){ if(before[k]) return; var rv=refVer(k,after[k]); G=G.filter(function(d){ return !(d[0]===rv[0]&&d[1]===rv[1]); }); if(cl) MFcloudHl.add(rv[0],rv[1],after[k].c); });
    try{ raw.call(localStorage,'mf-hl-del',JSON.stringify(G.slice(-2000))); }catch(e){}
    if(window.MFacct&&MFacct.touch) try{ MFacct.touch('hl'); }catch(e){} }
  function apply(snapshot){ var before=J(cur()); busy=true; try{ raw.call(localStorage,K,snapshot); }catch(e){} busy=false; sync(before,J(snapshot)); ui();
    try{ window.dispatchEvent(new CustomEvent('mf-hl-undo')); }catch(e){} }
  function undo(){ if(!U.length) return false; R.push(cur()); apply(U.pop()); return true; }
  function redo(){ if(!R.length) return false; U.push(cur()); apply(R.pop()); return true; }
  function ui(){ [].forEach.call(document.querySelectorAll('[data-hlu="undo"]'),function(b){ b.disabled=!U.length; }); [].forEach.call(document.querySelectorAll('[data-hlu="redo"]'),function(b){ b.disabled=!R.length; }); }
  document.addEventListener('keydown',function(e){ var t=e.target, tag=t&&t.tagName; if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable)) return;
    if(!(e.ctrlKey||e.metaKey)||e.altKey) return; var k=String(e.key).toLowerCase(), did=false;
    if(k==='z'&&!e.shiftKey) did=undo(); else if(k==='y'||(k==='z'&&e.shiftKey)) did=redo(); else return;
    if(did) e.preventDefault(); },true);
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-hlu]'); if(!b||b.disabled) return; e.preventDefault(); if(b.dataset.hlu==='undo') undo(); else redo(); });
  window.MFhlUndo={undo:undo,redo:redo,canUndo:function(){ return U.length>0; },canRedo:function(){ return R.length>0; },ui:ui};
})();
