# Digestive scene

Import `createDigestiveScene` and `ORGAN_IDS` from `./DigestiveScene.js`. Create one scene per mounted React container and call `dispose()` from effect cleanup. Give the container `position: relative` and a nonzero width and height. The canvas is transparent. Style the HTML labels with `.dg-label` and `.dg-label > i` and give the swatch explicit dimensions.

`createDigestiveScene(element, { onSelect, onHover, reducedMotion })` starts in overview with labels and playback enabled. Both callbacks receive an organ ID or `null`. Use `onSelect` to update React state, then pass that state to `setSelected(id)` to highlight the organ. Orbit by dragging and zoom with the wheel or pinch.

- `setStep(0…7)` frames the phase and starts its loop. `setStep(null)` returns to overview.
- `setPlaying(bool)` freezes or resumes the current phase. `setSpeed(number)` scales playback from 0.5 to 2.
- `setLabels(bool)` toggles labels. In a phase only the focus labels are shown.
- `setXray(bool)` increases wall transparency. During phase playback some walls are already translucent so the contents can be followed.
- `resetCamera()` returns to the current framing. `dispose()` removes generated DOM, listeners and GPU resources.

| Step | Loop |
| --- | --- |
| 0 · Fase oral | Jaw and tongue move as droplets follow the six gland routes and food fragments merge on the tongue. |
| 1 · Deglutisi | Tongue pushes back, soft palate rises and epiglottis tilts over the airway as the bolus reaches the UES. |
| 2 · Esofagus | A narrowing travels behind the bolus. The LES dilates before passage into the cardia. |
| 3 · Lambung | The fundus expands, antral waves indent the wall, contents turn creamy and flow back before small spurts pass the pylorus. |
| 4 · Duodenum | Gallbladder contraction sends green bile down the cystic and common bile ducts. Pale pancreatic juice converges with bile at the papilla and colors the passing chyme. |
| 5 · Jejunum dan ileum | Alternating contractions segment the chyme. A trailing contraction advances it as three colors of nutrient particles cross the wall. |
| 6 · Usus besar | Contents cross the ileocecal valve. Haustra churn while water particles leave the lumen, then the darkening contents advance rapidly toward the sigmoid. |
| 7 · Rektum dan anus | The rectum distends. Internal sphincter dilation precedes external dilation and expulsion. |

Overview uses gentle breathing. Reduced motion slows playback, softens deformations and shortens camera transitions.
