const fs = require("node:fs");
const path = require("node:path");
const dist = path.join(__dirname,"dist");
const output = path.resolve(__dirname, "copies");
fs.mkdirSync(output,{recursive:true});
const read = file => fs.readFileSync(path.join(dist, file),"utf8");
const fileData = p => {
  const mime = {".jpg":"image/jpeg",".png":"image/png",".woff2":"font/woff2",".svg":"image/svg+xml",".webp":"image/webp"}[path.extname(p)];
  return "data:" + mime + ";base64," + fs.readFileSync(path.join(dist,p)).toString("base64");
};
const escape = s=>s.replaceAll("<","\\u003c");
const personal = read("personalize.js");
const story = JSON.parse(personal.slice(personal.indexOf("{"),personal.lastIndexOf("}")+1));
if(story.photo&&!story.photo.startsWith("data:"))story.photo=fileData(story.photo);
const mark = "/*YOUR_STORY*/";
const css = (read("midnight.css")+"\n"+read("globe.css")+"\n"+read("surprises.css")).replaceAll(/assets\/[\w.-]+\.(?:webp|woff2)/g, fileData);
const licenses = ["caveat","dm-sans","cormorant-garamond","three","dm-serif"].map(f=>read("assets/"+f+"-license.txt")).join("\n\n").replaceAll("--","—");
const standalone = read("index.html")
  .replace('  <link rel="icon"', '  <!-- Edit your personal details below, or open Personalize Plaza de Bansud.html to create a copy. -->\n  <script>\nwindow.OUR_STORY = '+mark+';\n  </script>\n  <link rel="icon"')
  .replace('assets/star.svg',fileData("assets/star.svg"))
  .replace(/  <link rel="stylesheet"[\s\S]*?<\/head>/,()=>'  <style>\n'+css+'\n  </style>\n</head>')
  .replace("</body>",()=>'<script>\n'+read("sky.js")+'\n'+read("surprises.js")+'\n'+read("pairs.js")+'\n'+read("game.js")+'\n'+read("globe.js")+'\n</script>\n<!-- Three.js and typeface licenses\n'+licenses+'\n-->\n</body>');
const ready = standalone.replace(mark,()=>escape(JSON.stringify(story,null,2)));
fs.writeFileSync(path.join(output,'Plaza de Bansud 2027.html'),ready);
const file=path.join(__dirname,"editor-letter.html");
if(fs.existsSync(file)) {
  const editor=fs.readFileSync(file,"utf8")
    .replace("/*STORY*/",()=>escape(JSON.stringify(story)))
    .replace("/*GAME*/",()=>escape(JSON.stringify(standalone)))
    .replace("/*FONTS*/",()=>css.split(":root")[0])
    .replaceAll("assets/still.webp",fileData("assets/still.webp"))
    .replaceAll("assets/star.svg",fileData("assets/star.svg"));
  fs.writeFileSync(path.join(output,"Personalize Plaza de Bansud.html"),editor);
}
console.log("Standalone size:", Buffer.byteLength(ready));
