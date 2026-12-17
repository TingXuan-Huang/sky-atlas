import {sections,home} from '../data/atlas.js';
import {posts} from '../data/posts.js';
const $=id=>document.getElementById(id);
const form=$('form'),editor=$('editor');
const label=key=>sections.find(s=>s.key===key).title;
let db,current,active,local=[];

export function entries(){return [...local,...posts]}
function transact(mode,act){
 return new Promise((resolve,reject)=>{
   if(!db)return reject(Error('Browser storage is unavailable.'));
   const tx=db.transaction('pages',mode),req=act(tx.objectStore('pages'));
   tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error)
 })
}
async function reload(){
 local=(await transact('readonly',store=>store.getAll())).sort((a,b)=>b.saved-a.saved)
}
export async function initEditor(onSave,onDelete){
 for(const s of sections)form.elements.section.add(new Option(s.title,s.key));
 $('edit').onclick=()=>compose(current.section,current);
 $('delete').onclick=async()=>{
   if(!active)return;
   if($('delete').textContent!=='Confirm deletion'){$('delete').textContent='Confirm deletion';return}
   try{
     await transact('readwrite',store=>store.delete(active.id));await reload();editor.close();onDelete()
   }catch(e){$('error').textContent=e.message}
 };
 $('export').onclick=()=>{
   const link=document.createElement('a');
   link.download=current.title.replace(/[^\p{L}\d]+/gu,'-').toLowerCase()+'.json';
   link.href=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)],{type:'application/json'}));
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 };
 form.onsubmit=async e=>{
   e.preventDefault();
   const fields=form.elements,title=fields.heading.value.trim(),body=fields.text.value.trim(),file=fields.photo.files[0];
   if(!title||!body){$('error').textContent='Please add a title and some text.';return}
   const button=form.querySelector('[type=submit]');button.disabled=true;
   try{
     let image=fields.remove.checked?null:active?.image;
     if(file){
       if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type))throw Error('Choose a PNG, JPEG, WebP or GIF.');
       image=await new Promise((resolve,reject)=>{
         const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Could not read the selected image.'));r.readAsDataURL(file)
       });
       const test=new Image();test.src=image;await test.decode()
     }
     const post={title,body,section:fields.section.value,id:active?.id||'note-'+crypto.randomUUID(),
       local:true,image,saved:Date.now(),date:active?.date||new Date().toLocaleDateString('en-US',{dateStyle:'long'}),
       summary:body.length>138?body.slice(0,135).replace(/\s+\S*$/,'')+'…':body};
     await transact('readwrite',store=>store.put(post));await reload();editor.close();onSave(post)
   }catch(e){$('error').textContent='Unable to save. '+e.message}finally{button.disabled=false}
 };
 try{
   db=await new Promise((resolve,reject)=>{
     const req=indexedDB.open('tingxuan-atlas',1);
     req.onupgradeneeded=()=>req.result.createObjectStore('pages',{keyPath:'id'});
     req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result)
   });
   await reload()
 }catch{db=null}
}
export function compose(section,post=null){
 active=post;form.reset();form.elements.section.value=section||'writing';
 form.elements.heading.value=post?.title||'';form.elements.text.value=post?.body||'';
 $('delete').hidden=!post;$('delete').textContent='Delete';$('removePhoto').hidden=!post?.image;
 $('error').textContent=db?'':'This browser has blocked local storage. Allow storage to save a post.';
 editor.querySelector('h2').textContent=post?'Edit post':'New post';
 editor.showModal();form.elements.heading.focus()
}
export function read(post){
 current=post;
 $('reader').scrollTop=0;$('editActions').hidden=!post.local;
 $('byline').textContent=[label(post.section),post.date,post.local?'Saved on this device':'Tingxuan Huang'].filter(Boolean).join('  ·  ');
 $('postTitle').textContent=post.title;
 $('abstract').textContent=post.local?'':post.summary;
 const img=$('postImage');img.parentElement.hidden=!post.image;
 if(post.image)img.src=post.image;else img.removeAttribute('src');
 img.alt=post.caption||post.title;img.nextElementSibling.textContent=post.caption||'';
 $('copy').replaceChildren(...post.body.split(/\n\s*\n/).map(t=>{const p=document.createElement('p');p.textContent=t;return p}));
 const dest=$('original');dest.replaceChildren();
 if(post.url){
   const a=document.createElement('a');a.href=post.url;
   a.textContent={about:'More about me',travel:'View travel map',research:'View project',writing:'Original post'}[post.section];dest.append(a)
 }
 const all=document.createElement('a');all.href=home+post.section+'.html';all.textContent='All '+post.section;dest.append(all)
}
