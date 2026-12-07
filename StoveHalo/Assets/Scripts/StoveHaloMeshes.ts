/**
 * StoveHaloMeshes — plain MeshBuilder helpers (no scene access, no state).
 * Owns: procedural box / disk / open tube / torus geometry in centimeters.
 * Must not: create SceneObjects or hold game state.
 */

function newBuilder(): MeshBuilder {
  const mb = new MeshBuilder([
    { name: "position", components: 3 },
    { name: "normal", components: 3 }
  ])
  mb.topology = MeshTopology.Triangles
  mb.indexType = MeshIndexType.UInt16
  return mb
}

function finish(mb: MeshBuilder, verts: number[], idx: number[]): RenderMesh {
  mb.appendVerticesInterleaved(verts)
  mb.appendIndices(idx)
  mb.updateMesh()
  return mb.getMesh()
}

/** Axis-aligned box centered at (cx,cy,cz) with full size (w,h,d). */
export function boxMesh(w: number, h: number, d: number, cx = 0, cy = 0, cz = 0): RenderMesh {
  const mb = newBuilder()
  const v: number[] = []
  const idx: number[] = []
  const hx = w / 2, hy = h / 2, hz = d / 2
  const faces: number[][] = [
    // normal, u axis, v axis
    [1, 0, 0, 0, 0, -1, 0, 1, 0],
    [-1, 0, 0, 0, 0, 1, 0, 1, 0],
    [0, 1, 0, 1, 0, 0, 0, 0, -1],
    [0, -1, 0, 1, 0, 0, 0, 0, 1],
    [0, 0, 1, 1, 0, 0, 0, 1, 0],
    [0, 0, -1, -1, 0, 0, 0, 1, 0]
  ]
  let base = 0
  for (const f of faces) {
    const n = [f[0], f[1], f[2]]
    const u = [f[3], f[4], f[5]]
    const vv = [f[6], f[7], f[8]]
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    for (const c of corners) {
      const px = n[0] * hx + u[0] * c[0] * hx + vv[0] * c[1] * hx
      const py = n[1] * hy + u[1] * c[0] * hy + vv[1] * c[1] * hy
      const pz = n[2] * hz + u[2] * c[0] * hz + vv[2] * c[1] * hz
      // scale each axis by its own half-extent
      const x = (n[0] !== 0 ? n[0] * hx : (u[0] * c[0] + vv[0] * c[1]) * hx) + cx
      const y = (n[1] !== 0 ? n[1] * hy : (u[1] * c[0] + vv[1] * c[1]) * hy) + cy
      const z = (n[2] !== 0 ? n[2] * hz : (u[2] * c[0] + vv[2] * c[1]) * hz) + cz
      void px; void py; void pz
      v.push(x, y, z, n[0], n[1], n[2])
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
    base += 4
  }
  return finish(mb, v, idx)
}

/** Flat disk (or annulus when inner > 0) in the XZ plane at height y, facing +Y. */
export function diskMesh(outer: number, inner: number, y: number, seg = 48): RenderMesh {
  const mb = newBuilder()
  const v: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2
    const c = Math.cos(a), s = Math.sin(a)
    v.push(c * outer, y, s * outer, 0, 1, 0)
    v.push(c * inner, y, s * inner, 0, 1, 0)
  }
  for (let i = 0; i < seg; i++) {
    const o0 = i * 2, i0 = i * 2 + 1, o1 = i * 2 + 2, i1 = i * 2 + 3
    idx.push(o0, i0, o1, i0, i1, o1)
  }
  return finish(mb, v, idx)
}

/** Open vertical tube wall (pan side), radius r from y0 to y1. Use a two-sided material. */
export function tubeMesh(r: number, y0: number, y1: number, seg = 48): RenderMesh {
  const mb = newBuilder()
  const v: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2
    const c = Math.cos(a), s = Math.sin(a)
    v.push(c * r, y0, s * r, c, 0, s)
    v.push(c * r, y1, s * r, c, 0, s)
  }
  for (let i = 0; i < seg; i++) {
    const b0 = i * 2, t0 = i * 2 + 1, b1 = i * 2 + 2, t1 = i * 2 + 3
    idx.push(b0, t0, b1, t0, t1, b1)
  }
  return finish(mb, v, idx)
}

/** Torus lying flat in the XZ plane at height y (the stir halo). */
export function torusMesh(major: number, minor: number, y: number, seg = 64, side = 10): RenderMesh {
  const mb = newBuilder()
  const v: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2
    const ca = Math.cos(a), sa = Math.sin(a)
    for (let j = 0; j <= side; j++) {
      const b = (j / side) * Math.PI * 2
      const cb = Math.cos(b), sb = Math.sin(b)
      const rr = major + minor * cb
      v.push(ca * rr, y + minor * sb, sa * rr, ca * cb, sb, sa * cb)
    }
  }
  const row = side + 1
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < side; j++) {
      const a = i * row + j, b = (i + 1) * row + j
      idx.push(a, a + 1, b, a + 1, b + 1, b)
    }
  }
  return finish(mb, v, idx)
}
