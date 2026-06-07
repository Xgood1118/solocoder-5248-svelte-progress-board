export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set([]),
	mimeTypes: {},
	_: {
		client: {start:"_app/immutable/entry/start.ByrMCZNI.js",app:"_app/immutable/entry/app.DltqBKSQ.js",imports:["_app/immutable/entry/start.ByrMCZNI.js","_app/immutable/chunks/CECX-o3p.js","_app/immutable/chunks/D8hnOJgT.js","_app/immutable/chunks/Cu0THCiD.js","_app/immutable/chunks/DMMpAW1e.js","_app/immutable/entry/app.DltqBKSQ.js","_app/immutable/chunks/D8hnOJgT.js","_app/immutable/chunks/eDbaP8SE.js","_app/immutable/chunks/CCRefphP.js","_app/immutable/chunks/DMMpAW1e.js","_app/immutable/chunks/Nw4-8clY.js","_app/immutable/chunks/feZ-7gF5.js","_app/immutable/chunks/Cu0THCiD.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js')),
			__memo(() => import('./nodes/1.js')),
			__memo(() => import('./nodes/2.js')),
			__memo(() => import('./nodes/3.js')),
			__memo(() => import('./nodes/4.js'))
		],
		remotes: {
			
		},
		routes: [
			{
				id: "/",
				pattern: /^\/$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 2 },
				endpoint: null
			},
			{
				id: "/parent/[id]",
				pattern: /^\/parent\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 3 },
				endpoint: null
			},
			{
				id: "/student/[id]",
				pattern: /^\/student\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 4 },
				endpoint: null
			}
		],
		prerendered_routes: new Set([]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();
