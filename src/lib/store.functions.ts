import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database, Json } from '@/integrations/supabase/types';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { notifyOwner } from '@lovable.dev/email-js';

export const readStore = createServerFn({method:'GET'}).handler(async()=>{
 const client=createClient<Database>(process.env['SUPABASE_URL']!,process.env['SUPABASE_PUBLISHABLE_KEY']!,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);headers.delete('Authorization');headers.set('apikey',process.env['SUPABASE_PUBLISHABLE_KEY']!);return fetch(input,{...init,headers});}}});
 const results=await Promise.all([client.from('site_settings').select('*').eq('id','main').single(),client.from('pages').select('*').order('menu_order').order('id'),client.from('page_sections').select('*').order('sort_order').order('id'),client.from('product_categories').select('*').order('sort_order').order('id'),client.from('products').select('*').order('name').order('id').limit(100),client.from('blog_posts').select('*').order('created_at',{ascending:false}).order('id').limit(30),client.from('testimonials').select('*').order('id'),client.from('banners').select('*').order('id')]);
 for(const r of results) if(r.error) throw new Error('Le contenu du site est momentanément indisponible.');
 return {settings:results[0].data?.data as Record<string,string>,pages:results[1].data??[],sections:results[2].data??[],categories:results[3].data??[],products:results[4].data??[],posts:results[5].data??[],testimonials:results[6].data??[],banners:results[7].data??[]};
});
export const submitContact=createServerFn({method:'POST'}).inputValidator(z.object({name:z.string().min(2).max(100),email:z.email().max(200),phone:z.string().max(30),message:z.string().min(10).max(5000),trap:z.string().max(200)})).handler(async({data})=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const id=crypto.randomUUID();const {error}=await supabaseAdmin.from('contact_messages').insert({id,name:data.name,email:data.email,phone:data.phone,message:data.message});if(error)throw new Error('Votre message n’a pas pu être enregistré. Réessayez.');
 if(!data.trap){const result=await notifyOwner({subject:'Fish and Fresh Food — nouvelle demande',text:`Nom : ${data.name}\nTéléphone : ${data.phone}\n\n${data.message}`,replyTo:data.email},{apiKey:process.env['LOVABLE_API_KEY'],idempotencyKey:`contact-${id}`});console.log('owner notification',JSON.stringify(result));}
 return {id};
});
export const placeOrder=createServerFn({method:'POST'}).inputValidator(z.object({customer_name:z.string().min(2).max(100),phone:z.string().min(8).max(30),whatsapp:z.string().max(30),address:z.string().min(5).max(400),neighborhood:z.string().max(100),instructions:z.string().max(2000),delivery_method:z.enum(['livraison','retrait']),items:z.array(z.object({product_id:z.uuid(),quantity:z.number().int().min(1).max(100)})).min(1).max(100)})).handler(async({data})=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const {data:result,error}=await supabaseAdmin.rpc('create_order',{payload:data}); if(error)throw new Error(error.message);return result as {number:string;total:number};
});
const tableSchema=z.enum(['pages','page_sections','product_categories','products','blog_posts','testimonials','banners','media_library','orders','contact_messages','site_settings','activity_logs','user_roles']);
export const readAdmin=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(z.object({table:tableSchema})).handler(async({context,data})=>{
 const role=await context.supabase.rpc('is_admin');if(role.error||!role.data) throw new Error('Accès réservé aux administrateurs autorisés.');
 const {data:rows,error}=await context.supabase.from(data.table).select('*').limit(500);if(error)throw new Error(error.message);return rows as unknown as {[key:string]:Json}[];
});
export const saveAdmin=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({table:tableSchema,row:z.record(z.string(),z.unknown()),action:z.enum(['save','delete'])})).handler(async({context,data})=>{
 const role=await context.supabase.rpc('is_admin');if(role.error||!role.data)throw new Error('Accès refusé.');
 if(data.table==='activity_logs'||data.table==='user_roles')throw new Error('Cette opération nécessite la gestion des permissions.');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const id=String(data.row['id']??crypto.randomUUID());
 const prior=await supabaseAdmin.from(data.table).select('*').eq('id',id).maybeSingle();if(prior.error)throw new Error(prior.error.message);
 let error;
 if(data.action==='delete'){const res=await supabaseAdmin.from(data.table).delete().eq('id',id);error=res.error;}else{const res=await supabaseAdmin.from(data.table).upsert({...data.row,id} as never);error=res.error;}
 if(error)throw new Error(error.message);
 const log=await supabaseAdmin.from('activity_logs').insert({user_id:context.userId,action:data.action,entity:data.table,entity_id:id,previous_data:prior.data});if(log.error)throw new Error('Modification enregistrée, mais historique indisponible.');return {id};
});
export const adminStatus=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const role=await context.supabase.rpc('is_admin');return {isAdmin:!role.error&&role.data===true};
});
