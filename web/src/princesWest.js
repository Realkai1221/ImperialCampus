// Only the garden-facing rear elevations of the Exhibition Road terrace.
// Follow the nine wall segments on the east boundary, leaving the original
// street fronts and the passage behind the garden balustrade untouched.
import * as THREE from 'three';
import {BOX,BuildingBuilder,mergeParts,part,rgb} from './geom.js';

const plane=new THREE.PlaneGeometry();
const cream='#eeeadd', trim='#f9f3e6', shade='#b9b2a6', rail='#262c30';

// x,z at the south end of the wall, parapet level, basement cap and
// upper wall setback. Three recessed stacks follow LiDAR roof returns.
const ends=[
  [224.7,-43.9,23.7,2.70,1.82],
  [222.8,-56.6,20.48,2.87,0],
  [221.3,-66.6,23.87,2.87,1.54],
  [219.6,-78.5,21.04,3.31,0],
  [218,-89.5,23.27,3.94,0],
  [216.4,-100.1,24.01,4.27,0],
  [214.9,-110.5,21.90,4.33,0],
  [213.3,-121.2,24.88,4.38,1.17],
  [210.1,-143.2,23.15,4.19,0],
  [208.4,-154.6],
];

export function buildPrincesWest(world,data) {
  const group=new THREE.Group();
  group.name='Prince’s Gardens · west terrace';
  if(!data.areas?.some(a=>a.r?.[0]?.[0]===216.8 && a.r[0][1]===-160))return group;
  const pieces=[], glass=new BuildingBuilder(), low=world.quality==='low';
  for(let index=0;index<ends.length-1;index++){
    const [x,z,top,base,setback]=ends[index];
    const [x2,z2]=ends[index+1];
    const w=Math.hypot(x2-x,z2-z), a=Math.atan2(z-z2,x2-x), c=Math.cos(a), s=Math.sin(a);
    const at=(u,y,v)=>({x:x+u*c+v*s,y,z:z-u*s+v*c});
    const box=(tone,u,y,v,sx,sy,sz)=>pieces.push(part(sz?BOX:plane,tone,
      {...at(u,y,v),ry:a,sx,sy,sz:sz||1}));
    const band=(tone,y,v,h,d)=>box(tone,w/2,y,v,w,h,d);
    const wall=['#e3ddd2','#ede8dd','#e8e0d6','#e4e1d7'][index%4];
    const v=.054-setback, n=index===7?6:3, pitch=w/n;
    // Return recessed walls into the stepped massing. All other shells
    // already have full-height side faces.
    const depth=setback?3.62:.09;
    band('#beb8ab',(base-1.49)/2,.014,base+1.49,.063);
    band(wall,(top+base)/2,v-depth/2,top-base,depth);
    band(cream,base-.143,.128-setback*.5,.284,.46+setback);
    band('#aba49a',base-.335,.114,.095,.327);
    // Short stucco returns wrap the neighbouring party walls where an
    // upper wall steps back. The gates see these narrow cheeks edge-on.
    if(setback)for(const side of [-1,1]) {
      const next=ends[index+side];
      if(!next)continue;
      const roof=Math.min(top,next[2]),u=side<0?.052:w-.052;
      const length=setback+.051;
      box(cream,u,(base+roof)/2,.06-length/2,.113,roof-base,length);
      box(trim,u,roof-.077,.05-length/2,.184,.154,length+.381);
      box(cream,u,base+.158,.06-length/2,.141,.366,length+.116);
    }
    const rise=(top-.845-base)/5;

    // Each sash has a recessed pane, a darker reveal, and two fine
    // glazing bars. All panes share the campus glass and night shader.
    function sash(u,bottom,height,width,face,row) {
      const mid=bottom+height/2;
      const ink=row<0?'#4d5151':'#eeeae1';
      const frame=row<0?'#313b3d':'#776f66';
      box(frame,u,mid,face+.014,width+.213,height+.194);
      box(ink,u,mid,face+.022,width+.145,height+.146);
      const tone=['#334658','#43525b','#354655','#414e52'][(index+row+8)%4];
      const col=rgb(tone),seed=51+row*3+Math.round(u);
      glass.useSpec({bay:width,ww:1,y0:0,y1:1,c2:tone,fc:ink});
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
        const p=at(u+(i-.5)*width,bottom+j*height,face+.033);
        glass.v(p.x,p.y,p.z,s,0,c,col,(seed+i)*width,(1.03+.94*j)*height,height,7,3*height);
      }
      box(ink,u,mid,face+.046,width,.055);
      box(ink,u,mid,face+.048,.043,height);
      if(row>=0) {
        const sill=width+.37;
        box(trim,u,bottom-.108,face+.087,sill,.143,row<2?.235:0);
        if(!low && row<3)box(trim,u,bottom+height+.196,face+.081,sill+.113,.15,.207);
      }
    }

    // Basement openings, cut stucco courses, piano nobile and attic.
    for(let j=0;j<n;j++) {
      const u=(j+.5)*pitch;
      sash(u,base-1.854,1.211,1.484,.046,-1);
      for(let row=0;row<5;row++) {
        const h=rise*[.694,.735,.635,.602,.508][row];
        sash(u,base+row*rise+rise*.133,h,Math.min(pitch*.62,1.658)-row*.079,v,row);
      }
    }
    if(!low)for(let i=1;i<9;i++)band('#beb8ae',base+rise*i/9,v+.007,.019);
    for(let i=0;i<=n;i++){
      const u=i===0?.18:i===n?w-.18:i*pitch;
      box(cream,u,base+rise*2.005,v+.081,.352,rise*3.983,.201);
      if(!low)for(const k of [-1,1])box('#cec5b8',u+k*.106,base+rise*2,v+.19,.023,rise*3.91);
      box(trim,u,base+rise*3.937,v+.111,.523,.318,.271);
    }
    band(trim,base+rise,v+.098,.21,.419);
    band('#c7beae',base+rise*2,v+.084,.097,.303);
    band(cream,base+rise*4,v+.106,.249,.417);
    // Cornice, corbel shadows and coping follow each surveyed roof.
    band(shade,top-.802,v+.085,.154,.302);
    band('#eae4d9',top-.399,v+.151,.268,.496);
    band(trim,top-.085,v+.17,.17,.646);
    const count=n*(low?2:4);
    for(let i=0;i<count;i++)box('#e5dbcc',w*(i+.5)/count,top-.627,v+.151,.215,.246,.338);

    // Ironwork stands on the garden edge of the raised basements. The
    // separate pale stone balustrade belongs to the garden, farther east.
    const fence=.316;
    for(const h of [.139,.929])band(rail,base+h,fence,.054,.065);
    const rods=Math.round(w/(low?.302:.177));
    for(let j=0;j<rods;j++) {
      const post=j%9===0;
      box(rail,(j+.5)*w/rods,base+.532,fence,post?.066:.027,1.086,post?.071:0);
    }
    // Protect the narrow ledge without fencing across the side passage.
    const xy=(u,d)=>{const p=at(u,0,d);return [p.x,p.z];};
    world.addCollider([xy(0,.002),xy(w,.002),xy(w,.341),xy(0,.341)],-2,base+1.056);
  }
  const stone=new THREE.Mesh(mergeParts(pieces),world.propMat);
  stone.name='West garden sash frames and railings';
  stone.castShadow=!low;stone.receiveShadow=true;
  const panes=new THREE.Mesh(glass.geometry(),world.buildingMat);
  panes.name='West garden sash windows';panes.receiveShadow=true;
  group.add(stone,panes);
  return group;
}
