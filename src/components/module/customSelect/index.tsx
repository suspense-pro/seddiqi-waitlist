import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./customSelect.module.scss";
import { ArrowDown } from "@assets/images/svg";

type Option = string;

interface CustomSelectProps {
  name: string;
  label?: string;
  value: string;
  options: Option[];
  required?: boolean;
  onChange: (e: { target: { name: string; value: string } }) => void;
  showLabel?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
}

export default function CustomSelect({
  name,
  label,
  value,
  options,
  required = false,
  onChange,
  showLabel = true,
  fullWidth = false,
  disabled = false,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      options.findIndex((o) => o === value)
    )
  );

  const controlRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedLabel = useMemo(
    () => value || options[0] || "",
    [value, options]
  );

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!wrapperRef.current) return;
      if (e.target instanceof Node && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    const idx = options.findIndex((o) => o === value);
    if (idx >= 0) setActiveIndex(idx);
  }, [value, options]);

  function emitChange(next: string) {
    onChange({ target: { name, value: next } });
  }

  function toggleOpen() {
    if (disabled) return;
    setOpen((p) => !p);
  }

  function closeAndFocusControl() {
    setOpen(false);
    controlRef.current?.focus();
  }

  function onControlKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setOpen((p) => !p);
    }
  }

  function onListKeyDown(e: React.KeyboardEvent<HTMLUListElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeAndFocusControl();
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const next = options[activeIndex];
      if (next) emitChange(next);
      closeAndFocusControl();
    }
  }

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const listboxId = useMemo(() => `${name}-listbox`, [name]);
  const labelId = useMemo(() => `${name}-label`, [name]);

  return (
    <div
      ref={wrapperRef}
      className={`${styles.customSelect} ${fullWidth ? styles.fullWidth : ""} ${
        disabled ? styles.isDisabled : ""
      }`}
      data-name={name}
    >
      {showLabel && (
        <label id={labelId} className={styles.dropdownLabel}>
          {label}
          {required ? " *" : ""}
        </label>
      )}

      <button
        ref={controlRef}
        type="button"
        className={styles.control}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={label ? labelId : undefined}
        onClick={toggleOpen}
        onKeyDown={onControlKeyDown}
        disabled={disabled}
      >
        <span className={styles.value}>{selectedLabel}</span>
        {/* <ArrowDown className={styles.arrow} aria-hidden /> */}
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          className={styles.listbox}
          aria-labelledby={label ? labelId : undefined}
          tabIndex={-1}
          onKeyDown={onListKeyDown}
        >
          {options.map((opt, idx) => {
            const selected = opt === value;
            const active = idx === activeIndex;
            return (
              <li
                key={opt}
                role="option"
                aria-selected={selected}
                data-index={idx}
                className={`${styles.option} ${
                  selected ? styles.isSelected : ""
                } ${active ? styles.isActive : ""}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  emitChange(opt);
                  closeAndFocusControl();
                }}
              >
                {opt}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
