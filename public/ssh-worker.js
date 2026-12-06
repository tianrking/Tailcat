"use strict";

let started = false;

async function loadEngine(options) {
  importScripts("vendor/wasm_exec.js");
  const go = new Go();
  const response = await fetch("tailcat.wasm");
  if (!response.ok) throw new Error("Wasm request failed");
  const { instance } = typeof WebAssembly.instantiateStreaming === "function" &&
      response.headers.get("content-type")?.split(";")[0].trim() === "application/wasm"
    ? await WebAssembly.instantiateStreaming(response, go.importObject)
    : await WebAssembly.instantiate(await response.arrayBuffer(), go.importObject);
  self.engineReady = () => {
    self.startSSH(options);
  };
  await go.run(instance);
  self.postMessage({ type: "failure", code: "engineExited" });
}

self.onmessage = ({ data }) => {
  if (data.type === "start" && !started) {
    started = true;
    loadEngine(data).catch(() => {
      self.postMessage({ type: "failure", code: "engineLoadFailed" });
    });
    return;
  }
  if (data.type === "close" && !self.sshBridge) {
    self.close();
    return;
  }
  if (self.sshBridge?.(data) === false) {
    self.sshBridge({ type: "close" });
    self.postMessage({ type: "failure", code: "inputOverflow" });
  }
};
