// Local +v runs from the teaching wall up the rake. All drops below the
// ceiling datum are positive, including those over the high rear landings.
import {PlaneGeometry} from 'three';
import {BOX} from './geom.js';
import {localWall} from './huxleyFit.js';

const sides=[-1,1],white='#efeee9',trim='#b3b4b0',shadow='#454444';

export function auditoriumCeiling(f,{u,v,a=0,w,d,y,room=1}) {
  const {loc,box:place}=localWall(f,u,v,a),{low}=f;
  const box=(col,x,drop,z,sx,h,sz,kind='paint')=>place(col,x,y-drop,z,sx,h,sz,kind);
  const disc=(col,x,drop,z,r,h,kind='steel')=>{
    const [p,q]=loc(x,z);
    f.round(col,p,y-drop,q,r,h,kind);
  };
  box(room===2?'#dededc':'#eeeae2',0,.023,d/2,w,.046,d,'ceiling');
  function vent(x,z) {
    box(trim,x,.054,z,1.195,.026,.394,'steel');
    box(low?'#858581':'#575957',x,.068,z,1.139,.014,.327);
    if(!low)for(let j=-2;j<=2;j++)
      box('#c4c5bf',x,.079,z+.063*j,1.126,.017,.038,'steel');
  }
  function sprinkler(x,z) {
    disc('#d9d8d0',x,.055,z,.065,.023);
    if(low)return;
    box('#99554a',x,.085,z,.017,.042,.017);
    disc('#b6a481',x,.111,z,.033,.012);
  }

  if(room===2) {
    // Blackett 113. The timber battens run across both side aisles and
    // continue full width behind the last exposed concrete beam.
    const rows=9,pitch=d/rows,well=5*pitch,edge=.142*w,span=w-2*edge;
    const oak=['#c99866','#d2a575','#c49461','#cda06e','#d6aa7b'];
    const count=Math.round(d/(low?.19:.105)),step=d/count;
    box('#41352b',0,.115,(well+d)/2,w,.145,d-well);
    for(const side of sides) {
      box('#41352b',side*(w-edge)/2,.115,well/2,edge,.145,well);
      box('#302d2b',side*(span/2+.016),.14,well/2,.033,.196,well);
    }
    box('#2d2b2b',0,.14,well,span,.196,.052);
    // The sides of each fin sit in the shadow of its neighbours. Keep
    // only the four vertical faces and close them with a lighter oak edge.
    const fin=BOX.clone(),edgeFace=new PlaneGeometry().rotateX(Math.PI/2);
    fin.setIndex([...fin.index.array].filter(i=>fin.attributes.normal.getY(i)===0));
    function batten(x,z,sx,col) {
      const [p,q]=loc(x,z),t={x:p,z:q,sx,sz:.51*step,ry:a};
      f.put(fin,'#93643f',{...t,y:y-.237,sy:.115},'timber');
      f.put(edgeFace,col,{...t,y:y-.2945},'timber');
    }
    for(let i=0;i<count;i++) {
      const z=(i+.5)*step,col=oak[(3*i+Math.floor(i/7))%oak.length];
      if(z<well)for(const side of sides)batten(side*(w-edge)/2,z,edge,col);
      else batten(0,z,w,col);
    }
    for(const z of [pitch,3*pitch]) {
      box('#c5c4c0',0,.06,z,span,.041,.546);
      box('#e0dfdc',0,.14,z,span,.181,.403);
    }
    for(const side of sides){
      for(const row of [2,4])vent(side*span*.327,row*pitch);
      sprinkler(side*span*.176,2*pitch);
    }

    // Two diffusers on each suspended rail. The same fittings hang a
    // little below the oak even where the recessed white bay has ended.
    const length=span-.37;
    for(let i=0;i<rows;i++) {
      const z=(i+.5)*pitch,top=z<well?.046:.187;
      box('#999d9d',0,.378,z,length,.061,.114,'steel');
      for(const side of sides) {
        const x=side*length*.411;
        box('#66696b',x,(top+.35)/2,z,.012,.35-top,.012,'steel');
        box('#fffdf6',side*length/4,.414,z,length/2-.091,.027,.092,'lamp');
        if(!low){
          box(white,x,top+.012,z,.082,.027,.067);
          box(white,side*(length/2-.034),.408,z,.068,.052,.116);
        }
      }
      if(!low)box(white,0,.404,z,.065,.052,.119);
    }
    return;
  }

  if(room===1) {
    // Broad white apron in two steps over the demonstration bench.
    // Square fittings sit proud of a plain soffit, in six rows.
    for(const [z,depth,width,h]of [[.654,1.308,8.414,.754],[1.943,1.27,9.285,.392]]){
      box('#e0ded8',0,h/2,z,width,h,depth);
      box('#86817b',0,h-.041,z+depth/2,width,.038,.022);
      for(const x of [-2.37,-.804,.804,2.37]){
        box('#aaa9a2',x,h+.014,z,1.169,.046,.413,'steel');
        box('#484546',x,h+.041,z,1.103,.028,.362);
        if(!low)for(let j=-2;j<=2;j++)box('#bdbbb5',x,h+.061,z+.071*j,1.08,.013,.032);
      }
      for(const side of sides){
        disc('#efede7',side*(width/2-.58),h+.019,z,.147,.053);
        disc('#ffefd2',side*(width/2-.58),h+.054,z,.112,.033,'lamp');
      }
    }
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const x=(i-2.5)*2.286,z=3.728+j*2.43;
      box('#bfb6a2',x,.146,z,.643,.217,.643);
      box('#62605a',x,.252,z,.636,.024,.636,'steel');
      box('#fff9e5',x,.273,z,.594,.029,.594,'lamp');
      if(i===5&&j>0)vent(x-.54,z-1.13);
      if(i===0&&j%2)sprinkler(x+.884,z-.334);
    }
    return;
  }
  // 112 has small circular downlights and radial air grilles in the
  // tile field. The paired grazers pick out the timber wall linings.
  for(let j=0;j<8;j++){
    const z=1.038+1.744*j;
    for(const side of sides){
      for(const x of [side*1.339,side*3.564]){
        disc('#93896c',x,.057,z,.143,.039);
        disc('#fff2d6',x,.082,z,.111,.021,'lamp');
      }
      if(j%2===1){
        const x=side*2.375;
        disc('#ece9db',x,.066,z,.245,.046);
        disc('#494947',x,.088,z,.209,.023);
        disc('#dfdcd2',x,.108,z,.075,.022);
        if(!low)for(let k=0;k<11;k++){
          const [p,q]=loc(x,z);
          f.box('#d9d7ca',p,y-.108,q,.018,.014,.423,'paint',{ry:a+k*Math.PI/11});
        }
      }else{
        const x=side*(w/2-.341);
        disc('#e8e1c9',x,.066,z,.132,.048);
        disc('#fff6d7',x,.102,z,.092,.034,'lamp');
      }
    }
    if(!(j%2))sprinkler(.53,z);
  }
}
