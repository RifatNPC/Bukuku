import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import ErrorMessage from "@/components/ErrorMessage";
import Loading from "@/components/Loading";
import { styles } from "@/constants/styles";
import { useBooks } from "@/context/BooksContext";
import { searchBooks } from "@/services/bookApi";
import { BookSearchResult } from "@/types/openLibrary";

export default function SearchBooks() {
  const { addBook } = useBooks();

  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [addedKeys, setAddedKeys] = useState<string[]>([]);

  // Penanda pencarian terbaru, supaya hasil lama tidak menimpa hasil baru
  const latestRequest = useRef(0);

  const handleSearch = async () => {
    const query = keyword.trim();
    if (!query) {
      return;
    }

    const requestId = ++latestRequest.current;
    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const data = await searchBooks(query);
      if (requestId !== latestRequest.current) return;
      setResults(data);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setResults([]);
      setError(
        err instanceof Error ? err.message : "Gagal mengambil data buku.",
      );
    } finally {
      if (requestId === latestRequest.current) {
        setLoading(false);
      }
    }
  };

  const handleAdd = (book: BookSearchResult) => {
    addBook(book.title, book.author, book.cover);
    setAddedKeys((prev) => [...prev, book.key]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Judul atau penulis..."
          style={[styles.input, styles.searchInput]}
          value={keyword}
          onChangeText={setKeyword}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <Pressable
          style={[styles.addButton, { marginBottom: 12 }]}
          onPress={handleSearch}
        >
          <Ionicons name="search" size={20} color="#ffffff" />
        </Pressable>
      </View>

      {loading && <Loading message="Mencari buku..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && searched && results.length === 0 && (
        <Text style={styles.emptyText}>Tidak ada buku ditemukan.</Text>
      )}

      {!loading &&
        results.map((book) => {
          const added = addedKeys.includes(book.key);
          return (
            <View key={book.key} style={styles.card}>
              {book.cover ? (
                <Image source={{ uri: book.cover }} style={styles.cover} />
              ) : (
                <View
                  style={[
                    styles.cover,
                    { alignItems: "center", justifyContent: "center" },
                  ]}
                >
                  <Ionicons name="book-outline" size={28} color="#64748b" />
                </View>
              )}
              <View style={styles.cardInfo}>
                <Text style={styles.bookTitle}>{book.title}</Text>
                <Text style={styles.bookAuthor}>{book.author}</Text>
                {book.year !== undefined && (
                  <Text style={styles.yearText}>Terbit {book.year}</Text>
                )}
                <Pressable
                  style={[
                    styles.addSmallButton,
                    added && { backgroundColor: "#16a34a" },
                  ]}
                  disabled={added}
                  onPress={() => handleAdd(book)}
                >
                  <Text style={styles.addSmallButtonText}>
                    {added ? "Ditambahkan" : "+ Tambah ke rak"}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}
    </ScrollView>
  );
}
