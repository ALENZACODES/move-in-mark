import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"

type FixtureKind =
  | "smoke" | "co" | "lock" | "window"
  | "kitchentap" | "bathroomtap" | "outlet" | "damage"

interface FixtureConfig {
  kind: FixtureKind
  title: string
  prompt: string
  reasons: [string, string, string]
  isAlarm: boolean
  azimuthDeg: number
  radiusCm: number
  heightCm: number
  meshIdx: number
  size: vec3
}

const FIXTURES: FixtureConfig[] = [
  { kind: "smoke",       title: "Smoke alarm",       prompt: "Smoke alarm: press its test button",   reasons: ["No sound", "Missing", "Weak or chirping"], isAlarm: true,  azimuthDeg: 0,   radiusCm: 100, heightCm: 240, meshIdx: 3, size: new vec3(12, 2, 12) },
  { kind: "co",          title: "CO alarm",          prompt: "CO alarm: press its test button",      reasons: ["No sound", "Missing", "Weak or chirping"], isAlarm: true,  azimuthDeg: 45,  radiusCm: 180, heightCm: 150, meshIdx: 0, size: new vec3(10, 8, 4) },
  { kind: "lock",        title: "Entry door lock",   prompt: "Entry door lock: turn and check",      reasons: ["Doesn't latch", "Key sticks", "Deadbolt broken"], isAlarm: false, azimuthDeg: 90,  radiusCm: 180, heightCm: 100, meshIdx: 0, size: new vec3(8, 5, 5) },
  { kind: "window",      title: "Window",            prompt: "Window: open, close, lock",             reasons: ["Won't open", "Won't lock", "Cracked"], isAlarm: false, azimuthDeg: 135, radiusCm: 180, heightCm: 120, meshIdx: 0, size: new vec3(40, 50, 2) },
  { kind: "kitchentap",  title: "Kitchen tap",       prompt: "Kitchen tap: hot, cold, pressure",      reasons: ["No hot water", "Leaks", "Low pressure"], isAlarm: false, azimuthDeg: 180, radiusCm: 180, heightCm: 90,  meshIdx: 2, size: new vec3(5, 12, 5) },
  { kind: "bathroomtap", title: "Bathroom tap",      prompt: "Bathroom tap: hot, cold, pressure",     reasons: ["No hot water", "Leaks", "Low pressure"], isAlarm: false, azimuthDeg: 225, radiusCm: 180, heightCm: 90,  meshIdx: 2, size: new vec3(5, 12, 5) },
  { kind: "outlet",      title: "Electrical outlet", prompt: "Outlet: test with a device",            reasons: ["No power", "Loose", "Scorched"], isAlarm: false, azimuthDeg: 270, radiusCm: 180, heightCm: 30,  meshIdx: 5, size: new vec3(8, 10, 1) },
  { kind: "damage",      title: "Walls and floors",  prompt: "Walls and floors: look for damage",     reasons: ["Hole or dent", "Stain", "Water damage"], isAlarm: false, azimuthDeg: 315, radiusCm: 180, heightCm: 40,  meshIdx: 5, size: new vec3(25, 20, 1) },
]

const TORONTO_LINE = "Toronto: landlords must keep smoke and\nCO alarms working. Tell your landlord,\nor call 311. Source: toronto.ca"

type FlowState = "idle" | "awaiting_tap" | "awaiting_works_problem" | "awaiting_reason" | "advancing" | "report"

interface Checkpoint {
  cfg: FixtureConfig
  root: SceneObject
  interactable: Interactable
  glowRing: SceneObject
  label: SceneObject
  labelText: Text3D
  pinGreen: SceneObject
  pinRed: SceneObject
  miniDotGreen: SceneObject
  miniDotRed: SceneObject
  worldPos: vec3
}

interface ButtonHandle {
  root: SceneObject
  interactable: Interactable
}

@component
export class MoveInMark extends BaseScriptComponent {
  // Primitive meshes: [box, sphere, cylinder, disc, torus, plane]
  @input boxMesh: RenderMesh
  @input sphereMesh: RenderMesh
  @input cylinderMesh: RenderMesh
  @input discMesh: RenderMesh
  @input torusMesh: RenderMesh
  @input planeMesh: RenderMesh

  // Shared materials (Unlit for additive display legibility)
  @input whiteMat: Material
  @input navyMat: Material
  @input redMat: Material
  @input greenMat: Material
  @input greyMat: Material

  // Optional default font (uses project default if null)
  @input @allowUndefined uiFont: Font

  // Runtime
  private checkpoints: Checkpoint[] = []
  private state: FlowState = "idle"
  private currentIndex: number = -1
  private results: (null | { ok: boolean; reason?: string })[] = []
  private wired: boolean = false

  private startCard!: SceneObject
  private startButton!: ButtonHandle
  private worksProblemCard!: SceneObject
  private worksProblemLabel!: Text3D
  private worksButton!: ButtonHandle
  private problemButton!: ButtonHandle
  private reasonsCard!: SceneObject
  private reasonsHeader!: Text3D
  private reasonButtons: ButtonHandle[] = []
  private reasonTexts: Text3D[] = []
  private torontoText!: Text3D
  private floorChevron!: SceneObject
  private reportTable!: SceneObject
  private reportText!: Text3D
  private startOverButton!: ButtonHandle

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    this.buildScene()
    this.resetFlow()
  }

  // --------------- scene construction ---------------
  private buildScene(): void {
    const root = this.sceneObject

    // 8 fixtures in a ring
    for (let i = 0; i < FIXTURES.length; i++) {
      this.checkpoints.push(this.makeCheckpoint(root, FIXTURES[i], i))
    }

    // Start card (~40 × 25 cm) — 1 m in front, a little below eye line
    this.startCard = this.makeCard(root, "StartCard", new vec3(0, -10, -100), 40, 25, [
      { text: "Move-In Mark", size: 200, y: 7,  color: this.navyMat },
      { text: "8 checks",     size: 110, y: -1, color: this.navyMat },
    ])
    this.startButton = this.makeButton(this.startCard, "StartButton", "Start", new vec3(0, -9, 1.0), new vec3(22, 6, 1), this.navyMat, this.whiteMat, 150)

    // Works / Problem card (~30 × 15 cm) — created hidden, repositioned when shown
    this.worksProblemCard = this.makeCard(root, "WorksProblemCard", new vec3(0, 130, -80), 32, 16, [])
    this.worksProblemLabel = this.addText(this.worksProblemCard, "WPLabel", "", new vec3(0, 5, 1.0), 110, this.navyMat)
    this.worksButton = this.makeButton(this.worksProblemCard, "WorksButton", "Works", new vec3(-7.5, -3, 1.0), new vec3(13, 6, 1), this.navyMat, this.whiteMat, 140)
    this.problemButton = this.makeButton(this.worksProblemCard, "ProblemButton", "Problem", new vec3(7.5, -3, 1.0), new vec3(13, 6, 1), this.redMat, this.whiteMat, 125)

    // Reasons card (~32 × 26 cm) — header, 3 buttons, Toronto line all fit
    this.reasonsCard = this.makeCard(root, "ReasonsCard", new vec3(0, 130, -80), 32, 26, [])
    this.reasonsHeader = this.addText(this.reasonsCard, "ReasonsHeader", "", new vec3(0, 10.5, 1.0), 110, this.navyMat)
    for (let i = 0; i < 3; i++) {
      const y = 4.5 - i * 4.5
      const btn = this.makeButton(this.reasonsCard, `Reason${i + 1}Button`, "", new vec3(0, y, 1.0), new vec3(28, 4, 1), this.redMat, this.whiteMat, 85)
      this.reasonButtons.push(btn)
      const t = this.findDescendant(btn.root, "Label") as SceneObject
      this.reasonTexts.push(t.getComponent("Component.Text3D") as Text3D)
    }
    this.torontoText = this.addText(this.reasonsCard, "TorontoLine", "", new vec3(0, -10, 1.0), 55, this.navyMat)

    // Floor chevron
    this.floorChevron = global.scene.createSceneObject("FloorChevron")
    this.floorChevron.setParent(root)
    const chevVisual = this.floorChevron.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    chevVisual.mesh = this.planeMesh
    chevVisual.clearMaterials(); chevVisual.addMaterial(this.navyMat)
    this.floorChevron.getTransform().setLocalPosition(new vec3(0, -140, -80))
    this.floorChevron.getTransform().setLocalRotation(quat.fromEulerAngles(-Math.PI / 2, 0, 0))
    this.floorChevron.getTransform().setLocalScale(new vec3(0.15, 0.15, 0.15))

    // Report table + panel (~45 × 30 cm panel)
    this.reportTable = global.scene.createSceneObject("ReportTable")
    this.reportTable.setParent(root)
    this.reportTable.getTransform().setLocalPosition(new vec3(0, -35, -100))

    const base = this.makeMesh(this.reportTable, "TableBase", this.boxMesh, this.greyMat, new vec3(0, -22, 0), new vec3(40, 44, 30))
    const top = this.makeMesh(this.reportTable, "TableTop", this.boxMesh, this.whiteMat, new vec3(0, 1, 0), new vec3(50, 1.5, 35))

    // Mini room floor (laid flat on table top)
    const miniFloor = this.makeMesh(this.reportTable, "MiniFloor", this.planeMesh, this.whiteMat, new vec3(0, 2.2, -2), new vec3(0.3, 1, 0.3))
    miniFloor.getTransform().setLocalRotation(quat.fromEulerAngles(-Math.PI / 2, 0, 0))

    // Mini dots, 8 around table center at same angles as fixtures but on tabletop
    for (let i = 0; i < FIXTURES.length; i++) {
      const cfg = FIXTURES[i]
      const rad = cfg.azimuthDeg * Math.PI / 180
      const dx = Math.sin(rad) * 9
      const dz = -Math.cos(rad) * 9
      const dotPos = new vec3(dx, 3.5, -2 + dz)
      this.checkpoints[i].miniDotGreen = this.makeMesh(this.reportTable, `MiniDotGreen_${i + 1}`, this.sphereMesh, this.greenMat, dotPos, new vec3(2, 2, 2))
      this.checkpoints[i].miniDotRed = this.makeMesh(this.reportTable, `MiniDotRed_${i + 1}`, this.sphereMesh, this.redMat, dotPos, new vec3(2, 2, 2))
      this.checkpoints[i].miniDotGreen.enabled = false
      this.checkpoints[i].miniDotRed.enabled = false
    }

    // Report panel wrapper (unit scale) so Text3D / buttons don't inherit the panel's visual scale.
    const panel = global.scene.createSceneObject("ReportPanel")
    panel.setParent(this.reportTable)
    panel.getTransform().setLocalPosition(new vec3(0, 18, -14))
    panel.getTransform().setLocalRotation(quat.fromEulerAngles(-0.22, 0, 0))
    this.makeMesh(panel, "PanelBg", this.boxMesh, this.whiteMat, new vec3(0, 0, 0), new vec3(46, 32, 1))
    this.reportText = this.addText(panel, "ReportText", "Move-In Report", new vec3(0, 8, 1.0), 110, this.navyMat)
    this.startOverButton = this.makeButton(panel, "StartOverButton", "Start over", new vec3(0, -12, 1.0), new vec3(22, 5, 1), this.navyMat, this.whiteMat, 120)
  }

  private makeCheckpoint(parent: SceneObject, cfg: FixtureConfig, idx: number): Checkpoint {
    const root = global.scene.createSceneObject(`Fixture_${idx + 1}_${cfg.kind}`)
    root.setParent(parent)

    const rad = cfg.azimuthDeg * Math.PI / 180
    const x = Math.sin(rad) * cfg.radiusCm
    const z = -Math.cos(rad) * cfg.radiusCm
    const y = cfg.heightCm - 160 // camera at 160cm nominal eye height
    root.getTransform().setLocalPosition(new vec3(x, y, z))
    root.getTransform().setLocalRotation(quat.fromEulerAngles(0, rad + Math.PI, 0))
    root.getTransform().setLocalScale(new vec3(1, 1, 1))

    // Collider + Interactable ON the root (identity scale → shape size is in cm directly)
    const col = root.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createBoxShape()
    const padX = Math.max(cfg.size.x * 1.2, 15)
    const padY = Math.max(cfg.size.y * 1.2, 15)
    const padZ = Math.max(cfg.size.z * 1.2, 15)
    shape.size = new vec3(padX, padY, padZ)
    col.shape = shape

    const interactable = root.createComponent(Interactable.getTypeName()) as Interactable

    // Mesh (child, carries the per-primitive scale)
    const meshAsset = [this.boxMesh, this.sphereMesh, this.cylinderMesh, this.discMesh, this.torusMesh, this.planeMesh][cfg.meshIdx]
    const meshObj = global.scene.createSceneObject("Mesh")
    meshObj.setParent(root)
    const visual = meshObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    visual.mesh = meshAsset
    visual.clearMaterials(); visual.addMaterial(this.whiteMat)
    meshObj.getTransform().setLocalScale(cfg.size)

    // Glow ring — world-sized torus bigger than the fixture
    const maxDim = Math.max(cfg.size.x, cfg.size.y, cfg.size.z, 10)
    const ringPlanar = maxDim * 1.6
    const glowRing = this.makeMesh(root, "GlowRing", this.torusMesh, this.navyMat, new vec3(0, 0, 0), new vec3(ringPlanar, maxDim * 0.3, ringPlanar))
    glowRing.enabled = false

    // Label — Text3D floating above the fixture
    const label = global.scene.createSceneObject("FixtureLabel")
    label.setParent(root)
    label.getTransform().setLocalPosition(new vec3(0, Math.max(10, cfg.size.y * 0.7 + 10), 1))
    const labelText = this.addTextDirect(label, "", 28, this.whiteMat)
    label.enabled = false

    // Pins — small discs in front of the fixture
    const pinZ = cfg.size.z * 0.5 + 2
    const pinSize = new vec3(8, 1, 8)
    const pinGreen = this.makeMesh(root, "PinGreen", this.discMesh, this.greenMat, new vec3(0, 0, pinZ), pinSize)
    pinGreen.enabled = false
    const pinRed = this.makeMesh(root, "PinRed", this.discMesh, this.redMat, new vec3(0, 0, pinZ), pinSize)
    pinRed.enabled = false

    return {
      cfg,
      root,
      interactable,
      glowRing,
      label,
      labelText,
      pinGreen,
      pinRed,
      miniDotGreen: null as unknown as SceneObject,
      miniDotRed: null as unknown as SceneObject,
      worldPos: root.getTransform().getWorldPosition(),
    }
  }

  private makeMesh(parent: SceneObject, name: string, mesh: RenderMesh, mat: Material, pos: vec3, scale: vec3): SceneObject {
    const obj = global.scene.createSceneObject(name)
    obj.setParent(parent)
    const v = obj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    v.mesh = mesh
    v.clearMaterials(); v.addMaterial(mat)
    obj.getTransform().setLocalPosition(pos)
    obj.getTransform().setLocalScale(scale)
    return obj
  }

  private makeCard(parent: SceneObject, name: string, pos: vec3, widthCm: number, heightCm: number, texts: { text: string; size: number; y: number; color: Material }[]): SceneObject {
    const card = global.scene.createSceneObject(name)
    card.setParent(parent)
    card.getTransform().setLocalPosition(pos)
    // Card background panel
    this.makeMesh(card, "CardBg", this.boxMesh, this.whiteMat, new vec3(0, 0, 0), new vec3(widthCm, heightCm, 0.5))
    // Face the user
    card.getTransform().setLocalRotation(quat.quatIdentity())
    for (const t of texts) {
      this.addText(card, `T_${t.y}`, t.text, new vec3(0, t.y, 0.5), t.size, t.color)
    }
    return card
  }

  private addText(parent: SceneObject, name: string, text: string, pos: vec3, size: number, mat: Material): Text3D {
    const obj = global.scene.createSceneObject(name)
    obj.setParent(parent)
    obj.getTransform().setLocalPosition(pos)
    return this.addTextDirect(obj, text, size, mat)
  }

  private addTextDirect(obj: SceneObject, text: string, size: number, mat: Material): Text3D {
    const t = obj.createComponent("Component.Text3D") as Text3D
    t.text = text
    t.size = size
    // Flat-ish extruded letters so the unlit tint reads cleanly on cards.
    t.extrusionDepth = 0.02
    t.clearMaterials()
    t.addMaterial(mat)
    if (this.uiFont) t.fontSource = this.uiFont
    return t
  }

  private makeButton(parent: SceneObject, name: string, label: string, pos: vec3, size: vec3, bgMat: Material, textMat: Material, textSize: number): ButtonHandle {
    const root = global.scene.createSceneObject(name)
    root.setParent(parent)
    root.getTransform().setLocalPosition(pos)
    root.getTransform().setLocalScale(new vec3(1, 1, 1))

    // Background box sized via mesh scale
    const bg = this.makeMesh(root, "Bg", this.boxMesh, bgMat, new vec3(0, 0, 0), size)

    // Label text child
    const labelObj = global.scene.createSceneObject("Label")
    labelObj.setParent(root)
    labelObj.getTransform().setLocalPosition(new vec3(0, 0, size.z * 0.6 + 0.2))
    this.addTextDirect(labelObj, label, textSize, textMat)

    // Collider + Interactable on root
    const col = root.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createBoxShape()
    shape.size = new vec3(size.x * 1.1, size.y * 1.1, Math.max(size.z, 2) * 2)
    col.shape = shape

    const interactable = root.createComponent(Interactable.getTypeName()) as Interactable

    return { root, interactable }
  }

  private findDescendant(root: SceneObject, name: string): SceneObject | null {
    if (root.name === name) return root
    const n = root.getChildrenCount()
    for (let i = 0; i < n; i++) {
      const got = this.findDescendant(root.getChild(i), name)
      if (got) return got
    }
    return null
  }

  // --------------- flow ---------------
  private resetFlow(): void {
    this.state = "idle"
    this.currentIndex = -1
    this.results = new Array(FIXTURES.length).fill(null)

    this.startCard.enabled = true
    this.worksProblemCard.enabled = false
    this.reasonsCard.enabled = false
    this.reportTable.enabled = false
    this.floorChevron.enabled = false

    for (const cp of this.checkpoints) {
      cp.root.enabled = false
      cp.glowRing.enabled = false
      cp.label.enabled = false
      cp.pinGreen.enabled = false
      cp.pinRed.enabled = false
      cp.miniDotGreen.enabled = false
      cp.miniDotRed.enabled = false
    }

    // Wire buttons every reset so repeated runs don't re-bind
    if (!this.wired) {
      this.wireButtons()
      this.wired = true
    }
  }

  private wireButtons(): void {
    this.startButton.interactable.onTriggerEnd.add(() => this.onStartPressed())
    this.worksButton.interactable.onTriggerEnd.add(() => this.onWorksPressed())
    this.problemButton.interactable.onTriggerEnd.add(() => this.onProblemPressed())
    for (let i = 0; i < this.reasonButtons.length; i++) {
      const idx = i
      this.reasonButtons[i].interactable.onTriggerEnd.add(() => this.onReasonPressed(idx))
    }
    this.startOverButton.interactable.onTriggerEnd.add(() => this.onStartOverPressed())
    for (let i = 0; i < this.checkpoints.length; i++) {
      const idx = i
      this.checkpoints[i].interactable.onTriggerEnd.add(() => this.onFixturePressed(idx))
    }
  }

  private onStartPressed(): void {
    if (this.state !== "idle") return
    this.startCard.enabled = false
    for (const cp of this.checkpoints) cp.root.enabled = true
    this.currentIndex = 0
    this.showCurrent()
  }

  private showCurrent(): void {
    for (let i = 0; i < this.checkpoints.length; i++) {
      const cp = this.checkpoints[i]
      const isCurrent = i === this.currentIndex
      // Only non-pinned fixtures can glow
      cp.glowRing.enabled = isCurrent && this.results[i] === null
      cp.label.enabled = isCurrent && this.results[i] === null
      if (isCurrent) {
        cp.labelText.text = cp.cfg.prompt
      }
    }
    // Hide works/problem and reasons cards
    this.worksProblemCard.enabled = false
    this.reasonsCard.enabled = false
    this.floorChevron.enabled = false
    this.state = "awaiting_tap"
  }

  private onFixturePressed(idx: number): void {
    if (this.state !== "awaiting_tap") return
    if (idx !== this.currentIndex) return
    const cp = this.checkpoints[idx]
    // Place the works/problem card near the fixture at a comfortable height
    const fPos = cp.root.getTransform().getWorldPosition()
    const cardPos = this.cardPositionNear(fPos)
    this.worksProblemCard.getTransform().setWorldPosition(cardPos)
    this.worksProblemLabel.text = cp.cfg.title
    this.worksProblemCard.enabled = true
    cp.label.enabled = false
    this.state = "awaiting_works_problem"
  }

  private cardPositionNear(fixtureWorld: vec3): vec3 {
    // Place the card between fixture and user, at a comfortable eye-level height.
    const flat = new vec3(fixtureWorld.x, 0, fixtureWorld.z)
    const dist = Math.sqrt(flat.x * flat.x + flat.z * flat.z)
    if (dist < 1) return new vec3(0, Math.min(Math.max(fixtureWorld.y, -40), 0), -80)
    const pull = 30
    const factor = (dist - pull) / dist
    const px = flat.x * factor
    const pz = flat.z * factor
    // Clamp card world-y so floor-height ≈ 120..160 cm (camera eye assumed at y=0 ≙ 160 cm).
    let cy = fixtureWorld.y
    if (cy < -40) cy = -40
    if (cy > 0) cy = 0
    return new vec3(px, cy, pz)
  }

  private onWorksPressed(): void {
    if (this.state !== "awaiting_works_problem") return
    this.recordResult(true)
  }

  private onProblemPressed(): void {
    if (this.state !== "awaiting_works_problem") return
    const idx = this.currentIndex
    const cp = this.checkpoints[idx]
    this.worksProblemCard.enabled = false
    this.reasonsHeader.text = cp.cfg.title
    for (let i = 0; i < 3; i++) this.reasonTexts[i].text = cp.cfg.reasons[i]
    this.torontoText.text = cp.cfg.isAlarm ? TORONTO_LINE : ""
    const fPos = cp.root.getTransform().getWorldPosition()
    this.reasonsCard.getTransform().setWorldPosition(this.cardPositionNear(fPos))
    this.reasonsCard.enabled = true
    this.state = "awaiting_reason"
  }

  private onReasonPressed(reasonIdx: number): void {
    if (this.state !== "awaiting_reason") return
    const idx = this.currentIndex
    const reason = this.checkpoints[idx].cfg.reasons[reasonIdx]
    this.reasonsCard.enabled = false
    this.recordResult(false, reason)
  }

  private recordResult(ok: boolean, reason?: string): void {
    const idx = this.currentIndex
    if (idx < 0 || idx >= this.checkpoints.length) return
    this.results[idx] = { ok, reason }
    const cp = this.checkpoints[idx]
    cp.pinGreen.enabled = ok
    cp.pinRed.enabled = !ok
    cp.glowRing.enabled = false
    cp.label.enabled = false
    this.worksProblemCard.enabled = false

    // Advance after ~0.7s (meets "within about a second" and "within 2 seconds" criteria)
    this.state = "advancing"
    const timer = this.createEvent("DelayedCallbackEvent")
    timer.bind(() => {
      const next = idx + 1
      if (next < this.checkpoints.length) {
        this.currentIndex = next
        this.showCurrent()
      } else {
        this.finish()
      }
    })
    timer.reset(0.7)
  }

  private finish(): void {
    this.state = "report"
    let okCount = 0
    const fails: string[] = []
    for (let i = 0; i < this.checkpoints.length; i++) {
      const r = this.results[i]
      const cp = this.checkpoints[i]
      cp.miniDotGreen.enabled = !!(r && r.ok)
      cp.miniDotRed.enabled = !!(r && !r.ok)
      if (r && r.ok) okCount++
      if (r && !r.ok) fails.push(`${cp.cfg.title}: ${r.reason ?? ""}`)
    }
    const header = `Move-In Report\n${okCount} of ${FIXTURES.length} OK`
    const body = fails.length === 0 ? "\nAll 8 checks passed." : "\n" + fails.join("\n")
    this.reportText.text = header + body
    this.reportTable.enabled = true
    this.floorChevron.enabled = false
  }

  private onStartOverPressed(): void {
    if (this.state !== "report") return
    this.resetFlow()
  }

  // --------------- LEAF test-helper API (exposed via .api) ---------------
  // These are consumed by LEAF scenarios so tests exercise the controller
  // without needing precise world positions.
  public getState(): FlowState { return this.state }
  public getCurrentIndex(): number { return this.currentIndex }
  public getResults(): (null | { ok: boolean; reason?: string })[] { return this.results.slice() }
  public isFixtureGlowing(i: number): boolean { return !!this.checkpoints[i] && this.checkpoints[i].glowRing.enabled }
  public isPinGreen(i: number): boolean { return !!this.checkpoints[i] && this.checkpoints[i].pinGreen.enabled }
  public isPinRed(i: number): boolean { return !!this.checkpoints[i] && this.checkpoints[i].pinRed.enabled }
  public isCardOpen(which: "start" | "wp" | "reasons" | "report"): boolean {
    switch (which) {
      case "start": return this.startCard.enabled
      case "wp": return this.worksProblemCard.enabled
      case "reasons": return this.reasonsCard.enabled
      case "report": return this.reportTable.enabled
    }
  }
  public getReportSummary(): { okCount: number; failCount: number; text: string } {
    let ok = 0, fail = 0
    for (const r of this.results) { if (r && r.ok) ok++; else if (r && !r.ok) fail++ }
    return { okCount: ok, failCount: fail, text: this.reportText ? this.reportText.text : "" }
  }
  public getWorksProblemWorldY(): number { return this.worksProblemCard.getTransform().getWorldPosition().y }
  public getWorksProblemDistanceTo(i: number): number {
    const a = this.worksProblemCard.getTransform().getWorldPosition()
    const b = this.checkpoints[i].root.getTransform().getWorldPosition()
    const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z
    return Math.sqrt(dx * dx + dy * dy + dz * dz)
  }
  public getTorontoText(): string { return this.torontoText.text }
  // Simulated-pinch helpers for LEAF: invoke the same handlers the Interactable would.
  public simulatePinchStart(): void { this.onStartPressed() }
  public simulatePinchFixture(i: number): void { this.onFixturePressed(i) }
  public simulatePinchWorks(): void { this.onWorksPressed() }
  public simulatePinchProblem(): void { this.onProblemPressed() }
  public simulatePinchReason(i: number): void { this.onReasonPressed(i) }
  public simulatePinchStartOver(): void { this.onStartOverPressed() }
  // Force-reset for test isolation — bypasses the state==="report" guard.
  public simulateReset(): void { this.resetFlow() }
  public getFixtureCount(): number { return this.checkpoints.length }
  public isFixtureEnabled(i: number): boolean { return !!this.checkpoints[i] && this.checkpoints[i].root.enabled }
  public getFixtureWorldY(i: number): number { return this.checkpoints[i].root.getTransform().getWorldPosition().y }
  public getReasonsCardOpen(): boolean { return this.reasonsCard.enabled }
  public getTorontoVisible(): boolean { return this.torontoText.text.length > 0 }
  public isMiniDotGreen(i: number): boolean { return this.checkpoints[i].miniDotGreen.enabled }
  public isMiniDotRed(i: number): boolean { return this.checkpoints[i].miniDotRed.enabled }
}
