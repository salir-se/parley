/** Collects what went wrong and how much was checked. The same problem is listed once. */
export class Report {
  matches = 0;
  turns = 0;
  readonly #problems = new Map<string, { where: string; count: number }>();

  get problems(): number {
    return this.#problems.size;
  }

  add(where: string, text: string): void {
    const known = this.#problems.get(text);
    if (known) {
      known.count += 1;
    } else {
      this.#problems.set(text, { where, count: 1 });
    }
  }

  print(jobs: number): void {
    for (const [text, { where, count }] of this.#problems) {
      console.error(`✗ ${text}\n    ${where}${count > 1 ? ` and ${count - 1} more` : ''}`);
    }
    console.log(
      `${this.matches} of ${jobs} matches finished, ${this.turns} turns checked, ${this.problems} problems`,
    );
  }
}
