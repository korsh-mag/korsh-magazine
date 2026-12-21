
import { supabase, configured } from "./supabase.js";

const root = document.querySelector("#auth-root");

let mode = "signup";
const requestedNext = new URLSearchParams(location.search).get("next") || "index.html";
const safeNext = /^(?:[a-z0-9_./-]+)(?:\?[a-z0-9_=&%-]*)?$/i.test(requestedNext) && !requestedNext.startsWith("//") ? requestedNext : "index.html";

function showMessage(message, isError = false) {
  const el = root.querySelector("#message");
  if (!el) return;

  el.textContent = message;
  el.style.color = isError ? "#a00000" : "";
}

function render() {
  const signup = mode === "signup";

  root.innerHTML = `
    <main class="auth-page">
      <div class="auth-head">
        <a href="index.html"
           style="color:#4b050a;font-weight:800;letter-spacing:-4px">
          korsh
        </a>
        <span>${signup ? "Sign Up" : "Sign In"}</span>
      </div>

      <div class="auth-grid">

        <div class="auth-social">
          <button class="social-button" data-provider="google" type="button">
            Continue with Google
          </button>

          <button class="social-button" data-provider="apple" type="button">
            Continue with Apple
          </button>

        </div>

        <form id="auth-form" class="auth-form">

          ${
            signup
              ? `
                <input
                  id="username"
                  type="text"
                  placeholder="USERNAME"
                  maxlength="24"
                  minlength="3"
                  autocomplete="username"
                  required
                >
              `
              : ""
          }

          <input
            id="email"
            type="email"
            placeholder="EMAIL"
            autocomplete="email"
            required
          >

          <input
            id="password"
            type="password"
            placeholder="${signup ? "CREATE YOUR PASSWORD" : "PASSWORD"}"
            autocomplete="${signup ? "new-password" : "current-password"}"
            ${signup ? "minlength='8'" : ""}
            required
          >

          ${
            signup
              ? `
                <input
                  id="confirm"
                  type="password"
                  placeholder="CONFIRM PASSWORD"
                  autocomplete="new-password"
                  minlength="8"
                  required
                >
              `
              : ""
          }

          <button class="button dark" type="submit">
            ${signup ? "CREATE ACCOUNT" : "SIGN IN"}
          </button>

          <button class="auth-switch" id="switch" type="button">
            ${
              signup
                ? "Already have an account? Sign In"
                : "Register / Sign Up"
            }
          </button>

          <p id="message" class="form-message" role="alert"></p>
        </form>
      </div>
    </main>
  `;

  root.querySelector("#switch").onclick = () => {
    mode = signup ? "signin" : "signup";
    render();
  };

  root.querySelector("#auth-form").onsubmit = async (event) => {
    event.preventDefault();

    if (!configured) {
      showMessage("Supabase belum dikonfigurasi.", true);
      return;
    }

    const button = root.querySelector(
      '#auth-form button[type="submit"]'
    );

    const email = root.querySelector("#email").value.trim();
    const password = root.querySelector("#password").value;

    button.disabled = true;

    try {
      if (signup) {
        const username = root
          .querySelector("#username")
          .value.trim()
          .toLowerCase();

        const confirm = root.querySelector("#confirm").value;

        if (!/^[a-z0-9._]{3,24}$/.test(username)) {
          throw new Error(
            "Username harus 3–24 karakter dan hanya memakai huruf kecil, angka, titik, atau garis bawah."
          );
        }

        if (password.length < 8) {
          throw new Error("Password minimal 8 karakter.");
        }

        if (password !== confirm) {
          throw new Error("Konfirmasi password tidak cocok.");
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username: username
            },
            emailRedirectTo: `${location.origin}/${safeNext}`
          }
        });

        if (error) throw error;

        if (data.session) {
          const { error: usernameError } = await supabase.rpc(
            "korsh_set_username",
            { new_username: username }
          );

          if (usernameError) throw usernameError;

          location.href = safeNext;
          return;
        }

        showMessage(
          "Pendaftaran berhasil! Periksa email untuk verifikasi akun. Setelah verifikasi, kamu bisa masuk ke KORSH."
        );

        button.disabled = false;

      } else {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email,
            password
          });

        if (error) throw error;

        if (!data.session) {
          throw new Error(
            "Sesi belum tersedia. Periksa verifikasi email kamu."
          );
        }

        location.href = safeNext;
        return;
      }

    } catch (error) {
      showMessage(error.message || "Terjadi kesalahan.", true);
      button.disabled = false;
    }
  };

  root.querySelectorAll("[data-provider]").forEach((button) => {
    button.onclick = async () => {
      if (!configured) {
        showMessage("Supabase belum dikonfigurasi.", true);
        return;
      }

      button.disabled = true;

      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: button.dataset.provider,
          options: {
            redirectTo: `${location.origin}/${safeNext}`
          }
        });

        if (error) throw error;

      } catch (error) {
        showMessage(error.message || "Login gagal.", true);
        button.disabled = false;
      }
    };
  });
}

render();
