import {assert} from './in-game.js';
import {SearchRollManagerApp} from '../ui/search-roll-manager-app.js';
import {setDisabled} from '../ui/disabled-reason.js';

export const searchCloseCheck={id:'core.search-progress-native-close-after-actions',async run(){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
 const until=async read=>{const end=performance.now()+10000;while(!read()){assert(performance.now()<end,'Search close regression timed out.');await new Promise(resolve=>setTimeout(resolve,25));}};
 const session={id:'close-fixture',status:'complete',zone:{name:'Outer City',dc:15},selectedCharacterUuids:[],participants:{},successes:2,failures:3,rewards:[]};
 const apps=[];let release;
 const error=ui.notifications.error;const expectedErrors=[];
 ui.notifications.error=function(message,...args){if(message==='Search close fixture failure'){expectedErrors.push(message);return;}return error.call(this,message,...args);};
 try{
  for(const [moduleId,baseline,fail]of [['morelord-core',true,false],['morelord-craftworks',false,false],['morelord-game-master',false,false],['morelord-core',false,true]]){
   let started=false;const pending=new Promise(resolve=>{release=resolve;});
   const app=new SearchRollManagerApp({moduleId,messageId:foundry.utils.randomID(),read:()=>session,reopen:async()=>{},cancel:async()=>{},finalize:async()=>{started=true;await pending;if(fail)throw Error('Search close fixture failure');}});apps.push(app);
   if(baseline)app.perform=async function(action){if(this.busy)return;this.busy=true;for(const button of this.element.querySelectorAll('button'))setDisabled(button,'Updating search.\nWait for this action to finish.');try{await action();}finally{this.busy=false;if(this.rendered)await this.render();}};
   const perform=app.perform;let completion;
   app.perform=function(action){return completion=perform.call(this,action);};
   await app.render({force:true});
   const close=()=>app.element.querySelector('.window-header button[data-action="close"]');
   assert(close(),'Native title-bar Close must exist.');
   app.element.querySelector('[data-action="finalize"]').click();await until(()=>started);
   assert(close().disabled===baseline,'Only the baseline should disable the title-bar Close during an action.');
   release();await completion;
   assert(close().disabled===baseline,'Only the baseline should leave the title-bar Close disabled after the action.');
   if(baseline){assert(close().dataset.tooltip.includes('Wait for this action'),'Baseline must reproduce the reported tooltip.');await app.close();}
   else{close().click();await until(()=>!app.rendered);}
  }
  assert(expectedErrors.length===1,'Failure-path fixture must execute once.');
 }finally{release?.();ui.notifications.error=error;for(const app of apps)if(app.rendered)await app.close();}
}};
