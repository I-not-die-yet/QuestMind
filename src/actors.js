import * as T from 'three';

const colors = {
  player: { fur: '#fff3d9', suit: '#ffce38', trim: '#eb8326', ink: '#5c351f', phase: 0 },
  cafe:   { fur: '#ff9e48', suit: '#1bb3a1', trim: '#087e77', ink: '#6a341f', phase: 1.8 },
  forest: { fur: '#83d8b2', suit: '#ffb528', trim: '#127468', ink: '#184c48', phase: 2.4 },
  academy:{ fur: '#ad9cfa', suit: '#3c83eb', trim: '#40348e', ink: '#302455', phase: 4.8 },
  archive:{ fur: '#d69561', suit: '#148486', trim: '#163d60', ink: '#482c2d', phase: 3.1 },
  market: { fur: '#b56c3d', suit: '#82c94b', trim: '#388245', ink: '#552e23', phase: 3.6 },
  bank:   { fur: '#283e61', suit: '#4384e4', trim: '#264b9f', ink: '#182b4e', phase: 5.3 }
};
const cream = '#fff3d9', blush = '#ff8a83', dark = '#2b1822', gold = '#ffbc26';
const sides = [-1, 1];

// Batch the differently coloured shapes of each moving piece into one mesh.
const round = new T.SphereGeometry(1, 16, 12);
const large = new T.SphereGeometry(1, 32, 24);
const small = new T.SphereGeometry(1, 12, 8);
const clay = new T.MeshStandardMaterial({ vertexColors: true, roughness: .78 });

function piece(parent, x, y, z, sculpt) {
  const positions = [], normals = [], colors = [], indices = [];
  function add(geo, paint) {
    const offset = positions.length / 3;
    const { position, normal } = geo.attributes;
    const c = new T.Color(paint);
    positions.push(...position.array);
    normals.push(...normal.array);
    for (let i = 0; i < position.count; ++i) colors.push(c.r, c.g, c.b);
    for (const index of geo.index.array) indices.push(offset + index);
  }
  function ball(paint, x, y, z, w, h, d, roll = 0, yaw = 0, pitch = 0, taper = 0) {
    const size = Math.max(w, h, d);
    const geo = (size > .35 ? large : size > .12 ? round : small).clone();
    if (taper) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; ++i) {
        const k = 1 - taper * p.getY(i);
        p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
      }
      geo.computeVertexNormals();
    }
    add(geo.scale(w, h, d).rotateX(pitch).rotateY(yaw).rotateZ(roll).translate(x, y, z), paint);
  }
  function curve(paint, width, points) {
    const spline = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    add(new T.TubeGeometry(spline, 12, width, 8), paint);
    for (const p of [points[0], points.at(-1)]) ball(paint, ...p, width, width, width);
  }
  sculpt(ball, curve);
  const geo = new T.BufferGeometry();
  for (const [name, data] of Object.entries({ position: positions, normal: normals, color: colors })) {
    geo.setAttribute(name, new T.Float32BufferAttribute(data, 3));
  }
  geo.setIndex(indices);
  const mesh = new T.Mesh(geo, clay);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

export function actor(id) {
  const { fur, suit, trim, ink, phase } = colors[id];
  const bunny = id === 'player', cat = id === 'cafe', bear = id === 'market', penguin = id === 'bank';
  const root = new T.Group();
  root.name = id;
  const body = piece(root, 0, .365, 0, (ball, curve) => {
    ball(suit, 0, 0, 0, .28, .283, .221, 0, 0, 0, .17);
    ball(trim, 0, -.132, 0, .263, .064, .21);
    if (bunny) {
      ball('#c75022', 0, .016, -.215, .258, .233, .12);
      ball('#f97824', 0, .019, -.241, .248, .224, .125);
      ball('#ffac35', 0, .073, -.311, .233, .106, .069);
      ball(ink, 0, .012, -.379, .043, .043, .016);
      ball(gold, 0, .012, -.39, .03, .03, .014);
      ball(cream, 0, -.152, -.285, .094, .094, .094);
      for (const s of sides) {
        curve('#c45921', .036, [[s*.17,-.08,.166],[s*.196,.112,.126],[s*.153,.174,-.175]]);
        ball(cream, s*.062, .076, .213, .087, .052, .021, .64*s);
      }
      // Nori's field scarf, cross-body strap and brass magnifier.
      curve('#75381f', .024, [[-.18,.172,.13],[.03,.009,.241],[.237,-.116,.139]]);
      ball('#036962',0,.14,.015,.3,.088,.266);
      ball('#19beb1',0,.168,.028,.301,.077,.268);
      ball('#01998c',-.17,.034,.245,.064,.154,.04,-.54);
      ball('#2cd4b8',-.109,.101,.267,.069,.069,.047);
      ball('#793b1d',.23,-.09,.124,.134,.118,.094);
      ball('#d97425',.23,-.062,.155,.136,.08,.086);
    } else if (penguin) {
      ball(cream, 0, .009, .151, .177, .187, .093);
      for (const s of sides) {
        ball(trim, s*.145, .036, .181, .043, .164, .048, .43*s);
        ball(gold, s*.077, .074, .252, .077, .068, .048, -.24*s);
      }
      ball('#ff9326', 0, .074, .288, .044,.044,.032);
      ball(ink, 0, -.056, .24, .024,.024,.016);
    } else {
      for (const s of sides) {
        ball(trim, s*.142, .076, .166, .041,.132,.04,.16*s);
        ball(gold, s*.137, .033, .209, .026,.026,.018);
      }
      ball(trim, 0, -.041, .19, .162,.124,.051);
      if (cat) {
        ball(cream, 0, -.052, .238, .07,.045,.02,.59);
        curve(ink, .009, [[-.042,-.081,.252],[-.012,-.048,.257],[.017,-.054,.257],[.042,-.02,.252]]);
        curve(fur, .05, [[.13,-.123,-.16],[.342,-.092,-.181],[.381,.093,-.201]]);
        ball('#bd5720',.373,.046,-.195,.058,.028,.058,.23);
        ball(cream,.383,.111,-.202,.054,.054,.054);
      } else if (id === 'archive') {
        ball('#ff733f',0,.14,0,.304,.076,.27);
        ball(gold,0,-.033,.25,.07,.07,.018);
        curve(fur,.074,[[0,-.1,-.17],[-.18,-.23,-.32],[-.31,-.17,-.46]]);
      } else if (id === 'forest' || id === 'academy') {
        ball(trim,0,.153,.017,.307,.082,.259);
        ball(id==='forest'?'#37b188':'#75eaff',0,.171,.03,.303,.052,.263);
        ball(cream,0,-.035,.244,.066,.066,.017);
        ball(suit,0,-.035,.255,.041,.041,.014);
        ball(fur,0,-.083,-.222,.089,.101,.1);
      } else {
        ball('#ff5840', 0, -.062, .244, .066,.056,.021);
        ball('#baf15c', .028, .004, .248, .041,.019,.016,.53);
        ball(fur, 0, -.105, -.21, .08,.08,.08);
      }
    }
  });
  // Keep the brass magnifier on the strap until Nori lifts it for a closer look.
  const handle = bunny && piece(body,.123,.024,.251,(ball,curve) => {
    curve(ink,.02,[[.048,-.044,-.006],[.134,-.163,-.002]]);
  });
  const lens = bunny && piece(handle,0,0,0,ball => {
    ball(ink,0,0,0,.097,.097,.022);
    ball(gold,0,0,.017,.085,.085,.019);
    ball('#79d9df',0,0,.03,.066,.066,.014);
    ball('#f9ffff',-.023,.03,.044,.012,.023,.007,-.47);
  });
  const feet = [], arms = [];
  for (const s of sides) {
    feet.push(piece(root, s*.125, .09, .026, ball => {
      ball(penguin ? gold : bunny ? '#9e5127' : fur, 0,0,0,.114,.09,.153,0,s*.14);
      if (bunny) ball('#e99031', 0,.046,-.019,.113,.054,.117);
    }));
    arms.push(piece(body, s*.25, .08, 0, ball => {
      if (penguin) {
        ball(fur, 0,-.103,0,.076,.174,.09);
      } else {
        ball(bunny ? suit : cream, 0,-.052,0,.095,.112,.107);
        ball(bunny ? trim : suit, 0,-.103,0,.094,.058,.104);
        ball(fur, 0,-.159,.013,.084,.098,.093);
      }
    }));
  }
  const head = piece(body, 0, .493, .008, (ball, curve) => {
    ball(fur, 0, 0, 0, .47,.395,.404,0,0,0,.075);
    if (bunny) {
      // Sun helmet with a rolled brim, leather band and compass stud.
      ball('#df7921', 0,.265,-.018,.532,.053,.472);
      ball('#ffd146', 0,.286,-.018,.538,.064,.478);
      ball('#ffc02e', 0,.304,-.03,.43,.205,.39);
      ball('#b95022', 0,.341,-.024,.431,.051,.391);
      ball('#ffcf32', 0,.37,-.03,.412,.159,.373);
      ball('#fff7bc',0,.373,.356,.065,.065,.023);
      ball('#0c9d92',0,.374,.377,.044,.044,.013);
      for (const s of sides) {
        ball(fur, s*.19,.563,-.083,.101,.232,.081,-s*.186);
        ball('#ffa196', s*.197,.606,-.039,.061,.145,.04,-s*.186);
      }
    }
    if (bear) {
      for (const s of sides) {
        ball(fur, s*.329,.263,-.035,.154,.162,.119);
        ball('#733b28', s*.336,.267,.026,.112,.114,.076);
        ball('#f2a86f', s*.336,.257,.063,.081,.077,.047);
        ball('#673222', s*.174,.126,.354,.054,.018,.02,-s*.127,s*.395,-.3);
      }
      ball('#ffd4a0', 0,-.081,.374,.177,.125,.062);
    }
    if (cat) {
      for (const s of sides) {
        ball(fur, s*.309,.251,-.02,.132,.23,.127,-s*.38,0,0,.67);
        ball('#fa7973', s*.321,.278,.047,.085,.145,.069,-s*.38,0,0,.67);
        ball(cream, s*.055,-.091,.382,.111,.093,.048);
        ball('#bf521c', s*.128,.274,.231,.034,.118,.034,-s*.23,s*.3,-.82);
        for (const y of [.01,.094]) {
          ball('#bd4f1e', s*.396,y,.205,.079,.026,.029,-s*.2,s*.997);
        }
      }
      ball('#bd4f1e', 0,.257,.267,.04,.144,.041,0,0,-.768);
    }
    if (id === 'archive') {
      for(const s of sides){
        ball(fur,s*.387,.18,0,.103,.116,.085);
        ball(ink,s*.391,.185,.048,.07,.074,.049);
        ball(cream,s*.069,-.086,.366,.146,.116,.061);
        for(const y of [-.1,-.059])curve(ink,.008,[[s*.23,y,.356],[s*.41,y*1.31,.286]]);
      }
      ball(trim,0,.317,0,.367,.09,.325);
      ball(cream,0,.402,0,.384,.128,.345);
      ball(trim,0,.308,.26,.293,.033,.196);
      ball(gold,0,.403,.333,.064,.065,.023);
    }
    if (id === 'forest' || id === 'academy') {
      const fern = id === 'forest';
      ball(cream,0,-.09,.372,.173,.124,.063);
      for(const s of sides){
        if(fern){
          ball(fur,s*.35,.255,-.04,.203,.205,.101);
          ball('#ff9589',s*.354,.261,.022,.145,.143,.069);
          ball('#ffcebc',s*.36,.236,.06,.098,.089,.045);
          ball('#167564',s*.169,.147,.347,.051,.016,.018,-s*.22,s*.32);
          ball(s===1?'#5cb235':'#a9d928',s*.076,.456,.023,.078,.15,.049,-s*.91);
        }else{
          ball(fur,s*.303,.245,-.04,.145,.197,.121,-s*.43,0,0,.55);
          ball('#604ba2',s*.313,.246,.039,.09,.107,.06,-s*.43,0,0,.54);
          ball('#352f70',s*.455,.01,.005,.096,.18,.163);
          ball('#45d3ec',s*.505,.018,.011,.083,.139,.119);
          ball('#ffee9e',s*.551,.022,.035,.046,.073,.05);
          const rim=Array.from({length:17},(_,i)=>{
            const a=i*Math.PI/8;
            return [s*(.175+.126*Math.cos(a)),.015+.12*Math.sin(a),.407-.04*Math.cos(a)];
          });
          curve(ink,.018,rim);
        }
      }
      if(fern){
        ball('#196951',0,.349,.1,.054,.121,.042,.15);
        ball(gold,.158,.309,.169,.069,.069,.055);
      }else{
        curve(ink,.017,[[-.052,.021,.449],[0,.039,.455],[.052,.021,.449]]);
        curve(trim,.028,[[-.478,.05,0],[-.38,.262,0],[0,.408,0],[.38,.262,0],[.478,.05,0]]);
        curve(ink,.016,[[.498,.083,0],[.519,.252,.017],[.557,.368,.021]]);
        ball(gold,.557,.368,.021,.054,.054,.054);
      }
    }
    if (penguin) {
      for (const s of sides) ball(cream, s*.145,-.019,.212,.25,.263,.202,0,s*.21);
      ball(cream, 0,-.12,.226,.288,.207,.18);
      ball('#f58c15', 0,-.086,.413,.084,.048,.062);
      ball(gold, 0,-.058,.419,.098,.049,.067);
    } else {
      const z = bunny ? .404 : .437;
      ball(dark, 0,-.047,z, bear ? .059 : .042, bear ? .037 : .028,.027);
      for (const s of sides) {
        curve(ink, .011, [[0,-.061,z],[s*.013,-.096,z],[s*.045,-.11,z-.003],[s*.078,-.092,z-.013]]);
      }
    }
    for (const s of sides) {
      ball(blush, s*.284,-.082,penguin ? .343 : .303,.074,.036,.021,0,s*.553,.165);
    }
  });
  const eyes = piece(head, 0, .013, 0, ball => {
    for (const s of sides) {
      const x = s*.175, z = penguin ? .416 : .379;
      ball(dark, x,0,z,.053,.072,.029,0,s*.33);
      ball('#ffffff',x-.013,.028,z+.024,.017,.019,.012);
      ball('#ffa671',x+.015,-.036,z+.019,.009,.009,.007);
    }
  });
  const smile = piece(head, 0, .011, 0, (_, curve) => {
    for (const s of sides) {
      const z = penguin ? .424 : .393;
      curve(dark, .017, [[s*.12,-.014,z+.014],[s*.171,.029,z],[s*.224,-.014,z-.021]]);
    }
  });

  const mouth = piece(head,0,penguin ? -.086 : -.114,penguin ? .464 : bunny ? .4 : .439,ball=>{
    ball(dark,0,0,0,.048,.044,.017);
    ball('#f67b75',0,-.019,.013,.029,.018,.008);
  });
  // A short greeting and two phrases. The listener nods in the pauses.
  root.userData.tick = (t, walking = false, happy = false, speaking = null, listening = false, inspect = 0, carry = 0) => {
    const step = walking ? Math.sin(13*t) : 0;
    const breath = Math.sin(t*2.6 + phase);
    const jump = happy ? .105 * Math.abs(Math.sin(7*t)) : 0;
    body.position.y = .365 + .012*breath + .047*Math.abs(step) + jump;
    body.rotation.z = .052*step;
    head.rotation.x = -.322 + breath*.024 + (happy ? -.1 : 0);
    head.rotation.z = .046*Math.cos(1.61*t+phase) - step*.072;
    head.rotation.y = .076*Math.sin(1.83*t+phase);
    const age = speaking ?? 0;
    const phrase = speaking !== null && ((age > .23 && age < 1.53) || (age > 1.92 && age < 3.64));
    const syllable = .5 + .5*Math.sin(19*age + 1.6*Math.sin(7*age));
    mouth.visible = phrase && syllable > .09;
    mouth.scale.y = .3 + syllable*.76;
    if (speaking !== null) {
      head.rotation.x += .19 + (phrase ? .07*Math.sin(age*6) : 0);
      head.rotation.z += .104*Math.sin(age*2.55)*Math.max(0,1-age/4);
    }
    if (listening) head.rotation.x += .16 + .135*Math.pow(Math.max(0,Math.sin(t*3.1+2)),4);
    const blink = (t+phase)%3.92;
    eyes.scale.y = Math.max(.09, Math.min(1, Math.abs(blink-2.1)*12));
    if (lens) {
      handle.position.set(.123+.047*inspect,.024+.445*inspect,.251+.24*inspect+.079*Math.sin(inspect*Math.PI));
      handle.rotation.set(.9*inspect,0,-.37*inspect);
      handle.scale.setScalar(1+1.23*inspect);
      lens.rotation.set(-1.04*inspect,-.15*inspect,0);
      head.rotation.x += .26*inspect;
    }
    eyes.visible = !happy;
    smile.visible = happy;
    for (let i = 0; i < 2; ++i) {
      const s = sides[i];
      feet[i].position.z = .026 + step*s*.105;
      feet[i].position.y = .09 + jump + (walking ? .088*Math.max(0,s*Math.cos(13*t)) : 0);
      arms[i].rotation.z = s*(happy ? 1.8+.21*Math.cos(t*12) : .32+.058*breath);
      arms[i].rotation.x = s*step*.82 - .177;
      if (lens && i === 1) {
        arms[i].rotation.x -= inspect*1.81;
        arms[i].rotation.z += inspect*.4;
      }
      if (speaking !== null && i === (bear ? 0 : 1)) {
        const wave = Math.min(1,age*4,Math.max(0,(1.65-age)*2.6));
        arms[i].rotation.z += s*wave*((penguin ? .95 : 1.44)+.29*Math.sin(11*age));
        arms[i].rotation.x -= wave*.62;
      }
      if (carry) {
        arms[i].rotation.x += (-1.52-arms[i].rotation.x)*carry;
        arms[i].rotation.z *= 1-carry;
      }
    }
  };
  root.userData.tick(0);
  return root;
}

// Keep the vector portrait self-contained so several copies can share a page.
export function portrait(id, happy = false) {
  const { fur, suit, trim, ink } = colors[id];
  const bunny = id === 'player', cat = id === 'cafe', bear = id === 'market', penguin = id === 'bank';
  const path = (fill, d, stroke = 'none', width = 3) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
  const spot = (paint, x, y, rx, ry = rx) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + paint + '"/>';
  const pair = shape => shape + '<g transform="translate(120 0) scale(-1 1)">' + shape + '</g>';
  const line = (d, stroke = ink, width = 3) => path('none', d, stroke, width);
  const white = '#fffdf6';

  let bust = '';
  if (bunny) {
    bust += pair(path('#f68126','M17 115V93Q19 78 39 84L41 112Z',ink));
  }
  bust += pair(path(penguin ? fur : cream, 'M16 119Q15 95 37 89L39 113Q32 120 16 119Z', ink));
  bust += path(suit, 'M27 123Q25 86 60 84Q95 86 93 123Z', ink);
  bust += path(trim, 'M29 116L30 99Q57 110 90 99L91 116Q64 105 29 116Z');
  if (penguin) {
    bust += path(white, 'M45 97L60 124L75 97Z', ink, 2);
    bust += pair(path(gold,'M60 105Q39 90 42 103L43 111Q44 117 60 108Z', ink, 2.5));
    bust += spot(ink,60,106,6) + spot('#ff941c',60,106,4);
    bust += spot(ink,60,117,2);
  } else if (bunny) {
    bust += pair(path('#db6323','M29 122Q30 94 40 95L47 99Q40 110 40 124Z', ink, 2));
    bust += pair(path(cream,'M44 94Q42 106 51 112L60 100Z', ink, 2));
    bust += path('#17ab9b','M35 91Q60 100 85 91L84 106Q60 114 36 106Z', ink, 2);
    bust += path('#14998d','M49 102L34 118L47 121L56 106Z', ink, 2);
    bust += spot('#ffe077',64,108,6);
  } else {
    bust += pair(path(trim,'M31 121L34 95H44L42 121Z',ink,2) + spot(gold,38,107,3));
    if (cat) {
      bust += path(cream,'M50 119C47 109 63 103 69 110C76 122 53 129 50 119Z');
      bust += line('M54 120C55 115 63 117 65 111',ink,2);
    } else {
      bust += id==='archive'?spot(gold,60,112,6):path('#ff6041','M60 122C45 125 47 105 60 111C73 105 75 125 60 122Z',ink,1.6);
      bust += path('#adf25a', 'M60 110Q59 103 68 103Q67 109 60 110Z',ink,1.5);
    }
  }

  let ears = '', details = '', hat = '';
  if(id==='archive'){
    ears=pair(spot(ink,17,40,13)+spot(fur,17,40,10)+spot(ink,17,40,6));
    details=spot(cream,60,75,23,14)+pair(line('M30 71L5 68M30 76L6 81',ink,2));
    hat=path(cream,'M26 29Q14 3 60 4Q106 3 94 29Z',ink)+path(trim,'M26 26H94L86 37Q60 42 34 37Z',ink)+spot(gold,60,17,7);
  }
  if(id==='forest'){
    ears=pair(spot(ink,23,32,22)+spot(fur,23,32,19)+spot('#ff9693',23,32,14));
    details=spot(cream,60,73,18,13);
    hat=path('#5fbe57','M59 22Q59 2 81 4Q80 22 59 22Z',ink,2.5)
      +path('#b0dd42','M59 22Q42 23 40 6Q57 5 59 22Z',ink,2.5)+spot(gold,60,22,6);
  }
  if(id==='academy'){
    ears=pair(path(fur,'M14 44L23 10Q25 3 53 26Z',ink)+path(trim,'M21 35L26 15L46 32Z'));
    details=spot(cream,60,73,19,13);
    hat=pair(line('M27 61a13 13 0 1 0 26 0a13 13 0 1 0 -26 0',ink,3.8)
      +spot(ink,11,57,10,18)+spot('#46ddff',11,56,7,14))
      +line('M53 61Q60 56 67 61M108 43L110 22',ink,3.5)+spot(gold,110,20,6);
  }
  if (cat) {
    details += pair(path('#fc8b81','M19 40L21 17Q22 15 24 17L36 26Q26 30 19 40Z'));
    details += path('#cb551e','M54 21Q59 19 67 21L64 36Q60 46 56 36Z');
    details += pair(path('#cb551e','M38 26L47 22L48 34Q48 39 44 36Z')
      + path('#cb551e','M12 51L28 57Q32 60 26 61L11 60ZM11 66L26 67Q32 69 25 71L14 75Z')
      + path(cream,'M60 68Q51 63 45 70Q34 79 22 79Q29 93 60 95Z'));
    details += pair(line('M23 72L6 70M24 77L11 81', ink,2.5));
  }
  if (bear) {
    ears += pair(spot(ink,26,25,21) + spot(fur,26,25,17.5)
      + spot('#793e30',26,26,12) + spot('#e9955c',27,28,9));
    details += spot('#ffda9d',60,76,20,16);
    details += pair(line('M36 48Q40 45 44 47',ink,3.4));
    details += path('#e39960','M49 26Q55 23 67 26L60 31L57 28L53 31Z');
  }
  if (penguin) {
    details += path(white,'M60 48C33 12 2 66 28 84C41 96 79 96 92 84C118 66 87 12 60 48Z');
    details += path('#476789','M28 41Q37 24 60 25Q65 25 61 30Q42 30 28 41Z');
  }
  if (bunny) {
    hat += path('#ffbf28','M18 44Q18 18 60 18Q102 18 102 44Z',ink,3.4);
    hat += pair(path(cream,'M31 29C11 -1 39 -11 46 24Z',ink,3.2)
      + path('#ffa38c','M35 25Q25 4 34 8Q38 11 41 24Z'));
    hat += path('#b25223','M20 35Q57 26 100 35L102 45H18Z',ink,2.5);
    hat += path('#ffd545','M7 46C17 36 103 36 113 46Q121 54 103 55Q61 48 17 55Q-1 54 7 46Z', ink,3.6);
    hat += line('M17 46Q28 43 40 43','#fff4ab',3);
    hat += spot(ink,60,38,10) + spot('#fff3b1',60,38,7.7);
    hat += path('#159e90','M63 32L64 40L57 44L56 36Z');
    hat += path('#fc6629','M63 32L64 40L56 36Z');
  }

  const outline = cat
    ? 'M10 64Q10 54 11 49L14 13Q15 3 24 8L41 22Q60 16 79 22L96 8Q105 3 106 13L109 49Q110 54 110 64C110 88 87 98 60 98S10 88 10 64Z'
    : 'M10 64C10 35 34 19 60 19S110 35 110 64C110 88 87 98 60 98S10 88 10 64Z';
  let face = path(fur,outline);
  face += path(penguin ? '#152e4e' : bear ? '#95532e' : cat ? '#ec7622' : '#f6ce99',
    'M11 62Q23 88 60 88Q97 88 109 62C109 89 86 98 60 98S11 89 11 62Z');
  face += details;
  face += line(outline,ink,3.6);
  face += pair(spot(bear ? '#f88667' : blush,31,74,8,4.5)
    + line('M28 74L30 72M32 75L34 73','#ffd4b7',1.5));
  if (happy) {
    face += pair(line('M33 65Q39 54 45 65',dark,4.2));
  } else {
    for (const x of [40,80]) {
      face += spot(dark,x,61.5,5.9,7.8) + spot('#995645',x+.5,65,3,1.9) + spot(white,x-1.5,59,2.25);
    }
  }
  if (penguin) {
    face += path('#ff9024','M49 69Q60 89 71 69Z',ink,2.4);
    face += path(gold,'M49 69Q60 57 71 69Q60 74 49 69Z',ink,2.4);
  } else {
    if (happy) {
      face += path(dark, 'M52 74Q60 69 68 74C68 88 52 88 52 74Z', dark, 2.2);
      face += path('#ff9187','M55 81Q60 76 65 81Q60 86 55 81Z');
    }
    face += pair(line('M60 69L60 72Q56 79 51 73',dark,2.6));
    face += spot(dark,60,67,bear ? 6.8 : 4.7,bear ? 4.6 : 3.3);
    face += spot('#ac7562',59,65.7,1.7,.85);
  }
  if (bunny) face = '<g transform="translate(0 16) scale(1 .85)">' + face + '</g>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">' +
    bust + ears + face + hat + '</svg>';
}
