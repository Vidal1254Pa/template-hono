import { readFileSync } from 'node:fs';

const defaultBranch = process.env.DEFAULT_BRANCH || 'main';
const validBranch =
  /^(feat|fix|docs|refactor|test|chore|build|ci|perf|style|revert|hotfix)\/[a-z0-9]+(?:-[a-z0-9]+)*$/;
const releaseTag = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const argument = process.argv[2];
const refs =
  argument === '--stdin'
    ? readFileSync(0, 'utf8')
        .split(/\r?\n/)
        .filter(Boolean)
        .map((line) => line.split(' ').slice(0, 3))
        .filter(([localRef]) => localRef !== '(delete)')
        .map(([, , remoteRef]) => remoteRef)
    : [argument];

for (const ref of refs) {
  if (ref?.startsWith('refs/tags/')) {
    if (releaseTag.test(ref.slice('refs/tags/'.length))) continue;
    console.error(`Etiqueta inválida: ${ref}. Usa v1.2.3.`);
  } else {
    const branch = ref?.replace(/^refs\/heads\//, '');
    if (branch && (branch === defaultBranch || validBranch.test(branch))) continue;
    console.error(`Rama inválida: ${ref ?? '(vacía)'}. Usa un nombre como feat/nueva-tarea.`);
  }
  process.exitCode = 1;
}
