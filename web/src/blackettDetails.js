// Fittings used to recognise the two otherwise similar lift lobbies.
// Hardware modelled in metres. The bronze is a small relief in silhouette.
import * as THREE from 'three';
import {localWall,sideTable,RIGHT} from './huxleyFit.js';
import {B2,C2,B3,C3} from './blackettPlan.js';

const sides=[-1,1],steel='#adafae',graphite='#303335',oak='#a98661';

export function memorial(f,z){
  const {box,round,sign}=f,x=4.343,bronze='#392f25';
  const y=B2+2.074;
  box('#282827',x,y+.295,z+.042,.627,.61,.084,'steel');
  box('#625342',x,y+.61,z+.114,.659,.04,.254,'steel');
  round('#c3934b',x,y+.114,z+.093,.067,.023,'steel',{rx:RIGHT});
  for(const k of sides)box('#ba9052',x+.061*k,y+.119,z+.091,.039,.079,.023,'steel');
  const relief=new THREE.SphereGeometry(1,f.low?9:16,f.low?6:12);
  const cast=(h,v,w,a,d,col=bronze,u=0,rz=0)=>f.put(relief,col,{x:x+u,y:y+h,z:z+v,sx:w,sy:a,sz:d,rz},'timber');
  cast(.756,.138,.297,.116,.128);
  cast(.716,.13,.227,.158,.124);
  cast(.931,.138,.075,.109,.098);
  cast(1.087,.158,.102,.148,.111);
  cast(1.152,.144,.103,.083,.104,'#30271e');
  cast(1.036,.201,.084,.087,.071);
  for(const k of sides){
    cast(1.075,.153,.02,.037,.04,bronze,k*.103);
    cast(.781,.232,.032,.16,.04,'#4d4030',k*.086,-k*.577);
  }
  relief.dispose();
  box('#242422',x,B2+1.782,z+.024,3.934,.211,.069,'steel');
  sign('DEPARTMENT OF PHYSICS      ·      BLACKETT LABORATORY',x,B2+1.782,z+.062,3.822,.147,0,'#262520','#99876e');
  // The joint and turnbuckles between the two folding tables are visible
  // even when looking down the main steps.
  for(const k of sides){
    const u=x-.386+.875*k,t=z+.396;
    sideTable(f,u,B2,t,1.737,.624,.758);
    box(oak,u,B2+.754,t,1.73,.03,.621,'timber');
    for(const s of sides)f.beam(steel,[u+.693*s,B2+.52,t+.204],[u+.462*s,B2+.72,t+.204],.013);
  }
}

export function plaques(f,z){
  for(const k of sides){
    const x=k<0?2.181:6.618,w=k<0?.39:.762;
    f.box('#a9aca1',x,B3+1.779,z+.033,w,.489,.016,'paint');
    for(const i of sides)for(const j of sides)f.round(steel,x+i*(w*.5-.034),B3+1.779+j*.213,z+.059,.013,.052,'steel',{rx:RIGHT});
    if(k>0){
      for(let i=0;i<7;i++)f.box('#285683',x+.151+(i%3)*.044,B3+1.657+i*.041,z+.045,.191+(i%2)*.055,.044,.008,'paint',{rz:-.352});
    }
    for(let i=0;i<8;i++){
      const len=(i%3?.278:.214)*(i%5===0?.61:1);
      f.box(i===0?'#315374':'#687373',x-w/2+.063+len/2,B3+1.918-.037*i,z+.046,len,.011,.009,'paint');
    }
    f.box('#849fa8',x,B3+1.779,z+.061,w,.489,.013,'glass');
  }
}

// Slim sheet-metal cabinets with lit displays and recessed collection
// slots. The door faces the concourse rather than the lift call buttons.
export function dispensers(f){
  const {box,shade,block}=f,y=B2;
  for(const k of sides){
    const x=-4.584+k*.516,z=-13.812;
    const front=z+.413;
    box('#2c3032',x,y+1.011,z,.987,1.962,.813,'paint');
    block(x,z,.987,.818,y-.04,y+2.012);
    box(k<0?'#392e2f':'#9d3027',x,y+1.792,front,.95,.291,.029,'paint');
    box('#171b1c',x-.095,y+1.036,front,.739,1.208,.046,'paint');
    for(let row=0;row<5;row++){
      const h=y+.517+.232*row;
      box(steel,x-.091,h-.036,front+.031,.696,.046,.047,'steel');
      const swatch=['#b54838','#f2b643','#ecddc7','#407361','#9bb2c2','#435281'];
      for(let i=0;i<6;i++){
        const t=x-.368+i*.11;
        box(swatch[(row+i+k+1)%6],t,h+.092,front+.048,.082,.155,.074,'gloss');
        box('#f9f1d6',t,h+.119,front+.087,.076,.031,.008,'paint');
      }
      box('#f8eee3',x-.092,h+.185,front+.062,.678,.015,.022,'lamp');
    }
    box('#92bbca',x-.092,y+1.041,front+.101,.719,1.196,.02,'glass');
    box(steel,x+.362,y+1.334,front+.017,.143,.224,.031,'steel');
    box('#5778a3',x+.362,y+1.367,front+.038,.097,.066,.023,'lamp');
    box('#151617',x-.044,y+.229,front,.711,.196,.077,'paint');
    box('#656364',x-.044,y+.264,front+.039,.673,.113,.029,'steel');
    shade(x,y+.004,z+.294,1.447,1.003,.583);
  }
}

export function frostedWall(f,u,v,width,a,y,high){
  const {box}=localWall(f,u,v,a),n=Math.round(width/1.18),h=high-y;
  const span=width/n;
  for(let i=0;i<n;i++){
    const x=span*(i+.5)-width/2;
    box('#6c827e',x,y+h/2,0,span,h,.033,'gloss');
    box('#a0bac0',x,y+h/2,.069,span,h,.016,'glass');
    for(const k of sides){
      box('#757876',x+k*(span/2-.017),y+h/2,.044,.038,h,.093,'steel');
      box(steel,x,y+h/2+k*(h/2-.039),.041,span,.073,.064,'steel');
    }
    const count=f.low?20:42;
    for(let j=0;j<count;j++){
      const t=(j+.5)/count;
      box('#c1cfc9',x,y+.102+t*(h-.526),.029,span-.046,.69*(h-.526)/count,.011,'paint');
    }
  }
}

export function stairLighting(f){
  // A pair of alarm indicators, round flush lights and a small camera
  // with a smoked dome just below the ceiling.
  for(const [y,z]of [[C2,-9.586],[C3,-12.316]]){
    f.round('#ebe6df',1.018,y-.043,z,.116,.087,'paint');
    f.round(graphite,1.018,y-.102,z,.089,.041,'gloss');
    f.round('#d3d3cb',5.718,y-.014,z-1.324,.127,.044,'paint');
    for(const k of sides)f.round('#777972',5.718+k*.039,y-.043,z-1.324,.014,.017,'steel');
  }
}
