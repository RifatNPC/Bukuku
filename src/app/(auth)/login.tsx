import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { styles } from "@/constants/styles";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleAuth = async () => {
    // Bersihkan input: spasi tak terlihat dari autocomplete keyboard
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanEmail || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }
    if (isRegistering && !cleanName) {
      setError("Nama wajib diisi.");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    setLoading(true);
    setError("");
    setInfo("");

    try {
      if (isRegistering) {
        // Daftar: nama dikirim sebagai metadata pengguna
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { name: cleanName } },
        });
        if (signUpError) throw signUpError;

        // Tanpa session = konfirmasi email masih aktif di Supabase
        if (!data.session) {
          setInfo("Pendaftaran berhasil. Cek email untuk konfirmasi, lalu masuk.");
          setIsRegistering(false);
        }
        // Jika ada session, AuthContext otomatis mengarahkan ke beranda
      } else {
        // Masuk
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Ionicons name="library" size={36} color="#2563eb" />
        <View>
          <Text style={styles.appTitle}>Bukuku</Text>
          <Text style={styles.appSubtitle}>
            {isRegistering ? "Buat akun baru" : "Masuk untuk melihat rakmu"}
          </Text>
        </View>
      </View>

      <View style={styles.formCard}>
        {isRegistering && (
          <TextInput
            placeholder="Nama"
            style={styles.input}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        )}
        <TextInput
          placeholder="Email"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TextInput
          placeholder="Kata sandi (min. 6 karakter)"
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        {error !== "" && <Text style={styles.errorText}>{error}</Text>}
        {info !== "" && <Text style={styles.infoText}>{info}</Text>}

        <Pressable
          style={[styles.addButton, loading && styles.buttonDisabled]}
          onPress={handleAuth}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.addButtonText}>
              {isRegistering ? "Daftar" : "Masuk"}
            </Text>
          )}
        </Pressable>

        <Pressable
          disabled={loading}
          onPress={() => {
            setIsRegistering((prev) => !prev);
            setError("");
            setInfo("");
          }}
        >
          <Text style={styles.linkText}>
            {isRegistering
              ? "Sudah punya akun? Masuk di sini"
              : "Belum punya akun? Daftar di sini"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
