/* Letters and numbers (Ken, 3 Dec: "explain words ... and the number system"). Hebrew and Greek letters are also numbers, so a word has a total.
   MFletters.heb('בראשית') and MFletters.grk('λόγος') return a small panel (HTML) with each letter, its name and number, and the total.
   Worked out from the word itself; marks (vowel points, accents, breathings) are ignored; final forms count as the plain letter.
   Hebrew reads right to left; the panel shows the letters in reading order. The note says plainly that this is a reading tradition. */
(function(){
  var HEB={'א':['Alef',1],'ב':['Bet',2],'ג':['Gimel',3],'ד':['Dalet',4],'ה':['Hey',5],'ו':['Vav',6],'ז':['Zayin',7],'ח':['Chet',8],'ט':['Tet',9],'י':['Yod',10],'כ':['Kaf',20],'ך':['Kaf (final)',20],'ל':['Lamed',30],'מ':['Mem',40],'ם':['Mem (final)',40],'נ':['Nun',50],'ן':['Nun (final)',50],'ס':['Samekh',60],'ע':['Ayin',70],'פ':['Pe',80],'ף':['Pe (final)',80],'צ':['Tsade',90],'ץ':['Tsade (final)',90],'ק':['Qof',100],'ר':['Resh',200],'ש':['Shin',300],'ת':['Tav',400]};
  var GRK={'α':['Alpha',1],'β':['Beta',2],'γ':['Gamma',3],'δ':['Delta',4],'ε':['Epsilon',5],'ζ':['Zeta',7],'η':['Eta',8],'θ':['Theta',9],'ι':['Iota',10],'κ':['Kappa',20],'λ':['Lambda',30],'μ':['Mu',40],'ν':['Nu',50],'ξ':['Xi',60],'ο':['Omicron',70],'π':['Pi',80],'ρ':['Rho',100],'σ':['Sigma',200],'ς':['Sigma (final)',200],'τ':['Tau',300],'υ':['Upsilon',400],'φ':['Phi',500],'χ':['Chi',600],'ψ':['Psi',700],'ω':['Omega',800]};
  var NOTE_H='In Hebrew every letter is also a number, so every word has a total (this is called gematria). Jewish teachers have long noticed patterns in these totals. It is a tradition of reading, not something the Bible itself teaches, so MannaFish shows the numbers and does not build any teaching on them.';
  var NOTE_G='In Greek every letter is also a number, so every word has a total (isopsephy). The Bible uses this once, when it invites the reader to work out a number (Revelation 13:18). Beyond that it is a tradition of reading, not something the Bible teaches, so MannaFish shows the numbers and does not build any teaching on them.';
  function css(){ if(document.getElementById('mflcss')) return; var s=document.createElement('style'); s.id='mflcss';
    s.textContent='.mfl{margin:10px 0 4px;border-top:1px solid rgba(160,176,182,.3);padding-top:8px;text-align:left}.mfl summary{cursor:pointer;font:700 .78rem Archivo,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;opacity:.8}.mfl summary b{font-size:.95rem;letter-spacing:0;opacity:1}'
    +'.mfl .r{display:flex;gap:8px;justify-content:center;margin:10px 0 6px;flex-wrap:wrap}.mfl .c{display:flex;flex-direction:column;align-items:center;min-width:56px;padding:8px 6px;border:1px solid rgba(160,176,182,.35);border-radius:12px}'
    +'.mfl .x{font:500 2rem/1.1 Spectral,"SBL Hebrew","Times New Roman",serif}.mfl .c b{font:700 .82rem Archivo,system-ui,sans-serif;margin-top:4px}.mfl .c i{font:600 .8rem Archivo,system-ui,sans-serif;opacity:.75;font-style:normal}'
    +'.mfl .n{font-size:.9rem;margin:6px 0;text-align:center}.mfl .q{font-size:.82rem;opacity:.75;margin:6px 0 2px;text-align:left}';
    document.head.appendChild(s); }
  function panel(word,T,rtl,note,lang){ var L=String(word||'').normalize('NFD').toLowerCase().split('').filter(function(c){ return T[c]; }); if(!L.length) return '';
    css(); var tot=L.reduce(function(t,c){ return t+T[c][1]; },0);
    return '<details class="mfl" open><summary>Letters and numbers · <b>'+tot+'</b></summary><div class="r"'+(rtl?' dir="rtl"':'')+'>'+L.map(function(c){ return '<div class="c"><span class="x" lang="'+lang+'">'+c+'</span><b>'+T[c][0]+'</b><i>'+T[c][1]+'</i></div>'; }).join('')+'</div>'
      +'<p class="n">'+(rtl?'Hebrew reads from right to left. ':'')+L.map(function(c){ return T[c][1]; }).join(' + ')+' = <b>'+tot+'</b></p><p class="q">'+note+'</p></details>'; }
  window.MFletters={ heb:function(w){ return panel(w,HEB,true,NOTE_H,'he'); }, grk:function(w){ return panel(w,GRK,false,NOTE_G,'el'); } };
})();
