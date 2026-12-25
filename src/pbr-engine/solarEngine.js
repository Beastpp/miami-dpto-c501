import * as THREE from 'three';

/**
 * Motor Solar de Lima (Surco: -12.1252° S, -76.9795° W, Norte 44° NE)
 * Calcula arco solar real entre 06:00 y 22:00 y activa luces 3000K desde 18:15.
 */
export function createSolarEngine({ scene, renderer, sun, hemi, geo }) {
  const latRad = THREE.MathUtils.degToRad(geo?.lat ?? -12.1252);
  const northRad = THREE.MathUtils.degToRad(geo?.northOffsetDeg ?? 44);
  const nightStart = geo?.nightLightsStartHour ?? 18.25;

  const cMorning = new THREE.Color(0xffb478);
  const cNoon = new THREE.Color(0xfff8ee);
  const cSunset = new THREE.Color(0xff7e47);
  const cNightSun = new THREE.Color(0x6482b8);

  const skyDawn = new THREE.Color(0xd8b4a0);
  const skyDay = new THREE.Color(0xdbe8f4);
  const skyDusk = new THREE.Color(0x3b3556);
  const skyNight = new THREE.Color(0x0b1324);

  const hemiSkyDay = new THREE.Color(0xf6f9ff);
  const hemiSkyNight = new THREE.Color(0x1f2d4d);
  const hemiGndDay = new THREE.Color(0xd8cfc2);
  const hemiGndNight = new THREE.Color(0x161822);

  function smoothstep(edge0, edge1, x) {
    const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function formatHour(h) {
    const hh = Math.floor(h);
    const mm = Math.round((h - hh) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  function setHour(hourFloat) {
    const hour = THREE.MathUtils.clamp(Number(hourFloat) || 10.5, 6.0, 22.0);
    // Declinacion promedio anual / equinoccio Lima
    const decl = THREE.MathUtils.degToRad(-8.0);
    const hourAngle = THREE.MathUtils.degToRad((hour - 12.0) * 15.0);

    const sinAlt = Math.sin(latRad) * Math.sin(decl) + Math.cos(latRad) * Math.cos(decl) * Math.cos(hourAngle);
    const alt = Math.asin(THREE.MathUtils.clamp(sinAlt, -1, 1));
    const cosAz = (Math.sin(decl) - Math.sin(latRad) * sinAlt) / (Math.cos(latRad) * Math.cos(alt) + 1e-5);
    let az = Math.acos(THREE.MathUtils.clamp(cosAz, -1, 1));
    if (hour > 12.0) az = Math.PI * 2 - az;
    az += northRad;

    const r = 48;
    const elev = Math.max(0.06, alt);
    if (alt > 0.0) {
      sun.position.set(
        r * Math.cos(elev) * Math.sin(az),
        Math.max(4.0, r * Math.sin(elev)),
        r * Math.cos(elev) * Math.cos(az)
      );
    } else {
      // Luna / luz ambiental nocturna suave
      sun.position.set(-18, 28, -22);
    }

    const dayElevNorm = THREE.MathUtils.clamp(alt / 1.15, 0, 1);
    const nightFactor = smoothstep(nightStart, 19.0, hour);

    // Color e intensidad solar
    if (hour < 8.5) {
      const k = smoothstep(6.0, 8.5, hour);
      sun.color.lerpColors(cMorning, cNoon, k);
      sun.intensity = THREE.MathUtils.lerp(0.75, 2.1, k);
    } else if (hour <= 16.5) {
      sun.color.copy(cNoon);
      sun.intensity = 2.05 + dayElevNorm * 0.45;
    } else if (hour <= 18.5) {
      const k = smoothstep(16.5, 18.5, hour);
      sun.color.lerpColors(cNoon, cSunset, k);
      sun.intensity = THREE.MathUtils.lerp(2.1, 0.45, k);
    } else {
      const k = smoothstep(18.5, 19.5, hour);
      sun.color.lerpColors(cSunset, cNightSun, k);
      sun.intensity = THREE.MathUtils.lerp(0.45, 0.22, k);
    }

    // Cielo, niebla y luz hemisferica
    const sky = new THREE.Color();
    if (hour < 8.0) {
      sky.lerpColors(skyDawn, skyDay, smoothstep(6.0, 8.0, hour));
    } else if (hour < 17.0) {
      sky.copy(skyDay);
    } else if (hour < 18.75) {
      sky.lerpColors(skyDay, skyDusk, smoothstep(17.0, 18.75, hour));
    } else {
      sky.lerpColors(skyDusk, skyNight, smoothstep(18.75, 19.75, hour));
    }

    scene.background = sky;
    if (scene.fog) scene.fog.color.copy(sky);

    hemi.color.lerpColors(hemiSkyDay, hemiSkyNight, nightFactor);
    hemi.groundColor.lerpColors(hemiGndDay, hemiGndNight, nightFactor);
    hemi.intensity = THREE.MathUtils.lerp(0.92, 0.34, nightFactor);

    // Control de exposicion para no quemar muros claros ni oscurecer en exceso
    renderer.toneMappingExposure = hour < 17.0
      ? 1.04
      : (hour < 18.5 ? THREE.MathUtils.lerp(1.04, 0.90, smoothstep(17.0, 18.5, hour))
        : THREE.MathUtils.lerp(0.90, 0.86, smoothstep(18.5, 19.5, hour)));

    let label = 'Día';
    let icon = '☀️';
    if (hour < 8.0) { label = 'Amanecer'; icon = '🌅'; }
    else if (hour >= 17.0 && hour < 18.5) { label = 'Atardecer'; icon = '🌇'; }
    else if (hour >= 18.5) { label = 'Noche 3000K'; icon = '🌙'; }

    return {
      hour,
      formatted: formatHour(hour),
      label,
      icon,
      nightFactor,
    };
  }

  return { setHour };
}
