import {createFileRoute,Link} from '@tanstack/react-router';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {useEffect,useState} from 'react';
import {toast} from 'sonner';
import type {Session} from '@supabase/supabase-js';
import {supabase} from '@/integrations/supabase/client';
import {adminStatus,readAdmin,saveAdmin} from '@/lib/store.functions';

export const Route=createFileRoute('/admin')({
  ssr:false,
  head:()=>({meta:[{title:'Administration — Fish and Fresh Food'},{name:'robots',content:'noindex'}]}),
  component:AdminPage,
});

type TableName='products'|'product_categories'|'orders'|'contact_messages'|'pages'|'page_sections'|'blog_posts'|'testimonials'|'banners'|'site_settings';
const TABLES:{id:TableName;label:string;columns:string[];fields:Record<string,'text'|'long'|'number'|'bool'|'json'>}[]=[
  {id:'products',label:'Produits',columns:['name','price','stock','available','published'],fields:{name:'text',slug:'text',category_id:'text',description:'long',image:'text',images:'json',price:'number',promotional_price:'number',unit:'text',stock:'number',available:'bool',featured:'bool',published:'bool'}},
  {id:'product_categories',label:'Catégories',columns:['name','slug','sort_order'],fields:{name:'text',slug:'text',description:'long',image:'text',sort_order:'number'}},
  {id:'orders',label:'Commandes',columns:['number','customer_name','phone','status','total'],fields:{status:'text',instructions:'long'}},
  {id:'contact_messages',label:'Messages',columns:['name','email','phone','processed'],fields:{processed:'bool'}},
  {id:'pages',label:'Pages',columns:['title','slug','published','in_menu'],fields:{title:'text',slug:'text',description:'long',seo_title:'text',menu_order:'number',in_menu:'bool',published:'bool'}},
  {id:'page_sections',label:'Sections',columns:['kind','title','sort_order','visible'],fields:{page_id:'text',kind:'text',title:'text',subtitle:'text',body:'long',image:'text',button_label:'text',button_link:'text',sort_order:'number',visible:'bool',settings:'json'}},
  {id:'blog_posts',label:'Actualités',columns:['title','category','published'],fields:{title:'text',slug:'text',category:'text',description:'long',body:'long',image:'text',published:'bool'}},
  {id:'testimonials',label:'Témoignages',columns:['name','rating','published'],fields:{name:'text',body:'long',rating:'number',published:'bool'}},
  {id:'banners',label:'Bannières',columns:['title','published'],fields:{title:'text',body:'long',image:'text',mobile_image:'text',button_label:'text',button_link:'text',published:'bool'}},
  {id:'site_settings',label:'Paramètres',columns:['id'],fields:{data:'json'}},
];

function AdminPage(){
  const [session,setSession]=useState<Session|null>(null);const [ready,setReady]=useState(false);const qc=useQueryClient();
  useEffect(()=>{supabase.auth.getSession().then(({data})=>{setSession(data.session);setReady(true);});const {data}=supabase.auth.onAuthStateChange((event,s)=>{if(event!=='SIGNED_IN'&&event!=='SIGNED_OUT'&&event!=='USER_UPDATED')return;setSession(s);qc.removeQueries({queryKey:['admin']});});return ()=>data.subscription.unsubscribe();},[qc]);
  if(!ready)return <main className="page-loading">Chargement…</main>;
  if(!session)return <SignIn/>;
  return <AdminGate email={session.user.email??''}/>;
}

function SignIn(){
  const [mode,setMode]=useState<'in'|'up'>('in');const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false);
  async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const email=String(f.get('email')).trim();const password=String(f.get('password'));setBusy(true);setMsg('');
    const res=mode==='in'?await supabase.auth.signInWithPassword({email,password}):await supabase.auth.signUp({email,password,options:{emailRedirectTo:`${window.location.origin}/admin`}});
    setBusy(false);if(res.error)setMsg(mode==='in'?'Email ou mot de passe incorrect.':res.error.message);else if(mode==='up')setMsg('Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous.');}
  return <main className="section container"><div className="auth-panel"><h1>Administration</h1><p>{mode==='in'?'Connectez-vous avec votre compte administrateur.':'Créez votre compte ; l’accès est accordé après vérification de votre email.'}</p>
    <form onSubmit={submit}><label>Email<input name="email" type="email" required autoComplete="email"/></label><label>Mot de passe<input name="password" type="password" required minLength={8} autoComplete={mode==='in'?'current-password':'new-password'}/></label>{msg&&<p role="alert">{msg}</p>}<button className="btn btn-primary" disabled={busy}>{mode==='in'?'Se connecter':'Créer le compte'}</button></form>
    <div className="auth-links"><button onClick={()=>{setMode(mode==='in'?'up':'in');setMsg('');}}>{mode==='in'?'Première connexion ? Créer un compte':'J’ai déjà un compte'}</button></div></div></main>;
}

function AdminGate({email}:{email:string}){
  const status=useServerFn(adminStatus);const q=useQuery({queryKey:['admin','status'],queryFn:()=>status()});
  if(q.isPending)return <main className="page-loading">Vérification des accès…</main>;
  if(!q.data?.isAdmin)return <main className="section container"><div className="auth-panel"><h1>Accès non autorisé</h1><p>Le compte {email} n’a pas les droits d’administration.</p><button className="btn btn-dark" onClick={()=>supabase.auth.signOut()}>Se déconnecter</button></div></main>;
  return <Dashboard/>;
}

function Dashboard(){
  const [table,setTable]=useState<TableName>('products');const [editing,setEditing]=useState<Record<string,unknown>|null>(null);
  const read=useServerFn(readAdmin);const save=useServerFn(saveAdmin);const qc=useQueryClient();
  const def=TABLES.find(t=>t.id===table)!;
  const rows=useQuery({queryKey:['admin',table],queryFn:()=>read({data:{table}})});
  const m=useMutation({mutationFn:save,onSuccess:()=>{toast.success('Modification enregistrée');setEditing(null);qc.invalidateQueries({queryKey:['admin',table]});qc.invalidateQueries({queryKey:['store']});},onError:e=>toast.error(e.message)});
  const readonly=table==='orders'||table==='contact_messages';
  return <main className="admin-shell">
    <aside className="admin-sidebar"><h2>Fish & Fresh</h2>{TABLES.map(t=><button key={t.id} className={t.id===table?'selected':''} onClick={()=>{setTable(t.id);setEditing(null);}}>{t.label}</button>)}<Link to="/">Voir le site</Link><button onClick={()=>supabase.auth.signOut()}>Se déconnecter</button></aside>
    <section className="admin-main">
      <div className="admin-toolbar"><h1>{def.label}</h1>{!readonly&&table!=='site_settings'&&<button className="btn btn-primary" onClick={()=>setEditing({})}>Ajouter</button>}</div>
      {rows.isPending?<p>Chargement…</p>:rows.error?<p role="alert">{rows.error.message}</p>:
      <table className="admin-table"><thead><tr>{def.columns.map(c=><th key={c}>{c}</th>)}<th/></tr></thead><tbody>{(rows.data??[]).map(r=><tr key={String(r['id'])}>{def.columns.map(c=><td key={c}>{format(r[c])}</td>)}<td><button onClick={()=>setEditing(r)}>Modifier</button>{!readonly&&table!=='site_settings'&&<button onClick={()=>{if(confirm('Supprimer cet élément ?'))m.mutate({data:{table,row:{id:r['id']},action:'delete'}});}}>Supprimer</button>}</td></tr>)}</tbody></table>}
      {editing&&<EditForm key={String(editing['id']??'new')} def={def} row={editing} pending={m.isPending} onCancel={()=>setEditing(null)} onSave={row=>m.mutate({data:{table,row,action:'save'}})}/>}
    </section>
  </main>;
}

function format(v:unknown){if(typeof v==='boolean')return v?'Oui':'Non';if(v===null||v===undefined)return '—';if(typeof v==='object')return JSON.stringify(v).slice(0,60);return String(v);}

function EditForm({def,row,pending,onCancel,onSave}:{def:typeof TABLES[number];row:Record<string,unknown>;pending:boolean;onCancel:()=>void;onSave:(r:Record<string,unknown>)=>void}){
  const [err,setErr]=useState('');
  function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const out:Record<string,unknown>={...row};
    try{for(const [k,type] of Object.entries(def.fields)){const raw=String(f.get(k)??'');
      if(type==='bool')out[k]=f.get(k)==='on';else if(type==='number')out[k]=raw.trim()===''?null:Number(raw);else if(type==='json')out[k]=JSON.parse(raw||'null');else if(k==='category_id'||k==='page_id')out[k]=raw.trim()||null;else out[k]=raw;}
    }catch{setErr('Un champ structuré contient un format invalide.');return;}
    onSave(out);}
  return <form className="admin-dialog" onSubmit={submit}><div className="admin-fields">
    {Object.entries(def.fields).map(([k,type])=>{const v=row[k];
      if(type==='bool')return <label key={k} className="check-field"><input type="checkbox" name={k} defaultChecked={v===true}/>{k}</label>;
      if(type==='long'||type==='json')return <label key={k}>{k}<textarea name={k} rows={type==='json'?6:4} defaultValue={type==='json'?JSON.stringify(v??(k==='images'?[]:{}),null,2):String(v??'')}/></label>;
      return <label key={k}>{k}<input name={k} type={type==='number'?'number':'text'} step="any" defaultValue={v===null||v===undefined?'':String(v)}/></label>;})}
  </div>{err&&<p role="alert">{err}</p>}<div className="admin-toolbar"><button type="button" className="btn btn-outline" onClick={onCancel}>Annuler</button><button className="btn btn-primary" disabled={pending}>{pending?'Enregistrement…':'Enregistrer'}</button></div></form>;
}
