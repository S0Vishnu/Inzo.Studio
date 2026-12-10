import { useEffect, useId, useRef, useState } from "react";

export default function CustomDropdown({
  value,
  onChange,
  options,
  placeholder = "Select a service",
  required = false,
  name,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const listId = useId();
  const labelId = useId();

  useEffect(() => {
    if (!open) return undefined;

    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function onKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function selectOption(option) {
    onChange(option);
    setOpen(false);
  }

  const display = value || placeholder;

  return (
    <div className={`custom-dropdown${open ? " is-open" : ""}`} ref={rootRef}>
      {name ? <input type="hidden" name={name} value={value} required={required} /> : null}
      <button
        type="button"
        className="custom-dropdown-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelId}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
      >
        <span className={value ? "" : "is-placeholder"} id={labelId}>
          {display}
        </span>
        <img src="/assets/chevron.svg" alt="" width="24" height="24" />
      </button>
      {open ? (
        <ul className="custom-dropdown-menu" role="listbox" id={listId}>
          <li>
            <button
              type="button"
              role="option"
              aria-selected={!value}
              className={!value ? "is-active" : ""}
              onClick={() => selectOption("")}
            >
              {placeholder}
            </button>
          </li>
          {options.map((option) => (
            <li key={option}>
              <button
                type="button"
                role="option"
                aria-selected={value === option}
                className={value === option ? "is-active" : ""}
                onClick={() => selectOption(option)}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
