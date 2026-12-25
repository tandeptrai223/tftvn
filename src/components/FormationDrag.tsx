import { useLayoutEffect, useRef, type RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import * as T from 'three';
import { HERO_MAP } from '../data/heroes';
import { getSellValue } from '../engine/economy';
import {
  benchSlotToWorld,
  oddRToWorld,
  BENCH_SIZE,
  BOARD_COLS,
  BOARD_ROWS,
  PLAYER_ROW_START,
} from '../engine/hex';
import { movePlan, type Place } from '../engine/formation';
import type { RosterUnit } from '../engine/types';

export type DragProps = {
  benchOnly?: boolean;
  roster: RosterUnit[];
  cap: number;
  sandbox: boolean;
  onSelectUnit: (uid: string) => void;
  onDropUnit: (uid: string, to: Place | 'sell' | null) => void;
};
export type DragHud = RefObject<HTMLDivElement | null>;
const cells: { place: Place; x: number; z: number }[] = [];
for (let row = PLAYER_ROW_START; row < BOARD_ROWS; row++)
  for (let col = 0; col < BOARD_COLS; col++) {
    const [x, z] = oddRToWorld(row, col);
    cells.push({ place: { kind: 'board', row, col }, x, z });
  }
for (let slot = 0; slot < BENCH_SIZE; slot++) {
  const [x, z] = benchSlotToWorld(slot);
  cells.push({ place: { kind: 'bench', slot }, x, z });
}
function center(p: Place) {
  return p.kind === 'bench' ? benchSlotToWorld(p.slot) : oddRToWorld(p.row, p.col);
}

export function FormationDrag({ hud, ...props }: DragProps & { hud: DragHud }) {
  const { camera, gl, scene } = useThree();
  const latest = useRef(props);
  useLayoutEffect(() => {
    latest.current = props;
  });
  const ring = useRef<T.Mesh<T.RingGeometry, T.MeshBasicMaterial>>(null!);
  useLayoutEffect(() => {
    const canvas = gl.domElement,
      ui = hud.current!,
      marker = ring.current;
    const ray = new T.Raycaster(),
      ndc = new T.Vector2(),
      ground = new T.Plane(new T.Vector3(0, 1, 0), -0.1),
      point = new T.Vector3();
    let drag: {
      id: number;
      unit: RosterUnit;
      x: number;
      y: number;
      model: T.Object3D;
      targets: T.Object3D[];
      moving: boolean;
      floor: number;
    } | null = null;
    let consumeClick = false;
    function aim(e: PointerEvent) {
      const b = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - b.left) * 2) / b.width - 1, 1 - ((e.clientY - b.top) * 2) / b.height);
      ray.setFromCamera(ndc, camera);
    }
    function down(e: PointerEvent) {
      if (drag || !e.isPrimary || e.button !== 0) return;
      consumeClick = false;
      aim(e);
      const proxies: T.Object3D[] = [];
      scene.traverse((o) => {
        if (o.userData.dragUid) proxies.push(o);
      });
      const hit = ray.intersectObjects(proxies, false)[0]?.object;
      const unit = latest.current.roster.find((u) => u.uid === hit?.userData.dragUid);
      if (!hit?.parent || !unit || (latest.current.benchOnly && unit.location.kind !== 'bench')) return;
      e.stopImmediatePropagation();
      canvas.setPointerCapture(e.pointerId);
      consumeClick = true;
      const floor = Math.max(
        innerHeight * 0.863,
        document.querySelector('.shop-bar')?.getBoundingClientRect().top ?? 0,
      );
      drag = {
        id: e.pointerId,
        unit,
        x: e.clientX,
        y: e.clientY,
        model: hit.parent,
        targets: proxies.filter((o) => o !== hit),
        moving: false,
        floor,
      };
    }
    function locate(e: PointerEvent, d: NonNullable<typeof drag>): Place | 'sell' | null {
      const { roster, cap, sandbox } = latest.current;
      aim(e);
      marker.visible = false;
      const valid = Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1 && ray.ray.intersectPlane(ground, point);
      if (!valid) {
        ui.dataset.action = 'cancel';
        ui.querySelector('output')!.textContent = 'Hủy';
        return null;
      }
      const x = point.x,
        z = point.z;
      // Keep the figure under the pointer while the marker follows the ground.
      const held = ray.ray.at((1.08 - ray.ray.origin.y) / ray.ray.direction.y, point);
      d.model.position.set(held.x, 0.32, held.z);
      const shop = e.clientY >= d.floor;
      const hit = shop ? null : ray.intersectObjects(d.targets, false)[0]?.object;
      const other = hit && roster.find((u) => u.uid === hit.userData.dragUid);
      const sell = shop || (!other && Math.abs(x) > 5.85 && z >= -5.6);
      let dest: Place | null = other?.location ?? null;
      if (!dest && !sell && z > 4.49 && Math.abs(x) < 5.55) {
        // The top half of a standing bench unit is above its pedestal.
        const benchX = z < 5.4 ? held.x : x;
        dest = {
          kind: 'bench',
          slot: Math.min(
            BENCH_SIZE - 1,
            Math.max(
              0,
              Math.round(
                (benchX - benchSlotToWorld(0)[0]) / (benchSlotToWorld(1)[0] - benchSlotToWorld(0)[0]),
              ),
            ),
          ),
        };
      }
      if (!dest && !sell) {
        let best = Infinity;
        for (const c of cells) {
          const dist = (x - c.x) ** 2 + (z - c.z) ** 2;
          if (dist < best && dist < (c.place.kind === 'bench' ? 0.82 : 0.74) ** 2) {
            dest = c.place;
            best = dist;
          }
        }
      }
      if (latest.current.benchOnly && dest?.kind === 'board') dest = null;
      const plan = dest && movePlan(roster, d.unit.uid, dest, cap);
      const label = sell
        ? sandbox
          ? 'Xóa khỏi sân'
          : 'Bán +' + getSellValue(d.unit.heroId, d.unit.star) + ' vàng'
        : plan === 'full'
          ? 'Sân đầy · Thả lên tướng để đổi'
          : !plan
            ? 'Trả về chỗ cũ'
            : plan.other
              ? 'Đổi với ' + HERO_MAP[plan.other.heroId].name
              : dest?.kind === 'bench'
                ? 'Về hàng chờ'
                : 'Đưa lên sân';
      const action = sell ? 'sell' : !plan || plan === 'full' ? 'cancel' : 'move';
      ui.dataset.action = action;
      const tip = ui.querySelector('output')!;
      tip.textContent = label;
      tip.style.left = Math.min(innerWidth - 120, Math.max(120, e.clientX)) + 'px';
      tip.style.top = Math.max(12, e.clientY - 112) + 'px';
      if (dest && !sell) {
        const [dx, dz] = center(dest);
        marker.position.set(dx, 0.16, dz);
        marker.material.color.set(action === 'move' ? '#60ffcd' : '#ff9861');
        marker.visible = true;
      }
      return sell ? 'sell' : dest;
    }
    function move(e: PointerEvent) {
      const d = drag;
      if (!d || d.id !== e.pointerId) return;
      e.stopImmediatePropagation();
      if (!d.moving) {
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return;
        d.moving = true;
        d.model.userData.dragging = true;
        ui.hidden = false;
        ui.style.setProperty('--strip', innerHeight - d.floor + 'px');
        ui.querySelector('strong')!.textContent =
          HERO_MAP[d.unit.heroId].name +
          ' · ' +
          (latest.current.sandbox
            ? 'Thả để xóa'
            : 'Thả để bán +' + getSellValue(d.unit.heroId, d.unit.star) + ' vàng');
        document.body.classList.add('moving-unit');
      }
      locate(e, d);
    }
    function cancel() {
      const d = drag;
      if (!d) return;
      drag = null;
      if (canvas.hasPointerCapture(d.id)) canvas.releasePointerCapture(d.id);
      d.model.userData.dragging = false;
      const [x, z] = center(d.unit.location);
      d.model.position.set(x, 0, z);
      marker.visible = false;
      ui.hidden = true;
      document.body.classList.remove('moving-unit');
    }
    function up(e: PointerEvent) {
      const d = drag;
      if (!d || d.id !== e.pointerId) return;
      if (!d.moving) move(e);
      else e.stopImmediatePropagation();
      const to = d.moving ? locate(e, d) : null;
      cancel();
      if (d.moving) latest.current.onDropUnit(d.unit.uid, to);
      else latest.current.onSelectUnit(d.unit.uid);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') cancel();
    }
    function click(e: MouseEvent) {
      if (consumeClick) {
        consumeClick = false;
        e.stopImmediatePropagation();
      }
    }
    function lost(e: PointerEvent) {
      if (e.pointerId === drag?.id) cancel();
    }
    const controller = new AbortController();
    const opts = { capture: true, signal: controller.signal };
    canvas.addEventListener('pointerdown', down, opts);
    canvas.addEventListener('click', click, opts);
    window.addEventListener('pointermove', move, opts);
    window.addEventListener('pointerup', up, opts);
    window.addEventListener('pointercancel', lost, opts);
    canvas.addEventListener('lostpointercapture', lost, opts);
    window.addEventListener('blur', cancel, { signal: controller.signal });
    window.addEventListener('resize', cancel, opts);
    window.addEventListener('keydown', escape, opts);
    return () => {
      controller.abort();
      cancel();
    };
  }, [camera, gl, scene, hud, props.roster]);
  return (
    <mesh ref={ring} visible={false} rotation={[-Math.PI / 2, 0, 0]} renderOrder={100}>
      <ringGeometry args={[0.5, 0.6, 32]} />
      <meshBasicMaterial transparent opacity={0.9} depthTest={false} depthWrite={false} />
    </mesh>
  );
}
