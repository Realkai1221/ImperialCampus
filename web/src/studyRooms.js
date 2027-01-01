import * as THREE from 'three';
import {floorSection,libraryDeck,upperDeck} from './studyFloors.js';
import {libraryWalls,sherWalls} from './studyWalls.js';
import {libraryStairs,sherfieldStairs} from './studyStairs.js';
import {libraryBasement} from './libraryBasement.js';
import {libraryArrival} from './libraryArrival.js';
import {libraryStudy} from './libraryStudy.js';
import {librarySilent} from './librarySilent.js';
import {libraryUpper} from './libraryUpper.js';
import {libraryGroups} from './libraryGroups.js';
import {studyLink} from './studyLinks.js';
import {libraryOffices,libraryTeaching} from './libraryNorth.js';
import {salc,upperLanding} from './salc.js';
import {sherfieldArrival} from './sherfieldArrival.js';
import {sherfieldTeaching} from './sherfieldTeaching.js';
import {sherfieldStudents} from './sherfieldStudents.js';
import {upperWest} from './upperWest.js';
import {passengerLifts,landingDoors} from './studyLifts.js';

function library(f){
  const l=f.level;
  if(l===6)return upperLanding(f);
  if(!l)libraryBasement(f);
  else if(l===1)libraryArrival(f);
  else libraryDeck(f);
  libraryWalls(f);
  if(l)landingDoors(f);
  libraryStairs(f);
  if(l===1)libraryStudy(f);
  if(l===2||l===3)librarySilent(f);
  if(l===2)libraryOffices(f);
  if(l===3)libraryTeaching(f);
  if(l>=4)libraryUpper(f);
  if(l===4)libraryGroups(f);
  if(l===5)salc(f);
}
function sherfield(f){
  const l=f.level;
  if(l<3)sherfieldArrival(f);
  else upperDeck(f);
  sherWalls(f);
  landingDoors(f);
  sherfieldStairs(f);
  studyLink(f);
  if(l===3)sherfieldTeaching(f);
  if(l>3){sherfieldStudents(f);upperWest(f);}
}

export function buildStudyRooms(world,data){
  const group=new THREE.Group();
  if(!data.libraryRooms)return group;
  world.studyLift=passengerLifts(world);
  group.add(floorSection(world,true,library),floorSection(world,false,sherfield));
  return group;
}
