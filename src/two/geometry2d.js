export const FRAME = [0, 0, 640, 800];

// Bounds are [left, top, right, bottom]. Anchors sit on the illustrated tissue.
export const ORGANS = {
  mulut:          { name: 'Rongga mulut',    color: '#D9707F', bounds: [222, 106, 307, 169], anchor: [246, 133], side: -1, dy: -17 },
  kelenjar_ludah: { name: 'Kelenjar ludah',  color: '#E7B36A', bounds: [248, 119, 326, 178], anchor: [307, 137], side: 1,  dy: -28 },
  faring:         { name: 'Faring',         color: '#C9677A', bounds: [282, 111, 325, 219], anchor: [312, 177], side: 1,  dy: -5 },
  esofagus:       { name: 'Esofagus',       color: '#C45C6E', bounds: [303, 195, 348, 380], anchor: [319, 280], side: 1,  dy: -7 },
  hati:           { name: 'Hati',           color: '#8E3B3B', bounds: [187, 313, 346, 413], anchor: [221, 353], side: -1, dy: -18 },
  kandung_empedu: { name: 'Kandung empedu', color: '#5E8C4A', bounds: [243, 374, 292, 446], anchor: [254, 392], side: -1, dy: 8 },
  lambung:        { name: 'Lambung',        color: '#D46A6A', bounds: [304, 342, 442, 447], anchor: [408, 389], side: 1,  dy: -36 },
  pankreas:       { name: 'Pankreas',       color: '#E4B98A', bounds: [283, 383, 435, 455], anchor: [386, 437], side: 1,  dy: 12 },
  duodenum:       { name: 'Duodenum',       color: '#E08A7A', bounds: [268, 400, 355, 474], anchor: [281, 446], side: -1, dy: 6 },
  usus_halus:     { name: 'Jejunum & ileum', color: '#E59A8C', bounds: [209, 443, 412, 639], anchor: [376, 546], side: 1,  dy: 12 },
  usus_besar:     { name: 'Usus besar',     color: '#C98B6B', bounds: [180, 439, 455, 678], anchor: [206, 542], side: -1, dy: 0 },
  rektum_anus:    { name: 'Rektum & anus',  color: '#B07360', bounds: [307, 650, 356, 748], anchor: [332, 695], side: 1,  dy: 12 },
};

// Route direction follows the movement of luminal contents or secretions.
export const PATHS = {
  oral: 'M244 138 C259 135 273 134 281 137 C295 140 304 149 308 163',
  swallow: 'M244 138 C259 135 273 134 281 137 C295 140 304 149 308 163 C316 179 313 190 315 203 C316 213 317 220 317 232',
  esophagus: 'M315 200 C317 215 315 230 318 249 C322 276 316 294 319 319 C321 336 323 352 332 367 C335 372 339 377 345 382',
  gastric: 'M345 382 C353 368 378 360 396 373 C420 390 412 410 392 420 C372 433 350 430 330 421 C324 419 316 417 310 417',
  emptying: 'M341 426 C331 422 321 417 310 417 C299 414 289 416 284 425 C282 429 282 433 285 439',
  duodenum: 'M310 417 C299 414 289 416 284 425 C276 443 291 460 311 462 C331 464 345 454 343 439',
  bowel: 'M343 439 C353 459 343 476 320 478 C293 481 252 468 245 490 C237 510 271 510 302 504 C337 498 388 485 396 507 C404 530 362 532 323 525 C294 520 246 515 242 538 C238 558 274 564 305 551 C331 540 371 538 392 549 C411 561 386 582 346 572 C308 562 271 569 269 588 C267 609 300 614 327 600 C350 588 383 580 392 598 C407 626 352 635 312 621 C276 607 249 594 217 608',
  colon: 'M210 615 C203 604 207 589 208 573 L207 505 C207 480 213 464 231 465 C261 466 280 480 314 480 C355 481 381 466 407 458 C428 453 437 467 435 489 L432 550 C432 572 435 590 426 606 C414 630 385 617 363 630 C348 639 368 650 350 659 C343 662 334 658 332 669',
  rectum: 'M332 669 C326 681 337 693 333 704 L331 722 C329 733 331 743 330 752',
  ileocecal: 'M262 603 C246 599 231 603 217 608 Q212 614 209 609 C205 604 207 594 208 581',
  rectalEntry: 'M371 626 C346 636 369 649 350 659 C343 662 334 658 332 669 C328 678 332 687 333 697',
  liverDuct: 'M300 364 C290 374 272 376 276 392 Q278 406 280 411',
  bile: 'M254 388 C258 397 269 397 276 401 Q281 405 280 411 C278 423 278 435 288 440',
  pancreatic: 'M425 412 C403 416 390 422 365 426 C335 429 314 428 300 434 Q293 437 288 440',
  ampulla: 'M288 440 C283 444 288 452 297 457',
  parotid: 'M307 133 C299 128 289 132 280 133 Q271 134 269 140',
  submandibular: 'M291 164 C285 162 278 160 270 157 Q264 155 259 151',
  sublingual: 'M268 154 Q259 156 254 151',
};

export const STOMACH = 'M330 359 C340 357 346 360 352 354 C366 339 390 340 410 350 C436 363 444 390 435 411 C426 435 399 448 368 446 C349 445 335 438 323 432 C316 429 310 431 306 426 C303 422 304 414 308 410 C313 405 323 410 330 408 C344 405 351 398 349 389 C347 381 338 379 332 374 C328 370 327 363 330 359Z';

export const STEPS = [
  { focus: ['mulut', 'kelenjar_ludah'], duration: 5900, bounds: [196, 82, 348, 199] },
  { focus: ['mulut', 'faring'], duration: 6000, bounds: [199, 86, 350, 233] },
  { focus: ['esofagus'], duration: 7000, bounds: [277, 182, 371, 405] },
  { focus: ['lambung'], duration: 10000, bounds: [272, 319, 461, 469] },
  { focus: ['duodenum', 'hati', 'kandung_empedu', 'pankreas'], duration: 8400, bounds: [169, 307, 455, 489] },
  { focus: ['usus_halus'], duration: 11000, bounds: [191, 437, 530, 689] },
  { focus: ['usus_besar'], duration: 11200, bounds: [171, 430, 468, 683] },
  { focus: ['rektum_anus', 'usus_besar'], duration: 7900, bounds: [249, 577, 457, 760] },
];

export const VILLUS = {
  center: [474, 611],
  radius: 50,
  outline: 'M428 639 Q441 642 444 626 L452 594 Q458 570 469 577 Q481 581 487 601 L495 625 Q500 641 519 636 L519 674 H428Z',
  capillary: 'M453 651 Q450 641 457 618 L461 594 Q465 580 471 590 Q476 594 479 610 L489 646',
  lacteal: 'M474 650 Q474 631 470 616 Q466 606 470 601',
};
