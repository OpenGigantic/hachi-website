import { type RefObject, useEffect, useState } from 'react';

export function useInViewport(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '120px 0px',
): boolean {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isTabActive, setIsTabActive] = useState<boolean>(() => {
    if (typeof document === 'undefined') {
      return true;
    }
    return !document.hidden;
  });

  useEffect(() => {
    const onVisibility = (): void => {
      setIsTabActive(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    const target = ref.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first) {
          setIsVisible(first.isIntersecting);
        }
      },
      { rootMargin, threshold: 0.01 },
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [ref, rootMargin]);

  return isVisible && isTabActive;
}
