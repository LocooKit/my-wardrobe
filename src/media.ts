import type {Item} from './types';
export async function bitmap(blob:Blob):Promise<{width:number;height:number;close:()=>void}&CanvasImageSource>{
 if(!(blob instanceof Blob))throw Error('Повреждённое фото. Откройте карточку вещи и замените снимок.');
 const url=URL.createObjectURL(blob);
 try{
  const image=new Image();
  image.src=url;
  await image.decode();
  const canvas=document.createElement('canvas');
  canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  if(!canvas.width||!canvas.height)throw Error('Не удалось прочитать фото');
  canvas.getContext('2d')!.drawImage(image,0,0);
  return Object.assign(canvas,{close:()=>{}});
 }finally{URL.revokeObjectURL(url)}
}
export function toBlob(c:HTMLCanvasElement,type='image/png'){return new Promise<Blob>((res,rej)=>c.toBlob(b=>b?res(b):rej(Error('Не удалось сохранить изображение')),type,.94))}
export async function normalized(blob:Blob){const b=await bitmap(blob);const c=document.createElement('canvas');const scale=Math.min(1,2048/Math.max(b.width,b.height));c.width=Math.round(b.width*scale);c.height=Math.round(b.height*scale);c.getContext('2d')!.drawImage(b,0,0,c.width,c.height);b.close();return toBlob(c,'image/jpeg')}
export async function suggestColors(blob:Blob){const b=await bitmap(blob);const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d')!;x.drawImage(b,0,0,64,64);b.close();const data=x.getImageData(0,0,64,64).data;const counts:Record<string,number>={};for(let i=0;i<data.length;i+=4){if(data[i+3]<180)continue;const [r,g,b]=[data[i],data[i+1],data[i+2]];const max=Math.max(r,g,b),min=Math.min(r,g,b);let name=max<65?'Чёрный':min>215?'Белый':max-min<28?'Серый':r>g*1.3&&r>b*1.3?(g>100?'Оранжевый':'Красный'):r>170&&g>150&&b<110?'Жёлтый':g>r&&g>b?'Зелёный':b>r&&b>g?'Синий':r>190&&b>120?'Розовый':r>g&&b>g?'Фиолетовый':r>145&&g>115?'Бежевый':'Коричневый';counts[name]=(counts[name]||0)+1}return Object.keys(counts).sort((a,b)=>counts[b]-counts[a]).slice(0,2)}
export function prompt(items:Item[],angle:string,separate=false){const list=items.map((i,n)=>`${n+1}. ${i.category} — ${i.name}${i.back?' (дополнительно приложен вид сзади)':''}`).join('; ');return `${separate?`На первом фото — я (${angle.toLowerCase()}), на остальных — мои вещи по порядку: ${list}.`:`На картинке слева — я (${angle.toLowerCase()}), справа — мои вещи с номерами: ${list}.`} Сделай фотореалистичное фото, где я одета в эти вещи. Лицо, причёску, фигуру, телосложение, позу, ракурс и фон оставь точно как на моём фото — меняется только одежда. Вещи передай точно: цвет, фасон, длину, ткань, принт и детали. Посадка естественная, по моей фигуре, со складками и тенями. Вертикальное фото в полный рост, ничего не обрезай.${['Сбоку','Сзади'].includes(angle)?' Вещи сфотографированы спереди — покажи их с этой стороны, логично продолжив фасон. Для вещей с дополнительным фото сзади используй его как основной ориентир деталей.':''}`}
export async function collage(body:Blob,items:Item[]){const c=document.createElement('canvas');c.width=1536;c.height=2048;const x=c.getContext('2d')!;x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height);async function fit(blob:Blob,left:number,top:number,w:number,h:number){const b=await bitmap(blob);const s=Math.min(w/b.width,h/b.height);x.drawImage(b,left+(w-b.width*s)/2,top+(h-b.height*s)/2,b.width*s,b.height*s);b.close()}await fit(body,20,60,930,1940);const h=1940/items.length;for(let n=0;n<items.length;n++){const i=items[n];const y=54+n*h;try{await fit(i.image,970,y,540,h-58)}catch{await fit(i.original,970,y,540,h-58)}x.fillStyle='#202d29';x.font='24px sans-serif';const label=`${n+1}. ${i.category} — ${i.name}`;let line='',lines:string[]=[];for(const word of label.split(' ')){if(x.measureText(line+word).width>520){lines.push(line);line=''}line+=word+' '}lines.push(line);lines.slice(0,2).forEach((l,j)=>x.fillText(l,980,y+h-38+j*27))}return toBlob(c,'image/jpeg')}
export function download(blob:Blob,name:string){const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000)}
