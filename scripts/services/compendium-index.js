/** Native document hydration can leave frozen nested data in cached index rows.
 * Detach those rows before Foundry merges newly requested fields into the index.
 * Only the client index cache changes; source documents remain untouched.
 */
export async function getCompendiumIndex(pack,fields){
 const frozen=(value,seen=new WeakSet())=>{
  if(!value||typeof value!=='object'||seen.has(value))return false;
  seen.add(value);return !Object.isExtensible(value)||Object.values(value).some(child=>frozen(child,seen));
 };
 for(const entry of pack.index?.values?.()??[])if(frozen(entry))pack.index.set(entry._id,structuredClone(entry));
 return pack.getIndex({fields});
}
