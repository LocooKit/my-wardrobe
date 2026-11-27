import {openDB} from 'idb';
import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate';
import {emptyState,type State} from './types';
const db=openDB('my-wardrobe',1,{upgrade(d){d.createObjectStore('state');d.createObjectStore('inbox',{autoIncrement:true})}});
// Store independent bytes instead of Safari's file-backed Blob references.
async function pack(value:any):Promise<any>{
 if(value instanceof Blob)return {photoBytes:await value.arrayBuffer(),mime:value.type};
 if(Array.isArray(value))return Promise.all(value.map(pack));
 if(value&&typeof value==='object')return Object.fromEntries(await Promise.all(Object.entries(value).map(async ([k,v])=>[k,await pack(v)])));
 return value;
}
function unpack(value:any):any{
 if(value instanceof Blob)return value;
 if(value?.photoBytes instanceof ArrayBuffer)return new Blob([value.photoBytes],{type:value.mime});
 if(Array.isArray(value))return value.map(unpack);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,unpack(v)]));
 return value;
}
export async function load(){return unpack(await (await db).get('state','main')) as State||emptyState()}
export async function save(s:State){const data=await pack(s);await (await db).put('state',data,'main')}
export async function inbox(){const d=await db;const tx=d.transaction('inbox','readwrite');const files=await tx.store.getAll() as Blob[];await tx.store.clear();await tx.done;return files}
export async function backup(state:State){const files:Record<string,Uint8Array>={};let n=0;async function encode(v:any):Promise<any>{if(v instanceof Blob){const path=`photos/${++n}`;files[path]=new Uint8Array(await v.arrayBuffer());return {$blob:path,type:v.type}}if(Array.isArray(v))return Promise.all(v.map(encode));if(v&&typeof v==='object'){const out:any={};for(const [k,x] of Object.entries(v))out[k]=await encode(x);return out}return v}files['wardrobe.json']=strToU8(JSON.stringify(await encode(state)));return new Blob([zipSync(files,{level:0}) as Uint8Array<ArrayBuffer>],{type:'application/zip'})}
export async function restore(blob:Blob):Promise<State>{if(blob.size>1024*1024*1024)throw Error('Копия больше 1 ГБ.');const files=unzipSync(new Uint8Array(await blob.arrayBuffer()));if(!files['wardrobe.json'])throw Error('Это не копия гардероба.');function decode(v:any):any{if(v?.$blob){if(!files[v.$blob])throw Error('В копии не хватает фотографии.');return new Blob([files[v.$blob] as Uint8Array<ArrayBuffer>],{type:v.type})}if(Array.isArray(v))return v.map(decode);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,decode(x)]));return v}const s=decode(JSON.parse(strFromU8(files['wardrobe.json'])));if(s.version!==1||!Array.isArray(s.items)||!Array.isArray(s.looks)||!s.body||typeof s.body!=='object')throw Error('Неподдерживаемый формат копии.');for(const i of s.items)if(typeof i.id!=='string'||typeof i.name!=='string'||!(i.image instanceof Blob)||!(i.original instanceof Blob)||!Array.isArray(i.colors)||!Array.isArray(i.seasons)||!Array.isArray(i.occasions))throw Error('Повреждена карточка вещи.');for(const b of Object.values(s.body))if(!(b instanceof Blob))throw Error('Повреждены фото фигуры.');for(const l of s.looks)if(typeof l.id!=='string'||!Array.isArray(l.items)||typeof l.name!=='string')throw Error('Повреждён образ.');return s}
