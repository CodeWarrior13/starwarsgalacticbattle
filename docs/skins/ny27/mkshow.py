# show13.js + score.json -> show6.json (the show), from the untouched copy in bak13
import json
P=json.load(open('show6.json')); s=P['show']; new=open('show13.js').read().replace('__SCORE__',open('score.json').read()).rstrip('\n')
a=s.index('// The January 7 show, composed'); b=s.index('const cx=g('); P['show']=s[:a]+new+'\n'+s[b:]; json.dump(P,open('show6.json','w'))
