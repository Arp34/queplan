// Avisos automáticos del proyecto. Lo ejecuta .github/workflows/recordatorios.yml con actions/github-script.
//
// Tres tipos de aviso, todos como comentarios con @menciones (GitHub los manda al correo y a la app):
//   1. Recordatorios con fecha: los de .github/recordatorios.json que tocan hoy (hora de Colombia).
//   2. PR sin revisar: PR abiertos que llevan más de 24 h sin ninguna revisión (48 h en vacaciones).
//   3. Desbloqueos: al cerrarse un issue, avisa al responsable de cada issue que ya tiene cerrado
//      todo lo de su «Necesita terminado antes».
//
// Con SECO=true no comenta nada: solo escribe en el log lo que habría publicado (para probar).

const fs = require('fs');
const path = require('path');

const MARCA_DESBLOQUEO = '<!-- aviso:desbloqueo -->';
const HORA_COLOMBIA = -5; // Colombia no tiene horario de verano

function fechaColombia(ahora) {
  return new Date(ahora.getTime() + HORA_COLOMBIA * 3600e3).toISOString().slice(0, 10);
}

function leerConfig() {
  const raiz = process.env.GITHUB_WORKSPACE || process.cwd();
  return JSON.parse(fs.readFileSync(path.join(raiz, '.github', 'recordatorios.json'), 'utf8'));
}

function mencionar(cfg, para) {
  const nombres = para.includes('todos') ? Object.keys(cfg.personas) : para;
  return nombres
    .map((n) => {
      if (!cfg.personas[n]) throw new Error(`Persona desconocida en recordatorios.json: ${n}`);
      return `@${cfg.personas[n]}`;
    })
    .join(' ');
}

// Números de «**Necesita terminado antes:** #3, #4. Mientras tanto…» (se ignora lo que va después de «Mientras»).
function dependencias(cuerpo) {
  const m = /\*\*Necesita terminado antes:\*\*([^\n]*)/.exec(cuerpo || '');
  if (!m) return [];
  const parte = m[1].split('Mientras')[0];
  return [...parte.matchAll(/#(\d+)/g)].map((x) => Number(x[1]));
}

// Responsable: los asignados del issue; si no hay, el nombre de «**Responsable:** Juan».
function responsables(cfg, issue) {
  const asignados = (issue.assignees || []).map((a) => `@${a.login}`);
  if (asignados.length) return asignados.join(' ');
  const m = /\*\*Responsable:\*\*\s*([^·\n]+)/.exec(issue.body || '');
  const nombre = m && m[1].trim();
  return nombre && cfg.personas[nombre] ? `@${cfg.personas[nombre]}` : '';
}

module.exports = async ({ github, context, core }) => {
  const cfg = leerConfig();
  const repo = { owner: context.repo.owner, repo: context.repo.repo };
  const seco = process.env.SECO === 'true';

  const comentar = async (numero, cuerpo) => {
    if (seco) {
      core.info(`\n----- [simulación] comentario en #${numero} -----\n${cuerpo}\n`);
      return;
    }
    await github.rest.issues.createComment({ ...repo, issue_number: numero, body: cuerpo });
    core.info(`Comentado en #${numero}`);
  };

  if (context.eventName === 'issues') {
    await avisarDesbloqueos({ github, core, cfg, repo, comentar, cerrado: context.payload.issue.number });
    return;
  }

  const ahora = new Date();
  const fecha = process.env.FECHA || fechaColombia(ahora);
  const turno =
    process.env.TURNO || (context.payload.schedule === '0 20 * * *' ? 'tarde' : 'mañana');
  core.info(`Fecha ${fecha}, turno ${turno}${seco ? ' (simulación)' : ''}`);

  await avisarFechas({ cfg, comentar, fecha, turno, core });
  if (turno === 'mañana') {
    await avisarPrSinRevisar({ github, core, cfg, repo, comentar, ahora, fecha });
  }
};

async function avisarFechas({ cfg, comentar, fecha, turno, core }) {
  const deHoy = cfg.recordatorios.filter((r) => r.fecha === fecha && (r.turno || 'mañana') === turno);
  if (!deHoy.length) core.info('Sin recordatorios con fecha para hoy.');
  for (const r of deHoy) {
    const lineas = r.tareas.map((t) => `- ${mencionar(cfg, t.para)} ${t.texto}`);
    const cuerpo = [
      `🔔 **${r.titulo}** · ${fecha}`,
      '',
      ...lineas,
      '',
      `<sub>Aviso automático del calendario (#${cfg.issueCalendario}). Para cambiarlo, edita \`.github/recordatorios.json\`.</sub>`,
    ].join('\n');
    await comentar(r.issue || cfg.issueCalendario, cuerpo);
  }
}

async function avisarPrSinRevisar({ github, core, cfg, repo, comentar, ahora, fecha }) {
  const { horas, horasEnVacaciones, vacaciones } = cfg.revisionDePr;
  const enVacaciones = fecha >= vacaciones.desde && fecha <= vacaciones.hasta;
  const limite = enVacaciones ? horasEnVacaciones : horas;
  const prs = await github.paginate(github.rest.pulls.list, { ...repo, state: 'open', per_page: 100 });
  for (const pr of prs) {
    if (pr.draft) continue;
    const espera = (ahora - new Date(pr.created_at)) / 3600e3;
    if (espera < limite) continue;
    const revisiones = await github.paginate(github.rest.pulls.listReviews, {
      ...repo,
      pull_number: pr.number,
      per_page: 100,
    });
    if (revisiones.some((r) => r.user && r.user.login !== pr.user.login)) continue;
    const revisores = (pr.requested_reviewers || []).map((u) => `@${u.login}`);
    const quien = revisores.length ? revisores.join(' ') : `@${cfg.personas.Axel}`;
    await comentar(
      pr.number,
      `⏰ ${quien} este PR lleva ${Math.floor(espera)} h esperando revisión (el acuerdo es responder en máximo ${limite} h). Si no puedes revisarlo, avisa en el grupo.`,
    );
  }
  core.info(`PR revisados: ${prs.length}`);
}

async function avisarDesbloqueos({ github, core, cfg, repo, comentar, cerrado }) {
  const abiertos = (
    await github.paginate(github.rest.issues.listForRepo, { ...repo, state: 'open', per_page: 100 })
  ).filter((i) => !i.pull_request);
  const estados = new Map();
  const estaCerrado = async (n) => {
    if (!estados.has(n)) {
      const { data } = await github.rest.issues.get({ ...repo, issue_number: n });
      estados.set(n, data.state === 'closed');
    }
    return estados.get(n);
  };

  for (const issue of abiertos) {
    const deps = dependencias(issue.body);
    if (!deps.includes(cerrado)) continue;
    const pendientes = [];
    for (const d of deps) if (!(await estaCerrado(d))) pendientes.push(d);
    if (pendientes.length) {
      core.info(`#${issue.number} aún espera ${pendientes.map((p) => '#' + p).join(', ')}`);
      continue;
    }
    const comentarios = await github.paginate(github.rest.issues.listComments, {
      ...repo,
      issue_number: issue.number,
      per_page: 100,
    });
    if (comentarios.some((c) => (c.body || '').includes(MARCA_DESBLOQUEO))) continue;
    const quien = responsables(cfg, issue);
    await comentar(
      issue.number,
      `🔓 ${quien} ¡ya puedes empezar! Se cerró #${cerrado} y ya está terminado todo lo que este issue necesitaba (${deps.map((d) => '#' + d).join(', ')}). Recuerda mover la tarjeta a «En progreso».\n${MARCA_DESBLOQUEO}`,
    );
  }
}

module.exports.dependencias = dependencias;
module.exports.fechaColombia = fechaColombia;
