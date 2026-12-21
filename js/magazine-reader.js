import {supabase,configured,esc} from './supabase.js';
const root=document.querySelector('#magazine-reader-root');
const id=new URLSearchParams(location.search).get('id');
let pdfDoc=null,flip=null,scale=1,single=false,currentPage=1;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
async function init(){
 if(!configured) throw new Error('Supabase belum dikonfigurasi. Isi config.js terlebih dahulu.');
 const {data:{session}}=await supabase.auth.getSession();if(!session){location.href=`auth.html?next=${encodeURIComponent(location.pathname+location.search)}`;return;}
 const {data:m,error}=await supabase.from('magazines').select('id,title,pdf_path,status,published_at,expires_at').eq('id',id).maybeSingle();if(error)throw error;
 if(!m||m.status!=='published'||!m.pdf_path)throw new Error('This magazine is unavailable.');
 const {data:urlData,error:urlError}=await supabase.functions.invoke('magazine-access',{body:{magazineId:id,action:'read'}});if(error)throw error;if(urlData?.error)throw new Error(urlData.error);
 root.innerHTML=`<header class="reader-toolbar"><a href="magazine.html?id=${encodeURIComponent(id)}" aria-label="Close reader">✕</a><strong>${esc(m.title)}</strong><div><button id="reader-single">Single page</button><button id="reader-zoom-out">−</button><span id="reader-zoom">100%</span><button id="reader-zoom-in">+</button><a id="reader-download" href="${esc(urlData.signedUrl)}" download="${esc(m.title)}.pdf">↓</a></div></header><main class="reader-stage"><div id="flipbook" class="reader-book"><p class="reader-loading">Preparing your magazine…</p></div></main><footer class="reader-footer"><button id="reader-prev">← Previous</button><span id="reader-page-count">Page 1</span><button id="reader-next">Next →</button></footer>`;
 if(!window.pdfjsLib||!window.St?.PageFlip)throw new Error('Reader libraries did not load. Refresh and try again.');
 window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
 pdfDoc=await window.pdfjsLib.getDocument(urlData.signedUrl).promise;
 const host=document.querySelector('#flipbook');host.innerHTML='';
 const pages=[];let pageW=0,pageH=0;
 for(let n=1;n<=pdfDoc.numPages;n++){const page=await pdfDoc.getPage(n);const base=page.getViewport({scale:1});if(!pageW){pageW=base.width;pageH=base.height;}const targetW=620;const viewport=page.getViewport({scale:targetW/base.width});const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);canvas.className='reader-page-canvas';await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;const div=document.createElement('div');div.className='reader-page';div.append(canvas);div.dataset.page=String(n);div.addEventListener('click',()=>toggleSingle(n));pages.push(div);}
 host.replaceChildren(...pages);
 function makeFlip(){if(flip){try{flip.destroy();}catch{}flip=null;}flip=new window.St.PageFlip(host,{width:pageW,height:pageH,size:'stretch',minWidth:260,maxWidth:1100,minHeight:360,maxHeight:1500,showCover:true,usePortrait:single,drawShadow:true,maxShadowOpacity:.45,flippingTime:850, mobileScrollSupport:false,clickEventForward:true,swipeDistance:30,showPageCorners:true,autoSize:true});flip.loadFromHTML(pages);flip.on('flip',e=>{currentPage=e.data+1;updateCount();});}
 makeFlip();
 const updateCount=()=>{const p=flip?flip.getCurrentPageIndex()+1:currentPage;document.querySelector('#reader-page-count').textContent=`Page ${p} / ${pdfDoc.numPages}`;};
 const toggleSingle=(page)=>{single=!single;currentPage=page;document.querySelector('#reader-single').textContent=single?'Double page':'Single page';makeFlip();flip.turnToPage(page-1);updateCount();};
 document.querySelector('#reader-single').onclick=()=>toggleSingle(flip.getCurrentPageIndex()+1);
 document.querySelector('#reader-prev').onclick=()=>flip.flipPrev();document.querySelector('#reader-next').onclick=()=>flip.flipNext();
 document.querySelector('#reader-download').onclick=async(e)=>{e.preventDefault();try{const {data,error}=await supabase.functions.invoke('magazine-access',{body:{magazineId:id,action:'download'}});if(error)throw error;if(data?.error)throw new Error(data.error);location.href=data.signedUrl;}catch(err){alert(err.message);}};
 const applyZoom=()=>{host.style.setProperty('--reader-scale',scale);document.querySelector('#reader-zoom').textContent=`${Math.round(scale*100)}%`;host.classList.toggle('reader-zoomed',scale>1);};
 document.querySelector('#reader-zoom-in').onclick=()=>{scale=clamp(scale+.15,1,2.5);applyZoom();};document.querySelector('#reader-zoom-out').onclick=()=>{scale=clamp(scale-.15,1,2.5);applyZoom();};
 let pinch=0;host.addEventListener('touchstart',e=>{if(e.touches.length===2)pinch=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);},{passive:true});host.addEventListener('touchmove',e=>{if(e.touches.length===2&&pinch){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);scale=clamp(scale+(d-pinch)/500,.75,2.5);pinch=d;applyZoom();}},{passive:true});host.addEventListener('touchend',()=>pinch=0,{passive:true});
 updateCount();
}
init().catch(e=>{console.error(e);root.innerHTML=`<div class="reader-error"><p>${esc(e.message)}</p><a href="magazine.html?id=${encodeURIComponent(id||'')}">Back to magazine</a></div>`;});
