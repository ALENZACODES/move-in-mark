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

const TORONTO_LINE = "Toronto: landlords must keep smoke and CO alarms working. Call 311. Source: toronto.ca"

// Exactly three type levels: Title / Body / Button label. The Toronto note uses BODY_SIZE.
const TITLE_SIZE  = 180
const BODY_SIZE   = 100
const BUTTON_SIZE = 130

// Consistent card inner padding (cm) on every edge and consistent gap between stacked rows.
const CARD_PAD = 3
const ROW_GAP  = 1.5
// Top problem-line centre Y inside the Report panel (reused in buildScene + finish for the bullet).
const REPORT_FIRST_LINE_Y = -3.0

// Brand colours (navy #011F5B, red #990000) as vec4 for mainPassOverrides.
const NAVY_COL        = new vec4(0.004, 0.122, 0.357, 1)
const RED_COL         = new vec4(0.6,   0,     0,     1)
const NAVY_PRESSED    = new vec4(0.002, 0.070, 0.210, 1)
const RED_PRESSED     = new vec4(0.36,  0,     0,     1)
const BTN_PRESS_SCALE = 0.93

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
  fill: RenderMeshVisual
  baseColor: vec4
  pressedColor: vec4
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

  // Typography fonts (Atkinson Hyperlegible Regular for body, Bold for titles/buttons).
  @input @allowUndefined uiFont: Font
  @input @allowUndefined uiFontBold: Font

  // Capture mode: auto-advance on start to a specific state so headless capture
  // can grab the desired screen without relying on LEAF scenarios that reset.
  // Values: "" (idle/start), "firstGlow", "worksCard", "reasons", "report"
  @input @allowUndefined captureMode: string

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
  private reportStatus!: Text3D
  private reportBody!: Text3D
  private reportItemTexts: Text3D[] = []   // per-line left-aligned pool
  private reportBullet!: SceneObject        // red dot prefixed before the first problem line
  private startOverButton!: ButtonHandle

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    this.buildScene()
    this.resetFlow()
    this.applyCaptureMode()
  }

  // Drive the lens directly to a target screen for headless capture.
  private applyCaptureMode(): void {
    const m = (this.captureMode || "").trim()
    if (m === "" || m === "idle") return
    // Start → first fixture glow
    this.simulatePinchStart()
    if (m === "firstGlow") return
    // Advance to works/problem card for fixture 0
    this.simulatePinchFixture(0)
    if (m === "worksCard") return
    // Press Problem → reasons card
    this.simulatePinchProblem()
    if (m === "reasons") return
    // Jump directly to the report screen with the C5 result mix: fixture 1 = problem,
    // all others = works. Bypasses the 0.7s per-step advance delay used in normal flow.
    for (let i = 0; i < this.checkpoints.length; i++) {
      const ok = i !== 1
      this.results[i] = { ok, reason: ok ? undefined : this.checkpoints[i].cfg.reasons[0] }
      const cp = this.checkpoints[i]
      cp.pinGreen.enabled = ok
      cp.pinRed.enabled = !ok
      cp.glowRing.enabled = false
      cp.label.enabled = false
    }
    this.reasonsCard.enabled = false
    this.worksProblemCard.enabled = false
    this.finish()
  }

  // --------------- scene construction ---------------
  private buildScene(): void {
    const root = this.sceneObject

    // 8 fixtures in a ring
    for (let i = 0; i < FIXTURES.length; i++) {
      this.checkpoints.push(this.makeCheckpoint(root, FIXTURES[i], i))
    }

    // -------- Start card (42 × 22 cm) — 1 m in front, a little below eye line.
    // Rows (top→bottom): Title(em 4.1), Body(em 2.28), Button(6). CARD_PAD=3, ROW_GAP=1.5.
    // Start card at height 23 cm so the BUTTON_SIZE "8 checks" subtitle (em 2.96) fits with
    // CARD_PAD above the title and CARD_PAD below the Start button, both ROW_GAP=1.5 cm.
    this.startCard = this.makeCard(root, "StartCard", new vec3(0, -10, -100), 42, 23, [
      { text: "Move-In Mark", size: TITLE_SIZE,  y: 6.45, color: this.navyMat, bold: true  },
      { text: "8 checks",     size: BUTTON_SIZE, y: 1.42, color: this.navyMat, bold: false },
    ])
    this.startButton = this.makeButton(this.startCard, "StartButton", "Start",
      new vec3(0, -4.56, 1.0), new vec3(24, 6, 1), this.navyMat, this.whiteMat, BUTTON_SIZE, NAVY_COL, NAVY_PRESSED)

    // -------- Works / Problem card (38 × 18 cm) — Title + two side-by-side buttons.
    // Button widths (15 cm) give ≥ 2 cm horizontal padding around "Problem" at BUTTON_SIZE.
    this.worksProblemCard = this.makeCard(root, "WorksProblemCard", new vec3(0, 130, -80), 38, 18, [])
    this.worksProblemLabel = this.addText(this.worksProblemCard, "WPLabel", "", new vec3(0, 3.95, 1.0), TITLE_SIZE, this.navyMat, true)
    this.worksButton = this.makeButton(this.worksProblemCard, "WorksButton", "Works",
      new vec3(-8.5, -2.6, 1.0), new vec3(15, 6, 1), this.navyMat, this.whiteMat, BUTTON_SIZE, NAVY_COL, NAVY_PRESSED)
    this.problemButton = this.makeButton(this.worksProblemCard, "ProblemButton", "Problem",
      new vec3(8.5, -2.6, 1.0), new vec3(15, 6, 1), this.redMat, this.whiteMat, BUTTON_SIZE, RED_COL, RED_PRESSED)

    // -------- Reasons card (34 × 42 cm) — Title, 3 reason buttons, Toronto note at BODY_SIZE.
    // Layout (top-down): CARD_PAD, Title(em 4.1), ROW_GAP, Btn1(4.5), ROW_GAP, Btn2, ROW_GAP,
    //                    Btn3, ROW_GAP, Toronto(wrapped, 4 lines × em 2.28 = 9.12 cm), CARD_PAD.
    // Button centres are 6 cm apart (4.5 + 1.5 ROW_GAP) → equal visual gaps.
    const reasonsH = 42
    this.reasonsCard = this.makeCard(root, "ReasonsCard", new vec3(0, 130, -80), 34, reasonsH, [])
    this.reasonsHeader = this.addText(this.reasonsCard, "ReasonsHeader", "",
      new vec3(0, reasonsH / 2 - CARD_PAD - 2.05, 1.0), TITLE_SIZE, this.navyMat, true)
    // Button 1 top = card_top − CARD_PAD − title_h − ROW_GAP. Button 1 centre = top − 2.25.
    const btn1Y = (reasonsH / 2) - CARD_PAD - 4.1 - ROW_GAP - 2.25  // = 10.1
    const btnGap = 4.5 + ROW_GAP   // 6 cm centre-to-centre
    const reasonYs = [btn1Y, btn1Y - btnGap, btn1Y - 2 * btnGap]
    for (let i = 0; i < 3; i++) {
      const btn = this.makeButton(this.reasonsCard, `Reason${i + 1}Button`, "",
        new vec3(0, reasonYs[i], 1.0), new vec3(28, 4.5, 1), this.redMat, this.whiteMat, BUTTON_SIZE, RED_COL, RED_PRESSED)
      this.reasonButtons.push(btn)
      const t = this.findDescendant(btn.root, "Label") as SceneObject
      this.reasonTexts.push(t.getComponent("Component.Text3D") as Text3D)
    }
    // Toronto note: anchor placed so the VISIBLE top of the 4-line text sits a clear 1.5 cm
    // below Btn3's bottom. Atkinson's ascender extends above our em-based block estimate, so
    // an extra TORONTO_LEAD_CM push is needed to keep the first line from touching the button.
    const btn3Bottom = reasonYs[2] - 2.25
    const torontoLines = 4
    const torontoLineH = BODY_SIZE / 43.886    // em in cm for size 100 → 2.28
    const torontoBlockH = torontoLines * torontoLineH
    const TORONTO_LEAD_CM = 1.5                // extra clearance for Atkinson ascender
    const torontoTopY = btn3Bottom - ROW_GAP - TORONTO_LEAD_CM
    const torontoAnchorY = torontoTopY - torontoBlockH / 2
    this.torontoText = this.addText(this.reasonsCard, "TorontoLine", "",
      new vec3(0, torontoAnchorY, 1.0), BODY_SIZE, this.navyMat)
    this.torontoText.horizontalOverflow = HorizontalOverflow.Wrap
    this.torontoText.layoutRect = Rect.create(-14, 14, -torontoBlockH / 2, torontoBlockH / 2)

    // Floor chevron
    this.floorChevron = global.scene.createSceneObject("FloorChevron")
    this.floorChevron.setParent(root)
    const chevVisual = this.floorChevron.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    chevVisual.mesh = this.planeMesh
    chevVisual.clearMaterials(); chevVisual.addMaterial(this.navyMat)
    this.floorChevron.getTransform().setLocalPosition(new vec3(0, -140, -80))
    this.floorChevron.getTransform().setLocalRotation(quat.fromEulerAngles(-Math.PI / 2, 0, 0))
    this.floorChevron.getTransform().setLocalScale(new vec3(0.15, 0.15, 0.15))

    // Report group: a report CARD (upright, zero tilt, facing camera) and a separate MINI room below it.
    // The mini-room sits in its own group well below the card so pins cannot overlap the Start-over button.
    this.reportTable = global.scene.createSceneObject("ReportGroup")
    this.reportTable.setParent(root)
    this.reportTable.getTransform().setLocalPosition(new vec3(0, 0, 0))

    // --- Report card (50 × 28 cm). Zero tilt / zero roll. Card lifted further so its bottom
    //     edge stays well inside the SPECS display FOV, leaving clear room for the mini-room.
    const panel = global.scene.createSceneObject("ReportPanel")
    panel.setParent(this.reportTable)
    panel.getTransform().setLocalPosition(new vec3(0, 17, -110))
    panel.getTransform().setLocalRotation(quat.quatIdentity())
    const panelBgMesh = this.makeRoundedRectMesh(50, 28, 2.0)
    this.addMeshVisual(panel, "PanelBg", panelBgMesh, this.whiteMat, new vec3(0, 0, 0))
    this.reportText = this.addText(panel, "ReportText", "Move-In Report", new vec3(0, 8.95, 1.0), TITLE_SIZE, this.navyMat, true)
    const statusPillMesh = this.makeRoundedRectMesh(26, 7, 2.5)
    this.addMeshVisual(panel, "StatusPill", statusPillMesh, this.navyMat, new vec3(0, 2.5, 1.0))
    this.reportStatus = this.addText(panel, "ReportStatus", "", new vec3(0, 2.5, 2.0), BUTTON_SIZE, this.whiteMat, true)
    // Hidden multi-line body kept for LEAF's text search. The parent object is disabled so
    // the Text3D never renders — only its `.text` is read by LEAF through getReportSummary().
    this.reportBody = this.addText(panel, "ReportBody", "", new vec3(0, 0, 1.0), BODY_SIZE, this.redMat, false)
    this.reportBody.sceneObject.enabled = false
    // Pool of up to 8 problem-item Text3D lines, each LEFT-ALIGNED (left edge at card pad).
    const panelLeftPad = -25 + CARD_PAD   // = -22 for a 50 cm wide card
    const bodyEm = BODY_SIZE / 43.886      // ~2.28 cm line height
    for (let i = 0; i < 8; i++) {
      const lineObj = global.scene.createSceneObject(`ReportItem_${i}`)
      lineObj.setParent(panel)
      lineObj.getTransform().setLocalPosition(new vec3(panelLeftPad, REPORT_FIRST_LINE_Y - i * bodyEm, 1.0))
      const t = this.addTextDirect(lineObj, "", BODY_SIZE, this.redMat, false)
      // Keep the Text3D's own anchor and size the layoutRect so we can measure width later.
      t.horizontalOverflow = HorizontalOverflow.Overflow
      lineObj.enabled = false
      this.reportItemTexts.push(t)
    }
    // Red dot that prefixes the first problem line (sits to the left of the text; positioned in finish()).
    this.reportBullet = global.scene.createSceneObject("ReportBullet")
    this.reportBullet.setParent(panel)
    const bulletVisual = this.reportBullet.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    bulletVisual.mesh = this.sphereMesh
    bulletVisual.clearMaterials(); bulletVisual.addMaterial(this.redMat)
    this.reportBullet.getTransform().setLocalScale(new vec3(1.2, 1.2, 1.2))
    this.reportBullet.enabled = false
    this.startOverButton = this.makeButton(panel, "StartOverButton", "Start over",
      new vec3(0, -9.5, 1.0), new vec3(22, 6, 1), this.navyMat, this.whiteMat, BUTTON_SIZE, NAVY_COL, NAVY_PRESSED)

    // --- Mini-room floor plan: 18 × 10 cm white floor, framed by 4 navy bars of equal 0.7 cm
    //     thickness (outer bounds ~19.4 × 11.4 cm) so every side reads the same width in the
    //     image despite the -25° tilt foreshortening. Two 0.3 cm interior walls split the floor
    //     into 4 rooms (one vertical at x=0, one horizontal at y=0) with 2 pins per room.
    //     Pin positions: X ∈ {±6.5, ±2.5}, Y ∈ {+2.5, -3.5}. The asymmetric Y offsets equalise
    //     the angular clearance between each pin row and its nearest floor edge after the tilt
    //     (top row would otherwise look crowded because the floor top is farther from the camera).
    //     Pin diameter 1.8 cm → each pin is ≥1.2 cm from any wall or outline edge, no overlap.
    const mini = global.scene.createSceneObject("MiniRoom")
    mini.setParent(this.reportTable)
    mini.getTransform().setLocalPosition(new vec3(0, -5.3, -70))
    mini.getTransform().setLocalRotation(quat.fromEulerAngles(-0.436, 0, 0))   // -25°
    const miniFloorMesh = this.makeRoundedRectMesh(18, 10, 1.5)
    const floorObj = this.addMeshVisual(mini, "MiniFloor", miniFloorMesh, this.whiteMat, new vec3(0, 0, 0))
    this.forceOnTop(floorObj, 100)
    // Frame — single rounded-rect RING mesh of equal 0.7 cm thickness all round. Inner
    // corner radius matches the white floor's corner radius so the inner edge coincides
    // with the floor and all four outer corners are concentric rounded curves.
    const FT = 0.7
    const FLOOR_R = 1.5
    const frameMesh = this.makeRoundedRectRingMesh(18 + 2 * FT, 10 + 2 * FT, FLOOR_R + FT, FT)
    this.forceOnTop(this.addMeshVisual(mini, "MiniFrame", frameMesh, this.navyMat, new vec3(0, 0, 0.05)), 101)
    // Interior walls — thin navy quads flat on the floor, splitting it into 4 rooms.
    const WT = 0.3
    const vWallMesh = this.makeRoundedRectMesh(WT, 10, WT / 2)
    const hWallMesh = this.makeRoundedRectMesh(18, WT, WT / 2)
    this.forceOnTop(this.addMeshVisual(mini, "WallV", vWallMesh, this.navyMat, new vec3(0, 0, 0.05)), 101)
    this.forceOnTop(this.addMeshVisual(mini, "WallH", hWallMesh, this.navyMat, new vec3(0, 0, 0.05)), 101)
    // 8 pins — 2 per room, inside each quadrant. Pin Y values picked so the angular gap
    // between the top pin row and the floor top edge equals the gap between the bottom row
    // and the floor bottom edge (symmetric local Y gives unequal angular gaps under tilt
    // because the bottom edge is closer to the camera and foreshortens less).
    const pinPositions: [number, number][] = [
      [-6.5,  2.1], [-2.5,  2.1], [ 2.5,  2.1], [ 6.5,  2.1],   // top row (rooms TL + TR)
      [-6.5, -2.9], [-2.5, -2.9], [ 2.5, -2.9], [ 6.5, -2.9],   // bottom row (rooms BL + BR)
    ]
    for (let i = 0; i < FIXTURES.length; i++) {
      const [px, py] = pinPositions[i]
      const dotPos = new vec3(px, py, 1.0)
      const green = this.makeMesh(mini, `MiniDotGreen_${i + 1}`, this.sphereMesh, this.greenMat, dotPos, new vec3(1.8, 1.8, 1.8))
      const red = this.makeMesh(mini, `MiniDotRed_${i + 1}`, this.sphereMesh, this.redMat, dotPos, new vec3(1.8, 1.8, 1.8))
      this.forceOnTop(green, 102)
      this.forceOnTop(red, 102)
      this.checkpoints[i].miniDotGreen = green
      this.checkpoints[i].miniDotRed = red
      green.enabled = false
      red.enabled = false
    }
  }

  // Makes a mesh draw after everything else and skip the depth test, so Sunlit Room furniture
  // behind it cannot clip or occlude it.
  private forceOnTop(obj: SceneObject, order: number): void {
    const v = obj.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    if (!v) return
    v.renderOrder = order
    v.mainPassOverrides = { depthTest: false, depthWrite: false }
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

    // Glow ring — three layered discs (rounded rects with r=w/2) oriented to face the user.
    // Visual result:  thin white outer rim (0.5 cm) + 3-cm-wide navy ring + white centre disc.
    // The glowRing's Y(π) local rotation composes with the fixture's Y(π) rotation to identity,
    // so each disc's default +Z normal points toward the camera (no edge-on viewing).
    const haloRingR = 10.0
    const navyOuterR = 9.5
    const navyInnerR = 6.5
    const glowRing = global.scene.createSceneObject("GlowRing")
    glowRing.setParent(root)
    glowRing.getTransform().setLocalPosition(new vec3(0, 0, 3))
    glowRing.getTransform().setLocalRotation(quat.fromEulerAngles(0, Math.PI, 0))
    const haloDisc = this.makeRoundedRectMesh(haloRingR * 2, haloRingR * 2, haloRingR)
    this.addMeshVisual(glowRing, "GlowHalo",  haloDisc, this.whiteMat, new vec3(0, 0, 0))
    const navyDisc = this.makeRoundedRectMesh(navyOuterR * 2, navyOuterR * 2, navyOuterR)
    this.addMeshVisual(glowRing, "GlowNavy",  navyDisc, this.navyMat,  new vec3(0, 0, 0.1))
    const centerDisc = this.makeRoundedRectMesh(navyInnerR * 2, navyInnerR * 2, navyInnerR)
    this.addMeshVisual(glowRing, "GlowInner", centerDisc, this.whiteMat, new vec3(0, 0, 0.2))
    glowRing.enabled = false

    // Label — rounded white card with navy text. The label floats 1.4 m from the user (farther
    // than the cards which sit ~1 m away), so the font + card dimensions are scaled up by the
    // 1.4× distance ratio to match the perceived size of "8 checks" on the start card.
    const labelDistanceRatio = 1.4
    const labelFontSize = Math.round(BODY_SIZE * labelDistanceRatio)   // ≈140
    const labelCardH = 11                      // 3 cm pad top + ~em + 3 cm pad bottom at size 140
    const labelCardW = 50                      // kept inside the SPECS display FOV; text has ~3 cm padding at size 140
    const labelY = haloRingR + 4 + labelCardH / 2
    const label = global.scene.createSceneObject("FixtureLabel")
    label.setParent(root)
    label.getTransform().setLocalPosition(new vec3(0, labelY, 3))
    label.getTransform().setLocalRotation(quat.fromEulerAngles(0, Math.PI, 0))
    const labelBgMesh = this.makeRoundedRectMesh(labelCardW, labelCardH, 2.0)
    this.addMeshVisual(label, "LabelBg", labelBgMesh, this.whiteMat, new vec3(0, 0, 0))
    const labelTextObj = global.scene.createSceneObject("LabelText")
    labelTextObj.setParent(label)
    labelTextObj.getTransform().setLocalPosition(new vec3(0, 0, 1.0))
    const labelText = this.addTextDirect(labelTextObj, "", labelFontSize, this.navyMat)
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

  // Attach a RenderMeshVisual at natural scale (used for meshes already built at real cm size).
  private addMeshVisual(parent: SceneObject, name: string, mesh: RenderMesh, mat: Material, pos: vec3): SceneObject {
    const obj = global.scene.createSceneObject(name)
    obj.setParent(parent)
    const v = obj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    v.mesh = mesh
    v.clearMaterials(); v.addMaterial(mat)
    obj.getTransform().setLocalPosition(pos)
    return obj
  }

  // Build a filled rounded-rectangle mesh in the XY plane facing +Z.
  // Center fan triangulation with `segments` arc samples per corner.
  // Rounded-rect RING (hollow frame). Outer rect {outerWidthCm × outerHeightCm, outerRadiusCm}
  // surrounding an inner rect {outerWidthCm - 2*thickness × outerHeightCm - 2*thickness,
  // outerRadiusCm - thickness}. Triangulated as a strip between the two perimeters — no fill
  // in the middle. 20 segments per corner by default.
  private makeRoundedRectRingMesh(outerWidthCm: number, outerHeightCm: number,
                                  outerRadiusCm: number, thicknessCm: number,
                                  segments: number = 20): RenderMesh {
    const hwO = outerWidthCm * 0.5
    const hhO = outerHeightCm * 0.5
    const rO = Math.min(outerRadiusCm, hwO, hhO)
    const hwI = hwO - thicknessCm
    const hhI = hhO - thicknessCm
    const rI = Math.max(0.0001, rO - thicknessCm)

    const builder = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "normal",   components: 3 },
      { name: "texture0", components: 2 },
    ])
    builder.topology = MeshTopology.Triangles
    builder.indexType = MeshIndexType.UInt16

    const verts: number[] = []
    const buildCorner = (cx: number, cy: number, r: number, start: number) => {
      for (let i = 0; i <= segments; i++) {
        const a = start + (Math.PI / 2) * (i / segments)
        const x = cx + r * Math.cos(a)
        const y = cy + r * Math.sin(a)
        const u = (x + hwO) / outerWidthCm
        const v = (y + hhO) / outerHeightCm
        verts.push(x, y, 0, 0, 0, 1, u, v)
      }
    }
    // Outer perimeter: corners TR, TL, BL, BR — counter-clockwise walk.
    buildCorner( hwO - rO,  hhO - rO, rO, 0)
    buildCorner(-hwO + rO,  hhO - rO, rO, Math.PI / 2)
    buildCorner(-hwO + rO, -hhO + rO, rO, Math.PI)
    buildCorner( hwO - rO, -hhO + rO, rO, 3 * Math.PI / 2)
    const perimCount = 4 * (segments + 1)
    // Inner perimeter: same corners but with the inner centres and inner radius.
    buildCorner( hwI - rI,  hhI - rI, rI, 0)
    buildCorner(-hwI + rI,  hhI - rI, rI, Math.PI / 2)
    buildCorner(-hwI + rI, -hhI + rI, rI, Math.PI)
    buildCorner( hwI - rI, -hhI + rI, rI, 3 * Math.PI / 2)
    builder.appendVerticesInterleaved(verts)

    const indices: number[] = []
    for (let i = 0; i < perimCount; i++) {
      const next = (i + 1) % perimCount
      const o0 = i, o1 = next
      const i0 = perimCount + i, i1 = perimCount + next
      indices.push(o0, o1, i0)
      indices.push(o1, i1, i0)
    }
    builder.appendIndices(indices)
    builder.updateMesh()
    return builder.getMesh()
  }

  private makeRoundedRectMesh(widthCm: number, heightCm: number, radiusCm: number, segments: number = 20): RenderMesh {
    const hw = widthCm * 0.5
    const hh = heightCm * 0.5
    const r = Math.min(radiusCm, hw, hh)

    const builder = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "normal",   components: 3 },
      { name: "texture0", components: 2 },
    ])
    builder.topology = MeshTopology.Triangles
    builder.indexType = MeshIndexType.UInt16

    const verts: number[] = []
    // Vertex 0: center.
    verts.push(0, 0, 0, 0, 0, 1, 0.5, 0.5)

    const corners = [
      { cx:  hw - r, cy:  hh - r, start: 0 },                 // top-right  (0 → π/2)
      { cx: -hw + r, cy:  hh - r, start: Math.PI / 2 },       // top-left   (π/2 → π)
      { cx: -hw + r, cy: -hh + r, start: Math.PI },           // bottom-left(π → 3π/2)
      { cx:  hw - r, cy: -hh + r, start: 3 * Math.PI / 2 },   // bottom-right(3π/2 → 2π)
    ]

    for (const c of corners) {
      for (let i = 0; i <= segments; i++) {
        const a = c.start + (Math.PI / 2) * (i / segments)
        const x = c.cx + r * Math.cos(a)
        const y = c.cy + r * Math.sin(a)
        const u = (x + hw) / widthCm
        const v = (y + hh) / heightCm
        verts.push(x, y, 0, 0, 0, 1, u, v)
      }
    }
    builder.appendVerticesInterleaved(verts)

    const perimCount = 4 * (segments + 1)
    const indices: number[] = []
    for (let i = 0; i < perimCount; i++) {
      const a = 1 + i
      const b = 1 + ((i + 1) % perimCount)
      indices.push(0, a, b)
    }
    builder.appendIndices(indices)
    builder.updateMesh()
    return builder.getMesh()
  }

  private makeCard(parent: SceneObject, name: string, pos: vec3, widthCm: number, heightCm: number, texts: { text: string; size: number; y: number; color: Material; bold?: boolean }[]): SceneObject {
    const card = global.scene.createSceneObject(name)
    card.setParent(parent)
    card.getTransform().setLocalPosition(pos)
    // Rounded-rectangle white background (2 cm corner radius).
    const bgMesh = this.makeRoundedRectMesh(widthCm, heightCm, 2.0)
    this.addMeshVisual(card, "CardBg", bgMesh, this.whiteMat, new vec3(0, 0, 0))
    card.getTransform().setLocalRotation(quat.quatIdentity())
    for (const t of texts) {
      this.addText(card, `T_${t.y}`, t.text, new vec3(0, t.y, 0.5), t.size, t.color, !!t.bold)
    }
    return card
  }

  private addText(parent: SceneObject, name: string, text: string, pos: vec3, size: number, mat: Material, bold: boolean = false): Text3D {
    const obj = global.scene.createSceneObject(name)
    obj.setParent(parent)
    obj.getTransform().setLocalPosition(pos)
    return this.addTextDirect(obj, text, size, mat, bold)
  }

  private addTextDirect(obj: SceneObject, text: string, size: number, mat: Material, bold: boolean = false): Text3D {
    const t = obj.createComponent("Component.Text3D") as Text3D
    t.text = text
    t.size = size
    t.extrusionDepth = 0.02
    t.italic = false
    t.clearMaterials()
    t.addMaterial(mat)
    const font = bold && this.uiFontBold ? this.uiFontBold : this.uiFont
    if (font) t.fontSource = font
    t.weight = bold ? 700 : 400
    t.preferredStyle = bold ? "Bold" : "Regular"
    return t
  }

  private makeButton(
    parent: SceneObject, name: string, label: string, pos: vec3, size: vec3,
    bgMat: Material, textMat: Material, textSize: number,
    baseColor?: vec4, pressedColor?: vec4
  ): ButtonHandle {
    const root = global.scene.createSceneObject(name)
    root.setParent(parent)
    root.getTransform().setLocalPosition(pos)
    root.getTransform().setLocalScale(new vec3(1, 1, 1))

    // Thin white outline rim BEHIND the fill — rounded corners, 1.2 cm button radius.
    // Rim sits 0.3 cm behind the fill so nothing can blend through the coloured face.
    const rimPad = 0.8
    const fillR = 1.2
    const rimR = fillR + rimPad
    const rimMesh = this.makeRoundedRectMesh(size.x + rimPad * 2, size.y + rimPad * 2, rimR)
    this.addMeshVisual(root, "Rim", rimMesh, this.whiteMat, new vec3(0, 0, -0.3))

    // Coloured fill, centred.
    const fillMesh = this.makeRoundedRectMesh(size.x, size.y, fillR)
    const fill = this.addMeshVisual(root, "Fill", fillMesh, bgMat, new vec3(0, 0, 0))
    const fillVisual = fill.getComponent("Component.RenderMeshVisual") as RenderMeshVisual

    // Label text child
    const labelObj = global.scene.createSceneObject("Label")
    labelObj.setParent(root)
    labelObj.getTransform().setLocalPosition(new vec3(0, 0, size.z * 0.6 + 0.2))
    this.addTextDirect(labelObj, label, textSize, textMat, true)

    // Collider + Interactable on root
    const col = root.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createBoxShape()
    shape.size = new vec3(size.x * 1.15, size.y * 1.15, Math.max(size.z, 2) * 2)
    col.shape = shape

    const interactable = root.createComponent(Interactable.getTypeName()) as Interactable

    const resolvedBase = baseColor ?? new vec4(1, 1, 1, 1)
    const resolvedPressed = pressedColor ?? resolvedBase
    return { root, interactable, fill: fillVisual, baseColor: resolvedBase, pressedColor: resolvedPressed }
  }

  private pressButton(btn: ButtonHandle, pressed: boolean): void {
    btn.fill.mainPassOverrides = { baseColor: pressed ? btn.pressedColor : btn.baseColor }
    const s = pressed ? BTN_PRESS_SCALE : 1
    btn.root.getTransform().setLocalScale(new vec3(s, s, s))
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
    this.reportBullet.enabled = false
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
    this.bindButton(this.startButton, () => this.onStartPressed())
    this.bindButton(this.worksButton, () => this.onWorksPressed())
    this.bindButton(this.problemButton, () => this.onProblemPressed())
    for (let i = 0; i < this.reasonButtons.length; i++) {
      const idx = i
      this.bindButton(this.reasonButtons[i], () => this.onReasonPressed(idx))
    }
    this.bindButton(this.startOverButton, () => this.onStartOverPressed())
    for (let i = 0; i < this.checkpoints.length; i++) {
      const idx = i
      this.checkpoints[i].interactable.onTriggerEnd.add(() => this.onFixturePressed(idx))
    }
  }

  private bindButton(btn: ButtonHandle, onPress: () => void): void {
    btn.interactable.onTriggerStart.add(() => this.pressButton(btn, true))
    btn.interactable.onTriggerEnd.add(() => { this.pressButton(btn, false); onPress() })
    btn.interactable.onTriggerCanceled.add(() => this.pressButton(btn, false))
    btn.interactable.onTriggerEndOutside.add(() => this.pressButton(btn, false))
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
    this.reportText.text = "Move-In Report"
    const status = `${okCount} of ${FIXTURES.length} OK`
    this.reportStatus.text = status
    // Keep the hidden body text in sync for LEAF's substring assertions.
    this.reportBody.text = fails.length === 0 ? "All 8 checks passed." : fails.join("\n")
    const visibleLines = fails.length === 0 ? ["All 8 checks passed."] : fails
    for (let i = 0; i < this.reportItemTexts.length; i++) {
      const t = this.reportItemTexts[i]
      if (i < visibleLines.length) {
        t.text = visibleLines[i]
        t.sceneObject.enabled = true
      } else {
        t.text = ""
        t.sceneObject.enabled = false
      }
    }
    // After a frame, measure each line's width. For a failing report, build a centred
    // "red dot + text" block (dot vertically on line 1; all lines left-align at the text
    // column). For "All 8 checks passed." keep the simple left-aligned layout.
    const leftPad = -25 + CARD_PAD   // = -22 for a 50 cm wide card
    const hasFails = fails.length > 0
    const measure = this.createEvent("DelayedCallbackEvent")
    measure.bind(() => {
      const bboxes: Rect[] = []
      const widths: number[] = []
      for (let i = 0; i < visibleLines.length; i++) {
        const bb = this.reportItemTexts[i].getBoundingBox()
        bboxes.push(bb)
        widths.push(bb.right - bb.left)
      }
      if (hasFails) {
        // Fallback per spec: Text3D center-anchored (natural centre) so the PROBLEM LINE
        // centres reliably on the card. The dot sits a fixed gap to the left of the text.
        // Block centroid is offset by ~(dotDia + bulletGap)/2 but each line's TEXT is
        // centred, which is the user-visible behaviour we care about on this card.
        const dotDia = 1.2
        const bulletGap = 1.0
        this.reportBullet.enabled = true
        const firstW = widths[0] > 0 ? widths[0] : 1
        const dotX = -(firstW / 2 + bulletGap + dotDia / 2)
        this.reportBullet.getTransform().setLocalPosition(
          new vec3(dotX, REPORT_FIRST_LINE_Y, 1.5))
        for (let i = 0; i < visibleLines.length; i++) {
          if (widths[i] <= 0) continue
          const t = this.reportItemTexts[i]
          const tr = t.sceneObject.getTransform()
          const p = tr.getLocalPosition()
          // Centre text geometrically: Text3D anchor = text geometric centre (bbox mid).
          tr.setLocalPosition(new vec3(-(bboxes[i].left + widths[i] / 2), p.y, p.z))
        }
      } else {
        this.reportBullet.enabled = false
        for (let i = 0; i < visibleLines.length; i++) {
          if (widths[i] <= 0) continue
          const t = this.reportItemTexts[i]
          const tr = t.sceneObject.getTransform()
          const p = tr.getLocalPosition()
          tr.setLocalPosition(new vec3(leftPad - bboxes[i].left, p.y, p.z))
        }
      }
    })
    measure.reset(0.1)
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
    const header = this.reportText ? this.reportText.text : ""
    const status = this.reportStatus ? this.reportStatus.text : ""
    const body = this.reportBody ? this.reportBody.text : ""
    const items = this.reportItemTexts.map(t => t ? t.text : "").filter(s => s.length > 0).join("\n")
    return { okCount: ok, failCount: fail, text: `${header}\n${status}\n${body}\n${items}` }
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
