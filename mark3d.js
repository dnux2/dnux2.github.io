/* Shoog's own mark (an S of two strokes and two teardrops, with the three dots of ش) in 3D: extruded, dark metal,
   glowing edges with bloom. From C, with one change for A+C: the same 3D mark carries on into About.
   In the hero it turns slowly, can be dragged and leans toward the pointer. As About rises it slows, turns to face
   front and glides into the mark's place beside the intro; it turns once while the intro lights up, moves to the
   centre, and the view dives through the gap in it (the About scene in site.js publishes where, in window.markRig).
   If WebGL or the CDN is unavailable, the hero shows a flat glowing outline and About keeps its flat mark. */
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0';
const root = document.documentElement;
const canvas = document.getElementById('mark3d');
const fix = canvas && canvas.closest('.mark-fix');
const MARK = [{"o":[[0.0,0.5404],[-0.3125,0.7208],[-0.3269,0.7287],[-0.3417,0.7357],[-0.3568,0.742],[-0.3722,0.7474],[-0.3879,0.7521],[-0.4038,0.7559],[-0.4199,0.7589],[-0.4361,0.761],[-0.4524,0.7623],[-0.4688,0.7627],[-0.4851,0.7623],[-0.5015,0.761],[-0.5177,0.7589],[-0.5338,0.7559],[-0.5497,0.7521],[-0.5654,0.7474],[-0.5808,0.742],[-0.5959,0.7357],[-0.6107,0.7287],[-0.625,0.7208],[-0.639,0.7123],[-0.6525,0.703],[-0.6655,0.6931],[-0.6779,0.6824],[-0.6898,0.6712],[-0.701,0.6593],[-0.7117,0.6469],[-0.7216,0.6339],[-0.7309,0.6204],[-0.7394,0.6065],[-0.7472,0.5921],[-0.7543,0.5773],[-0.7606,0.5622],[-0.766,0.5468],[-0.7707,0.5311],[-0.7745,0.5152],[-0.7775,0.4991],[-0.7796,0.4829],[-0.7809,0.4665],[-0.7813,0.4502],[-0.7809,0.4338],[-0.7796,0.4175],[-0.7775,0.4013],[-0.7745,0.3852],[-0.7707,0.3693],[-0.766,0.3536],[-0.7606,0.3382],[-0.7543,0.3231],[-0.7472,0.3083],[-0.7394,0.2939],[-0.7309,0.28],[-0.7216,0.2665],[-0.7117,0.2535],[-0.701,0.2411],[-0.6898,0.2292],[-0.6779,0.2179],[-0.6655,0.2073],[-0.6525,0.1974],[-0.639,0.1881],[-0.625,0.1795],[0.0,-0.1795],[0.0093,-0.1852],[0.0183,-0.1914],[0.0269,-0.1981],[0.0352,-0.2051],[0.0432,-0.2126],[0.0507,-0.2206],[0.0577,-0.2289],[0.0644,-0.2375],[0.0706,-0.2465],[0.0763,-0.2558],[0.0815,-0.2654],[0.0862,-0.2752],[0.0903,-0.2853],[0.094,-0.2956],[0.0971,-0.306],[0.0996,-0.3167],[0.1016,-0.3274],[0.103,-0.3382],[0.1039,-0.3491],[0.1042,-0.36],[0.1039,-0.3709],[0.103,-0.3817],[0.1016,-0.3926],[0.0996,-0.4033],[0.0971,-0.4139],[0.094,-0.4244],[0.0903,-0.4346],[0.0862,-0.4447],[0.0815,-0.4546],[0.0763,-0.4641],[0.0706,-0.4734],[0.0644,-0.4824],[0.0577,-0.4911],[0.0507,-0.4994],[0.0432,-0.5073],[0.0352,-0.5148],[0.0269,-0.5219],[0.0183,-0.5285],[0.0093,-0.5347],[-0.0,-0.5404],[0.3125,-0.7208],[0.3269,-0.7287],[0.3417,-0.7357],[0.3568,-0.742],[0.3722,-0.7474],[0.3879,-0.7521],[0.4038,-0.7559],[0.4199,-0.7589],[0.4361,-0.761],[0.4524,-0.7623],[0.4688,-0.7627],[0.4851,-0.7623],[0.5015,-0.761],[0.5177,-0.7589],[0.5338,-0.7559],[0.5497,-0.7521],[0.5654,-0.7474],[0.5808,-0.742],[0.5959,-0.7357],[0.6107,-0.7287],[0.625,-0.7208],[0.639,-0.7123],[0.6525,-0.703],[0.6655,-0.6931],[0.6779,-0.6824],[0.6898,-0.6712],[0.701,-0.6593],[0.7117,-0.6469],[0.7216,-0.6339],[0.7309,-0.6204],[0.7394,-0.6065],[0.7472,-0.5921],[0.7543,-0.5773],[0.7606,-0.5622],[0.766,-0.5468],[0.7707,-0.5311],[0.7745,-0.5152],[0.7775,-0.4991],[0.7796,-0.4829],[0.7809,-0.4665],[0.7813,-0.4502],[0.7809,-0.4338],[0.7796,-0.4175],[0.7775,-0.4013],[0.7745,-0.3852],[0.7707,-0.3693],[0.766,-0.3536],[0.7606,-0.3382],[0.7543,-0.3231],[0.7472,-0.3083],[0.7394,-0.2939],[0.7309,-0.28],[0.7216,-0.2665],[0.7117,-0.2535],[0.701,-0.2411],[0.6898,-0.2292],[0.6779,-0.2179],[0.6655,-0.2073],[0.6525,-0.1974],[0.639,-0.1881],[0.625,-0.1795],[0.0,0.1795],[-0.0093,0.1852],[-0.0183,0.1914],[-0.0269,0.1981],[-0.0352,0.2051],[-0.0432,0.2126],[-0.0507,0.2206],[-0.0577,0.2289],[-0.0644,0.2375],[-0.0706,0.2465],[-0.0763,0.2558],[-0.0815,0.2654],[-0.0862,0.2752],[-0.0903,0.2853],[-0.094,0.2956],[-0.0971,0.306],[-0.0996,0.3167],[-0.1016,0.3274],[-0.103,0.3382],[-0.1039,0.3491],[-0.1042,0.36],[-0.1039,0.3709],[-0.103,0.3817],[-0.1016,0.3926],[-0.0996,0.4033],[-0.0971,0.4139],[-0.094,0.4244],[-0.0903,0.4346],[-0.0862,0.4447],[-0.0815,0.4546],[-0.0763,0.4641],[-0.0706,0.4734],[-0.0644,0.4824],[-0.0577,0.4911],[-0.0507,0.4994],[-0.0432,0.5073],[-0.0352,0.5148],[-0.0269,0.5219],[-0.0183,0.5285],[-0.0093,0.5347]],"h":[]},{"o":[[0.0,0.5404],[0.3907,0.766],[0.4026,0.7725],[0.4149,0.7783],[0.4275,0.7835],[0.4404,0.7881],[0.4535,0.792],[0.4667,0.7952],[0.4801,0.7976],[0.4937,0.7994],[0.5072,0.8005],[0.5209,0.8008],[0.5345,0.8005],[0.5481,0.7994],[0.5616,0.7976],[0.575,0.7952],[0.5883,0.792],[0.6014,0.7881],[0.6142,0.7835],[0.6268,0.7783],[0.6391,0.7725],[0.6511,0.766],[0.6627,0.7588],[0.674,0.7511],[0.6848,0.7428],[0.6951,0.734],[0.705,0.7246],[0.7144,0.7147],[0.7233,0.7043],[0.7316,0.6935],[0.7393,0.6823],[0.7464,0.6706],[0.7529,0.6586],[0.7588,0.6463],[0.764,0.6337],[0.7686,0.6209],[0.7724,0.6078],[0.7756,0.5946],[0.7781,0.5811],[0.7799,0.5676],[0.781,0.554],[0.7813,0.5404],[0.781,0.5268],[0.7799,0.5132],[0.7781,0.4997],[0.7756,0.4863],[0.7724,0.473],[0.7686,0.4599],[0.764,0.4471],[0.7588,0.4345],[0.7529,0.4222],[0.7464,0.4102],[0.7393,0.3986],[0.7316,0.3873],[0.7233,0.3765],[0.7144,0.3661],[0.705,0.3563],[0.6951,0.3469],[0.6848,0.338],[0.674,0.3297],[0.6627,0.322],[0.6511,0.3149],[0.6391,0.3084],[0.6268,0.3025],[0.6142,0.2973],[0.6014,0.2927],[0.5883,0.2888],[0.575,0.2857],[0.5616,0.2832],[0.5481,0.2814],[0.5345,0.2803],[0.5209,0.28],[0.5072,0.2803],[0.4937,0.2814],[0.4801,0.2832],[0.4667,0.2857],[0.4535,0.2888],[0.4404,0.2927],[0.4275,0.2973],[0.4149,0.3025],[0.4026,0.3084],[0.3907,0.3149]],"h":[]},{"o":[[-0.0,-0.5404],[-0.3907,-0.766],[-0.4026,-0.7725],[-0.4149,-0.7783],[-0.4275,-0.7835],[-0.4404,-0.7881],[-0.4535,-0.792],[-0.4667,-0.7952],[-0.4801,-0.7976],[-0.4937,-0.7994],[-0.5072,-0.8005],[-0.5209,-0.8008],[-0.5345,-0.8005],[-0.5481,-0.7994],[-0.5616,-0.7976],[-0.575,-0.7952],[-0.5883,-0.792],[-0.6014,-0.7881],[-0.6142,-0.7835],[-0.6268,-0.7783],[-0.6391,-0.7725],[-0.6511,-0.766],[-0.6627,-0.7588],[-0.674,-0.7511],[-0.6848,-0.7428],[-0.6951,-0.734],[-0.705,-0.7246],[-0.7144,-0.7147],[-0.7233,-0.7043],[-0.7316,-0.6935],[-0.7393,-0.6823],[-0.7464,-0.6706],[-0.7529,-0.6586],[-0.7588,-0.6463],[-0.764,-0.6337],[-0.7686,-0.6209],[-0.7724,-0.6078],[-0.7756,-0.5946],[-0.7781,-0.5811],[-0.7799,-0.5676],[-0.781,-0.554],[-0.7813,-0.5404],[-0.781,-0.5268],[-0.7799,-0.5132],[-0.7781,-0.4997],[-0.7756,-0.4863],[-0.7724,-0.473],[-0.7686,-0.4599],[-0.764,-0.4471],[-0.7588,-0.4345],[-0.7529,-0.4222],[-0.7464,-0.4102],[-0.7393,-0.3986],[-0.7316,-0.3873],[-0.7233,-0.3765],[-0.7144,-0.3661],[-0.705,-0.3563],[-0.6951,-0.3469],[-0.6848,-0.338],[-0.674,-0.3297],[-0.6627,-0.322],[-0.6511,-0.3149],[-0.6391,-0.3084],[-0.6268,-0.3025],[-0.6142,-0.2973],[-0.6014,-0.2927],[-0.5883,-0.2888],[-0.575,-0.2857],[-0.5616,-0.2832],[-0.5481,-0.2814],[-0.5345,-0.2803],[-0.5209,-0.28],[-0.5072,-0.2803],[-0.4937,-0.2814],[-0.4801,-0.2832],[-0.4667,-0.2857],[-0.4535,-0.2888],[-0.4404,-0.2927],[-0.4275,-0.2973],[-0.4149,-0.3025],[-0.4026,-0.3084],[-0.3907,-0.3149]],"h":[]},{"o":[[0.092,1.1071],[0.0917,1.0991],[0.0906,1.0912],[0.0889,1.0833],[0.0865,1.0757],[0.0834,1.0682],[0.0797,1.0611],[0.0754,1.0544],[0.0705,1.048],[0.0651,1.0421],[0.0592,1.0366],[0.0528,1.0318],[0.046,1.0274],[0.0389,1.0237],[0.0315,1.0207],[0.0238,1.0182],[0.016,1.0165],[0.008,1.0155],[0.0,1.0151],[-0.008,1.0155],[-0.016,1.0165],[-0.0238,1.0182],[-0.0315,1.0207],[-0.0389,1.0237],[-0.046,1.0274],[-0.0528,1.0318],[-0.0592,1.0366],[-0.0651,1.0421],[-0.0705,1.048],[-0.0754,1.0544],[-0.0797,1.0611],[-0.0834,1.0682],[-0.0865,1.0757],[-0.0889,1.0833],[-0.0906,1.0912],[-0.0917,1.0991],[-0.092,1.1071],[-0.0917,1.1152],[-0.0906,1.1231],[-0.0889,1.131],[-0.0865,1.1386],[-0.0834,1.146],[-0.0797,1.1531],[-0.0754,1.1599],[-0.0705,1.1663],[-0.0651,1.1722],[-0.0592,1.1776],[-0.0528,1.1825],[-0.046,1.1868],[-0.0389,1.1905],[-0.0315,1.1936],[-0.0238,1.196],[-0.016,1.1978],[-0.008,1.1988],[-0.0,1.1992],[0.008,1.1988],[0.016,1.1978],[0.0238,1.196],[0.0315,1.1936],[0.0389,1.1905],[0.046,1.1868],[0.0528,1.1825],[0.0592,1.1776],[0.0651,1.1722],[0.0705,1.1663],[0.0754,1.1599],[0.0797,1.1531],[0.0834,1.146],[0.0865,1.1386],[0.0889,1.131],[0.0906,1.1231],[0.0917,1.1152]],"h":[]},{"o":[[-0.0317,0.8929],[-0.032,0.8848],[-0.0331,0.8769],[-0.0348,0.869],[-0.0372,0.8614],[-0.0403,0.854],[-0.044,0.8469],[-0.0483,0.8401],[-0.0532,0.8337],[-0.0586,0.8278],[-0.0646,0.8224],[-0.0709,0.8175],[-0.0777,0.8132],[-0.0848,0.8095],[-0.0922,0.8064],[-0.0999,0.804],[-0.1077,0.8022],[-0.1157,0.8012],[-0.1237,0.8008],[-0.1317,0.8012],[-0.1397,0.8022],[-0.1475,0.804],[-0.1552,0.8064],[-0.1626,0.8095],[-0.1697,0.8132],[-0.1765,0.8175],[-0.1829,0.8224],[-0.1888,0.8278],[-0.1942,0.8337],[-0.1991,0.8401],[-0.2034,0.8469],[-0.2071,0.854],[-0.2102,0.8614],[-0.2126,0.869],[-0.2143,0.8769],[-0.2154,0.8848],[-0.2157,0.8929],[-0.2154,0.9009],[-0.2143,0.9088],[-0.2126,0.9167],[-0.2102,0.9243],[-0.2071,0.9318],[-0.2034,0.9389],[-0.1991,0.9456],[-0.1942,0.952],[-0.1888,0.9579],[-0.1829,0.9634],[-0.1765,0.9682],[-0.1697,0.9726],[-0.1626,0.9763],[-0.1552,0.9793],[-0.1475,0.9818],[-0.1397,0.9835],[-0.1317,0.9845],[-0.1237,0.9849],[-0.1157,0.9845],[-0.1077,0.9835],[-0.0999,0.9818],[-0.0922,0.9793],[-0.0848,0.9763],[-0.0777,0.9726],[-0.0709,0.9682],[-0.0646,0.9634],[-0.0586,0.9579],[-0.0532,0.952],[-0.0483,0.9456],[-0.044,0.9389],[-0.0403,0.9318],[-0.0372,0.9243],[-0.0348,0.9167],[-0.0331,0.9088],[-0.032,0.9009]],"h":[]},{"o":[[0.2157,0.8929],[0.2154,0.8848],[0.2143,0.8769],[0.2126,0.869],[0.2102,0.8614],[0.2071,0.854],[0.2034,0.8469],[0.1991,0.8401],[0.1942,0.8337],[0.1888,0.8278],[0.1829,0.8224],[0.1765,0.8175],[0.1697,0.8132],[0.1626,0.8095],[0.1552,0.8064],[0.1475,0.804],[0.1397,0.8022],[0.1317,0.8012],[0.1237,0.8008],[0.1157,0.8012],[0.1077,0.8022],[0.0999,0.804],[0.0922,0.8064],[0.0848,0.8095],[0.0777,0.8132],[0.0709,0.8175],[0.0646,0.8224],[0.0586,0.8278],[0.0532,0.8337],[0.0483,0.8401],[0.044,0.8469],[0.0403,0.854],[0.0372,0.8614],[0.0348,0.869],[0.0331,0.8769],[0.032,0.8848],[0.0317,0.8929],[0.032,0.9009],[0.0331,0.9088],[0.0348,0.9167],[0.0372,0.9243],[0.0403,0.9318],[0.044,0.9389],[0.0483,0.9456],[0.0532,0.952],[0.0586,0.9579],[0.0646,0.9634],[0.0709,0.9682],[0.0777,0.9726],[0.0848,0.9763],[0.0922,0.9793],[0.0999,0.9818],[0.1077,0.9835],[0.1157,0.9845],[0.1237,0.9849],[0.1317,0.9845],[0.1397,0.9835],[0.1475,0.9818],[0.1552,0.9793],[0.1626,0.9763],[0.1697,0.9726],[0.1765,0.9682],[0.1829,0.9634],[0.1888,0.9579],[0.1942,0.952],[0.1991,0.9456],[0.2034,0.9389],[0.2071,0.9318],[0.2102,0.9243],[0.2126,0.9167],[0.2143,0.9088],[0.2154,0.9009]],"h":[]}];

const fail = () => root.classList.add('no3d');

async function main() {
  const [THREE, { EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }, { RoomEnvironment }] = await Promise.all([
    import(`${CDN}/+esm`),
    import(`${CDN}/examples/jsm/postprocessing/EffectComposer.js/+esm`),
    import(`${CDN}/examples/jsm/postprocessing/RenderPass.js/+esm`),
    import(`${CDN}/examples/jsm/postprocessing/UnrealBloomPass.js/+esm`),
    import(`${CDN}/examples/jsm/postprocessing/OutputPass.js/+esm`),
    import(`${CDN}/examples/jsm/environments/RoomEnvironment.js/+esm`)
  ]);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  /* phones: a lighter setup (lower pixel ratio, no bloom pass) so the mark appears fast and turns smoothly */
  const LITE = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LITE ? 1.5 : 2));
  renderer.setClearColor(0x000000, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  /* the camera stays at the origin; the mark is placed in front of it so it lands on a given spot and size on screen */
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  const T = Math.tan(THREE.MathUtils.degToRad(15));
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const glowHex = (getComputedStyle(root).getPropertyValue('--glow') || '#a7a3c2').trim();
  const glow = new THREE.Color(glowHex);

  // Shape: outline polygons, rebuilt as exact geometry from her logo (30-degree strokes, circles)
  const shapes = MARK.map(s => {
    const shape = new THREE.Shape(s.o.map(p => new THREE.Vector2(p[0], p[1])));
    s.h.forEach(h => shape.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))));
    return shape;
  });
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.3, bevelEnabled: false, steps: 1 });
  geo.center();

  const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
    color: 0x26262e, metalness: 0.92, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.85
  }));
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo, 28),
    new THREE.LineBasicMaterial({ color: glow.clone().multiplyScalar(2.2), transparent: true, opacity: 0.8 })
  );
  const group = new THREE.Group();      // turns
  group.add(body, edges);
  const holder = new THREE.Group();     // moves; carries the near light so the mark is lit the same everywhere
  holder.add(group);
  scene.add(holder);

  // Light: white key from the top left, a soft cool rim light from behind
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2, 3, 4); scene.add(key);
  const rimA = new THREE.DirectionalLight(glow, 4); rimA.position.set(-3, 1.5, -3); scene.add(rimA);
  const rimB = new THREE.PointLight(glow, 12, 12, 1.6); rimB.position.set(2.4, -1.6, 1.8); holder.add(rimB);

  // the composer draws into a multisampled target so the mark's edges stay smooth (no stair-stepping)
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.5, 0.7);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let W = 1, H = 1, dirty = true;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    W = w; H = h;
    renderer.setSize(w, h, false);
    if (!LITE) composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    bloom.strength = w < 700 ? 0.35 : 0.6;
    bloom.radius = w < 700 ? 0.4 : 0.5;
    camera.updateProjectionMatrix();
    dirty = true;
  };

  /* Where the mark sits, in screen pixels: x, y of its centre and its height.
     Hero (as in C): about 44% of the height on wide screens, 56% of the width on phones, and higher on narrow screens.
     Then, with the About scene running, it blends into the place site.js reports for About. */
  const MK = 2, WID = 1.5626, TAU = Math.PI * 2;
  const cl = v => Math.min(1, Math.max(0, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const heroPose = () => ({ x: W / 2, y: W < 961 ? H * 0.39 : H / 2, h: Math.min(H * 0.44, W * 0.56 * MK / WID) });
  const pose = () => {
    const hero = heroPose(), R = window.markRig;
    if (!R || !R.top || R.s === undefined || !root.classList.contains('motion')) return { ...hero, b: 0, a: 0, gone: false };
    const start = 0.06 * R.vh, b = ease(cl((R.s + R.top - start) / Math.max(1, R.top - start)));
    /* before About pins, its place is still rising: the mark waits where that place will stop */
    const t = R.s < 0 ? { x: R.slotX, y: R.slotY, h: R.slotH } : { x: R.cx, y: R.cy, h: R.hm };
    return { x: hero.x + (t.x - hero.x) * b, y: hero.y + (t.y - hero.y) * b, h: hero.h + (t.h - hero.h) * b,
      b, a: cl(R.s / R.LIT), gone: !!R.gone };
  };
  const place = (x, y, hpx, bob) => {
    const ppu = hpx / MK, dist = H / (2 * T * ppu);
    holder.position.set((x - W / 2) / ppu, -(y - H / 2) / ppu + bob, -dist);
  };

  // Motion: steady turn, drag with inertia, lean toward the pointer; all of it fades out as the mark settles in About
  const BASE = reduce ? 0 : 0.34;
  let spin = -0.45, vel = BASE, drag = null, lean = 0, leanT = 0, last = performance.now(), raf = 0, visible = true, sig = '';
  canvas.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, t: performance.now(), id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    root.classList.add('dragged', 'dragging');
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now(), dx = e.clientX - drag.x, dt = Math.max(8, now - drag.t);
    spin += dx * 0.009;
    vel = (dx * 0.009) / (dt / 1000);
    drag.x = e.clientX; drag.t = now;
    if (reduce) still();
  });
  const end = e => { if (drag && e.pointerId === drag.id) { drag = null; root.classList.remove('dragging'); } };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  // until someone drags it, the mark gives a short extra turn now and then, so it reads as something you can move
  if (!reduce) { let n = 0; const nudge = () => { if (root.classList.contains('dragged') || n++ > 3) return; if (scrollY < 40 && visible) { vel += 5; run && run(); } setTimeout(nudge, 6500); }; setTimeout(nudge, 1800); }
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') leanT = (e.clientY / innerHeight - 0.5) * 0.5; }, { passive: true });

  const draw = (p, now) => {
    const k = 1 - p.b;
    group.rotation.y = spin + TAU * ease(p.a);
    group.rotation.x = lean;
    place(p.x, p.y, p.h, Math.sin(now / 1400) * 0.035 * k);
    const next = [p.x, p.y, p.h, group.rotation.y, lean, holder.position.y].map(v => v.toFixed(3)).join();
    if (next !== sig || dirty) { sig = next; dirty = false; if (LITE) renderer.render(scene, camera); else composer.render(); if (!root.classList.contains('mk-ready')) root.classList.add('mk-ready'); }
  };
  const still = () => { const p = pose(); draw(p, 0); };
  const frame = now => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const p = pose(), k = 1 - p.b;
    if (fix) fix.classList.toggle('gone', p.gone);
    root.classList.toggle('mk-live', p.b < 0.02);
    if (!drag) {
      vel += (BASE * k - vel) * Math.min(1, dt * 1.4);
      spin += vel * dt;
      /* settling: pulled to the nearest front-facing turn, harder the closer it is to its place in About */
      if (p.b > 0) { const n = Math.round(spin / TAU) * TAU; spin += (n - spin) * Math.min(1, dt * 8 * p.b); }
    }
    lean += ((leanT + Math.sin(now / 1700) * 0.08) * k - lean) * 0.05;
    if (!p.gone) draw(p, now);
    /* keep going while the hero moves on its own, while the About scene is still catching up with the scroll,
       or while the mark is still settling; otherwise wait for the next scroll */
    const R = window.markRig, catching = R && R.top && Math.abs(scrollY - R.top - R.s) > 0.5;
    const moving = p.b < 1 || Math.abs(lean) > 0.001 || Math.abs(spin - Math.round(spin / TAU) * TAU) > 0.001;
    if (visible && !document.hidden && (catching || (!p.gone && moving))) raf = requestAnimationFrame(frame);
  };
  const run = () => {
    if (reduce) { still(); return; }
    if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };
  // pause when off screen (the hero-only fallback) or when the tab is hidden; wake on scroll
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(canvas);
  document.addEventListener('visibilitychange', run);
  addEventListener('scroll', run, { passive: true });
  new ResizeObserver(() => { resize(); if (reduce) still(); else run(); }).observe(canvas);

  resize();
  still();
  root.classList.add('has3d');
  run();
}

if (canvas) main().catch(fail);
