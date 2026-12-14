import {mkdirSync,cpSync} from "node:fs";
mkdirSync("dist",{recursive:true});
for(const path of ["index.html","capabilities.html","insights.html","gallery.html","privacy.html","terms.html","css","js"]) cpSync(path,'dist/'+path,{recursive:true});