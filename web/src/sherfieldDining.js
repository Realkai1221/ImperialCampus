// Queen's Tower Rooms, Sherfield L1. The local floor axes run west and north.
// The columns and movable walls follow the building plan. The loose furniture
// is an open, daylight banquet layout, with the food counter at the east end.
const EAST=65.1, WEST=111, SOUTH=-21.39, NORTH=-10.12;
const AISLE=-15.42, HALF=Math.PI/2, TAU=Math.PI*2;
const ivory='#f2eee5', walnut='#805637', bronze='#976e3d', brass='#d1ab68';
const steel='#b8b9b5', dark='#343433', glass='#acc5c4', glow='#fff4d6';
const columns=[71.6,78.23,84.83,91.42,98.09,104.65];
const columnLine=-16.227;
const dividers=[78.19,98.99];

function enclosure(f){
  const {y,h}=f,mid=(SOUTH+NORTH)/2;
  f.label(EAST,WEST,SOUTH,NORTH,"Queen's Tower Rooms");
  f.partition(EAST,mid,.14,NORTH-SOUTH,y,h,'#e2ddd0',dark);
  const jamb=1.075;
  for(const [a,b] of [[SOUTH,AISLE-jamb],[AISLE+jamb,NORTH]]){
    f.partition(WEST,(a+b)/2,.14,b-a,y,h,ivory,dark);
    f.box(walnut,WEST-.085,y+1.32,(a+b)/2,.042,2.44,b-a-.09,'timber');
    const n=Math.ceil((b-a)/.84);
    for(let k=1;k<n;k++)
      f.box('#513825',WEST-.11,y+1.32,a+(b-a)*k/n,.009,2.44,.013,'timber');
  }
  f.door(WEST,AISLE,HALF,jamb*2,"Queen's Tower Rooms",'#294c76');
  f.sign('Sherfield West',WEST-.115,y+2.37,AISLE,1.49,.214,-HALF);

  // Flush service leaves amongst the veneer panels. The only through route
  // on this side opens onto the rear corridor by the eastern partition.
  const branch=76.6,half=.985;
  for(const [a,b] of [[EAST,branch-half],[branch+half,WEST]]){
    const u=(a+b)/2;
    f.partition(u,NORTH,b-a,.14,y,h,'#eee9e0',dark);
    f.box('#9c704c',u,y+1.275,NORTH-.087,b-a,2.35,.04,'timber');
    f.box('#5c4232',u,y+2.471,NORTH-.111,b-a,.053,.058,'timber');
    const bays=Math.ceil((b-a)/1.18);
    for(let k=1;k<bays;k++)
      f.box('#734d33',a+k*(b-a)/bays,y+1.275,NORTH-.111,.012,2.349,.009,'timber');
  }
  f.door(branch,NORTH,0,half*2,"Queen's Tower Rooms",'#294c76');
  for(const u of [88.94,101.39]){
    f.box('#523c2c',u,y+1.16,NORTH-.135,2.03,2.32,.048,'timber');
    for(const s of [-1,1]){
      f.box('#896143',u+s*.486,y+1.146,NORTH-.168,.962,2.249,.053,'timber');
      f.box('#514334',u+s*.487,y+.108,NORTH-.196,.944,.157,.009,'steel');
      f.box(steel,u+s*.102,y+1.003,NORTH-.213,.052,.29,.036,'steel');
      if(!f.low)f.box('#96a5a2',u+s*.315,y+1.574,NORTH-.2,.142,.578,.019,'glass');
    }
  }
}

function architecture(f){
  const {y,h,low}=f,top=y+h;
  // Keep a continuous line from the vestibule to the servery. The columns
  // sit just to the lawn side of that line, with a rounded nose to the south.
  const z=columnLine;
  for(const u of columns){
    f.box('#f5f1e6',u,y+h/2,z+.096,.421,h,.389);
    f.round('#f5f1e6',u,y+h/2,z-.075,.21,h,'paint');
    f.box('#776b5b',u,y+.076,z+.096,.435,.152,.407,'stone');
    f.round('#776b5b',u,y+.076,z-.075,.219,.152,'stone');
    f.box('#c9c3b5',u,top-.041,z,.473,.08,.706);
    f.block(u,z,.436,.605,y-.12,top);
    f.shade(u,y+.008,z,1.09,1.4,.64);
    if(!low){
      f.box('#dedacf',u,y+h/2,z+.293,.351,h-.35,.016);
      f.box('#e9e6dd',u,y+.37,z+.304,.128,.083,.017,'gloss');
      for(const side of [-1,1])
        f.box('#716c61',u+side*.031,y+.37,z+.315,.031,.03,.007);
    }
  }
  // Retracted acoustic screens. Tracks run over the floor rather than
  // dividing the circulation space with collision planes.
  for(const u of dividers){
    const centre=(SOUTH+NORTH)/2;
    f.box('#928b81',u,top-.033,centre,.151,.064,NORTH-SOUTH,'steel');
    f.box('#55514c',u,top-.067,centre,.045,.008,NORTH-SOUTH,'steel');
    f.box('#b9b0a0',u,y+.003,centre,.024,.004,NORTH-SOUTH,'steel');
    const z0=NORTH-.553;
    for(let j=0;j<7;j++){
      const x=u+(j-3)*.114,dz=(j%2)*.047;
      f.box('#5e5951',x,y+h/2,z0+dz,.105,h-.1,.844,'steel');
      f.box(j%2?'#c4ad91':'#d5bda3',x,y+h/2,z0+dz,.112,h-.23,.791,'cloth');
      if(!low)f.box('#c0bdb3',x,y+h/2,z0+dz-.427,.059,h-.23,.019,'steel');
    }
    f.block(u,z0,.805,.891,y-.13,top);
    f.shade(u,y+.008,z0,1.41,1.43,.54);
  }
  // Recessed channels and a gold curtain return on the terrace side.
  for(const v of [-11.03,columnLine,-20.78]){
    f.box('#e3ded1',88.05,top-.062,v,45.68,.123,.382);
    f.box('#a49a8c',88.05,top-.126,v,45.63,.014,.131,'steel');
    for(let j=0;j<16;j++)
      f.box('#fff7e3',66.68+j*2.84,top-.142,v,2.44,.025,.071,'lamp');
  }
  for(const u of columns){
    f.box('#a78454',u,y+h/2-.014,SOUTH+.114,.547,h-.253,.095,'cloth');
    if(!low)for(let k=0;k<5;k++)
      f.round(k%2?'#c4a561':'#cfb271',u+(k-2)*.118,y+h/2-.014,
        SOUTH+.137,.06,h-.26,'cloth');
    f.block(u,SOUTH+.113,.607,.17,y-.1,top);
  }
}

function pendant(f,u,v){
  const base=f.y+f.h-.868;
  f.round(bronze,u,base+.839,v,.099,.058,'steel');
  f.round(brass,u,base+.378,v,.018,.775,'steel');
  f.round(bronze,u,base+.031,v,.081,.085,'steel');
  // Compact ring of opal diffusers on brass arms.
  const n=f.low?3:5;
  for(let k=0;k<n;k++){
    const a=k*TAU/n,dx=Math.sin(a),dz=Math.cos(a);
    const x=u+.246*dx,z=v+.246*dz;
    f.box(brass,u+.125*dx,base+.025,v+.125*dz,.027,.025,.258,'steel',{ry:a});
    f.round(bronze,x,base+.041,z,.069,.049,'steel');
    f.round(glow,x,base+.157,z,.089,.188,'lamp');
    if(!f.low)f.round(brass,x,base+.254,z,.091,.01,'steel');
  }
}

function setting(f,u,v,a){
  const {y}=f,s=Math.sin(a),c=Math.cos(a),x=u+.637*s,z=v+.637*c;
  const yaw={ry:a};
  f.round('#fffdf3',x,y+.767,z,.128,.021,'gloss');
  if(f.low){
    f.box('#e2dac7',x,y+.786,z,.086,.014,.183,'cloth',yaw);
    return;
  }
  // Two linen leaves meet above each charger in a tent fold.
  for(const side of [-1,1])
    f.box('#f6f0e3',x+side*.029*c,y+.844,z-side*.029*s,.011,.142,.149,
      'cloth',{ry:a,rz:side*.415});
  for(const d of [-.161,.161])
    f.box(steel,x+d*c,y+.764,z-d*s,.017,.011,.197,'steel',yaw);
  const gx=x-.157*s-.133*c,gz=z-.157*c+.133*s;
  f.round('#939fa1',gx,y+.762,gz,.033,.008,'steel');
  f.box(steel,gx,y+.799,gz,.009,.068,.009,'steel',yaw);
  f.round(glass,gx,y+.873,gz,.038,.089,'glass');
}

function centrepiece(f,u,v,i){
  const {y}=f;
  f.round('#bbad92',u,y+.768,v,.158,.018,'steel');
  f.round('#83928c',u,y+.845,v,.066,.146,'glass');
  if(f.low){
    f.round('#e6cab1',u,y+.96,v,.11,.108,'cloth');
    return;
  }
  for(let k=0;k<6;k++){
    const a=k*TAU/6+i*1.2,s=Math.sin(a),c=Math.cos(a),height=.994+.062*Math.cos(k*2.7);
    const x=u+.095*s,z=v+.095*c;
    const dy=height-.86;
    f.box('#708056',(u+x)/2,y+.86+dy/2,(v+z)/2,.01,Math.hypot(dy,.095),.01,
      'paint',{rx:Math.atan2(.095*c,dy),rz:-Math.atan2(.095*s,Math.hypot(dy,.095*c))});
    f.box(k%2?'#617847':'#77855a',x,y+height-.048,z,.058,.023,.144,'cloth',{ry:a});
    f.round(['#e8a776','#fff4de','#f2d8c6'][k%3],x,y+height,z,.049,.068,'cloth');
  }
}

function banquet(f,u,v,i){
  const {y,low}=f,linen=i%3===0?'#f5f2e9':'#f4f0e6';
  f.shade(u,y+.008,v,2.96,2.96,.52);
  f.shade(u,y+.009,v,2.13,2.13,.52);
  f.round('#e2dbcc',u,y+.417,v,.828,.627,'cloth');
  f.round(linen,u,y+.736,v,.864,.04,'cloth');
  if(!low)for(let j=0;j<12;j++){
    // The linen folds hang just beyond the drum, varying the hem.
    const a=TAU*(j+.5)/12,drop=.583+.055*Math.sin(i*5.8+j*2.4);
    f.box(j%2?'#e3ddd0':'#ece7dc',u+.814*Math.sin(a),y+.729-drop/2,
      v+.814*Math.cos(a),.436,drop,.036,'cloth',{ry:a});
  }
  // One hull for the table and its eight places. Offset chairs a little
  // from the radial line without allowing them to drift into the aisles.
  for(let j=0;j<8;j++){
    const a=TAU*(j+.5)/8,r=1.06+.022*Math.sin(17*i+4.6*j);
    f.chair(u+r*Math.sin(a),v+r*Math.cos(a),a+.033*Math.cos(3*i+j*7.2),
      j%3?'#242527':'#292a2b','sled');
    setting(f,u,v,a);
  }
  centrepiece(f,u,v,i);
  f.block(u,v,2.558,2.558,y-.137,y+1.07);
}

function counter(f,v,hot){
  const {y,low}=f,x=67.24,w=3.33;
  f.shade(x,y+.008,v,1.85,w+.34,.57);
  f.block(x+.094,v,1.204,w,y-.13,y+1.574);
  f.box('#474741',x,y+.101,v,.831,.202,w-.12,'steel');
  f.box('#80553c',x,y+.522,v,.938,.759,w-.04,'timber');
  f.box(steel,x,y+.913,v,1.018,.077,w,'steel');
  f.box('#565b57',x+.48,y+.835,v,.045,.099,w-.024,'steel');
  for(let k=-2;k<=2;k++){
    const z=v+.636*k;
    f.box('#aa7754',x+.475,y+.499,z,.023,.573,.619,'timber');
    f.box('#6a736f',x+.479,y+.817,z,.476,.036,.026,'steel');
    if(hot){
      f.box('#707774',x-.021,y+.948,z,.63,.056,.54,'steel');
      f.box('#e1dfcf',x-.021,y+.977,z,.592,.022,.51,'steel');
      const meal=['#c99049','#ba5f31','#e2ce98','#7c8947','#d49947'][k+2];
      f.box(meal,x-.021,y+.992,z,.534,.017,.453);
      if(!low){
        for(let m=0;m<7;m++){
          const t=m*2.56+k;
          f.round(m%3?meal:'#9a772e',x+.174*Math.cos(t),y+1.011,
            z+.157*Math.sin(t),.042,.035,'paint');
        }
        f.beam(steel,[x-.039,y+1.014,z],[x-.366,y+1.124,z-.127],.011);
      }
    }else if(k<=0){
      // Small stacks of stoneware. Bright rims catch the servery lights.
      for(const s of [-1,1]){
        const t=.096+.033*(2+k)+.027*s;
        f.round('#d7d4c6',x-.016,y+.951+t/2,z+s*.148,.122,t,'gloss');
        for(let j=1;j<=(low?1:4);j++)
          f.round('#faf7ed',x-.016,y+.951+t*j/(low?1:4),z+s*.148,.128,.011,'gloss');
      }
    }else{
      f.round('#4a4944',x,y+1.005,z,.166,.108,'paint');
      f.round(steel,x,y+1.275,z,.158,.437,'steel');
      f.round('#454943',x,y+1.507,z,.172,.033,'paint');
      f.box('#4d4e49',x+.186,y+1.116,z,.134,.035,.043);
    }
  }
  for(const dx of [.581,.684])
    f.box(steel,x+dx,y+.851,v,.032,.033,w,'steel');
  for(const s of [-1,1]){
    f.box(steel,x+.31,y+1.257,v+s*1.581,.041,.634,.043,'steel');
    f.box(steel,x+.119,y+1.578,v+s*1.581,.435,.039,.038,'steel');
  }
  f.box(glass,x+.321,y+1.379,v,.015,.344,w-.165,'glass');
  f.box(glass,x+.119,y+1.59,v,.427,.015,w-.121,'glass');
  f.box('#50463c',x+.097,y+1.548,v,.146,.077,w-.203,'steel');
  f.box('#ffedbb',x+.097,y+1.503,v,.132,.015,w-.277,'lamp');
}

function servery(f){
  const {y}=f;
  for(const s of [-1,1]){
    const v=AISLE+s*2.72;
    counter(f,v,s>0);
    f.box('#747870',EAST+.352,y+.479,v,.564,.958,3.39,'steel');
    f.box('#bcbfb8',EAST+.352,y+.979,v,.583,.054,3.41,'steel');
    f.block(EAST+.352,v,.576,3.41,y-.1,y+1.01);
    for(let k=-2;k<=2;k++){
      f.box(steel,EAST+.647,y+.513,v+k*.665,.034,.819,.653,'steel');
      f.box(dark,EAST+.671,y+.819,v+k*.665,.024,.026,.201,'steel');
    }
    f.box('#473c2c',EAST+.142,y+2.211,v,.114,.712,3.211,'timber');
    f.sign(s>0?'Rasoi':'Drinks',EAST+.218,y+2.235,v,2.964,.541,HALF,
      s>0?'#99432b':'#425752','#fff3d6');
  }
  // The aisle runs between the two counters to the east return.
  f.box(walnut,EAST+.102,y+1.359,AISLE,.054,2.718,1.92,'timber');
  f.sign("Queen's Tower Rooms",EAST+.154,y+1.712,AISLE,1.702,.232,HALF);
}

export function towerRooms(f){
  enclosure(f);
  architecture(f);
  const centres=[70.56,74.41,80.23,84.38,88.53,92.68,96.83,100.91,104.7,108.49];
  for(const [i,u] of centres.entries())for(const side of [-1,1]){
    const v=side<0?-18.859:-12.711;
    banquet(f,u,v,2*i+(side===1?1:0));
    if(i%2===0)pendant(f,u,v);
  }
  servery(f);
}
