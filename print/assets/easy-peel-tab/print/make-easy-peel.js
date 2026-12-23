const fs=require('fs'),ot=require('/tmp/claude-0/s/309172508189/scratchpad/node_modules/opentype.js');
const {execSync}=require('child_process');
const R='/home/user/mannafish/';
const d1=fs.readFileSync(R+'fish/D001.svg','utf8');
const inner=d1.replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const qrm=JSON.parse(execSync(`python3 -c "
import qrcode,json
q=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,border=0,box_size=1);q.add_data('https://manna-fish.com/');q.make(fit=True);print(json.dumps(q.get_matrix()))"`).toString());
const F=n=>ot.loadSync('/usr/share/fonts/truetype/'+n);
const serifI=F('liberation/LiberationSerif-BoldItalic.ttf'), sansB=F('dejavu/DejaVuSans-Bold.ttf');
function txt(f,s,cx,y,size,fill,sp){ let w=f.getAdvanceWidth(s,size,{letterSpacing:sp||0}); const p=f.getPath(s,cx-w/2,y,size,{letterSpacing:sp||0}); return `<path d="${p.toPathData(2)}" fill="${fill}"/>`; }
// recolour the fish pieces
function recolor(s,o){ // o: body, tail, word, text
  let k=0;
  s=s.replace(/^<g>(<path style="fill:white")/,'<g>$1'); 
  s=s.replace('<path style="fill:white"','<path style="fill:'+o.body+'"');
  s=s.replace(/style="fill:black;fill-rule:nonzero"/g,'style="fill:'+o.tail+';fill-rule:nonzero"').replace(/stroke:black;stroke-width:3/g,'stroke:'+o.tail+';stroke-width:3');
  s=s.replace(/(data-part="word"[^>]*?)fill="#fff" stroke="#fff"/,'$1fill="'+o.word+'" stroke="'+o.word+'"');
  s=s.replace(/data-part="(top|bot|ref)"([^>]*?)fill="#000" stroke="#000"/g,'data-part="$1"$2fill="'+o.text+'" stroke="'+o.text+'"');
  return s; }
const TR='translate(-270,-125) rotate(-40 800 760)';
const eye='M330,1000 Q1450,-420 2960,1000 Q1450,2420 330,1000Z';
function qr(x0,y0,mod,col){ let o=''; const n=qrm.length; for(let r=0;r<n;r++){ let c=0; while(c<n){ if(qrm[r][c]){ let e=c; while(e<n&&qrm[r][e]) e++; o+=`M${(x0+c*mod).toFixed(2)} ${(y0+r*mod).toFixed(2)}h${((e-c)*mod).toFixed(2)}v${mod.toFixed(2)}h${(-(e-c)*mod).toFixed(2)}z`; c=e; } else c++; } } return `<path d="${o}" fill="${col}"/>`; }
function arrow(col){ return `<path d="M985 -5 C1050 -35 1065 -95 1015 -140" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round"/><path d="M1052 -142 L1000 -175 L975 -120 Z" fill="${col}"/>`; }
const front=`<g transform="${TR}"><rect x="450" y="-90" width="640" height="780" rx="120" fill="#fff"/>`+txt(serifI,'Easy Peel',740,120,140,'#111')+txt(sansB,'MADE IN USA',740,175,40,'#111',0.1)+arrow('#111')+`</g><path d="${eye}" fill="#5b5b5d"/>`+recolor(inner,{body:'#fff',tail:'#000',word:'#fff',text:'#000'});
const back=`<g transform="${TR}"><rect x="450" y="-90" width="640" height="900" rx="120" fill="#e8e1cd"/>`+txt(sansB,'FREE DEVOTIONAL',770,10,50,'#000')+qr(530,40,19.2,'#000')+`</g><path d="${eye}" fill="#e8e1cd"/>`+recolor(inner,{body:'#000',tail:'#fff',word:'#000',text:'#fff'});
// bbox
const rad=-40*Math.PI/180, cx=800,cy=760; let xs=[],ys=[];
for(const [x,y] of [[450,-90],[1090,-90],[1090,900],[450,900]]){ const dx=x-cx,dy=y-cy; xs.push(cx+dx*Math.cos(rad)-dy*Math.sin(rad)-270); ys.push(cy+dx*Math.sin(rad)+dy*Math.cos(rad)-125); }
const x0=Math.floor(Math.min(...xs,300))-60, y0=Math.floor(Math.min(...ys,150))-60, x1=4040, y1=2060; const W=x1-x0, H=y1-y0; console.log('bbox',x0,y0,W,H);
const WIN=5.0, HIN=WIN*H/W; fs.writeFileSync('dims.json',JSON.stringify({W,H,WIN,HIN,x0,y0}));
for(const [n,body,bg] of [['front',front,'#2b2b2e'],['back',back,'#2b2b2e']]){
  const svg=(bgfill)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${W} ${H}" width="${WIN}in" height="${HIN.toFixed(4)}in">${bgfill?`<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${bgfill}"/>`:''}${body}</svg>`;
  fs.writeFileSync(`MannaFish-easy-peel-${n}.svg`,svg('')); fs.writeFileSync(`prev-${n}.svg`,svg(bg)); }
