/**
 * StoveHaloControlsUI — passive view for the big Start/Stirred button and the small Reset button.
 * Owns: two UIKit Buttons (built under this SceneObject) and their labels.
 * Exposes: setMainLabel(text), setResetVisible(on); emits onMainPressed, onResetPressed.
 * Must not: hold cooking state or decide what a press means (StoveHaloMain does).
 */
import Event from "InteractionKit.lspkg/Utils/Event"
import { Button } from "UIKit.lspkg/Scripts/Components/Button/Button"
import { addContentToElement } from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import { ElementContent } from "UIKit.lspkg/Scripts/Components/Content/ElementContent"

@component
export class StoveHaloControlsUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">StoveHaloControlsUI – big Start/Stirred button + Reset</span>')
  @ui.separator
  @ui.group_start("Settings")
  @input
  @hint("Big button width x height (cm)")
  bigButtonSize: vec2 = new vec2(12, 6)

  @input
  @hint("Big button label text size")
  @widget(new SliderWidget(20, 120, 1))
  bigTextSize: number = 64

  @input
  @hint("Reset button width x height (cm)")
  resetButtonSize: vec2 = new vec2(7, 3)

  @input
  @hint("Vertical gap between the big button and Reset (cm)")
  @widget(new SliderWidget(0, 10, 0.5))
  gapCm: number = 1.5

  @input
  @hint("Label shown before cooking starts")
  startLabel: string = "Start"
  @ui.group_end

  public readonly onMainPressed: Event<void> = new Event<void>()
  public readonly onResetPressed: Event<void> = new Event<void>()

  private mainContent: ElementContent | null = null
  private resetObj: SceneObject | null = null
  private pendingLabel: string | null = null

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => this.build())
  }

  private build() {
    const mainObj = global.scene.createSceneObject("StartStirredButton")
    mainObj.setParent(this.getSceneObject())
    const mainBtn = mainObj.createComponent(Button.getTypeName()) as Button
    mainBtn.size = new vec3(this.bigButtonSize.x, this.bigButtonSize.y, 1)
    this.mainContent = addContentToElement(mainObj, {
      text: this.pendingLabel ?? this.startLabel,
      textSize: this.bigTextSize,
      textAlignment: TextAlignment.Center
    })
    mainBtn.onTriggerUp.add(() => this.onMainPressed.invoke())

    this.resetObj = global.scene.createSceneObject("ResetButton")
    this.resetObj.setParent(this.getSceneObject())
    const y = -(this.bigButtonSize.y / 2 + this.gapCm + this.resetButtonSize.y / 2)
    this.resetObj.getTransform().setLocalPosition(new vec3(0, y, 0))
    const resetBtn = this.resetObj.createComponent(Button.getTypeName()) as Button
    resetBtn.size = new vec3(this.resetButtonSize.x, this.resetButtonSize.y, 1)
    addContentToElement(this.resetObj, {
      text: "Reset",
      textSize: 36,
      textAlignment: TextAlignment.Center
    })
    resetBtn.onTriggerUp.add(() => this.onResetPressed.invoke())
    this.resetObj.enabled = false
  }

  /** "Start" before cooking, "Stirred" while cooking. */
  public setMainLabel(text: string) {
    this.pendingLabel = text
    if (this.mainContent) this.mainContent.text = text
  }

  public setResetVisible(on: boolean) {
    if (this.resetObj) this.resetObj.enabled = on
  }
}
