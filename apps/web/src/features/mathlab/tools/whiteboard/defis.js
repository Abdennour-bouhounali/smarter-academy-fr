/**
 * Les défis de Zéro pour le tableau (defis/defiKit.js). Chacun lit le document
 * du tableau : `{ elements }`, les éléments Excalidraw non supprimés
 * (whiteboardState.js).
 */
const alive = (data) => (Array.isArray(data.elements) ? data.elements.filter((element) => element && !element.isDeleted) : []);
const has = (data, type) => alive(data).some((element) => element.type === type);

export default Object.freeze([
  // un rectangle et un cercle (une ellipse, pour Excalidraw)
  { id: 'deux-formes', check: (data) => has(data, 'rectangle') && has(data, 'ellipse') },
  // une flèche entre deux formes
  { id: 'une-fleche', check: (data) => has(data, 'arrow') && alive(data).filter((element) => ['rectangle', 'ellipse', 'diamond'].includes(element.type)).length >= 2 },
  // un mot écrit sur le tableau
  { id: 'un-mot', check: (data) => alive(data).some((element) => element.type === 'text' && typeof element.text === 'string' && element.text.trim().length > 0) },
]);
