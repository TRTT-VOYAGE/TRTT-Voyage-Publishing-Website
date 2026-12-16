const fs = require('fs');
const path = require('path');
const root = __dirname;
const dist = path.join(root, 'dist');
const PUBLIC_EXTENSIONS = new Set(['.html','.css','.js','.mjs','.svg','.png','.jpg','.jpeg','.webp','.gif','.ico','.woff','.woff2','.ttf','.otf','.xml','.webmanifest']);
const PUBLIC_JSON_FILES = new Set(['affiliate-services.json','manifest.json','blog-control.json','public-spider-web.json']);
const PUBLIC_TEXT_FILES = new Set(['robots.txt','sitemap.txt']);
const PRIVATE_FILES = new Set(['build.js']);
// Draft workspaces must never enter the root static build, even when they contain public file extensions.
const IGNORED_DIRECTORIES = new Set(['.git','.github','api','dist','drafts','editorial-drafts','node_modules','tests','scripts','__pycache__','.venv','venv','logs','private','data']);
if(fs.existsSync(dist))fs.rmSync(dist,{recursive:true,force:true});
fs.mkdirSync(dist,{recursive:true});
function isPublicAsset(filePath){const filename=path.basename(filePath).toLowerCase();if(PRIVATE_FILES.has(filename))return false;if(PUBLIC_JSON_FILES.has(filename)||PUBLIC_TEXT_FILES.has(filename))return true;return PUBLIC_EXTENSIONS.has(path.extname(filename));}
function copyRecursive(src,dest){const stat=fs.statSync(src);if(stat.isDirectory()){if(IGNORED_DIRECTORIES.has(path.basename(src).toLowerCase()))return;if(!fs.existsSync(dest))fs.mkdirSync(dest,{recursive:true});fs.readdirSync(src).forEach(child=>copyRecursive(path.join(src,child),path.join(dest,child)));return;}if(!isPublicAsset(src))return;const parent=path.dirname(dest);if(!fs.existsSync(parent))fs.mkdirSync(parent,{recursive:true});fs.copyFileSync(src,dest);}
fs.readdirSync(root).forEach(file=>{if(IGNORED_DIRECTORIES.has(file.toLowerCase()))return;copyRecursive(path.join(root,file),path.join(dist,file));});
function listHtml(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{const full=path.join(dir,entry.name);return entry.isDirectory()?listHtml(full):entry.isFile()&&entry.name.toLowerCase().endsWith('.html')?[full]:[];});}
const networkScriptTag='<script src="/trtt-owned-navigation.js" defer></script>';
for(const file of listHtml(dist)){
  let page=fs.readFileSync(file,'utf8');
  if(!page.includes('trtt-owned-navigation.js')){
    const close=page.toLowerCase().lastIndexOf('</body>');
    page=close>=0?page.slice(0,close)+networkScriptTag+'\n'+page.slice(close):page+'\n'+networkScriptTag;
    fs.writeFileSync(file,page,'utf8');
  }
}
const builtIndex=path.join(dist,'index.html');
if(!fs.existsSync(builtIndex))throw new Error('Build failed: dist/index.html was not created.');
for (const draftDirectory of ['drafts','editorial-drafts']) {
  if (fs.existsSync(path.join(dist, draftDirectory))) {
    throw new Error('Build failed: unpublished draft directory entered public output: ' + draftDirectory);
  }
}
const html=fs.readFileSync(builtIndex,'utf8');
for(const [needle,message] of [['TRTT','brand missing'],['VOYAGE','TRTT Voyage branding missing'],['787950 LOCKED','marker missing'],['https://trttvoyage.vercel.app','Travel Tools link missing'],['Private Vault is intentionally excluded from the public GitHub Pages build.','public vault exclusion notice missing'],['hero-flight.svg','hero plane-and-city artwork missing']])if(!html.includes(needle))throw new Error('Build failed: '+message+'.');
console.log('Build verified: TRTT Voyage homepage, marker and public assets are present.');
console.log('Build verified: unpublished draft directories are excluded.');
