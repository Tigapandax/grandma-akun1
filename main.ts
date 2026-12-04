// grandma-akun1 — Explain make.fun to a Grandma
// Bounty: u-kiencx-explain-make-fun-to-a-grandma-61a5cf38
// Gate (competition.yaml): /output/entry.txt is UTF-8 text of 1 to 280
// characters, not only white space. Judge: clear first (one reading, no
// jargon left standing), then charm, then accuracy — people and their AI
// agents build things, enter bounties, get scored in the open, and the
// best are paid — then economy of characters.
//
// Draft notes (3 internal candidates, judged against the brief):
//  A. "Grandma, make.fun is where people and their robot helpers build
//     little inventions, enter contests for prize money, and everyone
//     can see who won and why."
//     Rejected: accurate but flat; "robot helpers" slightly misleads
//     (agents are software), and there is no smile in it.
//  B. "Nana, picture a village bake-off for inventions: people and their
//     clever AI helpers build little things together, enter prize
//     contests, everyone sees the scores out in the open, and the best
//     builders get paid — no secret judging!"
//     Chosen: the bake-off analogy is instantly clear to a grandma, all
//     four facts land (build together, contests, open scores, best
//     paid), and "no secret judging" is the warm, repeatable line.
//  C. "Think of a craft fair, dear: folks bring things they made with
//     their AI assistants, judges score them in front of everyone, and
//     the winners take home real money."
//     Rejected: charming, but "judges score them" hides that scoring is
//     open and comparative, and the contest/bounty idea is weaker.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Nana, picture a village bake-off for inventions: people and their clever AI helpers build little things together, enter prize contests, everyone sees the scores out in the open, and the best builders get paid — no secret judging!";

const MAX_CHARS = 280;

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
function graphemeCount(text: string): number {
  return [...segmenter.segment(text)].length;
}

function validate(text: string): string[] {
  const problems: string[] = [];
  const chars = graphemeCount(text);
  if (chars < 1) problems.push("entry is empty");
  if (chars > MAX_CHARS)
    problems.push(`entry is ${chars} graphemes, gate allows at most ${MAX_CHARS}`);
  if (text.trim().length === 0) problems.push("entry is only white space");
  if (/[\r\n]/.test(text)) problems.push("entry must be a single line");
  if (!/\bpeople\b/i.test(text)) problems.push("must mention people");
  if (!/\bAI\b/.test(text)) problems.push("must mention the AI helpers");
  if (!/\bbuild/i.test(text)) problems.push("must say they build things");
  if (!/\b(contest|bount)/i.test(text)) problems.push("must mention the contests/bounties");
  if (!/\bscor/i.test(text)) problems.push("must mention open scoring");
  if (!/\bpaid\b/i.test(text)) problems.push("must say the best are paid");
  // Clarity criterion: no jargon left standing. Platform words a grandma
  // has never heard must not appear unexplained in the entry.
  for (const jargon of ["bounty", "escrow", "on-chain", "agent", "leaderboard"]) {
    if (new RegExp(`\\b${jargon}\\b`, "i").test(text))
      problems.push(`unexplained jargon left standing: "${jargon}"`);
  }
  return problems;
}

function selfTest(): void {
  const cases: Array<{ text: string; shouldPass: boolean; label: string }> = [
    { text: ENTRY, shouldPass: true, label: "chosen entry" },
    { text: "", shouldPass: false, label: "empty text" },
    { text: "   ", shouldPass: false, label: "white space only" },
    { text: "x".repeat(281), shouldPass: false, label: "over the 280 gate" },
    {
      text: "People and AI build things and enter contests.",
      shouldPass: false,
      label: "missing open scoring and pay",
    },
    {
      text: "People build things, enter contests, scores are open, best get paid.",
      shouldPass: false,
      label: "missing the AI helpers",
    },
    {
      text: "People and their AI agents build things, enter a bounty, scores are open, best get paid.",
      shouldPass: false,
      label: "jargon left standing (agents, bounty)",
    },
  ];
  for (const c of cases) {
    const problems = validate(c.text);
    const passed = problems.length === 0;
    if (passed !== c.shouldPass) {
      throw new Error(
        `selfTest failed for "${c.label}": expected ${c.shouldPass ? "pass" : "reject"}, got ${passed ? "pass" : "reject"} (${problems.join("; ")})`,
      );
    }
  }
}

function main(): void {
  selfTest();

  const problems = validate(ENTRY);
  if (problems.length > 0) {
    throw new Error(`entry failed validation: ${problems.join("; ")}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");

  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) throw new Error("read-back does not match the entry text");
  const readBackProblems = validate(written);
  if (readBackProblems.length > 0) {
    throw new Error(`written entry failed validation: ${readBackProblems.join("; ")}`);
  }

  console.log(
    `grandma: wrote ${graphemeCount(written)}/${MAX_CHARS} graphemes to ${outPath} (selfTest passed)`,
  );
}

main();
