// After `npm run build`: davidbeltra.com/es/ and /ca/ serve the app in that
// language, and /es/pixel, /ca/projects… are share links with a translated
// preview that go on to /es/#/pixel. The English pages are the templates.
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const BUILD = new URL("../build/", import.meta.url);
const SITE = "https://davidbeltra.com";
const APOS = "&#x27;"; // how the landing pages write an apostrophe

// [English as it is in the page, Spanish, Catalan]
const TEXT = {
  "": [
    [
      "David Beltrà - Product Engineer in Barcelona",
      "David Beltrà - Product Engineer en Barcelona",
      "David Beltrà - Product Engineer a Barcelona",
    ],
    [
      "David Beltrà, product engineer in Barcelona with 10+ years building web products end to end, from React frontends to Python, FastAPI and Rust backends.",
      "David Beltrà, product engineer en Barcelona con más de 10 años creando productos web de principio a fin, desde frontends en React hasta backends en Python, FastAPI y Rust.",
      "David Beltrà, product engineer a Barcelona amb més de 10 anys creant productes web de cap a cap, des de frontends en React fins a backends en Python, FastAPI i Rust.",
    ],
    [
      "Product engineer in Barcelona. Web products end to end: React, Python, FastAPI and Rust.",
      "Product engineer en Barcelona. Productos web de principio a fin: React, Python, FastAPI y Rust.",
      "Product engineer a Barcelona. Productes web de cap a cap: React, Python, FastAPI i Rust.",
    ],
  ],
  bugs: [
    ["The Bug Collection", "La colección de bugs", "La col·lecció de bugs"],
    [
      "Six bugs are hiding on my resume. Squash them all and you get a spot in the Hall of Fame.",
      "Hay seis bugs escondidos en mi currículum. Aplástalos todos y entrarás en el Salón de la Fama.",
      "Hi ha sis bugs amagats al meu currículum. Aixafa'ls tots i entraràs al Saló de la Fama.",
    ],
  ],
  claude: [
    ["Ask about David", "Pregunta sobre David", "Pregunta sobre el David"],
    [
      "Questions about my work, answered from my resume.",
      "Preguntas sobre mi trabajo, respondidas a partir de mi currículum.",
      "Preguntes sobre la meva feina, respostes a partir del meu currículum.",
    ],
  ],
  music: [
    [
      "What I'm listening to",
      "Lo que estoy escuchando",
      "El que estic escoltant",
    ],
    [
      "My recent tracks, live, on a desktop that's also my resume.",
      "Mis últimas canciones, en directo, en un escritorio que también es mi currículum.",
      "Les meves últimes cançons, en directe, en un escriptori que també és el meu currículum.",
    ],
  ],
  photos: [
    [
      "Photos from my Instagram, on a desktop that's also my resume.",
      "Fotos de mi Instagram, en un escritorio que también es mi currículum.",
      "Fotos del meu Instagram, en un escriptori que també és el meu currículum.",
    ],
    ["Photos ·", "Fotos ·", "Fotos ·"],
  ],
  pixel: [
    [
      "A daily eye test for designers and engineers: four rounds, scored in pixels. Same puzzle for everyone, new one every day.",
      "Un test visual diario para diseñadores e ingenieros: cuatro rondas, puntuadas en píxeles. El mismo reto para todos, uno nuevo cada día.",
      "Un test visual diari per a dissenyadors i enginyers: quatre rondes, puntuades en píxels. El mateix repte per a tothom, un de nou cada dia.",
    ],
  ],
  projects: [
    ["Projects ·", "Proyectos ·", "Projectes ·"],
    [
      "Ten years of work, newest first: what I built at 011h, Planck, p≡p and on my own.",
      "Diez años de trabajo, de lo más reciente a lo más antiguo: lo que he construido en 011h, Planck, p≡p y por mi cuenta.",
      "Deu anys de feina, del més recent al més antic: el que he construït a 011h, Planck, p≡p i pel meu compte.",
    ],
  ],
  shelf: [
    ["Shelf ·", "Estantería ·", "Prestatge ·"],
    [
      "The films, series and books I've been into lately.",
      "Las películas, series y libros que me han enganchado últimamente.",
      "Les pel·lícules, sèries i llibres que m'han enganxat últimament.",
    ],
  ],
  terminal: [
    [
      "A shell on my resume: try neofetch, git log or sudo say-hi.",
      "Una shell en mi currículum: prueba neofetch, git log o sudo say-hi.",
      "Una shell al meu currículum: prova neofetch, git log o sudo say-hi.",
    ],
  ],
};

// every replacement must land: a reworded English page fails the build
// instead of shipping a half-translated preview
const swap = (html, from, to, where) => {
  if (!html.includes(from)) throw new Error(`${where}: "${from}" not found`);
  return html.replaceAll(from, to);
};

export const translate = (html, app, lang, i) => {
  const where = `${lang}/${app || "index"}`;
  let out = swap(html, '<html lang="en"', `<html lang="${lang}"`, where);
  for (const row of TEXT[app] || []) {
    const enc = (s) => (html.includes(APOS) ? s.replaceAll("'", APOS) : s);
    out = swap(out, enc(row[0]), enc(row[i + 1]), where);
  }
  if (!app) {
    out = swap(out, `"${SITE}/"`, `"${SITE}/${lang}/"`, where); // canonical
    return swap(out, `"${SITE}"`, `"${SITE}/${lang}/"`, where); // og:url
  }
  out = swap(out, `${SITE}/${app}"`, `${SITE}/${lang}/${app}"`, where);
  return swap(out, `/#/${app}`, `/${lang}/#/${app}`, where);
};

const main = async () => {
  const apps = [""];
  for (const d of await readdir(BUILD, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const page = await readFile(
      new URL(`${d.name}/index.html`, BUILD),
      "utf8",
    ).catch(() => "");
    if (page.includes(`url=/#/${d.name}`)) apps.push(d.name);
  }
  for (const [i, lang] of ["es", "ca"].entries()) {
    for (const app of apps) {
      const dir = new URL(`${lang}/${app && app + "/"}`, BUILD);
      const html = await readFile(
        new URL(`${app && app + "/"}index.html`, BUILD),
        "utf8",
      );
      await mkdir(dir, { recursive: true });
      await writeFile(
        new URL("index.html", dir),
        translate(html, app, lang, i),
      );
    }
  }
  console.log(`lang pages: ${apps.length} × es, ca`);
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
