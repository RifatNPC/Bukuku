import { Stack } from "expo-router";

import { BooksProvider } from "@/context/BooksContext";

export default function RootLayout() {
  return (
    <BooksProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Bukuku" }} />
        <Stack.Screen name="add" options={{ title: "Tambah Buku" }} />
        <Stack.Screen name="search" options={{ title: "Cari Buku Online" }} />
        <Stack.Screen name="book/[id]" options={{ title: "Detail Buku" }} />
      </Stack>
    </BooksProvider>
  );
}
