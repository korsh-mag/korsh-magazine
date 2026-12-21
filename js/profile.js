
import { supabase, configured } from "./supabase.js";

const root = document.querySelector("#profile-root");

function escapeHTML(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

async function init() {
  if (!root) return;

  if (!configured) {
    root.innerHTML = "<main class='profile-card'>Supabase belum dikonfigurasi.</main>";
    return;
  }

  try {
    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      location.href = "auth.html";
      return;
    }

    let username = "";

    // Ambil username yang sudah tersimpan di tabel profil.
    const { data: profile, error: profileError } = await supabase
      .from("korsh_profiles")
      .select("username")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) throw profileError;

    username = profile?.username || "";

    // Jika belum ada di tabel, ambil username saat Sign Up.
    if (!username) {
      const metadataUsername = String(
        user.user_metadata?.username || ""
      ).trim().toLowerCase();

      if (/^[a-z0-9._]{3,24}$/.test(metadataUsername)) {
        const { error } = await supabase.rpc(
          "korsh_set_username",
          { new_username: metadataUsername }
        );

        if (error) throw error;

        username = metadataUsername;
      }
    }

    function renderAccount() {
      root.innerHTML = `
        <main class="profile-card">
          <a class="logo logo-image" href="index.html">
            <img
              src="assets/korsh-logo.svg"
              alt="KORSH"
              style="width:140px;height:auto;display:block"
            >
          </a>

          <h1>ACCOUNT</h1>

          <p class="account-email">
            ${escapeHTML(user.email || "Email tidak tersedia")}
          </p>

          <a class="button" href="saved-magazines.html">MY SAVED MAGAZINES</a>

          <label>USERNAME KORSH</label>

          ${
            username
              ? `<p class="account-username">@${escapeHTML(username)}</p>`
              : `
                <input
                  id="username"
                  placeholder="username"
                  maxlength="24"
                  autocomplete="username"
                >
                <p class="muted">
                  3–24 karakter. Gunakan huruf kecil, angka, titik, atau garis bawah.
                </p>
                <button class="button dark" id="save">
                  CREATE USERNAME
                </button>
              `
          }

          <button class="button" id="logout">
            SIGN OUT
          </button>

          <p id="message" class="form-message"></p>
        </main>
      `;

      root.querySelector("#logout").onclick = async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
          root.querySelector("#message").textContent = error.message;
          return;
        }

        location.href = "index.html";
      };

      const saveButton = root.querySelector("#save");

      if (saveButton) {
        saveButton.onclick = async () => {
          const input = root.querySelector("#username");
          const message = root.querySelector("#message");
          const value = input.value.trim().toLowerCase();

          if (!/^[a-z0-9._]{3,24}$/.test(value)) {
            message.textContent = "Format username belum sesuai.";
            return;
          }

          saveButton.disabled = true;
          message.textContent = "Menyimpan username...";

          try {
            const { error } = await supabase.rpc(
              "korsh_set_username",
              { new_username: value }
            );

            if (error) throw error;

            username = value;
            renderAccount();

          } catch (error) {
            message.textContent =
              error.message || "Username gagal disimpan.";
            saveButton.disabled = false;
          }
        };
      }
    }

    renderAccount();

  } catch (error) {
    console.error("Profile error:", error);

    root.innerHTML = `
      <main class="profile-card">
        <h2>Account</h2>
        <p>Gagal memuat akun: ${escapeHTML(error.message)}</p>
        <a href="index.html">Kembali ke homepage</a>
      </main>
    `;
  }
}

init();
