// Les textes FR et EN doivent avoir les mêmes clés et les mêmes {variables} ; choix de la langue.
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../i18n.js'), 'utf8');
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('ÉCHEC', m); } };
function load({ search = '', saved = null, languages = ['fr-FR'] }) {
  const store = saved ? { 'tripbook-lang': saved } : {};
  const ctx = { URL, URLSearchParams, location: { search, href: 'https://x.test/' + search }, navigator: { languages, language: languages[0] },
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } },
    history: { state: null, replaceState(_, __, u) { ctx.newUrl = String(u); } },
    document: { documentElement: {}, querySelectorAll: () => [], title: '' } };
  vm.createContext(ctx);
  vm.runInContext(src + ';globalThis.api={I18N,setLang,get cur(){return currentLang},get pref(){return langPref}}', ctx);
  return { api: ctx.api, store, ctx };
}
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, p + k + '.') : [[p + k, v]]));
const { I18N } = load({}).api, fr = new Map(flat(I18N.fr)), en = new Map(flat(I18N.en));
for (const k of fr.keys()) ok(en.has(k), 'manque en anglais : ' + k);
for (const k of en.keys()) ok(fr.has(k), 'manque en français : ' + k);
const vars = s => (String(s).match(/\{\w+\}/g) || []).sort().join();
for (const [k, v] of fr) if (en.has(k)) ok(vars(v) === vars(en.get(k)), 'variables différentes : ' + k);
const cur = o => load(o).api.cur;
ok(cur({ languages: ['fr-CA'] }) === 'fr', 'appareil français');
ok(cur({ languages: ['en-SG'] }) === 'en', 'appareil anglais');
ok(cur({ languages: ['de-DE', 'fr-FR', 'en-US'] }) === 'fr', 'deuxième langue connue');
ok(cur({ languages: ['ja-JP'] }) === 'en', 'langue inconnue : anglais');
ok(cur({ saved: 'en' }) === 'en', 'choix gardé');
ok(cur({ saved: 'en', search: '?lang=fr' }) === 'fr', '?lang= force');
const x = load({ search: '?demo&lang=fr' }); x.api.setLang('en');
ok(x.api.cur === 'en' && x.store['tripbook-lang'] === 'en' && !/lang=/.test(x.ctx.newUrl) && /demo/.test(x.ctx.newUrl), 'choix dans le menu');
x.api.setLang('auto'); ok(x.api.pref === 'auto' && x.api.cur === 'fr' && !('tripbook-lang' in x.store), 'retour automatique');
console.log(bad ? bad + ' échec(s)' : 'i18n ok, ' + fr.size + ' textes');
process.exit(bad ? 1 : 0);
