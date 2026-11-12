// Bentuk data MENTAH dari Open Library (search.json)
export interface OpenLibraryDoc {
  key: string; // contoh: "/works/OL45804W"
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
}

export interface OpenLibrarySearchResponse {
  numFound: number;
  docs: OpenLibraryDoc[];
}

// Bentuk data yang kita pakai di aplikasi
export interface BookSearchResult {
  key: string;
  title: string;
  author: string;
  cover: string; // "" jika tidak ada cover
  year?: number;
}
