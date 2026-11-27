import {env,AutoModel,AutoProcessor,RawImage,pipeline} from '@huggingface/transformers';
env.allowLocalModels=false;
env.useBrowserCache=true;
env.backends.onnx.wasm!.numThreads=1;
env.backends.onnx.wasm!.wasmPaths=new URL('ort/',document.baseURI).href;
let engine:Promise<any>|undefined;
export async function removeBackground(blob:Blob,progress:(s:string)=>void){
 engine??=Promise.all([AutoModel.from_pretrained('briaai/RMBG-1.4',{dtype:'q8',device:'wasm',progress_callback:(p:any)=>progress(p.status==='progress'?`Загрузка модели: ${Math.round(p.progress||0)}%`:'Подготовка модели…')}),AutoProcessor.from_pretrained('briaai/RMBG-1.4',{config:{do_normalize:true,do_pad:false,do_rescale:true,do_resize:true,image_mean:[.5,.5,.5],feature_extractor_type:'ImageFeatureExtractor',image_std:[1,1,1],resample:2,rescale_factor:1/255,size:{width:1024,height:1024}}})]).catch(e=>{engine=undefined;throw e});
 const [model,processor]=await engine;progress('Нейросеть отделяет вещь от фона…');const url=URL.createObjectURL(blob);
 try{const image=await RawImage.fromURL(url);const {pixel_values}=await processor(image);const {output}=await model({input:pixel_values});const mask=await RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(image.width,image.height);const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;canvas.getContext('2d')!.drawImage(image.toCanvas(),0,0);const ctx=canvas.getContext('2d')!;const pixels=ctx.getImageData(0,0,image.width,image.height);for(let i=0;i<mask.data.length;i++)pixels.data[4*i+3]=mask.data[i];ctx.putImageData(pixels,0,0);return await new Promise<Blob>((res,rej)=>canvas.toBlob(b=>b?res(b):rej(Error('Ошибка маски')),'image/png'))}finally{URL.revokeObjectURL(url)}
}

const labels=['a blouse, shirt, sweater or top','a skirt, trousers, shorts or jeans','a dress or jumpsuit','a coat or jacket','shoes or boots','a handbag','a fashion accessory'];
const groups=['Верх','Низ','Платья и комбинезоны','Верхняя одежда','Обувь','Сумки','Аксессуары'];
const classifier=()=>pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32',{device:'wasm',dtype:'q8'});
let ready:ReturnType<typeof classifier>|undefined;
export async function recognize(blob:Blob){ready??=classifier().catch(e=>{ready=undefined;throw e});const classify=await ready;const url=URL.createObjectURL(blob);try{const results=await classify(await RawImage.fromURL(url),labels);const first=results[0] as {label:string;score:number};return first.score>.32?groups[labels.indexOf(first.label)]||'':''}finally{URL.revokeObjectURL(url)}}
