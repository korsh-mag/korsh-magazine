import {
  supabase,
  configured,
  header,
  footer,
  bindMenu,
  esc
} from './supabase.js';

const root = document.querySelector('#category-root');

const safeUrl = value => {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^(https?:\/\/|\/|#)/i.test(url)) return url;
  return '';
};

const image = (url, alt = '') => {
  const src = safeUrl(url);

  return src
    ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`
    : `<div class="editorial-image-empty" aria-label="Image placeholder"></div>`;
};

const link = (url, content, className = '') => {
  const href = safeUrl(url) || '#';
  return `<a class="${className}" href="${esc(href)}">${content}</a>`;
};

function editorialHeader() {
  return `
    <div class="site-top">
      <span>INDEPENDENT CULTURE & STYLE</span>
      <span>KORSH MAGAZINE</span>
    </div>

    <header class="brandbar editorial-brandbar">
      <a class="logo" href="index.html">korsh</a>

      <nav class="editorial-nav">
        <a href="#last-issue">LAST ISSUE</a>
        <a href="#best-issues">BEST ISSUES</a>
        <a href="#captions">KORSH PHOTOS</a>
        <a href="#shopping">SHOPPING</a>
      </nav>

      <a class="editorial-subscribe" href="auth.html">SUBSCRIBE ↗</a>
    </header>
  `;
}

function captionCard(item) {
  return `
    <article class="editorial-caption-card">
      ${link(
        item.link_url,
        image(item.image_url, item.title),
        'editorial-caption-image'
      )}

      <div class="editorial-caption-copy">
        <span class="editorial-category">
          ${esc(item.category || 'CAPTIONS')}
        </span>

        <h3>${esc(item.title)}</h3>

        ${item.description
          ? `<p>${esc(item.description)}</p>`
          : ''}

        ${item.byline
          ? `<small>BY ${esc(item.byline)}</small>`
          : ''}
      </div>
    </article>
  `;
}

function issueCard(item) {
  return `
    <article class="editorial-issue-card">
      ${link(
        item.link_url,
        image(item.image_url, item.title),
        'editorial-issue-image'
      )}

      <div class="editorial-issue-copy">
        <span>THE KORSH ISSUE</span>
        <h3>${esc(item.title)}</h3>
        ${item.subtitle ? `<p>${esc(item.subtitle)}</p>` : ''}
        ${link(item.link_url, 'VIEW ISSUE ↗', 'editorial-text-link')}
      </div>
    </article>
  `;
}

function latestCard(item) {
  return `
    <article class="editorial-latest-card">
      ${link(
        item.link_url,
        image(item.image_url, item.title),
        'editorial-latest-image'
      )}

      <div class="editorial-latest-copy">
        <span class="editorial-category">
          ${esc(item.category || 'LATEST')}
        </span>

        <h3>${esc(item.title)}</h3>

        ${item.description
          ? `<p>${esc(item.description)}</p>`
          : ''}

        ${item.byline
          ? `<small>BY ${esc(item.byline)}</small>`
          : ''}

        ${link(item.link_url, 'READ MORE ↗', 'editorial-text-link')}
      </div>
    </article>
  `;
}

function sectionHeading(title, id = '') {
  return `
    <div class="editorial-section-heading" ${id ? `id="${id}"` : ''}>
      <h2>${title}</h2>
      <span>KORSH MAGAZINE</span>
    </div>
  `;
}

function renderHomepage(rows) {
  const get = section =>
    rows
      .filter(item => item.section === section)
      .sort((a, b) => a.position - b.position);

  const captions = get('caption');
  const issues = get('issue');
  const featured = get('featured')[0];
  const latest = get('latest').slice(0, 3);

  const featuredHtml = featured
    ? `
      <section class="editorial-featured" id="last-issue">
        <div class="editorial-featured-image">
          ${image(featured.image_url, featured.title)}
        </div>

        <div class="editorial-featured-copy">
          <span class="editorial-category">
            ${esc(featured.category || 'FEATURED STORY')}
          </span>

          <h2>${esc(featured.title)}</h2>

          ${featured.subtitle
            ? `<h3>${esc(featured.subtitle)}</h3>`
            : ''}

          ${featured.description
            ? `<p>${esc(featured.description)}</p>`
            : ''}

          ${featured.byline
            ? `<small>BY ${esc(featured.byline)}</small>`
            : ''}

          ${link(
            featured.link_url,
            'READ MORE ↗',
            'editorial-text-link'
          )}
        </div>
      </section>
    `
    : '';

  root.innerHTML = `
    ${editorialHeader()}

    <main class="editorial-home">

      <section class="editorial-captions" id="captions">
        ${sectionHeading('CAPTIONS')}

        <div class="editorial-caption-grid">
          ${
            captions.length
              ? captions.map(captionCard).join('')
              : '<p class="editorial-empty">CAPTIONS CONTENT COMING SOON</p>'
          }
        </div>
      </section>

      <section class="editorial-best-issues" id="best-issues">
        ${sectionHeading('BEST ISSUES')}

        <div class="editorial-issue-grid">
          ${
            issues.length
              ? issues.map(issueCard).join('')
              : '<p class="editorial-empty">ISSUES COMING SOON</p>'
          }
        </div>
      </section>

      ${featuredHtml}

      <section class="editorial-latest-section">
        ${sectionHeading('LATEST STORIES')}

        <div class="editorial-latest-grid">
          ${
            latest.length
              ? latest.map(latestCard).join('')
              : '<p class="editorial-empty">LATEST STORIES COMING SOON</p>'
          }
        </div>
      </section>

      <section class="editorial-shopping" id="shopping">
        <span>DISCOVER MORE</span>
        <h2>THE KORSH EDIT</h2>
        <p>Culture, style and everything in between.</p>
      </section>

    </main>

    <footer class="editorial-footer">
      <a class="logo" href="index.html">korsh</a>

      <div class="editorial-footer-links">
        <a href="https://instagram.com/korshmagazine" target="_blank" rel="noopener">INSTAGRAM</a>
        <a href="https://tiktok.com/@korsh.magazine" target="_blank" rel="noopener">TIKTOK</a>
        <a href="mailto:contact.korsh@gmail.com">CONTACT US</a>
      </div>

      <small>© ${new Date().getFullYear()} KORSH MAGAZINE. ALL RIGHTS RESERVED.</small>
    </footer>
  `;
}

async function init() {
  if (!root) return;

  if (!configured || !supabase) {
    root.innerHTML = `
      <main class="editorial-error">
        <h1>KORSH MAGAZINE</h1>
        <p>Supabase belum dikonfigurasi. Periksa config.js.</p>
      </main>
    `;
    return;
  }

  root.innerHTML = `
    <main class="editorial-loading">
      <p>KORSH MAGAZINE</p>
      <span>LOADING...</span>
    </main>
  `;

  const { data, error } = await supabase
    .from('homepage_content')
    .select('*')
    .eq('is_published', true)
    .order('position', { ascending: true });

  if (error) throw error;

  renderHomepage(data || []);
}

init().catch(error => {
  console.error('KORSH homepage error:', error);

  if (root) {
    root.innerHTML = `
      <main class="editorial-error">
        <h1>KORSH MAGAZINE</h1>
        <p>Homepage gagal dimuat.</p>
        <small>${esc(error.message)}</small>
      </main>
    `;
  }
});
