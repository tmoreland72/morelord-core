/** Prepare a native D&D enchantment on an unsaved item; never writes either source document. */
export async function createEnchantedItem(base,activity,profileId,{ItemClass=globalThis.CONFIG?.Item?.documentClass,EffectClass=globalThis.CONFIG?.ActiveEffect?.documentClass,utils=globalThis.foundry?.utils}={}){
 if(!base||typeof activity?.canEnchant!=='function'||typeof activity?.getAppliedEffectChanges!=='function'||typeof EffectClass?.forApplication!=='function')throw Error('Native D&D enchantment preparation is unavailable.');
 const profile=activity.effects.find(entry=>entry._id===profileId),effect=activity.item.effects.get(profileId);
 if(!profile||profile.uuid||effect?.type!=='enchantment')throw Error('Choose a local native enchantment profile.');
 const data=base.toObject();delete data._id;delete data.folder;const target=new ItemClass(data);
 const valid=activity.canEnchant(target);if(valid!==true)throw Error(valid?.map(error=>error.message).join(' ')||'This enchantment cannot be applied to this item.');
 const changes=activity.getAppliedEffectChanges(effect,{target});
 const enchantment=effect.clone(utils.mergeObject({disabled:false,transfer:true,'flags.dnd5e.enchantmentProfile':profileId,system:{origin:{activity:activity.uuid,profile:profileId}}},changes)).toObject();
 enchantment._id=utils.randomID();enchantment.system.changes=await EffectClass.forApplication(enchantment.system.changes,activity,target);
 data.effects=[...(data.effects??[]),enchantment];return new ItemClass(data);
}
