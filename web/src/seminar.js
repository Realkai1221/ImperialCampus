// Consistent set of teaching fittings for the rooms on the library side
// of Sherfield. Width and depth are measured in the room's own frame.
const white='#f6f5f0',charcoal='#242931',blue='#305578',steel='#a1aaaa';
export function display(f,x,v,a,w=2.12,projector=false){
  const p=f.span(x,v,a),y=f.y,h=w*9/16;
  const screen=y+1.505;
  if(projector){
    p('#e3e1da',0,screen+.5*h+.079,.151,w+.298,.159,.165,'steel');
    p(white,0,screen,.131,w+.087,h+.082,.032,'whiteboard');
    p(charcoal,0,screen-.5*h-.018,.127,w+.13,.046,.059);
    for(const s of [-1,1])p(charcoal,s*(w+.34)*.5,screen+.217,.13,.146,.494,.166,'mesh');
  }else{
    p(charcoal,0,screen,.087,w+.082,h+.082,.122);
    p(steel,0,screen-.5*h-.029,.148,w,.016,.016,'steel');
    p(charcoal,0,screen+.5*h+.091,.121,.24,.118,.111,'gloss');
    p('#51545a',0,screen+.5*h+.097,.182,.063,.064,.013);
    p(charcoal,0,screen-.5*h-.114,.146,.764,.123,.116,'mesh');
  }
  p(white,0,screen,.154,w,h,.014,'screen');
}
export function board(f,u,v,a,w,marker=false){
  const {y}=f,p=f.span(u,v,a);
  p(steel,0,y+1.492,0,w,1.232,.049,'steel');
  p(white,0,y+1.492,.025,w-.044,1.184,.015,'whiteboard');
  p(steel,0,y+.901,.074,w-.023,.03,.141,'steel');
  for(let i=0;i<3;i++)p([blue,charcoal,'#9d392e'][i],-.22+i*.19,y+.93,.095,.141,.024,.021);
  if(!marker||f.low)return;
  for(let j=0;j<2;j++){
    const x=w*(j-.5)*.461;
    p(charcoal,x,y+1.137,.036,w*.377,.008,.006);
    p(charcoal,x-w*.163,y+1.416,.036,.009,.661,.006);
    for(let i=0;i<24;i++)p(j?blue:'#943e39',x+(i-10.9)*w*.013,y+1.416+.2*Math.sin(i*.31+j*1.91),.036,w*.014,.013,.006);
  }
}
export function lectern(f,u,v,a,text){
  const {y,block,sign}=f,p=f.span(u,v,a);
  const ink='#254679';
  p(charcoal,0,y+.036,0,1.136,.069,.734,'steel');
  p('#a47755',0,y+.49,0,1.056,.894,.638,'timber');
  p(charcoal,0,y+.986,0,1.236,.089,.777,'steel');
  p(charcoal,0,y+1.131,0,.055,.273,.054);
  p(charcoal,0,y+1.371,.069,.611,.336,.041,'gloss');
  p(white,0,y+1.371,.042,.57,.299,.014,'screen');
  p(steel,.441,y+1.076,-.152,.221,.104,.169,'steel');
  p('#23405a',.441,y+1.136,-.152,.154,.021,.142,'gloss');
  p(charcoal,0,y+1.05,-.236,.436,.022,.135);
  p(charcoal,-.495,y+1.185,.043,.017,.34,.017);
  p(charcoal,-.495,y+1.36,.02,.047,.057,.096,'mesh');
  sign(text,u+Math.sin(a)*.367,y+.566,v+Math.cos(a)*.367,.924,.344,a,ink);
  block(u,v,1.223,.754,y-.032,y+1.531,a);
}
export function meeting(f,x,v,a,n,ink=blue,w=1.415){
  const table=(n-2)*.296;
  f.table(x,v,a,table,w,white);
  const c=Math.cos(a),s=Math.sin(a);
  for(const side of [-1,1]){
    const t=side*(table/2+.221);
    f.chair(x+t*c,v-s*t,a+side*Math.PI/2,ink,'sled');
    const back=side*(w*.5+.243);
    for(let j=0;j<(n-2)/2;j++){
      const dx=(j+.5-(n-2)/4)*.592;
      f.chair(x+dx*c+s*back,v-s*dx+c*back,a+(side>0?0:Math.PI),ink,'sled');
    }
  }
  f.block(x,v,table+.799,w+.747,f.y-.118,f.y+.885,a);
}
