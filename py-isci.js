'use strict';
/* SATÜRN Python kum havuzu (Web Worker) — OpenSandbox/OpenHands’ın “kodu yalıtılmış ortamda çalıştır” fikrinin tarayıcı karşılığı.
 * Pyodide (MPL-2.0, CPython’un WebAssembly derlemesi) jsDelivr’den yüklenir; paketler (numpy, pandas, matplotlib…) koddaki import’lardan otomatik
 * yüklenir, SONRA ağ kapatılır: kod internete, ana sayfanın verisine (hasta, kasa, anahtarlar) erişemez. Her çalıştırma yeni işçide; süre aşımında öldürülür. */
const VERS = ['v0.29.3', 'v0.28.3']; // v314.0.8 (Python 3.14) işçide importScripts ile yüklenmedi (Actions sınaması) → kararlı 0.29.3
self.onmessage = async e => {
  const { code } = e.data || {}, out = [], post = o => self.postMessage(o);
  try {
    let py = null, ver = '', last = null, t0 = performance.now();
    for (const v of VERS) { try { importScripts(`https://cdn.jsdelivr.net/pyodide/${v}/full/pyodide.js`); py = await loadPyodide({ indexURL: `https://cdn.jsdelivr.net/pyodide/${v}/full/` }); ver = v; break; } catch (x) { last = x; } }
    if (!py) throw Error('Python motoru indirilemedi: ' + (last?.message || last));
    const tLoad = performance.now() - t0;
    py.setStdout({ batched: s => out.push(s) }); py.setStderr({ batched: s => out.push('[stderr] ' + s) });
    const plot = /matplotlib|pyplot/.test(code);
    if (plot) py.runPython("import os; os.environ['MPLBACKEND']='AGG'");
    await py.loadPackagesFromImports(code);
    for (const k of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts', 'indexedDB', 'caches', 'BroadcastChannel']) { try { Object.defineProperty(self, k, { value: undefined, configurable: false, writable: false }); } catch { try { self[k] = undefined; } catch {} } }
    const t1 = performance.now(); let res = await py.runPythonAsync(code); const tRun = performance.now() - t1;
    let img = null;
    if (plot) { try { img = py.runPython("import io,base64\nimport matplotlib.pyplot as _p\n_b=io.BytesIO()\n(_p.gcf().savefig(_b,format='png',dpi=90,bbox_inches='tight') if _p.get_fignums() else None)\nbase64.b64encode(_b.getvalue()).decode() if _b.getbuffer().nbytes else ''") || null; } catch {} }
    try { if (res && typeof res.toJs === 'function') res = res.toJs(); } catch {}
    post({ ok: true, out: out.join('\n').slice(-20000), res: res === undefined || res === null ? '' : String(res).slice(0, 4000), img, ver, tLoad, tRun });
  } catch (x) { post({ ok: false, out: out.join('\n').slice(-8000), err: String(x?.message || x).slice(-2500) }); }
};
