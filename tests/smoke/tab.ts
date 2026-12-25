import { join } from 'node:path';
import type { Browser, Page } from 'playwright-core';

import { findBoardProblems, findScreenProblems, pressControl, readGame } from './in-page';
import type { StoredGame } from './in-page';
import type { Report } from './report';

export const LANGUAGES = ['en', 'sv', 'ru'] as const;
const RUSSIAN = 2;
const SIZES = {
  desktop: { width: 1280, height: 800 },
  phone: { width: 375, height: 740 },
  small: { width: 320, height: 640 },
};
/** Longer than any animation, and short enough to notice a control that never appears. */
const PATIENCE = 8000;

/** What every job needs: a browser, the site under test, and where to report. */
export interface SmokeRun {
  browser: Browser;
  url: string;
  report: Report;
  /** The script with the rules, from page-tools.ts. */
  pageTools: string;
  /** The folder for screenshots, when somebody asked for them. */
  shots: string | undefined;
}

export interface Look {
  lang?: 0 | 1 | 2;
  size?: keyof typeof SIZES;
}

export const describeLook = ({ lang = 0, size = 'desktop' }: Look): string =>
  `${LANGUAGES[lang]} ${size}`;

export const firstLine = (error: unknown): string =>
  String(error instanceof Error ? error.message : error).split('\n')[0] ?? '';

/** One player's browser tab. `name` says which job it belongs to in the report. */
export class Tab {
  private constructor(
    readonly page: Page,
    readonly name: string,
    private readonly run: SmokeRun,
    private readonly isRussian: boolean,
  ) {}

  static async open(run: SmokeRun, name: string, look: Look, url = run.url): Promise<Tab> {
    const { lang = 0, size = 'desktop' } = look;
    const context = await run.browser.newContext({
      viewport: SIZES[size],
      reducedMotion: 'reduce',
    });
    await context.addInitScript((language) => {
      localStorage.setItem('parley-language', String(language));
    }, lang);

    await context.addInitScript({ content: run.pageTools });

    const page = await context.newPage();
    page.setDefaultTimeout(PATIENCE);
    page.on('pageerror', (error) => {
      run.report.add(name, 'page error: ' + error.message);
    });
    page.on('response', (response) => {
      if (response.status() >= 400) {
        const { pathname } = new URL(response.url());
        run.report.add(name, `HTTP ${response.status()} ${pathname}`);
      }
    });
    await page.clock.install();
    await page.goto(url);
    return new Tab(page, name, run, lang === RUSSIAN);
  }

  report(...problems: string[]): void {
    for (const problem of problems) {
      this.run.report.add(this.name, problem);
    }
  }

  game(): Promise<StoredGame> {
    return this.page.evaluate(readGame);
  }

  /** Loads the page again and waits until the game has drawn itself, which takes a moment. */
  async reload(): Promise<void> {
    await this.page.reload();
    await this.page.waitForSelector('#root header');
  }

  /** Presses a control if there is a usable one, and says whether there was. */
  tryPress(action: string, n?: number): Promise<boolean> {
    return this.page.evaluate(pressControl, { action, n });
  }

  async press(action: string, n?: number): Promise<void> {
    if (!(await this.tryPress(action, n))) {
      throw new Error(`no usable control: ${action}${n === undefined ? '' : ` ${n}`}`);
    }
  }

  /** Looks for texts and layout that are wrong on any screen. */
  async inspect(screen: string): Promise<void> {
    const problems = await this.page.evaluate(findScreenProblems, { isRussian: this.isRussian });
    this.report(...problems.map((problem) => `${problem} @${screen}`));
  }

  async inspectBoard(screen: string): Promise<void> {
    this.report(...(await this.page.evaluate(findBoardProblems)));
    await this.inspect(screen);
  }

  async snap(label: string): Promise<void> {
    if (this.run.shots === undefined) {
      return;
    }
    const file = `${this.name} ${label}`.replace(/\W+/g, '-') + '.png';
    await this.page.screenshot({ path: join(this.run.shots, file), fullPage: true });
  }

  async close(): Promise<void> {
    await this.page.context().close();
  }
}
