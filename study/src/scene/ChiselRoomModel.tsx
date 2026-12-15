import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { CanvasTexture, Color, Group, LinearFilter, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, type Object3D, type Texture } from "three";
import { Hotspot } from "../interaction/Hotspot";
import { readingCategories } from "../data/reading";
import { layout } from "./layout";
import {
  disposeSurfaceMaps,
  makeFabric,
  makePlaster,
  makeSatinMetal,
  makeWood,
  type SurfaceMaps,
} from "./textures";
import { cloneChiselMaterials, eachChiselMaterial, FOUR_HEARTS_ROOM_MODEL } from "./chiselModelNodes";

const SHELF_ROOT = "SHELF_interaction_root";

function applyChiselSurfaceTreatment(root: Object3D, surfaces: RoomSurfaces) {
  eachChiselMaterial(root, (material) => {
    if (!(material instanceof MeshStandardMaterial)) return;
    const name = material.name.toLowerCase();
    let maps: SurfaceMaps;
    let roughness: number;
    let metalness = 0;
    let normalStrength: number;

    if (name.includes("plaster") || name.includes("chalk")) {
      maps = surfaces.plaster;
      roughness = 0.94;
      normalStrength = 0.12;
    } else if (name.includes("oak")) {
      maps = surfaces.oak;
      roughness = 0.74;
      normalStrength = 0.32;
    } else if (name.includes("fabric")) {
      maps = surfaces.fabric;
      roughness = 0.98;
      normalStrength = 0.08;
    } else if (name.includes("graphite")) {
      maps = surfaces.graphite;
      roughness = 0.76;
      metalness = 0.72;
      normalStrength = 0.12;
    } else return;

    // The horizontal floor and rug catch both the sun and the overhead softbox.
    // Keep their highlights below clipping without darkening the plaster walls.
    material.color.set("#ffffff");
    if (name.includes("chalk")) material.color.set("#cdd2dc");
    if (name.includes("fabric")) material.color.set("#e5e7ed");
    material.map = maps.map;
    material.bumpMap = null;
    material.normalMap = maps.normalMap ?? null;
    material.normalScale.set(normalStrength, normalStrength);
    material.roughnessMap = maps.roughnessMap ?? null;
    material.metalnessMap = maps.metalnessMap ?? null;
    material.roughness = roughness;
    material.metalness = metalness;
    material.needsUpdate = true;
  });
}

type RoomSurfaces = ReturnType<typeof createRoomSurfaces>;

function createRoomSurfaces() {
  return {
    plaster: makePlaster("#f1f0e9", [2.5, 1.5]),
    oak: makeWood("#d4b38b", "#98704a", [1.6, 2]),
    fabric: makeFabric("#eee9df", [2.3, 2.3]),
    graphite: makeSatinMetal("#3e4a4d", [1.5, 1.5]),
  };
}

function createRoomParts(source: Group, surfaces: RoomSurfaces) {
  const scene = source.clone(true);
  const shell = new Group();
  shell.name = "chisel-room-envelope";

  for (const child of [...scene.children]) {
    const isWindowSill = child.name === "ARCH_window_sill";
    const isArchitecture = child.name.startsWith("ARCH_") && !isWindowSill;
    const isDesk = child.name.startsWith("HERO_");
    const isRug = child.name === "ENV_rug";

    if (isArchitecture || isDesk || isRug) shell.add(child);
  }

  const shelf = scene.getObjectByName(SHELF_ROOT)?.clone(true);
  if (!shelf) throw new Error(`Chisel room model is missing ${SHELF_ROOT}`);

  const shellWithMaterials = cloneChiselMaterials(shell);
  const shelfWithMaterials = cloneChiselMaterials(shelf);
  applyChiselSurfaceTreatment(shellWithMaterials, surfaces);
  applyChiselSurfaceTreatment(shelfWithMaterials, surfaces);
  const spineTextures = applyBookSpines(shelfWithMaterials);

  return { shell: shellWithMaterials, shelf: shelfWithMaterials, spineTextures };
}

function makeBookSpineTexture(title: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is unavailable for book-spine labels.");
  const base = new CanvasTexture(canvas);
  const gradient = ctx.createLinearGradient(0, 0, 128, 0);
  gradient.addColorStop(0, "#00000018");
  gradient.addColorStop(0.2, color);
  gradient.addColorStop(0.72, color);
  gradient.addColorStop(1, "#00000024");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 512);
  ctx.fillStyle = "rgba(255,255,255,.12)";
  ctx.fillRect(13, 0, 2, 512);
  ctx.fillStyle = "rgba(35,28,22,.12)";
  ctx.fillRect(114, 0, 2, 512);
  ctx.fillStyle = "rgba(43,47,43,.84)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "600 29px 'Songti SC', 'Noto Serif CJK SC', serif";
  const glyphs = [...title].slice(0, 10);
  const step = Math.min(43, 440 / Math.max(glyphs.length, 1));
  const startY = (512 - step * glyphs.length) / 2 + step / 2;
  glyphs.forEach((glyph, index) => ctx.fillText(glyph, 64, startY + index * step));
  base.needsUpdate = true;
  base.colorSpace = SRGBColorSpace;
  base.anisotropy = 8;
  base.magFilter = LinearFilter;
  return base;
}

function applyBookSpines(shelf: Object3D): Texture[] {
  const textures: Texture[] = [];
  readingCategories.forEach((category, row) => {
    // A little warm grey keeps the clover inks grounded in the wood and lighting.
    const bookColor = new Color(category.color).lerp(new Color("#777970"), 0.24);
    for (let index = 0; index < 12; index++) {
      const book = shelf.getObjectByName(`SHELF_book_${String(row).padStart(2, "0")}_${String(index).padStart(2, "0")}`);
      if (!(book instanceof Mesh)) continue;
      const materials = Array.isArray(book.material) ? book.material : [book.material];
      materials.forEach((material) => {
        if (material instanceof MeshStandardMaterial) {
          material.color.copy(bookColor);
          material.roughness = 0.86;
          material.metalness = 0;
        }
      });

      const title = category.books[index]?.spineLabel;
      if (!title) continue;
      const map = makeBookSpineTexture(title, `#${bookColor.getHexString()}`);
      textures.push(map);
      const label = new Mesh(
        new PlaneGeometry(0.052, 0.19),
        new MeshStandardMaterial({ map, roughness: 0.78, metalness: 0 }),
      );
      label.name = "SHELF_book_spine_label";
      label.position.set(0, 0, 0.0906);
      label.castShadow = false;
      label.receiveShadow = false;
      label.userData.generatedSpineLabel = true;
      book.add(label);
    }
  });
  return textures;
}

/**
 * Provides the shared room envelope and shelf. Individual named prop meshes
 * are mounted beside their React content layers by their existing components.
 */
export function ChiselRoomModel() {
  const { scene } = useGLTF(FOUR_HEARTS_ROOM_MODEL);
  const surfaces = useMemo(createRoomSurfaces, []);
  const { shell, shelf, spineTextures } = useMemo(() => createRoomParts(scene, surfaces), [scene, surfaces]);

  useEffect(() => () => {
    eachChiselMaterial(shell, (material) => material.dispose());
    eachChiselMaterial(shelf, (material) => material.dispose());
    shelf.traverse((object) => {
      if (object instanceof Mesh && object.userData.generatedSpineLabel) object.geometry.dispose();
    });
    spineTextures.forEach((texture) => texture.dispose());
    Object.values(surfaces).forEach(disposeSurfaceMaps);
  }, [shell, shelf, spineTextures, surfaces]);

  return (
    <>
      <primitive object={shell} dispose={null} />
      <Hotspot id="shelf" labelAt={[layout.shelf.pos[0] + 0.3, 1.15, layout.shelf.pos[2]]}>
        <primitive object={shelf} dispose={null} />
      </Hotspot>
    </>
  );
}
