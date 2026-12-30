import { kur as noKur } from './parca/konteyner-no.js';
import { kur as ucretKur } from './parca/ucret.js';
import { kur as rotaKur } from './parca/rota-kutu.js';
noKur(document.querySelector('#mini-no')); ucretKur(document.querySelector('#mini-ucret')); rotaKur(document.querySelector('[data-rota-kutu]'));
