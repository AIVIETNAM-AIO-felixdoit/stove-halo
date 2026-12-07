/**
 * StoveHaloStatusUI — passive view for the small status line above the stir ring.
 * Owns: one Component.Text ("Stir in Ns" / "Stir now!" / "Burning!").
 * Exposes: setStatus(text, color), hide(). Must not hold timer state.
 */
@component
export class StoveHaloStatusUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">StoveHaloStatusUI – status text above the ring</span>')
  @ui.separator
  @ui.group_start("Settings")
  @input
  @hint("Text size of the status line")
  @widget(new SliderWidget(20, 200, 1))
  textSize: number = 90

  @input("vec4", "{1, 1, 1, 1}")
  @hint("Default (light) text color - keep light, the display is additive")
  @widget(new ColorWidget())
  textColor: vec4 = new vec4(1, 1, 1, 1)
  @ui.group_end

  private text: Text | null = null

  onAwake() {
    const obj = global.scene.createSceneObject("StatusText")
    obj.setParent(this.getSceneObject())
    this.text = obj.createComponent("Component.Text") as Text
    this.text.size = this.textSize
    this.text.horizontalAlignment = HorizontalAlignment.Center
    this.text.verticalAlignment = VerticalAlignment.Center
    this.text.depthTest = true
    this.text.textFill.color = this.textColor
    this.text.text = ""
    this.getSceneObject().enabled = false
  }

  public setStatus(msg: string, color?: vec4) {
    if (!this.text) return
    this.text.text = msg
    this.text.textFill.color = color ?? this.textColor
    this.getSceneObject().enabled = true
  }

  public hide() {
    this.getSceneObject().enabled = false
  }
}
