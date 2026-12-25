import { findGuideProblems } from './in-page';
import { describeLook, firstLine, Tab } from './tab';
import type { Look, SmokeRun } from './tab';

const PAGES = ['goal', 'tour', 'practice', 'plan', 'finish'] as const;

/** Presses every button of the help and checks what each one shows. */
export async function readGuide(run: SmokeRun, look: Look): Promise<void> {
  const tab = await Tab.open(run, 'help ' + describeLook(look), look);
  try {
    await tab.press('guide');
    for (const [n, page] of PAGES.entries()) {
      await tab.press('lessonPage', n);
      tab.report(...(await tab.page.evaluate(findGuideProblems, page)));
      await tab.inspect('help ' + page);
    }
    await tab.press('lessonBook');
    await tab.inspect('rules');
    await tab.press('lessonReturn');
    // From the start screen, the help ends with a match.
    await tab.press('quick');
    await tab.press('takeSeat');
    run.report.matches += 1;
  } catch (error) {
    tab.report('stopped: ' + firstLine(error));
    await tab.snap('stopped');
  } finally {
    await tab.close();
  }
}
