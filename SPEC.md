# Build from scratch a complex iPhone web game where you play as a bus driver. Heb

## Orchestrator plan
{
 "project_type": "game-web",
 "genre_skill": "game",
 "acceptance_tests": [
  "Opening index.html at 390×844 shows html/body at 100dvh with overflow:hidden and no vertical or horizontal scrollbars.",
  "Steering wheel, gas, brake, doors button, speedometer, minimap, mirrors, and score are all visible in the first view; every button bounding box lies within the 390×844 viewport.",
  "Dragging the steering wheel around its center rotates the wheel visually; releasing returns it smoothly to center and the bus steering angle follows.",
  "Pressing gas increases speedometer reading, brake decreases it, and the doors button toggles open/closed state visually.",
  "At a route stop, passengers board and pay; correct ticket and change are calculated; passing a red traffic light issues a visible fine and reduces score.",
  "Canvas renders other cars, traffic lights, minimap, and side mirrors at 60fps with no external libraries or placeholder assets.",
  "All UI text is Hebrew RTL; only index.html, style.css, and app.js exist in the repo."
 ],
 "implementation_order": [
  "Create repo Ohad-apps/busdriver; add index.html, style.css, app.js with 390×844 fixed viewport, 100dvh, overflow hidden, Hebrew RTL.",
  "Build canvas 60fps game loop and map game world to the single iPhone viewport.",
  "Implement draggable steering wheel with drag-around-center physics and smooth return-to-center.",
  "Wire gas/brake pedals and doors button to vehicle state and speedometer HUD.",
  "Implement route stops, passenger boarding, fare/ticket/change logic, and day progression.",
  "Implement traffic cars, traffic lights, red-light fines, side mirrors, and minimap.",
  "Compose HUD (score, speedometer, minimap, mirrors, controls) using fixed positioning/percentages so nothing folds below the viewport.",
  "Add touch-action handling, collisions, fine collection, and day/night cycle.",
  "Verify at 390×844 that all control bounding boxes are inside viewport and no scrolling occurs.",
  "Playtest full loop end-to-end and commit to Ohad-apps/busdriver."
 ],
 "risks": [
  "Maintaining 60fps canvas with mirrors, minimap, and multiple cars on older iPhone hardware.",
  "Touch drag on steering wheel may conflict with browser gestures despite overflow:hidden and touch-action:none.",
  "Fitting steering wheel, pedals, mirrors, minimap, and HUD inside 390×844 without overlap or controls below the fold.",
  "Hebrew RTL rendering consistency between DOM controls and canvas-drawn text.",
  "Repo Ohad-apps/busdriver may already exist, blocking creation per instructions.",
  "Realistic return-to-center steering may feel unresponsive or twitchy on mobile touch."
 ],
 "estimated_requests": 12,
 "rationale": "The issue explicitly specifies Type: web game and requests index.html/style.css/app.js for a browser-based iPhone game, so project_type is game-web and genre_skill is game. It is not an android-apk (no native APK requested), and rust/godot are unsupported and not requested."
}

## Spec
{
 "name": "busdriver",
 "goal": "Build a complex iPhone web game where the player is a bus driver, Hebrew RTL, mobile-first, full-screen, fitting exactly one 390×844 viewport with no scrolling, using only index.html, style.css, and app.js.",
 "core_feature": "Physically draggable steering wheel with realistic return-to-center, plus gas/brake pedals, doors, route stops with fare and change, traffic-light fines, other cars, side mirrors, minimap, speedometer, score, day progression, and 60fps canvas rendering.",
 "screens": [
  "main_game_screen"
 ],
 "features": [
  "draggable steering wheel with return-to-center",
  "gas and brake pedals",
  "doors open/close toggle",
  "route stops with passenger boarding and fare/change calculation",
  "traffic lights with visible red-light fines and score reduction",
  "other cars and traffic",
  "side mirrors showing traffic",
  "minimap",
  "speedometer HUD",
  "score and day progression",
  "60fps canvas game loop",
  "Hebrew RTL UI text",
  "fixed 390×844 viewport with overflow hidden and no scrollbars",
  "only index.html, style.css, and app.js in repo"
 ],
 "data": "Bus state (position, speed, steering angle, doors open/closed), score, day, passengers onboard, fare and change per stop, traffic light states, other car positions, minimap data, mirror reflections.",
 "acceptance_tests": [
  "Opening index.html at 390×844 shows html/body at 100dvh with overflow:hidden and no vertical or horizontal scrollbars.",
  "Steering wheel, gas, brake, doors button, speedometer, minimap, mirrors, and score are all visible in the first view; every button bounding box lies within the 390×844 viewport.",
  "Dragging the steering wheel around its center rotates the wheel visually; releasing returns it smoothly to center and the bus steering angle follows.",
  "Pressing gas increases speedometer reading, brake decreases it, and the doors button toggles open/closed state visually.",
  "At a route stop, passengers board and pay; correct ticket and change are calculated; passing a red traffic light issues a visible fine and reduces score.",
  "Canvas renders other cars, traffic lights, minimap, and side mirrors at 60fps with no external libraries or placeholder assets.",
  "All UI text is Hebrew RTL; only index.html, style.css, and app.js exist in the repo."
 ],
 "language": "he"
}

## Design
{
 "mockup": "static HTML/CSS mockup screenshot is the target"
}

## Critique
SKIPPED (visual judge/critic unavailable). Not a pass.
