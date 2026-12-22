import type { Database } from '@/integrations/supabase/types';
export type Tables = Database['public']['Tables'];
export type Product = Tables['products']['Row'];
export type Page = Tables['pages']['Row'];
export type Section = Tables['page_sections']['Row'];
export type Category = Tables['product_categories']['Row'];
export type Settings = Record<string,string>;
export type CartItem = { product: Product; quantity: number };
export function totalCart(items: CartItem[]) { return items.reduce((sum,item)=>sum+(item.product.promotional_price ?? item.product.price ?? 0)*item.quantity,0); }
export function canPurchase(p: Product) { return p.published && p.available && p.price !== null && p.stock !== null && p.stock > 0 && !p.deleted_at; }
export function money(value:number) { return new Intl.NumberFormat('fr-FR').format(value)+' FCFA'; }
