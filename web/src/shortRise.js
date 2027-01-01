import {platformRide} from './platformRide.js';

// A straight-through carrier moves between two interlocked clear gates.
// Distance runs along local u, with the handles either side of v.
export function shortRise(f,{first,landing,v,base,top,label,street}){
  const {floor,box,block,moving}=f;
  const car=(first+landing)*.5,dir=Math.sign(landing-first),rise=top-base;
  const length=Math.abs(landing-first),steel='#abb3b3',width=1.06;
  block(car,v,length-.05,1.519,base-.12,top+.889);
  const gates=[first,landing].map((x,i)=>{
    const y=i?top:base;
    const leaves=[-1,1].map(side=>moving(()=>{
      const z=v+.256*side;
      box('#9fbabd',x,y+.5,z,.026,.99,.51,'glass');
      box(steel,x,y+.976,z,.064,.048,.512,'steel');
      box(steel,x,y+.046,z,.064,.088,.512,'steel');
      box(steel,x,y+.5,v+side*.018,.051,.924,.036,'steel');
    }));
    for(const s of [-1,1]){
      box(steel,x,y+.527,v+s*.536,.081,1.054,.062,'steel');
      box('#ccd1ce',x,y+.495,v+s*.661,.053,.989,.187,'steel');
      const z=v+s*.55;
      box('#f5e1ad',x-dir*(i?-.051:.051),y+.906,z,.026,.084,.037,'lamp');
    }
    const inset=x+(i?-1:1)*dir*(length-1.4)*.5;
    floor(Math.min(x,inset),Math.max(x,inset),v-width/2,v+width/2,y+.001,'#adaea8','steel',.093);
    return t=>leaves.forEach((move,i)=>move(0,0,(i?1:-1)*.522*t));
  });
  floor(car-length/2,car+length/2,v-.767,v+.767,base-.154,'#393d42','steel',.083);
  const plinth=moving(()=>{
    floor(car-.7,car+.7,v-width/2,v+width/2,base+.004,'#676969','fleck',.13);
    for(const s of [-1,1]){
      box(steel,car,base+.127,v+s*.527,1.4,.255,.035,'steel');
      box(steel,car,base+.911,v+s*.506,1.39,.045,.054,'steel');
      for(const k of [-1,1])box(steel,car+k*.657,base+.566,v+s*.526,.047,.735,.047,'steel');
    }
  });
  const lowerStop=first-dir*.91,upperStop=landing+dir*.91;
  let height=0;
  return platformRide({at:(v,u)=>f.at(u,v),local:(x,z)=>f.local(x,z).reverse(),
    shaft:v,car,Y:base,rise,label,street,lowerStop,upperStop,position:()=>height,
    move(t,below,above){
      height=t;plinth(0,t*rise,0);gates[0](below);gates[1](above);
    },
    endAt(pos){
      const [u,z]=f.local(pos.x,pos.z);
      if(Math.abs(z-v)>.732)return;
      if(Math.abs(pos.y-base)<.187&&(first-u)*dir>.03&&(first-u)*dir<1.927)return 'lower';
      if(Math.abs(pos.y-top)<.187&&(u-landing)*dir>.03&&(u-landing)*dir<1.927)return 'upper';
    }
  });
}
