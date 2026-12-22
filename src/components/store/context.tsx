import {createContext,useContext,useState,type ReactNode} from 'react';
import {useSuspenseQuery} from '@tanstack/react-query';
import {storeQuery} from '@/lib/store.query';
import {canPurchase,type CartItem,type Product} from '@/lib/store.types';
import {toast} from 'sonner';
const Cart=createContext<{items:CartItem[];add:(p:Product)=>void;change:(id:string,q:number)=>void;clear:()=>void}>({items:[],add:()=>{},change:()=>{},clear:()=>{}});
export function CartProvider({children}:{children:ReactNode}){const [items,set]=useState<CartItem[]>([]);return <Cart.Provider value={{items,add:p=>{if(!canPurchase(p))return;set(prev=>{const existing=prev.find(i=>i.product.id===p.id);if(existing&&(existing.quantity>= (p.stock??0))){toast.error('Stock disponible atteint');return prev;}return existing?prev.map(i=>i.product.id===p.id?{...i,quantity:i.quantity+1}:i):[...prev,{product:p,quantity:1}];});toast.success(`${p.name} ajouté au panier`);},change:(id,q)=>set(prev=>q<=0?prev.filter(i=>i.product.id!==id):prev.map(i=>i.product.id===id?{...i,quantity:Math.min(q,i.product.stock??q)}:i)),clear:()=>set([])}}>{children}</Cart.Provider>}
export const useCart=()=>useContext(Cart);
export const useStore=()=>useSuspenseQuery(storeQuery).data;
