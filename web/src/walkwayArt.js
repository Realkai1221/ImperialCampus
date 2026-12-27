// Small print lives on a shared sheet, drawn locally. The noticeboards are
// compositions of paper laid over paper, with cast shadows and individual
// drawing pins. They are illustrative, not a calendar of real events.
import * as THREE from 'three';

export function walkPrints(graphics) {
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=2048;
  const g=sheet.getContext('2d'), rects=new Map();
  let seed=1991;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const disk=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
  function type(str,x,y,w,fontSize,col='#ffffff',bold=700,left=false) {
    g.font=bold+' '+fontSize+'px Arial, sans-serif';
    g.textAlign=left?'left':'center'; g.textBaseline='middle';
    g.fillStyle=col; g.fillText(str,x,y,w);
  }
  function draw(id,x,y,w,h,base,paint) {
    g.save();g.translate(x,y);
    g.beginPath();g.rect(0,0,w,h);g.clip();
    fill(0,0,w,h,base);paint(w,h);
    g.restore();rects.set(id,[x,y,w,h]);
  }
  const hues=['#eee7ca','#d19c41','#b8c6ad','#d58088','#7397b6','#b1a2b0','#182f46','#eeeadc',
    '#198594','#655588','#e7e4d4','#fbc959','#a23443','#c3d3db','#c6b994','#e4e3e0'];
  const navy='#183952', chalk='#f6f5ee';
  const titles=['JAZZ','MUSIC','CLIMB','RACING','PHYSICS','DESIGN','FILM','ROBOTICS','LUNCH','CAREERS',
    'DEBATE','SPACE','WATER','HIKING','SOCIETIES','CHOIR','SCIENCE','MATHS','SQUASH','MIND','COMPUTING','DANCE'];
  for(let i=0;i<3;i++)draw('board'+i,i*636,0,632,580,'#35363a',()=>{
    const rows=i===1?4:5;
    for(let z=0;z<rows;z++)for(let k=0;k<6;k++) {
      const choice=Math.floor(rand()*hues.length);
      const ink=[6,8,9,12].includes(choice)?chalk:navy;
      const paper=hues[choice], w=79+45*rand(),h=w*(1.14+rand()*.299);
      g.save();g.translate(64+102*k+22*(rand()-.5),74+z*564/rows+24*(rand()-.5));
      g.rotate(rand()*.304-.152);
      fill(-w/2+4,-h/2+5,w+3,h+1,'#181b205c');
      fill(-w/2,-h/2,w,h,paper);
      g.beginPath();g.rect(-w/2,-h/2,w,h);g.clip();
      const t=titles[Math.floor(rand()*titles.length)];
      const kind=Math.floor(7*rand());
      if(kind===0||kind===5) {
        fill(-w/2,-h/2,w,h*.38,ink);
        type(t,0,-h*.32,w*.85,w*.243,paper,900);
        for(let j=0;j<8;j++)fill(-w*.381,-h*.03+7*j,w*(.4+rand()*.32),2.2,ink);
      } else {
        type(t,0,-h*.351,w*.87,19+rand()*8,ink,900);
        if(kind===2) {
          for(let j=-5;j<6;j++)fill(7*j,-28+rand()*20,6,28+rand()*20,ink);
        } else if(kind===1) {
          disk(0,-3,w*.274,ink);disk(-7,-9,w*.179,paper);
          type('IC',8,3,w*.51,36,'#dc755b',900);
        } else if(kind===6){
          for(let j=0;j<4;j++)disk(-21+j*14,20*Math.cos(j),9+j*1.8,ink);
        } else {
          g.lineWidth=2;g.strokeStyle=ink;
          for(let j=0;j<8;j++){
            g.beginPath();g.arc(4*Math.sin(.4*j),-4,4+j*3,j*.72,j*.72+4.45);g.stroke();
          }
        }
        type(['LUNCHTIME','THURSDAY','WORKSHOP','DROP IN','OPEN TO ALL'][choice%5],0,h*.27,w*.82,9,ink);
        for(let j=0;j<3;j++)fill(-w*.32,h*.343+4*j,w*(.43+.19*rand()),1.56,ink);
      }
      disk(0,4-h/2,3.12,'#333439');disk(-.9,3-h/2,1.86,'#dbdcd0');g.restore();
    }
  });
  draw('walkway',1910,0,130,790,'#85304d',()=>{
    g.translate(60,395);g.rotate(Math.PI/2);
    type('Sherfield Walkway',0,0,733,83,'#f4eadf',500);
  });
  // Three shallow shelf elevations per shop, each installed behind real glass.
  const packets=['#d89e29','#239391','#d64838','#46599c','#f09826','#f5e8cb','#764274','#496035'];
  for(let i=0;i<3;i++)for(let shop=0;shop<2;shop++) {
    draw((shop?'stationery':'food')+i,shop*950,588+156*i,946,152,'#372c29',()=>{
      let x=-12,k=0;
      while(x<946){
        const count=2+Math.floor(4*rand()), pattern=Math.floor(rand()*8), base=packets[pattern];
        const w=23+Math.round(rand()*38),h=79+rand()*47;
        for(let j=0;j<count;j++) {
          const y=140-h+5*rand();
          if(shop===1) {
            const col=[navy,'#364364','#e6dbce','#356872','#953344','#dbbd8b','#6d868c'][k%7];
            fill(x,y,w-2,144-y,col);fill(x+3,y,2,143-y,'#ffffff52');
            fill(x+4,y+17,w-10,9,chalk);fill(x+4,y+29,w*.38,3,chalk);
            type('IC',x+w*.49,124,w*.68,12,chalk,500);
          } else if(i===1||pattern===6) {
            fill(x+4,y+12,w-9,129-y,base);
            fill(x+w*.25,y+3,w*.5,18,base); fill(x+w*.23,y,w*.54,8,'#c6cec0');
            fill(x+6,y+36,w-13,38,'#eee3be');fill(x+7,y+51,w-14,10,navy);
            fill(x+w*.21,y+15,w*.1,h*.81,'#ffffff3f');
          } else {
            fill(x+1,y,w-3,139-y,base);fill(x+1,y+3,w-3,6,'#f3dfc2a1');
            disk(x+.5*w,y+45,.39*w,chalk);
            type(['SALT','NUTS','OATS','FRUIT'][pattern%4],x+w*.5,y+45,w*.71,14,navy,900);
            disk(x+.61*w,116,.187*w,'#d5ad72');
            fill(x+4,y+12,4,h-24,'#ffffff38');fill(x+w-8,y+8,5,h-19,'#30100044');
          }
          if(!j){fill(x-2,137,34,13,chalk);fill(x,141,12,4,'#373733');}
          x+=w+2;
        }
        k++;
      }
    });
  }
  draw('smoke',1909,800,128,194,chalk,()=>{
    disk(64,56,41,'#bd2727');disk(64,56,32,chalk);fill(43,53,43,6,'#393737');
    g.save();g.translate(64,56);g.rotate(.781);fill(-39,-3,78,7,'#c32922');g.restore();
    fill(0,101,128,93,'#ba2b26');type('No',64,124,112,31);type('smoking',64,159,108,27);
  });
  for(let i=0;i<2;i++)draw(i?'recycling':'waste',i*182,1060,174,215,'#ecebe3',()=>{
    const c=i?'#1c6092':'#26313a';
    disk(87,77,53,c);type(i?'♲':'↓',87,77,80,68,chalk);
    type(i?'Recycling':'General',87,158,143,31,c);type(i?'Clean & dry':'waste',87,191,141,21,c);
  });
  draw('plant',365,1060,254,166,'#f3eacf',()=>{
    fill(0,0,254,49,'#31536f');type('Service access',127,26,207,24);
    type('Please keep',127,84,230,28,navy);type('clear',127,121,227,28,navy);
  });
  draw('route',636,1060,488,593,'#163457',(w,h)=>{
    type('Sherfield Walkway',w/2,57,w-63,45);
    fill(24,96,w-48,3,'#72cbd5');
    for(const [i,s]of ['↑   Huxley Building','     Computing','     Mathematics','←   Queen’s Lawn','←   Abdus Salam Library','←   Sherfield Building'].entries())
      type(s,36,151+56*i,w-61,32,'#e7f3f7',i===1||i===2?400:700,true);
    fill(24,h-93,w-48,2,'#76b8cf');type('Imperial College London',w/2,h-51,w-59,28);
  });
  draw('ball',0,1294,369,495,'#faf7ed',()=>{
    for(let i=0;i<3;i++)for(let n=0;n<7;n++) {
      g.beginPath();g.strokeStyle=['#43669a','#e98c68','#ce4458'][i];g.lineWidth=7;
      g.arc(43+i*163,418,54+n*14,0,Math.PI*2);g.stroke();
    }
    type('SUMMER',185,101,334,52,navy,900);type('BALL',185,157,302,54,navy,900);
    type('South Kensington',185,217,297,25,navy);type('Imperial College Union',185,254,317,19,navy,500);
  });
  draw('scr',2,1806,366,81,'#d29451',()=>{
    g.scale(.509,.509);
    g.font='500 60px Georgia, serif';g.fillStyle='#2c2623';g.textAlign='center';g.textBaseline='middle';
    g.fillText('Senior Common Room',334,85,577);
    for(const x of [643,655,667])fill(x,49,4,31,'#2c2623');
    fill(643,75,27,6,'#2c2623');fill(654,82,6,36,'#2c2623');
    fill(684,47,7,71,'#2c2623');
  });
  draw('coffee',380,1664,410,376,'#1b2223',()=>{
    type('Coffee',205,57,361,49,'#e7dcb6',500);
    for(const [i,line]of ['Espresso','Flat white','Cappuccino','Iced coffee','Tea'].entries()) {
      type(line,43,123+i*49,293,24,chalk,600,true);
      fill(42,145+i*49,313,1,'#787667');
    }
  });
  draw('shop',1133,1060,879,160,'#203e69',()=>{type('UNION SHOP',438,85,816,122,chalk,900);});
  draw('extra',1133,1233,879,162,'#272c31',()=>{
    type('shop',259,73,364,132,chalk,700);
    type('extra',608,73,391,132,'#48bfbd',900);
  });
  draw('hoodie',1133,1408,424,614,'#213254',()=>{
    for(let k=0;k<22;k++)fill(1+k*19,4+rand()*180,7+rand()*5,199+rand()*265,'#caddff08');
    type('IMPERIAL',212,241,365,79,'#eee7d5',900);
    type('COLLEGE LONDON',212,308,321,34,'#f3e8d3');
  });
  draw('hours',1574,1410,419,610,'#f5f2e7',()=>{
    type('OPENING',210,112,358,70,navy,800);type('HOURS',210,186,338,72,navy,800);
    fill(47,291,319,7,'#57959e');
    type('Term time',210,339,303,39,navy);
    type('Monday to Friday',210,422,317,36,navy,500);
    type('Imperial College Union',210,550,304,21,navy);
  });
  const xyz=[],uv=[],col=[];
  for(const {id,w,h,x,y,z,a,level}of graphics) {
    const [left,top,width,height]=rects.get(id);
    for(const [du,dv]of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      xyz.push(x+(du-.5)*w*Math.cos(a),y+(dv-.5)*h,z-(du-.5)*w*Math.sin(a));
      uv.push((left+3+(width-6)*du)/2048,1-(top+3+(height-6)*(1-dv))/2048);
      col.push(level,level*.99,level*.965);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const map=new THREE.CanvasTexture(sheet);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,vertexColors:true}));
  mesh.name='Walkway · campus notices and shop displays';
  return mesh;
}
