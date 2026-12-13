import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  signal,
} from '@angular/core';
import type * as THREE from 'three';

@Component({
  selector: 'app-hero-trolley3d',
  template: `
    <canvas #canvas aria-hidden="true"></canvas>
    @if (showFallback()) {
      <div class="fallback-trolley" aria-hidden="true">
        <div class="fallback-produce"><span></span><span></span><span></span><span></span></div>
        <div class="fallback-basket"></div>
        <div class="fallback-handle"></div>
        <i></i><i></i>
      </div>
    }
  `,
  styles: [`
    :host { position: absolute; inset: 0; display: block; pointer-events: none; }
    canvas { display: block; width: 100%; height: 100%; }
    .fallback-trolley { position: absolute; width: 58%; height: 54%; left: 23%; top: 27%; animation: trolley-drift 5s ease-in-out infinite; }
    .fallback-basket { position: absolute; left: 15%; top: 35%; width: 68%; height: 43%; border: 5px solid #cad6ca; border-top-width: 7px; transform: skew(-10deg); background: linear-gradient(transparent 45%, #cad6ca 46%, #cad6ca 50%, transparent 51%); }
    .fallback-handle { position: absolute; left: 4%; top: 20%; width: 18%; height: 22%; border-left: 6px solid #cad6ca; border-top: 6px solid #cad6ca; transform: skew(-10deg); }
    .fallback-trolley i { position: absolute; bottom: 8%; width: 13%; aspect-ratio: 1; border: 5px solid #176b3a; border-radius: 50%; background: #e8f5e9; }
    .fallback-trolley i:first-of-type { left: 25%; }
    .fallback-trolley i:last-of-type { right: 15%; }
    .fallback-produce { position: absolute; z-index: 1; left: 26%; top: 18%; display: flex; gap: 5px; align-items: end; }
    .fallback-produce span { width: 35px; aspect-ratio: 1; border-radius: 50%; background: #d24f37; }
    .fallback-produce span:nth-child(2) { background: #e8a62e; transform: translateY(-9px); }
    .fallback-produce span:nth-child(3) { background: #5c9948; transform: translateY(-4px); }
    .fallback-produce span:nth-child(4) { background: #d24f37; }
    @keyframes trolley-drift { 50% { transform: translateX(14px) rotate(2deg); } }
    @media (prefers-reduced-motion: reduce) { .fallback-trolley { animation: none; } }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroTrolley3d implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) private canvas!: ElementRef<HTMLCanvasElement>;

  readonly showFallback = signal(false);
  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private trolley?: THREE.Group;
  private wheels: THREE.Mesh[] = [];
  private frame = 0;
  private destroyed = false;
  private resizeObserver?: ResizeObserver;

  ngAfterViewInit(): void {
    void this.initializeScene();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver?.disconnect();
    this.disposeScene();
  }

  private async initializeScene(): Promise<void> {
    try {
      const three = await import('three');
      if (this.destroyed) return;

      const canvas = this.canvas.nativeElement;
      const renderer = new three.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0x000000, 0);
      this.renderer = renderer;

      const scene = new three.Scene();
      scene.add(new three.HemisphereLight(0xf5fff2, 0x586b50, 2.2));
      const keyLight = new three.DirectionalLight(0xffffff, 3.2);
      keyLight.position.set(-3, 5, 5);
      scene.add(keyLight);
      const fillLight = new three.DirectionalLight(0xb8e4aa, 1.4);
      fillLight.position.set(4, 1, -3);
      scene.add(fillLight);

      const camera = new three.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 1.5, 6.8);
      camera.lookAt(0, 0.15, 0);
      this.camera = camera;
      this.scene = scene;

      const trolley = new three.Group();
      this.trolley = trolley;
      scene.add(trolley);
      this.buildTrolley(three, trolley);
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas.parentElement ?? canvas);
      this.resize();

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        renderer.render(scene, camera);
      } else {
        this.animate(0);
      }
    } catch {
      if (!this.destroyed) this.showFallback.set(true);
    }
  }

  private buildTrolley(three: typeof THREE, trolley: THREE.Group): void {
    const frameMaterial = new three.MeshStandardMaterial({ color: 0xd2ddd4, metalness: 0.82, roughness: 0.24 });
    const greenMaterial = new three.MeshStandardMaterial({ color: 0x218c4a, metalness: 0.25, roughness: 0.42 });
    const darkMaterial = new three.MeshStandardMaterial({ color: 0x263c2c, roughness: 0.62 });

    const corners = [
      new three.Vector3(-0.78, -0.08, -0.46), new three.Vector3(0.78, -0.08, -0.46),
      new three.Vector3(-0.78, -0.08, 0.46), new three.Vector3(0.78, -0.08, 0.46),
      new three.Vector3(-0.64, 0.76, -0.4), new three.Vector3(0.64, 0.76, -0.4),
      new three.Vector3(-0.64, 0.76, 0.4), new three.Vector3(0.64, 0.76, 0.4),
    ];
    [[0, 1], [0, 2], [1, 3], [2, 3], [4, 5], [4, 6], [5, 7], [6, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
      .forEach(([start, end]) => this.addRod(three, trolley, corners[start], corners[end], 0.035, frameMaterial));

    for (const height of [0.18, 0.38, 0.58]) {
      this.addRod(three, trolley, new three.Vector3(-0.7, height, -0.42), new three.Vector3(0.7, height, -0.42), 0.018, frameMaterial);
      this.addRod(three, trolley, new three.Vector3(-0.7, height, 0.42), new three.Vector3(0.7, height, 0.42), 0.018, frameMaterial);
      this.addRod(three, trolley, new three.Vector3(-0.7, height, -0.42), new three.Vector3(-0.7, height, 0.42), 0.018, frameMaterial);
      this.addRod(three, trolley, new three.Vector3(0.7, height, -0.42), new three.Vector3(0.7, height, 0.42), 0.018, frameMaterial);
    }

    this.addRod(three, trolley, new three.Vector3(-0.72, -0.08, -0.46), new three.Vector3(-1.05, -0.56, -0.7), 0.045, greenMaterial);
    this.addRod(three, trolley, new three.Vector3(0.72, -0.08, -0.46), new three.Vector3(1.05, -0.56, -0.7), 0.045, greenMaterial);
    this.addRod(three, trolley, new three.Vector3(-1.05, -0.56, -0.7), new three.Vector3(1.05, -0.56, -0.7), 0.04, frameMaterial);
    this.addRod(three, trolley, new three.Vector3(-1.05, -0.56, -0.7), new three.Vector3(-1.05, -0.56, -1.02), 0.04, frameMaterial);
    this.addRod(three, trolley, new three.Vector3(1.05, -0.56, -0.7), new three.Vector3(1.05, -0.56, -1.02), 0.04, frameMaterial);

    const wheelGeometry = new three.CylinderGeometry(0.19, 0.19, 0.11, 24);
    const wheelMaterial = new three.MeshStandardMaterial({ color: 0x315b3e, roughness: 0.65 });
    for (const x of [-0.98, 0.98]) {
      const wheel = new three.Mesh(wheelGeometry, wheelMaterial);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, -0.72, -0.72);
      trolley.add(wheel);
      this.wheels.push(wheel);
    }

    const produceColors = [0xd84e36, 0xf0ac32, 0x619447, 0xc93343, 0xe9c44d, 0x55a76a, 0xe18b2e];
    produceColors.forEach((color, index) => {
      const fruit = new three.Mesh(
        new three.SphereGeometry(index % 3 === 0 ? 0.22 : 0.18, 20, 16),
        new three.MeshStandardMaterial({ color, roughness: 0.58 }),
      );
      const positions = [
        [-0.43, 0.88, -0.2], [-0.1, 0.95, 0.1], [0.25, 0.88, -0.15],
        [0.45, 0.91, 0.15], [-0.35, 1.1, 0.12], [0.02, 1.15, -0.18], [0.34, 1.12, 0.05],
      ];
      fruit.position.set(...positions[index] as [number, number, number]);
      trolley.add(fruit);
      const leaf = new three.Mesh(new three.SphereGeometry(0.1, 12, 10), greenMaterial);
      leaf.scale.set(1.2, 0.35, 0.55);
      leaf.position.set(fruit.position.x - 0.04, fruit.position.y + 0.17, fruit.position.z);
      trolley.add(leaf);
    });

    const floor = new three.Mesh(
      new three.CircleGeometry(1.7, 40),
      new three.MeshBasicMaterial({ color: 0x24462f, transparent: true, opacity: 0.12 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.scale.set(1.4, 0.48, 1);
    floor.position.set(0, -0.98, 0);
    trolley.add(floor);
    trolley.position.y = 0.05;
    void darkMaterial;
  }

  private addRod(
    three: typeof THREE,
    parent: THREE.Group,
    start: THREE.Vector3,
    end: THREE.Vector3,
    radius: number,
    material: THREE.Material,
  ): void {
    const direction = end.clone().sub(start);
    const rod = new three.Mesh(new three.CylinderGeometry(radius, radius, direction.length(), 10), material);
    rod.position.copy(start).add(end).multiplyScalar(0.5);
    rod.quaternion.setFromUnitVectors(new three.Vector3(0, 1, 0), direction.normalize());
    parent.add(rod);
  }

  private resize(): void {
    const renderer = this.renderer;
    const camera = this.camera;
    const canvas = this.canvas.nativeElement;
    const bounds = canvas.parentElement?.getBoundingClientRect();
    if (!renderer || !camera || !bounds?.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
  }

  private animate(time: number): void {
    if (this.destroyed || !this.renderer || !this.scene || !this.camera || !this.trolley) return;
    const seconds = time / 1000;
    this.trolley.position.x = Math.sin(seconds * 0.72) * 0.34;
    this.trolley.rotation.y = Math.sin(seconds * 0.55) * 0.26;
    this.trolley.rotation.z = Math.sin(seconds * 0.72) * 0.018;
    this.wheels.forEach((wheel) => { wheel.rotation.x += 0.018; });
    this.renderer.render(this.scene, this.camera);
    this.frame = requestAnimationFrame((nextTime) => this.animate(nextTime));
  }

  private disposeScene(): void {
    this.scene?.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => material.dispose());
    });
    this.renderer?.dispose();
  }
}