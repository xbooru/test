/**
 * Reference mapping only: the app ships plain CSS and does not run Tailwind.
 * Colours point at tokens.css custom properties so components never hard-code hex.
 */
module.exports = {
  content: ["./index.html", "./app/**/*.html", "./js/**/*.js"],
  theme: {
    extend: {
      colors: {
        bg: "var(--color-bg)",
        surface: "var(--color-surface)",
        "surface-soft": "var(--color-surface-soft)",
        border: "var(--color-border)",
        "border-input": "var(--color-border-input)",
        text: "var(--color-text)",
        "text-muted": "var(--color-text-muted)",
        accent: "var(--color-accent)",
        "on-accent": "var(--color-on-accent)",
        sun: "var(--color-sun)",
        danger: "var(--color-danger)",
        success: "var(--color-success)",
        "status-regular": "var(--color-status-regular)",
        "status-location-a": "var(--color-status-location-a)",
        "status-location-b": "var(--color-status-location-b)",
        "status-event": "var(--color-status-event)",
        "status-closed": "var(--color-status-closed)",
        "status-closed-alert": "var(--color-status-closed-alert)",
        holiday: "var(--color-holiday)",
        "holiday-strong": "var(--color-holiday-strong)",
        "weekend-sat": "var(--color-weekend-sat)",
        "weekend-sun": "var(--color-weekend-sun)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
        display: ["var(--font-display)"],
      },
      fontSize: {
        xs: ["var(--text-xs)", "var(--text-xs-line)"],
        sm: ["var(--text-sm)", "var(--text-sm-line)"],
        base: ["var(--text-base)", "var(--text-base-line)"],
        lg: ["var(--text-lg)", "var(--text-lg-line)"],
        xl: ["var(--text-xl)", "var(--text-xl-line)"],
        display: ["var(--text-display)", "var(--text-display-line)"],
        year: ["var(--text-year)", "var(--text-year-line)"],
        weekday: ["var(--text-weekday)", "var(--text-weekday-line)"],
        date: ["var(--text-date)", "var(--text-date-line)"],
        legend: ["var(--text-legend)", "var(--text-legend-line)"],
        month: ["var(--text-month)", "var(--text-month-line)"],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        pill: "var(--radius-pill)",
      },
      boxShadow: {
        sheet: "var(--shadow-sheet)",
        pop: "var(--shadow-pop)",
      },
      transitionTimingFunction: {
        base: "var(--motion-ease)",
      },
    },
  },
};
