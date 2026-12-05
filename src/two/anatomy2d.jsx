import { ORGANS, PATHS, STOMACH, VILLUS } from './geometry2d.js';

const skin = 'M154 708 C166 668 168 616 166 564 C164 521 137 479 139 425 L145 340 C146 303 161 279 194 265 C217 255 253 250 270 233 C278 224 276 201 267 181 C254 177 238 173 233 162 C230 156 235 151 231 145 L227 140 L230 131 C229 126 215 127 217 121 L233 103 C238 98 239 92 240 84 C242 63 259 46 286 40 C321 29 355 40 376 65 C396 90 390 119 378 148 C366 172 352 199 365 226 C374 245 403 252 436 261 C478 273 498 303 501 342 L507 429 C507 481 482 523 477 564 C470 619 481 665 492 708 C434 736 218 745 154 708Z';
const throat = 'M296 111 C306 107 319 111 321 124 C319 138 317 147 320 160 C324 175 316 187 321 201 C323 208 323 215 318 219 L308 216 C306 206 302 201 302 193 C300 186 294 184 296 174 C298 165 299 160 295 152 C293 145 289 139 285 137 C286 126 293 123 296 111Z';
const gallbladder = 'M262 375 C268 378 263 386 266 391 C269 397 263 406 256 409 C249 412 242 409 242 402 C241 393 248 388 253 384 C257 381 258 376 262 375Z';
const rectalWall = 'M326 651 C322 656 318 665 315 678 C312 690 320 701 321 707 L320 718 Q320 730 331 731 Q342 731 342 720 L343 709 C348 695 352 684 345 672 C342 664 342 657 339 653Z';

const palette = {
  oral: ['#f4b0ac', ORGANS.mulut.color, '#a94d61'],
  tongue: ['#f5aa9e', '#dc7882', '#ad4f61'],
  glands: ['#ffe4a3', ORGANS.kelenjar_ludah.color, '#a86a42'],
  throat: ['#eca4a1', ORGANS.faring.color, '#854155'],
  esophagus: ['#f3acaa', ORGANS.esofagus.color, '#974757'],
  liver: ['#ca7770', ORGANS.hati.color, '#602831'],
  lobe: ['#c36b63', '#9d4948', '#6e2f36'],
  gall: ['#a4bf77', ORGANS.kandung_empedu.color, '#365b3a'],
  pancreas: ['#ffe4ad', ORGANS.pankreas.color, '#ac744d'],
  duodenum: ['#ffbcab', ORGANS.duodenum.color, '#ac6157'],
  stomach: ['#f8ada2', ORGANS.lambung.color, '#9e4d53'],
  bowel: ['#ffc3b0', ORGANS.usus_halus.color, '#b26b60'],
  colon: ['#f6c6a0', ORGANS.usus_besar.color, '#9b5b48'],
  rectum: ['#e4a98e', ORGANS.rektum_anus.color, '#804c49'],
};

export function Definitions({ id }) {
  return <defs>
    {Object.entries(palette).map(([key, [light, middle, dark]]) =>
      <linearGradient key={key} id={id(key)} x1="13%" x2="85%" y1="7%" y2="95%">
        <stop stopColor={light}/><stop offset=".52" stopColor={middle}/><stop offset="1" stopColor={dark}/>
      </linearGradient>
    )}
    <linearGradient id={id('torso')} x2=".27" y2="1">
      <stop className="d2-skin-top"/><stop className="d2-skin-base" offset=".72"/>
      <stop className="d2-skin-edge" offset="1"/>
    </linearGradient>
    <linearGradient id={id('enamel')} x2="0" y2="1">
      <stop stopColor="#fff8e5"/><stop offset="1" stopColor="#d8ac93"/>
    </linearGradient>
    <radialGradient id={id('stomach-light')} cx=".23" cy=".16" r=".82">
      <stop stopColor="#ffe4c1" stopOpacity=".6"/><stop offset="1" stopColor="#ffcfb3" stopOpacity="0"/>
    </radialGradient>
    <radialGradient id={id('villus-fill')} cx=".42" cy=".29" r=".8">
      <stop stopColor="#ffe1bd"/><stop offset="1" stopColor="#d88877"/>
    </radialGradient>
    <clipPath id={id('stomach-clip')}><use href={`#${id('stomach-wall')}`}/></clipPath>
    <clipPath id={id('villus-clip')}><circle cx={VILLUS.center[0]} cy={VILLUS.center[1]} r={VILLUS.radius - 2}/></clipPath>
    <g aria-hidden="true">
      {Object.entries(PATHS).map(([key, d]) => <path key={key} data-route={key} d={d}/>)}
      <path data-route="capillary" d={VILLUS.capillary}/>
      <path data-route="lacteal" d={VILLUS.lacteal}/>
    </g>
  </defs>;
}

const paint = (id, key) => `url(#${id(key)})`;

function Effect({ name, children, ...props }) {
  return <g data-effect={name} visibility="hidden" pointerEvents="none" aria-hidden="true" {...props}>{children}</g>;
}

const particles = {
  food: <><path d="M-7-3 Q-6-7-1-6 Q2-7 6-4 Q9-1 6 3 Q4 7-1 6 Q-5 7-7 3 Q-9 1-7-3Z" fill="currentColor" stroke="#703d35" strokeWidth=".7"/><path d="M-5-2 Q-2-5 2-4 M2 3l2-1" fill="none" stroke="#fff4db" strokeOpacity=".64" strokeWidth="1" strokeLinecap="round"/></>,
  fluid: <><ellipse rx="6.5" ry="4.7" fill="currentColor" stroke="#a05e42" strokeWidth=".6"/><path d="M-4-1 Q-1-4 3-2" fill="none" stroke="#fff5da" strokeOpacity=".72" strokeWidth=".85" strokeLinecap="round"/></>,
  drop: <><path d="M0-4.7 C1-2 3.2-.5 3.2 1.3 A3.2 3.2 0 1 1-3.2 1.3 C-3.2-.5-1-2 0-4.7Z" fill="currentColor" stroke="#3d565c" strokeOpacity=".65" strokeWidth=".55"/><ellipse cx="-1.25" cy="0" rx=".7" ry="1" fill="#fff" opacity=".75"/></>,
  fleck: <><circle r="2.35" fill="currentColor" stroke="#654d49" strokeWidth=".45"/><circle cx="-.55" cy="-.7" r=".7" fill="#fff" opacity=".73"/></>,
};

function Particles({ name, count, kind = 'food' }) {
  return <Effect name={name}>
    {Array.from({ length: count }, (_, index) => <g key={index}>{particles[kind]}</g>)}
  </Effect>;
}

function Wave({ name, count, color = '#8d4955' }) {
  return <Effect name={name}>
    {Array.from({ length: count }, (_, index) =>
      <g key={index} fill={color} strokeLinecap="round">
        <path d="M-8-11 Q0-11 6-12 Q2-7 0-6 Q-4-8-8-11Z M-8 11 Q0 11 6 12 Q2 7 0 6 Q-4 8-8 11Z"/>
        <path d="M0-6 Q2 0 0 6" fill="none" stroke={color} strokeWidth="1.1" opacity=".72"/>
        <path d="M-1-9 Q2-5 3-4 M-1 9 Q2 5 3 4" stroke="#ffe6ce" strokeWidth="1" fill="none"/>
      </g>
    )}
  </Effect>;
}

export function Torso({ id }) {
  return <g className="d2-torso" pointerEvents="none" aria-hidden="true">
    <path d={skin} className="d2-silhouette" fill={paint(id, 'torso')}/>
    <g fill="none" className="d2-landmarks" strokeLinecap="round">
      <path d="M336 101 C346 92 356 100 355 110 C353 118 347 121 345 129 Q341 134 336 129 M340 108 Q351 100 351 109 Q350 115 344 119"/>
      <path d="M232 146 Q242 160 256 165 Q272 172 287 164 M266 183 Q278 188 287 183"/>
      <path d="M197 278 Q238 274 270 259 Q291 252 308 264 M438 275 Q398 269 369 255 Q347 250 331 264"/>
      <path d="M167 335 Q183 307 191 306 M475 335 Q458 308 451 307 M160 417 C162 464 175 492 185 509 M485 417 C482 464 469 492 460 509"/>
      <path d="M199 625 Q213 664 242 686 M448 627 Q436 662 413 687 M267 697 Q323 718 387 694"/>
      <path d="M211 330 C242 306 284 311 319 323 C352 309 398 310 441 337" className="d2-diaphragm"/>
      <path d="M227 119 Q234 122 240 118 M243 95 Q256 87 266 95"/>
      <path d="M242 105 C255 97 274 95 288 100 Q300 103 307 117 L301 128 Q286 115 275 115 L249 116 Q240 114 242 105Z" className="d2-nasal"/>
      <path d="M249 106 Q267 99 284 105 M248 111 Q265 106 283 110 M302 192 Q295 202 299 220 L300 247"/>
      <path d="M291 185 Q291 195 299 201 L302 218 L302 243 M294 211 L302 212 M295 220 L302 220 M296 228 L302 228 M298 236 L302 236"/>
    </g>
  </g>;
}

function Pharynx({ id }) {
  return <>
    <path className="d2-tissue" d={throat} fill={paint(id, 'throat')} stroke="#8e4f61" strokeWidth="1.25"/>
    <path d="M309 116 C318 124 307 144 312 159 C319 175 309 186 315 205" fill="none" stroke="#753d50" strokeOpacity=".64" strokeWidth="6.5" strokeLinecap="round"/>
    <path d="M315 126 Q312 145 316 155 M317 170 Q317 178 315 183 M316 191 Q316 198 318 202" fill="none" stroke="#f7b4ad" strokeWidth="1" strokeLinecap="round"/>
    <g data-move="epiglottis">
      <path d="M302 184 Q301 176 295 174 C288 167 292 162 296 165 Q305 170 306 180 Q306 183 302 184Z" className="d2-tissue" fill="#d88d82" stroke="#8c5259" strokeWidth="1"/>
      <path d="M296 168 Q300 171 302 175" fill="none" stroke="#f6b6a4" strokeWidth=".9"/>
    </g>
    <g data-move="ues" stroke="#fbbcb4" strokeWidth="1.7" strokeLinecap="round">
      <path d="M306 204 Q307 208 311 210 M323 203 Q322 207 318 209" fill="none"/>
      <path d="M306 207 L309 211 M323 206 L320 210" fill="none" opacity=".57"/>
    </g>
    <Particles name="pharyngealBolus" count={1}/>
  </>;
}

function Mouth({ id }) {
  const upperTeeth = ['M236 129l3-1 2 8-3 1Z', 'M240 128l4-1 2 7-4 2Z', 'M245 127l4-1 2 6-4 2Z', 'M251 126l5-1 1 5-5 2Z', 'M258 125l6-1 1 5-6 1Z'];
  const lowerTeeth = ['M236 146l-1-6 3-1 3 7Z', 'M241 146l-1-6 4-1 2 6Z', 'M246 145l-1-6 5-1 2 6Z'];
  return <>
    <path className="d2-tissue" d="M229 130 C237 121 249 120 260 118 C277 115 291 120 298 129 Q304 139 299 151 C295 165 275 170 252 164 C238 162 231 154 232 147 Q227 144 229 140 Q225 135 229 130Z" fill={paint(id, 'oral')} stroke="#a35662" strokeWidth="1.1"/>
    <path d="M232 136 C241 128 257 126 272 126 Q291 125 297 138 Q297 151 286 155 Q255 157 233 144Z" fill="#77384a"/>
    <path d="M227 135 Q230 130 236 130 L238 133 Q234 138 229 139 Q228 143 236 145 L235 150 Q228 149 227 145 Q225 142 229 139 Q225 139 227 135Z" className="d2-tissue" fill="#cb6570" stroke="#93475a" strokeWidth=".75"/>
    <path d="M234 128 Q250 120 271 121 Q279 121 285 124 L282 128 Q268 126 258 129 Q245 130 236 133Z" fill="#e79994" stroke="#9c5662" strokeWidth=".7"/>
    <path d="M246 125l3 2 M252 124l3 2 M258 123l3 2 M264 123l3 2" fill="none" stroke="#ffe0c4" strokeWidth=".85"/>
    <g data-move="palate">
      <path d="M281 123 C292 122 300 128 301 137 Q302 143 297 144 Q294 144 295 140 C291 134 287 131 281 129Z" fill="#d48789" stroke="#9d5061" strokeWidth="1"/>
      <path d="M284 126 Q295 127 298 136" fill="none" stroke="#ffc1b3" strokeWidth=".9" strokeLinecap="round"/>
    </g>
    <g fill={paint(id, 'enamel')} stroke="#a36768" strokeWidth=".55">
      {upperTeeth.map(d => <path key={d} d={d}/>)}
    </g>
    <g data-move="jaw">
      <path d="M234 145 Q251 151 269 155 Q281 157 294 154 Q291 162 280 166 Q260 171 244 162 Q235 158 234 145Z" fill="#e4a494" stroke="#a65d67" strokeWidth=".85" className="d2-tissue"/>
      <path d="M237 152 Q252 161 276 162 Q284 161 288 159" fill="none" stroke="#f9d9bc" strokeWidth="2.2" strokeLinecap="round"/>
      <g fill={paint(id, 'enamel')} stroke="#a36768" strokeWidth=".55">
        {lowerTeeth.map(d => <path key={d} d={d}/>)}
      </g>
    </g>
    <g data-move="tongue">
      <path d="M241 145 C247 147 253 147 258 143 C265 137 273 134 282 138 C288 140 293 144 294 152 C287 157 273 156 265 154 Q248 153 241 148Z" className="d2-tissue" fill={paint(id, 'tongue')} stroke="#ac5768" strokeWidth=".9"/>
      <path d="M247 147 Q256 149 267 141 Q275 136 284 142 M264 150 Q279 148 288 151" fill="none" stroke="#fbc0ac" strokeWidth="1" strokeLinecap="round"/>
      <path d="M269 143h.2m3-1h.2m3 0h.2m3 1h.2m3 .7h.2" stroke="#aa5363" strokeWidth="1.1" strokeLinecap="round"/>
    </g>
    <Particles name="oralPieces" count={7}/>
    <Particles name="oralBolus" count={1}/>
    <Particles name="swallowBolus" count={1}/>
  </>;
}

function Salivary({ id }) {
  return <>
    <g className="d2-tissue" fill={paint(id, 'glands')} stroke="#a26d4d" strokeWidth=".8">
      <path d="M309 121 Q320 117 324 126 Q328 134 322 143 Q318 152 314 154 Q308 154 306 148 Q301 143 302 137 Q298 133 302 129 Q302 123 309 121Z"/>
      <path d="M286 161 Q287 157 293 158 Q300 158 301 163 Q304 168 298 172 Q293 177 287 174 Q282 173 283 168 Q281 164 286 161Z"/>
      <path d="M252 154 Q255 150 259 152 Q264 149 268 152 Q274 151 276 155 Q274 159 267 159 Q262 161 257 159 Q251 159 252 154Z"/>
    </g>
    <g fill="none" stroke="#bc864f" strokeWidth=".85" strokeLinecap="round">
      <path d="M307 125q7-4 13 1m-14 3q2 4 5 5m2-10q-3 5 1 8m4-4q4 3 2 7m-14 4q6-5 12-3m-6 1q6 4 3 10m4-6q0 4-3 7"/>
      <path d="M286 165q4-3 6 1m1-5q4 1 4 4m-11 3q4 4 8 2m-31-16l-1 4m5-5l-1 4m4-2l-1 3"/>
    </g>
    {['parotid', 'submandibular', 'sublingual'].map(duct => <g key={duct} fill="none" strokeLinecap="round">
      <path d={PATHS[duct]} stroke="#a96b46" strokeWidth="2.6"/>
      <path d={PATHS[duct]} stroke="#f6dba2" strokeWidth="1.18"/>
    </g>)}
    <Particles name="saliva" count={9} kind="drop"/>
  </>;
}

function Esophagus({ id }) {
  return <>
    <path className="d2-tissue" d={PATHS.esophagus} fill="none" stroke="#9c4b5c" strokeWidth="16.2" strokeLinecap="round"/>
    <path className="d2-tissue" d={PATHS.esophagus} fill="none" stroke={paint(id, 'esophagus')} strokeWidth="14.4" strokeLinecap="round"/>
    <path d="M311 224 C310 241 315 253 315 268 C316 288 312 303 316 324 C318 344 321 351 326 361" stroke="#ffd1b6" strokeOpacity=".73" strokeWidth="1.7" fill="none" strokeLinecap="round"/>
    <path d="M320 221 C319 239 324 252 323 274 C323 293 321 304 324 327 Q326 344 331 354" stroke="#9e4b60" strokeOpacity=".63" strokeWidth="1.15" fill="none" strokeLinecap="round"/>
    <path d={PATHS.esophagus} stroke="#743c50" strokeOpacity=".43" strokeWidth="3.3" fill="none" strokeLinecap="round"/>
    <path d="M306 321 Q311 319 315 321 M325 323 Q331 324 336 322" fill="none" className="d2-diaphragm"/>
    <g data-move="les" transform="translate(329 360) rotate(-27)">
      <path d="M-8-3 Q-4 1-2 0 M8-3 Q4 1 2 0 M-8 0L-4 3 M8 0L4 3" fill="none" stroke="#f8b39e" strokeWidth="1.6" strokeLinecap="round"/>
    </g>
    <Wave name="esophagealWave" count={1}/>
    <Particles name="esophagealBolus" count={1}/>
    <Particles name="swallowExit" count={1}/>
  </>;
}

function Liver({ id }) {
  return <>
    <path d="M198 338 C216 319 239 315 261 318 C276 319 286 326 296 325 C312 322 328 325 344 337 C347 341 343 347 336 350 C322 356 310 363 300 372 C286 385 270 387 254 393 C231 402 218 418 202 413 C193 410 199 398 197 386 C196 368 188 351 198 338Z" className="d2-tissue" fill={paint(id, 'liver')} stroke="#692e37" strokeWidth="1.75"/>
    <path d="M281 327 Q291 329 300 325 C318 324 332 329 344 337 Q347 342 336 350 Q309 359 300 372 Q287 382 272 384 Q284 371 283 354 Q278 337 281 327Z" className="d2-tissue" fill={paint(id, 'lobe')} stroke="#793a3d" strokeWidth="1.15"/>
    <path d="M200 341 C218 324 250 319 269 327 Q275 329 279 332 M288 331 Q319 329 337 338 M204 404 Q223 402 240 389" fill="none" stroke="#fac0a6" strokeOpacity=".57" strokeWidth="1.45" strokeLinecap="round"/>
    <path d="M282 327 C273 339 288 355 277 369 Q273 374 269 381" fill="none" stroke="#f5a38d" strokeOpacity=".69" strokeWidth="2.1" strokeLinecap="round"/>
    <path d="M204 350 C226 334 248 330 268 333 M210 356 Q225 344 246 343 M287 342 Q306 333 324 341 M208 396 Q227 391 240 382" fill="none" stroke="#f6aa92" strokeOpacity=".24" strokeWidth="1"/>
    <path d="M237 399 Q257 385 276 383 Q287 381 297 373" fill="none" stroke="#642c35" strokeOpacity=".65" strokeWidth="2" strokeLinecap="round"/>
  </>;
}

function Gallbladder({ id }) {
  return <>
    <path d={PATHS.liverDuct} stroke="#446644" strokeWidth="4.6" fill="none" strokeLinecap="round"/>
    <path d={PATHS.liverDuct} stroke="#a7bc78" strokeWidth="1.65" fill="none" strokeLinecap="round"/>
    <path d={PATHS.bile} stroke="#425e3e" strokeWidth="5.4" fill="none" strokeLinecap="round"/>
    <path d={PATHS.bile} stroke="#9db275" strokeWidth="2.35" fill="none" strokeLinecap="round"/>
    <g data-move="gallbladder">
      <path d={gallbladder} className="d2-tissue" fill={paint(id, 'gall')} stroke="#446242" strokeWidth="1.2"/>
      <path d="M259 383 C257 389 245 397 246 403 Q247 407 253 405" fill="none" stroke="#e2e7a4" strokeOpacity=".76" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M251 403 Q260 402 263 395" fill="none" stroke="#4f7744" strokeWidth="1.5" strokeLinecap="round"/>
    </g>
    <Particles name="bileDrops" count={7} kind="fleck"/>
  </>;
}

const lobules = [
  [300,436,8,7], [310,442,9,6], [314,431,9,5], [322,437,8,5], [330,429,9,6],
  [339,433,8,5], [347,426,9,5], [355,430,9,5], [364,425,9,6], [375,425,9,5],
  [387,420,10,5], [397,418,9,4], [409,414,8,4], [419,410,7,4],
];

function Pancreas({ id }) {
  return <>
    <path d="M292 427 C302 419 316 418 327 421 C338 423 345 415 358 416 C372 415 385 410 398 407 C410 405 421 400 430 396 Q434 396 433 402 C431 411 421 417 408 422 C394 428 383 433 368 435 C349 437 337 442 324 446 C309 453 293 455 289 445 Q284 434 292 427Z" className="d2-tissue" fill={paint(id, 'pancreas')} stroke="#a97454" strokeWidth="1.3"/>
    <g fill="#ffe3ab" fillOpacity=".63" stroke="#bb8961" strokeWidth=".65" className="d2-tissue">
      {lobules.map(([x,y,rx,ry]) => <path key={x} d={`M${x-rx} ${y} q1 ${-ry} ${rx*.8} ${-ry} q${rx} ${-ry*.4} ${rx*1.15} ${ry*.72} q0 ${ry} ${-rx} ${ry*.83} q${-rx*.9} 0 ${-rx*.95} ${-ry*.55}Z`}/>)}
    </g>
    <path d={PATHS.pancreatic} stroke="#9a795d" strokeWidth="3.2" fill="none" strokeLinecap="round"/>
    <path d={PATHS.pancreatic} stroke="#ffebc2" strokeWidth="1.55" fill="none" strokeLinecap="round"/>
    <path d="M303 433l-4-5 M311 431l2 8 M326 428l-3-5 M345 428l4 4 M365 426l6-5 M390 422l4 4 M409 416l4-5" stroke="#ffebc2" strokeWidth="1.05" fill="none" strokeLinecap="round"/>
    <Particles name="pancreaticDrops" count={8} kind="fleck"/>
  </>;
}

function Duodenum({ id }) {
  return <>
    <path d={PATHS.duodenum} className="d2-tissue" fill="none" stroke="#aa615b" strokeWidth="22" strokeLinecap="round"/>
    <path d={PATHS.duodenum} className="d2-tissue" fill="none" stroke={paint(id, 'duodenum')} strokeWidth="19.5" strokeLinecap="round"/>
    <path d="M306 412 Q290 407 280 423 C268 446 289 466 312 467 Q336 469 346 449" fill="none" stroke="#ffe0c1" strokeOpacity=".71" strokeWidth="1.65" strokeLinecap="round"/>
    <path d="M294 417q-4 0-6 6 m-5 4q2 2 5 2 m-6 8q2 2 6 1 m-3 9q3 0 6-3 m0 9q4-2 5-6 m3 11q3-2 4-7 m4 9q3-4 2-7 m6 8q3-3 2-6 m7 5q4-3 2-7 m8 4q1-5-2-7" fill="none" stroke="#ac645d" strokeWidth="1.1" strokeLinecap="round" opacity=".7"/>
    <path d="M278 428 Q279 436 288 440 Q292 441 293 443" fill="none" stroke="#527752" strokeWidth="2.25" strokeLinecap="round"/>
    <ellipse cx="288" cy="440" rx="2.7" ry="3.7" transform="rotate(-31 288 440)" fill="#d0af7e" stroke="#8c654f" strokeWidth=".75"/>
    <Particles name="gastricExit" count={3} kind="fluid"/>
    <Particles name="duodenalChyme" count={5} kind="fluid"/>
    <Particles name="ampullaMix" count={9} kind="fleck"/>
  </>;
}

const rugae = [
  'M344 363 C359 362 365 350 385 351 Q407 351 415 366',
  'M351 368 C366 369 372 356 391 359 Q407 361 415 373',
  'M357 374 Q366 378 380 369 C398 360 420 375 423 390',
  'M360 381 C378 386 378 372 395 374 Q413 376 419 391',
  'M365 387 C382 388 384 378 398 382 Q416 388 412 399',
  'M365 393 C385 390 388 385 401 391 Q408 396 400 407',
  'M359 403 Q371 393 392 396 Q401 399 390 410',
  'M353 409 C367 400 389 398 386 407 Q383 416 370 418',
  'M341 414 Q352 416 360 410 Q370 406 374 411 Q374 418 361 421',
  'M331 419 Q347 424 360 422 M337 426 Q365 438 394 427',
  'M407 408 Q414 404 420 397 M403 419 Q418 412 425 397',
];

function Stomach({ id }) {
  return <>
    <path id={id('stomach-wall')} data-move="stomachWall" d={STOMACH} className="d2-tissue" fill={paint(id, 'stomach')} stroke="#a1575d" strokeWidth="1.55"/>
    <g clipPath={paint(id, 'stomach-clip')}>
      <ellipse cx="375" cy="377" rx="76" ry="52" fill={paint(id, 'stomach-light')} className="d2-tissue"/>
      <g fill="none" strokeLinecap="round" className="d2-mucosa">
        {rugae.map(d => <path d={d} key={d} stroke="#a65159" strokeOpacity=".46" strokeWidth="2.15"/>)}
        {rugae.map(d => <path d={d} key={d} transform="translate(0 -1.15)" stroke="#ffcab1" strokeOpacity=".55" strokeWidth="1.1"/>)}
      </g>
      <path d="M358 355 C380 340 417 352 430 376 M430 408 C416 435 383 444 351 434" fill="none" stroke="#ffcab0" strokeOpacity=".71" strokeWidth="1.6" strokeLinecap="round"/>
      <g data-move="gastricMix" opacity="0">
        <path d="M311 427 C329 416 353 438 376 427 C401 416 425 417 434 399 L437 448 L313 451Z" fill="#f4ce91" opacity=".54"/>
        <path d="M312 427 C331 418 356 438 378 428 Q398 420 415 418" fill="none" stroke="#fff2c9" strokeWidth="1.35" opacity=".83"/>
      </g>
      <Wave name="gastricWave" count={2} color="#a3545c"/>
      <Particles name="gastricContents" count={14} kind="fluid"/>
      <Particles name="gastricSquirt" count={3} kind="fluid"/>
    </g>
    <g data-move="pylorus" transform="translate(310 417)">
      <path d="M-2-9 Q1-4-1-2 M-3 10 Q0 5-1 2" stroke="#94474f" strokeWidth="2.1" fill="none" strokeLinecap="round"/>
      <path d="M1-8Q3-4 2-2 M0 10Q3 5 2 3" stroke="#f8b295" strokeWidth="1" fill="none" strokeLinecap="round"/>
    </g>
  </>;
}

const bowelFolds = [
  [338,471,145], [323,477,175], [302,478,184], [282,477,181], [259,481,158], [246,493,94],
  [257,504,12], [278,508,-4], [299,505,-12], [321,500,-12], [347,496,-7], [372,495,6],
  [390,501,31], [396,514,113], [380,525,164], [355,528,180], [331,526,188], [305,522,188],
  [281,522,177], [258,525,157], [243,536,110], [250,548,34], [270,555,4], [294,553,-17],
  [315,547,-16], [337,543,-4], [361,543,2], [385,546,20], [397,557,90], [380,570,164],
  [355,574,190], [329,569,187], [305,570,172], [281,576,150], [271,587,105], [278,602,35],
  [299,607,3], [318,604,-23], [341,594,-18], [366,590,-3], [387,595,32], [394,608,100],
  [377,621,159], [354,626,180], [327,625,192], [300,617,202], [276,609,195], [251,604,182], [233,604,168],
];

function Bowel({ id }) {
  return <>
    <path d={PATHS.bowel} fill="none" stroke="#995b52" strokeOpacity=".2" strokeWidth="24.8" strokeLinecap="round" transform="translate(0 1.9)" className="d2-tissue"/>
    <path d={PATHS.bowel} fill="none" stroke="#ad6c60" strokeWidth="22.4" strokeLinecap="round" className="d2-tissue"/>
    <path d={PATHS.bowel} fill="none" stroke={paint(id, 'bowel')} strokeWidth="20.5" strokeLinecap="round" className="d2-tissue"/>
    <path d={PATHS.bowel} fill="none" stroke="#b76c60" strokeOpacity=".16" strokeWidth="14" strokeLinecap="round"/>
    <path d={PATHS.bowel} fill="none" stroke="#ffddba" strokeOpacity=".66" strokeWidth="2.2" strokeLinecap="round" transform="translate(0 -4)" className="d2-mucosa"/>
    <g className="d2-mucosa" fill="none" strokeLinecap="round">
      {bowelFolds.map(([x,y,a]) => <g key={x + ',' + y} transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d="M-2-8 Q2-3 1 1 M-1 5 L-2 8" stroke="#ac645c" strokeOpacity=".55" strokeWidth=".86"/>
        <path d="M-3.4-7 Q-.4-4-.4-1" stroke="#ffd3b3" strokeOpacity=".8" strokeWidth="1.1"/>
      </g>)}
    </g>
    <Wave name="segments" count={7}/>
    <Wave name="bowelWave" count={1}/>
    <Particles name="bowelChyme" count={17} kind="fluid"/>
    <Particles name="nutrients" count={21} kind="fleck"/>
    <Particles name="ilealChyme" count={3} kind="fluid"/>
  </>;
}

const haustra = [
  [209,608,-99,17,17], [208,583,-90,14,16], [208,556,-90,14,16], [208,529,-90,14,16],
  [208,503,-86,14,16], [213,478,-63,15,16], [233,465,2,16,16], [260,469,16,14,16],
  [287,477,13,15,16], [314,480,0,14,16], [342,478,-10,15,16], [368,472,-18,14,16],
  [393,462,-19,14,16], [418,460,14,15,16], [433,477,80,15,16], [434,502,93,15,16],
  [433,529,94,14,15], [432,555,88,14,15], [432,580,94,14,15], [425,604,121,15,15],
  [406,618,165,13,14], [383,623,169,12,13], [363,631,147,11,12],
  [356,647,75,10,11], [344,658,167,10,10], [333,665,113,9,9],
];

function Colon({ id }) {
  return <>
    <path d="M211 617 C211 630 213 638 201 642 C190 646 192 654 183 654" className="d2-tissue" fill="none" stroke="#a56555" strokeWidth="8" strokeLinecap="round"/>
    <path d="M211 617 C211 630 213 638 201 642 C190 646 192 654 183 654" className="d2-tissue" fill="none" stroke="#d49272" strokeWidth="5.6" strokeLinecap="round"/>
    <path d="M209 624 Q213 636 201 641" fill="none" stroke="#ebbd94" strokeWidth="1" strokeLinecap="round"/>
    <path d={PATHS.colon} stroke="#995c50" strokeOpacity=".17" strokeWidth="30" transform="translate(1 2.5)" fill="none" className="d2-tissue"/>
    <path d={PATHS.colon} stroke="#a76b57" strokeWidth="28" strokeLinecap="round" fill="none" className="d2-tissue"/>
    <path d={PATHS.colon} stroke={paint(id, 'colon')} strokeWidth="26" strokeLinecap="round" fill="none" className="d2-tissue"/>
    <g className="d2-tissue" fill={paint(id, 'colon')} stroke="#a46c57" strokeWidth=".85">
      {haustra.map(([x,y,a,rx,ry]) => <g key={x + ',' + y} transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d={`M${-rx} 0 C${-rx} ${-ry*.65} ${-rx*.61} ${-ry} 0 ${-ry} C${rx*.72} ${-ry} ${rx} ${-ry*.63} ${rx} 0 C${rx} ${ry*.62} ${rx*.63} ${ry} 0 ${ry} C${-rx*.73} ${ry} ${-rx} ${ry*.6} ${-rx} 0Z`}/>
        <path d={`M${-rx*.7} ${-ry*.27} Q${-rx*.31} ${-ry*.84} ${rx*.47} ${-ry*.61}`} fill="none" stroke="#ffdfb7" strokeOpacity=".75" strokeWidth="1.5" strokeLinecap="round"/>
        <path d={`M${-rx*.47} ${ry*.55} Q0 ${ry*.75} ${rx*.58} ${ry*.35}`} fill="none" stroke="#995649" strokeOpacity=".37" strokeWidth="1.45" strokeLinecap="round"/>
      </g>)}
    </g>
    <path d={PATHS.colon} fill="none" stroke="#8b5548" strokeWidth="2" strokeOpacity=".44" strokeLinecap="round" className="d2-mucosa"/>
    <path d={PATHS.colon} fill="none" stroke="#ffe1b3" strokeWidth="1.15" strokeOpacity=".57" transform="translate(-.6 -1.7)" strokeLinecap="round" className="d2-mucosa"/>
    <path d="M215 599 Q222 606 215 615 M219 603 Q222 607 218 611" stroke="#f7cbaa" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
    <Wave name="haustralWave" count={4} color="#9f634f"/>
    <Particles name="colonContents" count={12}/>
    <Particles name="water" count={12} kind="drop"/>
    <Particles name="sigmoidStool" count={1}/>
  </>;
}

function Rectum({ id }) {
  return <>
    <g data-move="rectalWall">
      <path d={rectalWall} className="d2-tissue" fill={paint(id, 'rectum')} stroke="#8a514a" strokeWidth="1.4"/>
      <path d="M327 659 C330 669 320 676 323 689 Q327 700 327 705 M338 669 Q345 685 339 695 M325 681 Q330 684 336 681 M325 691 Q331 694 337 691" fill="none" stroke="#f4c4a2" strokeOpacity=".7" strokeWidth="1.25" strokeLinecap="round"/>
      <path d="M328 670 Q325 680 330 688 Q335 696 332 709" fill="none" stroke="#7a4946" strokeOpacity=".55" strokeWidth="3.2" strokeLinecap="round"/>
    </g>
    <g data-move="innerSphincter" transform="translate(332 708)" fill="none" strokeLinecap="round">
      <path d="M-7-5 Q-4-1-5 6 M6-5 Q3-1 4 6" stroke="#914e53" strokeWidth="3.75"/>
      <path d="M-8-4 Q-5 0-6 4 M7-4 Q4 0 5 4" stroke="#ed9d91" strokeWidth="1"/>
    </g>
    <g data-move="outerSphincter" transform="translate(331 720)" fill="none">
      <path d="M-3-6 C-18-7-17 8-3 7 M3-6 C17-7 17 8 3 7" stroke="#995d53" strokeWidth="4.9" strokeLinecap="round" className="d2-tissue"/>
      <path d="M-5-5 Q-14-6-13 2 Q-10 6-5 5 M5-5 Q14-6 13 2 Q10 6 5 5" stroke="#e9ab93" strokeWidth="1.3" strokeLinecap="round"/>
    </g>
    <path d="M326 729 Q331 727 336 729" stroke="#713f43" strokeWidth="1.15" fill="none" strokeLinecap="round"/>
    <Particles name="rectalStool" count={1}/>
  </>;
}

export function VillusInset({ id }) {
  const [x, y] = VILLUS.center;
  return <g className="d2-inset" pointerEvents="none" aria-hidden="true">
    <path className="d2-inset-wire" d="M382 597 Q401 587 427 601" fill="none"/>
    <circle cx="382" cy="597" r="7" fill="none" className="d2-inset-wire"/>
    <circle cx={x} cy={y} r={VILLUS.radius + 2.5} className="d2-inset-rim"/>
    <g clipPath={paint(id, 'villus-clip')}>
      <path d={VILLUS.outline} fill={paint(id, 'villus-fill')} stroke="#b96d63" strokeWidth="1.3"/>
      <path d="M434 639 Q442 637 446 621 L453 594 Q459 572 469 579 Q480 582 487 607 L495 632 Q498 640 509 640" stroke="#ffe1c0" strokeWidth="3.8" fill="none"/>
      <path d="M446 621 L453 594 Q459 572 469 579 Q480 582 487 607 L495 632" stroke="#af665d" strokeDasharray=".6 2.5" strokeWidth="1.9" strokeLinecap="round" fill="none"/>
      <path d={VILLUS.capillary} fill="none" stroke="#ac4f68" strokeWidth="4" strokeLinecap="round"/>
      <path d="M454 646 Q452 638 459 615 L464 595 Q466 587 470 590" fill="none" stroke="#ef9da3" strokeWidth="1.1" strokeLinecap="round"/>
      <path d={VILLUS.lacteal} fill="none" stroke="#60865d" strokeWidth="4.6" strokeLinecap="round"/>
      <path d="M474 648 Q473 626 470 616 Q468 607 470 604" fill="none" stroke="#bbce8b" strokeWidth="1.7" strokeLinecap="round"/>
      <Particles name="villusAbsorption" count={9} kind="fleck"/>
    </g>
    <g className="d2-inset-text" textAnchor="middle">
      <text x={x} y="552" className="d2-inset-title">Vilus usus</text>
      <text x={x} y="672">Kapiler · Lakteal</text>
    </g>
    <g className="d2-inset-legend">
      <circle cx="410" cy="683" r="2.4" fill="#f2a43b"/><text x="415" y="686">Karbohidrat</text>
      <circle cx="466" cy="683" r="2.4" fill="#dc6fa6"/><text x="471" y="686">Protein</text>
      <circle cx="504" cy="683" r="2.4" fill="#90ab57"/><text x="509" y="686">Lemak</text>
    </g>
  </g>;
}

// Back-to-front order for the anterior trunk and the sagittal section.
const layers = {
  esofagus: Esophagus,
  rektum_anus: Rectum,
  usus_halus: Bowel,
  usus_besar: Colon,
  duodenum: Duodenum,
  pankreas: Pancreas,
  kandung_empedu: Gallbladder,
  hati: Liver,
  lambung: Stomach,
  faring: Pharynx,
  mulut: Mouth,
  kelenjar_ludah: Salivary,
};

export function Anatomy({ id, active, hovered, selected, onKeyboardSelect, onFocus }) {
  return Object.entries(layers).map(([organ, Shape]) =>
    <g
      key={organ}
      className="d2-organ"
      data-organ={organ}
      data-active={active?.includes(organ) ?? true}
      data-hover={hovered === organ}
      role="button"
      tabIndex={0}
      aria-label={ORGANS[organ].name}
      aria-pressed={selected === organ}
      onFocus={onFocus}
      onBlur={onFocus}
      onKeyDown={event => onKeyboardSelect(event, organ)}
    >
      <Shape id={id}/>
    </g>
  );
}

export function OverviewBolus() {
  return <Particles name="overviewBolus" count={1}/>;
}
