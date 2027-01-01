// Original entrances, JCR and SCR occupy the north edge of Level 2.
// This section continues their circulation around the two stair cores.
import {deck,lid} from './studyFloors.js';
import {cores,sherStair,SHERFIELD,foyerStair,westPlatform} from './studyPlan.js';
import {hBar} from './sherfieldBar.js';
import {towerRooms} from './sherfieldDining.js';
import {lowerLobby,eastFoyer,westFoyer} from './sherfieldLower.js';
import {crossPassage,doorNear,doorFar} from './diningLink.js';
import {greatHall} from './greatHall.js';
import {concourseFurniture} from './sherfieldConcourse.js';

function basement(f){
  const rooms=[[111,164.45,-22.45,-2.1],[23.6,62,-18.68,-5.11]];
  const holes=cores.map(sherStair);
  deck(f,rooms,[...holes,westPlatform],'#967557','oak');
  lid(f,rooms,[...holes,westPlatform],f.y+f.h,[[131.4,164.45,-22.45,-2.1]]);
  for(const [a,b,c,d] of rooms){
    for(const x of [a,b])f.partition(x,(c+d)/2,.148,d-c);
    for(const z of [c,d])f.partition((a+b)/2,z,b-a,.148);
  }
  hBar(f);
  lowerLobby(f);
}

function lawn(f){
  const main=[[23.6,164.45,-21.39,-5.16]];
  const holes=cores.map(sherStair),threshold=[117,123.39,-21.39,-16.711];
  deck(f,main,[...holes,threshold,westPlatform,foyerStair],'#c6bcae','terrazzo');
  lid(f,main,[...holes,threshold,foyerStair]);
  for(const x of [23.6,164.45])f.partition(x,-13.275,.146,16.23);
  f.partition(44.35,-21.39,41.5,.18);
  f.partition(114,-21.39,5.96,.18);
  f.partition(143.931,-21.39,41.078,.18);
  f.glaze(88.05,-21.39,0,45.9);
  f.floor(65.1,111,-21.38,-10.14,f.y+.003,'#d0ae85','oak',.019);
  f.floor(117,123.39,-16.98,-16.65,f.y-.006,'#bcb8ad','terrazzo',.133);
  f.surface(117,123.39,-16.98,-16.65,f.y,SHERFIELD);
  towerRooms(f);
  westFoyer(f);
  eastFoyer(f);
}

function concourse(f){
  const {y,h,partition}=f;
  const holes=cores.map(sherStair);
  const rooms=[[23.6,131.4,-22.44,-17.78],[48.1,61.04,-17.78,-13.23],
    [61.04,94.25,-17.78,-15.47],[94.25,121.4,-17.78,-7.12],
    [121.4,124.49,-17.78,-13.23],[124.49,131.4,-17.78,-7.12],[51.14,61.04,-13.23,-7.12]];
  deck(f,rooms,[...holes,foyerStair],'#cac6bc','terrazzo',y,SHERFIELD);
  lid(f,rooms,holes);
  f.glaze(77.5,-22.44,0,107.8);
  for(const u of cores){
    f.surface(u-1.514,u+1.517,-12.45,-6.574,y,SHERFIELD);
    f.surface(u+1.47,u+1.79,-9.32,-7.34,y,SHERFIELD);
    f.floor(u+1.47,u+1.79,-9.32,-7.34,y-.009,'#686867','stone');
    partition(u+1.635,-11.277,.133,3.84);
    partition(u-1.562,-12.925,.145,.879);
  }
  for(const [a,b] of [[51.16,61.04],[94.25,121.4],[124.52,131.4]])
    partition((a+b)/2,-7.12,b-a,.115);
  for(const [x,a,b] of [[23.6,-22.44,-17.78],[48.1,-17.78,-13.23],[61.04,-15.47,-7.12],
    [94.25,-15.47,-7.12],[121.4,-13.23,-7.12],[51.14,-7.34,-7.12]]){
    for(const [l,r] of a<doorFar&&b>doorNear?[[a,doorFar],[doorNear,b]]:[[a,b]])
      partition(x,(l+r)/2,.138,r-l);
  }
  crossPassage(f);
  for(const [x,z,w] of [[35.85,-17.78,24.5],[77.645,-15.47,33.21]])partition(x,z,w,.118);
  concourseFurniture(f);
  greatHall(f);
}

export function sherfieldArrival(f){
  if(f.level===0)basement(f);
  if(f.level===1)lawn(f);
  if(f.level===2)concourse(f);
}
