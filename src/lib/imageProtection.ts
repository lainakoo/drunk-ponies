const IMAGE_SELECTOR = 'img, picture, [data-protected-image]';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
    return true;
  }
  return Boolean(target.closest('[contenteditable="true"], [contenteditable=""]'));
}

function isElementVisible(el: Element): boolean {
  const style = window.getComputedStyle(el);
  return style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity || '1') > 0;
}

function isProtectedImageAtEvent(event: MouseEvent): boolean {
  const target = event.target;
  if (!(target instanceof Element)) return false;
  if (isEditableTarget(target)) return false;

  if (target.closest(IMAGE_SELECTOR)) {
    return true;
  }

  const { clientX, clientY } = event;
  if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return false;

  const images = document.querySelectorAll(IMAGE_SELECTOR);
  for (const el of images) {
    if (!(target.contains(el) || el.contains(target))) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;
    if (
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom &&
      isElementVisible(el)
    ) {
      return true;
    }
  }

  return false;
}

function hardenImageNode(node: Element): void {
  if (node instanceof HTMLImageElement) {
    if (node.draggable) node.draggable = false;
    if (node.getAttribute('draggable') !== 'false') {
      node.setAttribute('draggable', 'false');
    }
  }
  const nestedImages = node.querySelectorAll('img');
  for (const img of nestedImages) {
    if (img.draggable) img.draggable = false;
    if (img.getAttribute('draggable') !== 'false') {
      img.setAttribute('draggable', 'false');
    }
  }
}

export function initImageProtection(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  hardenImageNode(document.documentElement);

  const handleContextMenu = (event: MouseEvent) => {
    if (isProtectedImageAtEvent(event)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const handleDragStart = (event: DragEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest(IMAGE_SELECTOR) || target.querySelector(IMAGE_SELECTOR)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const handleSelectStart = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element) || isEditableTarget(target)) return;
    if (target.closest(IMAGE_SELECTOR)) {
      event.preventDefault();
    }
  };

  const handleCopyOrCut = (event: ClipboardEvent) => {
    if (isEditableTarget(event.target)) return;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const images = document.querySelectorAll(IMAGE_SELECTOR);
    if (images.length === 0) return;

    for (let i = 0; i < selection.rangeCount; i += 1) {
      const range = selection.getRangeAt(i);
      for (const img of images) {
        try {
          if (range.intersectsNode(img)) {
            event.preventDefault();
            return;
          }
        } catch {
          // Ignore detached range errors
        }
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
    }
  };

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const added of mutation.addedNodes) {
        if (added instanceof Element) {
          hardenImageNode(added);
        }
      }
    }
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener('contextmenu', handleContextMenu, { capture: true });
  document.addEventListener('dragstart', handleDragStart, { capture: true });
  document.addEventListener('selectstart', handleSelectStart, { capture: true });
  document.addEventListener('copy', handleCopyOrCut, { capture: true });
  document.addEventListener('cut', handleCopyOrCut, { capture: true });
  document.addEventListener('keydown', handleKeyDown, { capture: true });

  return () => {
    observer.disconnect();
    document.removeEventListener('contextmenu', handleContextMenu, { capture: true });
    document.removeEventListener('dragstart', handleDragStart, { capture: true });
    document.removeEventListener('selectstart', handleSelectStart, { capture: true });
    document.removeEventListener('copy', handleCopyOrCut, { capture: true });
    document.removeEventListener('cut', handleCopyOrCut, { capture: true });
    document.removeEventListener('keydown', handleKeyDown, { capture: true });
  };
}
