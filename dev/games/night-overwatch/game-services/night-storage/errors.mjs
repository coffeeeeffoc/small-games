export const unavailable = (message = "IndexedDB storage is unavailable") => Object.assign(new Error(message), { code: "STORAGE_UNAVAILABLE" });
export const storageFailure = (error) => Object.assign(unavailable(error === null || error === void 0 ? void 0 : error.message), { name: (error === null || error === void 0 ? void 0 : error.name) || "Error" });
