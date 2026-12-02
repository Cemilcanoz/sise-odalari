// Sarhoşluk efekti (post-process): dalga, çift görme, renk sapması, radyal bulanıklık, renk kayması, nabızlı vinyet.
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export function makeDrunkPass() {
  return new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uD: { value: 0 }, uT: { value: 0 }, uAsp: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uD, uT, uAsp; varying vec2 vUv;
      vec3 hue(vec3 c, float a){ const vec3 k = vec3(.57735); float ca = cos(a); return c * ca + cross(k, c) * sin(a) + k * dot(k, c) * (1. - ca); }
      void main(){
        float d = uD; vec2 uv = vUv;
        uv += vec2(sin(uv.y * 9. + uT * 1.9), cos(uv.x * 7. + uT * 1.4)) * .007 * d;
        vec2 off = vec2(sin(uT * .8), cos(uT * .63) * .6) * .028 * d;
        vec3 a = texture2D(tDiffuse, uv).rgb;
        vec3 b = vec3(texture2D(tDiffuse, uv + off + vec2(.004, 0.) * d).r, texture2D(tDiffuse, uv + off).g, texture2D(tDiffuse, uv + off - vec2(.004, 0.) * d).b);
        vec3 col = mix(a, b, clamp(d, 0., 1.) * .5);
        vec3 acc = vec3(0.); vec2 cdir = uv - .5;
        for (int i = 0; i < 6; i++) acc += texture2D(tDiffuse, uv - cdir * float(i) * .006 * d).rgb;
        col = mix(col, acc / 6., clamp(d * .6, 0., .6));
        col = hue(col, sin(uT * .5) * .5 * d);
        float l = dot(col, vec3(.299, .587, .114)); col = mix(vec3(l), col, 1. + .5 * d);
        vec2 q = (vUv - .5) * vec2(uAsp, 1.);
        float vig = smoothstep(.95, .25 - .12 * d * (.6 + .4 * sin(uT * 2.2)), length(q));
        col *= mix(1., vig, clamp(.35 + d * .5, 0., 1.));
        gl_FragColor = vec4(col, 1.);
      }`,
  });
}
