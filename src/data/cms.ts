export type EntryStatus='Draft'|'In review'|'Approved'|'Scheduled'|'Published'|'Archived';
export type CmsEntry={id:string;type:string;route:string;status:EntryStatus;updated:string;titleEn:string;titleMl:string;summaryEn:string;summaryMl:string;displayOrder?:number};
