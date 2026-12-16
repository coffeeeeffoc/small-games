import { storageFailure } from "./errors.mjs";
/** Backend contract: source; readAll(): Promise<Map<string,string|null>>;
* writeBatch(Map): Promise<void>; compareAndSet(key, expected, value, absent): Promise<boolean>;
* close(). Writes/CAS resolve only after commit. Missing keys call absent(); null is a tombstone.
* CAS with an undefined value physically deletes a matching key after legacy cleanup.
* CAS must read, compare and write atomically. Notifications never establish authority.
*/
export function unavailableBackend(error, source = "indexedDB") {
	const fail = () => Promise.reject(storageFailure(error));
	return {
		source,
		readAll: fail,
		writeBatch: fail,
		compareAndSet: fail,
		close() {}
	};
}
/** Sync reads/updates are a mirror, not a durability promise; critical callers await flush. */
export async function createStorage({ backend, legacy, changed = () => {}, committed = () => {} }) {
	let values;
	try {
		values = await backend.readAll();
	} catch (error) {
		backend.close();
		backend = unavailableBackend(error, backend.source);
		values = new Map();
	}
	const pending = new Map(), revisions = new Map();
	let running, committing, scheduled = false, inspecting = 0, revision = 0;
	function releaseDeletedRevisions() {
		// Revision guards only need to outlive reads/CAS that could still return an older value.
		if (inspecting || running) return;
		for (const key of revisions.keys()) if (!values.has(key) && !pending.has(key) && !(committing === null || committing === void 0 ? void 0 : committing.has(key))) revisions.delete(key);
	}
	async function reclaimDeleted(candidates) {
		for (const [key, value] of candidates) {
			if (value !== null || values.get(key) !== null || pending.has(key) || (committing === null || committing === void 0 ? void 0 : committing.has(key))) continue;
			const before = revision;
			inspecting++;
			try {
				var _legacy$getItem;
				// The committed tombstone masks legacy data until every copy is removed.
				if (((_legacy$getItem = legacy === null || legacy === void 0 ? void 0 : legacy.getItem(key)) !== null && _legacy$getItem !== void 0 ? _legacy$getItem : null) !== null) {
					legacy.removeItem(key);
					if (legacy.getItem(key) !== null) continue;
				}
				const removed = await backend.compareAndSet(key, null, undefined, () => {
					var _legacy$getItem2;
					return (_legacy$getItem2 = legacy === null || legacy === void 0 ? void 0 : legacy.getItem(key)) !== null && _legacy$getItem2 !== void 0 ? _legacy$getItem2 : null;
				});
				if (!removed) {
					await refreshValues();
					continue;
				}
				if ((revisions.get(key) || 0) <= before && values.get(key) === null && !pending.has(key) && !(committing === null || committing === void 0 ? void 0 : committing.has(key))) {
					values.delete(key);
					// An older in-flight refresh must not resurrect the removed mirror entry.
					revisions.set(key, ++revision);
				}
			} catch (_unused) {} finally {
				inspecting--;
				releaseDeletedRevisions();
			}
		}
	}
	function keys() {
		const names = new Set(values.keys());
		if (legacy) for (let i = 0; i < legacy.length; i++) names.add(legacy.key(i));
		return [...names].filter((name) => name !== null && (!values.has(name) || values.get(name) !== null));
	}
	function flush() {
		if (running) return running.then(() => pending.size ? flush() : undefined);
		if (!pending.size) return backend.writeBatch(new Map()).then(() => reclaimDeleted(values));
		const writes = new Map(pending);
		committing = writes;
		pending.clear();
		running = backend.writeBatch(writes).then(async () => {
			committing = undefined;
			await reclaimDeleted(values);
			committed();
		}, (error) => {
			// Keep failed writes retryable; a caller must await flush before claiming durability.
			for (const [key, value] of writes) if (!pending.has(key)) pending.set(key, value);
			throw error;
		}).finally(() => {
			running = undefined;
			committing = undefined;
			releaseDeletedRevisions();
		});
		return running.then(() => pending.size ? flush() : undefined);
	}
	function put(key, value) {
		key = String(key);
		values.set(key, value);
		pending.set(key, value);
		revisions.set(key, ++revision);
		if (!scheduled) {
			scheduled = true;
			queueMicrotask(() => {
				scheduled = false;
				void flush().catch(() => {});
			});
		}
	}
	async function refreshValues() {
		const before = revision;
		inspecting++;
		try {
			const committed = await backend.readAll();
			for (const key of new Set([...values.keys(), ...committed.keys()])) {
				var _legacy$getItem3, _legacy$getItem4;
				if ((revisions.get(key) || 0) > before || pending.has(key) || (committing === null || committing === void 0 ? void 0 : committing.has(key))) continue;
				const previous = values.has(key) ? values.get(key) : (_legacy$getItem3 = legacy === null || legacy === void 0 ? void 0 : legacy.getItem(key)) !== null && _legacy$getItem3 !== void 0 ? _legacy$getItem3 : null;
				if (committed.has(key)) values.set(key, committed.get(key));
				else values.delete(key);
				const current = values.has(key) ? values.get(key) : (_legacy$getItem4 = legacy === null || legacy === void 0 ? void 0 : legacy.getItem(key)) !== null && _legacy$getItem4 !== void 0 ? _legacy$getItem4 : null;
				if (current !== previous) changed(key, previous, current);
			}
		} finally {
			inspecting--;
			releaseDeletedRevisions();
		}
	}
	async function refresh() {
		await refreshValues();
		await reclaimDeleted(values);
	}
	async function compareAndSet(key, expected, value) {
		if (pending.has(key) || (committing === null || committing === void 0 ? void 0 : committing.has(key))) await flush();
		const before = revision;
		inspecting++;
		try {
			const accepted = await backend.compareAndSet(key, expected, value, () => {
				var _legacy$getItem5;
				return (_legacy$getItem5 = legacy === null || legacy === void 0 ? void 0 : legacy.getItem(key)) !== null && _legacy$getItem5 !== void 0 ? _legacy$getItem5 : null;
			});
			if (accepted) {
				const unchanged = (revisions.get(key) || 0) <= before;
				revisions.set(key, ++revision);
				if (unchanged) values.set(key, value);
				else await refreshValues();
				if (value === null) await reclaimDeleted(new Map([[key, null]]));
				committed();
			} else await refresh();
			return accepted;
		} finally {
			inspecting--;
			releaseDeletedRevisions();
		}
	}
	const storage = {
		source: backend.source,
		get length() {
			return keys().length;
		},
		key(index) {
			var _keys$index;
			return (_keys$index = keys()[index]) !== null && _keys$index !== void 0 ? _keys$index : null;
		},
		getItem(key) {
			var _legacy$getItem6;
			key = String(key);
			return values.has(key) ? values.get(key) : (_legacy$getItem6 = legacy === null || legacy === void 0 ? void 0 : legacy.getItem(key)) !== null && _legacy$getItem6 !== void 0 ? _legacy$getItem6 : null;
		},
		setItem(key, value) {
			put(key, String(value));
		},
		// Commit the tombstone before reclaiming this exact key from both stores.
		removeItem(key) {
			put(key, null);
		},
		clear() {
			for (const key of keys()) put(key, null);
		},
		flush,
		refresh,
		compareAndSet
	};
	await reclaimDeleted(values);
	return storage;
}
