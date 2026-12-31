// Run node scripts/generate-routes.mjs after changing templates or project slugs.
// GitHub Pages serves each directory directly, including on refresh.
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
const read = file => readFileSync(file, 'utf8');
// Give changed styles and scripts new URLs, including on a warm browser cache.
const versions = new Map();
function versionAssets(html) {
  return html.replace(/((?:href|src)="\/)((?:css|js)\/[\w.-]+\.(?:css|js))(?:\?v=[\w.-]+)?"/g,
    (_, prefix, file) => {
      if (!versions.has(file)) {
        const digest = createHash('sha256').update(readFileSync(file)).digest('hex');
        versions.set(file,digest.slice(0,12));
      }
      return `${prefix}${file}?v=${versions.get(file)}"`;
    });
}
for (const file of ['index.html','journal/index.html','project.html','projects.html','recruiter.html','resume.html']) {
  const html = read(file);
  const updated = versionAssets(html);
  if (html !== updated) writeFileSync(file,updated);
}
const origin = 'https://advaitrege.design';
const paths = ['/', '/journal/'];
const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function emit(path, html) {
  paths.push(path);
  const dir = path.slice(1);
  mkdirSync(dir, {recursive:true});
  writeFileSync(dir+'index.html', html);
}
for (const [path,file] of [['/work/','projects.html'],['/recruiter/','recruiter.html'],['/resume/','resume.html']]) {
  emit(path,read(file));
}
const template = read('project.html');
for (const p of JSON.parse(read('data/site.json')).projects) {
  if (!/^[a-z0-9-]+$/.test(p.id)) throw Error('Invalid project slug');
  const path = '/work/'+p.id+'/';
  const title = escape(p.title)+' | Advait Rege';
  emit(path,template.replace(/<title>.*?<\/title>/,`<title>${title}</title>
  <link rel="canonical" href="${origin}${path}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${escape(p.tagline)}">
  <meta property="og:image" content="${origin}/${escape(p.cover)}">
  <meta property="og:url" content="${origin}${path}">`));
}
writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  paths.map(path=>'  <url><loc>'+origin+path+'</loc></url>').join('\n')+'\n</urlset>\n');

// Keep the initial journal HTML and the Studio runtime on the same renderer.
import '../js/journal-data.js';
const {journal} = JSON.parse(read('data/site.json'));
for (const [file,archive] of [['index.html',false],['journal/index.html',true]]) {
  const entries = journal.slice(0,archive ? journal.length : 3)
    .map(j=>globalThis.journalEntry(j,archive,escape)).join('\n');
  writeFileSync(file,read(file).replace(/<!-- notes -->[\s\S]*?<!-- \/notes -->/,
    () => `<!-- notes -->\n${entries}\n<!-- /notes -->`));
}
