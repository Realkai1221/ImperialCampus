// Clearances shared by the two common rooms, their lift lobbies, and
// the new Level 2 landings. v is negative on this side of the Walkway.
export const diningDoor=-9.528,doorWidth=1.878;
export const doorNear=diningDoor+doorWidth*.5,doorFar=diningDoor-doorWidth*.5;

export function endWall(f,x,mid,depth,col,h,skirting){
  const segments=f.world.data.libraryRooms?[[mid-depth/2,doorFar],[doorNear,mid+depth/2]]:
    [[mid-depth/2,mid+depth/2]];
  for(const [a,b] of segments){
    f.box(col,x,h/2,(a+b)/2,.127,h,b-a);
    f.box('#423e3b',x+skirting*.08,.056,(a+b)/2,.041,.112,b-a);
  }
}
export function crossPassage(f){
  const {floor,block,box,sign,y,surface,door}=f;
  for(const [a,b,title,direction] of [[47.71,48.21,'Junior Common Room',1],
    [61.022,61.479,'Senior Common Room',-1],[93.93,94.3,'Senior Common Room',1],
    [121.35,121.565,'Great Hall',1]]){
    const u=(a+b)/2,w=b-a,angle=direction*Math.PI/2;
    floor(a,b,doorFar,doorNear,y-.003,'#a9957f','terrazzo');
    surface(a,b,doorFar,doorNear,y,'Sherfield Building');
    door(u,diningDoor,angle,doorWidth,'');
    box('#f1eee6',u,y+2.509,diningDoor,w+.157,.706,doorWidth);
    sign(title,u+(w/2+.104)*direction,y+2.433,diningDoor,1.802,.219,angle);
    const exit=u-(w/2+.104)*direction;
    sign(a===121.35?'West lifts':a===93.93?'Great Hall':'East lifts',exit,y+2.398,diningDoor,1.371,.191,-angle);
    for(const s of [-1,1]){
      const z=diningDoor+s*(doorWidth/2-.047);
      box('#44494b',u,y+1.068,z,w+.137,2.134,.084,'steel');
      block(u,z,w+.084,.079,y-.084,y+2.14);
      const x=u+direction*(w*.5+.463);
      box('#876142',x,y+1.068,z,.848,2.134,.063,'timber');
      box('#b7b8b2',x,y+.156,z,.842,.289,.08,'steel');
      box('#3f464a',x+direction*.197,y+1.473,z,.162,.859,.08,'gloss');
      box('#adb0af',x+direction*.276,y+1.047,z-s*.062,.203,.041,.081,'steel');
      block(x,z,.85,.083,y-.092,y+2.135);
    }
  }
}
