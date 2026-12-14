/* SATÜRN — Silero VAD v5 (MIT, snakers4/silero-vad) işçisi: 16 kHz, 512 örneklik pencere + 64 örnek bağlam.
 * Ana iş parçacığından Float32 ses parçaları (herhangi bir örnekleme hızı) gelir; her 32 ms için konuşma olasılığı döner. */
const ORT = new URL("../zerre/ort/", self.location.href).href;
importScripts(ORT + "ort.wasm.min.js");
let turn = null, session = null, state = null, ctx = new Float32Array(64), buf = new Float32Array(0), busy = Promise.resolve();
const sr = new ort.Tensor("int64", BigInt64Array.from([16000n]), []);
function resample(x, rate) {
  if (rate === 16000) return x;
  const ratio = rate / 16000, n = Math.floor(x.length / ratio), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = i * ratio, j = Math.floor(p), f = p - j; y[i] = x[j] * (1 - f) + (x[j + 1] ?? x[j]) * f; }
  return y;
}
async function run(frame) {
  const inp = new Float32Array(576); inp.set(ctx, 0); inp.set(frame, 64);
  const out = await session.run({ input: new ort.Tensor("float32", inp, [1, 576]), state, sr });
  state = out.stateN; ctx = frame.slice(448);
  return out.output.data[0];
}
onmessage = ({ data }) => {
  busy = busy.then(async () => {
    try {
      if (data.type === "load") {
        ort.env.wasm.wasmPaths = ORT; ort.env.wasm.numThreads = 1;
        const bytes = new Uint8Array(await (await fetch("silero_vad.onnx?v=" + data.v)).arrayBuffer());
        session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
        state = new ort.Tensor("float32", new Float32Array(256), [2, 1, 128]);
        postMessage({ type: "ready" }); return;
      }
      if (data.type === "reset") { if (session) state = new ort.Tensor("float32", new Float32Array(256), [2, 1, 128]); ctx = new Float32Array(64); buf = new Float32Array(0); return; }
      if (data.type === "audio" && session) {
        const x = resample(data.f, data.rate), m = new Float32Array(buf.length + x.length); m.set(buf); m.set(x, buf.length); buf = m;
        const probs = [];
        while (buf.length >= 512) { probs.push(await run(buf.slice(0, 512))); buf = buf.slice(512); }
        if (probs.length) postMessage({ type: "p", probs, id: data.id });
      }
      /* 52.45 Smart Turn v3.2 (pipecat-ai, BSD-2; ONNX: soniqo/Smart-Turn-v3.2-ONNX, int8 11 MB, 23 dil, Türkçe dahil): “söz gerçekten bitti mi?” */
      if (data.type === "turnLoad" && !turn) {
        const URLM = "https://huggingface.co/soniqo/Smart-Turn-v3.2-ONNX/resolve/main/smart-turn-v3.2-int8.onnx";
        let bytes = null; try { const c = await caches.open("saturn-smartturn"); let r = await c.match(URLM); if (!r) { r = await fetch(URLM); if (r.ok) await c.put(URLM, r.clone()); } bytes = new Uint8Array(await r.arrayBuffer()); } catch { bytes = new Uint8Array(await (await fetch(URLM)).arrayBuffer()); }
        turn = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"] }); postMessage({ type: "turnReady" }); return;
      }
      if (data.type === "turn" && turn) {
        const L = 128000, inp = new Float32Array(L), a = data.a.length > L ? data.a.subarray(data.a.length - L) : data.a; inp.set(a, L - a.length);
        const o = await turn.run({ audio: new ort.Tensor("float32", inp, [1, L]) }); postMessage({ type: "turnP", p: o.probability.data[0], id: data.id }); return;
      }
      if (data.type === "test" && session) {
        const t = new Float32Array(512 * 20); const a = []; for (let k = 0; k < 20; k++) a.push(await run(t.subarray(k * 512, k * 512 + 512)));
        postMessage({ type: "test", silence: Math.max(...a) });
      }
    } catch (e) { postMessage({ type: "error", message: String(e?.message || e) }); }
  });
};
