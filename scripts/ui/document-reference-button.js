/** Compact shared reference button; document actions remain owned by the caller. */
export function createDocumentReferenceButton({name, thumbnail = '', icon = '', iconClass = '', layout = 'compact', removeLabel, onClick, onRemove}) {
  const wrapper = document.createElement('div'); wrapper.className = 'ml-document-reference'; wrapper.dataset.layout=layout;
  const button = document.createElement('button'); button.type = 'button'; button.className = 'ml-document-reference-button';
  button.title = name; button.setAttribute('aria-label', name); button.setAttribute('aria-haspopup', 'menu');
  if (thumbnail) {const image=document.createElement('img');image.className='ml-document-reference-thumbnail';image.src=thumbnail;image.alt='';image.setAttribute('aria-hidden','true');button.append(image);}
  if (icon) {const image=document.createElement('img');image.className='ml-document-reference-icon';image.src=icon;image.alt='';image.setAttribute('aria-hidden','true');button.append(image);}
  else if(iconClass) {const glyph=document.createElement('i');glyph.className=iconClass;glyph.setAttribute('aria-hidden','true');button.append(glyph);}
  const label=document.createElement('span');label.textContent=name;button.append(label);wrapper.append(button);
  button.addEventListener('click',()=>onClick?.());
  const remove=()=>onRemove();
  if(layout==='dropzone'){const close=document.createElement('button');close.type='button';close.className='ml-icon-button ml-document-reference-close';close.setAttribute('aria-label',removeLabel ?? `Remove ${name}`);close.title=removeLabel ?? `Remove ${name}`;close.innerHTML='<i class="fa-solid fa-xmark" aria-hidden="true"></i>';close.addEventListener('click',event=>{event.stopPropagation();remove();});wrapper.append(close);}
  new foundry.applications.ux.ContextMenu(wrapper,'.ml-document-reference-button', [{name:'Remove',label:'Remove',onClick:remove,icon:'<i class="fa-solid fa-trash" aria-hidden="true"></i>',callback:remove}],{jQuery:false,fixed:true,classes:['ml-document-reference-menu']});
  button.addEventListener('keydown',event=>{
    if(event.key!=='ContextMenu' && !(event.shiftKey&&event.key==='F10'))return;
    event.preventDefault();const rect=button.getBoundingClientRect();
    button.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:rect.left,clientY:rect.bottom,view:button.ownerDocument.defaultView}));
  });
  return wrapper;
}
