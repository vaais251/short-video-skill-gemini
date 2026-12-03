#!/usr/bin/env node
/**
 * shorts-skill — Dual-Format Zero-Dependency Chrome CDP + FFmpeg Renderer.
 *
 * Automatically detects resolution from timing.json / --format:
 *   - short : 1080 x 1920 (9:16 vertical YouTube Short)
 *   - long  : 1920 x 1080 (16:9 widescreen YouTube Documentary)
 *
 * Drives scene.html deterministically frame-by-frame and pipes JPEG frames directly
 * into FFmpeg (auto-selecting libx264 or Windows MediaFoundation h264_mf).
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn, spawnSync } from 'child_process';

function parseArgs(argv) {
  const opts = { fps: 30, preview: false, format: null, project: null, out: null, chrome: null, ffmpeg: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--preview') opts.preview = true;
    else if (a === '--project') opts.project = argv[++i];
    else if (a === '--format') opts.format = argv[++i];
    else if (a === '--out') opts.out = argv[++i];
    else if (a === '--fps') opts.fps = Number(argv[++i]) || 30;
    else if (a === '--chrome') opts.chrome = argv[++i];
    else if (a === '--ffmpeg') opts.ffmpeg = argv[++i];
  }
  return opts;
}

function findChrome(explicit) {
  if (explicit && fs.existsSync(explicit)) return explicit;
  const candidates = [
    String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe`,
    String.raw`C:\Program Files (x86)\Google\Chrome\Application\chrome.exe`,
    String.raw`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`,
    String.raw`C:\Program Files\Microsoft\Edge\Application\msedge.exe`,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('Could not find Chrome/Edge binary. Pass --chrome <path>.');
}

function findFfmpeg(explicit) {
  if (explicit && fs.existsSync(explicit)) return explicit;
  const check = spawnSync('ffmpeg', ['-version'], { encoding: 'utf-8' });
  if (check.status === 0) return 'ffmpeg';
  const candidates = [String.raw`C:\ffmpeg\bin\ffmpeg.exe`, String.raw`C:\Program Files\ffmpeg\bin\ffmpeg.exe`];
  const localApp = process.env.LOCALAPPDATA;
  if (localApp) {
    const capcutRoot = path.join(localApp, 'CapCut', 'Apps');
    if (fs.existsSync(capcutRoot)) {
      for (const ver of fs.readdirSync(capcutRoot)) {
        const p = path.join(capcutRoot, ver, 'ffmpeg.exe');
        if (fs.existsSync(p)) candidates.push(p);
      }
    }
  }
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('Could not find ffmpeg binary. Pass --ffmpeg <path>.');
}

function detectVideoEncoderArgs(ffmpegPath, isLong) {
  const probe = spawnSync(ffmpegPath, ['-encoders'], { encoding: 'utf-8' });
  const text = (probe.stdout || '') + (probe.stderr || '');
  if (/\blibx264\b/.test(text)) {
    return ['-c:v', 'libx264', '-crf', isLong ? '18' : '17', '-preset', 'medium', '-pix_fmt', 'yuv420p'];
  }
  if (/\bh264_mf\b/.test(text)) {
    return ['-c:v', 'h264_mf', '-b:v', isLong ? '11M' : '9M', '-maxrate', isLong ? '14M' : '12M', '-pix_fmt', 'yuv420p'];
  }
  return ['-c:v', 'mpeg4', '-q:v', '3', '-pix_fmt', 'yuv420p'];
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

function startServer(projectDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const clean = (req.url || '/').split('?')[0];
      const rel = clean === '/' ? 'scene.html' : clean.replace(/^\/+/, '');
      const fullPath = path.join(projectDir, rel);
      if (!fs.existsSync(fullPath)) { res.writeHead(404); res.end('Not found'); return; }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function launchChrome(chromePath, projectDir, url, width, height) {
  const userDataDir = path.join(projectDir, '.chrome_profile');
  fs.mkdirSync(userDataDir, { recursive: true });
  const debugPort = 9222 + Math.floor(Math.random() * 500);
  const proc = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu-sandbox',
    '--no-sandbox',
    '--hide-scrollbars',
    '--mute-audio',
    `--window-size=${width},${height}`,
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    url
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 200));
    try {
      const resp = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      const targets = await resp.json();
      const page = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch {}
  }
  if (!wsUrl) throw new Error('Could not connect to Chrome DevTools.');

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) rej(new Error(msg.error.message));
      else res(msg.result);
    }
  });

  const evalJS = async (expression) => {
    const id = nextId++;
    const r = await new Promise((res, rej) => {
      pending.set(id, { res, rej });
      ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
    });
    if (r.exceptionDetails) throw new Error('JS Exception: ' + JSON.stringify(r.exceptionDetails));
    return r.result?.value;
  };

  return { proc, ws, evalJS, userDataDir };
}

async function main() {
  const opts = parseArgs(process.argv);
  if (opts.help || !opts.project) {
    console.log('Usage: node render_short.mjs --project <dir> [--format short|long] [--out <video.mp4>] [--fps 30] [--preview] [--chrome <path>] [--ffmpeg <path>]');
    process.exit(opts.help ? 0 : 1);
  }

  const projectDir = path.resolve(opts.project);
  const timing = JSON.parse(fs.readFileSync(path.join(projectDir, 'timing.json'), 'utf-8').replace(/^\uFEFF/, ''));
  const fmt = opts.format || timing.format || 'short';
  const isLong = fmt === 'long';
  const width = timing.width || (isLong ? 1920 : 1080);
  const height = timing.height || (isLong ? 1080 : 1920);

  const chromePath = findChrome(opts.chrome);
  const ffmpegPath = opts.preview ? null : findFfmpeg(opts.ffmpeg);
  const { server, port } = await startServer(projectDir);
  const url = `http://127.0.0.1:${port}/scene.html`;
  const chrome = await launchChrome(chromePath, projectDir, url, width, height);

  try {
    for (let i = 0; i < 100; i++) {
      const st = await chrome.evalJS('({ ready: !!window.__READY__, dur: window.__DURATION__, err: window.__ERROR__ })');
      if (st.err) throw new Error('Scene init error: ' + st.err);
      if (st.ready) { console.log(`Scene READY! Format: ${fmt} (${width}x${height}), Duration: ${st.dur}s`); break; }
      await new Promise(r => setTimeout(r, 150));
    }

    if (opts.preview) {
      const prevDir = path.join(projectDir, 'preview_frames');
      fs.mkdirSync(prevDir, { recursive: true });
      for (let i = 0; i < timing.segments.length; i++) {
        const s = timing.segments[i];
        const t = Math.min(s.sceneEnd - 0.4, s.sceneStart + (s.sceneEnd - s.sceneStart) * 0.58);
        const dataUrl = await chrome.evalJS(`(function(){ window.renderFrame(${t.toFixed(4)}); return document.getElementById('c').toDataURL('image/png'); })()`);
        const outPng = path.join(prevDir, `scene_${String(i + 1).padStart(2, '0')}_${s.id}.png`);
        fs.writeFileSync(outPng, Buffer.from(dataUrl.slice('data:image/png;base64,'.length), 'base64'));
        console.log(`Saved preview ${i + 1}: ${outPng} (t=${t.toFixed(2)}s)`);
      }
      return;
    }

    const defaultName = isLong ? 'output_documentary.mp4' : 'output_short.mp4';
    const outputMp4 = path.resolve(opts.out || path.join(projectDir, defaultName));
    const mixedAudio = path.join(projectDir, 'mixed_audio.wav');
    const audioInput = fs.existsSync(mixedAudio) ? mixedAudio : path.join(projectDir, 'narration.mp3');
    const totalFrames = Math.ceil(timing.duration * opts.fps);
    const encArgs = detectVideoEncoderArgs(ffmpegPath, isLong);

    console.log(`Rendering ${totalFrames} frames (${timing.duration.toFixed(2)}s @ ${opts.fps}fps, ${width}x${height}) [${encArgs[1]}] -> ${outputMp4}`);
    const ff = spawn(ffmpegPath, [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-r', String(opts.fps),
      '-i', '-',
      '-i', audioInput,
      '-map', '0:v:0',
      '-map', '1:a:0',
      ...encArgs,
      '-c:a', 'aac',
      '-b:a', '192k',
      '-shortest',
      '-movflags', '+faststart',
      outputMp4
    ], { stdio: ['pipe', 'inherit', 'pipe'] });

    let ffErr = '';
    let ffDead = false;
    ff.stderr.on('data', d => { ffErr += d.toString(); });
    ff.on('exit', c => { ffDead = true; if (c !== 0) console.error('FFmpeg exited early:', c, ffErr.slice(-800)); });
    ff.stdin.on('error', e => { ffDead = true; console.error('FFmpeg stdin error:', e.message); });

    const t0 = Date.now();
    for (let f = 0; f < totalFrames; f++) {
      if (ffDead) throw new Error('FFmpeg terminated early:\n' + ffErr.slice(-1200));
      const t = f / opts.fps;
      const dataUrl = await chrome.evalJS(
        `(function(){ window.renderFrame(${t.toFixed(5)}); return document.getElementById('c').toDataURL('image/jpeg', 0.94); })()`
      );
      const buf = Buffer.from(dataUrl.slice('data:image/jpeg;base64,'.length), 'base64');
      if (!ff.stdin.write(buf)) {
        await new Promise((res, rej) => {
          const onDrain = () => { ff.off('exit', onExit); res(); };
          const onExit = () => { ff.stdin.off('drain', onDrain); rej(new Error('FFmpeg exited during drain: ' + ffErr.slice(-800))); };
          ff.stdin.once('drain', onDrain);
          ff.once('exit', onExit);
        });
      }
      if (f % 150 === 0 || f === totalFrames - 1) {
        const pct = ((f + 1) / totalFrames * 100).toFixed(1);
        const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
        console.log(`  Frame ${f + 1}/${totalFrames} (${pct}%) — ${elapsed}s elapsed`);
      }
    }
    ff.stdin.end();

    const code = await new Promise(res => ff.on('close', res));
    if (code !== 0) throw new Error('FFmpeg exited with code ' + code + '\n' + ffErr.slice(-1200));

    const mb = (fs.statSync(outputMp4).size / 1024 / 1024).toFixed(2);
    console.log(`RENDER_COMPLETE: ${outputMp4} (${mb} MB)`);
  } finally {
    try { chrome.ws.close(); } catch {}
    try { chrome.proc.kill(); } catch {}
    server.close();
    try { fs.rmSync(chrome.userDataDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch(err => {
  console.error('RENDER FAILED:', err);
  process.exit(1);
});
