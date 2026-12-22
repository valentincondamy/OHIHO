'use strict';

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const pressed = (button, active) => button.setAttribute('aria-pressed', String(active));

const classButtons = all('[data-class]');
function chooseClass(name) {
  classButtons.forEach(button => {
    const active = name === button.dataset.class;
    pressed(button, active);
    $(button.getAttribute('aria-controls')).hidden = !active;
  });
  all('[data-specific]').forEach(detail => detail.hidden = detail.dataset.specific !== name);
}
classButtons.forEach(button => button.addEventListener('click', () => {
  chooseClass(button.dataset.class);
  history.replaceState(history.state, '', '#' + button.id);
}));

// Trois instants illustrés d'un même combat. Les nombres sont des exemples de lecture du HUD.
const teamButtons = all('[data-team]');
const momentButtons = all('[data-moment]');
const moments = ['Préparation', 'Impact', 'Riposte'];
const roles = { tank: 'Tank', rogue: 'Assassin', heal: 'Soigneuse', mage: 'Mage' };
const groups = [[], ['rogue'], ['tank','rogue'], ['tank','rogue','heal'], ['tank','rogue','heal','mage']];
let team = 4;
let moment = 1;

function threatValues() {
  if (team === 1) return {rogue: 100};
  if (moment === 0) return {tank: 100, rogue: 48, heal: 16, mage: 38};
  if (moment === 1) return {tank: 100, rogue: 75, heal: 24, mage: 55};
  return $('raid-extra').checked
    ? {tank: 94, rogue: 100, heal: 32, mage: 64}
    : {tank: 100, rogue: 92, heal: 32, mage: 64};
}

function showThreat(values, focus) {
  // Garder les barres en place pour voir qui dépasse qui, même en changeant de groupe.
  for (const role of Object.keys(roles)) {
    const current = $('threat').querySelector('[data-role="' + role + '"]');
    if (current) {
      current.hidden = !groups[team].includes(role);
      current.classList.toggle('focus', role === focus);
      current.querySelector('.gauge-label span:last-child').textContent = (values[role] ?? 0) + ' %';
      current.querySelector('.track > div').style.width = (values[role] ?? 0) + '%';
      continue;
    }
    const row = document.createElement('div');
    row.className = 'gauge' + (role === focus ? ' focus' : '');
    row.dataset.role = role;
    const label = document.createElement('div');
    label.className = 'gauge-label';
    const name = document.createElement('span');
    name.textContent = roles[role];
    const value = document.createElement('span');
    value.textContent = values[role] + ' %';
    label.append(name, value);
    const track = document.createElement('div');
    track.className = 'track';
    track.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('div');
    fill.style.width = values[role] + '%';
    track.append(fill);
    row.append(label, track);
    row.hidden = !groups[team].includes(role);
    $('threat').append(row);
  }
  $('raid-target').dataset.role = focus;
  $('raid-target').textContent = (moment === 2 ? 'Prochaine cible · ' : 'Cible du golem · ') + roles[focus];
}

function tactics(switched) {
  if (team === 1) {
    return {rogue: [
      'Attirez le poing du golem vers un côté de la salle et gardez une sortie. En solo, son attention reste sur vous.',
      'Faites une roulade sur le côté au dernier instant. Le poing du golem se coince dans la pierre. Lancez vos grappins et prenez de la hauteur.',
      'Frappez la nuque puis décrochez avant qu’il puisse vous saisir. S’il survit, provoquez une autre frappe lourde.'
    ][moment]};
  }
  const cover = team > 2;
  const full = team === 4;
  if (moment === 0) return {
    tank: 'Provoquez le golem avant qu’il arme son coup. Orientez-le de façon à présenter son dos à l’Assassin.',
    rogue: 'Attendez que le golem regarde le Tank pour accrocher vos grappins à son épaule.',
    heal: 'Amplifiez la résistance du Tank et restez en dehors de la zone d’impact.',
    mage: 'Regroupez les sbires dans votre zone de dégâts. Gelez l’épaule du golem pour ralentir son geste.'
  };
  if (moment === 1) return {
    tank: cover ? 'Parez dans la direction du coup. Une parade parfaite accroît la menace. Avec l’épée, visez ensuite la cheville pour le faire plier.'
      : 'Parez au dernier instant pour garder son attention. Sans soins, économisez votre endurance pour le coup suivant.',
    rogue: 'Lâchez les grappins au sommet de votre trajectoire. Le golem fait face au Tank et expose sa nuque.',
    heal: 'Après le choc, passez au soin si le Tank a perdu des PV. Si sa parade est parfaite, amplifiez aussitôt les dégâts de l’Assassin.',
    mage: 'Ralentissez la rotation du golem en gelant sa cheville. L’Assassin a plus de temps pour viser la nuque.'
  };
  return {
    tank: switched ? 'L’Assassin vient de vous dépasser. Si votre provocation est disponible, attirez le golem avant qu’il arme sa prochaine frappe.'
      : 'La provocation expire. Votre dernière parade a généré assez de menace pour garder le golem face à vous.',
    rogue: switched ? 'Le golem a survécu au deuxième coup. Vous avez l’aggro. Coupez les câbles et esquivez sa main avec une roulade dès que vous touchez le sol.'
      : 'Vous frappez la nuque une fois et décrochez. Le Tank garde l’aggro et vous pouvez préparer le passage suivant.',
    heal: switched ? 'Interrompez l’amplification. Rejoignez l’Assassin pour le soigner dès qu’il est hors de portée de la main.'
      : full ? 'Si le Tank est en sécurité, amplifiez la Mage pendant la prochaine vague de sbires.' : 'Revenez vers le Tank. Restaurez ses PV avant le prochain impact et surveillez la menace de vos soins.',
    mage: switched ? 'Gelez le coude du golem pour laisser à l’Assassin le temps de s’échapper.' : 'Couvrez le groupe avec un sort de zone sur les nouvelles invocations.'
  };
}

function draw(animate = false) {
  const solo = team === 1, full = team === 4, impact = moment === 1, riposte = moment === 2;
  const values = threatValues();
  const focus = groups[team].find(role => values[role] === 100);
  const turn = riposte && focus === 'rogue';
  const show = (part, yes) => $('raid-' + part).classList.toggle('off', !yes);
  const attr = (part, key, value) => $('raid-' + part).setAttribute(key, value);
  teamButtons.forEach(b => pressed(b, Number(b.dataset.team) === team));
  momentButtons.forEach(b => pressed(b, Number(b.dataset.moment) === moment));
  $('raid-risk').hidden = solo || !riposte;
  $('consequence').dataset.role = focus;
  $('consequence').textContent = turn ? 'Le golem se retourne contre l’Assassin.' : 'Le Tank garde l’aggro.';
  showThreat(values, focus);
  const copy = tactics(turn);
  for (const role of Object.keys(roles)) {
    const active = groups[team].includes(role);
    all('#tactics [data-role="' + role + '"]').forEach(node => node.hidden = !active);
    $('raid-' + role + '-move').textContent = active ? copy[role] : '';
  }
  show('aids', team >= 3);
  show('healer-name', team >= 3);
  show('green', team >= 3);
  show('tank', !solo);
  show('tank-name', !solo);
  show('mage', full);
  show('mage-name', full);
  show('side', !solo && !moment);
  show('flight', impact);
  show('ground', !impact);
  show('slam', impact);
  show('blue', impact || (!solo && !riposte));
  $('raid-blue').textContent = impact ? 'Trajectoire' : 'Grappins';
  const landingX = full ? 493 : 548;
  const x = solo && !moment ? 166 : landingX;
  attr('main','transform',turn ? 'translate(680 0) scale(-1 1)' : 'translate(0 0)');
  attr('ground','transform','translate(' + x + ' 188) scale(' + (solo && !moment ? '-1.15' : '1.15') + ' 1.15)');
  attr('arc','d',solo ? 'M90 166Q44 1 397 29' : 'M' + (landingX+5) + ' 167Q' + (landingX+28) + ' 45 467 31');
  attr('grapple','d','M' + (landingX-24) + ' 145 381 112M' + (landingX-23) + ' 149 395 118');
  attr('look','d',turn ? 'M402 90Q454 57 ' + (landingX-15) + ' 94' : solo && impact ? 'M278 90Q320 1 381 13' : 'M278 90Q229 67 184 97');
  attr('focus','x',turn ? landingX-2 : solo && impact ? 394 : 169);
  attr('focus','y',turn ? 102 : solo && impact ? 16 : 103);
  $('raid-rogue-name').style.left = impact ? '69%' : x/640 * 100 + '%';
  $('raid-rogue-name').classList.toggle('focused', focus === 'rogue');
  $('raid-tank-name').classList.toggle('focused', focus === 'tank');
  attr('drawing','aria-label',moments[moment] + '. ' + groups[team].map(r=>roles[r]).join(', ') + '. Le golem cible ' + (focus === 'rogue' ? 'l’Assassin.' : 'le Tank.'));
  if (solo && impact) attr('drawing','aria-label','L’Assassin esquive le poing du golem en roulade, puis s’élance au grappin vers la nuque.');
  // Un seul faisceau à la fois, connecté à la cible choisie à cet instant.
  const link = $('raid-beam');
  const onRogue = impact || (riposte && turn);
  // L'arc doré indique l’amplification, le ruban vert indique un soin.
  const boosting = !riposte || (full && !turn);
  link.setAttribute('stroke', boosting ? 'var(--light)' : 'var(--aid)');
  $('raid-green').textContent = boosting ? 'Amplification' : 'Soin';
  $('raid-green').classList.toggle('boost', boosting);
  link.setAttribute('d', onRogue ? (impact ? 'M82 124Q190 -24 400 26' : 'M82 124Q280 -20 ' + (landingX-16) + ' 136')
    : full && riposte ? 'M82 124Q299 -47 572 126' : 'M82 124Q120 76 164 129');
  show('ward', !moment);
  show('pulse',!boosting);
  if (animate) animateRaid(solo, impact, turn);
}

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const sizeButton = $('text-size');
function setSize(large) {
  document.documentElement.classList.toggle('large-type', large);
  pressed(sizeButton, large);
  sizeButton.textContent = large ? 'A−' : 'A+';
  sizeButton.title = large ? 'Taille de texte normale' : 'Agrandir le texte';
}
try { setSize(localStorage.getItem('ohiho-plan-large') === 'true'); } catch { setSize(false); }
sizeButton.addEventListener('click', () => {
  const large = sizeButton.getAttribute('aria-pressed') !== 'true';
  setSize(large);
  try { localStorage.setItem('ohiho-plan-large', String(large)); } catch {}
});

const chapters = all('nav a').map(link => ({link, section: $(link.hash.slice(1))}));
let activeChapter;
function updateReading() {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const fraction = Math.min(1, Math.max(0, scrollY / max));
  $('reading-progress').style.transform = 'scaleX(' + fraction + ')';
  const current = fraction === 1 ? chapters.at(-1) :
    chapters.findLast(item => item.section.getBoundingClientRect().top <= innerHeight * .35);
  if (current === activeChapter) return;
  activeChapter?.link.removeAttribute('aria-current');
  current?.link.setAttribute('aria-current', 'location');
  activeChapter = current;
}
window.addEventListener('scroll', updateReading, {passive:true});
new ResizeObserver(updateReading).observe(document.body);

all('.landmarks button').forEach(button => button.addEventListener('click', () => {
  const more = $(button.getAttribute('aria-controls'));
  more.hidden = !more.hidden;
  button.setAttribute('aria-expanded', String(!more.hidden));
}));

if (!motion.matches) {
  const sparks = document.querySelector('.sparks');
  for (let i=0; i<20; i++) {
    const spark = document.createElement('i');
    spark.style.left = 43 + Math.random()*54 + '%';
    spark.style.bottom = Math.random()*38 + '%';
    spark.style.animationDelay = Math.random()*1.7 + 's';
    sparks.append(spark);
  }
}

// Les positions sont celles du tracé de chaque schéma, indépendantes de la taille de l'écran.
function swing(actor, path, endX, endY, delay) {
  const length = path.getTotalLength();
  const keys = [];
  for (let i=0; i<=32; i++) {
    const point = path.getPointAtLength(length*i/32);
    keys.push({transform:'translate(' + (point.x-endX) + 'px,' + (point.y-endY) + 'px) rotate(' + (i-32)*2.8 + 'deg)', opacity:1});
  }
  keys.push({transform:'translate(0,0)', opacity:1});
  actor.animate(keys, {duration:1050, delay, easing:'cubic-bezier(.36,.03,.35,1)', fill:'backwards'});
  actor.animate([{opacity:0},{opacity:0}], {duration:delay});
}
function dodge(actor) {
  actor.animate([
    {transform:'translateX(36px) rotate(0deg)',opacity:0},
    {transform:'translate(32px,-2px) rotate(-35deg)',opacity:1,offset:.1},
    {transform:'translate(12px,-3px) rotate(-225deg)',opacity:1,offset:.65},
    {transform:'translateX(0) rotate(-360deg)',opacity:0}
  ], {duration:565});
}
function flash(el,delay=0) {
  el.animate([{filter:'none'},{filter:'brightness(1.7) drop-shadow(0 0 5px #ffd39e)'},{filter:'none'}],{duration:480,delay});
}
function cancelScene(scene) {
  scene.getAnimations({subtree:true}).forEach(animation => {
    if (!animation.animationName) animation.cancel();
  });
}
function demoDodge() {
  if (motion.matches) return;
  const scene = document.querySelector('#fiche-assassin .duel');
  cancelScene(scene);
  dodge(scene.querySelector('.rolling'));
  scene.querySelector('.at-rest').animate([{opacity:0},{opacity:1}],{delay:420,duration:150,fill:'backwards'});
  scene.querySelector('.anchor-lines').animate([{opacity:0},{opacity:1}],{delay:530,duration:220,fill:'backwards'});
  swing($('airborne'), $('swing-path'), 247, 28, 790);
  flash(scene.querySelector('.weak-spot'), 1760);
}
$('show-dodge').addEventListener('click', demoDodge);
classButtons[0].addEventListener('click', demoDodge);

function animateRaid(solo, impact, turn) {
  cancelScene($('raid-drawing'));
  if (motion.matches) return;
  if (impact) {
    if (solo) dodge($('raid-roll'));
    swing($('raid-air'), $('raid-arc'), 433, 30, solo ? 540 : 0);
    $('raid-cable').animate([{opacity:0},{opacity:1}],{delay:solo ? 1350 : 810,duration:150,fill:'backwards'});
    flash($('raid-slam'), 180);
  } else if (turn) {
    $('raid-main').animate([
      {transform:'translateX(680px) scaleX(-1) translateX(10px)'},
      {transform:'translateX(680px) scaleX(-1)'}
    ],{duration:280,easing:'ease-out'});
  }
  flash($('raid-focus'), solo && impact ? 1450 : 100);
}

const play = $('play-raid');
let timer = null;
function stopPlayback() {
  clearTimeout(timer);
  timer = null;
  play.classList.remove('playing');
  play.querySelector('use').setAttribute('href', '#play');
  play.querySelector('span').textContent = 'Animer le combat';
}
function nextMoment() {
  moment++;
  draw(true);
  if (moment === 2) stopPlayback();
  else timer = setTimeout(nextMoment, 3400);
}
play.addEventListener('click', () => {
  if (timer !== null) {
    stopPlayback();
    cancelScene($('raid-drawing'));
    return;
  }
  play.classList.add('playing');
  play.querySelector('use').setAttribute('href', '#stop');
  play.querySelector('span').textContent = 'Arrêter la séquence';
  moment = -1;
  nextMoment();
});
teamButtons.forEach(button => button.addEventListener('click', () => {
  stopPlayback();
  team = Number(button.dataset.team);
  draw(true);
}));
momentButtons.forEach(button => button.addEventListener('click', () => {
  stopPlayback();
  moment = Number(button.dataset.moment);
  draw(true);
}));
$('raid-extra').addEventListener('change', () => draw(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) stopPlayback(); });
motion.addEventListener('change', () => {
  stopPlayback();
  cancelScene($('raid-drawing'));
  cancelScene($('fiche-assassin'));
});
draw();

// Démonstration du passage entre les deux premiers étages.
const gate = $('passage');
const gateButton = $('gate-button');
const gateStates = {
  locked: ['Étage 1 sur 100', 'Porte dimensionnelle fermée',
    'Le golem de pierre garde le passage. Il faut le vaincre pour quitter cet étage.', 'Vaincre le golem', 'open'],
  open: ['Étage 1 sur 100 · Boss vaincu', 'La porte s’ouvre',
    'Le golem est tombé. Franchissez la porte dimensionnelle pour rejoindre le monde suivant avec votre équipement et votre butin.', 'Franchir la porte', 'crossed'],
  crossed: ['Étage 2 sur 100', 'Un nouveau monde',
    'Un autre ciel s’étend au-dessus de vous. Explorez ce monde pour découvrir ses ressources, ses créatures et le boss qui garde le passage vers le troisième étage.', 'Revoir l’étage 1', 'locked']
};
gateButton.addEventListener('click', () => {
  const state = gateStates[gate.dataset.state][4];
  gate.dataset.state = state;
  const [level, title, copy, action] = gateStates[state];
  gate.querySelector('.gate-label').textContent = level;
  gate.querySelector('h3').textContent = title;
  gate.querySelector('.gate-copy').textContent = copy;
  gateButton.querySelector('span').textContent = action;
  if (!motion.matches) flash(gate.querySelector('.portal'));
});

// Une adresse par portrait pour retrouver directement une classe.
function selectPortraitFromUrl() {
  const match = classButtons.find(b => '#' + b.id === location.hash);
  if (match) chooseClass(match.dataset.class);
}
window.addEventListener('hashchange', selectPortraitFromUrl);
selectPortraitFromUrl();
