import {applyPageLayout} from './page-layout.js';
import {setDisabled} from './disabled-reason.js';
import {confirm} from './confirm-dialog.js';
const {ApplicationV2,HandlebarsApplicationMixin}=foundry.applications.api;
export class HealthRepairApp extends HandlebarsApplicationMixin(ApplicationV2){
 constructor(reference,review,{onApplied,onClose}){super();this.reference=reference;this.review=review;this.onApplied=onApplied;this.onClose=onClose;this.action=review.choices[0]?.id;this.replacement='';this.busy=false;}
 static DEFAULT_OPTIONS={id:'morelord-core-health-repair',classes:['ml-window'],position:{width:620,height:560},window:{title:'Review Fix',resizable:true,icon:'fa-solid fa-wrench'},actions:{confirm:this.apply,cancel:this.cancel}};
 static PARTS={content:{template:'modules/morelord-core/templates/health-repair.hbs'}};
 async _prepareContext(){const selected=this.review.choices.find(choice=>choice.id===this.action);return {...this.review,choices:this.review.choices.map(choice=>({...choice,selected:choice.id===this.action})),effect:selected?.effect,needsReplacement:selected?.replacement===true,replacements:this.review.replacements??[]};}
 async _onRender(context,options){await super._onRender(context,options);applyPageLayout(this);const action=this.element.querySelector('[name="repairAction"]');action.value=this.action;action.addEventListener('change',()=>{this.action=action.value;void this.render({force:true});});const replacement=this.element.querySelector('[name="replacement"]');if(replacement){replacement.value=this.replacement;replacement.addEventListener('change',()=>{this.replacement=replacement.value;this.updateDisabled();});}this.updateDisabled();}
 updateDisabled(){const selected=this.review.choices.find(choice=>choice.id===this.action);setDisabled(this.element.querySelector('[data-action="confirm"]'),this.busy?'Applying the confirmed fix.':!selected?'Choose an action.':selected.replacement&&!this.replacement?'Choose a replacement before confirming.':'');}
 static async apply(){if(this.busy)return;const choice=this.review.choices.find(choice=>choice.id===this.action);if(!choice)return;const escape=value=>foundry.utils.escapeHTML(String(value??''));const replacement=(this.review.replacements??[]).find(entry=>entry.id===this.replacement);if(choice.replacement&&!replacement)return;
   const payload={moduleId:this.reference.moduleId,target:structuredClone(this.reference.target),expected:this.review.expected,action:choice.id,replacement:this.replacement};this.busy=true;this.updateDisabled();
   const accepted=await confirm({title:'Confirm Fix',danger:true,yesLabel:'Confirm Fix',noLabel:'Cancel',content:`<p><strong>${escape(this.review.recordLabel)}</strong></p><p>${escape(choice.effect)}</p>${replacement?`<p>Replacement: <strong>${escape(replacement.name)}</strong></p>`:''}<p>${escape(this.review.warning)}</p>`});
   if(!accepted){this.busy=false;this.updateDisabled();return;}
   try{await game.modules.get('morelord-core').api.health.apply(payload);await this.onApplied();this.busy=false;await this.close();}
   catch(error){ui.notifications.error(error.message);this.busy=false;this.updateDisabled();}
 }
 static cancel(){if(!this.busy)return this.close();}
 async close(options){await super.close(options);this.onClose?.();}
}
