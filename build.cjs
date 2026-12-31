const path=require('node:path'),fs=require('node:fs');
const cwd=__dirname;
const modules=fs.existsSync(path.join(cwd,"node_modules","esbuild")) ? path.join(cwd,"node_modules"): path.resolve(cwd,"../../globe-tools/node_modules");
require(path.join(modules,"esbuild")).buildSync({entryPoints:[path.join(cwd,"src/main.js")],bundle:true,format:"iife",platform:"browser",target:"es2020",minify:true,nodePaths:[modules],legalComments:"inline",outfile:path.join(cwd,"dist/globe.js")});
console.log('Three.js Plaza de Bansud built');