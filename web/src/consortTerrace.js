// The west side of Queen’s Gate, seen down Prince Consort Road.
// Use the actual party walls. OSM combines nos. 13–16 in a single long outline.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts, ringOf } from './geom.js';
import { roomPane, sashGlass } from './glazing.js';

const plaster='#ebe6db', trim='#faf6eb', recess='#bcb5a7', stone='#aaa59c';
const iron='#222629', slate='#454d59', lead='#71757b', brass='#b69960';
const tints=['#36444f','#485660','#5a6b7a','#2d3940','#536174','#324352'];
const column=CYL(.167,.192,1,10,true);
const arch=new THREE.RingGeometry(.99,1.19,14,1,0,Math.PI);
const fan=new THREE.CircleGeometry(1,14,0,Math.PI);
const plane=new THREE.PlaneGeometry(1,1);

function* frontages(data) {
  for(const b of data.buildings) {
    const p=b.r[0];
    if(p[0]<-233||p[0]>-223||p[1]<-183||p[1]>-111||b.m)continue;
    const pts=ringOf(p);
    for(let i=0;i<pts.length;i++){
      const [x,z]=pts[i],[ex,ez]=pts[(i+1)%pts.length];
      if(z< -182.9||ez> -111.1||ez-z<7)continue;
      // Surveyed fronts lie on the same line to within 8 cm.
      if(Math.abs(x+227.4-.131*(z+143.9))>.15||
         Math.abs(ex+227.4-.131*(ez+143.9))>.15)continue;
      const number=z< -181?13:17+Math.round((z+151.6)/7.85);
      yield {b,number,x,z,ex,ez};
    }
  }
}

export function prepareConsortTerrace(data) {
  // Preserve the generic sashes on the backs of the houses. A shallow
  // rendered face covers the procedural windows along the street only.
  for(const {b,number} of frontages(data)) {
    Object.assign(b,{c:plaster,rc:slate,w:3,f:3.85,rs:0,h:eaves(number)-b.b});
  }
}
const eaves=n=>n<20?21.55:21.15;

export function buildConsortTerrace(world,data) {
  const group=new THREE.Group();
  group.name='Queen’s Gate · west terrace opposite Prince Consort Road';
  const low=world.quality==='low',frames=[],curves=[],glass=[],plants=[];
  // Give sash bars a little more coverage on the smaller Low framebuffer.
  const sash=low?.084:.057;
  const transform=new THREE.Object3D();
  for(const {number,x,z,ex,ez} of frontages(data)) {
    const count=number===13?4:1, width=Math.hypot(ex-x,ez-z)/count;
    const angle=Math.atan2(ez-z,x-ex), c=Math.cos(angle), s=Math.sin(angle);
    for(let i=0;i<count;i++) {
      const n=number+i, top=eaves(n);
      const cx=x-(i+.5)*width*c,cz=z+(i+.5)*width*s;
      const at=(u,v)=>[cx+u*c+v*s,cz-u*s+v*c];
      function box(col,u,y,v,w,h,d,rx=0) {
        const [bx,bz]=at(u,v);
        transform.position.set(bx,y,bz);
        transform.rotation.set(rx,angle,0,'YXZ');
        transform.scale.set(w,h,d);
        transform.updateMatrix();
        frames.push([col,transform.matrix.clone()]);
      }
      function form(batch,geo,col,u,y,v,sx,sy) {
        const [bx,bz]=at(u,v);
        batch.push(part(geo,col,{x:bx,y,z:bz,ry:angle,sx,sy}));
      }
      function bush(u,y,v,r,col) {
        const [bx,bz]=at(u,v);
        plants.push([bx,y,bz,r,col]);
      }
      const side=n%2?1:-1, pitch=width/3, entry=side*pitch;
      const ground=world.heightAt(...at(entry,4.16))+.07;
      const landing=ground+.72, balcony=6.96;
      // Rusticated base and projecting cornices cast into the white render.
      box(n%3===0?'#e6e2d8':plaster,0,top/2,.024,width,top,.09);
      for(const [y,h,d,col] of [[landing,.24,.25,recess],[6.47,.22,.31,trim],
        [6.69,.18,.43,recess],[10.84,.16,.29,trim],[14.24,.32,.29,recess],
        [14.51,.18,.41,trim],[17.91,.28,.4,recess],[18.14,.21,.58,trim],
        [top-.19,.24,.32,trim],[top,.16,.47,stone]]) {
        box(col,0,y,d/2,width,h,d);
      }
      if(!low)for(let y=landing+.47;y<6.4;y+=.48)box(recess,0,y,.074,width,.018,.014);
      // A continuous slate slope replaces the individually hipped generics.
      box(slate,0,top+1.54,-.77,width,3.68,.16,-.517);
      box('#555960',0,top+1.54,-6.65,width,3.08,10.18);
      box(recess,pitch*1.37,top+2.82,-3.05,.57,1.78,1.51);
      box(stone,pitch*1.37,top+3.73,-3.05,.71,.18,1.63);
      for(let j=-1;j<=1;j++)box('#86564a',pitch*1.37,top+4.06,-3.05+.43*j,.24,.57,.24);

      for(let j=-1;j<=1;j++) {
        const u=j*pitch;
        for(const [f,y,h,w] of [[0,landing+1.73,2.49,1.38],[1,8.65,3.03,1.48],
          [2,12.53,2.26,1.36],[3,15.98,1.67,1.26],[4,(top+18.13)/2,1.62,1.2],
          [5,top+1.31,1.52,1.08]]) {
          if(f===0&&j===side)continue;
          const dormer=f===5, v=dormer?-.14:.151, head=y+h/2;
          const seed=n*41+f*17+j*13;
          const tint=roomPane(tints[seed%tints.length],seed%7<3);
          if(dormer) {
            box(lead,u,y,v-.76,w+.39,h+.37,1.43);
            box(slate,u,head+.13,v-.72,w+.54,.14,1.69);
          }
          box(f===1?trim:recess,u,y,v-.04,w+.26,h+.21,.105);
          form(glass,plane,tint,u,y,v+.018,w,h);
          box(trim,u,y,v+.04,sash,h,.038);
          box(trim,u,y+(f===1?.54:0),v+.041,w,sash,.045);
          if(!low&&f<=2)box(trim,u,y-.49,v+.041,w,.036,.043);
          if(f===3) {
            form(glass,fan,tint,u,head,v+.02,w/2,w/2);
            form(curves,arch,trim,u,head,v+.035,w/2,w/2);
            box(trim,u,head,v+.067,w,sash,.08);
            box(trim,u,head+w*.25,v+.047,sash,w*.5,.043);
            box(trim,u,head+w/2,v+.08,.2,.29,.18);
          } else if(f<=2) {
            box(trim,u,head+.12,.218,w+.47,.185,.36);
            for(const k of [-1,1])box(trim,u+k*(w/2+.083),y,.182,.107,h,.09);
          }
          if(f!==1)box(trim,u,y-h/2-.066,v+.038,w+.33,.135,.25);
          if(!low&&seed%7===3)box('#bcb8aa',u,head-.217,v+.026,w-.03,.425,.012);
        }
      }
      // Pilasters span the piano nobile and second floor.
      for(const k of [-1,1]) {
        const u=k*(width/2-.22);
        box(trim,u,10.49,.185,.32,6.83,.28);
        box(recess,u,13.71,.258,.44,.25,.36);
        box(trim,u,13.94,.247,.58,.23,.45);
        box(trim,u,7.34,.244,.5,.45,.44);
      }
      // Projecting porch supporting a deeper part of the balcony.
      const door=['#294337','#342e29','#1d2835','#5f3030'][n%4];
      box(door,entry,landing+1.51,.16,1.69,3.02,.165);
      for(const k of [-1,1]) {
        for(const dy of [.65,1.78])box('#20252a',entry+k*.375,landing+dy,.26,.57,.89,.068);
        box(brass,entry+k*.119,landing+1.15,.32,.091,.132,.085);
        const u=entry+k*1.01,h=6.29-landing;
        form(curves,column,trim,u,landing+h/2,1.98,1,h);
        box(plaster,u,landing+.16,1.98,.5,.32,.5);
        box(trim,u,6.25,1.98,.54,.21,.54);
      }
      form(glass,plane,'#2e3c44',entry,landing+2.7,.254,1.46,.46);
      box(trim,entry,6.46,1.22,2.58,.36,2.4);
      box(recess,entry,6.68,1.22,2.66,.1,2.43);
      box(trim,entry,6.82,1.21,2.67,.24,2.49);
      box(trim,0,6.82,.621,width,.24,1.23);
      box(stone,entry,landing-1.24,1.33,2.52,2.45,2.61);
      for(let j=0;j<5;j++)box(plaster,entry,landing-.405-j*.145,2.71+.29*j,2.42,.79,.32);
      // Railing returns on either side of the projecting portico.
      function railing(u,y,v,w,h) {
        for(const dy of [.09,h])box(iron,u,y+dy,v,w,.061,.064);
        const posts=Math.ceil(w/(low?.209:.145));
        for(let j=0;j<=posts;j++) {
          box(iron,u+w*(j/posts-.5),y+h/2,v,j%5===0?.067:.038,h,.048);
        }
      }
      railing(-entry/2,balcony,1.19,2*pitch,.94);
      railing(entry,balcony,2.399,pitch,.94);
      for(const k of [-1,1]) {
        for(const dy of [.09,.94])box(iron,entry+k*pitch/2,balcony+dy,1.79,.057,.062,1.21);
        if(!low)for(let j=1;j<8;j++)box(iron,entry+k*pitch/2,balcony+.47,1.19+j*.15,.04,.94,.039);
      }
      box(stone,-entry/2,ground-1.14,3.99,pitch*2,2.38,.32);
      railing(-entry/2,ground,4,2*pitch,1.18);
      for(let j=0;j<5;j++) {
        bush(-entry/2+pitch*(j-2)*.38,ground+.26,3.11,.77+((j+n)%3)*.128,
          ['#496134','#506d40','#3b592f'][(n+j)%3]);
      }
      if(n%3!==0) {
        box(iron,-entry,balcony+.16,.72,1.49,.32,.54);
        for(const j of [-1,0,1])bush(-entry+.48*j,balcony+.49,.71,.41,'#476931');
      }
      world.addCollider([[-width/2,0],[width/2,0],[width/2,4.12],[-width/2,4.12]]
        .map(([u,v])=>at(u,v)),ground-2.9,ground+1.22);
    }
  }
  if(!frames.length)return group;
  const bars=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial(),frames.length);
  const colour=new THREE.Color();
  frames.forEach(([col,m],i)=>{bars.setMatrixAt(i,m);bars.setColorAt(i,colour.set(col));});
  bars.name='West terrace · stucco, cornices, roof, sashes and ironwork';
  const relief=new THREE.Mesh(mergeParts(curves),world.propMat);
  for(const m of [bars,relief]){m.receiveShadow=true;m.castShadow=!low;}
  const panes=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffca83',emissiveIntensity:0});
  sashGlass(panes,low);
  world.nightHooks.push(n=>{panes.emissiveIntensity=.43*n;});
  world.addShrubs(plants);
  group.add(bars,relief,new THREE.Mesh(mergeParts(glass),panes));
  return group;
}
