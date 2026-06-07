

export const index = 0;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_layout.svelte.js')).default;
export const imports = ["_app/immutable/nodes/0.C4UqSITu.js","_app/immutable/chunks/CCRefphP.js","_app/immutable/chunks/D8hnOJgT.js"];
export const stylesheets = ["_app/immutable/assets/0._0gloXT_.css"];
export const fonts = [];
