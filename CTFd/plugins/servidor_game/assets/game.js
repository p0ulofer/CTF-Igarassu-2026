(function () {
  "use strict";

  var container = document.getElementById("servidor-game");
  if (!container) {
    return;
  }

  var host = document.getElementById("scene-host");
  var loadingEl = document.getElementById("servidor-loading");
  var toastEl = document.getElementById("servidor-toast");
  var downloadLink = document.getElementById("servidor-download");
  var statusServer = document.getElementById("status-server");
  var statusNotebook = document.getElementById("status-notebook");

  function showFallback(message) {
    var link = document.createElement("a");
    link.href = downloadLink ? downloadLink.getAttribute("href") : "/servidor/download";
    link.textContent = "Baixar 07_auth.log";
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
  scene.background = new THREE.Color(0x151a22);
  scene.fog = new THREE.Fog(0x151a22, 12, 26);

  var camera = new THREE.PerspectiveCamera(
    55,
    (host.clientWidth || container.clientWidth) / (host.clientHeight || container.clientHeight),
    0.1,
    60
  );

  var TARGET = new THREE.Vector3(0.6, 1.3, 0);
  var orbit = { theta: 0, phi: 1.32, radius: 5.0 };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateCamera() {
    var s = Math.sin(orbit.phi);
    camera.position.set(
      TARGET.x + orbit.radius * s * Math.sin(orbit.theta),
      TARGET.y + orbit.radius * Math.cos(orbit.phi),
      TARGET.z + orbit.radius * s * Math.cos(orbit.theta)
    );
    camera.lookAt(TARGET);
  }

  scene.add(camera);
  updateCamera();

  /* ------------------------------ luzes ------------------------------ */

  scene.add(new THREE.AmbientLight(0x9fb0c8, 0.55));

  var ceilingLight = new THREE.DirectionalLight(0xdfe9ff, 0.7);
  ceilingLight.position.set(3, 7, 4);
  scene.add(ceilingLight);

  var fillLight = new THREE.PointLight(0x9fd8ff, 0.4, 12, 2);
  fillLight.position.set(-3, 2.5, -1);
  scene.add(fillLight);

  /* ------------------------------ sala ------------------------------ */

  function standard(color, extra) {
    var params = { color: color, roughness: 0.8, metalness: 0.1 };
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

  var ROOM = 6;
  var WALL_H = 4;
  var wallMat = standard(0x2a313d, { roughness: 1 });
  var floorMat = standard(0x222833, { roughness: 1 });

  var floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM * 2, ROOM * 2), floorMat);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  var ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM * 2, ROOM * 2),
    standard(0x1d222b, { roughness: 1 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = WALL_H;
  scene.add(ceiling);

  addBox(scene, [ROOM * 2 + 0.4, WALL_H, 0.2], [0, WALL_H / 2, -ROOM], wallMat);
  addBox(scene, [ROOM * 2 + 0.4, WALL_H, 0.2], [0, WALL_H / 2, ROOM], wallMat);
  addBox(scene, [0.2, WALL_H, ROOM * 2 + 0.4], [-ROOM, WALL_H / 2, 0], wallMat);
  addBox(scene, [0.2, WALL_H, ROOM * 2 + 0.4], [ROOM, WALL_H / 2, 0], wallMat);

  /* faixas no piso */
  var tileMat = standard(0x303846, { roughness: 1 });
  for (var t = -5; t <= 5; t += 2) {
    addBox(scene, [0.03, 0.01, ROOM * 2], [t, 0.006, 0], tileMat);
    addBox(scene, [ROOM * 2, 0.01, 0.03], [0, 0.006, t], tileMat);
  }

  /* --------------------------- racks --------------------------- */

  function makeCanvas(width, height) {
    var c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    return c;
  }

  var ledGreen = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x166534,
    emissiveIntensity: 1.1,
    roughness: 0.5
  });
  var ledAmber = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0x92400e,
    emissiveIntensity: 1.0,
    roughness: 0.5
  });
  var metalDark = standard(0x323945, { roughness: 0.55, metalness: 0.65 });
  var metalMid = standard(0x3d4552, { roughness: 0.6, metalness: 0.5 });

  function addRack(x, z, rotY, withConsole) {
    var rack = new THREE.Group();
    addBox(rack, [1.5, 3.5, 1.1], [0, 1.75, 0], metalDark);
    addBox(rack, [1.36, 3.3, 0.06], [0, 1.75, 0.57], standard(0x1c212a, { roughness: 0.7 }));

    for (var i = 0; i < 10; i += 1) {
      var y = 0.4 + i * 0.3;
      addBox(rack, [1.18, 0.22, 0.04], [0, y, 0.61], i % 3 === 0 ? metalMid : metalDark);
      addBox(rack, [0.06, 0.06, 0.02], [0.45, y, 0.64], i % 4 === 0 ? ledAmber : ledGreen);
      for (var v = 0; v < 4; v += 1) {
        addBox(rack, [0.16, 0.015, 0.01], [-0.25 + v * 0.17, y - 0.06, 0.64], metalMid);
      }
    }

    rack.position.set(x, 0, z);
    rack.rotation.y = rotY || 0;
    scene.add(rack);
    return rack;
  }

  var mainRack = addRack(0, -3.2, 0, true);
  addRack(-4.6, -2.2, Math.PI / 2, false);
  addRack(4.8, -2.6, -Math.PI / 2, false);
  addRack(-4.6, 1.2, Math.PI / 2, false);

  /* console do rack principal */
  var consoleMat = standard(0x2b323d, { roughness: 0.7 });
  addBox(mainRack, [1.0, 0.75, 0.16], [0, 2.05, 0.72], consoleMat);
  addBox(mainRack, [0.86, 0.6, 0.02], [0, 2.05, 0.81], standard(0x0d1b14, { roughness: 0.5 }));
  addBox(mainRack, [0.9, 0.06, 0.28], [0, 1.62, 0.85], consoleMat);

  var terminalCanvas = makeCanvas(512, 360);
  var tctx = terminalCanvas.getContext("2d");
  tctx.fillStyle = "#08130d";
  tctx.fillRect(0, 0, 512, 360);
  tctx.fillStyle = "#4ade80";
  tctx.font = "18px monospace";
  tctx.textAlign = "left";
  tctx.textBaseline = "top";
  [
    "servidor01:~$ whoami",
    "root",
    "servidor01:~$ tail -n 3 /var/log/auth.log",
    "... Acepted password for root ...",
    "servidor01:~$ _"
  ].forEach(function (line, i) {
    tctx.fillText(line, 16, 20 + i * 34);
  });
  var terminalTexture = new THREE.CanvasTexture(terminalCanvas);
  terminalTexture.encoding = THREE.sRGBEncoding;
  var terminal = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.58),
    new THREE.MeshBasicMaterial({ map: terminalTexture })
  );
  terminal.position.set(0, 2.05, 0.825);
  mainRack.add(terminal);

  /* porta USB do servidor */
  var serverPortPos = new THREE.Vector3(0.5, 1.0, -2.59);
  var serverPortVisual = standard(0x8e9aab, { roughness: 0.4, metalness: 0.7 });
  addBox(mainRack, [0.24, 0.15, 0.04], [0.5, 1.0, 0.63], serverPortVisual);
  addBox(mainRack, [0.16, 0.06, 0.02], [0.5, 1.0, 0.66], standard(0x0b0e13));
  addBox(mainRack, [0.035, 0.035, 0.02], [0.68, 1.0, 0.66], ledGreen);
  var serverPortHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.34, 0.22),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  serverPortHit.position.copy(new THREE.Vector3(0.5, 1.0, 0.7));
  serverPortHit.userData.interactive = { type: "port", target: "server" };
  mainRack.add(serverPortHit);

  /* ------------------- mesa e notebook ------------------- */

  var wood = standard(0x6b533a, { roughness: 0.9 });
  var desk = new THREE.Group();
  addBox(desk, [1.9, 0.1, 0.9], [0, 0.85, 0], wood);
  [[-0.85, -0.35], [0.85, -0.35], [-0.85, 0.35], [0.85, 0.35]].forEach(function (p) {
    addBox(desk, [0.08, 0.85, 0.08], [p[0], 0.425, p[1]], wood);
  });
  desk.position.set(1.8, 0, -0.9);
  scene.add(desk);

  var notebook = new THREE.Group();
  addBox(notebook, [1.0, 0.05, 0.68], [0, 0.92, 0], standard(0x9aa4b2, { roughness: 0.6, metalness: 0.4 }));
  addBox(notebook, [0.86, 0.02, 0.42], [0, 0.95, 0.06], standard(0x252b35));
  notebook.position.set(1.8, 0, -0.9);
  scene.add(notebook);

  var NB_W = 512;
  var NB_H = 384;
  var nbCanvas = makeCanvas(NB_W, NB_H);
  var nctx = nbCanvas.getContext("2d");
  var nbTexture = new THREE.CanvasTexture(nbCanvas);
  nbTexture.encoding = THREE.sRGBEncoding;

  var nbScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 0.68),
    new THREE.MeshBasicMaterial({ map: nbTexture })
  );
  nbScreen.position.set(1.8, 1.31, -1.18);
  nbScreen.rotation.x = -0.22;
  nbScreen.userData.interactive = { type: "nbScreen" };
  scene.add(nbScreen);

  var notebookPortPos = new THREE.Vector3(1.29, 0.95, -0.62);
  var notebookPortVisual = standard(0x8e9aab, { roughness: 0.4, metalness: 0.7 });
  addBox(notebook, [0.18, 0.12, 0.04], [-0.51, 0.95, 0.28], notebookPortVisual);
  addBox(notebook, [0.11, 0.05, 0.02], [-0.51, 0.95, 0.31], standard(0x0b0e13));
  var notebookPortHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.32, 0.26),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  notebookPortHit.position.set(-0.51, 0.95, 0.28);
  notebookPortHit.userData.interactive = { type: "port", target: "notebook" };
  notebook.add(notebookPortHit);

  /* ---------------------- USB, cabo e plug ---------------------- */

  var usbStart = new THREE.Vector3(2.5, 1.0, -0.55);
  var plugStart = new THREE.Vector3(2.2, 1.0, -0.35);

  var usb = new THREE.Group();
  addBox(usb, [0.24, 0.09, 0.1], [0, 0, 0], standard(0xc9d1dc, { roughness: 0.35, metalness: 0.8 }));
  addBox(usb, [0.08, 0.05, 0.07], [0.15, 0, 0], standard(0x3a4049, { roughness: 0.5 }));
  usb.position.copy(usbStart);
  usb.userData.interactive = { type: "usb" };
  scene.add(usb);

  var plug = new THREE.Group();
  addBox(plug, [0.14, 0.07, 0.07], [0, 0, 0], standard(0x3a4049, { roughness: 0.5 }));
  addBox(plug, [0.06, 0.04, 0.05], [0.09, 0, 0], standard(0xd4b15a, { metalness: 0.8, roughness: 0.4 }));
  plug.position.copy(plugStart);
  plug.userData.interactive = { type: "plug" };
  scene.add(plug);

  var cable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 1, 8),
    standard(0x20252d, { roughness: 0.9 })
  );
  scene.add(cable);

  var UP = new THREE.Vector3(0, 1, 0);

  var cableA = new THREE.Vector3();
  var cableB = new THREE.Vector3();

  function updateCable() {
    scene.updateMatrixWorld(true);
    usb.getWorldPosition(cableA);
    plug.getWorldPosition(cableB);
    var dir = new THREE.Vector3().subVectors(cableB, cableA);
    var len = dir.length();
    cable.position.copy(cableA).add(cableB).multiplyScalar(0.5);
    cable.scale.set(1, Math.max(len, 0.001), 1);
    if (len > 0.001) {
      cable.quaternion.setFromUnitVectors(UP, dir.normalize());
    }
  }

  updateCable();

  /* ---------------------- estado e interface ---------------------- */

  var serverConnected = false;
  var notebookConnected = false;
  var DOWNLOAD_RECT = { x: 36, y: 268, w: 240, h: 54 };

  function drawNotebook() {
    nctx.fillStyle = "#dfe6ef";
    nctx.fillRect(0, 0, NB_W, NB_H);

    nctx.fillStyle = "#123f78";
    nctx.fillRect(0, 0, NB_W, 38);
    nctx.fillStyle = "#fff";
    nctx.font = "bold 17px Tahoma, sans-serif";
    nctx.textAlign = "left";
    nctx.textBaseline = "middle";
    nctx.fillText("Arquivos - servidor01", 10, 19);

    nctx.fillStyle = "#fff";
    nctx.fillRect(10, 48, NB_W - 20, NB_H - 58);
    nctx.strokeStyle = "#b7c3d4";
    nctx.strokeRect(10, 48, NB_W - 20, NB_H - 58);

    nctx.fillStyle = "#123f78";
    nctx.font = "bold 20px Tahoma, sans-serif";
    nctx.fillText("Unidade USB", 26, 78);

    nctx.fillStyle = "#eaf1fb";
    nctx.fillRect(26, 94, NB_W - 52, 150);
    nctx.strokeStyle = "#9fb2cb";
    nctx.strokeRect(26, 94, NB_W - 52, 150);

    nctx.fillStyle = "#1f2933";
    nctx.font = "16px Tahoma, sans-serif";
    nctx.fillText("📁  var", 42, 124);
    nctx.fillText("📁  log", 42, 154);
    nctx.fillStyle = notebookConnected ? "#0b3d23" : "#7a8491";
    nctx.font = notebookConnected ? "bold 16px Tahoma, sans-serif" : "16px Tahoma, sans-serif";
    nctx.fillText(notebookConnected ? "☑  auth.log  (copiado)" : "☐  auth.log  (aguardando USB)", 42, 188);
    nctx.fillStyle = "#5a6673";
    nctx.font = "14px Tahoma, sans-serif";
    nctx.fillText(notebookConnected ? "Tamanho: 286 KB" : "Conecte o USB ao servidor e ao notebook.", 42, 220);

    nctx.fillStyle = notebookConnected ? "#6ee7a8" : "#b9c2cd";
    nctx.fillRect(DOWNLOAD_RECT.x, DOWNLOAD_RECT.y, DOWNLOAD_RECT.w, DOWNLOAD_RECT.h);
    nctx.strokeStyle = "#4a5563";
    nctx.strokeRect(DOWNLOAD_RECT.x, DOWNLOAD_RECT.y, DOWNLOAD_RECT.w, DOWNLOAD_RECT.h);
    nctx.fillStyle = notebookConnected ? "#0c2015" : "#5c6672";
    nctx.font = "bold 18px Tahoma, sans-serif";
    nctx.textAlign = "center";
    nctx.fillText("Baixar logs", DOWNLOAD_RECT.x + DOWNLOAD_RECT.w / 2, DOWNLOAD_RECT.y + DOWNLOAD_RECT.h / 2);
    nctx.textAlign = "left";

    nctx.fillStyle = "#7a8795";
    nctx.font = "13px Tahoma, sans-serif";
    nctx.fillText("USB: " + (serverConnected ? "servidor OK" : "desconectado"), 26, 352);

    nbTexture.needsUpdate = true;
  }

  drawNotebook();

  function updateStatus() {
    statusServer.classList.toggle("is-on", serverConnected);
    statusNotebook.classList.toggle("is-on", notebookConnected);
  }

  var toastTimer = null;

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

  function downloadLogs() {
    showToast("Download", "Baixando 07_auth.log...", 3200);
    if (downloadLink) {
      downloadLink.click();
    } else {
      window.location.href = "/servidor/download";
    }
  }

  function handleNotebookClick(uv) {
    var x = uv.x * NB_W;
    var y = (1 - uv.y) * NB_H;
    if (
      x >= DOWNLOAD_RECT.x &&
      x <= DOWNLOAD_RECT.x + DOWNLOAD_RECT.w &&
      y >= DOWNLOAD_RECT.y &&
      y <= DOWNLOAD_RECT.y + DOWNLOAD_RECT.h
    ) {
      if (notebookConnected) {
        downloadLogs();
      } else {
        showToast("USB", "Conecte primeiro o USB no servidor e depois no notebook.", 4200);
      }
    }
  }

  /* --------------------------- interação --------------------------- */

  var raycaster = new THREE.Raycaster();
  var pointer = new THREE.Vector2();
  var dragPlane = new THREE.Plane();
  var dragPoint = new THREE.Vector3();
  var drag = {
    active: false,
    moved: 0,
    startTime: 0,
    lastX: 0,
    lastY: 0
  };
  var draggingUsb = null;
  var firstFrame = true;

  function setPointer(event) {
    var rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pick(event, objects) {
    setPointer(event);
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(objects, true);
    return hits.length ? hits[0] : null;
  }

  function findInteractive(object) {
    var node = object;
    while (node) {
      if (node.userData && node.userData.interactive) {
        return node.userData.interactive;
      }
      node = node.parent;
    }
    return null;
  }

  function startObjectDrag(type, event) {
    var object = type === "usb" ? usb : plug;
    var direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    dragPlane.setFromNormalAndCoplanarPoint(direction.clone().negate(), object.position);
    draggingUsb = type;
    canvas.classList.add("is-grabbing");
    canvas.classList.remove("is-hovering");
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (err) {
        /* ignora */
      }
    }
    showToast(
      type === "usb" ? "USB" : "Cabo",
      type === "usb"
        ? "Leve a ponta USB até a porta do servidor."
        : "Agora leve a outra ponta até a porta do notebook.",
      3000
    );
  }

  function moveDraggedObject(event) {
    var object = draggingUsb === "usb" ? usb : plug;
    setPointer(event);
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
      object.position.copy(dragPoint);
      updateCable();
    }
  }

  function finishObjectDrag(event) {
    var hit = pick(event, [serverPortHit, notebookPortHit]);
    var target = hit ? findInteractive(hit.object) : null;
    var accepted = false;

    if (draggingUsb === "usb" && target && target.target === "server") {
      usb.position.copy(serverPortPos).add(new THREE.Vector3(0, 0, 0.12));
      serverConnected = true;
      accepted = true;
      showToast("USB", "Conectado ao servidor. Leve a outra ponta ao notebook.", 4200);
    } else if (draggingUsb === "plug" && target && target.target === "notebook") {
      if (serverConnected) {
        plug.position.copy(notebookPortPos);
        notebookConnected = true;
        accepted = true;
        showToast("Notebook", "Logs copiados! Clique em “Baixar logs” na tela.", 4800);
      } else {
        showToast("Cabo", "Conecte primeiro a ponta USB no servidor.", 3600);
      }
    } else if (target && target.target === "server" && draggingUsb === "plug") {
      showToast("Cabo", "Essa ponta vai no notebook.", 3200);
    } else if (target && target.target === "notebook" && draggingUsb === "usb") {
      showToast("USB", "A ponta USB vai no servidor.", 3200);
    }

    if (!accepted) {
      if (draggingUsb === "usb" && !serverConnected) {
        usb.position.copy(usbStart);
      }
      if (draggingUsb === "plug" && !notebookConnected) {
        plug.position.copy(plugStart);
      }
    }

    if (serverConnected) {
      if (serverPortHit.material) {
        serverPortHit.material.opacity = 0;
      }
    }
    if (notebookConnected) {
      drawNotebook();
    }
    updateCable();
    updateStatus();

    draggingUsb = null;
    canvas.classList.remove("is-grabbing");
    if (canvas.releasePointerCapture) {
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch (err) {
        /* ignora */
      }
    }
  }

  function interactiveHover(event) {
    var hit = pick(event, [usb, plug, serverPortHit, notebookPortHit, nbScreen]);
    if (!hit) {
      return false;
    }
    var info = findInteractive(hit.object);
    if (!info) {
      return false;
    }
    if (info.type === "usb") {
      return !serverConnected;
    }
    if (info.type === "plug") {
      return serverConnected && !notebookConnected;
    }
    if (info.type === "nbScreen") {
      return true;
    }
    return false;
  }

  canvas.addEventListener("pointerdown", function (event) {
    if (event.button !== undefined && event.button !== 0) {
      return;
    }

    var hit = pick(event, [usb, plug]);
    if (hit) {
      var info = findInteractive(hit.object);
      if (info && info.type === "usb" && !serverConnected) {
        startObjectDrag("usb", event);
        return;
      }
      if (info && info.type === "plug" && serverConnected && !notebookConnected) {
        startObjectDrag("plug", event);
        return;
      }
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
    if (draggingUsb) {
      moveDraggedObject(event);
      return;
    }
    if (!drag.active) {
      canvas.classList.toggle("is-hovering", interactiveHover(event));
      return;
    }
    var dx = event.clientX - drag.lastX;
    var dy = event.clientY - drag.lastY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    orbit.theta = clamp(orbit.theta - dx * 0.005, -0.9, 0.9);
    orbit.phi = clamp(orbit.phi + dy * 0.004, 1.15, 1.45);
    updateCamera();
  });

  function endPointer(event) {
    if (draggingUsb) {
      finishObjectDrag(event);
      return;
    }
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
      var hit = pick(event, [nbScreen]);
      if (hit && hit.uv) {
        handleNotebookClick(hit.uv);
      }
    }
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", function () {
    drag.active = false;
    draggingUsb = null;
    canvas.classList.remove("is-dragging", "is-grabbing");
  });
  canvas.addEventListener("pointerleave", function () {
    if (!drag.active && !draggingUsb) {
      canvas.classList.remove("is-hovering");
    }
  });

  canvas.addEventListener(
    "wheel",
    function (event) {
      event.preventDefault();
      orbit.radius = clamp(orbit.radius + event.deltaY * 0.0025, 3.6, 5.5);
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

  function animate(now) {
    window.requestAnimationFrame(animate);
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      loadingEl.classList.add("is-hidden");
    }
  }

  updateStatus();
  window.requestAnimationFrame(animate);
})();
