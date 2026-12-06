/* Step two of joining (Ken, 6 Dec): right after the email code works, offer the free word study devotional.
   MFjoin.show(hostElement, email, {es:false, done:fn}) draws it. Email / Text / "No thanks, just my account".
   Posts to the same /api/devo-subscribe the home page forms use, so nothing new is stored. */
(function(){
  var TX={
    en:{h:'You are in. One more thing:',p:'Want the free word study devotional? One word of Scripture, its Hebrew or Greek, and a short thought.',em:'By email',tx:'By text',no:'No thanks, just my account',
      d:'Daily',w:'Weekly',m:'Monthly',ph:'Mobile number',go:'Sign me up',consent:'By signing up for texts you agree to receive messages from MannaFish at this number. Message and data rates may apply. Reply STOP to stop at any time.',
      wait:'Signing you up…',okE:'Almost done: check your email and tap the button to confirm. We send nothing until you do.',okT:'Check your phone: we sent a text. Reply YES to start.',okOn:'Text devotional is on.',full:'Text devotionals are full right now. They are a free gift and every message costs money, so we have to limit them for now. Please choose email.',bad:'That did not work. Check the number or try email.',already:'You are already signed up. Nothing more to do.',skip:'Your account is ready.'},
    es:{h:'Ya estás dentro. Una cosa más:',p:'¿Quieres el devocional gratuito de estudio de palabras? Una palabra de la Escritura, su hebreo o griego, y un breve pensamiento.',em:'Por correo',tx:'Por mensaje de texto',no:'No, gracias, solo mi cuenta',
      d:'Diario',w:'Semanal',m:'Mensual',ph:'Número de celular',go:'Suscribirme',consent:'Al suscribirte a los mensajes aceptas recibir textos de MannaFish en este número. Pueden aplicar tarifas de mensajes y datos. Responde STOP para cancelar cuando quieras.',
      wait:'Suscribiendo…',okE:'Casi listo: revisa tu correo y toca el botón para confirmar. No enviamos nada hasta que lo hagas.',okT:'Revisa tu teléfono: te enviamos un texto. Responde YES para empezar.',okOn:'El devocional por texto está activado.',full:'Los devocionales por texto están completos por ahora. Son un regalo y cada mensaje cuesta dinero, así que debemos limitarlos. Elige el correo.',bad:'No funcionó. Revisa el número o elige el correo.',already:'Ya estás suscrito. No hay nada más que hacer.',skip:'Tu cuenta está lista.'}};
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  window.MFjoin={ show:function(host,email,o){
    o=o||{}; var t=TX[o.es?'es':'en'], by='Email', busy=false;
    host.hidden=false;
    host.innerHTML='<div class="mfjoin" style="border:1px solid var(--line,#ccc);border-radius:12px;padding:14px;margin:10px 0">'+
      '<b>'+t.h+'</b><p style="margin:6px 0 10px">'+t.p+'</p>'+
      '<div class="mfjrow" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><button type="button" data-by="Email" aria-pressed="true">'+t.em+'</button><button type="button" data-by="Text" aria-pressed="false">'+t.tx+'</button></div>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><select aria-label="How often" class="mfjf"><option value="Daily">'+t.d+'</option><option value="Weekly">'+t.w+'</option><option value="Monthly">'+t.m+'</option></select>'+
      '<input class="mfjp" type="tel" autocomplete="tel" placeholder="'+esc(t.ph)+'" hidden style="flex:1;min-width:160px"></div>'+
      '<p class="mfjc" hidden style="font-size:.8rem;margin:0 0 8px">'+t.consent+'</p>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="mfjgo">'+t.go+'</button><button type="button" class="mfjno">'+t.no+'</button></div>'+
      '<p class="mfjm" aria-live="polite" style="margin:8px 0 0"></p></div>';
    var q=function(s){ return host.querySelector(s); }, msg=q('.mfjm');
    host.querySelectorAll('[data-by]').forEach(function(b){ b.style.cssText='border:1px solid var(--line,#999);border-radius:999px;padding:8px 14px;font:inherit;cursor:pointer;background:none;color:inherit';
      b.addEventListener('click',function(){ by=b.dataset.by; host.querySelectorAll('[data-by]').forEach(function(x){ var on=x===b; x.setAttribute('aria-pressed',String(on)); x.style.fontWeight=on?'800':'400'; x.style.background=on?'rgba(127,127,127,.2)':'none'; });
        q('.mfjp').hidden=by!=='Text'; q('.mfjc').hidden=by!=='Text'; }); });
    host.querySelector('[data-by="Email"]').click();
    host.querySelectorAll('.mfjgo,.mfjno').forEach(function(b){ b.style.cssText='border:1px solid var(--line,#999);border-radius:999px;padding:8px 14px;font:inherit;cursor:pointer;background:none;color:inherit'; });
    q('.mfjgo').style.fontWeight='800';
    q('.mfjno').addEventListener('click',function(){ host.hidden=true; host.innerHTML=''; if(o.done) o.done('skip'); });
    q('.mfjgo').addEventListener('click',function(){ if(busy) return; var ph=q('.mfjp').value.trim();
      if(by==='Text'&&ph.replace(/\D/g,'').length<10){ msg.textContent=t.bad; return; }
      busy=true; msg.textContent=t.wait; var tz=''; try{ tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''; }catch(e){}
      var p=new URLSearchParams({'form-name':'signup',email:email,'send-by':by,'how-often':q('.mfjf').value,phone:by==='Text'?ph:'',language:o.es?'es':'en','time-zone':tz});
      fetch('/api/devo-subscribe',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:p.toString()})
        .then(function(r){ if(!r.ok) throw 0; return r.json(); })
        .then(function(j){ busy=false; try{ localStorage.setItem('mf-sub','1'); }catch(e){}
          msg.textContent=j.text==='full'?t.full:j.text==='bad'?t.bad:j.confirm?t.okE:j.text==='asked'?t.okT:j.text==='on'?t.okOn:(j.already?t.already:t.okE);
          if(j.text==='full'||j.text==='bad'){ return; } host.querySelectorAll('button,input,select').forEach(function(x){ x.disabled=true; }); if(o.done) o.done('joined'); })
        .catch(function(){ busy=false; msg.textContent=t.bad; }); });
  }};
})();
