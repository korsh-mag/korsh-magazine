import { supabase, configured, isAdmin, header, footer, bindMenu, esc } from "./supabase.js";
import { initMagazineStudio } from "./magazine-studio.js";
const root=document.querySelector("#admin-root");
async function boot(){
 if(!configured){root.innerHTML=`<main class="admin-wrap"><h1>Supabase belum dikonfigurasi</h1><p>Isi URL dan anon key di config.js terlebih dahulu.</p></main>`;return;}
 const {data:{user}}=await supabase.auth.getUser();
 if(!user){location.href="auth.html?next=admin.html";return;}
 if(!(await isAdmin())){root.innerHTML=`${header()}<main class="admin-wrap"><h1>Access denied</h1><p>Magazine Manager hanya tersedia untuk administrator KORSH.</p></main>${footer()}`;bindMenu();return;}
 root.innerHTML=`${header()}<main class="admin-wrap"><section class="admin-panel"><p class="story-category">KORSH MAGAZINE / ADMIN</p><h1>Magazine Manager</h1><p class="admin-note">Upload cover dan PDF, atur tanggal publikasi/kedaluwarsa, lalu simpan sebagai draft atau terbitkan edisi.</p><div id="magazine-fields"><label>Title<input id="mag-title" type="text" placeholder="The November Issue"></label><label>Subtitle<input id="mag-subtitle" type="text" placeholder="Optional subtitle"></label><label>Description<textarea id="mag-description" rows="4" placeholder="About this edition"></textarea></label><label>Cover image<input id="mag-cover-file" type="file" accept="image/*"></label><small id="mag-cover-status">No cover selected</small><label>Magazine PDF<input id="mag-pdf-file" type="file" accept="application/pdf,.pdf"></label><small id="mag-pdf-status">No PDF selected</small><label>Publish date<input id="mag-published" type="datetime-local"></label><label>Expiry date<input id="mag-expires" type="datetime-local"></label><button id="new-magazine" type="button" class="light">New</button><button id="mag-save" type="button" class="light">Save draft</button><button id="mag-publish" type="button">Publish</button><p id="magazine-studio-message" class="admin-note">Ready</p><h2>Existing editions</h2><button id="mag-refresh" type="button" class="light">Refresh list</button><div id="magazine-studio-list"></div></div></section></main>${footer()}`;
 bindMenu();initMagazineStudio();
}
boot().catch(e=>{root.innerHTML=`<main class="admin-wrap"><h1>Could not load Magazine Manager</h1><p>${esc(e.message)}</p></main>`;});
