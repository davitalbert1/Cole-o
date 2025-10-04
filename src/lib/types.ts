export interface Item {
  id: number;
  name: string;
  description: string;
  date: string;
  images: Photo[];
  tags?: Tag[];
}

export interface TagItem {
  tag: { id: number; name: string };
}

export interface Tag {
  id?: number;
  name: string;
}

export interface Image {
  url: string;
  title: string;
  alt?: string;
}

export interface Photo {
  photo: string;
}

export interface NameTag {
  name: string;
}

export interface FormData {
  name: string;
  description: string;
  date: string;
  tags: string[];
}
