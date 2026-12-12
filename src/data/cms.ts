export type EntryStatus='Draft'|'In review'|'Approved'|'Scheduled'|'Published'|'Archived';
export type CmsEntry={id:string;type:string;route:string;status:EntryStatus;updated:string;titleEn:string;titleMl:string;summaryEn:string;summaryMl:string;bodyEn:string;bodyMl:string;imageUrl:string;ctaLabelEn:string;ctaLabelMl:string;ctaUrl:string;displayOrder?:number;isDemo?:boolean};
