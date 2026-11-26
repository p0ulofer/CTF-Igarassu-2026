(function () {
  "use strict";

  var container = document.getElementById("cofre-game");
  if (!container) {
    return;
  }

  var host = document.getElementById("scene-host");
  var loadingEl = document.getElementById("cofre-loading");
  var progressText = document.getElementById("cofre-progress-text");
  var progressFill = document.getElementById("cofre-progress-fill");
  var noteList = document.getElementById("cofre-note-list");
  var hintEl = document.getElementById("cofre-hint");
  var toastEl = document.getElementById("cofre-toast");
  var resetBtn = document.getElementById("cofre-reset");
  var downloadLink = document.getElementById("cofre-download");

  function showFallback(message) {
    var link = document.createElement("a");
    link.href = downloadLink ? downloadLink.getAttribute("href") : "/cofre/download";
    link.textContent = "Baixar 09_cofre.zip";
    loadingEl.innerHTML = "";
    loadingEl.appendChild(document.createTextNode(message + " "));
    loadingEl.appendChild(link);
    loadingEl.style.flexWrap = "wrap";
    loadingEl.style.padding = "0 24px";
    loadingEl.style.textAlign = "center";
  }

  if (!window.THREE) {
    showFallback("Não foi possível carregar o motor 3D.");
    return;
  }

  var PAPERS = [
    {
      id: "p1",
      title: "Pista 1/5",
      text: "O dono deste cofre adora animais. Ele fala deles o tempo todo."
    },
    {
      id: "p2",
      title: "Pista 2/5",
      text: "O nome da senha vem do animal favorito dele, não de uma pessoa."
    },
    {
      id: "p3",
      title: "Pista 3/5",
      text: "O dono tem um animal favorito e não diz qual é. Um quadro na parede reforça a pista."
    },
    {
      id: "p4",
      title: "Pista 4/5",
      text: "O ano que ele nunca esquece é 2026. Use os quatro dígitos."
    },
    {
      id: "p5",
      title: "Pista 5/5",
      text: "Entre o animal e o ano, ele coloca o símbolo # (cerquilha)."
    }
  ];

  var STORAGE_KEY = "cofre_papers_v1";
  var collected = loadCollected();

  function findPaper(id) {
    for (var i = 0; i < PAPERS.length; i += 1) {
      if (PAPERS[i].id === id) {
        return PAPERS[i];
      }
    }
    return null;
  }

  function loadCollected() {
    var state = {};
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var ids = raw ? JSON.parse(raw) : [];
      if (Array.isArray(ids)) {
        ids.forEach(function (id) {
          if (findPaper(id)) {
            state[id] = true;
          }
        });
      }
    } catch (err) {
      state = {};
    }
    return state;
  }

  function countCollected() {
    return Object.keys(collected).length;
  }

  function saveCollected() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.keys(collected)));
    } catch (err) {
      /* localStorage indisponível: o progresso vale só para esta página */
    }
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch (err) {
    showFallback("Seu navegador não conseguiu iniciar o WebGL.");
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(host.clientWidth || container.clientWidth, host.clientHeight || container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  host.appendChild(renderer.domElement);

  var canvas = renderer.domElement;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4f4f4);

  var camera = new THREE.PerspectiveCamera(
    55,
    (host.clientWidth || container.clientWidth) / (host.clientHeight || container.clientHeight),
    0.1,
    100
  );

  var TARGET = new THREE.Vector3(0, 1.2, 0);
  var orbit = {
    theta: 0,
    phi: 1.32,
    radius: 7.1
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateCamera() {
    var sinPhi = Math.sin(orbit.phi);
    camera.position.set(
      TARGET.x + orbit.radius * sinPhi * Math.sin(orbit.theta),
      TARGET.y + orbit.radius * Math.cos(orbit.phi),
      TARGET.z + orbit.radius * sinPhi * Math.cos(orbit.theta)
    );
    camera.lookAt(TARGET);
  }

  updateCamera();

  /* ------------------------------ luzes ------------------------------ */

  var hemi = new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 0.85);
  scene.add(hemi);

  var sun = new THREE.DirectionalLight(0xffffff, 0.85);
  sun.position.set(4.5, 9, 5.5);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 1024;
  sun.shadow.mapSize.height = 1024;
  sun.shadow.camera.left = -9;
  sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 9;
  sun.shadow.camera.bottom = -9;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 25;
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  var fill = new THREE.PointLight(0xfff4e0, 0.35, 20, 2);
  fill.position.set(0, 4.1, 0);
  scene.add(fill);

  /* ------------------------------ sala ------------------------------ */

  var ROOM = 8;
  var WALL_H = 5;

  function standard(color, extra) {
    var params = { color: color, roughness: 0.9, metalness: 0.02 };
    if (extra) {
      Object.keys(extra).forEach(function (key) {
        params[key] = extra[key];
      });
    }
    return new THREE.MeshStandardMaterial(params);
  }

  function addBox(parent, size, pos, material, rot) {
    var mesh = new THREE.Mesh(
      new THREE.BoxGeometry(size[0], size[1], size[2]),
      material
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) {
      mesh.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    }
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  var wallMat = standard(0xf8f8f8, { roughness: 1 });
  var floorMat = standard(0xededed, { roughness: 0.95 });
  var ceilingMat = standard(0xffffff, { roughness: 1 });
  var baseMat = standard(0xdedede, { roughness: 0.9 });

  var floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM * 2, ROOM * 2), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  var ceiling = new THREE.Mesh(new THREE.PlaneGeometry(ROOM * 2, ROOM * 2), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = WALL_H;
  scene.add(ceiling);

  addBox(scene, [ROOM * 2 + 0.4, WALL_H, 0.2], [0, WALL_H / 2, -ROOM], wallMat);
  addBox(scene, [ROOM * 2 + 0.4, WALL_H, 0.2], [0, WALL_H / 2, ROOM], wallMat);
  addBox(scene, [0.2, WALL_H, ROOM * 2 + 0.4], [-ROOM, WALL_H / 2, 0], wallMat);
  addBox(scene, [0.2, WALL_H, ROOM * 2 + 0.4], [ROOM, WALL_H / 2, 0], wallMat);

  addBox(scene, [ROOM * 2, 0.14, 0.06], [0, 0.07, -ROOM + 0.13], baseMat);
  addBox(scene, [ROOM * 2, 0.14, 0.06], [0, 0.07, ROOM - 0.13], baseMat);
  addBox(scene, [0.06, 0.14, ROOM * 2], [-ROOM + 0.13, 0.07, 0], baseMat);
  addBox(scene, [0.06, 0.14, ROOM * 2], [ROOM - 0.13, 0.07, 0], baseMat);

  var rug = new THREE.Mesh(
    new THREE.CircleGeometry(2.55, 56),
    standard(0xe6e0d5, { roughness: 1 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.y = 0.012;
  rug.receiveShadow = true;
  scene.add(rug);

  /* ------------------------------ cofre ------------------------------ */

  var safe = new THREE.Group();
  safe.userData.interactive = { type: "safe" };
  scene.add(safe);

  var bodyMat = new THREE.MeshStandardMaterial({ color: 0x343a41, roughness: 0.38, metalness: 0.8 });
  var doorMat = new THREE.MeshStandardMaterial({ color: 0x40474f, roughness: 0.32, metalness: 0.85 });
  var trimMat = new THREE.MeshStandardMaterial({ color: 0xaab2ba, roughness: 0.25, metalness: 0.95 });
  var goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.3, metalness: 0.9 });

  addBox(safe, [1.75, 1.95, 1.5], [0, 1.05, 0], bodyMat);

  [[-0.68, -0.55], [0.68, -0.55], [-0.68, 0.55], [0.68, 0.55]].forEach(function (p) {
    addBox(safe, [0.18, 0.12, 0.18], [p[0], 0.06, p[1]], trimMat);
  });

  addBox(safe, [1.5, 1.65, 0.1], [0, 1.05, 0.78], doorMat);
  addBox(safe, [1.62, 0.08, 0.12], [0, 1.91, 0.79], trimMat);
  addBox(safe, [1.62, 0.08, 0.12], [0, 0.19, 0.79], trimMat);
  addBox(safe, [0.08, 1.74, 0.12], [-0.79, 1.05, 0.79], trimMat);
  addBox(safe, [0.08, 1.74, 0.12], [0.79, 1.05, 0.79], trimMat);

  addBox(safe, [0.1, 0.24, 0.12], [-0.83, 1.55, 0.8], trimMat);
  addBox(safe, [0.1, 0.24, 0.12], [-0.83, 0.55, 0.8], trimMat);

  var dial = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 28), trimMat);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(0, 1.33, 0.88);
  dial.castShadow = true;
  safe.add(dial);

  var dialCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 20), goldMat);
  dialCenter.rotation.x = Math.PI / 2;
  dialCenter.position.set(0, 1.33, 0.94);
  safe.add(dialCenter);

  var handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.58, 16), trimMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 0.72, 0.92);
  handle.castShadow = true;
  safe.add(handle);

  addBox(safe, [0.1, 0.2, 0.12], [-0.24, 0.72, 0.86], trimMat);
  addBox(safe, [0.1, 0.2, 0.12], [0.24, 0.72, 0.86], trimMat);

  function makeCanvas(width, height) {
    var c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    return c;
  }

  function makeSafePlate() {
    var c = makeCanvas(256, 128);
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#c9a227";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "rgba(90, 66, 10, 0.55)";
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 246, 118);
    ctx.fillStyle = "#3b2c08";
    ctx.font = "bold 58px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("09", 128, 68);
    var texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  var plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.21),
    new THREE.MeshStandardMaterial({ map: makeSafePlate(), roughness: 0.45, metalness: 0.4 })
  );
  plate.position.set(0, 1.68, 0.842);
  safe.add(plate);

  /* --------------------------- caixas e mesa --------------------------- */

  function cardboardBox(size, pos, rotY) {
    var group = new THREE.Group();
    var cardboard = standard(0xb98a5a, { roughness: 1 });
    var tape = standard(0xd9c9ab, { roughness: 0.9 });
    addBox(group, size, [0, size[1] / 2, 0], cardboard);
    addBox(group, [size[0] * 0.2, 0.012, size[2] * 1.01], [0, size[1] + 0.007, 0], tape);
    addBox(group, [size[0] * 1.01, 0.012, size[2] * 0.2], [0, size[1] + 0.007, 0], tape);
    group.position.set(pos[0], pos[1], pos[2]);
    group.rotation.y = rotY || 0;
    scene.add(group);
    return group;
  }

  cardboardBox([1.3, 1.3, 1.2], [-5.6, 0, -5.4], 0.25);
  cardboardBox([0.95, 0.95, 0.9], [-5.35, 1.3, -5.2], -0.2);
  cardboardBox([1.2, 1.2, 1.15], [5.7, 0, -5.6], -0.3);
  cardboardBox([0.85, 0.85, 0.8], [5.95, 1.2, -5.35], 0.15);
  cardboardBox([1.4, 1.4, 1.3], [5.9, 0, 5.3], 0.4);
  cardboardBox([1.0, 1.0, 1.0], [-6.0, 0, 5.6], -0.35);
  cardboardBox([1.0, 1.0, 0.95], [-2.6, 0, -6.8], 0.1);
  cardboardBox([0.9, 0.9, 0.9], [3.2, 0, 6.8], -0.15);

  var table = new THREE.Group();
  var wood = standard(0x9b7b57, { roughness: 0.8 });
  addBox(table, [2.3, 0.12, 1.2], [0, 0.95, 0], wood);
  [[-1.05, -0.5], [1.05, -0.5], [-1.05, 0.5], [1.05, 0.5]].forEach(function (p) {
    addBox(table, [0.1, 0.95, 0.1], [p[0], 0.475, p[1]], wood);
  });
  table.position.set(-4.7, 0, 3.8);
  table.rotation.y = 0.15;
  scene.add(table);

  var plant = new THREE.Group();
  var pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.5, 20),
    standard(0xc9c2b8, { roughness: 0.9 })
  );
  pot.position.y = 0.25;
  pot.castShadow = true;
  pot.receiveShadow = true;
  plant.add(pot);

  var leafMat = standard(0x5f8f5a, { roughness: 0.9 });
  for (var i = 0; i < 7; i += 1) {
    var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), leafMat);
    var angle = (i / 7) * Math.PI * 2;
    leaf.position.set(Math.cos(angle) * 0.22, 0.62 + Math.sin(i) * 0.12, Math.sin(angle) * 0.22);
    leaf.scale.set(0.8, 1.5, 0.8);
    leaf.castShadow = true;
    plant.add(leaf);
  }
  plant.position.set(6.5, 0, 6.2);
  scene.add(plant);

  /* ------------------------------ quadro ------------------------------ */

  function makeAnimalTexture() {
    var c = makeCanvas(512, 384);
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#e8edf1";
    ctx.fillRect(0, 0, 512, 384);

    ctx.fillStyle = "#c7d3dc";
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.lineTo(120, 170);
    ctx.lineTo(220, 300);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(240, 300);
    ctx.lineTo(380, 140);
    ctx.lineTo(512, 300);
    ctx.closePath();
    ctx.fill();

    /* Uma pegada genérica: sugere animal, sem revelar qual. */
    ctx.fillStyle = "#39424c";
    ctx.beginPath();
    ctx.ellipse(256, 240, 72, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    var toes = [
      [158, 150, -0.45],
      [218, 104, -0.18],
      [294, 104, 0.18],
      [354, 150, 0.45]
    ];
    toes.forEach(function (toe) {
      ctx.beginPath();
      ctx.ellipse(toe[0], toe[1], 25, 34, toe[2], 0, Math.PI * 2);
      ctx.fill();
    });

    var texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  var art = new THREE.Group();
  addBox(art, [1.65, 1.25, 0.08], [0, 0, 0], standard(0x2e3338, { roughness: 0.7 }));
  var picture = new THREE.Mesh(
    new THREE.PlaneGeometry(1.46, 1.06),
    new THREE.MeshStandardMaterial({ map: makeAnimalTexture(), roughness: 0.9 })
  );
  picture.position.z = 0.05;
  art.add(picture);
  art.position.set(4.2, 2.65, -7.88);
  scene.add(art);

  /* ------------------------------ lâmpada ------------------------------ */

  var cable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.6, 8),
    standard(0x333333, { roughness: 0.8 })
  );
  cable.position.y = WALL_H - 0.3;
  scene.add(cable);

  var shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.45, 0.32, 24, 1, true),
    standard(0xffffff, { roughness: 0.7, side: THREE.DoubleSide })
  );
  shade.position.y = WALL_H - 0.66;
  scene.add(shade);

  var bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xfff6dd,
      emissive: 0xffe6a8,
      emissiveIntensity: 1.2,
      roughness: 0.4
    })
  );
  bulb.position.y = WALL_H - 0.8;
  scene.add(bulb);

  /* ------------------------------ pistas ------------------------------ */

  function tornRectPath(ctx, width, height, pad) {
    var points = [];
    var step = 22;
    var x;
    var y;

    for (x = pad; x < width - pad; x += step) {
      points.push([x + (Math.random() * 6 - 3), pad + (Math.random() * 7 - 3.5)]);
    }
    for (y = pad; y < height - pad; y += step) {
      points.push([width - pad + (Math.random() * 7 - 3.5), y + (Math.random() * 6 - 3)]);
    }
    for (x = width - pad; x > pad; x -= step) {
      points.push([x + (Math.random() * 6 - 3), height - pad + (Math.random() * 7 - 3.5)]);
    }
    for (y = height - pad; y > pad; y -= step) {
      points.push([pad + (Math.random() * 7 - 3.5), y + (Math.random() * 6 - 3)]);
    }

    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (var i = 1; i < points.length; i += 1) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    var words = text.split(" ");
    var line = "";
    var cursorY = y;

    for (var i = 0; i < words.length; i += 1) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cursorY);
        line = words[i];
        cursorY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, cursorY);
    }
  }

  function makePaperTexture(paper, index) {
    var c = makeCanvas(360, 440);
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 360, 440);

    tornRectPath(ctx, 360, 440, 18);
    ctx.fillStyle = "#f2e5c9";
    ctx.fill();
    ctx.strokeStyle = "rgba(120, 95, 60, 0.35)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.clip();

    ctx.strokeStyle = "rgba(120, 95, 60, 0.12)";
    ctx.lineWidth = 1;
    for (var y = 62; y < 420; y += 30) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(332, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#6b4a22";
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("PISTA " + index + "/5", 34, 52);

    ctx.fillStyle = "#3f2f1c";
    ctx.font = "20px Georgia, serif";
    wrapText(ctx, paper.text, 34, 92, 292, 28);

    ctx.restore();

    var texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  }

  var PAPER_LAYOUT = [
    { position: [-7.82, 2.1, -1.5], rotation: [0, Math.PI / 2, 0.05], floor: false },
    { position: [-5.35, 2.62, -5.2], rotation: [-0.85, 0, 0.1], floor: false },
    { position: [0, 2.2, 7.82], rotation: [0, Math.PI, -0.04], floor: false },
    { position: [2.6, 2.3, -7.82], rotation: [0, 0, 0.08], floor: false },
    { position: [7.82, 2.0, 2.6], rotation: [0, -Math.PI / 2, 0.06], floor: false }
  ];

  var paperMeshes = [];
  var paperById = {};

  PAPERS.forEach(function (paper, index) {
    var layout = PAPER_LAYOUT[index];
    var texture = makePaperTexture(paper, index + 1);
    var material = new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      side: THREE.DoubleSide,
      roughness: 0.95,
      metalness: 0,
      emissive: 0x6b4a00,
      emissiveIntensity: 0.18
    });
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.0), material);
    mesh.position.set(layout.position[0], layout.position[1], layout.position[2]);
    mesh.rotation.set(layout.rotation[0], layout.rotation[1], layout.rotation[2]);
    mesh.userData.interactive = { type: "paper", id: paper.id };
    mesh.userData.baseY = layout.position[1];
    mesh.userData.floor = layout.floor;
    mesh.userData.index = index;
    mesh.renderOrder = 2;

    if (collected[paper.id]) {
      mesh.visible = false;
    }

    scene.add(mesh);
    paperMeshes.push(mesh);
    paperById[paper.id] = mesh;
  });

  var pickables = [safe].concat(paperMeshes);

  /* --------------------------- interação --------------------------- */

  var raycaster = new THREE.Raycaster();
  var pointer = new THREE.Vector2();
  var drag = {
    active: false,
    moved: 0,
    startTime: 0,
    lastX: 0,
    lastY: 0
  };
  var toastTimer = null;
  var firstFrame = true;

  function showToast(title, message, duration) {
    toastEl.innerHTML = "";
    if (title) {
      var strong = document.createElement("strong");
      strong.textContent = title;
      toastEl.appendChild(strong);
    }
    var span = document.createElement("span");
    span.textContent = message;
    toastEl.appendChild(span);
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, duration || 3800);
  }

  function updateHud() {
    var count = countCollected();
    progressText.textContent = count + " / " + PAPERS.length + " pistas";
    progressFill.style.width = ((count / PAPERS.length) * 100) + "%";
    noteList.innerHTML = "";

    PAPERS.forEach(function (paper) {
      var li = document.createElement("li");
      if (collected[paper.id]) {
        var strong = document.createElement("strong");
        strong.textContent = paper.title;
        li.appendChild(strong);
        li.appendChild(document.createTextNode(paper.text));
      } else {
        li.className = "is-locked";
        li.textContent = paper.title + " — ainda não encontrada";
      }
      noteList.appendChild(li);
    });

    if (count === PAPERS.length) {
      hintEl.hidden = false;
    } else {
      hintEl.hidden = true;
    }
  }

  function collectPaper(id) {
    var paper = findPaper(id);
    var mesh = paperById[id];
    if (!paper || !mesh || collected[id]) {
      return;
    }

    collected[id] = true;
    saveCollected();
    mesh.userData.collecting = true;
    mesh.userData.collectStart = window.performance.now();
    mesh.userData.collectFrom = mesh.scale.x;
    updateHud();
    showToast(paper.title, paper.text, 4200);

    if (countCollected() === PAPERS.length) {
      window.setTimeout(function () {
        showToast(
          "Pista completa",
          "O dono adora animais, mas não diz qual é o favorito. O ano é 2026 e o separador é #.",
          7000
        );
      }, 1300);
    }
  }

  function downloadSafe() {
    showToast(
      "Cofre",
      "Baixando 09_cofre.zip... Use as cinco pistas da sala para descobrir a senha.",
      4800
    );
    if (downloadLink) {
      downloadLink.click();
    } else {
      window.location.href = "/cofre/download";
    }
  }

  function findInteractive(object) {
    var node = object;
    while (node) {
      if (node.userData && node.userData.interactive) {
        return node;
      }
      node = node.parent;
    }
    return null;
  }

  function pickAt(event) {
    var rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(pickables, true);
    if (!hits.length) {
      return null;
    }
    return findInteractive(hits[0].object);
  }

  function updateHover(event) {
    var interactive = pickAt(event);
    var hover = false;
    if (interactive) {
      var info = interactive.userData.interactive;
      if (info.type === "safe" || !collected[info.id]) {
        hover = true;
      }
    }
    canvas.classList.toggle("is-hovering", hover);
  }

  function handleClick(event) {
    var interactive = pickAt(event);
    if (!interactive) {
      return;
    }
    var info = interactive.userData.interactive;
    if (info.type === "safe") {
      downloadSafe();
    } else if (info.type === "paper") {
      collectPaper(info.id);
    }
  }

  canvas.addEventListener("pointerdown", function (event) {
    if (event.button !== undefined && event.button !== 0) {
      return;
    }
    drag.active = true;
    drag.moved = 0;
    drag.startTime = window.performance.now();
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    canvas.classList.add("is-dragging");
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (err) {
        /* ignora navegadores sem captura de ponteiro */
      }
    }
  });

  canvas.addEventListener("pointermove", function (event) {
    if (!drag.active) {
      updateHover(event);
      return;
    }
    var dx = event.clientX - drag.lastX;
    var dy = event.clientY - drag.lastY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;

    orbit.theta -= dx * 0.006;
    orbit.phi = clamp(orbit.phi + dy * 0.004, 1.12, 1.42);
    updateCamera();
  });

  function endDrag(event) {
    if (!drag.active) {
      return;
    }
    var wasClick = drag.moved < 8 && window.performance.now() - drag.startTime < 800;
    drag.active = false;
    canvas.classList.remove("is-dragging");
    if (canvas.releasePointerCapture) {
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch (err) {
        /* ignora */
      }
    }
    if (wasClick) {
      handleClick(event);
    }
  }

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", function () {
    drag.active = false;
    canvas.classList.remove("is-dragging");
  });

  canvas.addEventListener("pointerleave", function () {
    if (!drag.active) {
      canvas.classList.remove("is-hovering");
    }
  });

  canvas.addEventListener(
    "wheel",
    function (event) {
      event.preventDefault();
      orbit.radius = clamp(orbit.radius + event.deltaY * 0.0025, 4.6, 7.35);
      updateCamera();
    },
    { passive: false }
  );

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      var ok = window.confirm("Apagar as pistas encontradas e começar de novo?");
      if (!ok) {
        return;
      }
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (err) {
        /* ignora */
      }
      window.location.reload();
    });
  }

  /* --------------------------- renderização --------------------------- */

  function onResize() {
    var width = host.clientWidth || container.clientWidth;
    var height = host.clientHeight || container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  window.addEventListener("resize", onResize);

  function animate(now) {
    window.requestAnimationFrame(animate);

    var time = now * 0.001;

    paperMeshes.forEach(function (mesh, index) {
      if (mesh.userData.collecting) {
        var elapsed = now - mesh.userData.collectStart;
        var progress = clamp(elapsed / 320, 0, 1);
        var scale = mesh.userData.collectFrom * (1 - progress);
        mesh.scale.set(scale, scale, scale);
        mesh.position.y = mesh.userData.baseY + progress * 0.35;
        if (progress >= 1) {
          mesh.visible = false;
        }
        return;
      }
      if (mesh.visible) {
        mesh.material.emissiveIntensity = 0.18 + Math.sin(time * 2 + index) * 0.08;
        if (!mesh.userData.floor) {
          mesh.position.y = mesh.userData.baseY + Math.sin(time * 1.6 + index) * 0.02;
        }
      }
    });

    renderer.render(scene, camera);

    if (firstFrame) {
      firstFrame = false;
      loadingEl.classList.add("is-hidden");
    }
  }

  updateHud();
  window.requestAnimationFrame(animate);
})();
