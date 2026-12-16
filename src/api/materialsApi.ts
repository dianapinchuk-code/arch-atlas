import type {
  CreateMaterialDto,
  Material,
  MaterialQueryParams,
} from '../types/material';

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

function getEndpoint(path = ''): string {
  if (!BASE_URL) {
    throw new Error('Не вказано VITE_API_URL у файлі .env');
  }
  return `${BASE_URL}/materials${path}`;
}

export const materialsApi = {
  async getAll(
    params: MaterialQueryParams = {},
    signal?: AbortSignal,
  ): Promise<Material[]> {
    const url = new URL(getEndpoint());
    const trimmedSearch = params.search?.trim();

    if (trimmedSearch) {
      url.searchParams.set('search', trimmedSearch);
    }
    if (params.category && params.category !== 'all') {
      url.searchParams.set('category', params.category);
    }

    const response = await fetch(url.toString(), { signal });

    // MockAPI повертає 404, коли пошук не знайшов жодного запису
    if (response.status === 404 && (trimmedSearch || (params.category && params.category !== 'all'))) {
      return [];
    }

    if (!response.ok) {
      throw new Error(`Помилка завантаження матеріалів (${response.status})`);
    }

    return (await response.json()) as Material[];
  },

  async getById(id: string, signal?: AbortSignal): Promise<Material> {
    const response = await fetch(getEndpoint(`/${encodeURIComponent(id)}`), { signal });

    if (response.status === 404) {
      throw new Error('Матеріал не знайдено');
    }

    if (!response.ok) {
      throw new Error(`Помилка завантаження деталей (${response.status})`);
    }

    return (await response.json()) as Material;
  },

  async create(payload: CreateMaterialDto): Promise<Material> {
    const response = await fetch(getEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Не вдалося зберегти матеріал (${response.status})`);
    }

    return (await response.json()) as Material;
  },
};