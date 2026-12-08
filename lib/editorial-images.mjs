const images={
 'karaoke-in-casa-idee-regalo':'assets/guide-karaoke.webp',
 'attivita-bambini-viaggio-senza-schermi':'assets/guide-bambini-viaggio.webp',
 'libri-attivita-bambini-gioca-impara':'assets/gioca-impara-hero.webp',
 'cucina-poco-spazio':'assets/guide-cucina.webp',cuffie:'assets/guide-cuffie.webp',
 'regali-smart-working-poco-spazio':'assets/tech.webp',
 'scrivania-pratica':'assets/tech.webp','giochi-creativi-bambini':'assets/building.webp',
 lettura:'assets/reader.webp',benessere:'assets/beauty.webp','sotto-30':'assets/budget.webp',
 tech:'assets/tech.webp',natale:'assets/cover.webp'
};
export const editorialCovers={
 'assets/guide-karaoke.webp':'Serata karaoke in casa',
 'assets/guide-bambini-viaggio.webp':'Attività su carta in treno',
 'assets/gioca-impara-hero.webp':'Libri e attività per bambini',
 'assets/guide-cucina.webp':'Cucina e preparazione',
 'assets/guide-cuffie.webp':'Cuffie e ascolto',
 'assets/tech.webp':'Tecnologia e scrivania',
 'assets/building.webp':'Giochi di costruzione',
 'assets/reader.webp':'Lettura',
 'assets/beauty.webp':'Cura personale',
 'assets/budget.webp':'Regali con un budget',
 'assets/cover.webp':'Regali di Natale'
};
export function editorialImage(slug,selected){
 if(Object.hasOwn(editorialCovers,selected))return selected;
 return Object.hasOwn(images,slug)?images[slug]:null;
}
