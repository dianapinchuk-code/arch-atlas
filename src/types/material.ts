export type MaterialCategory =
  | 'masonry'
  | 'concrete'
  | 'wood'
  | 'stone'
  | 'glass';

export interface CompositionItem {
  component: string;
  formula?: string;
  percentage: number;
  role: string;
  color: string;
}

export interface MaterialSubtype {
  id: string;
  name: string;
  usage: string;
  strength: string;
  frostResistance: string;
  thermalConductivity: string;
  colorHex: string;
  roughness: number;
}

export interface BuildingExample {
  id: string;
  title: string;
  location: string;
  year: string;
  subtypeUsed: string;
  imageUrl: string;
  fact: string;
}

export interface Material {
  id: string;
  name: string;
  category: MaterialCategory;
  shortDescription: string;
  applications: string[];
  density: string;
  colorHex: string;
  shape: 'brick' | 'block' | 'beam' | 'slab' | 'pane';
  composition: CompositionItem[];
  subtypes: MaterialSubtype[];
  buildingExamples: BuildingExample[];
}

export type CreateMaterialDto = Omit<Material, 'id'>;

export interface MaterialQueryParams {
  search?: string;
  category?: MaterialCategory | 'all';
}