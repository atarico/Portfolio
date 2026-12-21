import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

type Stars = Record<string, number>;

/** Estrellas al 19/12/2026. Solo se usan si la API falla y no hay nada en caché. */
export const FALLBACK_STARS = {
  'UTN-programacion3': 45,
  'UNT-programacion4': 21,
  'UTN-TUP-POO': 12,
  'dock-glass': 9,
  'gh-wrapped': 5,
} satisfies Stars;

export type StarredRepo = keyof typeof FALLBACK_STARS;

const REPOS = Object.keys(FALLBACK_STARS) as StarredRepo[];
// Una sola llamada trae todos los repos: la API sin token permite 60 por hora por IP, y
// las IP de los builds de Vercel son compartidas.
const ENDPOINT = 'https://api.github.com/users/atarico/repos?per_page=100';
// Vercel conserva node_modules/.cache entre builds.
const CACHE_FILE = 'node_modules/.cache/github-stars.json';
const CACHE_MS = 60 * 60 * 1000;
const TIMEOUT_MS = 5000;

interface Options {
  fetchImpl?: typeof fetch;
  cacheFile?: string;
  now?: number;
}

const pickStars = (source: unknown): Partial<Stars> => {
  const counts = new Map(
    (Array.isArray(source) ? source : []).map((repo) => [repo?.name, repo?.stargazers_count]),
  );
  return Object.fromEntries(
    REPOS.filter((name) => Number.isInteger(counts.get(name))).map((name) => [name, counts.get(name)]),
  );
};

const readCache = async (file: string): Promise<{ at: number; stars: Partial<Stars> } | null> => {
  try {
    const { at, stars } = JSON.parse(await readFile(file, 'utf8'));
    return typeof at === 'number' && stars && typeof stars === 'object' ? { at, stars } : null;
  } catch {
    return null;
  }
};

/**
 * Estrellas de los repos que muestra el sitio: API de GitHub, si no la última respuesta
 * guardada, si no los valores de respaldo. Nunca lanza: un build no se cae por esto.
 */
export async function loadStars({
  fetchImpl = fetch,
  cacheFile = CACHE_FILE,
  now = Date.now(),
}: Options = {}): Promise<Record<StarredRepo, number>> {
  const cached = await readCache(cacheFile);
  if (cached && now - cached.at < CACHE_MS) return { ...FALLBACK_STARS, ...cached.stars };

  try {
    const response = await fetchImpl(ENDPOINT, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const stars = pickStars(await response.json());
    if (!Object.keys(stars).length) throw new Error('respuesta sin repos conocidos');

    // Guardar es un extra: si el disco falla, los números recién leídos siguen valiendo.
    await mkdir(dirname(cacheFile), { recursive: true })
      .then(() => writeFile(cacheFile, JSON.stringify({ at: now, stars })))
      .catch((error) => console.warn(`[github-stars] no pude guardar la caché: ${error.message}`));
    return { ...FALLBACK_STARS, ...cached?.stars, ...stars };
  } catch (error) {
    console.warn(
      `[github-stars] ${error instanceof Error ? error.message : error}: uso ${cached ? 'la caché' : 'los valores de respaldo'}.`,
    );
    return { ...FALLBACK_STARS, ...cached?.stars };
  }
}

let shared: ReturnType<typeof loadStars> | undefined;

/** Una lectura por build, compartida por todas las páginas. */
export const getStars = () => (shared ??= loadStars());
