import {assert} from './in-game.js';
import {activePlayerForActor} from '../services/user-service.js';
import {canRollForActor} from '../services/chat-roll-requests.js';

export const offlinePlayerRoutingCheck={id:'core.offline-assigned-player-shared-ownership-routing',async run(){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
 const actor=new CONFIG.Actor.documentClass({_id:foundry.utils.randomID(),name:'Offline routing regression',type:'character',ownership:{default:CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER}});
 const assigned={id:'fixture-absent-player',active:false,isGM:false,character:actor};
 const other={id:'fixture-connected-player',active:true,isGM:false,character:{uuid:'Actor.fixture-other'}};
 const users=[assigned,other];
 assert(actor.testUserPermission(other,'OWNER'),'Native shared ownership must reproduce the competing recipient.');
 assert(activePlayerForActor(actor,{users})===null,'An absent assigned player must use GM fallback, not another owner.');
 assigned.active=true;
 assert(activePlayerForActor(actor,{users})===assigned,'A connected assigned player must receive the request.');
 assigned.active=false;
 assert(activePlayerForActor(actor,{users})===null,'A disconnect during a pending request must restore GM fallback.');
 assert(canRollForActor(actor,game.user),'The GM must remain authorized to resolve the character roll.');
 assert(activePlayerForActor(actor,{users:[other]})===other,'Unassigned characters must retain active-owner routing.');
 const channel=MorelordCore.socket.createChannel('morelord-core.offline-routing-test.'+foundry.utils.randomID());
 const off=channel.on('route',()=>({recipient:game.user.id}));
 try{
  const target=activePlayerForActor(actor,{users})??game.user;
  const result=await channel.executeAsUser('route',{},target.id);
  assert(result?.recipient===game.user.id,'The actual socket transport must deliver fallback to the GM.');
 }finally{off();}
}};
