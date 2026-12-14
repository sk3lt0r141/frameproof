// Run with Node.js from the project folder to make a portable HTML file.
const fs = require('node:fs');
const {createHash} = require('node:crypto');
let html = fs.readFileSync('index.html','utf8');
const hashes = [];
for(const name of ['geometry.js','app.js']){
  const code = '\n'+fs.readFileSync(name,'utf8').replace(/\r\n?/g,'\n')+'\n';
  const digest = createHash('sha256').update(code).digest('base64');
  hashes.push("'sha256-"+digest+"'");
  html = html.replace('<script src="'+name+'"></script>',()=>'<script>'+code+'</script>');
}
html = html.replace("script-src 'self'",'script-src '+hashes.join(' '));
fs.writeFileSync('Frameproof.html',html);
