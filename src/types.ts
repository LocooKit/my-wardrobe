export const categories=['Верх','Низ','Платья и комбинезоны','Верхняя одежда','Обувь','Сумки','Аксессуары'] as const;
export const angles=['Спереди','Вполоборота','Сбоку','Сзади'] as const;
export const seasons=['Весна','Лето','Осень','Зима'];
export const occasions=['На каждый день','Работа','Вечер','Отпуск','Спорт'];
export const colors=['Белый','Чёрный','Серый','Бежевый','Коричневый','Красный','Оранжевый','Жёлтый','Зелёный','Синий','Фиолетовый','Розовый'];
export type Item={id:string;name:string;category:string;colors:string[];seasons:string[];occasions:string[];brand:string;note:string;favorite:boolean;original:Blob;image:Blob;back?:Blob;created:number};
export type Look={id:string;name:string;items:string[];angle:string;occasion:string;note:string;result?:Blob;created:number};
export type State={version:1;items:Item[];body:Record<string,Blob>;looks:Look[];lastBackup:number;onboarded:boolean};
export const emptyState=():State=>({version:1,items:[],body:{},looks:[],lastBackup:0,onboarded:false});
export function choose(current:string[],item:Item,items:Item[]){return [...current.filter(id=>{const old=items.find(x=>x.id===id);return old&&old.category!==item.category&&!(item.category==='Платья и комбинезоны'&&['Верх','Низ'].includes(old.category))&&!(['Верх','Низ'].includes(item.category)&&old.category==='Платья и комбинезоны')}),item.id]}
