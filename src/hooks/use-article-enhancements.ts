import { type RefObject, useEffect, useState } from 'react';

/** Track the current heading and add copy controls once the article body is mounted. */
export function useArticleEnhancements(
  containerRef: RefObject<HTMLElement | null>,
  contentKey: string | null | undefined,
) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || !contentKey) return;

    const headings = Array.from(root.querySelectorAll<HTMLElement>('h2[id], h3[id]'));
    const scrollTarget = root.closest('[data-slot="scroll-area-viewport"]') ?? window;
    let frame: number | null = null;
    const updateActiveHeading = () => {
      frame = null;
      const top = scrollTarget instanceof Element ? scrollTarget.getBoundingClientRect().top : 0;
      const heading = headings.findLast((item) => item.getBoundingClientRect().top <= top + 81);
      setActiveId((heading ?? headings[0])?.id ?? null);
    };
    const scheduleUpdate = () => {
      frame ??= requestAnimationFrame(updateActiveHeading);
    };
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    if (headings.length > 0) {
      resizeObserver.observe(root);
      scrollTarget.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate);
      scheduleUpdate();
    }

    // 为代码块注入复制按钮
    const cleanups: Array<() => void> = [];
    const preElements = Array.from(root.querySelectorAll('pre'));
    preElements.forEach((pre) => {
      pre.classList.add('relative', 'group/code');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = '复制';
      button.setAttribute('aria-label', '复制代码');
      button.className =
        'absolute top-2 right-2 rounded-md border border-border bg-popover/90 px-2 py-0.5 text-[11px] font-medium text-muted-foreground opacity-0 transition-opacity duration-150 hover:text-foreground group-hover/code:opacity-100 focus-visible:opacity-100';

      let resetTimer: ReturnType<typeof setTimeout> | null = null;
      const handleCopy = async () => {
        const codeText = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
        try {
          await navigator.clipboard.writeText(codeText);
          button.textContent = '已复制';
          if (resetTimer) clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            button.textContent = '复制';
          }, 1500);
        } catch {
          button.textContent = '失败';
        }
      };

      button.addEventListener('click', handleCopy);
      pre.appendChild(button);
      cleanups.push(() => {
        if (resetTimer) clearTimeout(resetTimer);
        button.removeEventListener('click', handleCopy);
        button.remove();
      });
    });

    return () => {
      resizeObserver.disconnect();
      scrollTarget.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame !== null) cancelAnimationFrame(frame);
      cleanups.forEach((fn) => fn());
    };
  }, [containerRef, contentKey]);

  return activeId;
}
