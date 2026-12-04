const UUID=/^(?:Compendium\.[\w-]+\.[\w-]+(?:\.[\w-]+)*|(?:Actor|Item|Scene|JournalEntry|RollTable|Macro|Playlist|Cards)\.[\w-]+(?:\.[\w-]+)*)$/;
const EMBEDDED=/(?:@(?:UUID|Embed)\[([^\]\s]+)[^\]]*\]|data-uuid=["']([^"']+)["'])/g;
const HTML_MEDIA=/<(?:img|audio|video|source)\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi;
const MEDIA=/\.(?:png|jpe?g|webp|svg|gif|avif|ogg|mp3|wav|m4a|mp4|webm)(?:[?#].*)?$/i;
/** Inspect document data only; scripts are never evaluated and no fields are changed. */
export function inspectReferences(data,{maxNodes=50000,maxDepth=50}={}){
 const references=[],assets=[],seen=new WeakSet();let nodes=0,truncated=false;
 const walk=(value,path,depth=0)=>{
   if(++nodes>maxNodes||depth>maxDepth){truncated=true;return;}
   if(typeof value==='string'){
     if(UUID.test(value))references.push({uuid:value,path});
     else if(/^[\w-]+\.[\w-]+$/.test(value)&&/^(?:pack|packs|packId|packIds|sourceId|sourceIds|defaultSourceIds)$/.test(path.replace(/\.\d+$/,'').split('.').at(-1)))references.push({uuid:`Compendium.${value}`,path});
     else if(/^[A-Za-z0-9]{16}$/.test(value)){const field=path.replace(/\.\d+$/,'').split('.').at(-1);const type={actorId:'Actor',actorIds:'Actor',partyActorId:'Actor',sceneId:'Scene',sceneIds:'Scene',macroId:'Macro',macroIds:'Macro',journalId:'JournalEntry',tableId:'RollTable'}[field];if(type)references.push({uuid:`${type}.${value}`,path});}
     for(const match of value.matchAll(EMBEDDED)){const uuid=match[1]??match[2];if(UUID.test(uuid))references.push({uuid,path});}
     for(const match of value.matchAll(HTML_MEDIA)){const url=match[1].replaceAll('&amp;','&');if(MEDIA.test(url))assets.push({path:`${path}.src`,url});}
     if(MEDIA.test(value)&&/(?:^|\.)(?:img|thumb|src|path|file)$/.test(path))assets.push({path,url:value});
   }else if(value&&typeof value==='object'&&!seen.has(value)){
     seen.add(value);for(const [key,entry]of Object.entries(value)){if(truncated)break;walk(entry,path?`${path}.${key}`:key,depth+1);}
   }
 };
 walk(data,'');return {references,assets,truncated};
}
