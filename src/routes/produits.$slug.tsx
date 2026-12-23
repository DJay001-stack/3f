import {createFileRoute,Link,notFound} from '@tanstack/react-router';
import {ShoppingBag,MessageCircle} from 'lucide-react';
import {storeQuery} from '@/lib/store.query';
import {useCart,useStore} from '@/components/store/context';
import {canPurchase,money} from '@/lib/store.types';

export const Route=createFileRoute('/produits/$slug')({
  loader:async({context,params})=>{const store=await context.queryClient.ensureQueryData(storeQuery);const product=store.products.find(p=>p.slug===params.slug);if(!product)throw notFound();return {name:product.name,description:product.description};},
  head:({loaderData})=>({meta:loaderData?[{title:`${loaderData.name} — Fish and Fresh Food`},{name:'description',content:loaderData.description||`${loaderData.name} chez Fish and Fresh Food, Ouagadougou.`},{property:'og:title',content:loaderData.name}]:[{title:'Produit — Fish and Fresh Food'},{name:'robots',content:'noindex'}]}),
  component:ProductPage,
  notFoundComponent:()=><main className="section container empty-state"><h2>Produit introuvable</h2><p>Ce produit n’est plus proposé.</p><Link className="btn btn-primary" to="/produits">Voir nos produits</Link></main>,
  errorComponent:()=><main className="section container empty-state"><h2>Ce produit n’a pas pu être chargé</h2><Link className="btn btn-primary" to="/produits">Voir nos produits</Link></main>,
});

function ProductPage(){
  const {slug}=Route.useParams();const {products,categories,settings}=useStore();const {add}=useCart();
  const p=products.find(x=>x.slug===slug);if(!p)return null;
  const cat=categories.find(c=>c.id===p.category_id);
  return <main className="section container">
    <div className="breadcrumb"><Link to="/">Accueil</Link> / <Link to="/produits">Nos produits</Link> / {p.name}</div>
    <div className="product-detail">
      {p.image&&<img src={p.image} alt={p.name}/>}
      <div>
        <span className="eyebrow">{cat?.name??'Produit frais'}</span>
        <h1>{p.name}</h1>
        <p>{p.description}</p>
        <p className="product-price"><strong>{p.price!==null?money(p.promotional_price??p.price):'Prix à confirmer'} <small>/ {p.unit}</small></strong></p>
        {canPurchase(p)?<button className="btn btn-primary" onClick={()=>add(p)}><ShoppingBag size={18}/>Ajouter au panier</button>:
          <a className="btn btn-primary" href={`https://wa.me/${settings['whatsapp']}?text=${encodeURIComponent(`Bonjour, je souhaite des informations sur : ${p.name}`)}`} target="_blank" rel="noreferrer"><MessageCircle size={18}/>Demander la disponibilité</a>}
      </div>
    </div>
  </main>;
}
