import { useState, useCallback, useRef } from 'react';

const useSwipe = (onSwipeLeft, onSwipeRight, options = {}) => {
  const { threshold = 50, allowedTime = 300 } = options;
  const [swiping, setSwiping] = useState(false);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const startX = useRef(0);
  const startY = useRef(0);
  const startTime = useRef(0);
  const isHorizontalSwipe = useRef(false);

  const handleTouchStart = useCallback((e) => {
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
    startTime.current = Date.now();
    isHorizontalSwipe.current = false;
    setSwiping(true);
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (!swiping) return;

    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const diffX = currentX - startX.current;
    const diffY = currentY - startY.current;

    // Determine if this is a horizontal swipe (first significant movement)
    if (!isHorizontalSwipe.current && (Math.abs(diffX) > 10 || Math.abs(diffY) > 10)) {
      isHorizontalSwipe.current = Math.abs(diffX) > Math.abs(diffY);
    }

    // Only handle horizontal swipes
    if (isHorizontalSwipe.current) {
      e.preventDefault();
      // Apply resistance at edges
      const resistance = Math.abs(diffX) > threshold ? 0.3 : 1;
      setSwipeOffset(diffX * resistance);
    }
  }, [swiping, threshold]);

  const handleTouchEnd = useCallback(() => {
    if (!swiping) return;

    const elapsed = Date.now() - startTime.current;
    const isQuickSwipe = elapsed < allowedTime;

    if (isHorizontalSwipe.current) {
      if (swipeOffset < -threshold || (isQuickSwipe && swipeOffset < -30)) {
        // Swipe left
        onSwipeLeft?.();
      } else if (swipeOffset > threshold || (isQuickSwipe && swipeOffset > 30)) {
        // Swipe right
        onSwipeRight?.();
      }
    }

    setSwiping(false);
    setSwipeOffset(0);
  }, [swiping, swipeOffset, threshold, allowedTime, onSwipeLeft, onSwipeRight]);

  const handlers = {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
  };

  return {
    handlers,
    swiping,
    swipeOffset,
  };
};

export default useSwipe;
