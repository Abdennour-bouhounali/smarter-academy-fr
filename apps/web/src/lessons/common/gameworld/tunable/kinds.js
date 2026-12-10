/**
 * THE SCENE KINDS OF « LE MONDE RÉGLABLE » — one import per kind; each registers itself (`scenes.js ›
 * registerScene`). ONLY the kinds a lesson still plays on this road: a lesson that gets its own world on kit2d takes
 * its kinds away with it (founder, 2026-12-10 — no former version is kept), and the road goes with its last lesson.
 */
import './warmup';
import './rhythm';
import './lock';
import './scale';
// the scene SHELL many kinds wear (`.mt-root`, `.mt-canvas`, `.mt-table`, `.mt-bar`, `.mt-num`, `.mt-ask`): it was the
// kind `meter`'s stylesheet, and stays at that kind's place in the order so the kinds after it still override it
import './sceneShell.css';
import './screen';
import './jug';
import './bands';
import './chance';
import './pairs';
import './trials';
import './slope';
import './solid';
import './rate';
import './convert';
import './lens';
import './sci';
