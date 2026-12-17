// The voice menu (Ken, 26 Oct: "On the listen button I would like a drop down option with several voices to choose from and give
// the user the option to select whichever one as default wherever the play button is available").
// A small ▾ beside a play button opens the voices; ▶ beside each one plays a sample; picking one makes it the voice everywhere.
//   MFvoice.attach(button, {mode:'natural'|'device', lang:function(){ return 'es'; }, wrap:true (button and ▾ kept together)})
//     natural: MannaFish's natural voices (Today, Time with God, the game; mf-voice, kept with the account)
//     device:  this phone's own voices for that language (the Bible and Plans read whole chapters with them; mf-dvoice-<lang>)
//   MFvoice.get()  MFvoice.device(lang) -> the chosen SpeechSynthesisVoice or null
//   window event 'mfvoice' {detail:{v}} when the natural voice changes, so a page can update its own voice lists
(function(){
  if(window.MFvoice) return;
  var NAT=[['thunder','Thunder','very deep, grand','muy grave, solemne'],['titan','Titan','colossal, the deepest bass','bajo colosal, el más profundo'],['elder','Elder','wise grandfather, a little gravelly','abuelo sabio, algo rasposo'],['narrator','Narrator','classic Bible reader','lector bíblico clásico'],['pastor','Pastor','warm, kind, middle-aged','cálido y amable, de mediana edad'],['herald','Herald','bold, ringing, joyful','audaz, resonante, gozoso'],['prophet','Prophet','fervent, passionate','ferviente, apasionado'],['rally','Rally','energetic, encouraging man','enérgico, que anima'],['jubilee','Jubilee','joyful, bold, full of praise','gozoso, lleno de alabanza'],['tale','Tale','expressive storyteller','narrador expresivo'],['awe','Awe','full of wonder, lively','lleno de asombro, animado'],['cowboy','Cowboy','easygoing Texan','tejano tranquilo'],['grace','Grace','deep, mature woman','mujer madura y grave'],['canyon','Canyon','the lowest, velvety woman','la voz de mujer más grave'],['deborah','Deborah','strong, commanding woman','mujer fuerte y decidida'],['magnolia','Magnolia','sweet Southern woman','mujer dulce del sur'],['sunrise','Sunrise','upbeat, enthusiastic host','animada y entusiasta'],['sparkle','Sparkle','bright, lively, very expressive','viva, muy expresiva'],['shimmer','Shimmer','soft, clear woman','mujer suave y clara'],['alloy','Alloy','clear, neutral','clara y neutral']];   // Ken, 2 Nov: more varieties
  var TX={en:['Choose a narrator','Your pick is used everywhere you press play.','My phone’s voice','Hear it','is your voice now','This phone’s voices. Your pick is used for the Bible and Plans.','No voices on this phone for this language.','Close'],
    es:['Elige un narrador','Tu elección se usa en todo lugar donde tocas reproducir.','La voz de mi teléfono','Escuchar','es tu voz ahora','Las voces de este teléfono. Tu elección se usa en la Biblia y los Planes.','Este teléfono no tiene voces para este idioma.','Cerrar'],
    tl:['Pumili ng boses','Gagamitin ang pinili mo saan ka man pumindot ng play.','Boses ng aking telepono','Pakinggan','ang boses mo ngayon','Mga boses ng teleponong ito. Para sa Bibliya at Mga Plano.','Walang boses sa teleponong ito para sa wikang ito.','Isara'],
    zh:['选择声音','你的选择会用在所有播放按钮上。','我手机的声音','试听','现在是你的声音','这部手机的声音。用于圣经和计划。','这部手机没有这种语言的声音。','关闭'],
    hi:['आवाज़ चुनें','आपकी चुनी आवाज़ हर जगह चलेगी जहाँ आप प्ले दबाते हैं।','मेरे फ़ोन की आवाज़','सुनें','अब आपकी आवाज़ है','इस फ़ोन की आवाज़ें। बाइबल और योजनाओं के लिए।','इस फ़ोन पर इस भाषा की कोई आवाज़ नहीं है।','बंद करें'],
    el:['Διαλέξτε φωνή','Η επιλογή σας ισχύει παντού όπου πατάτε αναπαραγωγή.','Η φωνή του κινητού μου','Ακούστε','είναι τώρα η φωνή σας','Οι φωνές αυτού του κινητού. Για τη Βίβλο και τα Πλάνα.','Δεν υπάρχουν φωνές για αυτή τη γλώσσα.','Κλείσιμο'],
    de:['Stimme wählen','Deine Wahl gilt überall, wo du auf Abspielen tippst.','Die Stimme meines Telefons','Anhören','ist jetzt deine Stimme','Die Stimmen dieses Telefons. Für die Bibel und die Pläne.','Keine Stimmen für diese Sprache auf diesem Telefon.','Schließen'],
    ko:['목소리 선택','고른 목소리는 재생 버튼이 있는 모든 곳에서 쓰입니다.','내 휴대폰 목소리','듣기','이(가) 이제 내 목소리입니다','이 휴대폰의 목소리. 성경과 계획에 쓰입니다.','이 휴대폰에는 이 언어의 목소리가 없습니다.','닫기'],
    he:['בחרו קול','הבחירה שלכם תשמש בכל מקום שבו לוחצים על הפעלה.','הקול של הטלפון שלי','האזינו','הוא עכשיו הקול שלכם','הקולות של הטלפון הזה. לתנ״ך ולתוכניות.','אין בטלפון הזה קולות לשפה הזו.','סגירה'],
    ar:['اختر صوتًا','يُستخدم اختيارك في كل مكان تضغط فيه تشغيل.','صوت هاتفي','استمع','هو صوتك الآن','أصوات هذا الهاتف. للكتاب المقدس والخطط.','لا توجد أصوات لهذه اللغة على هذا الهاتف.','إغلاق'],ru:["Выберите голос","Ваш выбор будет звучать везде, где вы нажимаете «Слушать».","Голос моего телефона","Послушать","теперь ваш голос","Голоса этого телефона. Ваш выбор используется для Библии и Планов.","На этом телефоне нет голосов для этого языка.","Закрыть"]};
  var LP={en:'en',es:'es',tl:'(fil|tl)',zh:'(zh|cmn)',hi:'hi',el:'el',de:'de',ko:'ko',he:'(he|iw)',ar:'ar',ru:"ru"};
  var SAMPLE={en:'The Lord is my shepherd; I shall not want.',es:'El Señor es mi pastor; nada me faltará.',tl:'Ang Panginoon ay aking pastor; hindi ako mangangailangan.',zh:'耶和华是我的牧者，我必不致缺乏。',
    hi:'यहोवा मेरा चरवाहा है, मुझे कुछ घटी न होगी।',el:'Ο Κύριος με ποιμαίνει· δεν θα μου λείψει τίποτα.',de:'Der Herr ist mein Hirte; mir wird nichts mangeln.',ko:'여호와는 나의 목자시니 내게 부족함이 없으리로다',
    he:'יהוה רעי לא אחסר.',ar:'الرب راعيّ فلا يعوزني شيء.',ru:"Господь — Пастырь мой; я ни в чем не буду нуждаться."};
  var NARW={en:'Narrator',es:'Narrador',tl:'Tagapagsalaysay',zh:'旁白',hi:'वाचक',el:'Αφηγητής',de:'Sprecher',ko:'내레이터',he:'מקריא',ar:'الراوي',ru:'Диктор'}, CHG={en:'tap to change',es:'toca para cambiar'};
  /* Ken, 30 Nov (screenshot of another app's player): "I like the Switch Narrator icon / words". label:true writes these words beside the icon */
  var SWN={en:'Switch Narrator',es:'Cambiar narrador',tl:'Palitan ang tagapagsalaysay',zh:'切换旁白',hi:'वाचक बदलें',el:'Αλλαγή αφηγητή',de:'Sprecher wechseln',ko:'내레이터 변경',he:'החלפת מקריא',ar:'تغيير الراوي',ru:'Сменить диктора'};
  // a small person speaking (head, shoulders, sound waves): the narrator button
  var ICON='<svg class="vpi" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="7.5" r="3.3"/><path d="M3 21v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2"/><path d="M17.3 6a4.2 4.2 0 0 1 0 5"/><path d="M20 3.8a7.6 7.6 0 0 1 0 9.4"/></svg>';
  function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
  function uiLang(){ var l=(window.MF&&window.MF.lang)||ls('mf-lang')||(document.documentElement.lang||'en').slice(0,2); return TX[l]?l:'en'; }
  function T(i){ return (TX[uiLang()]||TX.en)[i]; }
  // the listening speed, kept as mf-speed (the same setting as the Today player, the Translator and You → Settings)
  /* Ken, 16 Nov: the same listening speeds as Apple Podcasts */
  var SPL=[0.8,1,1.3,1.5,1.8,2], SPW={en:'Speed',es:'Velocidad',tl:'Bilis',zh:'语速',hi:'गति',el:'Ταχύτητα',de:'Tempo',ko:'속도',he:'מהירות',ar:'السرعة',ru:'Скорость'};
  function nearest(r){ var b=SPL[0]; SPL.forEach(function(x){ if(Math.abs(x-r)<Math.abs(b-r)) b=x; }); return b; }   /* a speed saved before (0.75, 1.25, 1.75) moves to the nearest one now offered */
  function speed(def){ var r=+ls('mf-speed'); return r>0?nearest(r):nearest(def||1.3); }
  function setSpeed(r){ ls('mf-speed',String(r)); if(window.MFacct&&MFacct.touch) MFacct.touch('set'); try{ window.dispatchEvent(new CustomEvent('mfspeed',{detail:{r:r}})); }catch(e){} }
  /* Ken, 16 Dec: four narrators for visitors; the rest stay in the admin view */
  try{ if(document.documentElement.className.indexOf('mf-admin')<0) NAT=NAT.filter(function(o){ return /^(thunder|cowboy|shimmer|grace)$/.test(o[0]); }); }catch(e){}
  function get(){ var v=ls('mf-voice')||''; return NAT.some(function(o){ return o[0]===v; })?v:'thunder'; }   /* Ken, 11 Nov: Thunder is the default narrator for the Bible app and the devotional */
  function setNat(v){ ls('mf-voice',v); if(window.MFacct&&MFacct.touch) MFacct.touch('set');
    try{ window.dispatchEvent(new CustomEvent('mfvoice',{detail:{v:v}})); }catch(e){} }
  function devVoices(){ return []; }   // the phone's own voices are never offered (Ken, 6 Nov)
  function device(lang){ var name=ls('mf-dvoice-'+lang); if(!name) return null; return devVoices(lang).filter(function(v){ return v.voiceURI===name||v.name===name; })[0]||null; }

  // ── hearing a sample ──
  /* Ken, 8 Nov: "when I switch narrator voices they overlap and play over each other." One sample at a time: a new sample (or closing the menu) stops the old one, cancels
     a sample that is still being made, and the page's own reading is stopped too. A page can define window.MFstopAudio to stop its reading. */
  var au=null, seq=0, ac=null;
  function hush(){ seq++; if(ac){ try{ ac.abort(); }catch(e){} ac=null; } if(au){ try{ au.onended=null; au.pause(); }catch(e){} au=null; } }
  function sayDevice(){}
  function sample(mode,id,lang){ hush(); var my=seq; try{ if(window.MFstopAudio) window.MFstopAudio(); }catch(e){}
    if(mode==='device'){ sayDevice(SAMPLE[lang]||SAMPLE.en,lang,devVoices(lang).filter(function(v){ return v.voiceURI===id; })[0]); return; }
    if(id==='device'){ sayDevice(SAMPLE[lang]||SAMPLE.en,lang,null); return; }
    // the HOPE fish's verse, in the page's language, in that voice (made once, then kept)
    ac=window.AbortController?new AbortController():null;
    fetch('/api/tts?lang='+lang+'&w=HOPE&part=verse&v='+id,ac?{signal:ac.signal}:undefined).then(function(r){ if(!r.ok) throw 0; return r.blob(); })
      .then(function(b){ if(my!==seq) return; var a=new Audio(URL.createObjectURL(b)); au=a; a.onended=function(){ if(au===a) au=null; }; return a.play(); })
      .catch(function(){}); }

  // ── the menu ──
  var css=false, open=null, nodev=false;
  function style(){ if(css) return; css=true; var s=document.createElement('style');
    s.textContent='.vpc{display:inline-flex;align-items:center;justify-content:center;min-width:34px;min-height:34px;margin-left:4px;padding:0 8px;border-radius:999px;border:1px solid rgba(255,226,140,.5);background:rgba(255,226,140,.10);color:#f4e6b0;font:700 .95rem/1 system-ui,sans-serif;cursor:pointer;vertical-align:middle}'
      +'.vpc .vpi{flex:none}.vpc .vpa{font-size:.8em;opacity:.8;margin-left:3px}.vpc .vpnm{margin-left:5px;font-weight:700}.vpc .vplb{margin-left:7px;font-weight:600;white-space:nowrap}.vpc.vplab{padding:0 14px 0 11px}.vpwrap{display:inline-flex;align-items:center}.vpc:focus-visible,.vpw button:focus-visible{outline:3px solid #6c9cf0;outline-offset:2px}'
      +'.vpw{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}'
      +'.vpw .vpin{width:min(440px,100%);max-height:min(80dvh,620px);overflow:auto;background:#121a24;color:#eef3f8;border:1px solid #2b3a4d;border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 40px rgba(0,0,0,.4)}'
      +'@media(min-width:640px){.vpw{align-items:center}.vpw .vpin{border-radius:20px}}'
      +'.vpw .vph{display:flex;align-items:center;justify-content:space-between;gap:10px}.vpw h2{margin:0;font-size:1.2rem}.vpw .vpx{border:0;background:none;color:inherit;font-size:1.4rem;cursor:pointer;padding:4px 8px}'
      +'.vpw .vpn{margin:6px 0 12px;color:#9fb0c2;font-size:.92rem;line-height:1.4}'
      +'.vpw .vpr{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:12px;border:1px solid transparent}.vpw .vpr+.vpr{margin-top:4px}'
      +'.vpw .vpr[aria-checked=true]{border-color:#3370ff;background:rgba(51,112,255,.12)}'
      +'.vpw .vpk{flex:1;display:flex;align-items:center;gap:10px;border:0;background:none;color:inherit;text-align:left;font:inherit;cursor:pointer;padding:0;min-height:36px}'
      +'.vpw .vpo{width:20px;height:20px;border-radius:50%;border:2px solid #6b7c8f;flex:none;display:grid;place-items:center}.vpw .vpr[aria-checked=true] .vpo{border-color:#3370ff}.vpw .vpr[aria-checked=true] .vpo::after{content:"";width:10px;height:10px;border-radius:50%;background:#3370ff}'
      +'.vpw .vpk b{font-weight:700}.vpw .vpk small{color:#9fb0c2;margin-left:6px}'
      +'.vpw .vpp{border:1px solid #2b3a4d;background:none;color:inherit;border-radius:999px;padding:6px 12px;font:600 .85rem system-ui,sans-serif;cursor:pointer;flex:none}'
      +'.vpw .vps{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:12px;padding-top:10px;border-top:1px solid #2b3a4d}.vpw .vps span{font-weight:700;margin-right:4px}.vpw .vps button{border:1px solid #2b3a4d;background:none;color:inherit;border-radius:999px;padding:6px 11px;font:600 .85rem system-ui,sans-serif;cursor:pointer}.vpw .vps button[aria-checked=true]{background:rgba(255,226,140,.16);border-color:rgba(255,226,140,.7)}'
      +'.vpw .vp2{width:min(780px,100%)}.vpw .vpcols{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}.vpw .vpcol{min-width:0;max-height:min(60dvh,540px);overflow:auto;overscroll-behavior:contain}.vpw .vpch{margin:2px 4px 8px;font:800 .72rem system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.7}'
      +'.vpw .vpmus{border-left:1px solid #2b3a4d;padding-left:12px}.vpw .vpmus button{display:flex;width:100%;align-items:center;gap:8px;text-align:left;border:0;background:none;color:inherit;border-radius:10px;padding:8px 6px;font:inherit;cursor:pointer}.vpw .vpmus button b{display:block;font-weight:700;font-size:.95rem}.vpw .vpmus button small{display:block;color:#9fb0c2;font-size:.76rem}.vpw .vpmus button[aria-checked=true]{background:rgba(255,226,140,.16)}.vpw .vpmus h4{margin:8px 4px 4px;font:800 .72rem system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.7}.vpw .vpmus .tk{width:16px;flex:none;color:#f5d76e;font-weight:800}'
      +'@media(max-width:560px){.vpw .vpcols{gap:8px}.vpw .vpmus{padding-left:8px}.vpw .vp2 .vpr{flex-wrap:nowrap;gap:4px;padding:6px 4px}.vpw .vp2 .vpk{min-height:0;gap:6px;min-width:0}.vpw .vp2 .vpk b{font-size:.95rem}.vpw .vp2 .vpk small{display:block;margin:0;font-size:.74rem;line-height:1.25}.vpw .vp2 .vpo{width:16px;height:16px}.vpw .vp2 .vpp{font-size:0;padding:7px 9px;line-height:1}.vpw .vp2 .vpp::before{content:"\\25B6";font-size:.8rem}.vpw .vp2 .vps{margin-top:8px}.vpw .vp2 .vpn{font-size:.82rem;margin:0 0 8px}.vpw .vp2 .vpin{padding:14px 10px}}'
      +'.vpw .vpt{margin-top:10px;min-height:1.2em;color:#7fd18b;font-weight:600;font-size:.9rem}'
      +':root[data-mode=light] .vpw .vpin{background:#fbfaf6;color:#1c2228;border-color:#d8d4c8}:root[data-mode=light] .vpw .vpn,:root[data-mode=light] .vpw .vpk small{color:#5b6570}:root[data-mode=light] .vpw .vpp{border-color:#d8d4c8}:root[data-mode=light] .vpw .vpt{color:#1f7a35}:root[data-mode=light] .vpc{border-color:rgba(150,110,0,.5);background:rgba(255,214,90,.25);color:#6b5200}';
    document.head.appendChild(s); }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function close(){ hush(); if(open){ var b=open.back; open.el.remove(); open=null; if(b) try{ b.focus(); }catch(e){} } }
  function rowHtml(r){ return '<div class="vpr" role="radio" aria-checked="'+(r[0]===get())+'" data-id="'+esc(r[0])+'"><button type="button" class="vpk"><span class="vpo" aria-hidden="true"></span><span><b>'+esc(r[1])+'</b>'+(r[2]?'<small>'+esc(r[2])+'</small>':'')+'</span></button><button type="button" class="vpp" aria-label="'+esc(T(3)+': '+r[1])+'">▶ '+esc(T(3))+'</button></div>'; }
  function menu(opts,back){ style(); close(); nodev=!!opts.noDevice; var mode=opts.mode||'natural', lang=(typeof opts.lang==='function'?opts.lang():opts.lang)||uiLang(), es=uiLang()==='es';
    var rows, cur;
    if(mode==='device'){ var vs=devVoices(lang); cur=(device(lang)||{}).voiceURI||''; rows=vs.map(function(v){ return [v.voiceURI,v.name.replace(/\s*\(.*\)$/,''),v.lang]; }); }
    else { cur=get(); rows=NAT.map(function(o){ return [o[0],o[1],es?o[3]:o[2]]; }); }
    var w=document.createElement('div'); w.className='vpw'; w.setAttribute('role','dialog'); w.setAttribute('aria-modal','true'); w.setAttribute('aria-label',T(0));
    /* Ken, 14 Nov: the narrator window in two columns: the narrator, and the background music (fish-lang/ambient.js) when this page has it */
    var music=mode!=='device'&&window.MFambient&&MFambient.panel&&!window.MFambientNoAuto&&opts.music!==false;
    var col1=(music?'<h4 class="vpch">'+esc(T(0))+'</h4>':'')+'<p class="vpn">'+esc(mode==='device'?T(5):T(1))+'</p>'
      +(rows.length?rows.map(rowHtml).join(''):'<p class="vpn">'+esc(T(6))+'</p>')
      +'<div class="vps" role="radiogroup" aria-label="'+esc(SPW[uiLang()]||SPW.en)+'"><span>'+esc(SPW[uiLang()]||SPW.en)+'</span>'+SPL.map(function(r){ return '<button type="button" role="radio" data-sp="'+r+'" aria-checked="'+(r===speed(opts.speedDefault))+'">'+r+'×</button>'; }).join('')+'</div>';
    w.innerHTML='<div class="vpin'+(music?' vp2':'')+'"><div class="vph"><h2>'+esc(music?(es?'Narrador y música':'Narrator and music'):T(0))+'</h2><button type="button" class="vpx" aria-label="'+esc(T(7))+'">✕</button></div>'
      +(music?'<div class="vpcols"><div class="vpcol">'+col1+'</div><div class="vpcol vpmus"></div></div>':col1)
      +'<p class="vpt" role="status"></p></div>';
    if(music){ var mp=w.querySelector('.vpmus'); MFambient.panel(mp); }
    document.body.appendChild(w); open={el:w,back:back};
    w.addEventListener('click',function(e){ if(e.target===w||e.target.closest('.vpx')){ close(); return; }
      var spb=e.target.closest('.vps [data-sp]'); if(spb){ setSpeed(+spb.dataset.sp); [].forEach.call(w.querySelectorAll('.vps [data-sp]'),function(x){ x.setAttribute('aria-checked',String(x===spb)); }); w.querySelector('.vpt').textContent=(SPW[uiLang()]||SPW.en)+' '+spb.dataset.sp+'×'; return; }
      var r=e.target.closest('.vpr'); if(!r) return; var id=r.dataset.id;
      if(e.target.closest('.vpp')){ sample(mode,id,lang); return; }
      [].forEach.call(w.querySelectorAll('.vpr'),function(x){ x.setAttribute('aria-checked',String(x===r)); });
      if(mode==='device') ls('mf-dvoice-'+lang,id); else { ls('mf-voice-name',r.querySelector('b').textContent); setNat(id); }
      w.querySelector('.vpt').textContent=r.querySelector('b').textContent+' '+T(4)+'.';
      var handled=false; if(opts.onPick) try{ handled=opts.onPick(id)===true; }catch(er){}
      if(handled){ hush(); return; }   /* the page restarts its own reading in the new voice: no sample on top of it */
      sample(mode,id,lang); });
    w.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
    var f=w.querySelector('.vpr[aria-checked=true] .vpk')||w.querySelector('.vpk')||w.querySelector('.vpx'); if(f) f.focus(); }
  // a ▾ right after the play button
  function attach(btn,opts){ if(!btn||btn._vp) return; btn._vp=1; opts=opts||{}; style();
    var c=document.createElement('button'); c.type='button'; c.className='vpc'+(opts.label?' vplab':'')+(opts.cls?' '+opts.cls:''); c.setAttribute('aria-haspopup','dialog');
    // the narrator button: a person speaking and a ▾; hovering says "Narrator: Sage (tap to change)"; name:true also writes the name beside it
    function nm(){ var v=get(), o=NAT.filter(function(x){ return x[0]===v; })[0], name=o?o[1]:'Thunder', u=uiLang(), w=NARW[u]||NARW.en, tip=w+': '+name+' ('+(CHG[u]||CHG.en)+')';
      c.innerHTML=opts.label?ICON+'<span class="vplb">'+esc(SWN[u]||SWN.en)+'</span>':ICON+(opts.name?'<span class="vpnm">'+esc(name)+'</span>':'')+'<span class="vpa" aria-hidden="true">▾</span>'; c.title=tip; c.setAttribute('aria-label',tip); }
    function lab(){ nm(); } lab();
    window.addEventListener('mfvoice',nm);
    c.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); lab(); menu(opts,c); });
    if(opts.wrap){ var w=document.createElement('span'); w.className='vpwrap'; btn.parentNode.insertBefore(w,btn); w.appendChild(btn); w.appendChild(c); }   // keep the two together in a grid
    else btn.insertAdjacentElement('afterend',c); return c; }
  window.MFvoice={speed:speed,setSpeed:setSpeed,attach:attach,menu:function(o){ menu(o||{},document.activeElement); },get:get,set:setNat,device:device,voices:NAT};
})();
