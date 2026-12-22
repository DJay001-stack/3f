import { queryOptions } from '@tanstack/react-query';
import { readStore } from './store.functions';
export const storeQuery=queryOptions({queryKey:['store'],queryFn:()=>readStore(),staleTime:20_000});
