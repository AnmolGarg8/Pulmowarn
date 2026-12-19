/**
 * Scene 4 (1:05–1:30): 3D orbiting throat patch with exploded view using dynamic Three.js import.
 * Falls back cleanly to a pseudo-3D inline SVG patch if WebGL fails.
 */

export function renderDeviceFallbackSVG(exploded = 0) {
  const spread = Math.round(exploded * 68);
  const labelOpacity = exploded > 0.3 ? Math.min(1, (exploded - 0.3) / 0.4) : 0;
  return `
    <div class="device-3d-fallback" aria-label="Pseudo-3D exploded diagram of PulmoWarn throat patch">
      <svg viewBox="0 0 1280 560" width="1280" height="560" style="width:100%;height:100%;">
        <!-- Stylised neck/torso silhouette -->
        <ellipse cx="640" cy="490" rx="280" ry="110" fill="#163254" opacity="0.65"/>
        <rect x="560" y="135" width="160" height="295" rx="70" fill="#1F497D" stroke="#00C896" stroke-width="2" opacity="0.55"/>

        <!-- Exploded patch layers -->
        <g transform="translate(0, ${-spread * 1.4})">
          <rect x="520" y="235" width="240" height="80" rx="22" fill="#F1F5F9" stroke="#00C896" stroke-width="3"/>
          <circle cx="565" cy="275" r="14" fill="#1F497D"/>
          <rect x="598" y="254" width="136" height="42" rx="8" fill="#081424"/>
          <text x="666" y="281" text-anchor="middle" fill="#00C896" font-family="Times New Roman, serif" font-size="18" font-weight="bold">PulmoWarn</text>
        </g>

        <g transform="translate(${-spread * 1.9}, ${-spread * 0.2})">
          <rect x="545" y="252" width="60" height="46" rx="10" fill="#00C896"/>
          <text x="575" y="280" text-anchor="middle" fill="#081424" font-family="Times New Roman, serif" font-size="13" font-weight="bold">MIC</text>
        </g>
        <g transform="translate(${spread * 1.9}, ${-spread * 0.2})">
          <rect x="675" y="252" width="60" height="46" rx="10" fill="#F28C28"/>
          <text x="705" y="280" text-anchor="middle" fill="#081424" font-family="Times New Roman, serif" font-size="13" font-weight="bold">CO₂</text>
        </g>
        <g transform="translate(0, ${spread * 0.45})">
          <rect x="595" y="255" width="90" height="44" rx="8" fill="#1E293B" stroke="#3CD8B0" stroke-width="2"/>
          <text x="640" y="282" text-anchor="middle" fill="#F8FAFC" font-family="Times New Roman, serif" font-size="13" font-weight="bold">MCU</text>
        </g>
        <g transform="translate(${-spread * 1.1}, ${spread * 1.25})">
          <rect x="560" y="258" width="76" height="36" rx="8" fill="#22C55E"/>
          <text x="598" y="281" text-anchor="middle" fill="#081424" font-family="Times New Roman, serif" font-size="12" font-weight="bold">Li-Po</text>
        </g>
        <g transform="translate(${spread * 1.1}, ${spread * 1.25})">
          <rect x="644" y="258" width="76" height="36" rx="8" fill="#38BDF8"/>
          <text x="682" y="281" text-anchor="middle" fill="#081424" font-family="Times New Roman, serif" font-size="12" font-weight="bold">BLE 5.0</text>
        </g>

        <!-- Labels -->
        <g opacity="${labelOpacity}" font-family="Times New Roman, serif" font-size="22" font-weight="bold" fill="#F8FAFC">
          <text x="275" y="265" text-anchor="end">MEMS Microphone</text>
          <text x="1005" y="265" text-anchor="start">CO₂ Sensor</text>
          <text x="640" y="425" text-anchor="middle">Low-Power Processor</text>
          <text x="415" y="388" text-anchor="end">Rechargeable Battery</text>
          <text x="865" y="388" text-anchor="start">BLE Radio</text>
        </g>
      </svg>
    </div>
  `;
}

export class Device3DController {
  constructor() {
    this.initialized = false;
    this.failed = false;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.parts = null;
    this.container = null;
  }

  async mount(container) {
    this.container = container;
    if (this.initialized || this.failed) return;

    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 540;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';

    try {
      const THREE = await import('three');
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setSize(1280, 540, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1280 / 540, 0.1, 100);
      camera.position.set(0, 0.8, 7.2);

      // Lighting
      scene.add(new THREE.AmbientLight(0xffffff, 0.75));
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(5, 6, 8);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x00c896, 1.4);
      rim.position.set(-6, 2, -4);
      scene.add(rim);

      // Stylised neck + torso silhouette
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1f497d, roughness: 0.7, metalness: 0.1, transparent: true, opacity: 0.65 });
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 2.3, 32), bodyMat);
      neck.position.set(0, 0.3, -1.25);
      scene.add(neck);
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.6, 1.8, 32), bodyMat);
      torso.scale.set(1.35, 1, 0.62);
      torso.position.set(0, -1.5, -1.25);
      scene.add(torso);

      // Patch group
      const group = new THREE.Group();
      scene.add(group);

      const shell = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 1.15, 0.24),
        new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.3, metalness: 0.15, clearcoat: 0.9 })
      );
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 0.72, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x061423, emissive: 0x00c896, emissiveIntensity: 0.25 })
      );
      screen.position.set(0.2, 0, 0.13);
      shell.add(screen);

      const mic = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.18, 24),
        new THREE.MeshStandardMaterial({ color: 0x00c896, metalness: 0.5, roughness: 0.25 })
      );
      mic.rotation.x = Math.PI / 2;

      const co2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.54, 0.18),
        new THREE.MeshStandardMaterial({ color: 0xf28c28, metalness: 0.35, roughness: 0.35 })
      );

      const mcu = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.52, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x00c896, emissiveIntensity: 0.18 })
      );

      const battery = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.48, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4 })
      );

      const ble = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.36, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.2 })
      );

      group.add(shell, mic, co2, mcu, battery, ble);

      this.renderer = renderer;
      this.scene = scene;
      this.camera = camera;
      this.parts = { group, shell, mic, co2, mcu, battery, ble };
      this.initialized = true;

      container.innerHTML = '';
      container.appendChild(canvas);
      this.update(0.1);
    } catch (err) {
      console.warn('Three.js unavailable for /video Scene 4, using pseudo-3D SVG fallback:', err);
      this.failed = true;
      container.innerHTML = renderDeviceFallbackSVG(0.6);
    }
  }

  update(localProgress) {
    if (!this.initialized || !this.parts) {
      if (this.failed && this.container) {
        const exp = Math.max(0, Math.min(1, (localProgress - 0.22) / 0.35));
        this.container.innerHTML = renderDeviceFallbackSVG(exp);
      }
      return;
    }

    // Orbit gently then explode smoothly from 22% to 55% of scene duration
    const angle = (localProgress - 0.5) * 1.35;
    const explode = Math.max(0, Math.min(1, (localProgress - 0.22) / 0.35));

    this.camera.position.x = Math.sin(angle) * 2.2;
    this.camera.position.z = Math.cos(angle) * 6.4;
    this.camera.position.y = 0.55 + Math.sin(localProgress * Math.PI) * 0.35;
    this.camera.lookAt(0, 0, -0.2);

    const { shell, mic, co2, mcu, battery, ble } = this.parts;
    shell.position.set(0, 0, explode * 1.25);
    mic.position.set(-0.9 - explode * 1.15, 0.1 + explode * 0.45, explode * 0.35);
    co2.position.set(0.85 + explode * 1.2, 0.1 + explode * 0.45, explode * 0.2);
    mcu.position.set(0, -explode * 0.05, -explode * 0.25);
    battery.position.set(-0.55 - explode * 0.65, -0.25 - explode * 0.85, -explode * 0.65);
    ble.position.set(0.65 + explode * 0.65, -0.25 - explode * 0.85, -explode * 0.65);

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
    this.initialized = false;
  }
}
