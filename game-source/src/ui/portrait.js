// Web portraits are loaded on demand. The inline SVG is also the fallback
// for offline play, slow downloads and unsupported WebP decoders.
const portraitPages=[
 ['__PORTRAIT_0__',3,2,['林溪','周遥','许棠','阿杰','小v','陆扬']],
 ['__PORTRAIT_1__',3,3,['阿源','阿乐','校队队长','舍','丁真','分志','子轩','小程','柏言']],
 ['__PORTRAIT_2__',3,3,['小晴','晓雨','小冉','阿澄','嘉琪','梓欣','雨桐','小林','阿昕']],
 ['__PORTRAIT_4__',3,2,['文浩','小满','男教师','女教师','锋哥','娜']],
 ['__PORTRAIT_5__',1,1,['国柱']]
];
function schoolPortrait(name,mood='normal'){
 if(name==='大哥')return '<span class="friendPhoto"><img src="__PORTRAIT_3__" alt="大哥" draggable="false"><strong>高三（10）班　·　大哥</strong></span>';
 const page=portraitPages.find(p=>p[3].includes(name));
 const fallback=portraitSketch(name,mood);
 if(!page)return fallback;
 const [url,cols,rows,names]=page,n=names.indexOf(name),x=n%cols,y=Math.floor(n/cols);
 const style='width:'+cols*100+'%;height:'+rows*100+'%;left:-'+x*100+'%;top:-'+y*100+'%;transform-origin:'+((x+.5)*100/cols)+'% '+((y+.5)*100/rows)+'%;transform:scale(1.024)';
 return '<span class="classPrint" aria-hidden="true">'+fallback+'<span class="inkPortrait"><img alt="" draggable="false" style="'+style+'" onload="this.closest(\'.classPrint\').classList.add(\'printed\')" src="'+url+'"></span></span>'
}
function portraitSketch(name,mood){
 // Keep gradients and clips local even when a scene includes several classmates.
 const id='classmate'+(++schoolPortrait.serial)+'-';
 // hair, palette, iris, glasses, lean, facing, prop
 const cast={
  '小满':['pony',1,'#866133','round',3,-1,'sketch'],
  '林溪':['pony',0,'#359999','',-4,1,'sketch'],
  '许棠':['bob',1,'#b87349','wire',4,-1,'bag'],
  '周遥':['part',0,'#517393','wire',2,1,'phones'],
  '阿杰':['spike',2,'#ab733d','',-4,-1,'bag'],
  '陆扬':['spike',3,'#446882','',2,1,''],
  '阿源':['wave',4,'#518483','dark',-2,-1,'bag'],
  '文浩':['part',2,'#736599','',-4,-1,'book'],
  '阿乐':['wave',1,'#92633a','',4,1,'bag'],
  // Original classmates, each with a different silhouette and accessory.
  '舍':['wave',6,'#776640','round',5,-1,'book'],
  '小v':['pony',4,'#8e719e','wire',3,-1,'phones'],
  '丁真':['part',5,'#338e94','',-3,1,'cap'],
  '分志':['part',2,'#526492','dark',1,-1,'camera'],
  '小林':['wave',5,'#496479','wire',2,1,'bag'],
  '小晴':['bob',0,'#377a93','',3,1,'sketch'],
  '子轩':['spike',4,'#63598c','',2,-1,'book'],
  '阿澄':['part',1,'#9c6d37','',-2,1,'bag'],
  '晓雨':['pony',2,'#86745a','wire',3,1,'book'],
  '小冉':['bob',6,'#688550','',-3,-1,'bag'],
  '小程':['spike',5,'#6b785e','dark',-2,1,'bag'],
  '柏言':['part',4,'#947a5e','wire',-1,-1,'book'],
  '阿昕':['pony',1,'#b67245','',4,-1,'bag'],
  '嘉琪':['bob',5,'#437b75','wire',2,1,'book'],
  '梓欣':['bob',4,'#8485ab','',-4,1,'phones'],
  '雨桐':['pony',3,'#5887ab','',-1,1,'book']
 };
 const [cut,palette,iris,spec,tilt,facing,prop]=Object.prototype.hasOwnProperty.call(cast,name)?cast[name]:['part',3,'#77665b','',0,1,'bag'];
 const girl=cut==='pony'||cut==='bob',blush=mood==='blush',smile=mood==='smile';
 const [ink,shade,top,light]=[
  ['#211f38','#2d2e4b','#535575','#8b95be'],
  ['#422331','#62303b','#9d554a','#e69a70'],
  ['#302031','#412937','#774442','#c58261'],
  ['#19192a','#22304a','#3c516a','#7c9bb6'],
  ['#28243e','#3a354f','#67556f','#a791a7'],
  ['#1a273a','#233e50','#386064','#7faea2'],
  ['#493034','#754233','#ad703d','#e8b36a']
 ][palette];
 const url=key=>'url(#'+id+key+')';
 const path=(d,f='none',s='none',w=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${o}"/>`;
 const stroke=(d,s,w=1,o=1)=>path(d,'none',s,w,o);
 const oval=(x,y,rx,ry,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"/>`;
 const linear=(key,colors,x2=0,y2=1)=>`<linearGradient id="${id+key}" x2="${x2}" y2="${y2}">${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
 const deep=girl?'#ffd2b8':'#f3b894',mid=girl?'#ffe8cf':'#ffdbb8',lip='#a85450';
 const defs=linear('skin',[deep,mid,'#fff1d9',mid],.48,1)+linear('neck',['#ca766d','#f4ac91',mid],.24,1)+
  linear('hair',[top,shade,ink,shade],.24,1)+linear('shine',[light,top,shade],.3,1)+linear('iris',[ink,iris,'#ffe8a1'])+
  linear('coat',['#fffffb','#f4f9ff','#c4d8f0'],.42,1)+linear('blue',['#4294e5','#2364bf','#183580'],.14,1)+
  linear('strap',['#3a4669','#213251','#172541'],1,.26)+
  `<radialGradient id="${id}pink"><stop stop-color="#f77778" stop-opacity=".86"/><stop offset="1" stop-color="#ff8585" stop-opacity="0"/></radialGradient>`;
 const bodyLine='#283b65',fold='#97afd6';
 function uniform(){
  return path('M160 282L217 272 258 288 310 310Q354 321 368 350L400 510 400 552H0L0 516 28 376Q29 341 57 331L135 295Z',url('coat'),bodyLine,2)+
   // Long inset blue panels, piping and pinched fabric at both armholes.
   path('M126 300L53 334Q72 325 91 365L114 397 151 348ZM251 292Q280 337 235 369L282 402Q333 308 358 336Q341 317 295 305Z',url('blue'))+
   stroke('M58 334L129 307M298 315L252 300','#f2fbff',4)+
   path('M46 338Q20 368 15 420L6 487 29 500Q45 392 64 359L66 332Z M340 324Q360 326 368 350L400 510V552H371Q363 447 333 401L320 362Z',url('blue'))+
   stroke('M53 336Q27 386 13 486M349 335Q375 395 394 508','#e4f6ff',3)+
   path('M83 368L97 406 102 460 93 481 99 452 86 415 95 541H49Q72 517 80 463L57 477 77 441 70 390 87 425Z M326 355Q313 402 305 439L319 478 305 455 314 505 284 477 294 430 319 375 297 403Z M107 450L140 505 170 521 126 515Z M201 516L282 471 256 502 267 499 251 515Z',fold,'none',0,.53)+
   stroke('M80 366Q97 407 96 429L88 466M314 372Q297 419 294 450M117 420L126 451M286 457L268 470','#5a76a4',1.5)+
   path('M104 329L144 381 166 377 189 428 207 374 221 383 270 329 219 365 155 372Z',fold,'none',0,.63)+
   // Neck, undershirt, and folded school polo collar.
   path('M159 225Q165 266 146 290L182 370 247 295Q228 275 233 216Z',url('neck'),'#8d4d4d',1.6)+
   path('M160 234L232 228 234 276 178 303 157 274Z','#ae5860','none',0,.36)+
   stroke('M160 308L183 319 208 307','#bb6e64',1.2)+
   path('M149 312L183 329 233 307 194 380Z','#f9fcff','#758fb7',1.5)+
   path('M135 279Q159 317 183 362L237 285 211 349 186 402 159 345Z',url('blue'),bodyLine,1.9)+
   stroke('M164 341L182 374 217 320','#e9f7ff',3)+
   path('M156 267L131 280 104 314 133 371 162 329 177 347Q145 291 156 267Z M236 263L257 278 277 307 236 367 214 331 192 349Q243 293 236 263Z',url('blue'),bodyLine,2)+
   path('M130 283L110 314 132 359 158 326 130 346 117 313Z M251 278L269 307 236 354 218 329 237 342 262 304Z','#e2f4ff')+
   stroke('M130 280L109 313M239 268L256 280 274 305','#92deff',2.2)+
   path('M185 384L210 339 196 389 198 417 181 420Z','#336abc',bodyLine,1.5)+
   oval(191,383,3.7,4,'#e2eeff')+oval(190,405,3.7,4,'#e2eeff')+
   `<g transform="translate(${facing===1?249:135} 414) rotate(${-7*facing})" fill="none" stroke="#3164b1" stroke-width="2"><circle r="22"/><circle r="18" stroke-width="1.2"/><path d="M-14 5Q-7 3 0 9Q7 3 14 5M-12-6Q-6-7 0-2Q6-7 12-6V2Q6 0 0 6Q-6 0-12 2ZM0-2V5"/><circle cy="-11" r="2.4" fill="#3164b1"/></g>`+
   stroke('M1 509L28 370Q31 345 51 337L124 304','#fff4cf',3,.88)
 }
 function object(){
  if(prop==='towel')return path('M156 265Q108 284 92 348L86 493 149 505Q133 351 156 265ZM241 265Q282 287 287 344L288 456 230 464Q259 355 241 265Z','#cb3c42','#70313d',2)+
   path('M145 275Q96 339 110 451L119 352Z M258 288Q282 332 266 432L263 345Z','#ff8264')+
   stroke('M91 461L144 470M89 475L144 484M240 424L285 417M238 438L285 431','#fff9ca',7)+
   stroke('M125 343Q115 356 127 439M275 358L277 397','#a02e45',3);
  if(prop==='camera')return stroke('M135 277L167 439Q182 454 240 433L254 284',ink,11)+
   stroke('M135 277L167 439Q182 454 240 433L254 284','#e0ab43',3)+
   `<g transform="rotate(-5,195,449)"><rect x="130" y="420" width="146" height="88" rx="7" fill="#303b50" stroke="#1e2739" stroke-width="2"/>`+
   path('M131 438V421H172L182 407H219L232 421H275V438Z','#a1b2c4',ink,2)+
   oval(203,462,39,39,'#1c273f')+oval(203,462,34,34,'#606b87')+oval(203,462,30,30,'#151529')+oval(205,462,21,21,'#396477')+
   oval(205,462,16,16,'#171734')+oval(194,451,6,6,'#daf9ff')+oval(218,472,3,3,'#87d4f6')+oval(145,454,5,5,'#eb534a')+'</g>';
  if(prop==='bag')return path('M286 292Q302 279 330 311C355 355 328 431 331 480L329 550H285C285 475 317 396 304 327Q297 305 286 292Z',url('strap'),'#162138',2)+
   path('M291 292Q315 285 327 316Q333 353 321 409L314 414Q323 354 318 317Z','#6484a1','none',0,.54)+
   stroke('M311 308Q329 370 303 478','#849bb0',1,1)+
   path('M301 416L329 420 326 446 296 443Z M304 423L301 437 322 439 325 425Z','#a9c8db','#1f3351',1.3)+
   path('M305 384L321 387 318 400 302 397Z',cut==='spike'?'#ee624d':'#2cc4b0');
  if(prop==='phones')return stroke('M157 270Q109 268 107 318Q104 412 191 417Q268 405 276 310Q267 273 237 265','#222642',15)+
   stroke('M151 266Q112 267 105 306M243 263Q270 278 274 295','#657d9e',2.5)+
   stroke('M110 349Q169 465 256 364','#6585a9',3)+
   [[124,356,-23],[252,348,26]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})">`+
    oval(0,0,21,39,ink)+oval(0,-2,17,36,url('strap'))+oval(0,-4,13,29,'#7391b2')+oval(0,-6,11,26,'#364966')+
    stroke('M-10-15Q-6-40 8-24','#def4ff',2.5)+stroke('M-3 4V-7L4-11V2','#82e4da',1.6)+`</g>`).join('');
  if(prop==='book'||prop==='sketch')return `<g transform="translate(43 447) rotate(-14)">`+
   path('M0 4L14-3 146-3 140 188 2 188Z','#fdf4dc',bodyLine,1.5)+
   path('M-2 6L143 3 144 196H-2Z',prop==='book'?'#2a555a':'#427577',bodyLine,1.9)+
   stroke('M9 7V153M130 7V154','#abc5b4',1.3)+stroke('M117 5L118 156','#ffc87a',4)+
   path('M19 20H95V54H19Z','#fff4de')+stroke('M29 30H84M29 38H79M29 46H64','#849b97',1.6)+
   (prop==='sketch'?Array.from({length:7},(_,i)=>stroke(`M${19+i*13}-8v19`,'#243446',4)).join(''):'')+`</g>`;
  return ''
 }

 function eye(x,y,flip){
  const left=flip===1,dx=left?2:-1,open=girl?1:.79;
  const lid='M-24-8Q-7-19 10-9Q18-5 22 1Q10 16-7 13Q-20 12-24-8Z';
  const clip=id+(left?'left':'right');
  return `<g transform="translate(${x} ${y+(smile?-1:0)}) scale(${flip*(left?.91:1)} ${open*(smile?.89:1)}) rotate(${girl?1:5})">`+
   stroke('M-24-16Q-5-27 15-12','#ac5e5d',1.6,.62)+
   `<clipPath id="${clip}"><path d="${lid}"/></clipPath>`+
   path(lid,'#fffefd')+
   `<g clip-path="url(#${clip})">`+oval(dx,-1,14,15,ink)+oval(dx,-1,12.5,14,url('iris'))+
   oval(dx,-5,11,10,shade,.8)+oval(dx,0,6.3,10,ink)+
   stroke(`M${dx-8} 6Q${dx-2} 12 ${dx+8} 6`,'#fff4a0',1.7,.78)+
   path('M-28-22H27V4Q1-10-26 0Z',ink,'none',0,.25)+
   oval(dx-5*flip,-6,4.75,4.35,'#fff')+oval(dx+7.5*flip,4,2.2,2.5,'#fff')+
   oval(dx+4*flip,-4,1.5,1.5,'#c2f5ff')+oval(dx-7*flip,7.5,1.6,1.4,'#fff6b9')+`</g>`+
   path(girl?'M-25-10Q-10-22 8-13Q18-9 23 2Q12-9 4-9Q-11-14-21-6L-19 3-24-1-28-8-34-13Q-28-10-25-10Z':'M-26-10Q3-24 23 1Q3-15-22-7L-21 3-26-3-29-13Z',ink)+
   (girl?path('M-24-9L-29-17-19-11-23-18-13-12Z',ink):'')+
   stroke('M-21 7Q-19 10-12 12M14 9L17 7',ink,1.5)+
   (girl?stroke('M-21 8L-25 10M-18 10L-20 13',ink,1.2):'')+
   oval(10,16,5,.95,'#fff9ed',.84)+
   `<g transform="translate(0 ${girl?-33:-39}) rotate(${blush?7:girl?-4:3})">`+
   path('M-30 5C-17-6-4-5 19 0Q20 2 17 3Q-5 1-11 1Q-22 0-30 5Z',shade,ink,girl?.35:1.8)+`</g></g>`
 }
 function face(){
  const cheek=girl?'M108 115Q108 158 114 187C119 211 135 231 157 247Q180 265 192 265Q201 265 227 248Q268 222 277 196L283 127 257 70 156 57Z':
   'M102 112L112 179Q115 206 124 219L177 263Q187 270 199 267L250 235Q269 220 278 197L287 120 263 65 134 64Z';
  return path(cheek,url('skin'),'#663e46',1.8)+
   path('M124 119Q138 158 128 192Q130 220 160 245L127 212 116 181 110 109Z M273 104L280 186 267 208Q254 229 216 250C246 221 264 175 241 124Z','#df8375','none',0,.31)+
   path('M271 154C298 132 311 167 290 190Q278 211 264 199',url('neck'),'#854d4c',1.7)+
   path('M276 173Q293 151 293 169Q291 182 279 185L282 177 274 178Z','#ae5856','none',0,.65)+
   stroke('M285 186Q276 200 270 194','#b86461',1.3)+
   oval(141,188,32,17,url('pink'),blush?.83:girl?.46:.19)+oval(238,186,35,17,url('pink'),blush?.83:girl?.46:.19)+
   (blush||girl?stroke('M131 185L127 192M138 184L134 191M145 183L141 190M152 183L148 190M234 182L230 189M241 181L237 188M249 181L245 188M256 180L252 187','#d56366',1.25,blush?.86:.36):'')+
   (blush?oval(183,186,28,14,url('pink'),.44):'')+
   (cut==='bob'?oval(244,194,1.25,1.25,ink,.7):'')+
   (name==='阿杰'?'<g transform="translate(246 196) rotate(-22)"><rect x="-13" y="-5" width="26" height="10" rx="3" fill="#ffe3b6" stroke="#b37368" stroke-width="1.1"/><path d="M-5-4H5V4H-5Z" fill="#efbb90"/></g>':'')+
   eye(148,164,1)+eye(224,162,-1)+
   path('M182 176Q181 190 176 194L184 198Z','#d27768','none',0,girl?.38:.55)+
   stroke('M178 194L181 196M188 195L190 194',lip,1.25)+
   oval(178,188,2.1,1.75,'#fff')+
   (smile?
    path('M167 214Q187 221 210 211Q203 232 189 233Q177 233 167 214Z','#993e48',lip,1.4)+
    path('M170 216Q187 222 207 213L204 218Q189 224 174 220Z','#fff9ef')+
    path('M178 226Q193 222 198 228Q188 237 178 226Z','#ff8f86'):
    blush?
    stroke('M178 218Q186 221 197 216',lip,1.8)+oval(189,223,4,.97,'#fff'):
    path('M169 216Q188 221 206 212C196 220 179 222 169 216Z',lip,lip,.8)+
    stroke('M189 222L196 221','#fffef0',1.9))+
   stroke('M183 234Q188 236 194 233','#cb7c71',1.7,.48)+
   stroke('M118 199Q127 225 164 250','#fff2cd',2,.84)
 }
 function glasses(){
  if(!spec)return '';
  if(spec==='round')return stroke('M106 153L118 158M173 159Q184 150 198 159M254 155L285 149','#473146',3)+
   [145,227].map(x=>`<circle cx="${x}" cy="163" r="28" fill="#dafff5" fill-opacity=".11" stroke="#583c43" stroke-width="3.5"/>`+
    stroke(`M${x-23} 155q6-16 23-16`,'#ffeab3',2.4)).join('');
  const wire=spec==='wire',color=cut==='bob'?'#994f44':ink;
  const lens='M111 149Q140 142 171 149C177 151 177 176 165 182Q143 192 123 181Q114 175 111 149Z M201 149Q230 140 260 147C260 177 253 183 235 185Q205 189 201 171Q198 161 201 149Z';
  return stroke('M259 150L288 144M112 151L104 148',color,3)+
   path(lens,'#d4f4ff','none',0,.11)+stroke(lens,color,wire?2:3.5)+
   stroke('M175 157Q187 150 200 157',color,wire?2:3.1)+
   path('M115 150L129 148 118 164ZM203 150L219 147 205 163Z M238 181L258 152 255 164 245 179Z','#fff','none',0,.55)+
   stroke('M126 148L143 146M214 146L235 145M217 184L230 185M131 184L138 185','#ffe5a8',1.35)+
   oval(111,152,3,2,'#ffd882')+oval(260,151,3,2,'#ffd882')
 }

 function behind(){
  const long=cut==='pony';
  const pony=long?path('M254 74C296 25 369 84 343 175C313 275 363 294 383 275Q379 305 354 304Q375 330 355 359Q359 336 313 316Q300 302 299 279Q289 302 313 328C235 275 328 128 245 133Z',url('hair'),ink,2)+
   path('M290 69Q348 62 336 164C323 231 312 251 343 291Q297 273 314 177Q331 80 290 69Z',url('shine'))+
   stroke('M301 62Q367 73 343 192C332 241 343 276 384 268M335 273Q352 299 371 289M319 255Q317 308 339 322',top,1.3)+
   stroke('M326 241C338 304 385 277 384 261M322 84Q347 102 336 151',light,1.4)+
   path('M281 73Q320 17 325 67L300 83 313 99 326 149 290 111 276 166 269 101Z','#2d8b8b',ink,1.6)+
   path('M296 66L316 48 321 65 290 83 317 127 291 97Z','#7de2d3'):'';
  return pony+path(cut==='bob'?'M102 75C83 105 91 199 54 240L81 222 68 258 87 247Q80 258 96 282L101 268Q121 288 154 284L128 265Q206 307 279 256L271 276Q301 269 317 253L301 240Q317 240 328 253C300 211 333 107 275 59Z':
   'M100 89Q75 142 102 178L95 175 114 201 113 220 123 216 147 250 145 236 169 246 242 240 258 224 262 238 268 213 285 222 281 201 298 208 297 192 307 163 299 103Z',url('hair'),ink,2)
 }
 const fringe={
  pony:'M96 179Q68 127 102 71C122 35 173 12 207 26Q261 22 285 75Q307 102 290 155L273 134 282 191C264 176 245 140 237 105Q232 129 243 145Q206 130 201 89Q171 135 147 139Q169 116 169 99Q145 128 132 135L117 175 116 135Z',
  bob:'M99 161C55 78 140 5 196 25Q261 12 292 80Q314 106 290 159L270 147 258 126 249 137Q231 119 219 88L225 121 205 125 195 103 194 126 166 131 164 109 156 132 134 129 127 111 117 146Z',
  part:'M107 175Q78 139 91 95L79 108Q79 65 139 41Q165 17 212 25L234 18 230 29Q289 27 299 95L315 110 296 106 304 129 288 121 283 155 267 180 256 128 230 93 233 121 212 105 206 77Q201 118 157 143Q181 111 177 91Q155 123 125 131L116 163 111 148Z',
  spike:'M107 176L87 136 92 141 75 101 89 110 86 74 103 88 100 46 114 63Q144 27 183 19L165 38 216 10 209 28 243 15 237 34 270 28 264 44 297 53 280 59Q308 75 319 97L299 90 314 137 300 129 289 154 276 147 268 180 254 127 223 94 231 122 205 107 206 138 166 99 176 129 153 122 143 107 138 138 125 121 114 163Z',
  wave:'M107 169Q77 150 82 107L67 100Q85 97 96 67L75 78Q91 49 138 49L124 31Q151 43 174 24L163 15Q203 14 209 30Q244 12 270 37L257 36Q286 64 316 60L298 72Q327 97 307 117L318 122 292 135 271 173 260 128 243 136 249 114Q239 137 208 139Q229 120 220 101Q214 126 178 137L181 120Q151 145 133 112L121 134 118 169Z'
 };
 function front(){
  const locks=fringe[cut];
  return (name==='陆扬'?path('M109 86Q175 116 266 88L269 117Q165 132 108 111Z','#fef6e4',ink,1.5)+
   stroke('M109 100Q171 124 267 104','#2872ca',5):'')+
   `<g transform="translate(0,8)" opacity=".23">${path(locks,'#9c4657')}</g>`+
   path(locks,url('hair'),ink,2)+
   // Swept fringe; low and high values break the cap silhouette.
   (cut==='pony'||cut==='part'?
    path('M200 40Q148 61 134 116Q152 101 163 79Q155 99 156 106Q196 71 200 40Z M217 46Q228 125 253 117L240 77 261 94Q255 62 217 46Z',url('shine'),'none',0,.7)+
    stroke('M205 52Q202 110 161 135Q202 122 202 65M192 44Q133 66 126 144M152 56Q100 90 112 139M215 40Q216 107 253 137M250 69Q275 93 277 130',ink,1.25)+
    stroke('M111 101Q132 55 176 44M163 119Q188 87 194 52M221 53Q227 90 238 101',light,1.3,.65):
    cut==='bob'?
    stroke('M154 43Q117 71 123 126M174 45Q146 78 150 124M196 47Q172 78 176 127M206 54Q200 95 213 123M216 46Q262 99 251 144',ink,1.4)+
    stroke('M128 81Q141 51 162 45M191 52Q171 80 173 112M223 52Q245 88 243 111',light,1.3,.7):
    path('M122 66L106 115 129 84 125 111 160 57 147 84 195 41Z M176 79L207 120 194 78 214 90 194 52Z M215 42L252 99 244 77 273 107 254 65 279 78 253 45Z',url('shine'))+
    stroke('M108 128Q132 92 134 69M163 65L146 126M180 76Q153 115 188 135M209 53Q248 86 229 122M263 58Q278 101 294 102',ink,1.3))+
   (girl?path(cut==='bob'?'M113 83Q117 193 85 250L104 233 107 266 128 281C114 251 133 177 113 83Z M258 84Q270 216 243 267L267 252 263 269Q292 254 290 207L295 222Q309 126 279 78Z':
    'M112 99Q132 203 97 246Q119 236 122 178L131 202Q119 95 112 99Z M259 106Q262 230 239 253Q267 236 272 134Z',url('hair'),ink,1.2)+
    stroke('M115 133Q134 239 114 261M263 110Q292 249 256 265M271 148Q287 241 305 246',ink,1)+
    stroke('M111 132Q113 199 102 220M274 122Q284 164 273 211',light,2,.66):'')+
   path('M104 94Q108 77 134 64L125 75 152 63 146 71 178 61 163 74 152 76 151 82 132 83 122 90 121 85Z M215 59L241 67 235 61 259 72 254 63 280 88 272 84 273 92 258 81 252 84 241 76 238 79 222 72Z',light,'none',0,.43)+
   stroke('M97 102Q109 55 162 39M116 81L125 75M130 73L136 70','#ffe8bc',2.2,.62)+
   stroke('M99 131Q65 61 158 35M177 38Q198 16 228 30Q217 18 191 25M199 28Q220 3 244 17M243 43Q305 63 307 141',shade,1.65)+
   stroke('M128 53Q169 12 203 34M100 140Q81 123 90 81M233 39Q275 48 285 90M142 60L159 51M256 87L265 100',light,1.2,.58)+
   (cut==='part'?stroke('M174 95Q165 145 141 147M233 100Q258 122 259 160M218 32Q281 15 295 84',shade,1.2):'')+
   (name==='小v'?stroke('M256 92L274 114 284 82',ink,9)+stroke('M256 92L274 114 284 82','#ffde69',6):
    prop==='cap'?path('M84 108Q86 14 198 13Q298 13 308 102Q205 80 84 108Z',url('blue'),ink,2)+
    path('M82 96Q178 53 297 95Q163 94 83 128L35 122Q31 114 82 96Z','#26476e',ink,2)+
    path('M88 92Q107 29 174 22Q116 43 112 84Z','#57b9e2')+
    stroke('M44 119Q125 68 263 85','#9ee5f9',3)+stroke('M202 14Q245 26 259 80','#3268b3',2)+
    path('M169 30L177 43 192 44 182 55 184 68 169 62 155 69 158 55 148 45 163 43Z','#fff3cc','#315983',1.6):
    cut==='pony'?stroke('M258 106L286 90M261 115L287 99',ink,5)+stroke('M258 106L286 90M261 115L287 99','#94e4d4',3):
    cut==='bob'?stroke('M268 105L285 125M286 104L267 125',ink,6)+stroke('M268 105L285 125M286 104L267 125','#ffdb89',3):'')
 }
 return `<svg class="schoolPortrait" aria-hidden="true" viewBox="0 0 400 540" preserveAspectRatio="xMidYMax meet" style="fill:none;stroke:none;stroke-linecap:round;stroke-linejoin:round" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>`+
  `<g transform="translate(${facing===1?0:400} 0) scale(${facing} 1)">`+
  `<g transform="rotate(${tilt} 195 255)">${behind()}</g>`+
  uniform()+object()+`<g transform="rotate(${tilt} 195 255)">`+face()+glasses()+front()+'</g></g></svg>'
}
schoolPortrait.serial=0;
