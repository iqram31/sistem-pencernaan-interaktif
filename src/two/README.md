# Digestive2D

Import the default export from `src/two/Digestive2D.jsx`. Give its parent a defined width and height. The component styles, SVG definitions, and controls are included. It inherits `--surface`, `--ink`, `--muted`, `--line`, `--accent`, `--accent-ink`, `--accent-soft`, `--stage-hi`, and `--stage-lo` from the page.

| Prop | Behavior |
| --- | --- |
| `step` | `null` shows the overview. Integers `0…7` select and frame a simulation step. |
| `playing`, `speed` | Pause or resume the current phase. Speed ranges from `0.5` to `2`. |
| `selected` | An organ ID takes camera and label priority until cleared. Its current simulation keeps running if playing. |
| `labels`, `xray` | Toggle the organ pills and translucent tissue, respectively. |
| `resetSignal` | Change the number to return to the current focus, step, or overview framing. The reset button does the same. |
| `reducedMotion` | Reduces motion amplitude and speed and shortens camera transitions. |
| `onSelect(id)`, `onHover(id)` | Receive an organ ID or `null`. Apply selection to the controlled `selected` prop. SVG organs support Enter and Space. |

The camera animates over 700 ms, or 220 ms with reduced motion. Wheel and pinch zoom around the pointer or pinch midpoint. A gesture becomes a pan after moving more than 5 px. Camera movement and food movement use the same RAF scheduler, so the camera still responds while the lesson is paused.

The eight lessons use schematic loops of roughly 6–11 seconds at 1×. Step changes restart the loop. At the first render of a step, the clock is placed just inside the loop so a paused step can show initial activity. The animation samples the SVG lumen and duct paths with `getPointAtLength` once, then interpolates the samples and updates SVG attributes through refs. The villus inset uses orange for carbohydrate, pink for protein, and green for fat. Loop timings represent teaching sequences. [NIDDK digestive physiology](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works)
