import {createFileRoute,Link,notFound} from '@tanstack/react-router';
import {useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {CheckCircle2,MapPin,MessageCircle} from 'lucide-react';
import {storeQuery} from '@/lib/store.query';
import {useStore} from '@/components/store/context';
import {ProductCard,RenderSection} from '@/components/store/sections';
import {submitContact} from '@/lib/store.functions';

export const Route=createFileRoute('/$slug')({
  loader:async({context,params})=>{const store=await context.queryClient.ensureQueryData(storeQuery);const page=store.pages.find(p=>p.slug===params.slug&&p.published);if(!page)throw notFound();return {title:page.seo_title||page.title,description:page.description};},
  head:({loaderData})=>({meta:loaderData?[{title:`${loaderData.title} — Fish and Fresh Food`},{name:'description',content:loaderData.description||'Fish and Fresh Food, poissonnerie à Dassasgho, Ouagadougou.'},{property:'og:title',content:loaderData.title}]:[{title:'Page introuvable — Fish and Fresh Food'},{name:'robots',content:'noindex'}]}),
  component:ContentPage,
  notFoundComponent:()=><main className="section container empty-state"><h2>Page introuvable</h2><Link className="btn btn-primary" to="/">Retour à l’accueil</Link></main>,
  errorComponent:()=><main className="section container empty-state"><h2>Cette page n’a pas pu être chargée</h2><Link className="btn btn-primary" to="/">Retour à l’accueil</Link></main>,
});

function ContentPage(){
  const {slug}=Route.useParams();const {pages,sections,posts,products}=useStore();
  const page=pages.find(p=>p.slug===slug);if(!page)return null;
  const own=sections.filter(s=>s.page_id===page.id);
  return <main>
    <section className="page-banner"><div className="container"><div className="breadcrumb"><Link to="/">Accueil</Link> / {page.title}</div><h1>{page.title}</h1>{page.description&&<p>{page.description}</p>}</div></section>
    {own.map(s=><RenderSection key={s.id} section={s}/>)}
    {slug==='contact'&&<ContactBlock/>}
    {slug==='actualites'&&<section className="section container">{posts.length?<div className="article-grid">{posts.map(p=><article className="article-card" key={p.id}>{p.image&&<img src={p.image} alt={p.title} loading="lazy"/>}<div><span className="eyebrow">{p.category}</span><h2>{p.title}</h2><p>{p.description}</p></div></article>)}</div>:<div className="empty-state"><h2>Aucune actualité pour le moment</h2><p>Revenez bientôt pour découvrir nos nouveautés.</p></div>}</section>}
    {slug==='promotions'&&<section className="section container">{products.some(p=>p.promotional_price!==null)?<div className="products-grid">{products.filter(p=>p.promotional_price!==null).map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="empty-state"><h2>Pas de promotion en cours</h2><p>Nos offres du moment seront annoncées ici.</p></div>}</section>}
  </main>;
}

function ContactBlock(){
  const {settings}=useStore();const send=useServerFn(submitContact);
  const m=useMutation({mutationFn:send});
  function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const v=(k:string)=>String(f.get(k)??'').trim();m.mutate({data:{name:v('name'),email:v('email'),phone:v('phone'),message:v('message'),trap:v('website')}});}
  return <section className="section container contact-grid">
    <div className="contact-details"><h2>Nous trouver</h2><p><MapPin size={18}/> {settings['address']}</p><p>{settings['hours']}</p><a href={`https://wa.me/${settings['whatsapp']}`} target="_blank" rel="noreferrer"><MessageCircle size={18}/> +226 06 73 77 77</a></div>
    {m.isSuccess?<div className="success-panel"><CheckCircle2 size={40}/><h2>Message envoyé</h2><p>Merci, notre équipe vous répondra rapidement.</p></div>:
    <form className="form-grid" onSubmit={submit}>
      <label>Nom<input name="name" required minLength={2} maxLength={100}/></label>
      <label>Email<input name="email" type="email" required maxLength={200}/></label>
      <label className="wide">Téléphone<input name="phone" type="tel" maxLength={30}/></label>
      <label className="wide">Message<textarea name="message" required minLength={10} maxLength={5000}/></label>
      <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
      {m.error&&<p className="wide" role="alert">{m.error.message}</p>}
      <button className="btn btn-primary wide" disabled={m.isPending}>{m.isPending?'Envoi…':'Envoyer'}</button>
    </form>}
  </section>;
}
