// キャラクター描画プラグイン（ベクターSVGのパーツ合成）
// 使い方: kernel.emit('character:draw',{spec,target})
// spec = {race,job,age(数値),rarity:'N|R|SR|UR',hair:'#色',seed:数値}
kernel.register('character',{init(k){
const RACES={human:{skin:'#ffd9b8'},elf:{skin:'#fbe6d2',ears:'elf'},beast:{skin:'#f2bd84',ears:'cat'},orc:{skin:'#94c470',ears:'tusk'}};
const JOBS={
sword:{cloth:'#c9473f',pants:'#3b3556',trim:'#e8b83c',gear:'sword',hat:'band'},
mage:{cloth:'#6a4bc0',pants:'#6a4bc0',trim:'#f4c542',gear:'staff',robe:1,hat:'cone'},
merchant:{cloth:'#34a37a',pants:'#4a4468',trim:'#e8b83c',gear:'bag'},
farmer:{cloth:'#b88347',pants:'#6a5238',trim:'#e3c26a',gear:'hoe',hat:'straw'},
knight:{cloth:'#8a96ad',pants:'#5c6580',trim:'#e8b83c',gear:'sword',hat:'helm',hc:'#aab4c8',shield:1},
priest:{cloth:'#f2f0fa',pants:'#cfc8e8',trim:'#e8b83c',gear:'staff',robe:1,hat:'halo'},
thief:{cloth:'#3f3a58',pants:'#2c2840',trim:'#7a6fa8',gear:'dagger',hat:'hood',hc:'#3f3a58'},
archer:{cloth:'#4f8f4f',pants:'#6a5238',trim:'#d9c27a',gear:'bow',hat:'hood',hc:'#3f7a3f'},
smith:{cloth:'#7a5238',pants:'#3b3556',trim:'#c0c8d8',gear:'hammer',hat:'band',hc:'#d96a3a'},
cook:{cloth:'#f5f5fa',pants:'#4a4468',trim:'#d9d0f0',gear:'ladle',hat:'chef'},
alchemist:{cloth:'#3f8f8f',pants:'#3b3556',trim:'#c8e86a',gear:'book',robe:1,hat:'cap',hc:'#2f6f6f'},
bard:{cloth:'#c05a9a',pants:'#4a3a7a',trim:'#f4c542',gear:'lute',hat:'cap',hc:'#3a8fc0'},
fisher:{cloth:'#4a86b8',pants:'#5d5240',trim:'#e3c26a',gear:'rod',hat:'straw'},
doctor:{cloth:'#f5f5fa',pants:'#6a8fc0',trim:'#d96a6a',gear:'bag',hat:'cap',hc:'#ffffff'},
scholar:{cloth:'#5a4a8a',pants:'#3b3556',trim:'#e8b83c',gear:'book',hat:'cap',hc:'#2a2240'},
ninja:{cloth:'#2a2838',pants:'#2a2838',trim:'#d04a3a',gear:'dagger',hat:'hood',hc:'#2a2838'},
king:{cloth:'#9a2a4a',pants:'#6a1a3a',trim:'#f4c542',gear:'staff',robe:1,hat:'crown'},
pirate:{cloth:'#b8403a',pants:'#2c2840',trim:'#e8d8b0',gear:'sword',hat:'bandana',hc:'#222222'},
hero:{cloth:'#3a6ad0',pants:'#e8e0d0',trim:'#f4c542',gear:'sword',hat:'band',hc:'#f4c542',shield:1},
villager:{cloth:'#c8b88a',pants:'#8a7a5a',trim:'#a89868'}};
const AGE=n=>n<16?{k:'c',hr:46,hcy:120,by:162,bh:38,bw:46}:n<60?{k:'a',hr:28,hcy:74,by:100,bh:72,bw:62}:{k:'e',hr:27,hcy:84,by:108,bh:64,bw:56};
const render=s=>{
const R=RACES[s.race],J=JOBS[s.job],A=AGE(s.age),sk=R.skin,cx=100,o=[];
const {by,bh,k:ak}=A,hz=s.cute&&A.k!=='c'?1.3:1,hr=A.hr*hz,hcy=A.hcy-(hr-A.hr),bw=A.bw*({slim:.84,brawny:1.18,heavy:1.36}[s.body]||1),hair=ak==='e'?'#dcdce8':s.hair;
const ln='stroke="#2a2240" stroke-width="3" stroke-linejoin="round"';
const add=x=>o.push(x);
const rect=(x,y,w,h,rx,f)=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" '+ln+'/>');
const circ=(x,y,r,f)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+ln+'/>');
const poly=(p,f)=>add('<polygon points="'+p+'" fill="'+f+'" '+ln+'/>');
const path=(d,f,st)=>add('<path d="'+d+'" fill="'+f+'" '+(st===0?'':ln)+'/>');
const ac={R:'#62d6d0',SR:'#c58bff',UR:'#f4c542'}[s.rarity];
let t=s.seed|1;const rnd=()=>(t=(t*1664525+1013904223)>>>0)/4294967296;
if(ac){add('<defs><radialGradient id="g"><stop offset="0" stop-color="'+ac+'" stop-opacity=".55"/><stop offset="1" stop-color="'+ac+'" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="135" r="118" fill="url(#g)"/>');
for(let i=0;i<{R:3,SR:6,UR:10}[s.rarity];i++){const x=10+rnd()*180,y=10+rnd()*210,z=4+rnd()*5;path('M'+x+' '+(y-z*1.4)+'L'+(x+z*.4)+' '+(y-z*.4)+'L'+(x+z*1.4)+' '+y+'L'+(x+z*.4)+' '+(y+z*.4)+'L'+x+' '+(y+z*1.4)+'L'+(x-z*.4)+' '+(y+z*.4)+'L'+(x-z*1.4)+' '+y+'L'+(x-z*.4)+' '+(y-z*.4)+'Z',ac,0)}}
add('<ellipse cx="100" cy="236" rx="52" ry="8" fill="#000" opacity=".2"/>');
const hx=cx+bw/2+4,hy=by+4+bh*.7,lx=cx-bw/2-4;
if(R.ears==='cat')path('M'+(cx+bw/2)+' '+(by+bh-6)+'Q'+(cx+bw/2+44)+' '+(by+bh)+' '+(cx+bw/2+36)+' '+(by+bh-40),'none');
if(J.gear==='bag')rect(cx-bw/2-20,by+6,28,bh*.7,11,'#8a5a35');
if(s.cape)path('M'+(cx-bw/2-2)+' '+(by+2)+'L'+(cx-bw/2-34)+' 230Q'+cx+' 246 '+(cx+bw/2+34)+' 230L'+(cx+bw/2+2)+' '+(by+2)+'Z',s.cape);
const lw=18,lt=by+bh-4;
rect(cx-bw*.28-lw/2,lt,lw,234-lt,8,J.pants);rect(cx+bw*.28-lw/2,lt,lw,234-lt,8,J.pants);
rect(cx-bw*.28-lw/2-3,224,lw+8,12,6,'#3a2f4a');rect(cx+bw*.28-lw/2-3,224,lw+8,12,6,'#3a2f4a');
if(J.robe)path('M'+(cx-bw/2)+' '+(by+8)+'Q'+(cx-bw/2)+' '+by+' '+(cx-bw/2+10)+' '+by+'L'+(cx+bw/2-10)+' '+by+'Q'+(cx+bw/2)+' '+by+' '+(cx+bw/2)+' '+(by+8)+'L'+(cx+bw/2+14)+' 232L'+(cx-bw/2-14)+' 232Z',J.cloth);
else rect(cx-bw/2,by,bw,bh,16,J.cloth);
rect(cx-bw/2,by+bh*.62,bw,9,3,J.trim);
rect(cx-bw/2-12,by+4,16,bh*.7,8,J.cloth);rect(cx+bw/2-4,by+4,16,bh*.7,8,J.cloth);
if(!J.robe)add('<path d="M'+cx+' '+by+'L'+(cx+bw/2-16)+' '+by+'Q'+(cx+bw/2)+' '+by+' '+(cx+bw/2)+' '+(by+16)+'L'+(cx+bw/2)+' '+(by+bh-16)+'Q'+(cx+bw/2)+' '+(by+bh)+' '+(cx+bw/2-16)+' '+(by+bh)+'L'+cx+' '+(by+bh)+'Z" fill="#000" opacity=".18"/>');
if(s.pauld)for(const d of[-1,1]){const x=cx+d*(bw/2+2);circ(x,by+6,13,'#565a70');poly((x-6)+','+(by-2)+' '+x+','+(by-22)+' '+(x+6)+','+(by-2),'#8a8fa8')}
circ(lx,hy,8,sk);
if(ak==='e')rect(lx-3,by+20,6,234-(by+20),3,'#8a5a35');
if(s.hs==='long')path('M'+(cx-hr-6)+' '+hcy+'Q'+(cx-hr-14)+' '+(by+bh*.5)+' '+(cx-hr*.4)+' '+(by+bh*.92)+'L'+(cx+hr*.4)+' '+(by+bh*.92)+'Q'+(cx+hr+14)+' '+(by+bh*.5)+' '+(cx+hr+6)+' '+hcy+'Z',hair);
if(s.hs==='ponytail')path('M'+(cx+hr*.5)+' '+(hcy-hr*.4)+'Q'+(cx+hr*2.1)+' '+(hcy-hr*.2)+' '+(cx+hr*1.5)+' '+(hcy+hr*2.2)+'Q'+(cx+hr*1.1)+' '+(hcy+hr*.9)+' '+(cx+hr*.4)+' '+(hcy+hr*.2)+'Z',hair);
if(s.hs==='twin')for(const d of[-1,1])path('M'+(cx+d*hr*.7)+' '+(hcy-hr*.4)+'Q'+(cx+d*hr*1.9)+' '+hcy+' '+(cx+d*hr*1.5)+' '+(hcy+hr*1.9)+'Q'+(cx+d*hr*1.1)+' '+(hcy+hr*.8)+' '+(cx+d*hr*.8)+' '+(hcy+hr*.2)+'Z',hair);
if(s.hs==='bob'||s.hs==='long')path('M'+(cx-hr-6)+' '+hcy+'Q'+(cx-hr-10)+' '+(hcy+hr*1.5)+' '+(cx-hr*.5)+' '+(hcy+hr*1.4)+'L'+(cx+hr*.5)+' '+(hcy+hr*1.4)+'Q'+(cx+hr+10)+' '+(hcy+hr*1.5)+' '+(cx+hr+6)+' '+hcy+'Z',hair);
if(R.ears==='elf'){poly((cx-hr+3)+','+(hcy-2)+' '+(cx-hr-20)+','+(hcy-16)+' '+(cx-hr+3)+','+(hcy+12),sk);poly((cx+hr-3)+','+(hcy-2)+' '+(cx+hr+20)+','+(hcy-16)+' '+(cx+hr-3)+','+(hcy+12),sk)}
if(s.horn){for(const d of[-1,1])path('M'+(cx+d*hr*.5)+' '+(hcy-hr*.7)+'Q'+(cx+d*hr*1.15)+' '+(hcy-hr*1.1)+' '+(cx+d*hr*1.45)+' '+(hcy-hr*1.9)+'Q'+(cx+d*hr*.75)+' '+(hcy-hr*1.3)+' '+(cx+d*hr*.2)+' '+(hcy-hr*.8)+'Z','#d9d0c0')}
if(s.rarity==='UR')add('<circle cx="'+cx+'" cy="'+hcy+'" r="'+hr*1.75+'" fill="none" stroke="#f4c542" stroke-width="3" opacity=".75"/><circle cx="'+cx+'" cy="'+hcy+'" r="'+hr*2.05+'" fill="none" stroke="#f4c542" stroke-width="2" stroke-dasharray="4 9" opacity=".45"/>');
circ(cx,hcy,hr,sk);
if(R.ears==='cat'){poly((cx-hr*.9)+','+(hcy-hr*.3)+' '+(cx-hr*.75)+','+(hcy-hr*1.3)+' '+(cx-hr*.2)+','+(hcy-hr*.85),sk);poly((cx+hr*.9)+','+(hcy-hr*.3)+' '+(cx+hr*.75)+','+(hcy-hr*1.3)+' '+(cx+hr*.2)+','+(hcy-hr*.85),sk)}
const Rr=hr+3;
if(s.hs!=='bald'&&s.hs!=='mohawk')path('M'+(cx-Rr)+' '+(hcy+6)+'A'+Rr+' '+Rr+' 0 0 1 '+(cx+Rr)+' '+(hcy+6)+'Q'+(cx+hr*.6)+' '+(hcy-hr*.1)+' '+cx+' '+(hcy-hr*.38)+'Q'+(cx-hr*.6)+' '+(hcy-hr*.1)+' '+(cx-Rr)+' '+(hcy+6)+'Z',hair);
const ey=ak==='c'?hr*.26:hr*.2;
if(s.hs==='mohawk')path('M'+(cx-hr*.25)+' '+(hcy-hr*.55)+'L'+(cx-hr*.2)+' '+(hcy-hr*1.9)+'L'+(cx+hr*.02)+' '+(hcy-hr*1.5)+'L'+(cx+hr*.25)+' '+(hcy-hr*2.05)+'L'+(cx+hr*.25)+' '+(hcy-hr*.55)+'Z',hair);
if(s.hs==='bald')add('<ellipse cx="'+(cx-hr*.3)+'" cy="'+(hcy-hr*.62)+'" rx="'+hr*.28+'" ry="'+hr*.1+'" fill="#fff" opacity=".35"/>');
if(s.hs==='spiky'){for(let i=-2;i<=2;i++){const x=cx+i*hr*.42,h=hr*(.45+((s.seed>>(i+3))&3)*.12);poly((x-hr*.22)+','+(hcy-hr*.78)+' '+(x+hr*.05*i)+','+(hcy-hr-h)+' '+(x+hr*.22)+','+(hcy-hr*.78),hair)}}
const e0=hcy+hr*.2,ec=s.eye||'#ffd43b';
const es=s.es||'sharp';
if(es==='cyclops'){add('<ellipse cx="'+cx+'" cy="'+e0+'" rx="'+hr*.38+'" ry="'+hr*.3+'" fill="#fff" '+ln+'/>');circ(cx,e0,hr*.2,ec);add('<ellipse cx="'+cx+'" cy="'+e0+'" rx="'+hr*.04+'" ry="'+hr*.17+'" fill="#1a1424"/>')}
else if(es==='cute'||es==='round'||es==='sleepy'||es==='void'){for(const d of[-1,1]){const mx=cx+d*hr*.4;
if(es==='cute')add('<ellipse cx="'+mx+'" cy="'+e0+'" rx="'+hr*.2+'" ry="'+hr*.27+'" fill="#2a2240"/><ellipse cx="'+mx+'" cy="'+(e0+hr*.04)+'" rx="'+hr*.15+'" ry="'+hr*.21+'" fill="'+ec+'"/><circle cx="'+(mx-hr*.06)+'" cy="'+(e0-hr*.08)+'" r="'+hr*.07+'" fill="#fff"/><circle cx="'+(mx+hr*.06)+'" cy="'+(e0+hr*.1)+'" r="'+hr*.035+'" fill="#fff"/><circle cx="'+(cx+d*hr*.66)+'" cy="'+(hcy+hr*.55)+'" r="'+hr*.14+'" fill="#ff8aa8" opacity=".45"/>');
else if(es==='round')add('<ellipse cx="'+mx+'" cy="'+e0+'" rx="'+hr*.13+'" ry="'+hr*.15+'" fill="#1a1424"/><circle cx="'+(mx-hr*.04)+'" cy="'+(e0-hr*.05)+'" r="'+hr*.04+'" fill="#fff"/>');
else if(es==='sleepy')add('<path d="M'+(mx-hr*.17)+' '+e0+'Q'+mx+' '+(e0+hr*.14)+' '+(mx+hr*.17)+' '+e0+'" fill="none" stroke="#1a1424" stroke-width="3.5" stroke-linecap="round"/>');
else add('<ellipse cx="'+mx+'" cy="'+e0+'" rx="'+hr*.2+'" ry="'+hr*.12+'" fill="#0a0612"/><ellipse cx="'+mx+'" cy="'+e0+'" rx="'+hr*.07+'" ry="'+hr*.07+'" fill="'+ec+'"/>')}}
else for(const d of[-1,1]){const ix=cx+d*hr*.14,ox=cx+d*hr*.66,mx=cx+d*hr*.4;
add('<circle cx="'+mx+'" cy="'+e0+'" r="'+hr*.34+'" fill="'+ec+'" opacity=".22"/>');
add('<path d="M'+ix+' '+(e0+hr*.05)+'Q'+mx+' '+(e0-hr*.3)+' '+ox+' '+(e0-hr*.1)+'Q'+mx+' '+(e0+hr*.14)+' '+ix+' '+(e0+hr*.05)+'Z" fill="'+ec+'" '+ln+'/>');
add('<ellipse cx="'+mx+'" cy="'+(e0-hr*.04)+'" rx="'+hr*.035+'" ry="'+hr*.1+'" fill="#1a1424"/>');
add('<path d="M'+(cx+d*hr*.08)+' '+(e0-hr*.1)+'L'+(cx+d*hr*.74)+' '+(e0-hr*.36)+'" stroke="#1a1424" stroke-width="5" stroke-linecap="round"/>')}
for(const d of[]){add('<ellipse cx="'+(cx+d*hr*.4)+'" cy="'+(hcy+hr*.22)+'" rx="'+hr*.14+'" ry="'+ey+'" fill="#2a2240"/><circle cx="'+(cx+d*hr*.4+hr*.05)+'" cy="'+(hcy+hr*.22-ey*.4)+'" r="'+hr*.05+'" fill="#fff"/><circle cx="'+(cx+d*hr*.66)+'" cy="'+(hcy+hr*.55)+'" r="'+hr*.14+'" fill="#ff8aa8" opacity=".4"/>')}
if(0)path('M'+(cx-hr*.6)+' '+(hcy+hr*.45)+'Q'+cx+' '+(hcy+hr*1.9)+' '+(cx+hr*.6)+' '+(hcy+hr*.45)+'Q'+cx+' '+(hcy+hr*.75)+' '+(cx-hr*.6)+' '+(hcy+hr*.45)+'Z','#f1f1f7');
else add('<path d="M'+(cx-hr*.14)+' '+(hcy+hr*.62)+'Q'+cx+' '+(hcy+hr*(s.cute?.78:.54))+' '+(cx+hr*.14)+' '+(hcy+hr*.62)+'" fill="none" stroke="#2a2240" stroke-width="2.5" stroke-linecap="round"/>');
if(R.ears==='tusk'){poly((cx-hr*.3)+','+(hcy+hr*.66)+' '+(cx-hr*.2)+','+(hcy+hr*.4)+' '+(cx-hr*.08)+','+(hcy+hr*.66),'#fff');poly((cx+hr*.3)+','+(hcy+hr*.66)+' '+(cx+hr*.2)+','+(hcy+hr*.4)+' '+(cx+hr*.08)+','+(hcy+hr*.66),'#fff')}
if(J.hat==='cone'){add('<ellipse cx="'+cx+'" cy="'+(hcy-hr*.55)+'" rx="'+hr*1.25+'" ry="9" fill="#4a2f8c" '+ln+'/>');poly((cx-hr*.8)+','+(hcy-hr*.55)+' '+(cx+hr*.8)+','+(hcy-hr*.55)+' '+(cx+hr*.3)+','+(hcy-hr*2),'#6a4bc0')}
if(J.hat==='straw'){add('<ellipse cx="'+cx+'" cy="'+(hcy-hr*.5)+'" rx="'+hr*1.35+'" ry="10" fill="#e3c26a" '+ln+'/>');path('M'+(cx-hr*.7)+' '+(hcy-hr*.5)+'Q'+cx+' '+(hcy-hr*1.6)+' '+(cx+hr*.7)+' '+(hcy-hr*.5)+'Z','#edd283')}
const m=s.mark,Lx=cx-hr*.4,Ly=hcy+hr*.2;
if(m==='scar')add('<path d="M'+(Lx-hr*.25)+' '+(Ly-hr*.5)+'L'+(Lx+hr*.2)+' '+(Ly+hr*.6)+'" stroke="#a03a4a" stroke-width="4" stroke-linecap="round"/><path d="M'+(Lx-hr*.1)+' '+(Ly-hr*.15)+'l'+hr*.2+' '+hr*.04+'M'+(Lx+hr*.02)+' '+(Ly+hr*.25)+'l'+hr*.2+' '+hr*.04+'" stroke="#a03a4a" stroke-width="2.5"/>');
if(m==='paint')for(const d of[-1,1])add('<path d="M'+(cx+d*hr*.2)+' '+(hcy+hr*.48)+'L'+(cx+d*hr*.78)+' '+(hcy+hr*.4)+'M'+(cx+d*hr*.25)+' '+(hcy+hr*.62)+'L'+(cx+d*hr*.72)+' '+(hcy+hr*.56)+'" stroke="#d04a3a" stroke-width="5" stroke-linecap="round"/>');
if(m==='tattoo')add('<path d="M'+(cx+hr*.55)+' '+(hcy-hr*.15)+'Q'+(cx+hr*.9)+' '+(hcy+hr*.3)+' '+(cx+hr*.5)+' '+(hcy+hr*.75)+'M'+(cx+hr*.42)+' '+(hcy+hr*.1)+'L'+(cx+hr*.7)+' '+(hcy+hr*.2)+'" fill="none" stroke="#4a3a9a" stroke-width="4" stroke-linecap="round"/>');
if(m==='eyepatch'){circ(Lx,Ly,hr*.3,'#1a1424');add('<path d="M'+(cx-hr)+' '+(hcy-hr*.1)+'L'+(Lx-hr*.2)+' '+(Ly-hr*.2)+'M'+(Lx+hr*.2)+' '+(Ly-hr*.3)+'L'+(cx+hr)+' '+(hcy-hr*.35)+'" stroke="#1a1424" stroke-width="4"/>')}
if(m==='mask')path('M'+(cx-hr*.95)+' '+(hcy+hr*.35)+'Q'+cx+' '+(hcy+hr*.25)+' '+(cx+hr*.95)+' '+(hcy+hr*.35)+'L'+(cx+hr*.8)+' '+(hcy+hr*.8)+'Q'+cx+' '+(hcy+hr*1.15)+' '+(cx-hr*.8)+' '+(hcy+hr*.8)+'Z','#2a2838');
if(s.fang&&m!=='mask')for(const d of[-1,1])poly((cx+d*hr*.16-hr*.06)+','+(hcy+hr*.6)+' '+(cx+d*hr*.16)+','+(hcy+hr*.8)+' '+(cx+d*hr*.16+hr*.06)+','+(hcy+hr*.6),'#fff');
const bd=ak==='e'&&(!s.beard||s.beard==='none')?'full':s.beard,bc=ak==='e'?'#f1f1f7':hair;
if(bd==='stubble')add('<path d="M'+(cx-hr*.7)+' '+(hcy+hr*.3)+'Q'+cx+' '+(hcy+hr*1.3)+' '+(cx+hr*.7)+' '+(hcy+hr*.3)+'L'+(cx+hr*.5)+' '+(hcy+hr*.55)+'Q'+cx+' '+(hcy+hr*.9)+' '+(cx-hr*.5)+' '+(hcy+hr*.55)+'Z" fill="'+bc+'" opacity=".5"/>');
if(bd==='mustache')path('M'+cx+' '+(hcy+hr*.5)+'Q'+(cx-hr*.6)+' '+(hcy+hr*.38)+' '+(cx-hr*.7)+' '+(hcy+hr*.62)+'Q'+(cx-hr*.3)+' '+(hcy+hr*.62)+' '+cx+' '+(hcy+hr*.58)+'Q'+(cx+hr*.3)+' '+(hcy+hr*.62)+' '+(cx+hr*.7)+' '+(hcy+hr*.62)+'Q'+(cx+hr*.6)+' '+(hcy+hr*.38)+' '+cx+' '+(hcy+hr*.5)+'Z',bc);
if(bd==='goatee')path('M'+(cx-hr*.22)+' '+(hcy+hr*.72)+'Q'+cx+' '+(hcy+hr*1.5)+' '+(cx+hr*.22)+' '+(hcy+hr*.72)+'Q'+cx+' '+(hcy+hr*.85)+' '+(cx-hr*.22)+' '+(hcy+hr*.72)+'Z',bc);
if(bd==='full'||bd==='long'){const bl=hcy+hr*(bd==='long'?3.1:1.6);path('M'+(cx-hr*.85)+' '+(hcy+hr*.25)+'Q'+(cx-hr*.95)+' '+(hcy+hr*1.4)+' '+cx+' '+bl+'Q'+(cx+hr*.95)+' '+(hcy+hr*1.4)+' '+(cx+hr*.85)+' '+(hcy+hr*.25)+'Q'+(cx+hr*.6)+' '+(hcy+hr*.5)+' '+cx+' '+(hcy+hr*.52)+'Q'+(cx-hr*.6)+' '+(hcy+hr*.5)+' '+(cx-hr*.85)+' '+(hcy+hr*.25)+'Z',bc)}
if(es==='third')add('<ellipse cx="'+cx+'" cy="'+(hcy-hr*.16)+'" rx="'+hr*.1+'" ry="'+hr*.06+'" fill="'+ec+'" '+ln+'/>');
const hc=J.hc||'#e8b83c';
if(J.hat==='band')rect(cx-hr-2,hcy-hr*.5,hr*2+4,9,4,hc);
if(J.hat==='helm'){path('M'+(cx-hr-4)+' '+(hcy+2)+'A'+(hr+4)+' '+(hr+4)+' 0 0 1 '+(cx+hr+4)+' '+(hcy+2)+'L'+(cx+hr+4)+' '+(hcy-hr*.2)+'L'+(cx-hr-4)+' '+(hcy-hr*.2)+'Z',hc);poly((cx-6)+','+(hcy-hr-2)+' '+cx+','+(hcy-hr-24)+' '+(cx+6)+','+(hcy-hr-2),'#d04a3a')}
if(J.hat==='hood')path('M'+(cx-hr-6)+' '+(hcy+hr*.5)+'A'+(hr+6)+' '+(hr+6)+' 0 0 1 '+(cx+hr+6)+' '+(hcy+hr*.5)+'L'+(cx+hr*.6)+' '+(hcy-hr*.05)+'Q'+cx+' '+(hcy-hr*.6)+' '+(cx-hr*.6)+' '+(hcy-hr*.05)+'Z',hc);
if(J.hat==='halo')add('<ellipse cx="'+cx+'" cy="'+(hcy-hr-12)+'" rx="'+hr*.6+'" ry="7" fill="none" stroke="#f4c542" stroke-width="5"/>');
if(J.hat==='chef'){rect(cx-hr*.9,hcy-hr*1.6,hr*1.8,hr*1.1,12,'#ffffff');rect(cx-hr,hcy-hr*.75,hr*2,11,5,'#ffffff')}
if(J.hat==='cap')add('<ellipse cx="'+cx+'" cy="'+(hcy-hr*.78)+'" rx="'+hr*.95+'" ry="'+hr*.36+'" fill="'+hc+'" '+ln+'/>');
if(J.hat==='crown')poly((cx-hr*.7)+','+(hcy-hr*.6)+' '+(cx-hr*.7)+','+(hcy-hr*1.3)+' '+(cx-hr*.35)+','+(hcy-hr*.95)+' '+cx+','+(hcy-hr*1.4)+' '+(cx+hr*.35)+','+(hcy-hr*.95)+' '+(cx+hr*.7)+','+(hcy-hr*1.3)+' '+(cx+hr*.7)+','+(hcy-hr*.6),'#f4c542');
if(J.hat==='bandana'){rect(cx-hr-2,hcy-hr*.55,hr*2+4,10,4,hc);circ(cx+hr+4,hcy-hr*.4,6,hc)}
if(J.gear==='sword'){rect(hx-4,hy-78,8,66,2,'#dfe6f2');rect(hx-14,hy-14,28,7,3,'#c99a2e');rect(hx-3,hy-8,6,16,3,'#6b4423')}
if(J.gear==='staff'){rect(hx-3,hy-80,6,134,3,'#7a5230');circ(hx,hy-92,14,'#7de2ff')}
if(J.gear==='hoe'){rect(hx-3,hy-70,6,124,3,'#8a5a35');rect(hx-3,hy-72,34,9,3,'#9aa3b5')}
if(J.gear==='bag')circ(cx+bw/2-6,by+bh*.7+8,10,'#8a5a35');
const gg=J.gear;
if(gg==='dagger'){rect(hx-3,hy-40,6,32,2,'#dfe6f2');rect(hx-9,hy-10,18,6,3,'#c99a2e');rect(hx-3,hy-6,6,12,3,'#6b4423')}
if(gg==='bow')add('<path d="M'+(hx+6)+' '+(hy-60)+'Q'+(hx+42)+' '+hy+' '+(hx+6)+' '+(hy+60)+'" fill="none" stroke="#8a5a35" stroke-width="6" stroke-linecap="round"/><path d="M'+(hx+6)+' '+(hy-60)+'L'+(hx+6)+' '+(hy+60)+'" stroke="#2a2240" stroke-width="2" fill="none"/>');
if(gg==='hammer'){rect(hx-3,hy-60,6,100,3,'#8a5a35');rect(hx-18,hy-72,36,22,5,'#9aa3b5')}
if(gg==='ladle'){rect(hx-3,hy-50,6,90,3,'#8a5a35');circ(hx,hy-56,13,'#c0c8d8')}
if(gg==='book'){rect(hx-12,hy-30,30,38,4,'#7a3a3a');rect(hx-8,hy-26,22,30,2,'#f0e8d0')}
if(gg==='lute'){circ(hx+6,hy+4,20,'#c0793a');rect(hx+3,hy-52,6,48,2,'#6b4423');circ(hx+6,hy+4,6,'#3a2a1a')}
if(gg==='rod')add('<path d="M'+hx+' '+(hy+4)+'L'+(hx+40)+' '+(hy-90)+'" stroke="#8a5a35" stroke-width="5" stroke-linecap="round"/><path d="M'+(hx+40)+' '+(hy-90)+'L'+(hx+40)+' '+(hy-30)+'" stroke="#2a2240" stroke-width="2"/>');
if(J.shield){rect(lx-20,hy-26,34,42,12,'#6a8fd0');circ(lx-3,hy-5,7,J.trim);circ(lx,hy,8,sk)}
circ(hx,hy,8,sk);
return '<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 236) scale('+(s.body==='small'?.84:1)+') translate(-100 -236)">'+o.join('')+'</g></svg>'};
k.on('character:draw',d=>{d.target.innerHTML=render(d.spec)});
}});
