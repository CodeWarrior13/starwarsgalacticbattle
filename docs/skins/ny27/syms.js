// Three symbols the seven stars can make. All 100 by 100, filled evenodd. st = where the stars sit (7th = the big one), ln = which stars get joined.
const mir=d=>{ // mirror a path drawn with absolute M L C Z on the right half
  return d.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g,(m,x,y)=>`${+(100-+x).toFixed(2)} ${y}`)};
const both=d=>d+mir(d);
const mytho='M50 7C60 7 68 10 73 16C76 20 78 25 78 30C87 28 95 36 95 50C95 66 87 80 73 91C78 80 81 69 80 59C79 52 75 49 71 51C70 57 68 61 65 64C65 73 63 82 59 89L55 94L50 96L45 94L41 89C37 82 35 73 35 64C32 61 30 57 29 51C25 49 21 52 20 59C19 69 22 80 27 91C13 80 5 66 5 50C5 36 13 28 22 30C22 25 24 20 27 16C32 10 40 7 50 7Z'
 +both('M56 45C60 38 68 35 74 37C75 43 71 50 63 52C59 52 56 49 56 45Z')+both('M52 71L57 66L59 78L55 85L52 82Z')
 +'M50 14L52.500 24L51.500 38L50 42L48.500 38L47.500 24Z'+both('M58 14L65 18L67 27L62 30L58 24Z');
const jedi='M50 3L52.200 33L61 25L55.500 36.500L70 39L56 43L65 55L53.500 48L52.800 70H54.500V74H53V95H47V74H45.500V70H47.200L46.500 48L35 55L44 43L30 39L44.500 36.500L39 25L47.800 33Z'
 +both('M57 77C78 74 95 56 94 32C93.500 21 90 13 85 6C87 25 83 40 73 51C67 58 62 62 57 64Z').replace(/Z$/,'Z')
 +both('M57 90C74 90 88 81 95 66C84 76 72 81 57 81Z');
const ring=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 1 0 ${x+r} ${y}A${r} ${r} 0 1 0 ${x-r} ${y}Z`;
const falcon='M33 3L41 5V35H51V5L59 3L70 31C74 33 78 38 80 43L84 42V28L87 21H92L95 28V50L83 55C84 78 67 96 46 96C25 96 9 79 9 59C9 47 14 37 22 31Z'
 +ring(46,61,12)+ring(46,61,8)+ring(46,61,3.6)+ring(26,47,6.5)+ring(26,47,3.2)+'M57 74L66 83L62 87L53 78ZM35 74L26 83L30 87L39 78Z'+'M35 90.500H57L60 87H32Z'+'M62 58L76 55.500V58.500L62 61.500ZM30 58L16 55.500V58.500L30 61.500Z'+'M44.500 36H47.500V46H44.500ZM32 20H38V22H31.400ZM54 20H60L60.600 22H54ZM29.500 28H38V30H28.700ZM54 28H62.500L63.300 30H54Z'+'M87.500 27H91.500V31H87.500Z';
module.exports={mytho:{n:'the Mandalorian mythosaur',t:'Mythosaur',say:'Seven stars make a mythosaur. Somewhere a Mandalorian just looked up.',d:mytho,st:[[27,91],[5,50],[27,16],[73,16],[95,50],[73,91],[50,96]],ln:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0]]},
jedi:{n:'the crest of the Jedi Order',t:'Jedi Order',say:'Seven stars make the crest of the Jedi Order. It has been a while.',d:jedi,st:[[5,66],[15,6],[39,25],[61,25],[85,6],[95,66],[50,3]],ln:[[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[6,3]]},
falcon:{n:'the Millennium Falcon',t:'Millennium Falcon',say:'Seven stars make the Millennium Falcon. It may not look like much.',d:falcon,st:[[33,3],[9,59],[27,90],[65,90],[83,55],[90,22],[46,61]],ln:[[0,1],[1,2],[2,3],[3,4],[4,5],[6,0],[6,2],[6,3],[6,5]]}};
