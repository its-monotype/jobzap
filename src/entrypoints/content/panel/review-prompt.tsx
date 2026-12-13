import { Button } from '@/components/ui/button';
import {
  sendReviewPromptAction,
  watchReviewPromptDismissal,
} from '@/review-prompt';
import { useEffect, useState } from 'react';

export function ReviewPrompt() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let canShow = true;
    const unwatch = watchReviewPromptDismissal(() => {
      canShow = false;
      setVisible(false);
    });

    void sendReviewPromptAction('panel-opened')
      .then((show) => {
        if (canShow && show) setVisible(true);
      })
      .catch(() => undefined);

    return () => {
      canShow = false;
      unwatch();
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="mx-3 mb-2 shrink-0 space-y-2 rounded-lg border bg-popover px-3 py-2.5 text-popover-foreground shadow-sm [@media(max-height:460px)]:hidden">
      <p className="text-sm font-medium">Finding JobZap useful?</p>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          onClick={() =>
            void sendReviewPromptAction('leave-review').catch(console.error)
          }
        >
          Leave a review
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            void sendReviewPromptAction('snooze').catch(console.error)
          }
        >
          Not now
        </Button>
      </div>
    </div>
  );
}
