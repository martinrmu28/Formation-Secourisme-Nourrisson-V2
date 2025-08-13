/*
README — utilisation rapide
1) Remplacer les liens Stripe/Calendly :
   - STRIPE.{nourrisson|enfant|parents|etablissements} par vos Payment Links Stripe.
   - CALENDLY_URL par votre lien (ou laisser le placeholder).
2) Ajouter un cours :
   - Dupliquer un objet dans COURSES (slug unique, fields learn/curriculum/instructor/price/image).
3) Publier :
   - GitHub Pages/Netlify : dossier statique (index.html + styles.css + app.js reliés).
4) RGPD :
   - Opt-in analytics désactivé par défaut. Seuls des console.log sont émis si activés.
5) Tests manuels :
   - Navigation SPA, recherche, filtres/tri (dé-sélection + Réinitialiser), page cours (accordéons),
     promo OCCITANIE10, devis (Blob + mailto), newsletter, modals (tab trap, Esc), dark mode, cookies.
*/
// Assure le viewport mobile sans modifier le <head> à la main
(function ensureViewport(){
  if(!document.querySelector('meta[name="viewport"]')){
    const m = document.createElement('meta');
    m.name = 'viewport';
    m.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
    document.head.appendChild(m);
  }
})();

//////////////////////////////
// Données
//////////////////////////////
const STRIPE = {
  nourrisson: "https://buy.stripe.com/xxxx-nourrisson",
  enfant: "https://buy.stripe.com/xxxx-enfant",
  parents: "https://buy.stripe.com/xxxx-parents",
  etablissements: "https://buy.stripe.com/xxxx-ecoles"
};
const CALENDLY_URL = "https://calendly.com/ton-lien/30min";

const COURSES = [
  {
    slug:"secourisme-nourrisson",
    title:"Secourisme Nourrisson (< 1 an)",
    subtitle:"Reconnaître, alerter, agir en sécurité — ateliers concrets et rassurants",
    level:"Débutant", lang:"Français", format:"Présentiel",
    duration:"2 h", area:"Occitanie", price:59, promo:true, bestseller:true,
    ageTag:"Nourrisson",
    image:"https://source.unsplash.com/800x450/?infant,first-aid",
    imageAlt:"Démonstration de premiers secours sur nourrisson",
    learn:[
      "Identifier les signes d’urgence et alerter efficacement (15/112)",
      "Adopter les bons réflexes de sécurité avant d’agir",
      "Comprendre les étapes d’une réanimation nourrisson avec DAE (vue d’ensemble)",
      "Savoir quoi faire en cas d’étouffement, brûlure, hémorragie (principes généraux)"
    ],
    curriculum:[
      {title:"Perte de connaissance (vue d’ensemble)", lessons:[
        {t:"Reconnaître la situation", preview:true},
        {t:"Appel des secours", preview:true},
        {t:"Sécurité du nourrisson", lock:true}
      ]},
      {title:"Arrêt cardio-respiratoire + DAE (vue d’ensemble)", lessons:[
        {t:"Reconnaître l’urgence", preview:true},
        {t:"RCP nourrisson & DAE (principes)", lock:true}
      ]},
      {title:"Étouffement nourrisson", lessons:[{t:"Que surveiller ?", lock:true}]},
      {title:"Hémorragie / Brûlure / Traumatisme / Noyade", lessons:[{t:"Points clés", lock:true}]},
      {title:"Prévention & trousse", lessons:[{t:"Check-list maison/transport/sommeil", lock:true}]}
    ],
    instructor:{name:"[Ton Nom]", bio:"Formateur secourisme — ateliers Occitanie", rating:4.9, reviews:132},
    stripe:"nourrisson", created:"2025-03-01"
  },
  {
    slug:"secourisme-enfant",
    title:"Secourisme Enfant (1–8 ans)",
    subtitle:"Gestes et bons réflexes adaptés à l’âge",
    level:"Débutant", lang:"Français", format:"Présentiel",
    duration:"2 h 30", area:"Occitanie", price:69, promo:true, bestseller:false,
    ageTag:"Enfant",
    image:"https://source.unsplash.com/800x450/?child,first-aid",
    imageAlt:"Exercice de premiers secours pour enfant",
    learn:[
      "Identifier les situations d’urgence fréquentes chez l’enfant",
      "Comprendre les principes de la RCP enfant & usage du DAE (vue d’ensemble)",
      "Connaître les bons réflexes face aux traumatismes courants"
    ],
    curriculum:[
      {title:"Situations fréquentes", lessons:[{t:"Repères & alerte", preview:true}]},
      {title:"RCP enfant & DAE (principes)", lessons:[{t:"Vue d’ensemble", lock:true}]},
      {title:"Traumatismes courants", lessons:[{t:"Points clés", lock:true}]}
    ],
    instructor:{name:"[Ton Nom]", bio:"Formateur secourisme — ateliers Occitanie", rating:4.8, reviews:98},
    stripe:"enfant", created:"2025-04-12"
  },
  {
    slug:"atelier-parents-babysitters",
    title:"Atelier Parents & Baby-sitters",
    subtitle:"Atelier à domicile ou en salle — groupe privé",
    level:"Tout public", lang:"Français", format:"Présentiel",
    duration:"3 h", area:"Ariège & Toulouse", price:199, promo:false, bestseller:true,
    ageTag:"Parents",
    image:"https://source.unsplash.com/800x450/?family,first-aid",
    imageAlt:"Atelier premiers secours en famille",
    learn:[
      "Mise en situation et entraînement pratique",
      "Prévenir les risques à la maison et en déplacement"
    ],
    curriculum:[{title:"Programme modulable", lessons:[{t:"Adapté à vos besoins", preview:true}]}],
    instructor:{name:"[Ton Nom]", bio:"Formateur secourisme — ateliers Occitanie", rating:4.9, reviews:54},
    stripe:"parents", created:"2025-02-05"
  },
  {
    slug:"intervention-ecoles-creches",
    title:"Intervention Écoles / Crèches",
    subtitle:"Demi-journée / journée — devis sur mesure",
    level:"Pro", lang:"Français", format:"Présentiel",
    duration:"½j / 1j", area:"Occitanie", price:null, promo:false, bestseller:false,
    ageTag:"Ecoles",
    image:"https://source.unsplash.com/800x450/?school,training",
    imageAlt:"Intervention en établissement scolaire",
    learn:[
      "Sensibilisation collective",
      "Exercices encadrés adaptés à l’âge"
    ],
    curriculum:[{title:"Modalités", lessons:[{t:"Contenu & effectifs", preview:true}]}],
    instructor:{name:"[Ton Nom]", bio:"Formateur secourisme — ateliers Occitanie", rating:5.0, reviews:21},
    stripe:"etablissements", created:"2025-05-01"
  }
];

const FAQ = [
  {q:"Les formations remplacent-elles une certification ?", a:"Non. Ateliers de sensibilisation. En cas d’urgence, appelez 15/112."},
  {q:"Zone d’intervention ?", a:"Ariège & Occitanie (Foix, Pamiers, St-Girons, Toulouse, Carcassonne, Tarbes, Albi…)."},
  {q:"Matériel fourni ?", a:"Oui, selon l’atelier (mannequins, DAE de formation, supports)."},
  {q:"Facture & RC Pro ?", a:"Facture fournie. RC Pro (réf. à compléter)."},
  {q:"Annulations / remboursement ?", a:"Conditions précisées dans les CGV (placeholders)."}
];

const TESTIMONIALS = [
  {name:"Camille (parent)", text:"Clair, rassurant et concret. On repart avec des réflexes utiles !", rating:5},
  {name:"Crèche Les P’tits Loups", text:"Animation adaptée aux tout-petits, très pro.", rating:5},
  {name:"École Jean Jaurès", text:"Pédagogie au top, les enseignants recommandent.", rating:5}
];

const AREAS = ["Ariège","Haute-Garonne","Aude","Hautes-Pyrénées","Tarn"];

//////////////////////////////
// Utils
//////////////////////////////
const $ = (sel, root=document)=>root.querySelector(sel);
const $$ = (sel, root=document)=>Array.from(root.querySelectorAll(sel));
const fmtPrice = (n)=> n==null ? "Sur devis" : Intl.NumberFormat('fr-FR',{style:'currency', currency:'EUR'}).format(n);
const applyPromo = (n)=> Math.round(n*0.9);
const slugToCourse = (slug)=> COURSES.find(c=>c.slug===slug);

//////////////////////////////
// ImageHelper — fallback auto (Picsum) + no-referrer
//////////////////////////////
const ImageHelper = (()=> {
  const FALLBACKS = {
    hero: (alt)=> `https://picsum.photos/seed/${encodeURIComponent(alt)}/800/600`,
    card: (alt)=> `https://picsum.photos/seed/${encodeURIComponent(alt)}/800/450`,
    res:  (alt)=> `https://picsum.photos/seed/${encodeURIComponent(alt)}/800/450`
  };
  function enhance(root=document){
    $$('img', root).forEach(img=>{
      if(!img.hasAttribute('referrerpolicy')) img.setAttribute('referrerpolicy','no-referrer');
      img.decoding = 'async';
    });
    $$('img[data-fallback]', root).forEach(img=>{
      img.addEventListener('error', ()=>{
        const kind = img.dataset.fallback || 'card';
        const alt = img.getAttribute('alt') || 'image';
        img.src = FALLBACKS[kind] ? FALLBACKS[kind](alt) : FALLBACKS.card(alt);
      }, {once:true});
    });
  }
  return {enhance};
})();

//////////////////////////////
// Storage
//////////////////////////////
const Storage = (()=> {
  const get = (k, d=null)=> {
    try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
  };
  const set = (k, v)=> localStorage.setItem(k, JSON.stringify(v));
  return {get,set};
})();

//////////////////////////////
// Toast
//////////////////////////////
const Toast = (()=> {
  const el = ()=> $('#toast');
  const show = (msg)=> {
    const t = el();
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(()=>t.classList.remove('show'), 2200);
  };
  return {show};
})();

//////////////////////////////
// Theme
//////////////////////////////
const Theme = (()=> {
  const key = 'theme';
  const init = ()=>{
    const saved = Storage.get(key);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    $('#year').textContent = new Date().getFullYear();
    $('#themeToggle').addEventListener('click', toggle);
    set(saved ?? (prefersDark ? 'dark':'light'));
  };
  const set = (mode)=> { $('.app').dataset.theme = mode; Storage.set(key, mode); };
  const toggle = ()=> set($('.app').dataset.theme === 'dark' ? 'light' : 'dark');
  return {init,set,toggle};
})();

//////////////////////////////
// RGPD
//////////////////////////////
const RGPD = (()=> {
  const key = 'cookies';
  const banner = ()=> $('#cookieBanner');
  const state = ()=> Storage.get(key, {analytics:false, decided:false});
  const save = (s)=> Storage.set(key, s);
  const init = ()=>{
    const s = state();
    if(!s.decided){ banner().hidden = false; }
    $('#ckAccept').addEventListener('click', ()=>{ save({analytics:true, decided:true}); banner().hidden = true; Toast.show('Préférences enregistrées'); });
    $('#ckSave').addEventListener('click', ()=>{ save({analytics:$('#ckAnalytics').checked, decided:true}); banner().hidden = true; Toast.show('Préférences enregistrées'); });
  };
  const analytics = (event, payload={})=>{
    const s = state();
    if(s.analytics){ console.log('[analytics]', event, payload); }
  };
  return {init, analytics};
})();

//////////////////////////////
// Router (hash)
//////////////////////////////
const Router = (()=> {
  const routes = {
    '/home': renderHome,
    '/courses': renderCourses,
    '/course': renderCourseDetail,
    '/calendar': renderCalendar,
    '/about': renderAbout,
    '/resources': renderResources,
    '/contact': renderContact,
    '/legal/mentions': renderLegalMentions,
    '/legal/cgv': renderLegalCGV,
    '/legal/confidentialite': renderLegalPrivacy,
    '/legal/cookies': renderLegalCookies
  };
  function parseHash(){
    const h = location.hash.slice(1) || '/home';
    const parts = h.split('/').filter(Boolean);
    return {path:'/' + (parts[0]||'home'), param: parts[1] || null, raw:h};
  }
  async function render(){
    const {path, param} = parseHash();
    const view = $('#view');
    view.innerHTML = '<section class="loading container" aria-busy="true">Chargement…</section>';
    window.scrollTo({top:0, behavior:'smooth'});
    const fn = routes[path] || renderHome;
    await fn(param);
    document.title = makeTitle(path, param);
    ImageHelper.enhance(view); // s’assure que toutes les images ont fallback/no-referrer
  }
  function makeTitle(path, param){
    switch(path){
      case '/home': return 'Formations de secourisme — Occitanie | FirstAid Kids';
      case '/courses': return 'Toutes les formations | FirstAid Kids';
      case '/course': {
        const c = slugToCourse(param); return c ? `${c.title} — Cours | FirstAid Kids` : 'Cours introuvable | FirstAid Kids';
      }
      case '/calendar': return 'Calendrier & Réservation | FirstAid Kids';
      case '/about': return 'À propos | FirstAid Kids';
      case '/resources': return 'Ressources & Fiches | FirstAid Kids';
      case '/contact': return 'Contact | FirstAid Kids';
      default: return 'FirstAid Kids';
    }
  }
  const init = ()=>{
    window.addEventListener('hashchange', render);
    render();
  };
  return {init};
})();

//////////////////////////////
// Search (header)
//////////////////////////////
const Search = (()=> {
  const form = ()=> $('#globalSearch');
  const input = ()=> $('#searchInput');
  const init = ()=>{
    form().addEventListener('submit', (e)=>{
      e.preventDefault();
      const q = input().value.trim();
      location.hash = '#/courses?q=' + encodeURIComponent(q);
    });
  };
  return {init};
})();

//////////////////////////////
// Filters & Sorting
//////////////////////////////
const Filters = (()=> {
  const key = 'filters';
  const defaultState = {age:[], duration:[], format:[], sort:'popular'};
  const get = ()=> Storage.get(key, defaultState);
  const set = (v)=> Storage.set(key,v);

  function ui(container){
    const s = get();
    container.innerHTML = `
      <div class="chips" role="group" aria-label="Filtres rapides">
        <button type="button" class="chip" data-f="age" data-v="Nourrisson" aria-pressed="${s.age.includes('Nourrisson')}">Nourrisson</button>
        <button type="button" class="chip" data-f="age" data-v="Enfant" aria-pressed="${s.age.includes('Enfant')}">Enfant 1–8 ans</button>
        <button type="button" class="chip" data-f="age" data-v="Parents" aria-pressed="${s.age.includes('Parents')}">Parents</button>
        <button type="button" class="chip" data-f="age" data-v="Ecoles" aria-pressed="${s.age.includes('Ecoles')}">Écoles / Crèches</button>
        <button type="button" class="chip" data-clear="all" aria-pressed="false" title="Réinitialiser les filtres">Réinitialiser</button>
      </div>
      <div class="grid two">
        <label>Format
          <select id="fFormat">
            <option value="">Tous</option>
            <option>Présentiel</option>
          </select>
        </label>
        <label>Trier par
          <select id="fSort">
            <option value="popular" ${s.sort==='popular'?'selected':''}>Populaire</option>
            <option value="priceAsc" ${s.sort==='priceAsc'?'selected':''}>Prix croissant</option>
            <option value="priceDesc" ${s.sort==='priceDesc'?'selected':''}>Prix décroissant</option>
            <option value="new" ${s.sort==='new'?'selected':''}>Nouveautés</option>
          </select>
        </label>
      </div>
    `;
    $('#fFormat', container).value = s.format[0] ?? '';

    container.addEventListener('click', (e)=>{
      const clear = e.target.closest('[data-clear]');
      if(clear){
        const st = {age:[], duration:[], format:[], sort:'popular'};
        set(st); ui(container); Courses.renderList($('#coursesList'), st);
        return;
      }
      const btn = e.target.closest('.chip'); 
      if(!btn || !btn.dataset.f) return;
      const f = btn.dataset.f, v = btn.dataset.v;
      const st = get();
      const arr = new Set(st[f]);
      arr.has(v) ? arr.delete(v) : arr.add(v);
      st[f] = Array.from(arr);
      set(st); ui(container); Courses.renderList($('#coursesList'), st);
    });

    $('#fFormat', container).addEventListener('change', ()=>{
      const st = get(); st.format = ($('#fFormat', container).value? [$('#fFormat', container).value] : []); set(st);
      Courses.renderList($('#coursesList'), st);
    });
    $('#fSort', container).addEventListener('change', (e)=>{
      const st = get(); st.sort = e.target.value; set(st); Courses.renderList($('#coursesList'), st);
    });
  }

  function apply(data, st){
    let out = [...data];
    if(st.age.length) out = out.filter(c=> st.age.includes(c.ageTag));
    if(st.format.length) out = out.filter(c=> st.format.includes(c.format));
    switch(st.sort){
      case 'priceAsc': out.sort((a,b)=>(a.price??9999)-(b.price??9999)); break;
      case 'priceDesc': out.sort((a,b)=>(b.price??0)-(a.price??0)); break;
      case 'new': out.sort((a,b)=> new Date(b.created) - new Date(a.created)); break;
      default: out.sort((a,b)=> (b.bestseller?1:0)-(a.bestseller?1:0) || (b.instructor.rating - a.instructor.rating)); break;
    }
    return out;
  }

  return {ui, apply, get, set};
})();

//////////////////////////////
// Courses list & cards
//////////////////////////////
const Courses = (()=> {
  function card(c){
    const hasPromo = c.promo && typeof c.price === 'number';
    const price = c.price==null ? 'Sur devis' : (hasPromo
      ? `<span class="price"><s>${fmtPrice(c.price)}</s> ${fmtPrice(applyPromo(c.price))}</span>`
      : `<span class="price">${fmtPrice(c.price)}</span>`);
    return `
      <article class="card">
        <a href="#/course/${c.slug}" class="card__media" aria-label="Voir le cours ${c.title}">
          <img src="${c.image}" alt="${c.imageAlt}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback="card"/>
        </a>
        <div class="card__body">
          <h3><a href="#/course/${c.slug}">${c.title}</a></h3>
          <div class="card__meta">
            <span>${c.instructor.name}</span> •
            <span class="stars" aria-label="${c.instructor.rating} sur 5">${'★'.repeat(Math.round(c.instructor.rating))}</span>
            <span>(${c.instructor.reviews})</span>
          </div>
          <div class="card__meta">
            <span>${c.duration}</span> • <span>${c.format}</span> • <span>${c.area}</span>
          </div>
          ${c.bestseller? `<span class="badge">Bestseller</span>`:''}
          ${c.created && new Date(c.created) > new Date('2025-04-15') ? `<span class="badge">Nouveau</span>`:''}
          <div class="card__meta">${price}</div>
        </div>
      </article>
    `;
  }
  function renderList(el, filtersState, query){
    let data = [...COURSES];
    if(query){
      const q = query.toLowerCase();
      data = data.filter(c=> (c.title + c.subtitle + c.learn.join(' ')).toLowerCase().includes(q));
    }
    data = Filters.apply(data, filtersState ?? Filters.get());
    el.innerHTML = data.map(card).join('') || `<p>Aucun cours ne correspond à votre recherche.</p>`;
  }
  return {renderList};
})();

//////////////////////////////
// Course page
//////////////////////////////
const CoursePage = (()=> {
  function renderAcc(c){
    return `
      <div class="accordion" role="region" aria-label="Programme du cours">
        ${c.curriculum.map((sec,i)=> `
          <div class="acc-item">
            <button class="acc-header" aria-expanded="${i===0?'true':'false'}" aria-controls="p${i}" id="h${i}">
              <span>${sec.title}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>
            </button>
            <div class="acc-panel" id="p${i}" role="region" aria-labelledby="h${i}" ${i===0?'':'hidden'}>
              <ul>
                ${sec.lessons.map(l=> `<li>${l.t} ${l.lock? `<span class="lock"><svg width="14" height="14" viewBox="0 0 24 24"><path d="M6 10V8a6 6 0 1 1 12 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1zm2 0h8V8a4 4 0 0 0-8 0v2z"/></svg> Contenu réservé</span>`: l.preview?'<em>(Aperçu)</em>':''}</li>`).join('')}
              </ul>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }
  function buyCard(c){
    const hasPromo = c.promo && typeof c.price==='number';
    const showPromo = hasPromo ? `<p class="kpi">Code local <strong>OCCITANIE10</strong> appliqué au checkout réel (affichage -10% ici).</p>` : '';
    const priceHtml = c.price==null ? `<p class="price">Sur devis</p>` :
      (hasPromo ? `<p class="price"><s>${fmtPrice(c.price)}</s> ${fmtPrice(applyPromo(c.price))}</p>` :
                  `<p class="price">${fmtPrice(c.price)}</p>`);
    const stripe = STRIPE[c.stripe];
    return `
      <aside class="buy-card" aria-label="Carte d’achat">
        ${priceHtml}
        <div class="stack">
          ${stripe? `<a class="btn" href="${stripe}" target="_blank" rel="noopener" data-analytics="start_checkout">Acheter</a>`:''}
          <a class="btn-outline" href="#/calendar" data-analytics="lead_calendly">Prendre RDV</a>
          <p class="kpi">Satisfait ou remboursé (conditions en CGV).</p>
          ${showPromo}
        </div>
      </aside>
    `;
  }
  function render(c){
    return `
      <section class="container course-hero">
        <div>
          <h1>${c.title}</h1>
          <p>${c.subtitle}</p>
          <div class="kpi">
            <span class="stars" aria-label="${c.instructor.rating} sur 5">${'★'.repeat(Math.round(c.instructor.rating))}</span>
            <span>(${c.instructor.reviews} avis)</span> •
            <span>${c.duration}</span> • <span>${c.format}</span> • <span>${c.area}</span>
          </div>
          <section class="learn" aria-label="Ce que vous apprendrez">
            <h3>Ce que vous apprendrez</h3>
            <ul>${c.learn.map(x=>`<li>${x}</li>`).join('')}</ul>
          </section>

          <h3>Programme (Curriculum)</h3>
          ${renderAcc(c)}

          <h3>À propos de l’instructeur</h3>
          <p><strong>${c.instructor.name}</strong> — ${c.instructor.bio}</p>

          <h3>Avis</h3>
          <ul>
            ${TESTIMONIALS.map(t=> `<li><span class="stars" aria-label="${t.rating} sur 5">${'★'.repeat(t.rating)}</span> — <em>${t.name}</em> : ${t.text}</li>`).join('')}
          </ul>

          <h3>FAQ</h3>
          <dl>
            ${FAQ.map(f=> `<dt><strong>${f.q}</strong></dt><dd>${f.a}</dd>`).join('')}
          </dl>
        </div>
        ${buyCard(c)}
      </section>
    `;
  }
  return {render};
})();

//////////////////////////////
// Views
//////////////////////////////
function renderHome(){
  const view = $('#view');
  view.innerHTML = `
    <section class="container hero">
      <div class="hero__copy">
        <h1>Formations de secourisme pour enfants & nourrissons — Occitanie</h1>
        <p>Des ateliers <strong>pédagogiques et rassurants</strong> pour parents, écoles, crèches et clubs. Présentiel en Ariège & Occitanie.</p>
        <div class="hero__actions">
          <a class="btn" href="#/courses">Voir les formations</a>
          <a class="btn-outline" href="#/calendar">Prendre un rendez-vous</a>
          <a class="btn-outline" href="#/courses">Acheter en ligne</a>
        </div>
        <div class="chips" style="margin-top:.75rem">
          <a class="chip" href="#/courses?tag=Nourrisson">Nourrisson</a>
          <a class="chip" href="#/courses?tag=Enfant">Enfant 1–8 ans</a>
          <a class="chip" href="#/courses?tag=Parents">Parents</a>
          <a class="chip" href="#/courses?tag=Ecoles">Écoles / Crèches</a>
        </div>
        <div class="trustbar" aria-label="Ils nous font confiance">
          <div class="logo" aria-hidden="true"></div><div class="logo"></div><div class="logo"></div><div class="logo"></div>
        </div>
      </div>
      <div class="hero__visual">
        <figure class="hero__imgwrap">
          <img
            src="https://source.unsplash.com/800x600/?first-aid,baby"
            alt="Atelier de sensibilisation aux gestes de premiers secours pour nourrissons"
            loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback="hero" />
        </figure>
      </div>
    </section>

    <section class="container" style="margin-top:1rem">
      <header class="grid two" style="align-items:end">
        <h2>Formations populaires</h2>
        <div id="filters"></div>
      </header>
      <div id="coursesList" class="grid-courses"></div>
    </section>

    <section class="container" style="margin-top:1rem">
      <aside class="text-legal">
        <strong>Rappel urgence :</strong> en cas de doute vital, appelez le <strong>15</strong> ou le <strong>112</strong>.
      </aside>
    </section>
  `;

  // Normalisation tag → filtre
  const url = new URL(location.href);
  const tagParam = url.hash.includes('?tag=') ? decodeURIComponent(url.hash.split('?tag=')[1]) : null;
  const normalizeTag = t => ({'Nourrisson':'Nourrisson','Enfant':'Enfant','Parents':'Parents','Ecoles':'Ecoles'}[t] || null);
  const tag = normalizeTag(tagParam);
  const st = Filters.get();
  if(tag && (st.age.length===0 || !st.age.includes(tag))){
    st.age = [tag]; Filters.set(st);
  }

  Filters.ui($('#filters'));
  Courses.renderList($('#coursesList'), Filters.get());
}

function renderCourses(){
  const view = $('#view');
  const params = new URLSearchParams((location.hash.split('?')[1]||''));
  const q = params.get('q');
  view.innerHTML = `
    <section class="container">
      <header class="grid two" style="align-items:end">
        <div>
          <h1>Toutes les formations</h1>
          ${q? `<p>Résultats pour « ${q} »</p>`:''}
        </div>
        <div id="filters"></div>
      </header>
      <div id="coursesList" class="grid-courses"></div>
    </section>
  `;
  Filters.ui($('#filters'));
 Courses.renderList($('#coursesList'), Filters.get(), q);

}

function renderCourseDetail(slug){
  const c = slugToCourse(slug);
  const view = $('#view');
  if(!c){ view.innerHTML = `<section class="container"><h1>Cours introuvable</h1></section>`; return; }
  view.innerHTML = CoursePage.render(c);

  // Accordéons ARIA
  $$('.acc-header', view).forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const expanded = btn.getAttribute('aria-expanded')==='true';
      btn.setAttribute('aria-expanded', String(!expanded));
      const panel = btn.parentElement.querySelector('.acc-panel');
      panel.hidden = expanded;
    });
  });

  // Tracking CTAs
  $$('[data-analytics]', view).forEach(a=>{
    a.addEventListener('click', ()=> RGPD.analytics(a.dataset.analytics, {course:c.slug}));
  });

  Schema.injectCourse(c);
}

function renderCalendar(){
  const view = $('#view');
  view.innerHTML = `
    <section class="container calendar">
      <h1>Calendrier & Réservation</h1>
      <iframe title="Calendly" src="${CALENDLY_URL}" loading="lazy"></iframe>
      <div class="actions">
        <button class="btn" data-open="devisModal">Intervenir dans mon établissement (devis)</button>
      </div>
    </section>
  `;
  RGPD.analytics('lead_calendly_open');
}

function renderAbout(){
  const view = $('#view');
  view.innerHTML = `
    <section class="container">
      <h1>À propos</h1>
      <p>Parcours, diplômes/certifications <em>(placeholders)</em>, RC Pro (réf.) et photos d’ateliers.</p>
      <ul>
        <li>Diplômes : PSC1 / PSE1 / PSE2 (à adapter)</li>
        <li>Expérience : interventions écoles, crèches, clubs</li>
        <li>Zones : ${AREAS.join(', ')}</li>
      </ul>
      <h2>Témoignages</h2>
      <ul>${TESTIMONIALS.map(t=> `<li>« ${t.text} » — <em>${t.name}</em></li>`).join('')}</ul>
    </section>
  `;
}

function renderResources(){
  const view = $('#view');
  view.innerHTML = `
    <section class="container">
      <h1>Ressources</h1>
      <p>Mini-blog et fiches « révision rapide » imprimables. Sources officielles : Croix-Rouge, Protection Civile, ERC/ILCOR, SAMU (placeholders).</p>
      <div class="grid two">
        <article class="card">
          <div class="card__media">
            <img src="https://source.unsplash.com/800x450/?defibrillator" alt="Défibrillateur de formation" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback="res">
          </div>
          <div class="card__body">
            <h3>Fiche mémo — Réflexes d’alerte</h3>
            <p>Checklist simple (imprimable).</p>
            <button class="btn-outline" onclick="window.print()">Imprimer</button>
          </div>
        </article>
        <article class="card">
          <div class="card__media">
            <img src="https://source.unsplash.com/800x450/?first-aid" alt="Trousse de secours" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback="res">
          </div>
          <div class="card__body">
            <h3>Article — Prévenir l’étouffement</h3>
            <p>Conseils de prévention (vue d’ensemble).</p>
            <a class="btn" href="#/contact">Nous contacter</a>
          </div>
        </article>
      </div>
      <h2>Sources officielles (placeholders)</h2>
      <ul>
        <li><a href="#">Croix-Rouge</a></li>
        <li><a href="#">Protection Civile</a></li>
        <li><a href="#">ERC / ILCOR</a></li>
        <li><a href="#">SAMU</a></li>
      </ul>
    </section>
  `;
  Schema.injectFAQ(FAQ);
}

function renderContact(){
  const view = $('#view');
  view.innerHTML = `
    <section class="container">
      <h1>Contact</h1>
      <form id="contactForm" class="grid two" aria-label="Formulaire de contact">
        <label>Nom<input name="name" required></label>
        <label>Email<input name="email" type="email" required></label>
        <label>Téléphone<input name="tel" type="tel"></label>
        <label>Structure (facultatif)<input name="org"></label>
        <label>Ville<input name="city" required></label>
        <label class="grid-2">Message<textarea name="msg" rows="4" required></textarea></label>
        <div class="actions grid-2">
          <button class="btn-outline" type="reset">Effacer</button>
          <button class="btn" type="submit">Envoyer</button>
        </div>
      </form>
      <div class="chips" style="margin-top:1rem">
        <a class="chip" href="https://wa.me/33600000000" target="_blank" rel="noopener" aria-label="WhatsApp">WhatsApp</a>
        <a class="chip" href="tel:+33600000000">Appeler</a>
      </div>
    </section>
  `;
  $('#contactForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const f = new FormData(e.target);
    const subject = encodeURIComponent('Demande d’informations — FirstAid Kids');
    const body = encodeURIComponent(
`Nom: ${f.get('name')}
Email: ${f.get('email')}
Téléphone: ${f.get('tel')||'-'}
Structure: ${f.get('org')||'-'}
Ville: ${f.get('city')}
Message:
${f.get('msg')}`);
    location.href = `mailto:contact@firstaidkids.fr?subject=${subject}&body=${body}`;
    Toast.show('Message prêt dans votre messagerie.');
    RGPD.analytics('lead_contact');
  });
}

function renderLegalMentions(){ $('#view').innerHTML = `<section class="container"><h1>Mentions légales</h1><p>Placeholders.</p></section>`; }
function renderLegalCGV(){ $('#view').innerHTML = `<section class="container"><h1>Conditions Générales de Vente</h1><p>Placeholders.</p></section>`; }
function renderLegalPrivacy(){ $('#view').innerHTML = `<section class="container"><h1>Politique de confidentialité</h1><p>Placeholders.</p></section>`; }
function renderLegalCookies(){ $('#view').innerHTML = `<section class="container"><h1>Cookies</h1><p>Placeholders.</p></section>`; }

//////////////////////////////
// Forms & Modals & Devis
//////////////////////////////
(function initForms(){
  // Newsletter
  $('#newsletterForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const email = $('#nlEmail').value.trim();
    if(!email) return;
    const list = Storage.get('newsletter', []);
    if(!list.includes(email)){ list.push(email); Storage.set('newsletter', list); }
    Toast.show('Merci ! Vous êtes inscrit(e).');
    const subject = encodeURIComponent('Inscription newsletter');
    const body = encodeURIComponent(`Merci de m’inscrire à la newsletter : ${email}`);
    window.open(`mailto:contact@firstaidkids.fr?subject=${subject}&body=${body}`, '_blank');
  });

  // Menu catégories
  const catBtn = $('#btnCategories');
  const catMenu = $('#catMenu');
  catBtn.addEventListener('click', ()=>{
    const open = catBtn.getAttribute('aria-expanded')==='true';
    catBtn.setAttribute('aria-expanded', String(!open));
    catMenu.hidden = open;
  });
  document.addEventListener('click', (e)=>{
    if(!catMenu.contains(e.target) && e.target !== catBtn){
      catBtn.setAttribute('aria-expanded','false'); catMenu.hidden = true;
    }
  });

  // Modals open/close
  document.addEventListener('click', (e)=>{
    const openBtn = e.target.closest('[data-open]');
    if(openBtn){ openModal(openBtn.dataset.open); }
    if(e.target.matches('[data-close]')){ closeModal(e.target.closest('.modal').id); }
  });
  document.addEventListener('keydown', (e)=>{
    if(e.key==='Escape'){ $$('.modal').filter(m=>!m.hidden).forEach(m=>closeModal(m.id)); }
  });

  function openModal(id){
    const m = document.getElementById(id);
    m.hidden = false;
    const focusables = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', m);
    const first = focusables[0], last = focusables[focusables.length-1];
    first && first.focus();
    m.addEventListener('keydown', trap);
    function trap(e){
      if(e.key!=='Tab') return;
      if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
    }
  }
  function closeModal(id){ document.getElementById(id).hidden = true; }

  // Devis form
  $('#devisForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const f = new FormData(e.target);
    const recap =
`Demande de devis — Intervention établissement
Établissement : ${f.get('org')}
Ville : ${f.get('city')}
Contact : ${f.get('name')}
Email : ${f.get('email')}
Besoins : ${f.get('msg')||'-'}`;
    const file = new Blob([recap], {type:'text/plain'});
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url; a.download = 'demande-devis.txt'; a.click();
    URL.revokeObjectURL(url);

    const subject = encodeURIComponent('Demande de devis — Intervention établissement');
    const body = encodeURIComponent(recap);
    location.href = `mailto:contact@firstaidkids.fr?subject=${subject}&body=${body}`;
    Toast.show('Récap téléchargé & email prêt.');
    closeModal('devisModal');
    RGPD.analytics('lead_devis', {city:f.get('city')});
  });

  // Header demo forms
  $('#loginForm').addEventListener('submit', e=>{ e.preventDefault(); Toast.show('Connexion simulée.'); });
  $('#signupForm').addEventListener('submit', e=>{ e.preventDefault(); Toast.show('Compte créé (simulation).'); });
})();

//////////////////////////////
// Schema.org JSON-LD
//////////////////////////////
const Schema = (()=> {
  const inject = (obj)=>{
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(obj);
    document.head.appendChild(s);
  };
  const org = ()=>{
    inject({
      "@context":"https://schema.org",
      "@type":"LocalBusiness",
      "name":"FirstAid Kids",
      "description":"Formations de secourisme pour enfants & nourrissons en Occitanie.",
      "address":{"@type":"PostalAddress","streetAddress":"12 rue des Platanes","addressLocality":"Foix","postalCode":"09000","addressCountry":"FR"},
      "areaServed": AREAS,
      "telephone":"+33600000000"
    });
  };
  const courses = ()=> {
    COURSES.forEach(c=>{
      inject({
        "@context":"https://schema.org",
        "@type":"Course",
        "name": c.title,
        "description": c.subtitle,
        "provider":{"@type":"Organization","name":"FirstAid Kids"},
        "inLanguage":"fr-FR"
      });
    });
  };
  const injectCourse = (c)=> {
    inject({
      "@context":"https://schema.org",
      "@type":"Course",
      "name": c.title,
      "description": c.subtitle,
      "provider":{"@type":"Organization","name":"FirstAid Kids"},
      "inLanguage":"fr-FR"
    });
  };
  const injectFAQ = (faq)=> {
    inject({
      "@context":"https://schema.org",
      "@type":"FAQPage",
      "mainEntity": faq.map(f=> ({
        "@type":"Question","name":f.q,"acceptedAnswer":{"@type":"Answer","text":f.a}
      }))
    });
  };
  return {org, courses, injectCourse, injectFAQ};
})();

//////////////////////////////
// Init
//////////////////////////////
function init(){
  Theme.init();
  RGPD.init();
  Search.init();
  Router.init();
  Schema.org();
  Schema.courses();
}
document.addEventListener('DOMContentLoaded', init);