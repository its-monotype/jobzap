import { browser, defineBackground } from '#imports';
import { REVIEW_PROMPT_MESSAGE, updateReviewPrompt } from '@/review-prompt';

export default defineBackground(() => {
  browser.action.onClicked.addListener((tab) => {
    if (!tab.id) return;
    void browser.tabs
      .sendMessage(tab.id, { type: 'TOGGLE_PANEL' })
      .catch(() => undefined);
  });

  if (!import.meta.env.CHROME) return;

  // Invite users to share optional feedback after uninstalling JobZap.
  void browser.runtime
    .setUninstallURL('https://jobzap.app/uninstall')
    .catch((error: unknown) => {
      console.error('JobZap uninstall feedback:', error);
    });

  // All tabs share one object. Apply each update to the latest saved state.
  let pendingReviewUpdate = Promise.resolve<boolean | null>(null);
  browser.runtime.onMessage.addListener(
    (message: { type?: string; action?: unknown }, _sender, respond) => {
      if (message?.type !== REVIEW_PROMPT_MESSAGE) return;

      const now = Date.now();
      pendingReviewUpdate = pendingReviewUpdate
        .then(() => updateReviewPrompt(message.action, now))
        .catch((error: unknown) => {
          console.error('JobZap review prompt:', error);
          return null;
        });
      void pendingReviewUpdate.then(respond);
      return true;
    },
  );
});
