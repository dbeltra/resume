// The About page's 3D: six plates, one per layer of the stack, each with a
// line drawing of that layer on its face. Scroll (see phase.js) takes the
// stack apart, brings each layer forward in turn, then stands the plates up
// as a grid of cards. Loaded on demand: three.js only ships with this file.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { phase } from "./phase";

// what each plate shows, top to bottom (the words are in i18n: desktop.stack)
export const DRAWINGS = ["ui", "tree", "api", "svc", "data", "infra"];

// each plate's top face: a detailed line drawing of that layer, drawn on a
// 1400×1000 grid, white on transparent; the material tints it
const schematic = (kind) => {
  const c = document.createElement("canvas");
  c.width = 2800;
  c.height = 2000;
  const g = c.getContext("2d");
  g.scale(2, 2);
  g.strokeStyle = g.fillStyle = "#fff";
  g.lineWidth = 3;
  g.lineJoin = g.lineCap = "round";
  const rect = (x, y, w, h, fill, r = 6) => {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    fill ? g.fill() : g.stroke();
  };
  const line = (...p) => {
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.stroke();
  };
  const arrow = (x1, y1, x2, y2) => {
    line(x1, y1, x2, y2);
    const a = Math.atan2(y2 - y1, x2 - x1);
    line(
      x2 - 16 * Math.cos(a - 0.45),
      y2 - 16 * Math.sin(a - 0.45),
      x2,
      y2,
      x2 - 16 * Math.cos(a + 0.45),
      y2 - 16 * Math.sin(a + 0.45),
    );
  };
  const text = (t, x, y, size = 26, weight = 500) => {
    g.font = `${weight} ${size}px "JetBrains Mono", monospace`;
    g.fillText(t, x, y);
  };
  // a filled badge with its text cut out of it
  const badge = (t, x, y, size = 24) => {
    g.font = `800 ${size}px "JetBrains Mono", monospace`;
    const w = g.measureText(t).width + size;
    rect(x, y - size, w, size * 1.4, true, 4);
    g.globalCompositeOperation = "destination-out";
    g.fillText(t, x + size / 2, y + size * 0.12);
    g.globalCompositeOperation = "source-over";
    return w;
  };
  const bars = (x, y, ws, gap = 22, h = 8) =>
    ws.forEach((w, i) => rect(x, y + i * gap, w, h, true, 3));
  const dots = (x, y, n) => {
    for (let i = 0; i < n; i++) {
      g.beginPath();
      g.arc(x + i * 24, y, 7, 0, 7);
      g.fill();
    }
  };

  if (kind === "ui") {
    rect(60, 50, 1280, 900, false, 18); // the window
    line(60, 120, 1340, 120);
    dots(100, 85, 3);
    rect(380, 70, 640, 32, false, 16);
    text("davidbeltra.com/about", 410, 95, 20);
    rect(110, 160, 44, 44, true, 10);
    [0, 1, 2, 3].forEach((i) => rect(900 + i * 100, 174, 76, 14, true, 4));
    rect(110, 280, 560, 64, true, 6);
    rect(110, 360, 420, 64, true, 6); // headline
    bars(110, 470, [540, 500, 520, 300]);
    rect(110, 590, 210, 60, true, 30);
    rect(340, 590, 210, 60, false, 30);
    text("projects →", 140, 629, 22); // (on the outline button)
    g.globalCompositeOperation = "destination-out";
    text("CV.pdf", 172, 629, 22, 800);
    g.globalCompositeOperation = "source-over";
    [
      [740, 260],
      [1040, 260],
      [740, 560],
      [1040, 560],
    ].forEach(([x, y]) => {
      // cards
      rect(x, y, 260, 260, false, 12);
      line(x, y + 150, x + 260, y + 150);
      line(x, y, x + 260, y + 150);
      line(x + 260, y, x, y + 150);
      bars(x + 20, y + 175, [180, 120], 24, 8);
    });
    rect(110, 720, 1180, 180, false, 12);
    bars(140, 760, [900, 860, 640], 32, 8);
    g.beginPath();
    g.moveTo(560, 640);
    g.lineTo(560, 690);
    g.lineTo(572, 678);
    g.lineTo(584, 702);
    g.lineTo(592, 698);
    g.lineTo(580, 674);
    g.lineTo(598, 674);
    g.closePath();
    g.fill(); // the pointer
  } else if (kind === "tree") {
    const node = (t, x, y, hot) => {
      g.font = '500 24px "JetBrains Mono", monospace';
      const w = g.measureText(t).width + 40;
      rect(x - w / 2, y - 30, w, 56, hot, 10);
      if (hot) g.globalCompositeOperation = "destination-out";
      text(t, x - w / 2 + 20, y + 6, 24);
      g.globalCompositeOperation = "source-over";
      return [x, y];
    };
    const link = ([x1, y1], [x2, y2], label) => {
      line(x1, y1 + 26, x1, (y1 + y2) / 2, x2, (y1 + y2) / 2, x2, y2 - 30);
      if (label) text(label, x2 + 10, (y1 + y2) / 2 - 10, 16);
    };
    const app = node("<App>", 700, 100, true);
    const layout = node("<Layout>", 380, 290),
      router = node("<Router>", 1020, 290);
    const side = node("<Sidebar>", 200, 480),
      planner = node("<Planner>", 560, 480);
    const routes = node("<Routes>", 1020, 480);
    const look = node("<LookAhead>", 400, 670),
      list = node("<TaskList>", 760, 670);
    const tasks = [560, 760, 960].map((x) => node("<Task/>", x, 870));
    link(app, layout);
    link(app, router);
    link(layout, side);
    link(layout, planner, "plan");
    link(router, routes, "path");
    link(planner, look, "weeks");
    link(planner, list, "tasks");
    tasks.forEach((tk, i) => link(list, tk, i === 0 ? "task" : ""));
    text("useQuery(['plan', id])", 1000, 680, 20);
    text("memo · keyed by id", 1000, 712, 20);
  } else if (kind === "api") {
    const rows = [
      ["GET", "/plans/:id", "200"],
      ["GET", "/plans/:id/look-ahead", "200"],
      ["POST", "/offers", "201"],
      ["PUT", "/tasks/:id", "200"],
      ["POST", "/voice-notes", "202"],
      ["DELETE", "/sessions", "204"],
    ];
    rows.forEach(([m, path, code], i) => {
      const y = 140 + i * 120;
      rect(60, y - 50, 760, 90, false, 10);
      badge(m, 90, y + 4, 22);
      text(path, 250, y + 6, 26);
      text(code, 730, y + 6, 26, 800);
    });
    rect(870, 90, 470, 820, false, 12);
    line(870, 150, 1340, 150);
    text("200 OK · application/json", 895, 132, 18);
    [
      "{",
      '  "id": 4182,',
      '  "trade": "electrics",',
      '  "week": "2026-W10",',
      '  "crew": 4,',
      '  "status": "ready",',
      '  "after": [',
      '    "drylining",',
      '    "first-fix"',
      "  ],",
      '  "risk": 0.12',
      "}",
    ].forEach((l, i) => text(l, 895, 200 + i * 56, 24));
  } else if (kind === "svc") {
    const stage = (t, sub, x, y) => {
      rect(x, y, 220, 130, false, 12);
      text(t, x + 20, y + 52, 26, 800);
      text(sub, x + 20, y + 94, 18);
    };
    stage("smtp", ":25 in", 60, 120);
    stage("filter", "postfix", 360, 120);
    stage("decrypt", "pgp · s/mime", 660, 120);
    stage("scan", "clamav", 960, 120);
    arrow(280, 185, 356, 185);
    arrow(580, 185, 656, 185);
    arrow(880, 185, 956, 185);
    line(1180, 185, 1300, 185, 1300, 420);
    arrow(1300, 420, 1184, 420);
    stage("verdict", "clean · quarantine", 960, 360);
    [0, 1, 2, 3].forEach((i) =>
      rect(700 - i * 14, 370 + i * 14, 180, 90, false, 8),
    );
    text("queue", 650, 520, 18);
    arrow(956, 420, 884, 420);
    rect(60, 600, 1280, 340, false, 12);
    line(60, 650, 1340, 650);
    dots(95, 625, 3);
    text("scan.rs", 190, 633, 18);
    [
      "pub async fn scan(msg: &Mail) -> Result<Verdict> {",
      "    let parts = decrypt(msg).await?;",
      "    for part in parts.attachments() {",
      "        engine.check(part)?.or_quarantine()?;",
      "    }",
      "    Ok(Verdict::Clean)  // p99 12 ms",
      "}",
    ].forEach((l, i) => text(l, 95, 700 + i * 34, 22));
    text("1.2k msg/s", 60, 400, 30, 800);
    bars(60, 430, [260, 220, 300, 180], 22, 8);
  } else if (kind === "data") {
    const table = (name, cols, x, y) => {
      const w = 360,
        h = 56 + cols.length * 46;
      rect(x, y, w, h, false, 10);
      rect(x, y, w, 56, true, 10);
      g.globalCompositeOperation = "destination-out";
      text(name, x + 20, y + 38, 26, 800);
      g.globalCompositeOperation = "source-over";
      cols.forEach(([c, t, k], i) => {
        const cy = y + 56 + i * 46 + 32;
        text(c, x + 20, cy, 22);
        text(t, x + 200, cy, 18);
        if (k) text(k, x + 316, cy, 16, 800);
        if (i) line(x + 12, cy - 34, x + w - 12, cy - 34);
      });
      return { x, y, w, h };
    };
    table(
      "projects",
      [
        ["id", "uuid", "PK"],
        ["name", "text"],
        ["site", "point"],
        ["starts", "date"],
      ],
      60,
      80,
    );
    table(
      "offers",
      [
        ["id", "uuid", "PK"],
        ["project", "uuid", "FK"],
        ["trade", "text"],
        ["amount", "numeric"],
        ["signed", "bool"],
      ],
      520,
      200,
    );
    table(
      "invoices",
      [
        ["id", "uuid", "PK"],
        ["offer", "uuid", "FK"],
        ["vat", "numeric"],
        ["country", "char(2)"],
        ["issued", "date"],
      ],
      980,
      80,
    );
    // crow's feet: projects 1 → n offers, offers 1 → n invoices
    line(420, 170, 470, 170, 470, 330, 520, 330);
    line(500, 310, 520, 330, 500, 350);
    line(430, 155, 430, 185);
    line(880, 330, 930, 330, 930, 170, 980, 170);
    line(960, 150, 980, 170, 960, 190);
    line(890, 315, 890, 345);
    rect(60, 640, 1280, 300, false, 12);
    [
      "SELECT o.trade, sum(i.amount) AS total",
      "  FROM offers o JOIN invoices i ON i.offer = o.id",
      " WHERE o.signed AND i.issued >= '2026-01-01'",
      " GROUP BY o.trade ORDER BY total DESC;",
    ].forEach((l, i) => text(l, 95, 710 + i * 48, 26));
    text("4 rows · 3.1 ms", 1080, 905, 20);
  } else {
    const box = (t, x, y, w = 250, h = 110) => {
      rect(x, y, w, h, false, 10);
      text(t, x + 18, y + 44, 24, 800);
      bars(x + 18, y + 66, [w - 120, w - 160], 16, 6);
    };
    rect(60, 60, 800, 460, false, 14);
    text("compose · prod", 80, 100, 18);
    [
      ["web", 90, 130],
      ["api", 360, 130],
      ["worker", 630, 130],
      ["postgres", 90, 280],
      ["postfix", 360, 280],
      ["agent", 630, 280],
    ].forEach(([t, x, y]) => box(t, x, y, 210));
    line(195, 240, 195, 280);
    line(465, 240, 465, 280);
    line(300, 185, 360, 185);
    line(570, 185, 630, 185);
    text("● healthy  6/6", 90, 480, 20);
    // voice note → agent → lesson
    rect(920, 60, 420, 160, false, 14);
    for (let i = 0; i < 34; i++) {
      const h = 12 + Math.abs(Math.sin(i * 1.7) * 52) + (i % 3) * 8;
      rect(950 + i * 11, 140 - h / 2, 5, h, true, 2);
    }
    text("voice_note.ogg · 0:42", 950, 205, 18);
    arrow(1130, 230, 1130, 300);
    rect(920, 310, 420, 110, false, 14);
    text("agent", 950, 360, 26, 800);
    text("transcribe · tag · draft", 950, 398, 18);
    arrow(1130, 430, 1130, 500);
    rect(980, 510, 300, 200, false, 8);
    line(1220, 510, 1280, 570);
    text("lesson.md", 1000, 560, 20, 800);
    bars(1000, 590, [240, 200, 220, 140], 26, 6);
    text("✓ approved by a person", 940, 750, 20);
    rect(60, 560, 800, 380, false, 14);
    line(60, 610, 860, 610);
    dots(95, 585, 3);
    [
      "$ docker compose up -d",
      "✔ web       started",
      "✔ api       started",
      "✔ postgres  healthy",
      "$ claude -p 'review sprint'",
      "▌",
    ].forEach((l, i) => text(l, 95, 660 + i * 46, 24));
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};

const W = 4.2,
  D = 3,
  T = 0.14;
const PLATE = "#1c1d21",
  EDGE = "#e6e6e1";
const lerp = (a, b, t) => a + (b - a) * t;

// Draws into `canvas` and keeps `labels` (one element per plate) pinned to
// the plates. `getProgress` is read every frame. Returns a cleanup function.
export const createScene = async ({
  canvas,
  labels,
  accent,
  getProgress,
  reduced,
}) => {
  await document.fonts.load('500 20px "JetBrains Mono"');
  const HI = new THREE.Color(accent);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(3, 10, 5);
  scene.add(sun);

  const n = DRAWINGS.length;
  const plates = DRAWINGS.map((kind) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new RoundedBoxGeometry(W, T, D, 4, 0.04),
      new THREE.MeshStandardMaterial({
        color: PLATE,
        roughness: 0.9,
        metalness: 0,
      }),
    );
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(W, T, D)),
      new THREE.LineBasicMaterial({ color: EDGE, transparent: true }),
    );
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(W * 0.94, D * 0.94),
      new THREE.MeshBasicMaterial({
        map: schematic(kind),
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      }),
    );
    face.rotation.x = -Math.PI / 2;
    face.position.y = T / 2 + 0.003;
    g.add(body, edges, face);
    g.userData = { body, edges, face, y: 0, x: 0, rx: 0, s: 1, o: 0, glow: 0 };
    scene.add(g);
    return g;
  });

  // the mouse tilts the view a little
  let mx = 0,
    my = 0;
  const onMove = (e) => {
    mx = e.clientX / window.innerWidth - 0.5;
    my = e.clientY / window.innerHeight - 0.5;
  };
  window.addEventListener("pointermove", onMove);

  let w = 0,
    h = 0;
  const cam = { r: 11.5, h: 6, a: 0.75 };
  const v = new THREE.Vector3();
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    // follow the canvas's own box: the window can be resized or maximised
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // wide: render off-centre, so the stack turns at ~68% of the width, clear of the text
      if (w > 760) camera.setViewOffset(w, h, -0.18 * w, 0, w, h);
      // narrow: up into the top half, the words take the bottom
      else camera.setViewOffset(w, h, 0, 0.2 * h, w, h);
      camera.updateProjectionMatrix();
    }
    const t = clock.getElapsedTime();
    const { explode, flat, focus } = phase(getProgress(), n);

    plates.forEach((g, i) => {
      const s = g.userData;
      const hot = focus === i && flat < 0.5;
      const gap = lerp(T + 0.015, 0.85, explode);
      const ty =
        ((n - 1) / 2 - i) * gap + (focus === i ? 0.15 : 0) * (1 - flat);
      // the end: each plate stands up, into a 3×2 grid of cards
      const gx = ((i % 3) - 1) * 2.0,
        gy = i < 3 ? 0.75 : -0.75;
      s.y = lerp(s.y, lerp(ty, gy, flat), 0.12);
      s.x = lerp(s.x, lerp(0, gx, flat), 0.12);
      s.rx = lerp(s.rx, flat * (Math.PI / 2), 0.12);
      s.s = lerp(s.s, lerp(1, 0.42, flat), 0.12);
      // the layer in focus slides out toward the viewer, so the plate above stops covering it
      s.o = lerp(s.o, focus === i ? 2.2 * (1 - flat) : 0, 0.1);
      s.glow = lerp(
        s.glow,
        focus === i || flat > 0.5 ? 1 : focus === -1 ? 0.6 : 0.25,
        0.12,
      );
      g.position.set(s.x + Math.sin(cam.a) * s.o, s.y, Math.cos(cam.a) * s.o);
      g.rotation.x = s.rx;
      g.scale.setScalar(s.s);
      s.body.material.color.set(PLATE).lerp(HI, hot ? 0.22 : 0);
      s.edges.material.opacity = 0.2 + 0.8 * s.glow;
      s.edges.material.color.set(hot ? HI : EDGE);
      s.face.material.opacity = hot ? 1 : 0.15 + 0.6 * s.glow;
    });

    // the camera: a slow turn while whole, settling in front for the cards
    const spin = reduced ? 0 : t * 0.15 * (1 - explode);
    cam.a = lerp(cam.a, lerp(0.75 + spin + mx * 0.3, 0, flat), 0.08);
    cam.h = lerp(
      cam.h,
      lerp(lerp(6, 7.5, explode), 0.6, flat) - my * 1.2,
      0.08,
    );
    const far = w > 760 ? 1 : 1.45; // narrow: further back, so it fits the width
    cam.r = lerp(cam.r, lerp(lerp(11.5, 17, explode), 16, flat) * far, 0.08);
    camera.position.set(
      Math.sin(cam.a) * cam.r,
      cam.h,
      Math.cos(cam.a) * cam.r,
    );
    camera.lookAt(0, 0, 0);

    // labels: pinned to each plate's right edge while the stack is apart
    plates.forEach((g, i) => {
      const el = labels[i];
      if (!el) return;
      v.set(W / 2 + 0.1, 0, 0)
        .applyMatrix4(g.matrixWorld)
        .project(camera);
      el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w + 14}px, ${(-v.y * 0.5 + 0.5) * h - 8}px)`;
      el.style.opacity =
        explode > 0.6 && flat < 0.3
          ? focus === -1 || focus === i
            ? 1
            : 0.45
          : 0;
      el.dataset.hot = focus === i;
    });
    renderer.render(scene, camera);
  });

  return () => {
    renderer.setAnimationLoop(null);
    window.removeEventListener("pointermove", onMove);
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    renderer.dispose();
  };
};
