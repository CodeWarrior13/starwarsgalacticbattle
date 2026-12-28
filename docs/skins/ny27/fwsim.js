// The fireworks engine itself is in fwsim.txt
module.exports=require('fs').readFileSync(require('path').join(__dirname,'fwsim.txt'),'utf8');
