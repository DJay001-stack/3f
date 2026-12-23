import {createFileRoute,Link} from '@tanstack/react-router';
import {useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {useState} from 'react';
import {CheckCircle2,ShoppingBag,Minus,Plus} from 'lucide-react';
import {useCart} from '@/components/store/context';
import {placeOrder} from '@/lib/store.functions';
import {money,totalCart} from '@/lib/store.types';

export const Route=createFileRoute('/panier')({
  head:()=>({meta:[{title:'Votre panier — Fish and Fresh Food'},{name:'robots',content:'noindex'}]}),
  component:CartPage,
});

function CartPage(){
  const {items,change,clear}=useCart();
  const order=useServerFn(placeOrder);
  const [done,setDone]=useState<{number:string;total:number}|null>(null);
  const [method,setMethod]=useState<'livraison'|'retrait'>('livraison');
  const mutation=useMutation({mutationFn:order,onSuccess:r=>{setDone(r);clear();}});
  if(done)return <main className="section container"><div className="success-panel"><CheckCircle2 size={44}/><h1>Commande enregistrée</h1><p>Votre numéro de commande : <strong>{done.number}</strong> — total {money(done.total)}. Notre équipe vous contactera pour confirmer la livraison et le paiement.</p><Link className="btn btn-primary" to="/produits">Continuer mes achats</Link></div></main>;
  if(!items.length)return <main className="section container empty-state"><ShoppingBag size={40}/><h2>Votre panier est vide</h2><p>Ajoutez des produits disponibles pour passer commande.</p><Link className="btn btn-primary" to="/produits">Voir nos produits</Link></main>;
  function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const v=(k:string)=>String(f.get(k)??'').trim();
    mutation.mutate({data:{customer_name:v('customer_name'),phone:v('phone'),whatsapp:v('whatsapp'),address:v('address'),neighborhood:v('neighborhood'),instructions:v('instructions'),delivery_method:method,items:items.map(i=>({product_id:i.product.id,quantity:i.quantity}))}});}
  return <main className="section container">
    <h1>Votre panier</h1>
    <div className="contact-grid">
      <div>{items.map(i=><div className="cart-row" key={i.product.id}>{i.product.image&&<img src={i.product.image} alt={i.product.name}/>}<div><h3>{i.product.name}</h3><p>{money(i.product.promotional_price??i.product.price??0)} / {i.product.unit}</p></div><div className="quantity"><button aria-label="Retirer un" onClick={()=>change(i.product.id,i.quantity-1)}><Minus size={15}/></button><span>{i.quantity}</span><button aria-label="Ajouter un" onClick={()=>change(i.product.id,i.quantity+1)}><Plus size={15}/></button></div></div>)}
        <div className="cart-summary"><h2>Total : {money(totalCart(items))}</h2><p>Paiement à la livraison ou au retrait. Le total définitif est confirmé par notre équipe.</p></div></div>
      <form className="form-grid" onSubmit={submit}>
        <label>Nom complet<input name="customer_name" required minLength={2} maxLength={100}/></label>
        <label>Téléphone<input name="phone" type="tel" required minLength={8} maxLength={30}/></label>
        <label>WhatsApp (facultatif)<input name="whatsapp" type="tel" maxLength={30}/></label>
        <label>Quartier<input name="neighborhood" maxLength={100}/></label>
        <label className="wide">Adresse<input name="address" required minLength={5} maxLength={400}/></label>
        <label className="wide">Mode de réception<select value={method} onChange={e=>setMethod(e.target.value as 'livraison'|'retrait')}><option value="livraison">Livraison</option><option value="retrait">Retrait en boutique</option></select></label>
        <label className="wide">Instructions<textarea name="instructions" maxLength={2000}/></label>
        {mutation.error&&<p className="wide" role="alert">{mutation.error.message}</p>}
        <button className="btn btn-primary wide" disabled={mutation.isPending}>{mutation.isPending?'Envoi…':'Valider la commande'}</button>
      </form>
    </div>
  </main>;
}
