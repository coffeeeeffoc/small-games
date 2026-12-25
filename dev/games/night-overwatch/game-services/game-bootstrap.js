import { createGameServices, createRunRecorder } from "./game-services.js";
export function connectGameServices() {
	const config = globalThis.__COMPETITION_CONFIG__;
	if (!(config === null || config === void 0 ? void 0 : config.competitionEnabled) || !config.apiUrl) return undefined;
	const storage = config.game === "night-overwatch" ? globalThis.__nightStorage : config.game === "tetracube" ? globalThis.__tetracubeVault : undefined;
	const observers = new Set();
	const onRequest = (result) => {
		for (const listener of observers) {
			try {
				listener(result);
			} catch (_unused) {}
		}
	};
	const services = createGameServices({
		gameId: config.game,
		storage,
		onRequest,
		...config.game === "letters-words2" ? {
			ruleVersion: "island-route-v1",
			multiplayerVersion: "basic-18-v1",
			storage: globalThis.__ciyuIdentity
		} : {}
	});
	let status = "connecting", metadata, error;
	const refresh = () => services.metadata().then((result) => {
		metadata = result;
		status = "ready";
		return result;
	}, (cause) => {
		status = "offline";
		error = cause.code || "SERVICE_UNAVAILABLE";
		return undefined;
	});
	const ready = refresh();
	// Games opt into existing service methods; local play never waits on ready.
	return Object.freeze({
		services,
		createRecorder: (ruleVersion, options) => createRunRecorder(createGameServices({
			gameId: config.game,
			ruleVersion,
			storage,
			onRequest
		}), options),
		subscribeRequests(listener) {
			observers.add(listener);
			return () => observers.delete(listener);
		},
		ready,
		refresh,
		get status() {
			return status;
		},
		get metadata() {
			return metadata;
		},
		get error() {
			return error;
		}
	});
}
if (typeof window !== "undefined") {
	var _globalThis$__COMPETI, _globalThis$__COMPETI2, _globalThis$__COMPETI3;
	const connect = () => {
		globalThis.SmallGamesServices = connectGameServices();
	};
	if (((_globalThis$__COMPETI = globalThis.__COMPETITION_CONFIG__) === null || _globalThis$__COMPETI === void 0 ? void 0 : _globalThis$__COMPETI.game) === "letters-words2" && globalThis.__ciyuIdentityReady) {
		void globalThis.__ciyuIdentityReady.then(connect);
	} else if (((_globalThis$__COMPETI2 = globalThis.__COMPETITION_CONFIG__) === null || _globalThis$__COMPETI2 === void 0 ? void 0 : _globalThis$__COMPETI2.game) === "night-overwatch") {
		if (globalThis.__nightStorageReady) void globalThis.__nightStorageReady.then(connect).catch(() => {});
	} else if (((_globalThis$__COMPETI3 = globalThis.__COMPETITION_CONFIG__) === null || _globalThis$__COMPETI3 === void 0 ? void 0 : _globalThis$__COMPETI3.game) === "tetracube" && globalThis.__tetracubeVaultReady) {
		void globalThis.__tetracubeVaultReady.then(connect);
	} else connect();
}
