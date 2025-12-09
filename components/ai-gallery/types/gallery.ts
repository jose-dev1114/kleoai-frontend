export interface GalleryItem {
  id: string;
  name: string;
  url?: string;
  isFavorite?: boolean;
  emoji?: string;
  createdAt?: string;
  styleSchemaId?: string;
}
