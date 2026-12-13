import { browser, storage } from '#imports';

const REVIEW_STORE_URL =
  'https://chromewebstore.google.com/detail/hbegbmijckoknpbcdmglobgegmeoinib/reviews/my-review';
export const REVIEW_PROMPT_MESSAGE = 'REVIEW_PROMPT';

type ReviewPromptAction = 'panel-opened' | 'snooze' | 'leave-review';

interface ReviewPromptState {
  nextAt: number;
  completed: boolean;
}

const STORAGE_KEY = 'local:reviewPrompt';
const DAY_MS = 24 * 60 * 60 * 1000;
const FIRST_PROMPT_DELAY_MS = 3 * DAY_MS;
const SNOOZE_MS = 14 * DAY_MS;

export async function sendReviewPromptAction(
  action: ReviewPromptAction,
): Promise<boolean> {
  const response: unknown = await browser.runtime.sendMessage({
    type: REVIEW_PROMPT_MESSAGE,
    action,
  });
  if (typeof response !== 'boolean') {
    throw new Error('Review prompt update failed.');
  }
  return response;
}

export async function updateReviewPrompt(action: unknown, now: number) {
  const saved = await storage.getItem<ReviewPromptState>(STORAGE_KEY);
  if (saved?.completed) return false;

  if (typeof saved?.nextAt !== 'number') {
    if (action === 'panel-opened') {
      await storage.setItem<ReviewPromptState>(STORAGE_KEY, {
        nextAt: now + FIRST_PROMPT_DELAY_MS,
        completed: false,
      });
    }
    return false;
  }

  if (action === 'snooze') {
    await storage.setItem<ReviewPromptState>(STORAGE_KEY, {
      nextAt: now + SNOOZE_MS,
      completed: false,
    });
    return false;
  }

  if (action === 'leave-review') {
    await browser.tabs.create({ url: REVIEW_STORE_URL });
    await storage.setItem<ReviewPromptState>(STORAGE_KEY, {
      nextAt: saved.nextAt,
      completed: true,
    });
    return false;
  }

  return action === 'panel-opened' && now >= saved.nextAt;
}

export function watchReviewPromptDismissal(hide: () => void) {
  return storage.watch<ReviewPromptState>(STORAGE_KEY, (state) => {
    if (state?.completed || (state?.nextAt ?? 0) > Date.now()) hide();
  });
}
