const jr = async (u, h = {}, o = {}) => { try { const r = await fetch(u, { headers: h, signal: AbortSignal.timeout(40000), ...o }); return [r.status, await r.text(), r.headers.get('access-control-allow-origin')]; } catch (e) { return [0, String(e)]; } };
(async () => {
  const q = 'query S($q:String!){popularTitles(country:TR,first:3,filter:{searchQuery:$q}){edges{node{id objectType content(country:TR,language:"tr"){title fullPath originalReleaseYear}}}}}';
  const u = f => 'https://apis.justwatch.com/graphql?query=' + encodeURIComponent(q) + '&variables=' + encodeURIComponent(JSON.stringify({ q: f }));
  let r = await jr(u('Interstellar')); console.log('SND ham-get', r[0], r[2], r[1].slice(0, 300)); r = await jr('https://r.jina.ai/' + u('Interstellar')); console.log('SND jina-get', r[0], r[1].slice(0, 500).replace(/\s+/g, ' '));
  r = await jr('https://r.jina.ai/' + encodeURIComponent(u('Interstellar'))); console.log('SND jina-get-enc', r[0], r[1].slice(0, 500).replace(/\s+/g, ' '));
  for (const s of ['https://html.duckduckgo.com/html/?q=', 'https://www.bing.com/search?setlang=tr&cc=TR&q=', 'https://search.brave.com/search?q=', 'https://www.startpage.com/do/search?q=']) for (const f of ['Interstellar', 'Dune 2021']) { r = await jr('https://r.jina.ai/' + s + encodeURIComponent(`justwatch.com/tr/film ${f}`)); console.log('SND ara', s.slice(8, 30), f, r[0], r[1].length, [...new Set([...decodeURIComponent(r[1].replace(/%(?![0-9a-f]{2})/gi, '')).matchAll(/justwatch\.com\/tr\/(?:film|dizi)\/[a-z0-9-]+/g)].map(x => x[0]))].slice(0, 5).join(' '), r[1].length < 900 ? r[1].slice(0, 200).replace(/\s+/g, ' ') : ''); }
  for (const x of ['dune-col-gezegeni', 'dune-part-one', 'yuzuklerin-efendisi-yuzuk-kardesligi', 'eskiya', 'baslangic', 'inception', 'babam-ve-oglum']) { r = await jr('https://www.justwatch.com/tr/film/' + x); console.log('SND ham', x, r[0]); }
  process.exit(0);
})();
