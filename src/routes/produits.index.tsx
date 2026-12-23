import {createFileRoute,Link} from '@tanstack/react-router';
import {z} from 'zod';
import {Fish,Search} from 'lucide-react';
import {storeQuery} from '@/lib/store.query';
import {useStore} from '@/components/store/context';
import {ProductCard} from '@/components/store/sections';

const searchSchema=z.object({category:z.string().optional(),q:z.string().optional()});

export const Route=createFileRoute('/produits/')({
  validateSearch:searchSchema,
  loader:({context})=>context.queryClient.ensureQueryData(storeQuery),
  head:()=>({meta:[{title:'Nos produits — Fish and Fresh Food'},{name:'description',content:'Poissons frais, fruits de mer, viandes, légumes et épices à Dassasgho, Ouagadougou.'},{property:'og:title',content:'Nos produits — Fish and Fresh Food'},{property:'og:description',content:'Découvrez notre sélection de produits frais à Ouagadougou.'}]}),
  component:Catalog,
});

function Catalog(){
  const {products,categories,settings}=useStore();
  const {category,q}=Route.useSearch();
  const navigate=Route.useNavigate();
  const current=categories.find(c=>c.slug===category);
  const term=(q??'').trim().toLowerCase();
  const list=products.filter(p=>(!current||p.category_id===current.id)&&(!term||p.name.toLowerCase().includes(term)||p.description.toLowerCase().includes(term)));
  return <main>
    <section className="page-banner"><div className="container"><div className="breadcrumb"><Link to="/">Accueil</Link> / Nos produits</div><h1>{current?.name??'Nos produits'}</h1><p>{current?.description||'Le meilleur de la mer et de la terre, sélectionné avec soin.'}</p></div></section>
    <section className="section container">
      <div className="filter-bar">
        <button className={!current?'selected':''} onClick={()=>navigate({to:'.',search:prev=>({...prev,category:undefined})})}>Tout</button>
        {categories.map(c=><button key={c.id} className={current?.id===c.id?'selected':''} onClick={()=>navigate({to:'.',search:prev=>({...prev,category:c.slug})})}>{c.name}</button>)}
      </div>
      <label className="search-input"><Search size={18}/><input aria-label="Rechercher un produit" placeholder="Rechercher un produit" defaultValue={q??''} onChange={e=>navigate({to:'.',search:prev=>({...prev,q:e.target.value||undefined}),replace:true})}/></label>
      {list.length?<div className="products-grid">{list.map(p=><ProductCard key={p.id} product={p}/>)}</div>:
        <div className="empty-state"><Fish size={40}/><h2>Les produits arrivent bientôt</h2><p>Les arrivages et les prix sont communiqués par notre équipe. Écrivez-nous pour connaître les disponibilités du jour.</p><a className="btn btn-primary" href={`https://wa.me/${settings['whatsapp']}`} target="_blank" rel="noreferrer">Demander sur WhatsApp</a></div>}
    </section>
  </main>;
}
