import * as T from 'three';

export const organInfo = {
  mulut: ['Rongga mulut', '#D9707F'],
  kelenjar_ludah: ['Kelenjar ludah', '#E7B36A'],
  faring: ['Faring', '#C9677A'],
  esofagus: ['Esofagus', '#C45C6E'],
  lambung: ['Lambung', '#D46A6A'],
  hati: ['Hati', '#8E3B3B'],
  kandung_empedu: ['Kandung empedu', '#5E8C4A'],
  pankreas: ['Pankreas', '#E4B98A'],
  duodenum: ['Duodenum', '#E08A7A'],
  usus_halus: ['Jejunum & ileum', '#E59A8C'],
  usus_besar: ['Usus besar', '#C98B6B'],
  rektum_anus: ['Rektum & anus', '#B07360'],
};

export const vec = (p) => new T.Vector3(...p);
export const curve = (points) => {
  const path = new T.CatmullRomCurve3(points.map(vec));
  path.arcLengthDivisions = Math.max(200, points.length * 20);
  return path;
};
export const bell = (x, width) => Math.exp(-((x / width) ** 2));

function tissue(color) {
  return new T.MeshPhysicalMaterial({
    color, roughness: .46, clearcoat: .25, clearcoatRoughness: .38, side: T.DoubleSide,
  });
}

// Keep the undeformed rings so every frame starts from the same wall shape.
function wall(path, radius, segments, material, profile, flatten = 1) {
  const sides = 12;
  const geometry = new T.TubeGeometry(path, segments, radius, sides, false);
  const position = geometry.attributes.position;
  const rest = position.array.slice();
  const centers = path.getSpacedPoints(segments);
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.userData.reshape = (deform = () => 1) => {
    for (let ring = 0; ring <= segments; ring++) {
      const u = ring / segments;
      const center = centers[ring];
      const scale = profile(u) * deform(u);
      for (let j = 0; j <= sides; j++) {
        const i = ring * (sides + 1) + j;
        const k = i * 3;
        position.setXYZ(i, center.x + (rest[k] - center.x) * scale,
          center.y + (rest[k + 1] - center.y) * scale,
          center.z + (rest[k + 2] - center.z) * scale * flatten);
      }
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  };
  mesh.userData.reshape();
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius += radius * .6;
  return mesh;
}

export function buildAnatomy(scene) {
  const organs = {};
  const paths = {};
  const parts = {};
  const sphere = new T.SphereGeometry(1, 28, 18);
  const context = new T.Group();
  scene.add(context);
  const ghost = (color, opacity) => new T.MeshPhongMaterial({
    color, transparent: true, opacity, depthWrite: false,
  });

  function ellipsoid(group, position, scale, material, tilt = 0, rotationX = 0) {
    const mesh = new T.Mesh(sphere, material);
    mesh.position.copy(vec(position));
    mesh.scale.copy(vec(scale));
    mesh.rotation.set(rotationX, 0, tilt);
    group.add(mesh);
    return mesh;
  }

  function organ(id, anchor) {
    const group = new T.Group();
    group.userData.organId = id;
    scene.add(group);
    const materials = new Map();
    const mat = (color = organInfo[id][1]) => {
      if (!materials.has(color)) materials.set(color, tissue(color));
      return materials.get(color);
    };
    organs[id] = { group, anchor: vec(anchor), materials };
    return {
      shape: (p, size, color, angle, pitch) => ellipsoid(group, p, size, mat(color), angle, pitch),
      tube(name, points, radius, { segments = 48, color, profile = () => 1, flatten = 1 } = {}) {
        const path = curve(points);
        const mesh = wall(path, radius, segments, mat(color), profile, flatten);
        if (name) {
          paths[name] = path;
          parts[name] = mesh;
        }
        group.add(mesh);
        return mesh;
      },
    };
  }

  const silhouette = new T.Group();
  context.add(silhouette);
  const skin = ghost('#91B4CB', .085);
  ellipsoid(silhouette, [0, 7.85, -.06], [1.08, 1.46, .91], skin);
  ellipsoid(silhouette, [0, 6.25, -.12], [.66, 1.16, .67], skin);
  ellipsoid(silhouette, [0, 3.91, -.22], [3.22, 2.18, 1.28], skin);
  ellipsoid(silhouette, [0, .45, -.22], [2.69, 3.42, 1.41], skin);
  ellipsoid(silhouette, [0, -3.74, -.28], [2.71, 2.55, 1.38], skin);
  const diaphragm = ellipsoid(context, [0, 1.91, -.16], [2.59, .68, 1.31], ghost('#B5AACD', .18));
  diaphragm.geometry = new T.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const airway = curve([[0, 6.41, .37], [0, 5.11, .37], [0, 3.7, .26]]);
  context.add(wall(airway, .22, 27, ghost('#82A3B5', .25), (u) => 1 + .075 * Math.cos(u * 80)));

  const mouth = organ('mulut', [0, 7.92, 1.04]);
  const oralFront = [0, 7.54, .84];
  const oralBack = [0, 7.45, -.38];
  mouth.shape([0, 7.69, .32], [.76, .34, .69], '#883B56');
  mouth.shape([0, 7.88, .46], [.66, .11, .53]);
  parts.jaw = mouth.shape([0, 7.27, .47], [.68, .13, .57], '#BA566E');
  parts.tongue = mouth.shape([0, 7.43, .45], [.52, .135, .49], '#E38792', 0, -.14);
  parts.palate = mouth.shape([0, 7.76, -.22], [.39, .072, .28], '#EA91A1', 0, -.41);
  // Two arch segments suggest the maxillary and mandibular dentition.
  const teeth = [[-.61, 0, .34], [-.49, 0, .66], [-.28, 0, .89], [0, 0, .98],
    [.28, 0, .89], [.49, 0, .66], [.61, 0, .34]];
  mouth.tube(null, teeth.map(([x, , z]) => [x, 7.72, z]), .073, { color: '#F4E6D5' });
  parts.lowerTeeth = mouth.tube(null, teeth.map(([x, , z]) => [x * .95, 7.4, z * .97]), .061, { color: '#F4E6D5' });
  paths.oral = curve([oralFront, [0, 7.59, .44], oralBack]);

  const glands = organ('kelenjar_ludah', [1.02, 7.52, .1]);
  for (const side of [-1, 1]) {
    const parotid = [side * .91, 7.57, -.04];
    const submandibular = [side * .55, 7.06, .22];
    const sublingual = [side * .31, 7.22, .65];
    glands.shape(parotid, [.25, .37, .22], '#E7B36A', side * -.28);
    glands.shape(submandibular, [.235, .16, .24]);
    glands.shape(sublingual, [.19, .085, .225]);
    glands.tube('parotid' + side, [parotid, [side * .79, 7.61, .47], [side * .54, 7.7, .54]], .025);
    glands.tube('submandibular' + side, [submandibular, [side * .42, 7.16, .54], [side * .12, 7.44, .82]], .023);
    glands.tube('sublingual' + side, [sublingual, [side * .24, 7.34, .63], [side * .2, 7.43, .7]], .021);
  }

  const pharynx = organ('faring', [0, 7.02, -.74]);
  const ues = [0, 6.24, -.52];
  pharynx.tube('pharynx', [[0, 8.13, -.36], [0, 7.83, -.59], [0, 7.4, -.61],
    [0, 6.83, -.61], ues], .26, { profile: (u) => 1 - .33 * u });
  parts.epiglottis = pharynx.shape([0, 6.77, -.23], [.2, .23, .065], '#EA9CA2', 0, -.38);
  paths.swallow = curve([[0, 7.56, .52], [0, 7.53, .02], [0, 7.42, -.55],
    [0, 6.84, -.61], ues]);

  const esophagus = organ('esofagus', [.05, 4.18, -.68]);
  const cardia = [.57, 1.49, -.19];
  esophagus.tube('esophagus', [ues, [0, 5.35, -.56], [.025, 4.05, -.68],
    [.09, 2.94, -.73], [.32, 2.14, -.64], cardia], .151, {
    segments: 84, profile: (u) => 1 + .16 * bell(u, .05) + .27 * bell(1 - u, .05),
  });
  const stomach = organ('lambung', [1.78, .93, .79]);
  const pylorus = [-.38, -.29, .39];
  stomach.tube('stomach', [cardia, [1.22, 1.56, -.07], [1.64, 1.21, .03],
    [1.61, .53, .12], [1.29, -.18, .22], [.75, -.52, .35], [.15, -.53, .44], pylorus],
  1, { segments: 76, flatten: .65, profile: (u) => .17 + .62 * bell(u - .37, .27) +
      .17 * bell(u - .72, .19) + .16 * bell(u - .21, .095) });
  parts.pylorus = stomach.shape(pylorus, [.19, .24, .2], '#B7515B', -.35);

  const liver = organ('hati', [-1.8, 1.53, .77]);
  const lobe = liver.shape([-1.39, 1.29, .13], [1.31, .86, .91], undefined, .21);
  // Taper the inferior edge and mold the superior surface into the diaphragm.
  lobe.geometry = sphere.clone();
  const liverPositions = lobe.geometry.attributes.position;
  for (let i = 0; i < liverPositions.count; i++) {
    const x = liverPositions.getX(i), y = liverPositions.getY(i), z = liverPositions.getZ(i);
    liverPositions.setXYZ(i, x * (.9 + .18 * y), y - .14 * x + .08 * z, z * (.87 + .16 * y));
  }
  lobe.geometry.computeVertexNormals();
  liver.shape([-.24, 1.27, .08], [.96, .46, .58], '#934142', .33);

  const bile = organ('kandung_empedu', [-1.64, .57, .98]);
  const gall = [-1.46, .49, .62];
  const junction = [-.78, .18, .34];
  const papilla = [-1.09, -.8, .14];
  parts.gall = bile.shape(gall, [.235, .46, .23], undefined, -.49);
  bile.tube('cystic', [gall, [-1.23, .37, .54], [-1.02, .24, .42], junction], .061);
  bile.tube(null, [[-1.73, .89, .4], [-1.17, .69, .41], [-.85, .51, .39], junction], .058);
  bile.tube('commonBile', [junction, [-.82, -.15, .28], [-.89, -.53, .19], papilla], .072);

  const pancreas = organ('pankreas', [1.62, -.35, -.35]);
  const pancreasLine = [[-.84, -.83, -.09], [-.6, -.63, -.23], [.02, -.53, -.3],
    [.62, -.48, -.38], [1.23, -.27, -.38], [1.82, -.13, -.38]];
  pancreas.tube('pancreas', pancreasLine, .27, {
    flatten: .8, profile: (u) => (.55 + .7 * bell(u - .13, .42)) *
      (1 + .068 * Math.cos(u * 82) + .033 * Math.sin(u * 137)),
  });
  pancreas.tube('pancreaticDuct', [[1.79, -.13, -.23], [1.22, -.26, -.23],
    [.6, -.46, -.24], [0, -.53, -.22], [-.58, -.65, -.1], papilla], .043, { color: '#FFE0A9' });

  const duodenum = organ('duodenum', [-1.76, -.94, .42]);
  duodenum.tube('duodenum', [pylorus, [-.93, -.27, .28], [-1.19, -.49, .16],
    papilla, [-1.08, -1.15, .03], [-.68, -1.39, -.16], [.09, -1.36, -.31],
    [.57, -1.15, -.34]], .195, { profile: (u) => 1 + .2 * bell(u - .11, .1) });
  duodenum.shape(papilla, [.07, .07, .062], '#A96351');

  const small = organ('usus_halus', [.63, -3.21, 1]);
  const valve = [-1.71, -4.71, .47];
  small.tube('small', [[.57, -1.15, -.34], [.85, -1.56, -.04], [1.43, -2.02, .11],
    [1.57, -2.4, .45], [1.12, -2.55, .61], [.38, -2.36, .63], [-.24, -2.45, .55],
    [-.34, -2.8, .44], [.17, -2.99, .59], [1.12, -2.89, .61], [1.59, -3.1, .49],
    [1.56, -3.53, .56], [1.1, -3.69, .68], [.41, -3.5, .65], [-.42, -3.32, .49],
    [-1.13, -2.91, .35], [-1.53, -3.06, .43], [-1.49, -3.43, .62],
    [-.88, -3.69, .68], [-.22, -3.85, .61], [.52, -3.97, .56], [1.18, -4.09, .49],
    [1.31, -4.48, .47], [.87, -4.78, .49], [.24, -4.68, .53], [-.48, -4.33, .63],
    [-1.04, -4.16, .6], [-1.43, -4.34, .55], [-1.32, -4.64, .54], valve],
  .157, { segments: 240, profile: (u) => 1.17 - .25 * u });

  const colon = organ('usus_besar', [-2.31, -3.12, .46]);
  const cecum = [-2.07, -4.68, .42];
  const sigmoidEnd = [.16, -5.24, -.22];
  colon.shape(cecum, [.34, .49, .32], undefined, .12);
  colon.tube(null, [[-2.12, -4.97, .43], [-2.14, -5.25, .51], [-1.98, -5.46, .58],
    [-1.76, -5.42, .62]], .08, { segments: 24, profile: (u) => 1 - .82 * u });
  colon.tube('ileocecal', [valve, [-1.91, -4.72, .44], cecum], .15, { segments: 12 });
  colon.tube('colon', [cecum, [-2.16, -3.72, .49], [-2.15, -2.63, .48],
    [-1.91, -1.83, .5], [-1.32, -1.73, .68], [-.32, -1.99, .78], [.58, -2.05, .76],
    [1.4, -1.8, .59], [1.94, -1.77, .39], [2.14, -2.41, .39], [2.13, -3.33, .4],
    [2, -4.28, .4], [1.86, -4.91, .4], [1.42, -5.23, .39], [.94, -5.09, .27],
    [.67, -4.9, .03], [.34, -4.96, -.13], sigmoidEnd], .252, {
    segments: 184, profile: (u) => (1.2 - .27 * u) *
      (1 + .11 * Math.cos(u * Math.PI * 70) + .035 * Math.cos(u * Math.PI * 140)),
  });

  const rectum = organ('rektum_anus', [.33, -5.92, .24]);
  const analTop = [0, -6.1, -.05];
  const analEnd = [0, -6.53, .06];
  rectum.tube('rectum', [sigmoidEnd, [.06, -5.49, -.4], [0, -5.84, -.31], analTop], .225,
    { profile: (u) => .8 + .43 * bell(u - .56, .27) });
  rectum.tube('anal', [analTop, [0, -6.27, .045], analEnd], .13,
    { segments: 24, profile: (u) => 1.06 - .26 * u });
  for (const [name, y, z, radius] of [['internal', -6.17, -.016, .142], ['external', -6.38, .055, .151]]) {
    const mesh = new T.Mesh(new T.TorusGeometry(radius, .035, 8, 28), tissue('#9D624F'));
    const { group, materials } = organs.rektum_anus;
    if (materials.has('#9D624F')) {
      mesh.material.dispose();
      mesh.material = materials.get('#9D624F');
    } else materials.set('#9D624F', mesh.material);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(0, y, z);
    group.add(mesh);
    parts[name] = mesh;
  }
  paths.exit = curve([analEnd, [0, -6.79, .08], [0, -7.01, .08]]);
  return { organs, paths, parts, silhouette };
}

