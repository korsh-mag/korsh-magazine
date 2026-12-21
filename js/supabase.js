import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../config.js";

export const configured = Boolean(
  SUPABASE_URL && SUPABASE_ANON_KEY &&
  !SUPABASE_URL.includes("PASTE_") &&
  !SUPABASE_ANON_KEY.includes("PASTE_")
);
export const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
}) : null;

export const esc = value => String(value ?? "").replace(/[&<>\"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '\"':"&quot;", "'":"&#39;"
}[c]));

export function header() {
  return `
    <div class="site-top"><span>INDEPENDENT CULTURE & STYLE</span><span>KORSH MAGAZINE</span></div>
    <header class="brandbar">
      <a class="logo" href="index.html" aria-label="KORSH Magazine home">korsh</a>
      <nav class="header-actions" aria-label="Main navigation">
        <a class="icon-link" href="index.html">ISSUES</a>
        <a class="icon-link" href="saved-magazines.html">SAVED</a>
        <a class="icon-link" href="profile.html">ACCOUNT</a>
        <button class="menu-toggle" id="menu-toggle" aria-label="Open menu" aria-expanded="false">☰</button>
      </nav>
      <div class="menu-panel" id="menu-panel">
        <a class="menu-item" href="index.html">Latest issues</a>
        <a class="menu-item" href="saved-magazines.html">My saved magazines</a>
        <a class="menu-item" href="profile.html">Account</a>
        <a class="menu-item" href="auth.html">Sign in / Sign up</a>
      </div>
    </header>`;
}
export function footer() {
  return `<footer class="footer"><a class="logo" href="index.html">korsh</a><div class="footer-links"><div>KORSH MAGAZINE</div><a href="index.html">LATEST ISSUES</a><br><a href="saved-magazines.html">SAVED MAGAZINES</a><br><a href="auth.html">ACCOUNT</a><br><small>© ${new Date().getFullYear()} KORSH. ALL RIGHTS RESERVED.</small></div></footer>`;
}
export function bindMenu() {
  const button=document.querySelector("#menu-toggle");
  const panel=document.querySelector("#menu-panel");
  if(!button || !panel) return;
  button.addEventListener("click",()=>{const open=panel.classList.toggle("open");button.setAttribute("aria-expanded",String(open));});
  document.addEventListener("click",e=>{if(!panel.contains(e.target)&&!button.contains(e.target)){panel.classList.remove("open");button.setAttribute("aria-expanded","false");}});
}
export async function isAdmin() {
  if(!supabase) return false;
  const {data:{user}}=await supabase.auth.getUser();
  return (user?.email || "").toLowerCase()==="contact.korsh@gmail.com";
}
