// Rendu : caméra, lueurs, personnages.
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
// Perspective aérienne : la brume bleuit à mi-distance avant de se fondre dans l'horizon.
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1. - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor * mix( vec3( .70, .84, 1.08 ), vec3( 1. ), fogFactor ), pow( fogFactor, 1.18 ) );
#endif`;
// Étalonnage final, sans passe de plus : ombres violettes, contraste doux, bords assombris ; la couleur suit la vie du lieu.
const ETALON = `{ vec3 c = clamp( gl_FragColor.rgb, 0., 1. ); c = mix( c, c * c * ( 3. - 2. * c ), .30 );
	float l = dot( c, vec3( .3, .59, .11 ) ); c = mix( vec3( l ), c, 1. + .16 * uVie ); c += vec3( .022, .0, .05 ) * pow( 1. - l, 3. );
	float b = smoothstep( .38, .86, length( ( vUv - vec2( .5, .52 ) ) * vec2( .92, 1.08 ) ) ); c *= mix( vec3( 1. ), vec3( .66, .64, .80 ), b );
	gl_FragColor.rgb = c; }
}`;
export function creerRendu(canvas, { garder = true } = {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: garder, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const s = new T.Scene, cam = new T.PerspectiveCamera(42, 1, .1, 320), comp = new EffectComposer(r, new T.WebGLRenderTarget(4, 4, { samples: 4, type: T.HalfFloatType })), bloom = new UnrealBloomPass(new T.Vector2(256, 256), .42, .65, .92);
  comp.addPass(new RenderPass(s, cam)); comp.addPass(bloom); const sortie = new OutputPass, f = sortie.material; sortie.uniforms.uVie = { value: 1 };
  f.fragmentShader = f.fragmentShader.replace('varying vec2 vUv;', 'varying vec2 vUv;\nuniform float uVie;').replace(/\}\s*$/, ETALON); comp.addPass(sortie);
  let limite = 2; const taille = () => { const w = innerWidth, h = innerHeight, d = Math.min(limite, devicePixelRatio); r.setPixelRatio(d); r.setSize(w, h, false); comp.setPixelRatio(d); comp.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }; taille(); addEventListener('resize', taille);
  return { r, s, cam, comp, bloom, vie: sortie.uniforms.uVie, nettete(v) { limite = v; taille(); } };
}
