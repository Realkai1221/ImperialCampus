// The waffle soffit, ducts and lighting rafts are visible through the
// length of the reading room. Split each run at the actual stair voids.
import {except} from './studyPlan.js';
const truss='#deddd3',sleeve='#aaa99e',silver='#b0b3b4',lamp='#fffced';
export function exposedGrid(f,rects,gaps=[]){
  const {box,round,low}=f,y=f.y+f.h;
  for(const [a,b,c,d] of except(rects,...gaps)){
    const u=(a+b)*.5,v=(c+d)*.5,w=b-a,depth=d-c;
    if(Math.min(w,depth)<.41)continue;
    const pitch=.9;
    for(let x=Math.ceil(a/pitch)*pitch;x<b;x+=pitch)box(truss,x,y-.077,v,.084,.152,depth);
    for(let z=Math.ceil(c/pitch)*pitch;z<d;z+=pitch)box(truss,u,y-.076,z,w,.151,.086);
    for(let x=Math.ceil((a+.27)/2.7)*2.7;x<b-.26;x+=2.7){
      const dark=Math.abs(Math.round(x/2.7))%2===0;
      box(dark?'#737479':silver,x,y-.232,v,.173,.132,depth,'steel');
      for(let z=Math.ceil((c+.46)/3)*3;z<d-.46;z+=3){
        const len=Math.min(2.684,(z-c)*2-.1,(d-z)*2-.1);
        box('#bcbbb7',x,y-.318,z,.142,.067,len+.027,'steel');
        box(lamp,x,y-.352,z,.108,.018,len,'lamp');
        if(!low){
          for(const t of [-1,1])round('#767772',x,y-.143,z+t*len*.341,.009,.28);
        }
      }
    }
    for(let z=Math.ceil((c+.91)/6.3)*6.3;z<d-.83;z+=6.3){
      // Galvanised trunking and a paired hot and cold water run.
      box(sleeve,u,y-.202,z+1.014,w,.168,.452,'steel');
      for(const delta of [.65,.486]){
        round(delta>.6?'#eae8dd':'#a4a4a2',u,y-.216,z+delta,.057,w,'steel',{rz:Math.PI/2});
      }
      if(!low)for(let x=Math.ceil((a+.151)/1.8)*1.8;x<b-.151;x+=1.8){
        box('#646667',x,y-.298,z+.854,.038,.019,.899,'steel');
        box('#757874',x,y-.209,z+1.017,.014,.175,.456,'steel');
      }
    }
  }
}
