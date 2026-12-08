import { renderDiagram } from './diagram';
import { TQM_DRILLS } from '../data/subjects/21meo104t-drills';
import { PYQ_GAP_TOPICS, PYQ_LONG, PYQ_MCQS, PYQ_PAPERS } from '../data/subjects/21meo104t-pyq';
import type { SubjectSpec } from '../data/subjects/types';

type Topic = SubjectSpec['units'][number]['topics'][number];
type MCQ = SubjectSpec['mcqs'][number];
type LongQuestion = SubjectSpec['partB'][number];

const ESCAPES: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};

const esc = (value: unknown): string =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);

/**
 * A planned study session. Names are exact topic names from the spec, so a
 * session can never invent a topic that is not on the syllabus.
 */
interface Session {
  label: string;
  minutes: number;
  track: 'A' | 'B';
  topics: string[];
  job: string;
  pages: string;
}

const STOP_WORDS = new Set(['and', 'in', 'of', 'the', 'a', 'an', 'to', 'for', 'on']);

const tokenize = (value: string): string[] =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((word) => word.length > 0 && !STOP_WORDS.has(word));

/**
 * The marks ladder in the spec lists topic sets per unit. A must-topic is
 * "core" when it appears in one of those sets — those are the topics the
 * analysis says carry the paper.
 */
function coreTopicNames(spec: SubjectSpec): Set<string> {
  const core = new Set<string>();
  for (const combo of spec.safeCombo) {
    for (const wanted of combo.topics) {
      const want = tokenize(wanted);
      if (want.length === 0) continue;
      for (const unit of spec.units) {
        for (const topic of unit.topics) {
          const have = tokenize(topic.name);
          if (want.every((word) => have.includes(word))) core.add(topic.name);
        }
      }
    }
  }
  return core;
}

const mustTopics = (spec: SubjectSpec): Topic[] =>
  spec.units.flatMap((unit) => unit.topics.filter((topic) => topic.priority === 'must'));

/** The plan, in order, with each session's topics named exactly as on the syllabus. */
function buildSessions(spec: SubjectSpec): Session[] {
  const plan: Session[] = [
    {
      label: 'S1 · Orientation',
      minutes: 40,
      track: 'A',
      topics: [],
      job: 'Read the paper blueprint and the marks ladder. Write the exam date and the Part A / B / C split on a sticky note. Do not read anything else yet.',
      pages: 'Pages 2–4',
    },
    {
      label: 'S2 · The gurus (Unit 1)',
      minutes: 70,
      track: 'A',
      topics: ['Definition of quality', "Deming's theory", 'Juran and Crosby theories', 'Taguchi and Ishikawa theories'],
      job: 'Learn the four words the whole paper hangs on: fitness for use, conformance to requirements, variation, loss. Redraw each diagram from memory before you move on.',
      pages: 'Unit 1 taught',
    },
    {
      label: 'S3 · TQM implementation (Unit 1)',
      minutes: 55,
      track: 'B',
      topics: ['Quality cost', 'TQM implementation', 'Kaizen', 'JIT', 'Kanban', 'LEAN', 'Value Stream Mapping', 'Waste Management'],
      job: 'Learn the implementation vocabulary. Keep one line per tool: what it controls, what it produces, one number from its worked example.',
      pages: 'Unit 1 taught',
    },
    {
      label: 'S4 · Customer and people (Unit 2)',
      minutes: 40,
      track: 'B',
      topics: ['Customer Satisfaction', 'customer supplier chain', 'Employee involvement and motivation'],
      job: 'The customer side of quality. Be ready to explain why a chain of good steps still loses material.',
      pages: 'Unit 2 taught',
    },
    {
      label: 'S5 · The seven QC tools (Unit 2)',
      minutes: 75,
      track: 'A',
      topics: ['Seven QC tools', 'Control charts', 'Pareto diagram', 'Cause and effect diagram', 'Stratification', 'Problem Solving Technique using 7QC Tools', 'ISO9000 Quality system'],
      job: 'The highest-yield Unit 2 block. Learn the order the tools are used in, then each tool in one sentence: what it plots and what it tells you.',
      pages: 'Unit 2 taught',
    },
    {
      label: 'S6 · QFD and FMECA (Unit 3)',
      minutes: 45,
      track: 'A',
      topics: ['Quality Function Deployment (QFD)', 'Failure Mode Effects and Criticality Analysis (FMECA)'],
      job: 'Two tools worth 15 marks. Know what each matrix is built from and what decision it supports.',
      pages: 'Unit 3 taught',
    },
    {
      label: 'S7 · The rest of Unit 3',
      minutes: 40,
      track: 'B',
      topics: ['5S Principles', 'cause and effect analysis', 'Poka-yoke', 'Introduction to Six Sigma'],
      job: 'Support topics. One line each is enough unless a question appears.',
      pages: 'Unit 3 taught',
    },
    {
      label: 'S8 · Six Sigma and capability (Unit 3)',
      minutes: 45,
      track: 'A',
      topics: ['Define-Measure-Analyze-Improve-Control (DMAIC)', 'Measurement System Analysis', 'Process Capability Study', 'Taguchi Loss function'],
      job: 'DMAIC in order, Cp against Cpk, and what a loss function changes. These four carry the rest of Unit 3.',
      pages: 'Unit 3 taught',
    },
    {
      label: 'S9 · Reliability maths (Unit 4)',
      minutes: 85,
      track: 'A',
      topics: ['Mean failure rate', 'Mean time between failures', 'Hazard rate', 'Hazard models', 'Weibull model', 'Redundancy', 'Series, Parallel and Mixed configurations', 'Problems in Series', 'Problems in Parallel and Mixed configurations'],
      job: 'The single highest-yield block on the paper. Every formula here is a part question waiting to happen. Do the worked example with the book shut, then check.',
      pages: 'Unit 4 taught',
    },
    {
      label: 'S10 · The rest of Unit 4',
      minutes: 40,
      track: 'B',
      topics: ['Probabilistic nature of failures', 'System reliability improvement'],
      job: 'Two supporting topics: why failures are probabilistic, and the four ways you raise system reliability.',
      pages: 'Unit 4 taught',
    },
    {
      label: 'S11 · Availability and OEE (Unit 5)',
      minutes: 85,
      track: 'A',
      topics: ['Introduction to Availability and Maintainability', 'Types of maintenance strategy', 'Mean time to repair (MTTR)', 'Factors contributing to Mean Down Time (MDT)', 'Fault diagnosis, and routine testing for unrevealed faults', 'Factors contributing to Mean Maintenance Time (MMT) on condition maintenance', 'Total Productive Maintenance (TPM)', 'Periodic condition monitoring, Continuous condition monitoring', 'Overall Equipment Efficiency (OEE)', 'Phases of TQM implementation'],
      job: 'MTTR, MDT, availability and OEE. Know the difference between MTTR, MDT and MMT — the examiner does. OEE is the product of three numbers.',
      pages: 'Unit 5 taught',
    },
    {
      label: 'S12 · MCQ bank',
      minutes: 50,
      track: 'A',
      topics: [],
      job: 'All 30 one-mark questions, closed book, timed at 50 seconds each. Then read every explanation, including the ones you got right.',
      pages: 'MCQ bank',
    },
    {
      label: 'S13 · Part B answers',
      minutes: 70,
      track: 'B',
      topics: [],
      job: 'Ten 8-mark answers. Write each one once, from memory, in the four-part shape: claim, structure, working, consequence.',
      pages: 'Part B',
    },
    {
      label: 'S14 · Part C answers',
      minutes: 70,
      track: 'B',
      topics: [],
      job: 'Four 15-mark answers. These are the marks you win. Write one fully, timed at 30 minutes, then compare against the model.',
      pages: 'Part C',
    },
    {
      label: 'S15 · Numbers, cheat sheet, final recall',
      minutes: 30,
      track: 'A',
      topics: [],
      job: 'Read the numbers card once. Then close the book and write all 53 one-line definitions from memory onto one sheet. Everything you miss, read once more.',
      pages: 'Numbers card, cheat sheet',
    },
  ];

  const known = new Set(mustTopics(spec).map((topic) => topic.name));
  for (const session of plan) {
    for (const name of session.topics) {
      if (!known.has(name)) {
        throw new Error(`Session "${session.label}" names a topic that is not a must-topic: ${name}`);
      }
    }
  }
  return plan;
}

const renderTopic = (topic: Topic, unit: number, accent: string, core: boolean): string => {
  const principles = (topic.principles || []).map((line) => `<li>${esc(line)}</li>`).join('');
  const analogy = topic.analogy
    ? `<div class="analogy"><span class="tag">Remember it this way</span>${esc(topic.analogy)}</div>`
    : '';
  const example = topic.example
    ? `<div class="example"><span class="tag">Worked example</span>${esc(topic.example)}</div>`
    : '';
  const diagram = topic.diagram ? renderDiagram(topic.diagram, accent) : '';
  const why = topic.why ? `<p class="why"><b>How it is examined:</b> ${esc(topic.why)}</p>` : '';

  return `<article class="topic">
    <div class="topic-head">
      <h4><span class="u">U${unit}</span> ${esc(topic.name)}</h4>
      <div class="meta">${core ? '<span class="core">core marks</span>' : ''}<span class="muted">${topic.minutes} min</span></div>
    </div>
    ${principles ? `<ul class="principles">${principles}</ul>` : ''}
    ${analogy}
    ${diagram}
    ${example}
    ${why}
    <div class="notes"><span class="notes-label">Write it yourself — close the book and put the definition here</span><span></span><span></span></div>
  </article>`;
};

const renderUnit = (
  spec: SubjectSpec,
  unit: SubjectSpec['units'][number],
  core: Set<string>,
): string => {
  const topics = unit.topics.filter((topic) => topic.priority === 'must');
  const minutes = topics.reduce((sum, topic) => sum + topic.minutes, 0);
  const rows = topics
    .map(
      (topic) => `<tr>
        <td class="tp">${esc(topic.name)}</td>
        <td class="c">${core.has(topic.name) ? '<span class="core">core</span>' : ''}</td>
        <td class="c">${topic.minutes}</td>
      </tr>`,
    )
    .join('');

  return `<section class="unit">
    <div class="unit-head">
      <h3><span class="dot" style="background:${esc(spec.accent)}"></span>Unit ${unit.unit} — ${esc(unit.name)}</h3>
      <p class="muted">${topics.length} must topics · ${Math.round(minutes / 60)} h of first-time study · ${unit.hours} contact hours in the syllabus</p>
    </div>
    <table class="grid plan">
      <thead><tr><th>Must topic</th><th class="c">Marks</th><th class="c">Minutes</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    ${topics.map((topic) => renderTopic(topic, unit.unit, spec.accent, core.has(topic.name))).join('')}
  </section>`;
};

/** One sheet per unit: topic, the one line that defines it, and how it is examined. */
const renderRecallSheets = (spec: SubjectSpec, core: Set<string>): string =>
  spec.units
    .map((unit) => {
      const topics = unit.topics.filter((topic) => topic.priority === 'must');
      const blocks = topics
        .map(
          (topic) => `<div class="recall-row">
            <div class="r-name">${core.has(topic.name) ? '<span class="core">core</span> ' : ''}${esc(topic.name)}</div>
            <div class="r-one">${esc(topic.principles?.[0] ?? '')}</div>
            <div class="r-exam"><b>Exam:</b> ${esc(topic.why ?? '')}</div>
          </div>`,
        )
        .join('');
      return `<section class="page">
        <h2>Fast recall — Unit ${unit.unit}: ${esc(unit.name)}</h2>
        <p class="muted">Cover the right column and say the answer out loud. If you cannot, that is the topic to go back to.</p>
        <div class="two-col-list">${blocks}</div>
      </section>`;
    })
    .join('');

const renderSelfTest = (spec: SubjectSpec, core: Set<string>): string =>
  spec.units
    .map((unit) => {
      const topics = unit.topics.filter((topic) => topic.priority === 'must');
      const items = topics
        .map(
          (topic) => `<div class="st">
            <span class="st-box"></span>
            <span class="st-name">${core.has(topic.name) ? '<span class="core">core</span> ' : ''}${esc(topic.name)}</span>
            <span class="st-line"></span>
          </div>`,
        )
        .join('');
      return `<section class="page">
        <h2>Write it from memory — Unit ${unit.unit}</h2>
        <p class="muted">${topics.length} must topics. Write the definition in the space, then check against the fast recall sheet. Everything you miss goes on your revision list.</p>
        <div class="st-grid">${items}</div>
      </section>`;
    })
    .join('');

const renderMcqQuestion = (question: MCQ, index: number): string => {
  const options = question.options
    .map((option, i) => `<li>${String.fromCharCode(65 + i)}. ${esc(option)}</li>`)
    .join('');
  return `<div class="q">
    <p class="q-head"><b>Q${index}.</b> ${esc(question.question)} <span class="muted">(${esc(question.topic)}, Unit ${question.unit})</span></p>
    <ol class="opts">${options}</ol>
    <p class="muted">Your answer:</p>
  </div>`;
};

const renderMcqAnswer = (question: MCQ, index: number): string => {
  const letter = String.fromCharCode(65 + question.correct);
  return `<div class="q">
    <p class="q-head"><b>Q${index}.</b> <span style="color:#14532d">${letter}. ${esc(question.options[question.correct])}</span> <span class="muted">(${esc(question.topic)})</span></p>
    <p class="why">${esc(question.explanation)}</p>
  </div>`;
};

const renderLongAnswer = (
  question: LongQuestion,
  index: number,
  marks: number,
  label: string,
): string => {
  const points = question.modelAnswer.map((point) => `<li>${esc(point)}</li>`).join('');
  const keys = question.keyPoints.map((point) => `<li>${esc(point)}</li>`).join('');
  const oneLine = question.keyPoints[0]
    ? `<div class="one-line"><b>If you remember one line:</b> ${esc(question.keyPoints[0])}</div>`
    : '';
  const practice = question.keyPoints
    .map(
      (point, i) =>
        `<div class="practice-row"><span class="p-num">${i + 1}</span><span class="p-hint">${esc(point)}</span><span class="p-line"></span></div>`,
    )
    .join('');
  return `<div class="q long">
    <p class="q-head"><b>${label} ${index} (${marks} marks).</b> ${esc(question.question)}</p>
    ${oneLine}
    <h4>Model answer</h4>
    <ol class="ma">${points}</ol>
    <h4>What earns the marks</h4>
    <ul class="kp">${keys}</ul>
    <h4>Your answer — one line per mark-bearing point</h4>
    <div class="practice">${practice}</div>
  </div>`;
};

const LETTER = (index: number): string => String.fromCharCode(65 + index);

/** Word set of a topic name, plural endings dropped, so "Dimensions of Quality" and "Dimension of quality" match. */
const topicWords = (value: string): string[] =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.replace(/s$/, ''));

/** True when two topic names are the same topic written two ways. */
const topicMatches = (a: string, b: string): boolean => {
  const left = topicWords(a);
  const right = topicWords(b);
  if (left.length === 0 || right.length === 0) return false;
  const small = left.length <= right.length ? left : right;
  const big = small === left ? right : left;
  if (small.length === big.length) return small.every((word) => big.includes(word));
  // A longer name may contain a shorter one only when the shorter one is specific
  // enough to be unambiguous: "matrix data analysis diagram" is not "matrix diagram".
  if (small.length < 3) return false;
  return small.every((word) => big.includes(word));
};

const findTopic = (spec: SubjectSpec, name: string): { topic: Topic; unit: number } | null => {
  for (const unit of spec.units) {
    const topic = unit.topics.find((candidate) => candidate.name === name);
    if (topic) return { topic, unit: unit.unit };
  }
  return null;
};

/** The three real papers and what each one held. */
const renderPyqPapers = (): string => `
  <table class="grid">
    <thead><tr><th>Paper</th><th>Exam</th><th>Paper code</th><th>Semester</th><th class="c">Part A</th><th class="c">Part B</th><th class="c">Part C</th></tr></thead>
    <tbody>
      ${PYQ_PAPERS.map((paper) => {
        const longs = PYQ_LONG.filter((question) => question.paper === paper.id);
        return `<tr>
          <td><b>${esc(paper.id)}</b></td>
          <td>${esc(paper.label)}</td>
          <td>${esc(paper.code)}</td>
          <td>${esc(paper.semester)}</td>
          <td class="c">${PYQ_MCQS.filter((question) => question.paper === paper.id).length} × 1</td>
          <td class="c">${longs.filter((question) => question.part === 'B').length} × 8</td>
          <td class="c">${longs.filter((question) => question.part === 'C').length} × 15</td>
        </tr>`;
      }).join('')}
    </tbody>
  </table>`;

/** Every real Part A question, grouped by paper. */
const renderPyqMcqs = (): string =>
  PYQ_PAPERS.map((paper) => {
    const items = PYQ_MCQS.filter((question) => question.paper === paper.id);
    return `<h3>${esc(paper.id)} — ${esc(paper.label)}</h3>
      ${items
        .map(
          (question) => `<div class="q">
            <p class="q-head"><b>${esc(paper.id)} Q${question.number}.</b> ${esc(question.question)}</p>
            <ol class="opts">${question.options.map((option, i) => `<li>${LETTER(i)}. ${esc(option)}</li>`).join('')}</ol>
            <p class="muted">Your answer:</p>
          </div>`,
        )
        .join('')}`;
  }).join('');

/** The papers' own answer key, with the wrong ones marked. */
const renderPyqKey = (): string =>
  PYQ_PAPERS.map((paper) => {
    const items = PYQ_MCQS.filter((question) => question.paper === paper.id);
    return `<h3>${esc(paper.id)} — ${esc(paper.label)}</h3>
      ${items
        .map((question) => {
          const letter = LETTER(question.official);
          const flag = question.keyError
            ? '<span class="mark" style="background:#fee2e2;color:#7f1d1d">key is wrong</span>'
            : '';
          const note = question.note ? `<p class="why">${esc(question.note)}</p>` : '';
          return `<div class="q">
            <p class="q-head"><b>${esc(paper.id)} Q${question.number}.</b> <span style="color:#14532d">${letter}. ${esc(question.options[question.official])}</span> ${flag} <span class="muted">(${esc(question.topic)})</span></p>
            ${note}
          </div>`;
        })
        .join('')}`;
  }).join('');

/** The real long questions, with the lines a full-mark answer needs. */
const renderPyqLong = (): string =>
  PYQ_PAPERS.map((paper) => {
    const items = PYQ_LONG.filter((question) => question.paper === paper.id);
    return `<h3>${esc(paper.id)} — ${esc(paper.label)}</h3>
      ${items
        .map(
          (question) => `<div class="q long">
            <p class="q-head"><b>Part ${question.part} — ${esc(paper.id)} Q${question.number} (${question.marks} marks).</b> ${esc(question.question)}</p>
            <p class="muted"><b>Topic:</b> ${esc(question.topic)}</p>
            <h4>What to write</h4>
            <ol class="ma">${question.answer.map((line) => `<li>${esc(line)}</li>`).join('')}</ol>
          </div>`,
        )
        .join('')}`;
  }).join('');

/** Topic by topic: how often the real papers ask for it, and whether the book has it. */
const renderPyqCoverage = (spec: SubjectSpec): string => {
  const rows = spec.units
    .flatMap((unit) => unit.topics.map((topic) => ({ topic, unit: unit.unit })))
    .map(({ topic, unit }) => {
      const mcqs = PYQ_MCQS.filter((question) => topicMatches(question.topic, topic.name));
      const longs = PYQ_LONG.filter((question) => topicMatches(question.topic, topic.name));
      const where = [
        ...mcqs.map((question) => `${question.paper} Q${question.number}`),
        ...longs.map((question) => `${question.paper} Q${question.number}`),
      ];
      const status =
        topic.priority === 'must'
          ? '<span class="core">in the book</span>'
          : '<span class="mark" style="background:#fef3c7;color:#78350f">added in the annex</span>';
      return `<tr>
        <td class="c">${unit}</td>
        <td>${esc(topic.name)}</td>
        <td class="c">${mcqs.length}</td>
        <td class="c">${longs.length}</td>
        <td class="why">${where.length ? esc(where.join(', ')) : '<span class="muted">not asked yet</span>'}</td>
        <td class="c">${status}</td>
      </tr>`;
    })
    .filter((row) => !row.includes('not asked yet'))
    .join('');
  return `<table class="grid">
    <thead><tr><th class="c">Unit</th><th>Topic</th><th class="c">Part A</th><th class="c">Long</th><th>Asked in</th><th class="c">Where</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
};

/** The topics the papers asked for that the main book treats as optional. */
const renderPyqGapTopics = (spec: SubjectSpec): string =>
  PYQ_GAP_TOPICS.map((gap) => {
    const found = findTopic(spec, gap.topic);
    if (!found) {
      return `<div class="mistake"><b>${esc(gap.topic)}</b><br />Asked in ${esc(gap.proved)}. No teaching block in this book yet — read the question in the past papers section and use the notes on that topic.</div>`;
    }
    return renderTopic(found.topic, found.unit, spec.accent, false).replace(
      '<div class="notes">',
      `<p class="why"><b>Asked in the real papers:</b> ${esc(gap.proved)}</p><div class="notes">`,
    );
  }).join('');

/** Formulas and relations, every one taken from the worked examples in this book. */
const FORMULAS: Array<{ name: string; formula: string; note: string }> = [
  { name: 'Series system', formula: 'R = R1 x R2 x ... x Rn', note: 'All components must work. The product is always worse than the best single component.' },
  { name: 'Parallel system', formula: 'R = 1 - (1-R1)(1-R2)...(1-Rn)', note: 'Works if any one works. Fails only if all fail. Applies to redundancy and to parallel configuration.' },
  { name: 'Mixed configuration', formula: 'R = (parallel block) x (series block)', note: 'Compute the parallel block first, then multiply it by the series block.' },
  { name: 'Mean failure rate', formula: 'lambda = number of failures / operating hours', note: 'The rate at which failures occur across a population.' },
  { name: 'Mean time between failures', formula: 'MTBF = 1 / lambda', note: 'Average running time between two failures. The reciprocal of the failure rate.' },
  { name: 'Constant hazard reliability', formula: 'R(t) = e^(-lambda t)', note: 'Valid when the hazard rate does not change with age.' },
  { name: 'Probability of failure by time t', formula: 'F(t) = 1 - e^(-lambda t)', note: 'For a constant hazard rate. The window length changes the number, not the unit.' },
  { name: 'Hazard rate', formula: 'h(t) = f(t) / R(t)', note: 'Failure rate of the units that have already survived to time t.' },
  { name: 'Weibull reliability', formula: 'R(t) = e^(-(t/eta)^beta)', note: 'beta is the shape, eta is the scale in hours.' },
  { name: 'Weibull hazard', formula: 'h(t) = (beta/eta)(t/eta)^(beta-1)', note: 'beta > 1 gives an increasing hazard, beta = 1 a constant one, beta < 1 a decreasing one.' },
  { name: 'Weibull mean life', formula: 'mean life = eta x Gamma(1 + 1/beta)', note: 'For beta = 2 and eta = 100 h this is 88.6 h.' },
  { name: 'Inherent availability', formula: 'A = MTBF / (MTBF + MTTR)', note: 'Uses the mean repair time only.' },
  { name: 'Operational availability', formula: 'A = MTBF / (MTBF + MDT)', note: 'Uses the whole down time, so it is always the lower of the two.' },
  { name: 'Mean down time', formula: 'MDT = repair time + approval wait + spare wait + crew wait', note: 'Every minute of waiting is added to the down time.' },
  { name: 'Overall equipment effectiveness', formula: 'OEE = Availability x Performance x Quality', note: 'Because they multiply, the smallest factor limits the result.' },
  { name: 'Process capability', formula: 'Cp = (USL - LSL) / (6 sigma)', note: 'Uses the specification width only. Says nothing about where the mean sits.' },
  { name: 'Process capability index', formula: 'Cpk = min((USL - mean)/(3 sigma), (mean - LSL)/(3 sigma))', note: 'Always the smaller of Cp and Cpk when the process is centred.' },
  { name: 'Taguchi loss function', formula: 'L = k (x - T)^2', note: 'Loss grows with the square of the deviation, and is not zero inside the tolerance.' },
  { name: 'Control limits', formula: 'limits = mean +/- 3 x (sigma / sqrt(n))', note: 'The standard error of the mean shrinks as the subgroup grows.' },
  { name: 'Pareto cumulative share', formula: 'cumulative % = running total of defects / total defects', note: 'The vital few is where the curve crosses 80%.' },
  { name: 'Takt time', formula: 'takt = available minutes per day / daily demand', note: 'The cycle time the line must beat to meet demand.' },
  { name: 'Kanban card count', formula: 'cards = (demand x lead time) / container size', note: 'Round up. Cards cap the work in progress.' },
  { name: 'Value added ratio', formula: 'VAR = processing time / total lead time', note: 'The rest of the lead time is waiting and movement.' },
  { name: 'Chain yield', formula: 'yield = y1 x y2 x ... x yn', note: 'Four steps at 95% each pass only 81% of the material through.' },
];

const COMMON_MISTAKES: Array<{ mistake: string; fix: string }> = [
  {
    mistake: 'Swapping MTTR, MDT and MMT.',
    fix: 'MTTR is the wrench time on the machine. MDT is the whole loss of uptime — repair time plus the waits for approval, spares and crew. MMT is the planned maintenance work itself.',
  },
  {
    mistake: 'Quoting Cp when the question wants Cpk.',
    fix: 'Cp uses only the specification width. Cpk uses where the mean actually sits, and is always the smaller of the two. A capable process with an off-centre mean has good Cp and poor Cpk.',
  },
  {
    mistake: 'Adding a redundant unit without checking independence.',
    fix: 'The parallel formula holds only if the two units fail independently — no common cause, no shared power supply, no shared environment. Without that the calculation is fiction.',
  },
  {
    mistake: 'Attributing "fitness for use" to Crosby.',
    fix: 'Fitness for use is Juran. Crosby is conformance to requirements, with zero defects as the standard and quality at the source.',
  },
  {
    mistake: 'Treating Deming\'s fourteen points as instructions for operators.',
    fix: 'They are for management. Deming put about 94% of quality problems on the system, so blaming individuals removes the chance of fixing the cause.',
  },
  {
    mistake: 'Writing a 15-mark answer as a list of headings.',
    fix: 'The marks are for the explanation and the working. Every heading must become a sentence that carries the mechanism or the numbers.',
  },
  {
    mistake: 'Improving only one factor of OEE and expecting a big jump.',
    fix: 'The three factors multiply, so the smallest one limits the result. Improving quality from 96% to 99% gains far less than fixing a 28-point availability loss.',
  },
  {
    mistake: 'Reading a control-chart point outside the limits as a good result.',
    fix: 'It means the process is not in statistical control. Fix the special cause first, then improve the process.',
  },
  {
    mistake: 'Listing the biggest defects without ordering them.',
    fix: 'A Pareto exists to find the vital few, usually the first two or three bars carrying most of the loss. The order is the point.',
  },
  {
    mistake: 'Believing JIT means no inventory at all.',
    fix: 'JIT means producing to takt time with the smallest workable stock. It exposes problems and removes waste; it does not remove the need to hold anything.',
  },
  {
    mistake: 'Treating ISO 9001 as a product standard.',
    fix: 'It certifies the management system, not the product. It is the driving licence, not the driving test.',
  },
  {
    mistake: 'Confusing kaizen with kaikaku.',
    fix: 'Kaizen is continuous incremental improvement carried out by the workforce. Kaikaku is breakthrough, revolutionary change.',
  },
];

/** How the five gurus answer the same five questions. Every cell is in the taught topics. */
const GURU_ROWS: Array<{ label: string; cells: string[] }> = [
  {
    label: 'Definition of quality',
    cells: [
      'Fitness for use for the customer.',
      'Fitness for use, delivered through the quality trilogy.',
      'Conformance to requirements. Quality is defined by the requirement, not by the customer’s feeling.',
      'Minimum loss to society from the product’s use. Loss is not zero at the nominal size.',
      'Quality that satisfies the customer, and the causes behind it are analysed rather than asserted.',
    ],
  },
  {
    label: 'Who owns the problem',
    cells: [
      'Management and the system. About 94% of quality problems are system problems, not individual faults.',
      'Management, through quality planning and then quality improvement.',
      'The operator who meets the requirement — but only if the requirement was written and trained.',
      'The design team. Quality is designed in through the loss function and robustness, not inspected in.',
      'The team at the point of work, with the causes established by analysis.',
    ],
  },
  {
    label: 'View of inspection',
    cells: [
      'Appraisal cannot create quality, it can only detect its absence. Inspecting 100% is a sign the process is weak.',
      'Quality control is legitimate but it is not improvement, and it does not replace planning.',
      'Quality at the source beats inspection. Prevention is the goal; the inspection gate should disappear.',
      'Inspection is the last resort. The loss function tells you what to design out.',
      'Inspection is not the method. The fishbone finds the cause first.',
    ],
  },
  {
    label: 'View of the worker',
    cells: [
      'Remove fear and barriers to pride of workmanship. Variation in a stable process is normal.',
      'The workforce knows the process. Give them the structure and the resources and they will improve it.',
      'Training and personal discipline: quality is something the operator can achieve, not something imposed.',
      'The engineer designs the robust product and the experiment that proves it.',
      'Quality circles: small groups analyse their own causes and fix them.',
    ],
  },
  {
    label: 'First action',
    cells: [
      'Stabilise the process and start the feedback loop. Fix the three processes behind 80% of the problems.',
      'Quality planning: find the customers, translate their needs into specifications, set goals and resources.',
      'Write the requirements down, train against them, and remove the need for a final gate.',
      'Set the target, measure the loss function, and run an experiment to push the S/N ratio up.',
      'Draw the cause-and-effect diagram and find the real cause before touching the process.',
    ],
  },
  {
    label: 'Signature phrase',
    cells: [
      'Quality is everybody’s job — and management’s responsibility.',
      'Quality trilogy: plan, control, improve.',
      'Zero defects, quality at the source.',
      'Quality by design, robust parameter design, the S/N ratio.',
      'Cause-and-effect analysis, quality circles.',
    ],
  },
];

const GURU_NAMES = ['Deming', 'Juran', 'Crosby', 'Taguchi', 'Ishikawa'];

const GLOSSARY: Array<{ term: string; meaning: string }> = [
  { term: 'lambda', meaning: 'The failure rate. Constant when the hazard rate does not change with age.' },
  { term: 't', meaning: 'Time, in hours, from the start of life or from the last failure.' },
  { term: 'R(t)', meaning: 'Reliability at time t: the probability of surviving to time t without failing.' },
  { term: 'F(t)', meaning: 'The probability of failure by time t. F(t) = 1 - R(t).' },
  { term: 'f(t)', meaning: 'The failure density: the rate at which failures occur across the population.' },
  { term: 'h(t)', meaning: 'The hazard rate: the failure rate of the units that have already survived to t. h(t) = f(t) / R(t).' },
  { term: 'beta', meaning: 'The Weibull shape. Above 1 the hazard rises with age, 1 gives a constant hazard, below 1 a falling one.' },
  { term: 'eta', meaning: 'The Weibull scale, in hours. It sets the size of the life population.' },
  { term: 'MTBF', meaning: 'Mean time between failures. How long the unit runs between two failures. MTBF = 1 / lambda.' },
  { term: 'MTTR', meaning: 'Mean time to repair. The wrench time spent restoring the unit.' },
  { term: 'MDT', meaning: 'Mean down time. The whole loss of uptime: repair time plus every wait around the repair.' },
  { term: 'MMT', meaning: 'Mean maintenance time. The planned maintenance work itself, not the failure repair.' },
  { term: 'A', meaning: 'Availability: the fraction of time the unit is up and able to produce.' },
  { term: 'OEE', meaning: 'Overall equipment effectiveness. Availability x Performance x Quality.' },
  { term: 'Cp', meaning: 'Process capability from the specification width only: (USL - LSL) / 6 sigma.' },
  { term: 'Cpk', meaning: 'Process capability index using the actual mean. Always the smaller of Cp and Cpk.' },
  { term: 'USL, LSL', meaning: 'The upper and lower specification limits the customer asked for.' },
  { term: 'sigma', meaning: 'The process standard deviation — the spread of the output around its mean.' },
  { term: 'mean, mu', meaning: 'Where the process actually sits, as opposed to where it was aimed.' },
  { term: 'Takt time', meaning: 'The cycle time a line must beat to meet demand: available minutes divided by demand.' },
  { term: 'TPM', meaning: 'Total productive maintenance. Maintenance owned by everyone, aiming at zero unplanned loss.' },
];

export function renderOneDayHtml(spec: SubjectSpec): string {
  const bp = spec.blueprint;
  const core = coreTopicNames(spec);
  const topics = mustTopics(spec);
  const mustMinutes = topics.reduce((sum, topic) => sum + topic.minutes, 0);
  const skipped = spec.units.flatMap((unit) => unit.topics.filter((topic) => topic.priority !== 'must'));
  const sessions = buildSessions(spec);
  const accent = spec.accent;

  const trackMinutes = (track: 'A' | 'B') =>
    sessions.filter((session) => session.track === track).reduce((sum, session) => sum + session.minutes, 0);

  const allMcqs = [...spec.mcqs, ...spec.ct.mcqs];
  const allPartB = [...spec.partB, ...spec.ct.partB];
  const allPartC = [...spec.partC, ...spec.ct.partC];

  const numeric = topics.filter((topic) => /[0-9]/.test(topic.example ?? ''));
  const coreTopics = topics.filter((topic) => core.has(topic.name));

  // Which MCQ tests which topic. Three questions in the bank point at topics
  // outside the must list, so they are listed under the unit instead.
  const mcqByTopic = new Map<string, number[]>();
  allMcqs.forEach((question, i) => {
    const list = mcqByTopic.get(question.topic) ?? [];
    list.push(i + 1);
    mcqByTopic.set(question.topic, list);
  });
  const orphanMcqs = allMcqs
    .map((question, i) => ({ question, number: i + 1 }))
    .filter((entry) => !topics.some((topic) => topic.name === entry.question.topic));

  const mapRows = topics
    .map((topic) => {
      const numbers = mcqByTopic.get(topic.name);
      return `<tr>
        <td class="c">${spec.units.findIndex((unit) => unit.topics.includes(topic)) + 1}</td>
        <td>${core.has(topic.name) ? '<span class="core">core</span> ' : ''}${esc(topic.name)}</td>
        <td class="c">${numbers ? numbers.map((n) => `Q${n}`).join(', ') : '<span class="muted">none</span>'}</td>
        <td class="why">${
          numbers
            ? 'Revise this one and you cover the MCQ on it.'
            : 'No MCQ on it in this bank. It can still come up, so read it, but do not spend the night on it.'
        }</td>
      </tr>`;
    })
    .join('');

  const sessionRows = sessions
    .map((session, i) => {
      const names = session.topics.length
        ? session.topics.map((name) => `<li>${esc(name)}</li>`).join('')
        : '<li class="muted">no topic list — this session is a reading block</li>';
      return `<tr>
        <td class="c"><b>${i + 1}</b></td>
        <td><b>${esc(session.label)}</b><div class="sess-job">${esc(session.job)}</div>
          <div class="muted">${esc(session.pages)}</div></td>
        <td class="c">${session.minutes} min</td>
        <td class="sess-topics">${names}</td>
      </tr>`;
    })
    .join('');

  const clock = (minutes: number): string => {
    const total = 8 * 60 + minutes;
    const h = Math.floor(total / 60) % 24;
    const m = total % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const trackATimeline = sessions
    .filter((session) => session.track === 'A')
    .map((session) => {
      return `<li><b>${clock(session.minutes)}</b> ${esc(session.label)} <span class="muted">(${session.minutes} min)</span></li>`;
    })
    .join('');

  const comboRows = spec.safeCombo
    .map(
      (combo) => `<tr>
        <td class="c">${combo.unit}</td>
        <td>${combo.topics.map((topic) => esc(topic)).join(', ')}</td>
        <td class="c"><b>${combo.marks}</b></td>
        <td class="why">${esc(combo.claim)}</td>
      </tr>`,
    )
    .join('');

  const unitSections = spec.units.map((unit) => renderUnit(spec, unit, core)).join('');

  const numbersCard = numeric
    .map(
      (topic) => `<div class="num">
        <div class="n-head"><b>${esc(topic.name)}</b><span class="muted">Unit ${spec.units.findIndex((u) => u.topics.includes(topic)) + 1}</span></div>
        <div class="n-body">${esc(topic.example ?? '')}</div>
      </div>`,
    )
    .join('');

  const cheatRows = topics
    .map(
      (topic) => `<div class="cheat">
        <b>${core.has(topic.name) ? '<span class="core">core</span> ' : ''}${esc(topic.name)}</b>
        <span>${esc(topic.principles?.[0] ?? '')}</span>
      </div>`,
    )
    .join('');

  const gapNames = new Set(PYQ_GAP_TOPICS.map((gap) => gap.topic));

  const skipRows = skipped
    .map(
      (topic) => `<tr>
        <td class="c">${gapNames.has(topic.name) ? 'In the annex' : topic.priority === 'skip' ? 'Skip' : 'If it appears'}</td>
        <td>${esc(topic.name)}</td>
        <td class="why">${
          gapNames.has(topic.name)
            ? 'A real paper asked for this, so it is taught in full in the annex at the end of this book.'
            : topic.priority === 'skip'
              ? 'Do not spend a minute on this. Read the name, move on.'
              : 'One line only: define the term in the syllabus wording, name one use, stop. That is enough to pick up the mark.'
        }</td>
      </tr>`,
    )
    .join('');

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" />
<title>${esc(spec.code)} — ${esc(spec.title)} — One-Day Book</title>
<style>
  @page { size: A4; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Arial, sans-serif; font-size: 10.9pt; line-height: 1.52; color: #111; margin: 0; }
  h1, h2, h3, h4 { margin: 0 0 6px; line-height: 1.22; }
  h2 { font-size: 15pt; border-bottom: 2px solid ${esc(accent)}; padding-bottom: 4px; margin-top: 6px; }
  h3 { font-size: 11.5pt; }
  h4 { font-size: 10.2pt; }
  p { margin: 0 0 6px; }
  ul, ol { margin: 3px 0 7px 18px; padding: 0; }
  li { margin: 2px 0; }
  .muted { color: #6b7280; font-weight: 400; }
  .c { text-align: center; }
  .page { page-break-before: always; }
  .title-page { padding-top: 20mm; }
  .code { font-family: "Cascadia Mono", Consolas, monospace; font-size: 28pt; font-weight: 700; color: ${esc(accent)}; letter-spacing: 1px; }
  .title { font-size: 25pt; font-weight: 800; margin: 6px 0 8px; }
  .sub { font-size: 13pt; color: #374151; max-width: 150mm; margin-bottom: 12px; }
  .meta { display: flex; flex-wrap: wrap; gap: 8px 22px; font-size: 10pt; margin: 8px 0 14px; }
  .meta b { display: block; font-size: 8pt; text-transform: uppercase; letter-spacing: .5px; color: #6b7280; }
  .disclaimer { border: 1.5px solid #b91c1c; background: #fef2f2; color: #7f1d1d; padding: 8px 11px; border-radius: 6px; font-size: 9.4pt; }
  table.grid { width: 100%; border-collapse: collapse; margin: 4px 0 8px; }
  table.grid th, table.grid td { border: 1px solid #d1d5db; padding: 3px 5px; vertical-align: top; text-align: left; }
  table.grid th { background: #f3f4f6; font-size: 8pt; text-transform: uppercase; letter-spacing: .3px; }
  table.grid td.why { font-size: 8.6pt; color: #374151; }
  .kpi { display: flex; gap: 10px; flex-wrap: wrap; margin: 10px 0 12px; }
  .kpi div { border: 1px solid #e5e7eb; border-radius: 8px; padding: 8px 12px; min-width: 32mm; }
  .kpi b { display: block; font-size: 17pt; color: ${esc(accent)}; }
  .kpi span { font-size: 8pt; text-transform: uppercase; letter-spacing: .4px; color: #6b7280; }
  .core { background: ${esc(accent)}; color: #fff; border-radius: 999px; padding: 0 6px; font-size: 7.4pt; font-weight: 700; text-transform: uppercase; white-space: nowrap; }
  .dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 6px; }
  .unit { page-break-before: always; }
  .unit-head { border-bottom: 2px solid ${esc(accent)}; padding-bottom: 4px; margin-bottom: 6px; }
  .teach { margin: 12px 0 8px; padding-bottom: 2px; border-bottom: 1px solid #e5e7eb; color: ${esc(accent)}; text-transform: uppercase; letter-spacing: .6px; font-size: 8.6pt; }
  .topic { page-break-inside: avoid; margin: 0 0 16px; border-top: 1.5pt solid ${esc(accent)}; padding-top: 6px; }
  .topic-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 3px; }
  .topic-head h4 .u { color: ${esc(accent)}; font-size: 8.6pt; vertical-align: middle; margin-right: 5px; }
  .topic-meta, .meta { white-space: nowrap; font-size: 8pt; display: flex; gap: 6px; align-items: baseline; }
  .principles { margin: 2px 0 6px 15px; font-size: 10.5pt; }
  .principles li { margin: 3px 0; }
  .why { font-size: 9.4pt; color: #374151; margin: 5px 0 0; }
  .analogy { background: #fffbeb; border: 0.5pt solid #e0b76a; padding: 5px 8px; margin: 5px 0; font-size: 10.2pt; color: #78350f; border-radius: 4px; }
  .example { background: #f0fdf4; border: 0.5pt solid #93c9ab; padding: 5px 8px; margin: 5px 0; font-size: 10pt; color: #14532d; border-radius: 4px; }
  .tag { display: block; font-size: 7.2pt; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; margin-bottom: 1px; }
  .analogy .tag { color: #b45309; }
  .example .tag { color: #15803d; }
  .dg { margin: 5px 0 6px; page-break-inside: avoid; }
  .dg svg { max-width: 100%; height: auto; }
  .dg-cap { font-size: 8.4pt; color: #374151; margin-bottom: 3px; }
  .steps { counter-reset: step; list-style: none; margin-left: 0; padding-left: 0; }
  .steps li { counter-increment: step; margin: 5px 0; padding-left: 20px; position: relative; }
  .steps li::before { content: counter(step); position: absolute; left: 0; top: 1px; width: 14px; height: 14px; border-radius: 50%; background: ${esc(accent)}; color: #fff; font-size: 7.6pt; font-weight: 700; text-align: center; line-height: 14px; }
  .sess-job { font-size: 8.8pt; color: #374151; margin: 2px 0; }
  .sess-topics { font-size: 8.4pt; }
  .sess-topics ul { margin: 0 0 0 14px; }
  .recall-row { border-bottom: 1px solid #e5e7eb; padding: 7px 0; page-break-inside: avoid; }
  .two-col-list { column-count: 2; column-gap: 20px; }
  .two-col-list .recall-row { break-inside: avoid; }
  .r-name { font-weight: 700; font-size: 10.6pt; }
  .r-one { font-size: 10pt; margin: 2px 0; }
  .r-exam { font-size: 9.2pt; color: #4b5563; }
  .st-grid { column-count: 2; column-gap: 18px; }
  .st { display: flex; align-items: baseline; gap: 6px; padding: 5px 0; border-bottom: 1px dotted #d1d5db; break-inside: avoid; }
  .st-box { width: 9px; height: 9px; border: 1px solid #6b7280; display: inline-block; flex: 0 0 auto; }
  .st-name { font-size: 9.8pt; flex: 0 0 40%; }
  .st-line { flex: 1 1 auto; border-bottom: 1px solid #9ca3af; height: 13px; }
  .q { border-bottom: 1px solid #e5e7eb; padding: 9px 0; page-break-inside: avoid; }
  .q-head { font-size: 10.6pt; margin-bottom: 4px; }
  .opts { margin: 3px 0 5px 16px; font-size: 10.2pt; }
  .opts li { margin: 2px 0; }
  .opts li.right { color: #14532d; font-weight: 700; }
  .mark { background: #dcfce7; border-radius: 999px; padding: 0 6px; font-size: 7.4pt; text-transform: uppercase; }
  .q.long h4 { margin: 6px 0 2px; color: ${esc(accent)}; text-transform: uppercase; letter-spacing: .5px; font-size: 8.6pt; }
  .q.long { page-break-inside: auto; }
  .q.long h4, .q.long .one-line { page-break-after: avoid; }
  .ma { font-size: 10.1pt; }
  .kp { font-size: 9.4pt; color: #374151; }
  .num { border-bottom: 1px solid #e5e7eb; padding: 7px 0; page-break-inside: avoid; }
  .n-head { font-size: 10.6pt; }
  .n-head b { margin-right: 6px; }
  .n-body { font-size: 9.8pt; }
  .cheat { border-bottom: 1px solid #e5e7eb; padding: 5px 0; page-break-inside: avoid; font-size: 9.4pt; }
  .cheat b { display: block; font-size: 10pt; }
  .notes { margin: 5px 0 2px; }
  .notes span { display: block; border-bottom: 1px solid #cbd5e1; height: 15px; }
  .notes-label { font-size: 7.6pt; text-transform: uppercase; letter-spacing: .5px; color: #94a3b8; }
  .formula { border-bottom: 1px solid #e5e7eb; padding: 6px 0; page-break-inside: avoid; }
  .formula b { font-size: 10pt; display: block; }
  .formula code { font-family: "Cascadia Mono", Consolas, monospace; font-size: 9.8pt; background: #f8fafc; border: 0.5pt solid #e2e8f0; border-radius: 3px; padding: 1px 4px; }
  .formula .f-note { font-size: 8.8pt; color: #4b5563; }
  .mistake { border-left: 3px solid #b91c1c; background: #fef2f2; padding: 6px 9px; margin: 6px 0; font-size: 9.8pt; page-break-inside: avoid; }
  .mistake b { color: #7f1d1d; }
  .one-line { margin: 6px 0 0; font-size: 9.6pt; color: #374151; background: #f8fafc; border: 0.5pt solid #e2e8f0; border-radius: 4px; padding: 5px 8px; }
  .practice { margin: 3px 0 4px; }
  .practice-row { display: flex; align-items: baseline; gap: 6px; padding: 3px 0; }
  .p-num { width: 14px; height: 14px; border-radius: 50%; background: ${esc(accent)}; color: #fff; font-size: 7.6pt; font-weight: 700; text-align: center; line-height: 14px; flex: 0 0 auto; }
  .p-hint { font-size: 8.6pt; color: #4b5563; flex: 0 0 46%; }
  .p-line { flex: 1 1 auto; border-bottom: 1px solid #cbd5e1; height: 14px; }
  .two-col { display: flex; gap: 18px; }
  .two-col > div { flex: 1; }
  .footer-note { margin-top: 12px; font-size: 8pt; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 6px; }
</style></head>
<body>

<section class="title-page">
  <div class="code">${esc(spec.code)}</div>
  <div class="title">${esc(spec.title)}</div>
  <div class="sub">One-day book. Every must-know topic taught, every question in the paper worked out, nothing else in it.</div>
  <div class="meta">
    <div><b>Exam</b>${esc(spec.examDate)} · ${esc(spec.examSession)}</div>
    <div><b>Semester</b>${esc(spec.semester)}</div>
    <div><b>Paper</b>${esc(bp.total)} marks</div>
    <div><b>Must topics</b>${topics.length} of ${spec.units.reduce((s, u) => s + u.topics.length, 0)}</div>
    <div><b>First-time study</b>${Math.round(mustMinutes / 60)} h for the must topics alone</div>
  </div>
  <div class="kpi">
    <div><b>${coreTopics.length}</b><span>Core-mark topics</span></div>
    <div><b>${allMcqs.length}</b><span>MCQs</span></div>
    <div><b>${PYQ_MCQS.length}</b><span>Real exam MCQs</span></div>
    <div><b>${PYQ_LONG.length}</b><span>Real long questions</span></div>
    <div><b>${allPartB.length + allPartC.length}</b><span>Model answers</span></div>
    <div><b>${Math.round(trackMinutes('A') / 60)} h</b><span>Core track</span></div>
    <div><b>${Math.round(trackMinutes('B') / 60)} h</b><span>Full track</span></div>
  </div>
  <div class="disclaimer"><b>Student-made analysis. Not an official SRMIST document.</b><br />
  ${esc(spec.pyqNote)}</div>
  <p class="footer-note">This book drops every topic the analysis marks as "learn if time" or "skim only". What is left is the ${topics.length} must topics, the ${allMcqs.length} one-mark questions and the ${allPartB.length + allPartC.length} long model answers, arranged for a single day of reading. The annex at the end holds the three real papers: ${PYQ_MCQS.length} Part A questions and ${PYQ_LONG.length} long questions, word for word, with the answer each paper prints.</p>
</section>

<section class="page">
  <h2>How to spend the day</h2>
  <p>Two tracks. <b>Track A</b> is ${Math.round(trackMinutes('A') / 60)} hours and covers the topics the marks analysis says carry the paper — aim for 55 marks on a bad day and 65 on a good one. <b>Track B</b> is every session in order, ${Math.round(trackMinutes('B') / 60)} hours, and covers all ${topics.length} must topics.</p>
  <h3>Track A clock (start at 08:00)</h3>
  <ol class="steps">${trackATimeline}</ol>
  <p class="muted">The clock shows the end of each session. Add 15 minutes between sessions for a break. Sessions not on this list are Track B extras.</p>
  <h3>How to read each topic</h3>
  <ol class="steps">
    <li><b>Read the principles once.</b> They are the answer in order. Do not skip to the worked example.</li>
    <li><b>Say the analogy out loud.</b> It is the hook that survives when the words do not.</li>
    <li><b>Redraw the diagram from memory.</b> Then compare. Diagrams are worth marks faster than paragraphs.</li>
    <li><b>Redo the worked example with the book shut.</b> If you cannot reproduce the numbers, you have not learned it.</li>
    <li><b>Read the exam line.</b> It tells you which part of the topic the paper will touch.</li>
  </ol>
  <p class="muted">The minutes in the plan are first-time learning times. On a revision day, read at roughly twice that pace if the topic is familiar, and at the stated pace if it is not.</p>
  <h3>When you also have the annex</h3>
  <p class="muted">The annex at the end of the book holds the three real papers: ${PYQ_MCQS.length} Part A questions and ${PYQ_LONG.length} long questions, word for word, with the answer each paper prints, and the topics the papers asked for that this book had treated as optional. Spend it like this: the real Part A questions closed book first, then the answer key, then the long questions. Do the main book before the annex — the annex is worth more once you know the topics.</p>
</section>

<section class="page">
  <h2>The plan, session by session</h2>
  <table class="grid">
    <thead><tr><th class="c">#</th><th>Session</th><th class="c">Time</th><th>Topics</th></tr></thead>
    <tbody>${sessionRows}</tbody>
  </table>
</section>

<section class="page">
  <h2>The paper, exactly</h2>
  <table class="grid">
    <thead><tr><th>Part</th><th class="c">Questions</th><th class="c">Marks each</th><th class="c">Attempted</th><th class="c">Marks</th></tr></thead>
    <tbody>
      <tr><td>Part A — MCQ</td><td class="c">${bp.partA.count}</td><td class="c">${bp.partA.marksEach}</td><td class="c">${bp.partA.count}</td><td class="c">${bp.partA.count * bp.partA.marksEach}</td></tr>
      <tr><td>Part B — long answers</td><td class="c">${bp.partB.count}</td><td class="c">${bp.partB.marksEach}</td><td class="c">${bp.partB.answerAny}</td><td class="c">${bp.partB.answerAny * bp.partB.marksEach}</td></tr>
      <tr><td>Part C — long answers</td><td class="c">${bp.partC.count}</td><td class="c">${bp.partC.marksEach}</td><td class="c">${bp.partC.answerAny}</td><td class="c">${bp.partC.answerAny * bp.partC.marksEach}</td></tr>
      <tr><td><b>Total</b></td><td class="c">—</td><td class="c">—</td><td class="c">—</td><td class="c"><b>${esc(bp.total)}</b></td></tr>
    </tbody>
  </table>
  <p class="muted">Part A is breadth: any topic can appear, so every unit's must list matters. Part B is one topic per unit. Part C is depth: one topic marked on a full explanation, not a list.</p>

  <h2 style="margin-top:12px">Where the marks live</h2>
  <table class="grid">
    <thead><tr><th class="c">Unit</th><th>Topics</th><th class="c">Marks</th><th>Claim</th></tr></thead>
    <tbody>${comboRows}</tbody>
  </table>
  <p class="muted">Read the table as a ladder. Eight Unit 4 topics alone are said to clear 20 of 75 marks. Add Unit 5 availability topics and you are at 36. Add the Unit 2 tools, Unit 1 gurus and Unit 3 Six Sigma and you are at 70 of 75 with ${coreTopics.length} topics learned. Every topic marked <span class="core">core</span> in this book is on that ladder.</p>

  <h2 style="margin-top:12px">How a 15-mark answer is scored</h2>
  <table class="grid">
    <thead><tr><th class="c">Marks</th><th>What the answer must contain</th></tr></thead>
    <tbody>
      <tr><td class="c">1–2</td><td><b>Define the term precisely.</b> Use the syllabus word and one clause that makes it unambiguous.</td></tr>
      <tr><td class="c">3–5</td><td><b>Explain the mechanism.</b> Name the parts and say what each does, in order. A labelled diagram earns these faster than a paragraph.</td></tr>
      <tr><td class="c">6–9</td><td><b>Show the working.</b> Formula, substitution, result. State the formula before the numbers.</td></tr>
      <tr><td class="c">10–12</td><td><b>Give a concrete instance.</b> A named example from the course, or the worked case.</td></tr>
      <tr><td class="c">13–15</td><td><b>Close the loop.</b> The trade-off, limitation or consequence, tied back to the topic.</td></tr>
    </tbody>
  </table>
</section>

<section class="page">
  <h2>The five gurus side by side</h2>
  <p class="muted">Most of the long questions in this paper are a comparison question. Read this table once and most of Unit 1 is done. Every cell is drawn from the taught topics, and the cells are the kind of thing a 15-marker looks for: the definition, the ownership, the view on inspection, and the first action.</p>
  <table class="grid">
    <thead><tr><th class="c">Question</th>${GURU_NAMES.map((name) => `<th class="c">${esc(name)}</th>`).join('')}</tr></thead>
    <tbody>
      ${GURU_ROWS.map(
        (row) => `<tr>
          <td class="c"><b>${esc(row.label)}</b></td>
          ${row.cells.map((cell) => `<td class="why">${esc(cell)}</td>`).join('')}
        </tr>`,
      ).join('')}
    </tbody>
  </table>
  <p class="muted">The three that get compared most often are Deming, Juran and Crosby. They agree that prevention beats inspection, that the customer starts the analysis, and that management owns the problem. They differ in the mechanism: Deming wants a stable system, Juran wants a planning programme, Crosby wants disciplined conformance at the source.</p>
</section>

<section class="page">
  <h2>Which tool, when</h2>
  <p class="muted">The seven tools are used in a fixed order, because each one narrows the problem: collect data, describe it, find the vital few, split the data, look for relationships, explain the cause, then check on the line that the fix held. These are the four of them with their own topic in this book.</p>
  <table class="grid">
    <thead><tr><th class="c">Step</th><th>Tool</th><th>The question it answers</th><th>What you end up with</th></tr></thead>
    <tbody>
      <tr><td class="c">1</td><td><b>Check sheet</b></td><td>What is happening, and how often?</td><td>A tally of defect types — the raw data for the next step.</td></tr>
      <tr><td class="c">2</td><td><b>Histogram</b></td><td>What shape is the spread?</td><td>The shape of the distribution: centred, skewed, or with two humps.</td></tr>
      <tr><td class="c">3</td><td><b>Pareto diagram</b></td><td>Which few causes carry most of the loss?</td><td>The vital few, usually the first two or three bars out of the sorted list.</td></tr>
      <tr><td class="c">4</td><td><b>Stratification</b></td><td>Which group is it concentrated in?</td><td>The data split by shift, machine, material or operator, so a hidden pattern shows.</td></tr>
      <tr><td class="c">5</td><td><b>Scatter diagram</b></td><td>Does one thing move with another?</td><td>The relationship between two variables, and whether it is worth pursuing.</td></tr>
      <tr><td class="c">6</td><td><b>Cause and effect diagram</b></td><td>Why is it happening?</td><td>Every candidate cause for the vital few, grouped under the effect, ready to test.</td></tr>
      <tr><td class="c">7</td><td><b>Control chart</b></td><td>Did the fix hold, and is the process in control?</td><td>Limits from the process itself, and a signal when the process drifts.</td></tr>
    </tbody>
  </table>
  <p class="muted">Stopping early is the common mistake: the cause stays unproven and the fix is a guess. The final control chart is not optional — it is the step that shows the change actually held.</p>
</section>

<section class="page">
  <h2>Symbols and terms</h2>
  <p class="muted">Every symbol used in the reliability and maintainability questions, with what it means and where it comes from. If a symbol appears in the paper and you cannot name it, you lose the marks for the working.</p>
  <div class="two-col-list">
  ${GLOSSARY.map(
    (item) => `<div class="formula">
      <b>${esc(item.term)}</b>
      <div class="f-note">${esc(item.meaning)}</div>
    </div>`,
  ).join('')}
  </div>
</section>

${unitSections}

${renderRecallSheets(spec, core)}

${renderSelfTest(spec, core)}

<section class="page">
  <h2>MCQ bank — ${allMcqs.length} questions</h2>
  <p class="muted">These are archetype questions written for this subject, not from a published SRM paper. Part A is ${bp.partA.count} one-mark questions, so every one of these is worth practising. Answer them closed book first; the key is in the next section.</p>
  ${allMcqs.map((question, i) => renderMcqQuestion(question, i + 1)).join('')}
</section>

<section class="page">
  <h2>MCQ answer key</h2>
  <p class="muted">Read the explanation even for the ones you got right — the wrong option is there because it is a mistake students actually make.</p>
  ${allMcqs.map((question, i) => renderMcqAnswer(question, i + 1)).join('')}
</section>

<section class="page">
  <h2>Where each topic is examined</h2>
  <p class="muted">Every must topic, and the one-mark question in this bank that tests it. If a topic has a question against it, learning it earns two marks in different parts of the paper.</p>
  <table class="grid">
    <thead><tr><th class="c">Unit</th><th>Topic</th><th class="c">MCQ</th><th>What to do with it</th></tr></thead>
    <tbody>${mapRows}</tbody>
  </table>
  <p class="muted">Three questions in the bank sit on topics outside the must list — ${orphanMcqs.map((entry) => `Q${entry.number} on "${entry.question.topic}"`).join(', ')}. Read the answer key for those and move on.</p>
</section>

<section class="page">
  <h2>Numerical drill set — ${TQM_DRILLS.length} problems</h2>
  <p class="muted">Fresh numbers, same calculations. Work each one with the book closed, write the answer, then check the key on the next pages. The working matters more than the number: the marker wants the formula and the substitution.</p>
  ${TQM_DRILLS.map(
    (drill, i) => `<div class="q">
      <p class="q-head"><b>D${i + 1}.</b> ${esc(drill.q)} <span class="muted">(Unit ${drill.unit})</span></p>
      <p class="muted">Answer and working:</p>
    </div>`,
  ).join('')}
</section>

<section class="page">
  <h2>Drill answers</h2>
  ${TQM_DRILLS.map(
    (drill, i) => `<div class="q">
      <p class="q-head"><b>D${i + 1}.</b> <span style="color:#14532d">${esc(drill.ans)}</span></p>
      <p class="why">${esc(drill.work)}</p>
    </div>`,
  ).join('')}
</section>

<section class="page">
  <h2>Formula and relation card</h2>
  <p class="muted">Every relation on this card comes out of a worked example in this book. Learn the shape of the calculation — what goes in, what comes out, and the assumption it rests on — rather than the particular numbers.</p>
  ${FORMULAS.map(
    (item) => `<div class="formula">
      <b>${esc(item.name)}</b>
      <code>${esc(item.formula)}</code>
      <div class="f-note">${esc(item.note)}</div>
    </div>`,
  ).join('')}
</section>

<section class="page">
  <h2>Twelve mistakes that cost marks</h2>
  <p class="muted">Each of these is a wrong answer that a marker sees every year. Read the fix, not the mistake.</p>
  ${COMMON_MISTAKES.map(
    (item) => `<div class="mistake"><b>${esc(item.mistake)}</b><br />${esc(item.fix)}</div>`,
  ).join('')}
</section>

<section class="page">
  <h2>Answer plan for the paper</h2>
  <p class="muted">Fill this in before you start writing. The order you answer in is worth marks: the cheap ones first, then the big one.</p>
  <table class="grid">
    <thead><tr><th class="c">Part</th><th class="c">Q no.</th><th>Topic I will answer</th><th class="c">Marks</th><th class="c">Minutes planned</th><th class="c">Done</th></tr></thead>
    <tbody>
      ${Array.from({ length: 6 }, () => `<tr><td class="c">A</td><td class="c"></td><td></td><td class="c">1</td><td class="c"></td><td class="c"></td></tr>`).join('')}
      ${Array.from({ length: 3 }, () => `<tr><td class="c">B</td><td class="c"></td><td></td><td class="c">${bp.partB.marksEach}</td><td class="c"></td><td class="c"></td></tr>`).join('')}
      ${Array.from({ length: 2 }, () => `<tr><td class="c">C</td><td class="c"></td><td></td><td class="c">${bp.partC.marksEach}</td><td class="c"></td><td class="c"></td></tr>`).join('')}
    </tbody>
  </table>
  <h3 style="margin-top:12px">Order of attack</h3>
  <ol class="steps">
    <li><b>Part A first.</b> ${bp.partA.count * bp.partA.marksEach} marks for the least time on the paper. Do all of them, do not leave any blank.</li>
    <li><b>Then Part C.</b> ${bp.partC.marksEach} marks in one answer. Put your best topic here, and give it a full ${bp.partC.marksEach} minutes, not ${bp.partC.marksEach - 5}.</li>
    <li><b>Then Part B.</b> Answer ${bp.partB.answerAny}, choosing the unit you know best. Use the four-part shape every time.</li>
    <li><b>Last ten minutes.</b> Re-read your Part C answer. Check that the definition is there, that the formula is written out, and that the last line closes the loop. Those are the cheapest marks on the paper.</li>
  </ol>
  <h3>Five rules for a 15-mark answer</h3>
  <ol class="steps">
    <li>Define the term in the syllabus wording, in one precise line.</li>
    <li>Explain the mechanism, in order, with a labelled diagram if the topic has one.</li>
    <li>Show the working: formula, then numbers, then result.</li>
    <li>Give a concrete instance — a named example from the course, or the worked case.</li>
    <li>Close with the trade-off, the limitation or the consequence, tied back to the topic.</li>
  </ol>
</section>

<section class="page">
  <h2>Part B — ${allPartB.length} model answers (${bp.partB.marksEach} marks each)</h2>
  <p class="muted">Answer any ${bp.partB.answerAny}. Write each of these once, closed book, before you read the model.</p>
  ${allPartB.map((question, i) => renderLongAnswer(question, i + 1, bp.partB.marksEach, 'B')).join('')}
</section>

<section class="page">
  <h2>Part C — ${allPartC.length} model answers (${bp.partC.marksEach} marks each)</h2>
  <p class="muted">Answer any ${bp.partC.answerAny}. These are the biggest marks on the paper. Time one at 30 minutes and write it as an exam answer, not as notes.</p>
  ${allPartC.map((question, i) => renderLongAnswer(question, i + 1, bp.partC.marksEach, 'C')).join('')}
</section>

<section class="page">
  <h2>Numbers and formulas card</h2>
  <p class="muted">Every one of the ${topics.length} must topics carries a worked example. They are gathered here so you can revise the arithmetic in one pass, without hunting through the units. Learn the shape of each calculation, not just the answer.</p>
  ${numbersCard}
</section>

<section class="page">
  <h2>Last 30 minutes — every must topic in one line</h2>
  <p class="muted">All ${topics.length} must topics. Topics marked <span class="core">core</span> are on the marks ladder; the rest are the ones you skim. Read the bold line, say it out loud, move on.</p>
  <div class="two-col-list">${cheatRows}</div>
</section>

<section class="page">
  <h2>Last 30 minutes — the paper, the traps and the triage</h2>
  <div class="two-col">
    <div>
      <h3>The paper</h3>
      <ul>
        <li>Part A: ${bp.partA.count} × ${bp.partA.marksEach} = ${bp.partA.count * bp.partA.marksEach}</li>
        <li>Part B: any ${bp.partB.answerAny} of ${bp.partB.count} × ${bp.partB.marksEach} = ${bp.partB.answerAny * bp.partB.marksEach}</li>
        <li>Part C: any ${bp.partC.answerAny} of ${bp.partC.count} × ${bp.partC.marksEach} = ${bp.partC.answerAny * bp.partC.marksEach}</li>
        <li>Total ${esc(bp.total)} marks · ${esc(spec.examDate)} ${esc(spec.examSession)}</li>
      </ul>
      <h3>Five things not to get wrong</h3>
      <ul>
        <li>Deming = system and management. Juran = fitness for use and the trilogy. Crosby = conformance and zero defects. Taguchi = loss function. Ishikawa = cause and effect.</li>
        <li>Series reliability is a product; parallel reliability is a complement of a product. Never mix them.</li>
        <li>Cp uses the specification width. Cpk uses the actual mean. Cpk is the smaller of the two.</li>
        <li>Availability is MTBF over MTBF plus MTTR. OEE is availability times performance times quality.</li>
        <li>For a 15-mark answer, define, explain, show the working, give an instance, close the loop. Every mark band needs its own line.</li>
      </ul>
    </div>
    <div>
      <h3>If you are running out of time</h3>
      <ul>
        <li>Do the Part A MCQs first. They are ${bp.partA.count * bp.partA.marksEach} marks for the least time on the paper.</li>
        <li>Then take one Part C, because it is ${bp.partC.marksEach} marks in one go.</li>
        <li>Then Part B, and pick the topic whose unit you know best.</li>
        <li>Leave ten minutes to re-read your Part C answer for the definition line and the formula line. Those are the cheap marks.</li>
      </ul>
      <h3>If you are behind schedule at midday</h3>
      <ul>
        <li>Drop S3, S4, S7 and S10. They are the "learn if time" material and the safest things to lose.</li>
        <li>Do not drop S9. Unit 4 reliability maths is the highest-yield block on the paper and it is all formulas.</li>
        <li>Do not drop the MCQ bank. ${allMcqs.length} one-mark questions is the cheapest marks available.</li>
        <li>Do not drop the cheat sheet at the end. Twenty minutes on the last section is worth more than an hour of new content.</li>
      </ul>
      <h3>If you have extra time</h3>
      <ul>
        <li>Redo the drill set with the book shut. Getting a number wrong and finding out why is the fastest fix there is.</li>
        <li>Write out one Part C answer in full, timed. Then write the same topic again in half the length.</li>
        <li>Go back to the "write it from memory" sheets and re-test the topics you got wrong the first time.</li>
      </ul>
    </div>
  </div>
</section>

<section class="page">
  <h2>Past papers — the last three exams, word for word</h2>
  <p class="muted">This course has run as an open elective since November 2024. Three marked papers exist: November 2024, May 2025 and July 2025. Everything in this annex comes from those scans, transcribed as printed, with the answer the paper itself highlights.</p>
  ${renderPyqPapers()}
  <h3>What the three papers agree on</h3>
  <ul>
    <li>The pattern never moves: Part A is ${bp.partA.count} one-mark questions and all of them must be answered, Part B is ${bp.partB.count} questions of ${bp.partB.marksEach} marks and all of them must be answered, Part C is ${bp.partC.count} questions of ${bp.partC.marksEach} marks and you answer any one.</li>
    <li>Deming's 14 points and "any five QC tools with neat diagrams" are the two Part C questions that keep coming back. Two of the three papers ask for exactly those.</li>
    <li>The new seven management tools are examinable: affinity, matrix, relations and tree diagrams all appear, and the matrix data analysis diagram is asked by name.</li>
    <li>Maslow and Herzberg are examinable in both the one-mark and the eight-mark part. So are the dimensions of quality and customer feedback techniques.</li>
    <li>Reliability carries the marks: accelerated life testing, hazard models, series and parallel systems, MTTR, MTBF and the mean failure rate are all asked.</li>
  </ul>
  <h3>Four answer keys in the papers are wrong</h3>
  <p class="muted">The highlighted answer in these four questions is not the standard answer. They are marked in the key below, with the answer to write in the exam. QP3 Q19 and QP2 Q19 also contradict each other inside the same course.</p>
</section>

<section class="page">
  <h2>Real Part A — ${PYQ_MCQS.length} questions from three papers</h2>
  <p class="muted">These are the actual questions, in the actual order, with the papers' own option order. Answer them closed book before you read the key. Every one of these is worth exactly one mark, and Part A is ${bp.partA.count * bp.partA.marksEach} marks you can take with no writing.</p>
  ${renderPyqMcqs()}
</section>

<section class="page">
  <h2>Real Part A answer key — as the papers print it</h2>
  <p class="muted">The green answer is the one the paper highlights. Where that highlighted answer is wrong, the note says what to write instead. Read the note even for the ones you got right — the wrong option is there because students actually pick it.</p>
  ${renderPyqKey()}
</section>

<section class="page">
  <h2>Real Part B and Part C — the exact questions and what to write</h2>
  <p class="muted">All ${PYQ_LONG.length} long questions from the three papers, in the wording the papers used. The lines under each one are what a full-mark answer needs: write them in that order. Part C answers get ${bp.partC.marksEach} marks each, so write the definition first, then the mechanism, then the diagram, then the instance, then the closing line.</p>
  ${renderPyqLong()}
</section>

<section class="page">
  <h2>Topic by topic — what the real papers asked, and where this book has it</h2>
  <p class="muted">Only topics that a real paper has asked for are listed. A tick in the last column means the topic is in the main body of the book; an amber mark means it was optional and is now taught in the annex at the end of this book.</p>
  ${renderPyqCoverage(spec)}
</section>

<section class="page">
  <h2>The topics the papers asked for that this book had treated as optional</h2>
  <p class="muted">${PYQ_GAP_TOPICS.length} topics that a real paper has asked for, taught here in full. Each one names the questions that proved it. Learn these after the main book, not before: the main book still carries the marks.</p>
  ${renderPyqGapTopics(spec)}
</section>

<section class="page">
  <h2>What is not in this book</h2>
  <p class="muted">${skipped.length} topics were left out on purpose. ${skipped.filter((topic) => topic.priority === 'skip').length} of them are marked as not worth a minute. The rest are "learn if time" — this book has no time, so they are listed here by name only, so that if one turns up in the paper you at least recognise it.</p>
  <table class="grid">
    <thead><tr><th class="c">Status</th><th>Topic</th><th>What to do</th></tr></thead>
    <tbody>${skipRows}</tbody>
  </table>
  <h3>Reference books behind this analysis</h3>
  <ul>${spec.resources.map((r) => `<li>${esc(r.label)}${r.note ? ` — <span class="muted">${esc(r.note)}</span>` : ''}</li>`).join('')}</ul>
  <p class="footer-note">This is an independent, student-made analysis. It is not affiliated with or endorsed by SRMIST. Do not use it during a live examination.</p>
</section>

</body></html>`;
}
