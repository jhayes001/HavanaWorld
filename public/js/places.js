// Havana World: buildings on the map, the rooms inside, hidden stickers, challenges and words.
// To add a place: push one more entry to HW.places and give it rooms. Price 0 = open from the start.
{
const { C, E, R, P, L, G, star, heart, flower, dk, lt, grad, mv, flutter, bird } = HW.A;
const W = HW.ROOM_W = 1400, FL = HW.FLOOR = 560;
const inside = (pat, floor, trim) => c => {
  let s = R(0, -200, W, FL + 200, 0, c[0]);
  if (pat === 'stripes') for (let x = 0; x < W; x += 100) s += R(x, -200, 50, FL + 200, 0, c[1]);
  if (pat === 'dots' || pat === 'hearts' || pat === 'stars') for (let y = -160; y < FL - 20; y += 90) for (let x = (y / 90 & 1) * 60 + 30; x < W; x += 120) s += pat === 'dots' ? C(x, y, 9, c[1]) : pat === 'hearts' ? heart(x, y, 9, c[1]) : star(x, y, 9, c[1]);
  if (pat === 'bricks') for (let y = -200, i = 0; y < FL; y += 60, i++) for (let x = -(i % 2) * 70; x < W; x += 140) s += R(x + 4, y + 4, 132, 52, 9, c[1]);
  if (pat === 'planks') for (let y = -200; y < FL; y += 70) s += L(`M0 ${y}H${W}`, c[1], 5);
  s += R(0, FL, W, 300, 0, floor) + R(0, FL - 22, W, 26, 0, trim);
  for (let i = -8; i < 20; i++) s += L(`M${W / 2 + (i - 6) * 110} ${FL + 6}L${W / 2 + (i - 6) * 170} 860`, dk(floor, .08), 4);
  return s;
};
const cloud = (x, y, k = 1, f = '#fff') => G(`translate(${x} ${y}) scale(${k})`, mv('drift', E(0, 0, 80, 26, f) + C(-30, -14, 30, f) + C(16, -24, 38, f) + C(52, -8, 24, f), x / 100));
const sky = c => grad(c[0], c[1], f => R(0, -200, W, 900, 0, f)) + (c[2] ? [[120, 60], [300, 150], [520, 40], [760, 120], [980, 50], [1200, 130], [1320, 30], [640, 210], [60, 230]].map((p, i) => mv('twinkle', star(p[0], p[1], 5, '#fff3b0'), i)).join('') + C(1130, 90, 52, '#fff3c4') + C(1152, 78, 44, c[0]) : mv('sun', C(1130, 90, 58, '#ffe27a')) + cloud(260, 120) + cloud(720, 70, .8) + cloud(1290, 210, .7));
const SKIES = [['#7fd0f7', '#dff5ff'], ['#ffb199', '#ffe6b8'], ['#2c3670', '#6a6fb8', 1], ['#a9e8d8', '#f4fff0']];
const room = (id, o) => { HW.rooms[id] = o; };

room('bedroom', { name: 'My bedroom', bg: inside('hearts', '#f3cfa0', '#fff'), walls: [['#ffe1ea', '#ffd0de'], ['#d9f3ff', '#c4e9fb'], ['#fff1c7', '#ffe6a3'], ['#e6dcff', '#d8caff'], ['#d9f5e6', '#c3ecd6']],
  fixed: [['window', 700, 420], ['shelf', 1010, 330], ['picture', 420, 360], ['rug', 720, 720], ['bed', 250, 610], ['lamp', 480, 600], ['wardrobe', 1000, 600], ['toybox', 1250, 640]], loose: [['teddy', 250, 508], ['book', 660, 700]], secret: { lamp: 'teddy', picture: 'yarn', window: 'balloon' } });
room('kitchen', { name: 'My kitchen', bg: inside('dots', '#f6e3c3', '#fff'), walls: [['#d6f5ee', '#bdece1'], ['#fff1c7', '#ffe6a3'], ['#ffe1ea', '#ffd0de'], ['#d9f3ff', '#c4e9fb']],
  fixed: [['window', 700, 370], ['fridge', 150, 610], ['stove', 370, 600], ['sink', 620, 600], ['table', 1000, 690], ['stool', 800, 720], ['stool', 1210, 720], ['shelf', 1100, 330]], loose: [['cookie', 960, 560], ['juice', 1050, 560], ['plant', 1190, 310]], secret: { fridge: 'icecream', sink: 'duck', stove: 'cookie' } });
room('park', { name: 'Sunny Park', out: 1, walls: SKIES, bg: c => sky(c) + P('M0 470Q300 330 640 450T1400 410V900H0Z', c[2] ? '#5a8f6a' : '#a6dd8a') + P('M0 560Q360 500 740 552T1400 540V900H0Z', c[2] ? '#4a7f5a' : '#86cf72') + P('M560 860Q640 660 980 560L1040 560Q860 680 900 860Z', c[2] ? '#b9a98a' : '#f4e2b6') + (c[2] ? '' : bird(-60, 170) + flutter(560, 470, '#ffb04d', 1) + flutter(1080, 420, '#9b78ee', 4)),
  fixed: [['tree', 150, 590], ['slide', 430, 620], ['swing', 1240, 600], ['bench', 740, 590], ['blossom', 960, 580], ['pond', 1130, 770], ['bush', 60, 770], ['gamestand', 660, 780]], loose: [['ball', 330, 740], ['kite', 860, 700], ['flower', 420, 780]], secret: { bush: 'mushroom', pond: 'flower', tree: 'butterflytoy' }, game: 'catch' });
room('boutique', { name: 'Dress-up Shop', bg: inside('stripes', '#ffe2c4', '#ffd04d'), walls: [['#ffe9f0', '#ffdbe7'], ['#e3f8f4', '#cff1ea'], ['#fff5d6', '#ffecb5'], ['#ece4ff', '#ddd0ff']],
  fixed: [['shelf', 710, 270], ['rack', 200, 610], ['mirror', 450, 610], ['counter', 720, 620], ['shoeshelf', 960, 600], ['rack', 1220, 610], ['pouf', 560, 770], ['giftpile', 1010, 770]], loose: [['gift', 680, 474], ['tiara', 960, 386]], secret: { mirror: 'tiara', giftpile: 'gift', counter: 'gem' } });
room('petshop', { name: 'Pet House', bg: inside('dots', '#e8d9f5', '#fff'), walls: [['#fdebc8', '#fbdfa9'], ['#d9f3ff', '#c4e9fb'], ['#ffe1ea', '#ffd0de'], ['#dcf5d9', '#c6ebc1']],
  fixed: [['picture', 540, 330], ['window', 860, 380], ['fishtank', 220, 600], ['doghouse', 470, 610], ['cattower', 1230, 620], ['petbed', 800, 670], ['bowl', 620, 770], ['yarnbasket', 1020, 650]], loose: [['yarn', 900, 750], ['bone', 520, 760]], secret: { fishtank: 'fish', doghouse: 'bone', bowl: 'carrot' }, game: 'match', pets: 1 });
room('bakery', { name: 'Cupcake Cafe', bg: inside('stripes', '#ffd9b8', '#ff8fb0'), walls: [['#fff4d9', '#ffecc0'], ['#ffe1ea', '#ffd0de'], ['#d6f5ee', '#bdece1']],
  fixed: [['menu', 660, 340], ['window', 1080, 380], ['oven', 170, 610], ['mixer', 390, 600], ['cakecase', 680, 640], ['cafetable', 1080, 720], ['stool', 930, 740], ['stool', 1240, 740]], loose: [['cupcake', 1130, 604], ['donut', 620, 430]], secret: { cakecase: 'cupcake', mixer: 'donut', menu: 'pizza' }, game: 'cake' });
room('beach', { name: 'Shell Beach', out: 1, walls: SKIES, bg: c => sky(c) + grad(c[2] ? '#2f5a96' : '#42b8e8', c[2] ? '#4f86c4' : '#9be4f5', f => R(0, 340, W, 300, 0, f)) + mv('drift', L('M80 400h90M340 440h70M620 390h100M1010 430h80M1240 390h90', '#fff', 7, 'opacity=".6"')) + mv('wave', P('M-60 540Q180 510 360 545T720 540T1080 545T1460 535V900H-60Z', '#fff', 'opacity=".8"')) + (c[2] ? '' : bird(-60, 200)) + P('M0 560Q180 530 360 565T720 560T1080 565T1400 555V900H0Z', c[2] ? '#c9b48c' : '#ffe6ae'),
  fixed: [['boat', 760, 520], ['palm', 160, 640], ['umbrella', 460, 680], ['towel', 480, 740], ['sandcastle', 800, 720], ['treasure', 1050, 650], ['palm', 1290, 630]], loose: [['pail', 960, 760], ['shell', 280, 770], ['starfish', 620, 790], ['crab', 1180, 760], ['ball', 380, 760]], secret: { sandcastle: 'shell', treasure: 'starfish', boat: 'crab' }, game: 'catch' });
room('treehouse', { name: 'Treehouse', bg: inside('planks', '#c98f5c', '#8a5a38'), walls: [['#e6b985', '#d3a36d'], ['#cfe3b4', '#b9d29a'], ['#f3cf9a', '#e3b97c']],
  fixed: [['window', 480, 400], ['window', 930, 400], ['lights', 700, 210], ['ladder', 90, 610], ['bookshelf', 280, 600], ['hammock', 700, 650], ['telescope', 1010, 610], ['owl', 1200, 520], ['bush', 1300, 760]], loose: [['acorn', 560, 740], ['guitar', 420, 730], ['lantern', 850, 740], ['mushroom', 1120, 770]], secret: { owl: 'acorn', bookshelf: 'book', lights: 'lantern' }, game: 'word' });
room('castle', { name: 'Star Castle', bg: inside('bricks', '#d9cdf0', '#ffd04d'), walls: [['#cfc3ea', '#dcd2f2'], ['#f5c9da', '#fbdbe7'], ['#bfe0f0', '#d2ecf7']],
  fixed: [['castlewindow', 380, 390], ['banner', 590, 380], ['banner', 1010, 380], ['castlewindow', 1220, 390], ['rug', 800, 700], ['throne', 800, 640], ['candles', 580, 620], ['candles', 1020, 620], ['cauldron', 230, 650], ['egg', 1230, 660]], loose: [['tiara', 360, 740], ['wand', 480, 750]], secret: { throne: 'wand', egg: 'potion', cauldron: 'snowglobe' }, game: 'match' });
room('moon', { name: 'Moon Base', out: 1, bg: c => grad(c[0], c[1], f => R(0, -200, W, 1000, 0, f)) + [[80, 60], [210, 180], [340, 40], [480, 240], [640, 90], [830, 190], [1000, 40], [1190, 260], [1330, 110], [560, 330], [120, 320]].map((p, i) => mv('twinkle', star(p[0], p[1], 6, '#fff3b0'), i)).join('') + C(1080, 150, 78, '#4d9df2') + P('M1030 110q40-40 74-10q-10 46-50 44ZM1080 180q40-24 60 4q-20 34-60-4Z', '#7bd67a') + P('M0 560Q240 490 560 550T1400 530V900H0Z', '#d6d2ea') + E(320, 740, 90, 20, '#bdb8d8') + E(900, 620, 60, 12, '#bdb8d8') + E(1180, 800, 110, 22, '#bdb8d8'), walls: [['#231f4f', '#5a4d9c'], ['#12324a', '#2f7f8f'], ['#4a1f4f', '#b85a8a']],
  fixed: [['bigrocket', 230, 620], ['panel', 560, 620], ['robot', 820, 640], ['moonplant', 1270, 640], ['crater', 1010, 720], ['rover', 480, 770]], loose: [['planet', 700, 760], ['rocket', 900, 790]], secret: { robot: 'rocket', crater: 'moonpal', moonplant: 'planet' }, game: 'word' });

/* the map. x,y is the front door; draw makes a building with its base at 0,0 */
const door = (x, c, k = 1) => P(`M${x - 24 * k} 0V${-56 * k}A${24 * k} ${24 * k} 0 0 1 ${x + 24 * k} ${-56 * k}V0Z`, c) + C(x + 12 * k, -36 * k, 4, '#ffe27a');
const win = (x, y, w = 40) => R(x - w / 2, y - w / 2, w, w, 9, '#fff') + R(x - w / 2 + 5, y - w / 2 + 5, w - 10, w - 10, 6, '#a5e2fb');
const house = (w, h, wall, roof, extra) => R(-w / 2, -h, w, h, 8, wall) + R(w / 2 - 22, -h, 22, h, 8, dk(wall, .08)) + extra;
const awn = (w, y, c) => { const n = 6, k = w / n; let s = ''; for (let i = 0; i < n; i++) s += P(`M${-w / 2 + i * k} ${y}h${k}v26a${k / 2} 12 0 0 1 ${-k} 0Z`, i % 2 ? '#fff' : c); return s; };
const roof = (w, y, h, c) => P(`M${-w / 2} ${y}Q0 ${y - h * 1.5} ${w / 2} ${y}Z`, c) + P(`M0 ${y - h * .75}Q${w * .3} ${y - h * .7} ${w / 2} ${y}H${w * .2}Z`, dk(c, .1));
HW.places.push(
  { id: 'home', name: 'My House', price: 0, x: 330, y: 450, rooms: ['bedroom', 'kitchen'], draw: () => R(60, -240, 30, 70, 4, '#c97b5a') + house(200, 140, '#fff1c7', '', roof(250, -136, 110, '#ff6f91') + door(0, '#4cc9c0') + win(-62, -72) + win(62, -72) + heart(0, -176, 14, '#fff')) },
  { id: 'park', name: 'Sunny Park', price: 0, x: 650, y: 590, rooms: ['park'], draw: () => G('translate(-70 0) scale(.55)', HW.props.tree.d()) + G('translate(60 0) scale(.55)', HW.props.slide.d()) + G('translate(0 14) scale(.5)', HW.props.bush.d(0)) },
  { id: 'boutique', name: 'Dress-up Shop', price: 0, x: 620, y: 350, rooms: ['boutique'], draw: () => house(210, 170, '#ffd3e1', '', R(-114, -190, 228, 26, 10, '#ff8fb0') + awn(220, -112, '#ff6f91') + door(0, '#a78bec') + win(-68, -48, 46) + win(68, -48, 46) + G('translate(-136 -272) scale(1)', HW.clothes.bow.d('#ff4f7b', '#d13d64'))) },
  { id: 'petshop', name: 'Pet House', price: 0, x: 960, y: 430, rooms: ['petshop'], draw: () => house(200, 130, '#ffe2a8', '', P('M-104-120L-96-206L-44-166H44L96-206L104-120Z', '#ff9a5a') + C(-34, -134, 7, '#5a3a48') + C(34, -134, 7, '#5a3a48') + L('M-10-122Q0-112 10-122', '#5a3a48', 5) + door(0, '#4d9df2') + win(-64, -56) + win(64, -56)) },
  { id: 'bakery', name: 'Cupcake Cafe', price: 20, x: 910, y: 672, rooms: ['bakery'], draw: () => G('scale(.82)', P('M-92-110H92L76 0H-76Z', '#7fdccf') + L('M-60-106l8 104M-24-106l4 104M24-106l-4 104M60-106l-8 104', '#5fc4b6', 5) + P('M-108-104Q-124-160-70-168Q-60-222 0-222Q60-222 70-168Q124-160 108-104Z', '#ffa8c8') + C(0, -230, 19, '#ff4f5f') + [[-60, -136], [-10, -186], [40, -150], [74, -124]].map((p, i) => L(`M${p[0]} ${p[1]}l12 7`, ['#ffd84d', '#fff', '#4d9df2'][i % 3], 8)).join('') + door(0, '#fff4d6') + win(-50, -56, 32) + win(50, -56, 32)) },
  { id: 'beach', name: 'Shell Beach', price: 40, x: 1370, y: 700, rooms: ['beach'], draw: () => G('translate(-60 0) scale(.62)', HW.props.palm.d()) + G('translate(50 10) scale(.62)', HW.props.umbrella.d()) + G('translate(0 30) scale(.5)', HW.props.sandcastle.d(1)) },
  { id: 'treehouse', name: 'Treehouse', price: 60, x: 330, y: 735, rooms: ['treehouse'], draw: () => G('scale(.74)', R(-26, -130, 52, 130, 10, '#a06c42') + C(-80, -190, 66, '#4aa859') + C(80, -190, 66, '#4aa859') + C(0, -240, 76, '#62bd5f') + R(-70, -196, 140, 86, 8, '#e6b985') + P('M-88-190L0-256L88-190Z', '#ff9a5a') + G('translate(-28 -110) scale(.8)', door(0, '#7d4d2c')) + win(32, -152, 38) + L('M12-108V0M36-108V0M12-86h24M12-60h24M12-34h24', '#7d4d2c', 6)) },
  { id: 'castle', name: 'Star Castle', price: 100, x: 1270, y: 340, rooms: ['castle'], draw: () => [[-96, '#ff8fb0'], [96, '#ff8fb0']].map(q => R(q[0] - 30, -190, 60, 190, 4, '#d6caf2') + P(`M${q[0] - 42}-186L${q[0]}-272L${q[0] + 42}-186Z`, q[1]) + win(q[0], -140, 28)).join('') + R(-72, -150, 144, 150, 4, '#e6def8') + [-72, -34, 4, 42].map(x => R(x, -168, 30, 24, 3, '#e6def8')).join('') + R(-26, -230, 52, 90, 4, '#d6caf2') + P('M-40-226L0-306L40-226Z', '#9b78ee') + star(0, -190, 11, '#ffd84d') + door(0, '#a96d3e', 1.3) + win(-46, -100, 24) + win(46, -100, 24) },
  { id: 'moon', name: 'Moon Base', price: 150, x: 1590, y: 470, rooms: ['moon'], draw: () => E(0, -4, 120, 22, '#d6d2ea') + G('translate(-40 -6) scale(.55)', HW.props.bigrocket.d(0)) + P('M0-6A56 56 0 0 1 112-6Z', '#cdefff') + P('M0-6A56 56 0 0 1 112-6Z', '#7fc4f5', 'opacity=".4"') + R(-4, -14, 120, 14, 6, '#fff') + star(56, -30, 12, '#ffd84d') },
  { id: 'soon', name: 'New place', soon: 1, x: 90, y: 600, draw: () => [-70, -35, 0, 35, 70].map(x => P(`M${x - 13} 0V-70L${x}-84L${x + 13}-70V0Z`, '#ffd04d')).join('') + R(-84, -56, 168, 12, 4, '#ff9a5a') + R(-84, -24, 168, 12, 4, '#ff9a5a') + `<text x="0" y="-100" font-size="54" font-weight="700" text-anchor="middle" fill="#ff6f91">?</text>` });
HW.MAP_W = 1740;
HW.mapBg = () => grad('#7fd0f7', '#d9f4ff', f => R(0, -300, 1740, 700, 0, f)) + mv('sun', C(180, 70, 60, '#ffe27a')) + cloud(470, 90) + cloud(930, 60, .8) + cloud(1480, 110, 1.1)
  + P('M0 260Q160 130 360 230T780 190T1160 210T1740 160V900H0Z', '#bfe6ac') + P('M0 330Q260 220 560 300T1100 260T1740 300V1000H0Z', '#a2d98b') + P('M0 520Q400 430 800 520T1740 470V1000H0Z', '#8ccf76')
  + P('M1740 560Q1520 560 1440 660Q1360 760 1180 780Q1100 800 1080 1000H1740Z', '#ffe6ae') + P('M1740 640Q1590 640 1530 730Q1470 820 1290 830Q1210 850 1190 1000H1740Z', '#fff', 'opacity=".8"') + P('M1740 655Q1600 655 1545 742Q1480 836 1300 846Q1225 860 1205 1000H1740Z', '#5cc6ee')
  + [['M90 640Q240 560 330 500Q470 420 620 380Q800 410 960 460Q1130 420 1270 370Q1450 420 1590 500'], ['M330 500Q330 640 350 750Q640 700 650 620Q760 700 910 720Q1160 760 1370 720'], ['M960 460Q900 580 910 720']].map(d => L(d[0], '#fff1cf', 38)).join('')
  + [[200, 420, .5], [480, 300, .42], [800, 330, .45], [1100, 330, .4], [1440, 330, .45], [500, 700, .5], [1130, 620, .5]].map(t => G(`translate(${t[0]} ${t[1]}) scale(${t[2]})`, mv('sway', HW.props[t[0] % 200 ? 'blossom' : 'tree'].d(), t[0] / 90))).join('')
  + [[250, 640], [460, 560], [760, 470], [1080, 540], [780, 760], [540, 460], [1380, 560], [160, 760], [620, 740]].map((p, i) => flower(p[0], p[1], 8, ['#fff', '#ffb8d2', '#ffe27a'][i % 3])).join('')
  + [0, 2.2, 4.4].map(n => mv('smoke', C(405, 205, 15, '#fff'), n)).join('') + bird(-60, 150);
HW.mapTop = () => flutter(520, 520, '#ffb04d', 1) + flutter(1120, 560, '#ff8fb0', 3) + flutter(760, 650, '#9b78ee', 5);

/* stickers hidden in rooms come from each room's "secret" list above */
/* challenges: f(save, helpers) returns how far she is. They count from the save, so new ones credit old play. */
const Q = (id, text, n, r, f) => HW.quests.push({ id, text, n, r, f });
const st = k => s => s.stats[k] || 0, been = p => s => s.stats['go:' + p] ? 1 : 0;
Q('eat3', 'Feed someone 3 snacks', 3, 10, st('eat'));
Q('park', 'Go to the park', 1, 5, been('park'));
Q('dress1', 'Put on a new hat', 1, 10, st('wear:hat'));
Q('pet5', 'Pet a pet 5 times', 5, 10, st('petting'));
Q('sticker3', 'Find 3 stickers', 3, 10, s => Object.keys(s.stickers).length);
Q('match1', 'Win a match game', 1, 10, st('win:match'));
Q('friend1', 'Make a new friend', 1, 10, st('friend'));
Q('catch20', 'Catch 20 stars', 20, 10, st('caught'));
Q('bakery', 'Open the Cupcake Cafe', 1, 10, s => s.open.bakery ? 1 : 0);
Q('cake3', 'Make 3 cupcakes', 3, 15, st('cake'));
Q('paint', 'Paint a wall', 1, 5, st('paint'));
Q('pets3', 'Have 3 pets', 3, 15, s => Object.keys(s.pets).length);
Q('beach', 'Open Shell Beach', 1, 15, s => s.open.beach ? 1 : 0);
Q('word5', 'Spell 5 words', 5, 15, st('word'));
Q('sticker10', 'Find 10 stickers', 10, 20, s => Object.keys(s.stickers).length);
Q('hold', 'Give a friend a toy', 1, 5, st('hold'));
Q('dance5', 'Dance 5 times', 5, 10, st('dance'));
Q('best1', 'Make a pet your best friend', 1, 20, s => Object.values(s.pets).filter(p => p.love >= 5).length);
Q('tree', 'Open the Treehouse', 1, 15, s => s.open.treehouse ? 1 : 0);
Q('eat25', 'Share 25 snacks', 25, 20, st('eat'));
Q('castle', 'Open Star Castle', 1, 25, s => s.open.castle ? 1 : 0);
Q('word20', 'Spell 20 words', 20, 25, st('word'));
Q('cake15', 'Make 15 cupcakes', 15, 25, st('cake'));
Q('moon', 'Fly to the moon', 1, 30, been('moon'));
Q('pets8', 'Have 8 pets', 8, 30, s => Object.keys(s.pets).length);
Q('petwalk5', 'Walk with a pet 5 times', 5, 10, st('petwalk'));
Q('tryon3', 'Tap 3 clothes in a room to wear them', 3, 10, st('tryon'));
Q('stickerall', 'Find 30 stickers', 30, 50, s => Object.keys(s.stickers).length);

/* spelling game: word -> picture */
HW.words = [['ball', 'ball'], ['duck', 'duck'], ['fish', 'fish'], ['crab', 'crab'], ['book', 'book'], ['drum', 'drum'], ['gift', 'gift'], ['cake', 'cupcake'], ['bone', 'bone'], ['kite', 'kite'], ['shell', 'shell'], ['apple', 'apple'], ['bear', 'teddy'], ['star', 'starfish'], ['wand', 'wand'], ['gem', 'gem'], ['pizza', 'pizza'], ['plant', 'plant'], ['bed', 'bed'], ['tree', 'tree'], ['boat', 'boat'], ['owl', 'owl'], ['slide', 'slide'], ['egg', 'egg'], ['lamp', 'lamp'], ['robot', 'robot'], ['cookie', 'cookie'], ['carrot', 'carrot'], ['banana', 'banana'], ['flower', 'flower'], ['rocket', 'rocket'], ['planet', 'planet']];
HW.says = ['Hi!', 'I like it here!', 'Let us play!', 'This is fun!', 'Look at that!', 'You are nice!', 'Yay!', 'What is that?', 'I feel happy!'];
HW.names = ['Mimi', 'Theo', 'Zuri', 'Leo', 'Rosa', 'Kai', 'Lulu', 'Finn', 'Nia', 'Milo', 'Coco', 'Jade', 'Remy', 'Skye', 'Olive', 'Teddy'];
}
