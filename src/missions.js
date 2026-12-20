import {ascent} from './ascent.js'
import {firstResponder} from './response.js'
import {system} from './orbit.js'
import {rover} from './rover.js'
import {spacewalk} from './eva.js'
import {rail} from './rail.js'
import {lander} from './lander.js'
import {homecoming} from './homecoming.js'

// A shared set of flight and vehicle controllers, regardless of renderer.
// Mobile allocates a cabin on first boarding instead of loading every scene.
export function missions(eager=false){
 let orbit=eager?system():{flight:{on:false},start(s){orbit=system();return orbit.start(s)}}
 let truck=eager?rover():{state:{on:false},start(s){truck=rover();return truck.start(s)}}
 let eva=eager?spacewalk():{state:{on:false},start(s){eva=spacewalk();return eva.start(s)}}
 let train=eager?rail():null,land=eager?lander():null,town=null,history=''
 return {
  response:firstResponder(),pilot:ascent(),
  get orbit(){return orbit},get truck(){return truck},get eva(){return eva},
  get train(){return train},get lander(){return land},get town(){return town},
  descend(s){land??=lander();return land.start(s)},
  board(s){train??=rail();return train.start(s)},
  arrive(s){
    const choices=JSON.stringify([s.campaign.choices,s.campaign.score,s.archives])
    if(!town||history!==choices){town=homecoming(s);history=choices}
    town.start()
  },
  prepare(renderer){return [orbit,truck,eva,train,land].filter(q=>q?.warm).map(q=>q.warm(renderer))}
 }
}
