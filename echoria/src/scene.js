// Rendu : caméra, lueurs, personnages.
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export function creerRendu(canvas, { garder = true } = {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: garder, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const s = new T.Scene, cam = new T.PerspectiveCamera(42, 1, .1, 320), comp = new EffectComposer(r, new T.WebGLRenderTarget(4, 4, { samples: 4, type: T.HalfFloatType })), bloom = new UnrealBloomPass(new T.Vector2(256, 256), .42, .65, .92);
  comp.addPass(new RenderPass(s, cam)); comp.addPass(bloom); comp.addPass(new OutputPass);
  let limite = 2; const taille = () => { const w = innerWidth, h = innerHeight, d = Math.min(limite, devicePixelRatio); r.setPixelRatio(d); r.setSize(w, h, false); comp.setPixelRatio(d); comp.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }; taille(); addEventListener('resize', taille);
  return { r, s, cam, comp, bloom, nettete(v) { limite = v; taille(); } };
}
export async function chargerLior() {
  const g = await new GLTFLoader().loadAsync(new URL('../modeles/lior.glb', import.meta.url).href), b = new T.Box3().setFromObject(g.scene), k = 2.75 / (b.max.y - b.min.y), o = new T.Group;
  g.scene.traverse(x => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; x.frustumCulled = false; } }); g.scene.scale.multiplyScalar(k); g.scene.position.y = -b.min.y * k; o.add(g.scene);
  const m = new T.AnimationMixer(g.scene), clips = Object.fromEntries(g.animations.map(a => [a.name, a])); return { o, poser(n, t) { m.stopAllAction(); m.clipAction(clips[n]).play(); m.setTime(t); } };
}
