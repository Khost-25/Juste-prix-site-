/* Version en ligne : toutes les règles sont appliquées par le serveur. */
window.JPApi = {
  mode: "server",
  async call(action, data) {
    const r = await fetch("/api", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-JustePrix": "1" }, body: JSON.stringify({ action, data }) });
    return r.json();
  },
  logoUrl: (id, ver) => "/logo/" + encodeURIComponent(id) + "?v=" + encodeURIComponent(ver),
  imgUrl: (id, ver) => "/img/" + encodeURIComponent(id) + "?v=" + encodeURIComponent(ver),
};
