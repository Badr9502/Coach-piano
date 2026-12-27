// Style « film peint » appliqué à toutes les matières : lumière en aplats doux, reflets adoucis, liseré de contre-jour, trait autour des personnages.
import * as T from 'three';
const K = T.ShaderChunk, avant = K.lights_physical_pars_fragment;
K.lights_physical_pars_fragment = avant
  .replace(/float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);\s*vec3 irradiance = dotNL \* directLight\.color;/, `float nl = dot( geometryNormal, directLight.direction );
	float dotNL = smoothstep( - .06, .12, nl ) * .6 + smoothstep( .40, .58, nl ) * .2;
	vec3 irradiance = dotNL * directLight.color;`)
  .replace(/reflectedLight\.directSpecular \+= irradiance \* (BRDF_GGX\w*\([^;]*\));/, 'reflectedLight.directSpecular += ( .2 + material.metalnessPeint ) * smoothstep( .02, .3, nl ) * irradiance * min( $1, vec3( .7 ) );')
  .replace('struct PhysicalMaterial {', 'struct PhysicalMaterial {\n\tfloat metalnessPeint;');
K.lights_physical_fragment = K.lights_physical_fragment.replace('PhysicalMaterial material;', 'PhysicalMaterial material;\nmaterial.metalnessPeint = metalnessFactor;');
if (K.lights_physical_pars_fragment === avant) console.warn('Style peint non appliqué : le code de Three.js a changé.');
// liseré chaud en contre-jour, juste avant la couleur finale
K.lights_fragment_end += '\n{ float bord = pow( 1. - saturate( dot( normalize( vViewPosition ), normal ) ), 3. ); reflectedLight.directDiffuse += diffuseColor.rgb * vec3( 1., .8, .62 ) * smoothstep( .35, .6, bord ) * .38; }';
const ENCRE = new T.Color(0x2a1a2e);
// Trait d'encre : coque retournée, un peu gonflée. À appeler une fois sur un personnage terminé.
export function contour(g, ep = .011, couleur = ENCRE) {
  const L = []; g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.trait && !o.userData.sansTrait && !o.material.transparent && !o.material.isMeshBasicMaterial) L.push(o); });
  for (const o of L) {
    const m = new T.MeshBasicMaterial({ color: couleur, side: T.BackSide }), base = o.material;
    m.onBeforeCompile = s => {
      base.onBeforeCompile?.(s, null); // garde les ondulations de tissu
      s.uniforms.uEp = { value: ep }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uEp;').replace('#include <project_vertex>', `
      vec3 nT = normal;
      #ifdef USE_SKINNING
      { mat4 sk = bindMatrixInverse * ( skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW ) * bindMatrix; nT = ( sk * vec4( normal, 0. ) ).xyz; }
      #endif
      vec4 mvPosition = modelViewMatrix * vec4( transformed, 1. ); vec3 nV = normalize( normalMatrix * nT );
      mvPosition.xyz += nV * uEp * clamp( - mvPosition.z * .16, .5, 2.2 ); gl_Position = projectionMatrix * mvPosition;`);
    };
    m.customProgramCacheKey = () => `trait${base.customProgramCacheKey?.() ?? ''}${base.uuid === o.material.uuid ? base.type : ''}${o.geometry.attributes.onde ? 'tissu' : ''}`;
    let c; if (o.isSkinnedMesh) { c = new T.SkinnedMesh(o.geometry, m); c.bind(o.skeleton, o.bindMatrix); c.frustumCulled = false; } else c = new T.Mesh(o.geometry, m);
    c.userData.trait = true; c.castShadow = false; c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); o.parent.add(c);
  }
  return g;
}
