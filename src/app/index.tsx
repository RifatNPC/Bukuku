import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Pressable, ScrollView, Text, View } from "react-native";

import { styles } from "@/constants/styles";
import { useBooks } from "@/context/BooksContext";
import { Book, BookStatus } from "@/types/book";
import { ALL_STATUS, getStatusColor } from "@/utils/status";

// Custom function: hitung jumlah buku untuk satu status
function countByStatus(books: Book[], status: BookStatus): number {
  return books.filter((book) => book.status === status).length;
}

export default function Index() {
  const router = useRouter();
  const { books } = useBooks();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Ionicons name="library" size={36} color="#2563eb" />
        <View>
          <Text style={styles.appTitle}>Bukuku</Text>
          <Text style={styles.appSubtitle}>{books.length} buku di rak</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Ringkasan</Text>
      <View style={styles.statusRow}>
        {ALL_STATUS.map((status) => (
          <View
            key={status}
            style={[
              styles.badge,
              { backgroundColor: getStatusColor(status), marginRight: 8 },
            ]}
          >
            <Text style={styles.badgeText}>
              {status}: {countByStatus(books, status)}
            </Text>
          </View>
        ))}
      </View>

      <Pressable style={styles.addButton} onPress={() => router.push("/add")}>
        <Ionicons name="add-circle" size={22} color="#ffffff" />
        <Text style={styles.addButtonText}>Tambah Buku</Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={() => router.push("/search")}
      >
        <Ionicons name="search" size={20} color="#2563eb" />
        <Text style={styles.secondaryButtonText}>Cari Buku Online</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>Daftar Buku</Text>
      {books.length === 0 && (
        <Text style={styles.emptyText}>Belum ada buku. Tambahkan dulu!</Text>
      )}

      {books.map((book) => (
        <Pressable
          key={book.id}
          style={styles.card}
          onPress={() => router.push(`/book/${book.id}`)}
        >
          <Image source={{ uri: book.cover }} style={styles.cover} />
          <View style={styles.cardInfo}>
            <Text style={styles.bookTitle}>{book.title}</Text>
            <Text style={styles.bookAuthor}>{book.author}</Text>
            <View
              style={[
                styles.badge,
                { backgroundColor: getStatusColor(book.status) },
              ]}
            >
              <Text style={styles.badgeText}>
                {book.status ?? "Belum diatur"}
              </Text>
            </View>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}
