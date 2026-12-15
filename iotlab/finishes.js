import * as T from '../networklab/three.module.min.js';

// Low resolution occupancy of the fixed furniture. Mip levels approximate how much
// ambient light a surface receives from its immediate and wider surroundings.
export function finishes(eco) {
  const density = eco ? 8 : 14;
  const nx = 14 * density,
    ny = 4 * density,
    nz = 12 * density;
  const cells = new Uint8Array(nx * ny * nz);
  function block(x, y, z, w, h, d) {
    if (Math.min(w, h, d) < 0.055) return;
    const lo = (a, b) => Math.max(0, Math.round((a - b / 2) * density));
    const hi = (a, b, n) => Math.min(n, Math.round((a + b / 2) * density));
    const x0 = lo(x + 7, w),
      x1 = hi(x + 7, w, nx);
    for (let k = lo(z + 6, d); k < hi(z + 6, d, nz); k++)
      for (let j = lo(y + 0.5, h); j < hi(y + 0.5, h, ny); j++) {
        const i = (k * ny + j) * nx;
        cells.fill(255, i + x0, i + x1);
      }
  }
  const volume = new T.Data3DTexture(cells, nx, ny, nz);
  volume.format = T.RedFormat;
  volume.magFilter = T.LinearFilter;
  volume.minFilter = T.LinearMipmapLinearFilter;
  volume.generateMipmaps = true;
  volume.needsUpdate = true;
  // A tiling fabric/wood grain map, generated once and shared by the whole shell.
  const pixels = new Uint8Array(256 * 256 * 4);
  let seed = 913;
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const random = seed / 4294967296;
      const grain = y * 1.1 + 2 * Math.sin(x * 0.049 + y * 0.12) + Math.sin(x * 0.025 + y * 0.13) * 3;
      pixels.set(
        [
          Math.round(135 + 45 * Math.sin(grain) + 38 * (random - 0.5) + 25 * Math.sin(grain * 0.18)),
          random * 255,
          x % 4 < 2 === y % 4 < 2 ? 210 : 60,
          255,
        ],
        4 * (y * 256 + x),
      );
    }
  const grain = new T.DataTexture(pixels, 256, 256);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.magFilter = T.LinearFilter;
  grain.minFilter = T.LinearMipmapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  const evening = { value: 0 };
  function apply(material) {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        occupancy: { value: volume },
        grain: { value: grain },
        evening,
        lodBias: { value: Math.log2(density / 14) },
      });
      shader.vertexShader =
        `varying vec3 roomPoint,roomNormal;
 void passRoom(vec3 p,vec3 n){roomPoint=p;roomNormal=n;}
 ` + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npassRoom(position,normal);');
      shader.fragmentShader =
        `varying vec3 roomPoint,roomNormal;
 uniform highp sampler3D occupancy;
 uniform sampler2D grain;
 uniform float evening,lodBias;
 float ao(vec3 p,float radius,float lod){
 return textureLod(occupancy,(p+normalize(roomNormal)*radius+vec3(7.,.5,6.))/vec3(14.,4.,12.),lod+lodBias).r;
 }
 float pool(vec3 p,vec3 from,float falloff){vec3 v=p-from;return exp(-dot(v,v)*falloff);}
 ` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
 vec3 p=roomPoint;
 vec3 n=normalize(roomNormal);
 float cover=ao(p,.115,1.9)*.95+ao(p,.31,3.25)*.68;
 float shade=clamp(1.08-cover,.4,1.);
 vec3 tex=texture2D(grain,(p.xz+vec2(.23,1.)*p.y)*.55).rgb;
 float pattern=(tex.g-.5)*.07;
 if(p.x<0. && p.y>0. && p.y<.04)pattern=(tex.r-.5)*.56;
 if(p.x<0. && p.y>.04 && p.y<1.5)pattern+=(tex.b-.5)*.14+(tex.g-.5)*.19;
 // Indigo skylight and warm pools under the nightstand shades and kitchen shelves.
 float lamps=pool(p,vec3(-5.55,1.23,.99),1.15)+pool(p,vec3(-1.99,1.23,.99),1.15);
 float kitchen=pool(p,vec3(1.,1.57,-3.73),.85)+pool(p,vec3(4.17,1.57,-3.73),1.8);
 float warm=1.38*lamps+1.06*kitchen+.62*pool(p,vec3(-1.8,1.8,-4.),.78);
 outgoingLight+=evening*(.12+diffuseColor.rgb)*warm*vec3(1.,.51,.16);
 outgoingLight*=mix(vec3(.88,.93,1.),vec3(1.),shade)*shade*(1.+pattern);
 // Keep bright windowpanes legible against the wall.
 if(p.z< -4.19 && p.z> -4.30 && p.y>.81 && p.y<2.24 && (abs(p.x+4.42)<.98 || abs(p.x-2.87)<1.06)){
 outgoingLight+=mix(vec3(.28,.39,.45),vec3(.02,.075,.22),evening);
 }
 #include <opaque_fragment>`,
        );
    };
  }
  return {
    block,
    apply,
    evening,
    dispose() {
      volume.dispose();
      grain.dispose();
    },
  };
}
