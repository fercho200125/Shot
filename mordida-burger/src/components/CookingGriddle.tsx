import './CookingGriddle.css';

/** Carne a la plancha que salta y se voltea, con vapor y chispas de aceite (decorativo). */
export function CookingGriddle() {
  return (
    <svg className="griddle" viewBox="0 0 76 54" aria-hidden="true" focusable="false">
      <g className="griddle__steam">
        <path className="griddle__puff" d="M28 22c-3-4 3-6 0-10" />
        <path className="griddle__puff" d="M38 20c-3-4 3-6 0-10" />
        <path className="griddle__puff" d="M48 22c-3-4 3-6 0-10" />
      </g>
      <g className="griddle__patty">
        <rect x="24" y="31" width="28" height="9" rx="4.5" />
        <path d="M30 35.5h4M37 35.5h4M44 35.5h3" />
      </g>
      <g className="griddle__sizzle">
        <circle cx="19" cy="39" r="1.4" />
        <circle cx="57" cy="38" r="1.4" />
        <circle cx="16" cy="34" r="1" />
        <circle cx="60" cy="33" r="1" />
      </g>
      <rect className="griddle__plate" x="8" y="42" width="60" height="6" rx="3" />
      <path className="griddle__handle" d="M68 45h6" />
    </svg>
  );
}
