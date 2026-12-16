import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { materialsApi } from '../api/materialsApi';
import type { CreateMaterialDto, MaterialQueryParams } from '../types/material';

export const materialKeys = {
  all: ['materials'] as const,
  list: (params: MaterialQueryParams) => ['materials', 'list', params] as const,
  detail: (id: string) => ['materials', 'detail', id] as const,
};

export function useMaterialsList(params: MaterialQueryParams) {
  return useQuery({
    queryKey: materialKeys.list(params),
    queryFn: ({ signal }) => materialsApi.getAll(params, signal),
    staleTime: 60_000,
  });
}

export function useMaterialDetail(id: string | undefined) {
  return useQuery({
    queryKey: materialKeys.detail(id ?? ''),
    queryFn: ({ signal }) => materialsApi.getById(id ?? '', signal),
    enabled: Boolean(id),
    staleTime: 60_000,
  });
}

export function useCreateMaterial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateMaterialDto) => materialsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: materialKeys.all });
    },
  });
}