/**
 * THE WORLDS THAT EXIST — code, one entry per world (a mechanic written once, for a unit), never one per lesson.
 * A lesson names its world in its pack (`lesson.pack.js › world.id`). Only `() => import()` here: this table is read by
 * the lesson route boundary (entry bundle) to start a world's download early, so it must stay a list of chunk names.
 */
export const WORLDS = {
  'divisor-isles': () => import('./divisorIsles/DivisorIsles'),
  'mission-isle': () => import('./missionIsle/MissionIsle'),
  'root-courts': () => import('./rootCourts/RootCourts'),
  'tunable-world': () => import('./tunable/Tunable'),
  'ligne-express': () => import('./ligneExpress/LigneExpress'),
  'science-stand': () => import('./scienceStand/ScienceStand'),
  'party-road': () => import('./partyRoad/PartyRoad'),
  'panoramic-tower': () => import('./panoramicTower/PanoramicTower'),
  'affiches-du-vernissage': () => import('./affichesDuVernissage/AffichesDuVernissage'),
  'food-truck': () => import('./foodTruck/FoodTruck'),
  'rocket-club': () => import('./rocketClub/RocketClub'),
  'snow-week': () => import('./snowWeek/SnowWeek'),
  'orchard-day': () => import('./orchardDay/OrchardDay'),
  'bd-festival': () => import('./bdFestival/BdFestival'),
  'cake-frame': () => import('./cakeFrame/CakeFrame'),
  'judo-tournament': () => import('./judoTournament/JudoTournament'),
  'talent-show': () => import('./talentShow/TalentShow'),
  'nile-pyramids': () => import('./nilePyramids/NilePyramids'),
  'schoolbag-day': () => import('./schoolbagDay/SchoolbagDay'),
  'honey-harvest': () => import('./honeyHarvest/HoneyHarvest'),
  'nest-boxes': () => import('./nestBoxes/NestBoxes'),
  'mural-wall': () => import('./muralWall/MuralWall'),
  'automata-museum': () => import('./automataMuseum/AutomataMuseum'),
  'water-jets': () => import('./waterJets/WaterJets'),
  'island-day': () => import('./islandDay/IslandDay'),
  'reuse-workshop': () => import('./reuseWorkshop/ReuseWorkshop'),
  'skate-park': () => import('./skatePark/SkatePark'),
  'orienteering-race': () => import('./orienteeringRace/OrienteeringRace'),
  'giant-game': () => import('./giantGame/GiantGame'),
  'water-service': () => import('./waterService/WaterService'),
  'fire-cadets': () => import('./fireCadets/FireCadets'),
  'chocolate-workshop': () => import('./chocolateWorkshop/ChocolateWorkshop'),
};
