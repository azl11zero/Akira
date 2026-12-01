export type PageItem = {
  id: string;
  kind: 'IMAGE' | 'PDF';
  title: string;
  url: string;
  srcSet?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
  sortOrder: number;
};

export async function getPageItems(page: 'tutorials' | 'cosplays' | 'featured'): Promise<PageItem[]> {
  // TODO: wire to admin data later
  return [];
}
