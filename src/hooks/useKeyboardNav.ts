import { useState, useEffect } from 'react';

export interface MenuOption {
  label: string;
  shortcut: string; // The character that triggers this (e.g., 'C')
  action: () => void;
  disabled?: boolean;
}

export const useKeyboardMenu = (
  options: MenuOption[],
  active: boolean,
  onEscape?: () => void
) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!active) return;

    // Reset selected index if menu changes
    setSelectedIndex(0);
  }, [options.length, active]);

  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // If user is typing in an input, don't trigger menu hotkeys
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT'
      ) {
        return;
      }

      const key = e.key.toUpperCase();

      // Escape key to go back
      if (e.key === 'Escape') {
        e.preventDefault();
        if (onEscape) onEscape();
        return;
      }

      // Arrow keys navigation
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (options.length === 0 ? 0 : (prev + 1) % options.length));
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => 
          options.length === 0 ? 0 : (prev - 1 + options.length) % options.length
        );
        return;
      }

      // Enter to select
      if (e.key === 'Enter') {
        e.preventDefault();
        if (options[selectedIndex] && !options[selectedIndex].disabled) {
          options[selectedIndex].action();
        }
        return;
      }

      // Shortcut keys (single character keys)
      if (key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        const matchingOption = options.find(
          opt => opt.shortcut.toUpperCase() === key && !opt.disabled
        );
        if (matchingOption) {
          e.preventDefault();
          matchingOption.action();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options, selectedIndex, active, onEscape]);

  return { selectedIndex, setSelectedIndex };
};

// Hook to make input forms behave like Tally (Enter goes to next input)
export const useFormKeyboard = (onSave: () => void, onCancel: () => void, active: boolean = true) => {
  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // ESC inside a form goes back/cancels
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
        return;
      }

      if (e.key === 'Enter') {
        const target = e.target as HTMLElement;
        if (
          target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA'
        ) {
          // If it's a submit button or the save button, don't intercept
          if (target.getAttribute('type') === 'submit' || target.classList.contains('tally-save-btn')) {
            return;
          }

          // Don't intercept Enter on textareas if they want a new line, unless Ctrl+Enter is used
          if (target.tagName === 'TEXTAREA' && !e.ctrlKey) {
            return;
          }

          e.preventDefault();

          // Find all inputs in the form
          const form = target.closest('form');
          if (!form) return;

          // Find focusable elements
          const focusables = Array.from(
            form.querySelectorAll(
              'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button[type="submit"]:not([disabled]), .tally-save-btn'
            )
          ) as HTMLElement[];

          const index = focusables.indexOf(target);
          if (index > -1 && index < focusables.length - 1) {
            // Focus next element
            focusables[index + 1].focus();
            if (focusables[index + 1] instanceof HTMLInputElement) {
              (focusables[index + 1] as HTMLInputElement).select();
            }
          } else if (index === focusables.length - 1) {
            // We are on the last field, trigger save!
            onSave();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSave, onCancel, active]);
};
