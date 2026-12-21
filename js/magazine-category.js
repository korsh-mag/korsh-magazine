import { supabase, configured, header, footer, bindMenu, esc } from './supabase.js';

const root = document.querySelector('#category-root');
const dateLabel = value => value ? new Date(value).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}) : '';

async function init(){
  if(!root) return;
  if(!configured){root.innerHTML='<main class="magazine-category-wrap"><h1 class="page-heading">KORSH Magazine</h1><p class="empty-note">Supabase belum dikonfigurasi. Isi config.js terlebih dahulu.</p></main>';return;}
  root.innerHTML = `${header()}<main class="magazine-category-wrap"><h1 class="page-heading">Magazine</h1><div class="magazine-grid" id="magazine-grid"><p class="empty-note">Loading magazines…</p></div></main>${footer()}`;
  bindMenu();
  const {data: rows,error}=await supabase.from('magazines').select('id,title,subtitle,description,cover_url,published_at,expires_at,status').order('created_at',{ascending:false});
  if(error) throw error;
  const active=(rows||[]).filter(m=>m.status==='published' && (!m.published_at || new Date(m.published_at)<=new Date()));
  const grid=document.querySelector('#magazine-grid');
  grid.innerHTML=active.length?active.map(m=>`<a class="magazine-card" href="magazine.html?id=${encodeURIComponent(m.id)}"><div class="magazine-card-cover">${m.cover_url?`<img src="${esc(m.cover_url)}" alt="${esc(m.title)} cover">`:''}</div><div class="magazine-card-copy"><h2>${esc(m.title)}</h2>${m.subtitle?`<p>${esc(m.subtitle)}</p>`:''}<span>VIEW ISSUE ↗</span></div></a>`).join(''):'<p class="empty-note">No magazines are currently available.</p>';
}
init().catch(e=>{console.error(e); if(root) root.innerHTML=`<main class="magazine-category-wrap"><h1>Magazine</h1><p class="empty-note">Unable to load magazines: ${esc(e.message)}</p></main>`;});
