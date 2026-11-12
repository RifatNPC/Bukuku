import {
  BookSearchResult,
  OpenLibraryDoc,
  OpenLibrarySearchResponse,
} from "@/types/openLibrary";
import { delay } from "@/utils/delay";

const BASE_URL = "https://openlibrary.org";

/**
 * Membungkus fetch() dengan Promise buatan sendiri.
 * - resolve(response) -> request berhasil
 * - reject(error)     -> status bukan 2xx, jaringan gagal, atau timeout
 */
export function fetchWithTimeout(
  url: string,
  timeoutMs = 10000,
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Permintaan melebihi batas waktu."));
    }, timeoutMs);

    fetch(url)
      .then((response) => {
        if (!response.ok) {
          reject(new Error(`Server mengembalikan status ${response.status}.`));
          return;
        }
        resolve(response);
      })
      .catch((error) => reject(error))
      .finally(() => clearTimeout(timer));
  });
}

// Ubah data mentah API -> object sesuai interface BookSearchResult
function toBookSearchResult(doc: OpenLibraryDoc): BookSearchResult {
  return {
    key: doc.key,
    title: doc.title,
    author: doc.author_name?.join(", ") ?? "Penulis tidak diketahui",
    cover: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : "",
    year: doc.first_publish_year,
  };
}

/**
 * Async function custom: cari buku di Open Library.
 * Jika percobaan pertama gagal, tunggu 1 detik lalu coba sekali lagi.
 */
export async function searchBooks(
  keyword: string,
): Promise<BookSearchResult[]> {
  const url =
    `${BASE_URL}/search.json?q=${encodeURIComponent(keyword)}` +
    `&limit=20&fields=key,title,author_name,cover_i,first_publish_year`;

  let response: Response;
  try {
    response = await fetchWithTimeout(url);
  } catch {
    await delay(1000);
    response = await fetchWithTimeout(url);
  }

  const data: OpenLibrarySearchResponse = await response.json();
  return data.docs.map(toBookSearchResult);
}
