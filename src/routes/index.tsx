import {createFileRoute} from '@tanstack/react-router';
import {storeQuery} from '@/lib/store.query';
import {useStore} from '@/components/store/context';
import {RenderSection} from '@/components/store/sections';
export const Route=createFileRoute('/')({loader:({context})=>context.queryClient.ensureQueryData(storeQuery),head:()=>({meta:[{title:'Fish and Fresh Food — La fraîcheur à Ouagadougou'},{name:'description',content:'Poissons, fruits de mer, viandes et produits frais à Dassasgho, Ouagadougou. Découvrez Fish and Fresh Food et commandez sur WhatsApp.'},{property:'og:title',content:'Fish and Fresh Food — La fraîcheur à Ouagadougou'},{property:'og:description',content:'Le meilleur de la mer et de la terre à Dassasgho.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Home});
function Home(){const {pages,sections}=useStore();const page=pages.find(p=>p.slug==='');return <main>{sections.filter(s=>s.page_id===page?.id).map(s=><RenderSection key={s.id} section={s}/>)}</main>}
