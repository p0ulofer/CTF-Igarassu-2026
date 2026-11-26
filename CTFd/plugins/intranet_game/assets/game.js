(function () {
  "use strict";

  var container = document.getElementById("intranet-game");
  if (!container) {
    return;
  }

  var host = document.getElementById("scene-host");
  var loadingEl = document.getElementById("intranet-loading");
  var toastEl = document.getElementById("intranet-toast");
  var downloadLink = document.getElementById("intranet-download");

  function showFallback(message) {
    var link = document.createElement("a");
    link.href = downloadLink ? downloadLink.getAttribute("href") : "/intranet/download";
    link.textContent = "Baixar 08_pagina_intranet.html";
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

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch (err) {
    showFallback("Seu navegador não conseguiu iniciar o WebGL.");
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(host.clientWidth || container.clientWidth, host.clientHeight || container.clientHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  host.appendChild(renderer.domElement);

  var canvas = renderer.domElement;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101319);
  scene.fog = new THREE.Fog(0x101319, 8, 18);

  var camera = new THREE.PerspectiveCamera(
    70,
    (host.clientWidth || container.clientWidth) / (host.clientHeight || container.clientHeight),
    0.1,
    50
  );
  camera.rotation.order = "YXZ";

  var player = {
    pos: new THREE.Vector3(0, 1.6, 3.2),
    yaw: 0,
    pitch: 0
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateCamera() {
    camera.position.copy(player.pos);
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
  }

  updateCamera();

  /* ------------------------------ luzes ------------------------------ */

  scene.add(new THREE.AmbientLight(0x8fa4c4, 0.35));

  var monitorLight = new THREE.PointLight(0x9fd8ff, 1.15, 6, 2);
  monitorLight.position.set(0, 1.7, 0.35);
  scene.add(monitorLight);

  var lampLight = new THREE.PointLight(0xffc27a, 0.7, 5, 2);
  lampLight.position.set(-1.7, 1.85, -0.35);
  scene.add(lampLight);

  var dim = new THREE.DirectionalLight(0xaab8d0, 0.18);
  dim.position.set(2, 4, 3);
  scene.add(dim);

  /* ------------------------------ sala ------------------------------ */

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
    parent.add(mesh);
    return mesh;
  }

  var ROOM = 5;
  var WALL_H = 3.6;
  var wallMat = standard(0x262b38, { roughness: 1 });
  var floorMat = standard(0x181b24, { roughness: 1 });

  var floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM * 2, ROOM * 2), floorMat);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  var ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM * 2, ROOM * 2),
    standard(0x1e222d, { roughness: 1 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = WALL_H;
  scene.add(ceiling);

  addBox(scene, [ROOM * 2 + 0.4, WALL_H, 0.2], [0, WALL_H / 2, -ROOM], wallMat);
  addBox(scene, [ROOM * 2 + 0.4, WALL_H, 0.2], [0, WALL_H / 2, ROOM], wallMat);
  addBox(scene, [0.2, WALL_H, ROOM * 2 + 0.4], [-ROOM, WALL_H / 2, 0], wallMat);
  addBox(scene, [0.2, WALL_H, ROOM * 2 + 0.4], [ROOM, WALL_H / 2, 0], wallMat);

  /* ------------------------------ mesa ------------------------------ */

  var wood = standard(0x5b4532, { roughness: 0.9 });
  var desk = new THREE.Group();
  addBox(desk, [3.8, 0.12, 1.6], [0, 0.9, 0], wood);
  [[-1.75, -0.68], [1.75, -0.68], [-1.75, 0.68], [1.75, 0.68]].forEach(function (p) {
    addBox(desk, [0.12, 0.9, 0.12], [p[0], 0.45, p[1]], wood);
  });
  addBox(desk, [0.9, 0.7, 1.4], [-1.25, 0.5, 0], standard(0x4d3b2b));
  addBox(desk, [0.28, 0.03, 0.03], [-1.25, 0.55, 0.72], standard(0x9a8b6f, { metalness: 0.6 }));
  scene.add(desk);

  /* -------------------------- PC retrô -------------------------- */

  var beige = standard(0xd9d2c0, { roughness: 0.8 });
  var darkMat = standard(0x1b1d22, { roughness: 0.7 });
  var greenMat = new THREE.MeshStandardMaterial({
    color: 0x4caf50,
    emissive: 0x1b5e20,
    emissiveIntensity: 0.8,
    roughness: 0.5
  });

  var monitor = new THREE.Group();
  addBox(monitor, [1.9, 1.55, 0.55], [0, 1.75, -0.35], beige);
  addBox(monitor, [1.75, 1.35, 0.05], [0, 1.78, -0.055], darkMat);
  addBox(monitor, [1.05, 0.08, 0.6], [0, 0.98, -0.35], beige);
  addBox(monitor, [0.08, 0.06, 0.04], [0.78, 1.12, -0.03], greenMat);
  scene.add(monitor);

  /* Teclado */
  addBox(scene, [1.7, 0.07, 0.55], [0, 0.98, 0.75], beige);
  var keyMat = standard(0x8b8574, { roughness: 0.95 });
  for (var row = 0; row < 4; row += 1) {
    for (var col = 0; col < 14; col += 1) {
      addBox(scene, [0.085, 0.02, 0.055], [-0.78 + col * 0.12, 1.03, 0.55 + row * 0.12], keyMat);
    }
  }

  /* Mouse */
  addBox(scene, [0.18, 0.07, 0.28], [1.15, 0.98, 0.78], beige);

  /* Gabinete */
  addBox(scene, [0.78, 1.15, 1.05], [1.75, 0.575, -0.6], beige);
  addBox(scene, [0.5, 0.04, 0.03], [1.75, 0.88, -0.06], darkMat);
  addBox(scene, [0.08, 0.08, 0.03], [1.75, 0.72, -0.06], greenMat);

  /* Disquetes */
  for (var d = 0; d < 2; d += 1) {
    addBox(scene, [0.32, 0.025, 0.32], [0.85 + d * 0.4, 0.98, 0.25], standard(0x22252b));
    addBox(scene, [0.24, 0.005, 0.1], [0.85 + d * 0.4, 0.995, 0.25], standard(0xd8d8d0));
  }

  /* Caneca */
  var mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.13, 0.24, 20),
    standard(0xe9e6df, { roughness: 0.8 })
  );
  mug.position.set(-1.5, 1.1, 0.6);
  scene.add(mug);

  /* Abajur */
  addBox(scene, [0.3, 0.04, 0.3], [-1.7, 0.98, -0.45], darkMat);
  var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), darkMat);
  pole.position.set(-1.7, 1.33, -0.45);
  scene.add(pole);
  var shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.25, 16, 1, true),
    standard(0x3a4252, { roughness: 0.8, side: THREE.DoubleSide })
  );
  shade.position.set(-1.7, 1.7, -0.45);
  shade.rotation.z = 0.4;
  scene.add(shade);

  /* -------------------- papel "código fonte" -------------------- */

  function makeCanvas(width, height) {
    var c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    return c;
  }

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

  function makeSourcePaperTexture() {
    var c = makeCanvas(360, 460);
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 360, 460);
    tornRectPath(ctx, 360, 460, 16);
    ctx.fillStyle = "#f1e7cd";
    ctx.fill();
    ctx.strokeStyle = "rgba(110, 85, 50, 0.4)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.textAlign = "center";
    ctx.fillStyle = "#7a4a1f";
    ctx.font = "bold 34px Georgia, serif";
    ctx.fillText("CÓDIGO", 180, 110);
    ctx.fillText("FONTE", 180, 150);
    ctx.strokeStyle = "#8a6a44";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 170);
    ctx.lineTo(300, 170);
    ctx.stroke();
    ctx.fillStyle = "#3f3020";
    ctx.font = "17px monospace";
    [
      "<html>",
      "  <head> ...",
      "  <body data-a=...>",
      "  const b = ...",
      "  <!-- ... -->",
      "</html>"
    ].forEach(function (line, i) {
      ctx.fillText(line, 180, 210 + i * 30);
    });
    ctx.fillStyle = "#9a5b20";
    ctx.font = "bold 16px Tahoma, sans-serif";
    ctx.fillText("clique para abrir", 180, 420);
    ctx.restore();
    var texture = new THREE.CanvasTexture(c);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  }

  var paperMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.9),
    new THREE.MeshStandardMaterial({
      map: makeSourcePaperTexture(),
      transparent: true,
      side: THREE.DoubleSide,
      roughness: 1
    })
  );
  paperMesh.position.set(-1.15, 0.97, 0.35);
  paperMesh.rotation.set(-Math.PI / 2, 0, 0.18);
  paperMesh.userData.interactive = { type: "paper" };
  scene.add(paperMesh);

  var plainPaper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.7),
    standard(0xdad7cf, { roughness: 1, side: THREE.DoubleSide })
  );
  plainPaper.position.set(-1.15, 0.965, 0.78);
  plainPaper.rotation.set(-Math.PI / 2, 0, -0.12);
  scene.add(plainPaper);

  /* ---------------- tela do navegador ---------------- */

  var SCREEN_W = 1024;
  var SCREEN_H = 768;
  var screenCanvas = makeCanvas(SCREEN_W, SCREEN_H);
  var sctx = screenCanvas.getContext("2d");
  var screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.encoding = THREE.sRGBEncoding;
  screenTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  var screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.66, 1.26),
    new THREE.MeshBasicMaterial({ map: screenTexture })
  );
  screenMesh.position.set(0, 1.78, -0.02);
  screenMesh.userData.interactive = { type: "screen" };
  scene.add(screenMesh);

  var menuOpen = false;
  var arquivoRect = { x: 12, y: 38, w: 82, h: 24 };
  var dropdownRects = [];

  function drawBevelButton(x, y, w, h, label) {
    sctx.fillStyle = "#c0c0c0";
    sctx.fillRect(x, y, w, h);
    sctx.strokeStyle = "#ffffff";
    sctx.lineWidth = 1;
    sctx.beginPath();
    sctx.moveTo(x, y + h);
    sctx.lineTo(x, y);
    sctx.lineTo(x + w, y);
    sctx.stroke();
    sctx.strokeStyle = "#6a6a6a";
    sctx.beginPath();
    sctx.moveTo(x + w, y);
    sctx.lineTo(x + w, y + h);
    sctx.lineTo(x, y + h);
    sctx.stroke();
    sctx.fillStyle = "#000";
    sctx.font = "14px Tahoma, sans-serif";
    sctx.textAlign = "center";
    sctx.textBaseline = "middle";
    sctx.fillText(label, x + w / 2, y + h / 2 + 1);
  }

  function drawLink(text, x, y) {
    sctx.fillStyle = "#0000cc";
    sctx.font = "15px Tahoma, sans-serif";
    sctx.textAlign = "left";
    sctx.textBaseline = "middle";
    sctx.fillText(text, x, y);
    sctx.strokeStyle = "#0000cc";
    sctx.beginPath();
    sctx.moveTo(x, y + 9);
    sctx.lineTo(x + sctx.measureText(text).width, y + 9);
    sctx.stroke();
  }

  function drawScreen() {
    /* barra de título */
    var grad = sctx.createLinearGradient(0, 0, SCREEN_W, 0);
    grad.addColorStop(0, "#0a246a");
    grad.addColorStop(1, "#3a6ea5");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, SCREEN_W, 36);
    sctx.fillStyle = "#ffffff";
    sctx.font = "bold 17px Tahoma, sans-serif";
    sctx.textAlign = "left";
    sctx.textBaseline = "middle";
    sctx.fillText("Intranet - Acesso restrito - Microsoft Internet Explorer", 12, 18);
    drawBevelButton(SCREEN_W - 84, 7, 22, 20, "_");
    drawBevelButton(SCREEN_W - 58, 7, 22, 20, "□");
    drawBevelButton(SCREEN_W - 32, 7, 22, 20, "×");

    /* barra de menus */
    sctx.fillStyle = "#c0c0c0";
    sctx.fillRect(0, 36, SCREEN_W, 28);
    if (menuOpen) {
      sctx.fillStyle = "#0a246a";
      sctx.fillRect(arquivoRect.x, arquivoRect.y, arquivoRect.w, arquivoRect.h);
    }
    var menus = ["Arquivo", "Editar", "Exibir", "Favoritos", "Ferramentas", "Ajuda"];
    menus.forEach(function (label, i) {
      sctx.fillStyle = menuOpen && i === 0 ? "#ffffff" : "#000000";
      sctx.font = "15px Tahoma, sans-serif";
      sctx.textAlign = "left";
      sctx.textBaseline = "middle";
      sctx.fillText(label, 18 + i * 82, 50);
    });

    /* barra de ferramentas */
    sctx.fillStyle = "#c0c0c0";
    sctx.fillRect(0, 64, SCREEN_W, 44);
    drawBevelButton(12, 72, 70, 28, "Voltar");
    drawBevelButton(90, 72, 70, 28, "Avançar");
    drawBevelButton(168, 72, 70, 28, "Início");
    drawBevelButton(246, 72, 82, 28, "Atualizar");
    sctx.fillStyle = "#ffffff";
    sctx.fillRect(340, 73, 668, 26);
    sctx.strokeStyle = "#808080";
    sctx.strokeRect(340, 73, 668, 26);
    sctx.fillStyle = "#000";
    sctx.font = "15px Tahoma, sans-serif";
    sctx.textAlign = "left";
    sctx.textBaseline = "middle";
    sctx.fillText("http://intranet.igarassu.local/", 348, 87);

    /* página */
    sctx.fillStyle = "#ffffff";
    sctx.fillRect(4, 110, SCREEN_W - 8, SCREEN_H - 144);
    sctx.strokeStyle = "#808080";
    sctx.strokeRect(4, 110, SCREEN_W - 8, SCREEN_H - 144);

    sctx.fillStyle = "#123f78";
    sctx.fillRect(4, 110, SCREEN_W - 8, 62);
    sctx.fillStyle = "#ffffff";
    sctx.font = "bold 30px Georgia, serif";
    sctx.fillText("INTRANET IGARASSU", 20, 150);
    sctx.font = "14px Tahoma, sans-serif";
    sctx.fillText("Área restrita", 870, 150);

    sctx.fillStyle = "#e8eef6";
    sctx.fillRect(20, 190, 220, 490);
    sctx.strokeStyle = "#b7c3d4";
    sctx.strokeRect(20, 190, 220, 490);
    ["Início", "Notícias", "Documentos", "Contatos"].forEach(function (label, i) {
      drawLink(label, 38, 225 + i * 38);
    });

    sctx.fillStyle = "#123f78";
    sctx.font = "bold 26px Georgia, serif";
    sctx.fillText("Intranet da Empresa", 270, 212);
    sctx.fillStyle = "#a00";
    sctx.font = "16px Tahoma, sans-serif";
    sctx.fillText("Acesso restrito a funcionários. Não há nada para ver aqui.", 270, 246);

    sctx.fillStyle = "#f4f4f4";
    sctx.fillRect(270, 275, 430, 150);
    sctx.strokeStyle = "#b0b0b0";
    sctx.strokeRect(270, 275, 430, 150);
    sctx.fillStyle = "#000";
    sctx.font = "15px Tahoma, sans-serif";
    sctx.fillText("Usuário:", 286, 305);
    sctx.fillText("Senha:", 286, 345);
    sctx.fillStyle = "#fff";
    sctx.fillRect(360, 291, 320, 26);
    sctx.fillRect(360, 331, 320, 26);
    sctx.strokeStyle = "#808080";
    sctx.strokeRect(360, 291, 320, 26);
    sctx.strokeRect(360, 331, 320, 26);
    drawBevelButton(560, 370, 110, 30, "Entrar");

    sctx.fillStyle = "#123f78";
    sctx.font = "bold 18px Tahoma, sans-serif";
    sctx.fillText("Últimas atualizações", 270, 460);
    sctx.fillStyle = "#444";
    sctx.font = "15px Tahoma, sans-serif";
    [
      "12/11 - Manutenção programada do servidor.",
      "08/11 - Novo procedimento de acesso remoto.",
      "02/11 - Atualização do boletim interno."
    ].forEach(function (line, i) {
      sctx.fillText(line, 270, 492 + i * 28);
    });

    sctx.fillStyle = "#666";
    sctx.font = "13px Tahoma, sans-serif";
    sctx.fillText("© 2003 Igarassu TI - Uso interno", 270, 690);

    /* barra de status */
    sctx.fillStyle = "#c0c0c0";
    sctx.fillRect(0, SCREEN_H - 26, SCREEN_W, 26);
    sctx.fillStyle = "#000";
    sctx.font = "13px Tahoma, sans-serif";
    sctx.fillText("Internet", 8, SCREEN_H - 13);
    sctx.fillText("Concluído", 900, SCREEN_H - 13);

    /* menu Arquivo aberto */
    dropdownRects = [];
    if (menuOpen) {
      var dx = 14;
      var dy = 62;
      var dw = 300;
      var ih = 34;
      var items = [
        ["Novo", null],
        ["Abrir...", null],
        ["Salvar", null],
        ["Imprimir...", null],
        ["Baixar código fonte", "download"]
      ];
      sctx.fillStyle = "#ffffff";
      sctx.fillRect(dx, dy, dw, items.length * ih + 8);
      sctx.strokeStyle = "#0a246a";
      sctx.lineWidth = 2;
      sctx.strokeRect(dx, dy, dw, items.length * ih + 8);
      items.forEach(function (item, i) {
        var ry = dy + 4 + i * ih;
        if (item[1] === "download") {
          sctx.fillStyle = "#fff3c4";
          sctx.fillRect(dx + 2, ry, dw - 4, ih - 2);
        }
        sctx.fillStyle = "#000";
        sctx.font = "16px Tahoma, sans-serif";
        sctx.textAlign = "left";
        sctx.textBaseline = "middle";
        sctx.fillText(item[0], dx + 14, ry + (ih - 2) / 2);
        dropdownRects.push({ x: dx + 2, y: ry, w: dw - 4, h: ih - 2, action: item[1] });
      });
    }

    screenTexture.needsUpdate = true;
  }

  drawScreen();

  /* --------------------------- interação --------------------------- */

  var raycaster = new THREE.Raycaster();
  var pointer = new THREE.Vector2();
  var interactives = [screenMesh, paperMesh];
  var drag = { active: false, moved: 0, startTime: 0, lastX: 0, lastY: 0 };
  var keys = {};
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

  function downloadSource() {
    showToast("Download", "Baixando 08_pagina_intranet.html...", 3600);
    if (downloadLink) {
      downloadLink.click();
    } else {
      window.location.href = "/intranet/download";
    }
  }

  function pickAt(event) {
    var rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(interactives, false);
    return hits.length ? hits[0] : null;
  }

  function inRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function handleScreenClick(uv) {
    var x = uv.x * SCREEN_W;
    var y = (1 - uv.y) * SCREEN_H;

    if (menuOpen) {
      for (var i = 0; i < dropdownRects.length; i += 1) {
        if (inRect(x, y, dropdownRects[i])) {
          var action = dropdownRects[i].action;
          menuOpen = false;
          drawScreen();
          if (action === "download") {
            downloadSource();
          }
          return;
        }
      }
      menuOpen = false;
      drawScreen();
      return;
    }

    if (inRect(x, y, arquivoRect)) {
      menuOpen = true;
      drawScreen();
      showToast("Arquivo", "Menu aberto. Escolha “Baixar código fonte”.", 2600);
    }
  }

  function handleClick(event) {
    var hit = pickAt(event);
    if (!hit) {
      return;
    }
    if (hit.object === screenMesh) {
      if (hit.uv) {
        handleScreenClick(hit.uv);
      }
    } else if (hit.object === paperMesh) {
      showToast(
        "Papel",
        "Está escrito: “você precisa do código fonte da página”. Abra o menu Arquivo no navegador do PC.",
        5200
      );
    }
  }

  function updateHover(event) {
    var hit = pickAt(event);
    var interactive = false;

    if (hit && hit.object === paperMesh) {
      interactive = true;
    } else if (hit && hit.object === screenMesh && hit.uv) {
      var x = hit.uv.x * SCREEN_W;
      var y = (1 - hit.uv.y) * SCREEN_H;
      if (menuOpen) {
        for (var i = 0; i < dropdownRects.length; i += 1) {
          if (inRect(x, y, dropdownRects[i])) {
            interactive = true;
            break;
          }
        }
      } else {
        interactive = inRect(x, y, arquivoRect);
      }
    }

    canvas.classList.toggle("is-hovering", interactive);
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
        /* ignora */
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
    player.yaw -= dx * 0.003;
    player.pitch = clamp(player.pitch - dy * 0.003, -1.2, 1.2);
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

  var MOVE_KEYS = {
    KeyW: true,
    KeyA: true,
    KeyS: true,
    KeyD: true,
    ArrowUp: true,
    ArrowDown: true,
    ArrowLeft: true,
    ArrowRight: true
  };

  window.addEventListener("keydown", function (event) {
    keys[event.code] = true;
    if (MOVE_KEYS[event.code]) {
      event.preventDefault();
    }
  });

  window.addEventListener("keyup", function (event) {
    keys[event.code] = false;
  });

  function tryMove(nx, nz) {
    if (Math.abs(nx) > 4.6 || Math.abs(nz) > 4.6) {
      return false;
    }
    /* não atravessa a mesa */
    if (Math.abs(nx) < 2.0 && Math.abs(nz) < 1.05) {
      return false;
    }
    player.pos.x = nx;
    player.pos.z = nz;
    return true;
  }

  function movePlayer(dt) {
    var forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    var right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
    var move = new THREE.Vector3();

    if (keys.KeyW || keys.ArrowUp) {
      move.add(forward);
    }
    if (keys.KeyS || keys.ArrowDown) {
      move.sub(forward);
    }
    if (keys.KeyD || keys.ArrowRight) {
      move.add(right);
    }
    if (keys.KeyA || keys.ArrowLeft) {
      move.sub(right);
    }

    if (move.lengthSq() === 0) {
      return;
    }

    move.normalize().multiplyScalar(2.2 * dt);
    tryMove(player.pos.x + move.x, player.pos.z);
    tryMove(player.pos.x, player.pos.z + move.z);
    updateCamera();
  }

  canvas.addEventListener(
    "wheel",
    function (event) {
      event.preventDefault();
      var forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
      var step = clamp(-event.deltaY * 0.002, -0.5, 0.5);
      tryMove(player.pos.x + forward.x * step, player.pos.z + forward.z * step);
      updateCamera();
    },
    { passive: false }
  );

  /* --------------------------- render --------------------------- */

  function onResize() {
    var width = host.clientWidth || container.clientWidth;
    var height = host.clientHeight || container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  window.addEventListener("resize", onResize);

  var lastFrame = window.performance.now();
  window.__intranetDebug = { camera: camera, player: player, screenMesh: screenMesh, paperMesh: paperMesh, raycaster: raycaster };

  function animate(now) {
    window.requestAnimationFrame(animate);
    var dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    movePlayer(dt);
    monitorLight.intensity = 1.1 + Math.sin(now * 0.004) * 0.05;

    renderer.render(scene, camera);

    if (firstFrame) {
      firstFrame = false;
      loadingEl.classList.add("is-hidden");
    }
  }

  window.requestAnimationFrame(animate);
})();
