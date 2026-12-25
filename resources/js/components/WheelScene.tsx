import { useEffect, useRef } from 'react';
import type * as Three from 'three';

type WheelSceneProps = {
    className?: string;
};

function createCanvas(width: number, height: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    return canvas;
}

function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    return canvas.getContext('2d') as CanvasRenderingContext2D;
}

/**
 * Realistic studio render of an alloy wheel (Three.js, lazy-loaded):
 * - Low-profile lathe-built tyre carcass + textured tread band with bump detail
 * - Large-diameter extruded Y-spoke alloy rim, cross-drilled disc, fixed caliper
 * - Custom studio softbox environment (PMREM) for true metallic reflections
 * - ACES tone mapping, contact shadow, spin-up + pointer parallax
 */
export default function WheelScene({ className = '' }: WheelSceneProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;

        if (!container) {
            return;
        }

        let cancelled = false;
        let cleanup: (() => void) | undefined;

        const boot = async () => {
            let THREE: typeof Three;

            try {
                THREE = await import('three');
            } catch {
                return;
            }

            if (cancelled) {
                return;
            }

            let renderer: Three.WebGLRenderer;

            try {
                renderer = new THREE.WebGLRenderer({
                    antialias: true,
                    alpha: true,
                    powerPreference: 'high-performance',
                });
            } catch {
                // WebGL is unavailable; the decorative CSS rings behind the canvas remain.
                return;
            }

            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.12;

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
            camera.position.set(0, 0.16, 9.4);

            const reduceMotion = window.matchMedia(
                '(prefers-reduced-motion: reduce)',
            ).matches;

            const geometries: Three.BufferGeometry[] = [];
            const materials: Three.Material[] = [];
            const textures: Three.Texture[] = [];

            const track = <T extends Three.BufferGeometry>(geometry: T): T => {
                geometries.push(geometry);

                return geometry;
            };

            const material = <T extends Three.Material>(value: T): T => {
                materials.push(value);

                return value;
            };

            const texture = <T extends Three.Texture>(value: T): T => {
                textures.push(value);

                return value;
            };

            /* ------------------------------------------------------------------
             * Studio environment (softboxes reflected in the metal)
             * ---------------------------------------------------------------- */
            const pmrem = new THREE.PMREMGenerator(renderer);
            const envScene = new THREE.Scene();
            envScene.background = new THREE.Color(0x060708);

            const addSoftbox = (
                color: number,
                intensity: number,
                width: number,
                height: number,
                position: [number, number, number],
            ) => {
                const geometry = new THREE.PlaneGeometry(width, height);
                const mat = new THREE.MeshBasicMaterial({
                    side: THREE.DoubleSide,
                });
                mat.color.set(color).multiplyScalar(intensity);

                const mesh = new THREE.Mesh(geometry, mat);
                mesh.position.set(...position);
                mesh.lookAt(0, 0, 0);
                envScene.add(mesh);
            };

            // Overhead softbox, side strips, warm orange rim, cool fill + broad front panels.
            addSoftbox(0xffffff, 7.5, 6.5, 3.4, [0, 6.5, 2.5]);
            addSoftbox(0xffffff, 5, 1.2, 6, [6, 1.5, 3]);
            addSoftbox(0xff5a1f, 7, 1.3, 5.2, [-6, 0.5, -1.5]);
            addSoftbox(0x9fc2ff, 2.8, 4.5, 2.2, [-2, -4.5, 4]);
            addSoftbox(0xffffff, 4.2, 9, 6.5, [1.8, 1.4, 9]);
            addSoftbox(0xf2f6ff, 3.6, 6.5, 5.2, [-3.2, 1.6, 8]);
            addSoftbox(0xffffff, 4.6, 5.5, 1.6, [0, 3.2, 8.5]);

            const envTarget = pmrem.fromScene(envScene, 0.04);
            scene.environment = envTarget.texture;
            scene.environmentIntensity = 1.05;
            pmrem.dispose();
            envScene.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    object.geometry.dispose();
                    (object.material as Three.Material).dispose();
                }
            });

            /* ------------------------------------------------------------------
             * Lighting
             * ---------------------------------------------------------------- */
            scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x090a0c, 0.35));

            const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
            keyLight.position.set(4, 5, 8);
            scene.add(keyLight);

            const rimLight = new THREE.DirectionalLight(0xff5a1f, 1.9);
            rimLight.position.set(-6, -2, -2);
            scene.add(rimLight);

            const coolLight = new THREE.DirectionalLight(0x9fc4ff, 0.7);
            coolLight.position.set(-3, 3, 5);
            scene.add(coolLight);

            /* ------------------------------------------------------------------
             * Procedural textures: tread pattern + bump + contact shadow
             * ---------------------------------------------------------------- */
            const treadCanvas = createCanvas(256, 256);
            const treadCtx = get2d(treadCanvas);
            treadCtx.fillStyle = '#141618';
            treadCtx.fillRect(0, 0, 256, 256);

            // Fine rubber grain.
            for (let i = 0; i < 1400; i += 1) {
                const x = Math.random() * 256;
                const y = Math.random() * 256;
                const alpha = Math.random() * 0.07;
                treadCtx.fillStyle =
                    Math.random() > 0.5
                        ? `rgba(255,255,255,${alpha})`
                        : `rgba(0,0,0,${alpha})`;
                treadCtx.fillRect(x, y, 1.6, 1.6);
            }

            const drawLateralGrooves = (
                ctx: CanvasRenderingContext2D,
                color: string,
                highlight: string | null,
            ) => {
                for (let k = 0; k < 8; k += 1) {
                    const x = k * 32 + 6;

                    for (const shift of [-256, 0, 256]) {
                        ctx.strokeStyle = color;
                        ctx.lineWidth = 7;
                        ctx.beginPath();
                        ctx.moveTo(x + shift, 8);
                        ctx.lineTo(x + shift + 13, 248);
                        ctx.stroke();

                        if (highlight) {
                            ctx.strokeStyle = highlight;
                            ctx.lineWidth = 1.4;
                            ctx.beginPath();
                            ctx.moveTo(x + shift + 5, 8);
                            ctx.lineTo(x + shift + 18, 248);
                            ctx.stroke();
                        }
                    }
                }
            };

            drawLateralGrooves(treadCtx, '#040506', 'rgba(255,255,255,0.055)');

            for (const y of [64, 128, 192]) {
                treadCtx.fillStyle = '#040506';
                treadCtx.fillRect(0, y - 5, 256, 10);
                treadCtx.fillStyle = 'rgba(255,255,255,0.05)';
                treadCtx.fillRect(0, y + 6, 256, 2);
            }

            const bumpCanvas = createCanvas(256, 256);
            const bumpCtx = get2d(bumpCanvas);
            bumpCtx.fillStyle = '#b4b4b4';
            bumpCtx.fillRect(0, 0, 256, 256);
            drawLateralGrooves(bumpCtx, '#0c0c0c', null);

            for (const y of [64, 128, 192]) {
                bumpCtx.fillStyle = '#0c0c0c';
                bumpCtx.fillRect(0, y - 5, 256, 10);
            }

            const anisotropy = Math.min(
                8,
                renderer.capabilities.getMaxAnisotropy(),
            );

            const treadTexture = texture(new THREE.CanvasTexture(treadCanvas));
            treadTexture.colorSpace = THREE.SRGBColorSpace;
            treadTexture.wrapS = THREE.RepeatWrapping;
            treadTexture.repeat.set(16, 1);
            treadTexture.anisotropy = anisotropy;

            const treadBump = texture(new THREE.CanvasTexture(bumpCanvas));
            treadBump.wrapS = THREE.RepeatWrapping;
            treadBump.repeat.set(16, 1);
            treadBump.anisotropy = anisotropy;

            // Soft contact shadow billboard.
            const shadowCanvas = createCanvas(256, 128);
            const shadowCtx = get2d(shadowCanvas);
            shadowCtx.save();
            shadowCtx.translate(128, 64);
            shadowCtx.scale(1, 0.42);
            const shadowGradient = shadowCtx.createRadialGradient(
                0,
                0,
                4,
                0,
                0,
                126,
            );
            shadowGradient.addColorStop(0, 'rgba(0,0,0,0.75)');
            shadowGradient.addColorStop(0.45, 'rgba(0,0,0,0.36)');
            shadowGradient.addColorStop(1, 'rgba(0,0,0,0)');
            shadowCtx.fillStyle = shadowGradient;
            shadowCtx.beginPath();
            shadowCtx.arc(0, 0, 126, 0, Math.PI * 2);
            shadowCtx.fill();
            shadowCtx.restore();

            const shadowTexture = texture(
                new THREE.CanvasTexture(shadowCanvas),
            );
            const shadowMaterial = material(
                new THREE.MeshBasicMaterial({
                    map: shadowTexture,
                    transparent: true,
                    depthWrite: false,
                    opacity: 0.9,
                }),
            );
            const shadowMesh = new THREE.Mesh(
                track(new THREE.PlaneGeometry(5.6, 1.7)),
                shadowMaterial,
            );
            shadowMesh.position.set(0.15, -2.58, -0.8);
            scene.add(shadowMesh);

            /* ------------------------------------------------------------------
             * Materials
             * ---------------------------------------------------------------- */
            const rubberMaterial = material(
                new THREE.MeshStandardMaterial({
                    color: 0x17191c,
                    roughness: 0.89,
                    metalness: 0,
                    envMapIntensity: 0.35,
                    side: THREE.DoubleSide,
                }),
            );
            const rubberRibMaterial = material(
                new THREE.MeshStandardMaterial({
                    color: 0x1f2226,
                    roughness: 0.8,
                    metalness: 0.02,
                    envMapIntensity: 0.4,
                }),
            );
            const treadMaterial = material(
                new THREE.MeshStandardMaterial({
                    map: treadTexture,
                    bumpMap: treadBump,
                    bumpScale: 0.5,
                    roughness: 0.88,
                    metalness: 0.02,
                    envMapIntensity: 0.45,
                    side: THREE.DoubleSide,
                }),
            );
            const stripeMaterial = material(
                new THREE.MeshStandardMaterial({
                    color: 0xff5a1f,
                    roughness: 0.55,
                    metalness: 0.05,
                    envMapIntensity: 0.4,
                }),
            );
            const alloyFaceMaterial = material(
                new THREE.MeshPhysicalMaterial({
                    color: 0xdde1e6,
                    roughness: 0.28,
                    metalness: 0.72,
                    clearcoat: 0.75,
                    clearcoatRoughness: 0.18,
                    envMapIntensity: 1.15,
                }),
            );
            const alloyEdgeMaterial = material(
                new THREE.MeshStandardMaterial({
                    color: 0xd6dbe1,
                    roughness: 0.22,
                    metalness: 0.9,
                    envMapIntensity: 1.15,
                }),
            );
            const polishedMaterial = material(
                new THREE.MeshStandardMaterial({
                    color: 0xf6f7f9,
                    roughness: 0.08,
                    metalness: 1,
                    envMapIntensity: 1.35,
                }),
            );
            const barrelMaterial = material(
                new THREE.MeshStandardMaterial({
                    color: 0x4a5058,
                    roughness: 0.32,
                    metalness: 0.95,
                    envMapIntensity: 1,
                    side: THREE.DoubleSide,
                }),
            );
            const gunmetalMaterial = material(
                new THREE.MeshStandardMaterial({
                    color: 0x30343a,
                    roughness: 0.34,
                    metalness: 0.9,
                    envMapIntensity: 0.9,
                }),
            );
            const discMaterial = material(
                new THREE.MeshStandardMaterial({
                    color: 0x8d9196,
                    roughness: 0.56,
                    metalness: 0.62,
                    envMapIntensity: 0.45,
                }),
            );
            const darkMaterial = material(
                new THREE.MeshStandardMaterial({
                    color: 0x111316,
                    roughness: 0.85,
                    metalness: 0.35,
                }),
            );
            const caliperMaterial = material(
                new THREE.MeshPhysicalMaterial({
                    color: 0xff4d14,
                    roughness: 0.34,
                    metalness: 0.25,
                    clearcoat: 1,
                    clearcoatRoughness: 0.18,
                    envMapIntensity: 0.9,
                }),
            );

            /* ------------------------------------------------------------------
             * Geometry helpers
             * ---------------------------------------------------------------- */
            const lathe = (
                points: Array<[number, number]>,
                segments = 128,
            ): Three.LatheGeometry => {
                const geometry = new THREE.LatheGeometry(
                    points.map(([r, z]) => new THREE.Vector2(r, z)),
                    segments,
                );
                geometry.rotateX(Math.PI / 2);

                return track(geometry);
            };

            const roundedRect = (
                shape: Three.Shape,
                x: number,
                y: number,
                w: number,
                h: number,
                r: number,
            ) => {
                shape.moveTo(x + r, y);
                shape.lineTo(x + w - r, y);
                shape.quadraticCurveTo(x + w, y, x + w, y + r);
                shape.lineTo(x + w, y + h - r);
                shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
                shape.lineTo(x + r, y + h);
                shape.quadraticCurveTo(x, y + h, x, y + h - r);
                shape.lineTo(x, y + r);
                shape.quadraticCurveTo(x, y, x + r, y);

                return shape;
            };

            /* ------------------------------------------------------------------
             * Assembly
             * ---------------------------------------------------------------- */
            const rig = new THREE.Group();
            const wheel = new THREE.Group();
            rig.add(wheel);
            scene.add(rig);

            // Low-profile tyre: bead 1.86, max sidewall 2.06, outer tread ~2.42.
            wheel.add(
                new THREE.Mesh(
                    lathe([
                        [1.86, 0.4],
                        [1.94, 0.455],
                        [2.06, 0.5],
                        [2.19, 0.5],
                        [2.27, 0.475],
                        [2.315, 0.43],
                        [2.345, 0.36],
                        [2.365, 0.24],
                        [2.372, 0.0],
                        [2.365, -0.24],
                        [2.345, -0.36],
                        [2.315, -0.43],
                        [2.27, -0.475],
                        [2.19, -0.5],
                        [2.06, -0.5],
                        [1.94, -0.455],
                        [1.86, -0.4],
                    ]),
                    rubberMaterial,
                ),
            );

            // Textured tread band wrapping over the shoulders.
            wheel.add(
                new THREE.Mesh(
                    lathe([
                        [2.3, 0.455],
                        [2.345, 0.42],
                        [2.385, 0.36],
                        [2.405, 0.28],
                        [2.414, 0.16],
                        [2.418, 0.0],
                        [2.414, -0.16],
                        [2.405, -0.28],
                        [2.385, -0.36],
                        [2.345, -0.42],
                        [2.3, -0.455],
                    ]),
                    treadMaterial,
                ),
            );

            // Raised sidewall ribs + subtle brand stripe on the outer face.
            const addRib = (
                radius: number,
                tube: number,
                z: number,
                mat: Three.Material,
            ) => {
                const rib = new THREE.Mesh(
                    track(new THREE.TorusGeometry(radius, tube, 10, 144)),
                    mat,
                );
                rib.position.z = z;
                wheel.add(rib);
            };

            addRib(2.06, 0.014, 0.503, rubberRibMaterial);
            addRib(2.06, 0.014, -0.503, rubberRibMaterial);
            addRib(1.94, 0.016, 0.459, rubberRibMaterial);
            addRib(1.94, 0.016, -0.459, rubberRibMaterial);
            addRib(2.0, 0.011, 0.479, stripeMaterial);

            // Wide rim (lip radius 1.915 ≈ 79% of tyre diameter) + polished outer lip.
            wheel.add(
                new THREE.Mesh(
                    lathe(
                        [
                            [1.955, 0.41],
                            [1.91, 0.428],
                            [1.875, 0.412],
                            [1.835, 0.3],
                            [1.812, 0.12],
                            [1.807, 0.0],
                            [1.812, -0.12],
                            [1.835, -0.3],
                            [1.875, -0.412],
                            [1.91, -0.428],
                            [1.955, -0.41],
                        ],
                        128,
                    ),
                    barrelMaterial,
                ),
            );

            const frontLip = new THREE.Mesh(
                track(new THREE.TorusGeometry(1.915, 0.045, 20, 160)),
                polishedMaterial,
            );
            frontLip.position.z = 0.42;
            wheel.add(frontLip);

            const rearLip = new THREE.Mesh(
                track(new THREE.TorusGeometry(1.915, 0.042, 16, 160)),
                barrelMaterial,
            );
            rearLip.position.z = -0.42;
            wheel.add(rearLip);

            // Cross-drilled brake disc, vent rings and hat.
            const disc = new THREE.Mesh(
                track(new THREE.CylinderGeometry(1.42, 1.42, 0.07, 88)),
                discMaterial,
            );
            disc.rotation.x = Math.PI / 2;
            disc.position.z = -0.07;
            wheel.add(disc);

            const discFrontZ = -0.034;

            for (const ringRadius of [0.98, 1.24]) {
                const ring = new THREE.Mesh(
                    track(new THREE.TorusGeometry(ringRadius, 0.009, 8, 128)),
                    darkMaterial,
                );
                ring.position.z = discFrontZ + 0.002;
                wheel.add(ring);
            }

            const holeGeometry = track(new THREE.CircleGeometry(0.038, 10));

            for (let i = 0; i < 20; i += 1) {
                const ringIndex = i < 10 ? 0 : 1;
                const holeAngle =
                    ((i % 10) / 10) * Math.PI * 2 + ringIndex * 0.3;
                const holeRadius = ringIndex === 0 ? 1.1 : 1.32;
                const hole = new THREE.Mesh(holeGeometry, darkMaterial);
                hole.position.set(
                    Math.cos(holeAngle) * holeRadius,
                    Math.sin(holeAngle) * holeRadius,
                    discFrontZ + 0.004,
                );
                wheel.add(hole);
            }

            const discHat = new THREE.Mesh(
                track(new THREE.CylinderGeometry(0.72, 0.88, 0.22, 64)),
                darkMaterial,
            );
            discHat.rotation.x = Math.PI / 2;
            discHat.position.z = -0.02;
            wheel.add(discHat);

            // Sculpted Y-spokes (5), bevelled and tapered from hub to rim.
            const spokeShape = new THREE.Shape();
            spokeShape.moveTo(-0.11, 0.42);
            spokeShape.quadraticCurveTo(-0.2, 0.9, -0.27, 1.33);
            spokeShape.quadraticCurveTo(-0.31, 1.62, -0.315, 1.845);
            spokeShape.lineTo(-0.11, 1.86);
            spokeShape.quadraticCurveTo(-0.05, 1.45, 0.0, 1.08);
            spokeShape.quadraticCurveTo(0.05, 1.45, 0.11, 1.86);
            spokeShape.lineTo(0.315, 1.845);
            spokeShape.quadraticCurveTo(0.31, 1.62, 0.27, 1.33);
            spokeShape.quadraticCurveTo(0.2, 0.9, 0.11, 0.42);
            spokeShape.closePath();

            const spokeGeometry = track(
                new THREE.ExtrudeGeometry(spokeShape, {
                    depth: 0.14,
                    bevelEnabled: true,
                    bevelThickness: 0.03,
                    bevelSize: 0.028,
                    bevelSegments: 4,
                    curveSegments: 20,
                }),
            );

            for (let i = 0; i < 5; i += 1) {
                const spoke = new THREE.Mesh(spokeGeometry, [
                    alloyFaceMaterial,
                    alloyEdgeMaterial,
                ]);
                spoke.rotation.z = (i / 5) * Math.PI * 2 - Math.PI / 2;
                spoke.position.z = 0.255;
                wheel.add(spoke);
            }

            // Hub, lug nuts and orange centre cap.
            const hub = new THREE.Mesh(
                track(new THREE.CylinderGeometry(0.48, 0.52, 0.2, 56)),
                alloyFaceMaterial,
            );
            hub.rotation.x = Math.PI / 2;
            hub.position.z = 0.35;
            wheel.add(hub);

            const hubRing = new THREE.Mesh(
                track(new THREE.TorusGeometry(0.36, 0.012, 10, 80)),
                polishedMaterial,
            );
            hubRing.position.z = 0.455;
            wheel.add(hubRing);

            const lugGeometry = track(
                new THREE.CylinderGeometry(0.05, 0.05, 0.075, 6),
            );

            for (let i = 0; i < 5; i += 1) {
                const angle = (i / 5) * Math.PI * 2 + 0.3;
                const nut = new THREE.Mesh(lugGeometry, gunmetalMaterial);
                nut.rotation.x = Math.PI / 2;
                nut.position.set(
                    Math.cos(angle) * 0.33,
                    Math.sin(angle) * 0.33,
                    0.46,
                );
                wheel.add(nut);
            }

            const centerCap = new THREE.Mesh(
                track(new THREE.CylinderGeometry(0.185, 0.205, 0.07, 48)),
                caliperMaterial,
            );
            centerCap.rotation.x = Math.PI / 2;
            centerCap.position.z = 0.485;
            wheel.add(centerCap);

            const capRing = new THREE.Mesh(
                track(new THREE.TorusGeometry(0.185, 0.011, 10, 64)),
                polishedMaterial,
            );
            capRing.position.z = 0.523;
            wheel.add(capRing);

            // Fixed orange caliper straddling the disc (does not spin).
            const caliperShape = roundedRect(
                new THREE.Shape(),
                -0.36,
                -0.2,
                0.72,
                0.4,
                0.11,
            );
            const caliper = new THREE.Mesh(
                track(
                    new THREE.ExtrudeGeometry(caliperShape, {
                        depth: 0.28,
                        bevelEnabled: true,
                        bevelThickness: 0.03,
                        bevelSize: 0.025,
                        bevelSegments: 4,
                        curveSegments: 10,
                    }),
                ),
                caliperMaterial,
            );
            const caliperAngle = -0.52;
            caliper.position.set(
                Math.cos(caliperAngle) * 1.2,
                Math.sin(caliperAngle) * 1.2,
                -0.17,
            );
            caliper.rotation.z = caliperAngle - Math.PI / 2;
            rig.add(caliper);

            // Dark bridge plate on the caliper face.
            const caliperSlot = new THREE.Mesh(
                track(new THREE.BoxGeometry(0.13, 0.28, 0.024)),
                gunmetalMaterial,
            );
            caliperSlot.position.set(0, 0, 0.315);
            caliper.add(caliperSlot);

            const baseTiltX = 0.26;
            const baseTiltY = -0.48;
            rig.rotation.set(baseTiltX, baseTiltY, 0.11);
            wheel.rotation.z = 0.4;

            /* ------------------------------------------------------------------
             * Canvas + resize
             * ---------------------------------------------------------------- */
            renderer.domElement.style.position = 'absolute';
            renderer.domElement.style.inset = '0';
            renderer.domElement.style.width = '100%';
            renderer.domElement.style.height = '100%';
            container.appendChild(renderer.domElement);

            const resize = () => {
                const width = container.clientWidth;
                const height = container.clientHeight;

                if (!width || !height) {
                    return;
                }

                renderer.setSize(width, height, false);
                camera.aspect = width / height;
                camera.position.z = camera.aspect < 1 ? 10.2 : 9.4;
                camera.updateProjectionMatrix();
            };

            /* ------------------------------------------------------------------
             * Interaction + render loop
             * ---------------------------------------------------------------- */
            const pointer = { x: 0, y: 0 };
            const onPointerMove = (event: PointerEvent) => {
                pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
                pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
            };

            let rafId = 0;
            let inView = true;
            let disposed = false;
            let elapsed = 0;
            let lastFrame = 0;
            let angle = 0.4;

            const renderFrame = (dt = 0) => {
                if (dt > 0) {
                    elapsed += dt;
                    // Spin fast on arrival, then ease into a calm idle rotation.
                    angle -= dt * (0.5 + 1.9 * Math.exp(-elapsed * 1.5));
                }

                const settle = 1 - Math.exp(-elapsed * 2.2);
                const follow = dt > 0 ? 1 - Math.exp(-dt * 4.5) : 1;

                wheel.rotation.z = angle;
                rig.position.y = Math.sin(elapsed * 0.85) * 0.08 * settle;
                rig.rotation.x +=
                    (baseTiltX + pointer.y * 0.09 - rig.rotation.x) * follow;
                rig.rotation.y +=
                    (baseTiltY + pointer.x * 0.16 - rig.rotation.y) * follow;

                // Contact shadow reacts to the floating height.
                const lift = rig.position.y;
                shadowMesh.scale.set(1 - lift * 0.35, 1, 1);
                shadowMaterial.opacity = 0.9 - lift * 0.8;

                // Living reflections: the studio lights drift gently.
                keyLight.position.x = 4 + Math.sin(elapsed * 0.45) * 1.4;
                keyLight.position.y = 5 + Math.cos(elapsed * 0.35) * 0.6;
                rimLight.intensity = 1.9 + Math.sin(elapsed * 1.2) * 0.3;

                renderer.render(scene, camera);
            };

            const loop = (now: number) => {
                if (disposed) {
                    return;
                }

                if (!lastFrame) {
                    lastFrame = now;
                }

                const dt = Math.min((now - lastFrame) / 1000, 0.05);
                lastFrame = now;
                renderFrame(dt);
                rafId = window.requestAnimationFrame(loop);
            };

            const start = () => {
                if (
                    rafId ||
                    reduceMotion ||
                    disposed ||
                    !inView ||
                    document.hidden
                ) {
                    return;
                }

                lastFrame = 0;
                rafId = window.requestAnimationFrame(loop);
            };

            const stop = () => {
                if (rafId) {
                    window.cancelAnimationFrame(rafId);
                    rafId = 0;
                }
            };

            const onVisibilityChange = () => {
                if (document.hidden) {
                    stop();
                } else {
                    start();
                }
            };

            resize();

            const resizeObserver = new ResizeObserver(() => {
                resize();

                if (reduceMotion) {
                    renderFrame(0);
                }
            });
            resizeObserver.observe(container);

            const intersectionObserver = new IntersectionObserver(
                (entries) => {
                    inView = entries[0]?.isIntersecting ?? true;

                    if (inView) {
                        start();
                    } else {
                        stop();
                    }
                },
                { threshold: 0.05 },
            );
            intersectionObserver.observe(container);

            if (reduceMotion) {
                renderFrame(0);
            } else {
                window.addEventListener('pointermove', onPointerMove, {
                    passive: true,
                });
                document.addEventListener(
                    'visibilitychange',
                    onVisibilityChange,
                );
                start();
            }

            cleanup = () => {
                disposed = true;
                stop();
                window.removeEventListener('pointermove', onPointerMove);
                document.removeEventListener(
                    'visibilitychange',
                    onVisibilityChange,
                );
                resizeObserver.disconnect();
                intersectionObserver.disconnect();
                geometries.forEach((geometry) => geometry.dispose());
                materials.forEach((mat) => mat.dispose());
                textures.forEach((tex) => tex.dispose());
                envTarget.dispose();
                renderer.dispose();

                if (renderer.domElement.parentNode === container) {
                    container.removeChild(renderer.domElement);
                }
            };
        };

        void boot();

        return () => {
            cancelled = true;
            cleanup?.();
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className={`relative ${className}`}
            aria-hidden="true"
        />
    );
}
