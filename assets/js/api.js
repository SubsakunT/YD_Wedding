
window.WeddingAPI = (() => {
  const endpoint = "/api/wedding";
  async function request(action, data) {
    const isWrite = data !== undefined;
    const response = await fetch(isWrite ? endpoint : endpoint + "?action=" + encodeURIComponent(action), {
      method: isWrite ? "POST" : "GET",
      headers: isWrite ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "application/json" },
      ...(isWrite ? { body: JSON.stringify({ action, data }) } : {}),
      cache: "no-store"
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true) {
      const error = new Error(result?.code || "REQUEST_FAILED");
      error.code = result?.code || "REQUEST_FAILED";
      throw error;
    }
    return result;
  }
  return {
    health: () => request("health"),
    getWeddingConfig: async () => (await request("getConfig")).data || {},
    saveRSVP: async data => (await request("saveRSVP", data)).data,
    saveGift: async data => (await request("saveGift", data)).data
  };
})();
