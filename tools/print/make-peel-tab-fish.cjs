// Builds print/assets/easy-peel-create-decal.svg and -under.svg (the Create fish with the Easy Peel tab): decal = white tab, letters clear; under = what is printed on the card, a QR code to manna-fish.com under the tab. Needs opentype.js (path below) and python qrcode. Run 23 Dec; then: node tools/print/make.mjs R0021
const fs=require('fs'),ot=require('opentype.js');const {execSync}=require('child_process');
const R='/home/user/mannafish/';
const d1=fs.readFileSync(R+'fish/D001.svg','utf8');
const inner=d1.replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const qrm=JSON.parse(execSync(`python3 -c "
import qrcode,json
q=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,border=0,box_size=1);q.add_data('https://manna-fish.com/');q.make(fit=True);print(json.dumps(q.get_matrix()))"`).toString());
const F=n=>ot.loadSync('/usr/share/fonts/truetype/'+n);
const serifI=F('liberation/LiberationSerif-BoldItalic.ttf'), sansB=F('dejavu/DejaVuSans-Bold.ttf');
function txt(f,s,cx,y,size,fill,sp){ const o={letterSpacing:sp||0}; const w=f.getAdvanceWidth(s,size,o); return `<path d="${f.getPath(s,cx-w/2,y,size,o).toPathData(2)}" fill="${fill}"/>`; }
const TR='translate(-270,-125) rotate(-40 800 760)';
function qr(x0,y0,mod){ let o='';const n=qrm.length;for(let r=0;r<n;r++){let c=0;while(c<n){if(qrm[r][c]){let e=c;while(e<n&&qrm[r][e])e++;o+=`M${(x0+c*mod).toFixed(2)} ${(y0+r*mod).toFixed(2)}h${((e-c)*mod).toFixed(2)}v${mod.toFixed(2)}h${(-(e-c)*mod).toFixed(2)}z`;c=e;}else c++;}}return `<path d="${o}" fill="#000"/>`;}
const k=0.86,tx=390,ty=170;
const wrap=(g)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4000 2000"><g transform="translate(${tx},${ty}) scale(${k})">${g}</g></svg>`;
const arrow=`<path d="M965 70 C1005 60 1015 20 1002 -10" fill="none" stroke="#000" stroke-width="16" stroke-linecap="round"/><path d="M1030 -8 L1004 -42 L980 0 Z" fill="#000"/>`;
const decalTab=`<g transform="${TR}"><rect x="510" y="-150" width="520" height="840" rx="100" fill="#fff"/>`+txt(serifI,'Easy Peel',770,-45,112,'#000')+txt(sansB,'MADE IN USA',770,45,58,'#000',0.04)+txt(sansB,'JUST ADD PRAYER',770,130,43,'#000',0.04)+`</g>`;
const underTab=`<g transform="${TR}"><rect x="510" y="-150" width="520" height="960" rx="100" fill="#fff"/>`+txt(sansB,'MANNAFISH',770,-50,60,'#000',0.04)+txt(sansB,'SCAN ME',770,10,60,'#000',0.04)+qr(560,35,16.8)+`</g>`;
fs.writeFileSync(R+'print/assets/easy-peel-create-decal.svg',wrap(decalTab+inner));
fs.writeFileSync(R+'print/assets/easy-peel-create-under.svg',wrap(underTab+inner));
