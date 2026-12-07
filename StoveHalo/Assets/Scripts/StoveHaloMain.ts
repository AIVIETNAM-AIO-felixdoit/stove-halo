/**
 * StoveHaloMain — orchestrator + single owner of the stir-timer state.
 * Owns: the stand-in stove/pan visuals (MeshBuilder, under `stoveRoot`), the stir ring, the timer
 *       state machine (Idle -> Waiting -> StirNow -> Burning), blink and chime.
 * Expects @inputs: stoveRoot (authored stand-in root at stovetop center), controls + status UI modules,
 *       baseMaterial (an Unlit material, cloned per part), chime (AudioTrackAsset).
 * Must not: author UI text or buttons (the *UI.ts modules do).
 */
import { StoveHaloControlsUI } from "./StoveHaloControlsUI"
import { StoveHaloStatusUI } from "./StoveHaloStatusUI"
import { boxMesh, diskMesh, torusMesh, tubeMesh } from "./StoveHaloMeshes"

enum Phase { Idle, Waiting, StirNow, Burning }

@component
export class StoveHaloMain extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">StoveHaloMain – stove stand-in + stir timer</span>')
  @ui.separator
  @ui.group_start("References")
  @input
  @hint("Authored stand-in root; its origin is the stovetop center")
  stoveRoot!: SceneObject

  @input
  @allowUndefined
  @hint("Big Start/Stirred + Reset button module")
  controls: StoveHaloControlsUI

  @input
  @allowUndefined
  @hint("Status text module above the ring")
  status: StoveHaloStatusUI

  @input
  @hint("Unlit material, cloned for every stand-in part")
  baseMaterial!: Material

  @input
  @allowUndefined
  @hint("Short chime played when the ring turns red")
  chime: AudioTrackAsset
  @ui.group_end
  @ui.separator
  @ui.group_start("Settings")
  @input
  @hint("Seconds between stirs (brief default 30 s; lower it for a quick demo)")
  @widget(new SliderWidget(3, 120, 1))
  stirIntervalSec: number = 30

  @input
  @hint("Extra seconds after 'Stir now!' before it counts as burning")
  @widget(new SliderWidget(2, 60, 1))
  burnGraceSec: number = 10

  @input
  @hint("Blink period while 'Stir now!' (s)")
  @widget(new SliderWidget(0.1, 2, 0.05))
  slowBlinkSec: number = 0.6

  @input
  @hint("Blink period while 'Burning!' (s)")
  @widget(new SliderWidget(0.05, 1, 0.05))
  fastBlinkSec: number = 0.16

  @input
  @hint("Pan diameter (cm)")
  @widget(new SliderWidget(18, 40, 1))
  panDiameterCm: number = 28

  @input
  @hint("Ring height above the food (cm)")
  @widget(new SliderWidget(0, 8, 0.5))
  ringAboveFoodCm: number = 2

  @input("vec4", "{0.25, 1.0, 0.45, 1}")
  @hint("Calm ring color (dim green)")
  @widget(new ColorWidget())
  calmColor: vec4 = new vec4(0.25, 1.0, 0.45, 1)

  @input("vec4", "{1.0, 0.2, 0.15, 1}")
  @hint("Stir-now ring color (red)")
  @widget(new ColorWidget())
  alertColor: vec4 = new vec4(1.0, 0.2, 0.15, 1)

  @input
  @hint("Chime volume")
  @widget(new SliderWidget(0, 1, 0.05))
  chimeVolume: number = 0.9
  @ui.group_end

  private phase: Phase = Phase.Idle
  private remaining = 0
  private overdue = 0
  private blinkClock = 0
  private ringObj: SceneObject | null = null
  private ringPass: Pass | null = null
  private audio: AudioComponent | null = null
  private lastShownSec = -1

  onAwake() {
    this.buildStandIn()
    if (this.chime) {
      this.audio = this.getSceneObject().createComponent("Component.AudioComponent") as AudioComponent
      this.audio.audioTrack = this.chime
      this.audio.volume = this.chimeVolume
      try { this.audio.playbackMode = Audio.PlaybackMode.LowLatency } catch (e) { /* editor */ }
    }
    this.createEvent("OnStartEvent").bind(() => this.onStart())
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  private onStart() {
    if (!this.controls) this.controls = this.findComp(StoveHaloControlsUI.getTypeName()) as StoveHaloControlsUI
    if (!this.status) this.status = this.findComp(StoveHaloStatusUI.getTypeName()) as StoveHaloStatusUI
    if (!this.controls || !this.status) {
      print("[StoveHalo] ERROR: controls/status UI module not found")
      return
    }
    this.controls.onMainPressed.add(() => this.onMain())
    this.controls.onResetPressed.add(() => this.reset())
    this.reset()
  }

  // ---- state machine ----
  private onMain() {
    if (this.phase === Phase.Idle) {
      print("[StoveHalo] Start pressed")
    } else {
      print("[StoveHalo] Stirred pressed")
    }
    this.startWaiting()
    this.controls.setMainLabel("Stirred")
    this.controls.setResetVisible(true)
  }

  private startWaiting() {
    this.phase = Phase.Waiting
    this.remaining = this.stirIntervalSec
    this.lastShownSec = -1
    this.setRing(true, this.calmColor)
    this.showCountdown()
    print("[StoveHalo] state=Waiting")
  }

  private reset() {
    this.phase = Phase.Idle
    this.setRing(false, this.calmColor)
    this.status.hide()
    this.controls.setMainLabel("Start")
    this.controls.setResetVisible(false)
    print("[StoveHalo] state=Idle")
  }

  private onUpdate() {
    const dt = getDeltaTime()
    if (this.phase === Phase.Waiting) {
      this.remaining -= dt
      if (this.remaining <= 0) {
        this.phase = Phase.StirNow
        this.overdue = 0
        this.blinkClock = 0
        this.status.setStatus("Stir now!", this.alertColor)
        this.setRing(true, this.alertColor)
        if (this.audio) this.audio.play(1)
        print("[StoveHalo] state=StirNow")
      } else {
        this.showCountdown()
      }
    } else if (this.phase === Phase.StirNow || this.phase === Phase.Burning) {
      this.overdue += dt
      if (this.phase === Phase.StirNow && this.overdue >= this.burnGraceSec) {
        this.phase = Phase.Burning
        this.status.setStatus("Burning!", this.alertColor)
        print("[StoveHalo] state=Burning")
      }
      const period = this.phase === Phase.Burning ? this.fastBlinkSec : this.slowBlinkSec
      this.blinkClock += dt
      const on = (this.blinkClock % period) < period * 0.5
      if (this.ringObj) this.ringObj.enabled = on
    }
  }

  private showCountdown() {
    const s = Math.max(1, Math.ceil(this.remaining))
    if (s !== this.lastShownSec) {
      this.lastShownSec = s
      this.status.setStatus("Stir in " + s + "s")
    }
  }

  private setRing(visible: boolean, color: vec4) {
    if (this.ringPass) this.ringPass.baseColor = color
    if (this.ringObj) this.ringObj.enabled = visible
  }

  // ---- stand-in visuals (obvious virtual stove + pan) ----
  private part(name: string, mesh: RenderMesh, color: vec4): SceneObject {
    const obj = global.scene.createSceneObject(name)
    obj.setParent(this.stoveRoot)
    const rmv = obj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    rmv.mesh = mesh
    const mat = this.baseMaterial.clone()
    mat.mainPass.baseColor = color
    try { mat.mainPass.twoSided = true } catch (e) { /* ignore */ }
    rmv.mainMaterial = mat
    return obj
  }

  private buildStandIn() {
    const r = this.panDiameterCm / 2
    // stove body: light steel top + front, stovetop surface at y = 0
    this.part("StoveBody", boxMesh(56, 10, 46, 0, -5, 0), new vec4(0.55, 0.6, 0.68, 1))
    this.part("StoveFrontPanel", boxMesh(56, 4, 0.6, 0, -6, 23.3), new vec4(0.85, 0.88, 0.92, 1))
    for (let i = -1; i <= 1; i += 2) {
      const knob = this.part("Knob", boxMesh(3, 3, 1.2, i * 18, -6, 24), new vec4(1, 0.95, 0.8, 1))
      void knob
    }
    // burner glow under the pan
    this.part("Burner", diskMesh(r * 0.85, r * 0.6, 0.1), new vec4(1.0, 0.55, 0.15, 1))
    // pan
    const panBottom = 0.6, panTop = 6
    this.part("PanBottom", diskMesh(r, 0, panBottom), new vec4(0.6, 0.62, 0.66, 1))
    this.part("PanWall", tubeMesh(r, panBottom, panTop), new vec4(0.82, 0.84, 0.88, 1))
    this.part("PanRim", torusMesh(r, 0.35, panTop), new vec4(0.95, 0.96, 1, 1))
    const foodY = 3.2
    this.part("Noodles", diskMesh(r - 0.4, 0, foodY), new vec4(0.98, 0.82, 0.45, 1))
    this.part("PanHandle", boxMesh(18, 1.6, 3, -(r + 9), panTop - 1.5, 0), new vec4(0.75, 0.55, 0.35, 1))
    // stir ring: flat halo just above the rim, same diameter as the pan
    const ringY = Math.max(foodY + this.ringAboveFoodCm, panTop + 0.8)
    this.ringObj = this.part("StirRing", torusMesh(r, 0.9, ringY), this.calmColor)
    this.ringPass = (this.ringObj.getComponent("Component.RenderMeshVisual") as RenderMeshVisual).mainMaterial.mainPass
    this.ringObj.enabled = false
  }

  private findComp(typeName: string): any {
    const count = global.scene.getRootObjectsCount()
    for (let i = 0; i < count; i++) {
      const found = this.searchIn(global.scene.getRootObject(i), typeName)
      if (found) return found
    }
    return null
  }

  private searchIn(obj: SceneObject, typeName: string): any {
    const c = obj.getComponent(typeName as any)
    if (c) return c
    for (let i = 0; i < obj.getChildrenCount(); i++) {
      const f = this.searchIn(obj.getChild(i), typeName)
      if (f) return f
    }
    return null
  }
}
