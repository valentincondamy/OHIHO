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
classButtons.forEach(button => button.addEventListener('click', () => chooseClass(button.dataset.class)));

// Trois instants illustrés d'un même combat. Les nombres sont des exemples de lecture du HUD.
const teamButtons = all('[data-team]');
const momentButtons = all('[data-moment]');
const moments = ['Préparation', 'Impact', 'Riposte'];
const roles = { tank: 'Tank', rogue: 'Assassin', heal: 'Soigneur', mage: 'Mage' };
const groups = [[], ['rogue'], ['tank','rogue'], ['tank','rogue','heal'], ['tank','rogue','heal','mage']];
let team = 3;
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
  const bars = groups[team].map(role => {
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
    return row;
  });
  $('threat').replaceChildren(...bars);
  $('raid-target').textContent = (moment === 2 ? 'Prochaine cible · ' : 'Cible du golem · ') + roles[focus];
}

function tactics(switched) {
  if (team === 1) {
    return {rogue: [
      'Attirez le poing du golem vers un côté de la salle et gardez une sortie. En solo, son attention reste sur vous.',
      'Esquivez au dernier instant. Son poing reste coincé dans la pierre. Accrochez vos grappins et prenez de la hauteur.',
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
    rogue: switched ? 'Le golem a survécu au deuxième coup. Vous avez l’aggro. Coupez les câbles et esquivez sa main avant qu’elle se referme.'
      : 'Vous frappez la nuque une fois et décrochez. Le Tank garde l’aggro et vous pouvez préparer le passage suivant.',
    heal: switched ? 'Interrompez l’amplification. Rejoignez l’Assassin pour le soigner dès qu’il est hors de portée de la main.'
      : full ? 'Si le Tank est en sécurité, amplifiez le Mage pendant la prochaine vague de sbires.' : 'Revenez vers le Tank. Restaurez ses PV avant le prochain impact et surveillez la menace de vos soins.',
    mage: switched ? 'Gelez le coude du golem pour laisser à l’Assassin le temps de s’échapper.' : 'Couvrez le groupe avec un sort de zone sur les nouvelles invocations.'
  };
}

function draw() {
  const solo = team === 1, full = team === 4, impact = moment === 1, riposte = moment === 2;
  const values = threatValues();
  const focus = groups[team].find(role => values[role] === 100);
  const turn = riposte && focus === 'rogue';
  const show = (part, yes) => $('raid-' + part).classList.toggle('off', !yes);
  const attr = (part, key, value) => $('raid-' + part).setAttribute(key, value);
  teamButtons.forEach(b => pressed(b, Number(b.dataset.team) === team));
  momentButtons.forEach(b => pressed(b, Number(b.dataset.moment) === moment));
  $('raid-risk').hidden = solo || !riposte;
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
  attr('arc','d',solo ? 'M156 166Q108 8 397 29' : 'M' + (landingX+5) + ' 167Q' + (landingX+28) + ' 45 467 31');
  attr('grapple','d','M' + (landingX-24) + ' 145 381 112M' + (landingX-23) + ' 149 395 118');
  attr('look','d',turn ? 'M402 90Q454 57 ' + (landingX-15) + ' 94' : solo && impact ? 'M278 90Q320 1 381 13' : 'M278 90Q229 67 184 97');
  attr('focus','x',turn ? landingX-2 : solo && impact ? 394 : 169);
  attr('focus','y',turn ? 102 : solo && impact ? 16 : 103);
  $('raid-rogue-name').style.left = impact ? '69%' : x/640 * 100 + '%';
  $('raid-rogue-name').classList.toggle('focused', focus === 'rogue');
  $('raid-tank-name').classList.toggle('focused', focus === 'tank');
  attr('drawing','aria-label',moments[moment] + '. ' + groups[team].map(r=>roles[r]).join(', ') + '. Le golem cible ' + (focus === 'rogue' ? 'l’Assassin.' : 'le Tank.'));
  // Un seul faisceau à la fois, connecté à la cible choisie à cet instant.
  const link = $('raid-beam');
  const onRogue = impact || (riposte && turn);
  link.setAttribute('d', onRogue ? (impact ? 'M82 124Q190 -24 400 26' : 'M82 124Q280 -20 ' + (landingX-16) + ' 136')
    : full && riposte ? 'M82 124Q299 -47 572 126' : 'M82 124Q120 76 164 129');
  show('ward', !moment);
  show('pulse',riposte && (turn || !full));
}
teamButtons.forEach(button => button.addEventListener('click', () => {team = Number(button.dataset.team);draw()}));
momentButtons.forEach(button => button.addEventListener('click', () => {moment = Number(button.dataset.moment);draw()}));
$('raid-extra').addEventListener('change',draw);
draw();
