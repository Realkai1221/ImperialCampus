// One record drives each in-world viewpoint, search result, plan label
// and tour chapter. Coordinates stay in metres in the two building frames.
// A visit may have a different level from a room at the same map point.
import {libFrame,sherFrame,libraryLevels,sherfieldLevels} from './studyPlan.js';
import {libraryGuide} from './libraryGuide.js';
import {sherfieldGuide} from './sherfieldGuide.js';
import {itineraries} from './studyWalks.js';

const imperial='https://www.imperial.ac.uk/';
const guide='https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/';
const facilities=imperial+'admin-services/library/use-the-library/';
const venues=imperial+'events-and-hospitality/venues/sherfield-building/';
const media=imperial+'media/imperial-college/administration-and-support-services/estates-facilities/public/';
const refs={
  elab:['Enterprise Lab','https://www.imperialenterpriselab.com/resources/co-working/'],
  library:['Library guide',facilities+'our-libraries/abdus-salam-library/'],
  support:['Library facilities',facilities+'disability-support/'],
  finance:['Finance zone',imperial+'admin-services/library/subject-support/business/bloomberg/'],
  libPhotos:['Library photos','https://www.parkeray.co.uk/our-gallery/imperial-college-london/'],
  libAccess:['Access guide',guide+'abdus-salam-library'],
  silent:['Reading rooms',imperial+'news/188630/central-library-levels-open/'],
  wellbeing:['Wellbeing Room',imperial+'media/images/non-standard-dimensions/251015_wellbeing_room_abdus_salam_library_ug_008.jpg'],
  salc:['Seminar rooms',guide+'salc-room-3'],
  blyth:['Blyth Centre',imperial+'music-and-arts/music/practice-rooms/'],
  link:['Teaching wing',imperial+'events/212891/rooms-of-her-own-victorian-and-edwardian-womens-clubs-as-incubators-for-social-change-with-dr-bethany-claus-widick/'],
  shAccess:['Access guide',guide+'sherfield-building'],
  bar:['Kokoro at h-bar',imperial+'food-and-drink/catering-outlets/kokoro-at-h-bar/'],
  meetings:['h-bar rooms','https://www.imperialvenues.co.uk/events/central-london/sherfield/h-bar-rooms/'],
  print:['Print room plan',imperial+'media/imperial-college/faculty-of-engineering/bioengineering/public/Directions-to-Service-Point-Print-room.pdf'],
  qtr:['Tower Rooms',venues+'qtr/'],
  jcr:['Common room photo','https://commons.wikimedia.org/wiki/File:Junior_Common_Room_during_IC_Hack_20,_Imperial_College_London.png'],
  scr:['Common room',guide+'senior-common-room-sherfield-building'],
  hall:['Great Hall history',imperial+'Stories/great-hall-transformation/'],
  teaching:['Teaching spaces','https://wilsonmason.co.uk/projects/imperial-college-london-new-lecture-theatres-and-teaching-space/'],
  student:['Student Space',facilities+'our-libraries/student-space/'],
  careers:['Careers Service',guide+'careers-service-sherfield-building'],
  pair:['Lecture theatres',venues+'readandpippard/'],
};
for(const room of [311,312,319,320,322,323,324,'Read']){
  refs[room]=['Room panorama',imperial+'ict/elearning-apps/AVSupportPages/Rooms/Sherfield_Building_'+room+'.php'];
}

export const studyPlaces=[],studyReferences=[],studySearch={Library:[],Sherfield:[]};
export const studyZones={},studySections={};
const stops=new Map();

function building(title,frame,levels,doc){
  const building=title==='Library'?'Abdus Salam Library':'Sherfield';
  const zones=studyZones[title]=levels.map(()=>[]);
  return level=>(id,name,view,note,source,rect,short,terms='',kind='study',priority=1)=>{
    const [u,v,tx,tz,pitch=0,feet=levels[level]]=view;
    const at=[...frame.at(u,v),...frame.at(tx,tz),pitch];
    const area=building+(level===6?' · SALC mezzanine':' · Level '+level);
    const ref=refs[source]||['Floor diagram',media+'health-and-safety/fire-safety/'+doc+'#page='+(level+3)];
    studyPlaces.push([id,name,area,...at,note,level]);
    studyReferences.push([id,ref]);
    studySections[id]=[name,note];
    stops.set(id,{feet,at,level,ref,group:area});
    if(rect){
      zones[level].push({id,rect,short,kind,priority});
      studySearch[title].push([id,name,terms+(title==='Library'?' ASL Abdus Salam Central':' SHF building')]);
    }
  };
}

libraryGuide(building('Library',libFrame,libraryLevels,'Abdus-Salam-Library-GEEP.pdf'));
sherfieldGuide(building('Sherfield',sherFrame,sherfieldLevels,'Sherfield-Building-GEEP..pdf'));
// Mid-flight captions have no landing or desk to show in the room list.
for(const [id,name,note]of [
  ['library-back-3','Back stair · Levels 3 to 4','The stair turns back on itself. At the top of this flight you can see through to the whispering study floor.'],
  ['library-back-4','Back stair · Levels 4 to 5','One more flight to the music scores. Follow the ends of the bookcases to the glazed study bay.']
]){
  studySections[id]=[name,note];
  studyReferences.push([id,refs.libAccess]);
}
export const studyRoutes=itineraries.map(({id,title,area,points,note,source})=>{
  const {ref,feet,level}=stops.get(source),at=points[0].slice(0,5);
  studyPlaces.push([id,title,area,...at,note,level]);
  studyReferences.push([id,ref]);
  studySections[id]=[title,note];
  stops.set(id,{feet,at,level,ref,group:'Library and Sherfield walks'});
  return [id,title,points];
});
export const studyStop=id=>stops.get(id);
// Keep lift and stair landings with their floor, including when using
// Next and Previous. Retain the surveyed order within each group.
const groups=new Map();
for(const p of studyPlaces){
  const {group}=studyStop(p[0]);
  if(!groups.has(group))groups.set(group,groups.size);
}
const groupIndex=p=>groups.get(studyStop(p[0]).group);
studyPlaces.sort((a,b)=>groupIndex(a)-groupIndex(b));
