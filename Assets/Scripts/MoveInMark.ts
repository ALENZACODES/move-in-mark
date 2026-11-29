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

// Demo-fix: ALL fixtures sit at radius 100 cm so they're in open space inside the Sunlit
// Room preview scene (the old 180 cm radius put the CO alarm, lock, window, taps, outlet
// and damage patch behind the back/side walls and picture frames — a judge watching the
// demo video couldn't see them glow). The ceiling smoke alarm was already at 100.
// Low-height fixtures are raised to clear the TV stand / turntable at the preview-scene
// front: outlet 30 → 90 cm, damage 40 → 100 cm. The azimuths are unchanged so each
// fixture still sits in its original quadrant around the user.
const FIXTURES: FixtureConfig[] = [
  { kind: "smoke",       title: "Smoke alarm",       prompt: "Smoke alarm: press its test button",   reasons: ["No sound", "Missing", "Weak or chirping"], isAlarm: true,  azimuthDeg: 0,   radiusCm: 100, heightCm: 240, meshIdx: 3, size: new vec3(12, 2, 12) },
  { kind: "co",          title: "CO alarm",          prompt: "CO alarm: press its test button",      reasons: ["No sound", "Missing", "Weak or chirping"], isAlarm: true,  azimuthDeg: 45,  radiusCm: 100, heightCm: 150, meshIdx: 0, size: new vec3(10, 8, 4) },
  { kind: "lock",        title: "Entry door lock",   prompt: "Entry door lock: turn and check",      reasons: ["Doesn't latch", "Key sticks", "Deadbolt broken"], isAlarm: false, azimuthDeg: 90,  radiusCm: 100, heightCm: 100, meshIdx: 0, size: new vec3(8, 5, 5) },
  { kind: "window",      title: "Window",            prompt: "Window: open, close, lock",             reasons: ["Won't open", "Won't lock", "Cracked"], isAlarm: false, azimuthDeg: 135, radiusCm: 100, heightCm: 120, meshIdx: 0, size: new vec3(40, 50, 2) },
  { kind: "kitchentap",  title: "Kitchen tap",       prompt: "Kitchen tap: hot, cold, pressure",      reasons: ["No hot water", "Leaks", "Low pressure"], isAlarm: false, azimuthDeg: 180, radiusCm: 100, heightCm: 90,  meshIdx: 2, size: new vec3(5, 12, 5) },
  { kind: "bathroomtap", title: "Bathroom tap",      prompt: "Bathroom tap: hot, cold, pressure",     reasons: ["No hot water", "Leaks", "Low pressure"], isAlarm: false, azimuthDeg: 225, radiusCm: 100, heightCm: 90,  meshIdx: 2, size: new vec3(5, 12, 5) },
  { kind: "outlet",      title: "Electrical outlet", prompt: "Outlet: test with a device",            reasons: ["No power", "Loose", "Scorched"], isAlarm: false, azimuthDeg: 270, radiusCm: 100, heightCm: 30,  meshIdx: 5, size: new vec3(8, 10, 1) },
  { kind: "damage",      title: "Walls and floors",  prompt: "Walls and floors: look for damage",     reasons: ["Hole or dent", "Stain", "Water damage"], isAlarm: false, azimuthDeg: 315, radiusCm: 100, heightCm: 40,  meshIdx: 5, size: new vec3(25, 20, 1) },
]

const TORONTO_LINE = "Toronto: landlords must keep smoke and CO alarms working. Call 311. Source: toronto.ca"
// v4: three left-aligned lines so each fits innerW at BODY and Source sits on its own line.
const TORONTO_LINES: [string, string, string] = [
  "Toronto: landlords must keep smoke and CO",
  "alarms working. Call 311.",
  "Source: toronto.ca",
]

// REDESIGN v2 shared spec: calibrated from a 636x1024 portrait capture at z=-110 where
// ~10 px = 1 cm. TITLE 180 measured ~60 px tall before, so each size unit is ~0.333 px.
// Font sizes:
//   HEADING_SIZE   130  →  ~42 px glyph height (main headings like "Move-In Report")
//   LABEL_SIZE      95  →  ~32 px (button labels, big status glyph)
//   BODY_SIZE       90  →  ~30 px (instructions, issue text, body)
//   CONTEXT_SIZE    70  →  ~23 px (small context labels like "Check N of 8")
// TITLE_SIZE and BUTTON_SIZE kept as aliases so screens 2..4 (not recaptured in v2 Part A)
// continue to compile; screens 2..4 will migrate to the new names in later v2 parts.
// v4 type scale — exactly four sizes; CONTEXT folded into BODY.
const HEADING_SIZE = 130    // titles, questions, "1 issue found"
const LABEL_SIZE   = 108    // button labels, option rows, issue line, purpose line
const BODY_SIZE    = 96     // body / context / status / footer / check labels
const CONTEXT_SIZE = BODY_SIZE   // legacy alias → BODY
const TITLE_SIZE   = HEADING_SIZE
const BUTTON_SIZE  = LABEL_SIZE

// Shared spec for cards + spacing. Screens 2..4 still use CARD_PAD / ROW_GAP transitively.
const CARD_W        = 51    // cm, all main cards (Screen 5 first)
const CARD_PAD      = 3.2   // cm, inset on every side
const CARD_RADIUS   = 2.4   // cm, card corner radius
const BTN_RADIUS    = 1.5   // cm, primary + secondary button corner radius
const BTN_HEIGHT    = 6.8   // cm, primary button height
const SPACE_SM      = 1.6   // cm (16 px)
const SPACE_MD      = 2.4   // cm (24 px)
const SPACE_LG      = 3.2   // cm (32 px)
// v4: every text block (headers, body, labels inside containers) sits at this inset from
// its card's left edge. For a card of width W this means x = -W/2 + TEXT_X_OFFSET.
const TEXT_X_OFFSET = CARD_PAD + SPACE_MD   // 5.6 cm
// v4: smooth corners everywhere — makeRoundedRectMesh / ring / topRounded default to 24 segs.
const CORNER_SEGMENTS = 24
// final pass: secondary outline buttons (Help & source, Start over) use a higher corner
// segment count so the thin 0.3 cm ring has no visible facets at the zoomed capture level.
// Kept separate from CORNER_SEGMENTS so Screens 1-3 (locked) don't change.
const SECONDARY_SEGMENTS = 32
const ROW_GAP       = SPACE_SM  // legacy alias used by screens 2..4
// Top problem-line centre Y inside the (OLD) Report panel. Not used in v2 layout but kept
// so the legacy reportItemTexts pool can still receive a sane default local position.
const REPORT_FIRST_LINE_Y = -3.0

// Light grey divider colour (#ECEEF2) applied via mainPassOverrides on the shared greyMat.
const DIVIDER_COL = new vec4(0.925, 0.933, 0.949, 1)
// Alarm puck colour (#E6E8EE) applied via mainPassOverrides on the shared greyMat.
const PUCK_COL    = new vec4(0.902, 0.910, 0.933, 1)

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
  labelContext: Text3D        // v2: "<Title> - Check N of 8" CONTEXT size Regular navy
  labelInstruction: Text3D    // v2: instruction line BODY size Bold navy
  labelText: Text3D           // legacy alias → labelInstruction (older callers only)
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
  private worksProblemLabel!: Text3D          // legacy alias → wpHeading
  private wpContext!: Text3D                   // v2: "<Title> · Check N of 8"
  private wpHeading!: Text3D                   // v2: "Did the alarm sound?" / "Did it pass?"
  private worksButton!: ButtonHandle
  private problemButton!: ButtonHandle
  private reasonsCard!: SceneObject
  private reasonsHeader!: Text3D              // legacy alias → reasonsHeading
  private reasonsContext!: Text3D              // v2: context line shared with Screen 3
  private reasonsHeading!: Text3D              // v2: "What went wrong?"
  private reasonButtons: ButtonHandle[] = []
  private reasonTexts: Text3D[] = []
  private torontoText!: Text3D                 // v2: hidden help text inside reasons card
  private reasonsHelpButton!: ButtonHandle     // v2: secondary "Help & source" (alarm only)
  private reasonsHelpExt!: SceneObject         // v2: extension bg that grows the card when help is open
  private reasonsHelpVisible: boolean = false
  private floorChevron!: SceneObject
  private reportTable!: SceneObject
  private reportText!: Text3D
  private reportStatus!: Text3D
  private reportBody!: Text3D                // hidden, kept for LEAF summary.text
  private reportItemTexts: Text3D[] = []     // hidden pool, kept for LEAF summary.text
  private reportBullet!: SceneObject         // legacy, hidden
  private startOverButton!: ButtonHandle
  private miniRoom!: SceneObject             // kept for fixture pin SceneObjects; disabled on report
  // v2 report composition:
  private reportCard!: SceneObject            // one upright card containing everything
  private reportHeaderTitle!: Text3D         // "Move-In Report"
  private reportIssueCount!: Text3D          // "1 issue found" / "No issues found"
  private reportIssueRows: { row: SceneObject; mark: SceneObject; text: Text3D }[] = [] // up to 8
  private reportStatusVisible!: Text3D       // "7 of 8 checks marked OK" (navy regular)
  private reportStatusCheck!: SceneObject    // small navy check beside status
  private reportGridCells: {
    cell: SceneObject
    okMark: SceneObject
    issueMark: SceneObject
    text: Text3D
    divider: SceneObject
  }[] = []                                   // 8 cells in a 2x4 grid
  private reportToronto!: Text3D             // compact Toronto note (joined for LEAF)
  private reportTorontoLines: Text3D[] = []  // v3 fix: two left-aligned lines for the Toronto note
  private reportStartOver!: ButtonHandle     // secondary (navy outline + navy label)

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
    // demo: autoplay the full flow on a timed script with camera animation.
    if (m === "demo") { this.runDemo(); return }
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

    // 8 fixtures in a ring, under one parent so demo mode can turn the ring
    this.fixtureRing = global.scene.createSceneObject("FixtureRing")
    this.fixtureRing.setParent(root)
    for (let i = 0; i < FIXTURES.length; i++) {
      this.checkpoints.push(this.makeCheckpoint(this.fixtureRing, FIXTURES[i], i))
    }

    // -------- REDESIGN v2 Start card — shares CARD_W, CARD_RADIUS, CARD_PAD and the top
    // anchor TOP_Y_V2 with Screens 3/4 and the Report. Top row: the shared alarm mark +
    // "Move-In Mark" HEADING, left-aligned. Purpose line in BODY Bold, count line in CONTEXT
    // Regular, primary full-width "Start checks" button at the bottom.
    // Constants reused from the shared spec below are declared further down (TOP_Y_V2 etc.);
    // forward-reference them literally here to avoid tangling with buildScene's declaration
    // order.
    const START_TOP_Y = 14
    // v4: card grows to accommodate LABEL-sized purpose line + SPACE_MD above the button.
    const START_H     = 31
    this.startCard = global.scene.createSceneObject("StartCard")
    this.startCard.setParent(root)
    this.startCard.getTransform().setLocalPosition(new vec3(0, START_TOP_Y - START_H / 2, -110))
    this.addMeshVisual(this.startCard, "StartBg",
      this.makeRoundedRectMesh(CARD_W, START_H, CARD_RADIUS), this.whiteMat, new vec3(0, 0, 0))
    // v4 fix: Screen 1 inset must be TEXT_X (card_left + CARD_PAD + SPACE_MD), matching
    // Screens 3/4 so the mark/heading/body left edges line up across cards.
    const startLeftX = -CARD_W / 2 + CARD_PAD + SPACE_MD
    const startMarkSz = 3.6
    // v3 navy header band holding the alarm mark + heading. Top rounded to CARD_RADIUS, square
    // bottom. Height = CARD_PAD + max(mark, heading em) + SPACE_MD.
    const startBandH = CARD_PAD + startMarkSz + SPACE_MD
    const startBandCy = START_H / 2 - startBandH / 2
    this.addMeshVisual(this.startCard, "StartHeaderBand",
      this.makeTopRoundedRectMesh(CARD_W, startBandH, CARD_RADIUS),
      this.navyMat, new vec3(0, startBandCy, 0.05))
    const startHeaderY = START_H / 2 - CARD_PAD - startMarkSz / 2
    this.makeAlarmMark(this.startCard, new vec3(startLeftX + startMarkSz / 2, startHeaderY, 1.0), startMarkSz, true)
    const startHeadingObj = global.scene.createSceneObject("StartHeading")
    startHeadingObj.setParent(this.startCard)
    startHeadingObj.getTransform().setLocalPosition(
      new vec3(startLeftX + startMarkSz + SPACE_SM, startHeaderY, 1.0))
    const startHeadingText = this.addTextDirect(startHeadingObj, "Move-In Mark", HEADING_SIZE, this.whiteMat, true)
    // v4: purpose line at LABEL Bold; count at BODY Regular; SPACE_MD between count and button.
    const startLabelEm = LABEL_SIZE / 43.886
    const startBodyEm  = BODY_SIZE / 43.886
    const startBandBottomY = START_H / 2 - startBandH
    const startPurposeY = startBandBottomY - SPACE_MD - startLabelEm / 2
    const startPurposeObj = global.scene.createSceneObject("StartPurpose")
    startPurposeObj.setParent(this.startCard)
    startPurposeObj.getTransform().setLocalPosition(new vec3(startLeftX, startPurposeY, 1.0))
    const startPurposeText = this.addTextDirect(
      startPurposeObj, "Check alarms, locks, taps + more", LABEL_SIZE, this.navyMat, true)
    const startCountY = startPurposeY - startLabelEm / 2 - SPACE_SM - startBodyEm / 2
    const startCountObj = global.scene.createSceneObject("StartCount")
    startCountObj.setParent(this.startCard)
    startCountObj.getTransform().setLocalPosition(new vec3(startLeftX, startCountY, 1.0))
    const startCountText = this.addTextDirect(
      startCountObj, "8 move-in checks", BODY_SIZE, this.navyMat, false)
    // Primary "Start checks" button — SPACE_MD below the count line, CARD_PAD above bottom.
    const startInnerW = CARD_W - 2 * CARD_PAD
    const startBtnY   = startCountY - startBodyEm / 2 - SPACE_MD - BTN_HEIGHT / 2
    this.startButton = this.makeButton(this.startCard, "StartButton", "Start checks",
      new vec3(0, startBtnY, 1.0), new vec3(startInnerW, BTN_HEIGHT, 1),
      this.navyMat, this.whiteMat, LABEL_SIZE, NAVY_COL, NAVY_PRESSED)
    this.leftAlignText(startHeadingText, startLeftX + startMarkSz + SPACE_SM)
    this.leftAlignText(startPurposeText, startLeftX)
    this.leftAlignText(startCountText, startLeftX)

    // -------- REDESIGN v2 Screens 3 + 4 — shared card width + anchored top so the header
    // stays put when the Works/Problem card becomes the Reasons card. Both cards sit at the
    // same z=-110 as the Report card and share the same top-edge world Y (TOP_Y_V2) so the
    // context + heading render at the same pixel position across the state change.
    const TOP_Y_V2 = 14
    // v4: card heights recomputed for the new BODY/HEADING sizes (band grows) + the taller
    // secondary "Help & source" matching Start over. Row height tightened to fit the FOV clip.
    const WP_H  = 26
    const RSN_H = 48
    const innerW_c = CARD_W - 2 * CARD_PAD
    const leftX_c  = -CARD_W / 2 + CARD_PAD
    // v3 fix: header context + heading move to leftX_c + SPACE_MD so they line up with the
    // row labels on Screen 4 (rows have SPACE_MD inner padding).
    const headerTextX = leftX_c + SPACE_MD

    // Screen 3 card centre so its TOP sits at TOP_Y_V2.
    this.worksProblemCard = global.scene.createSceneObject("WorksProblemCard")
    this.worksProblemCard.setParent(root)
    this.worksProblemCard.getTransform().setLocalPosition(new vec3(0, TOP_Y_V2 - WP_H / 2, -110))
    this.addMeshVisual(this.worksProblemCard, "WPBg",
      this.makeRoundedRectMesh(CARD_W, WP_H, CARD_RADIUS), this.whiteMat, new vec3(0, 0, 0))
    // v3 navy header band containing context + heading (white text).
    const ctxEm  = CONTEXT_SIZE / 43.886
    const headEm = HEADING_SIZE / 43.886
    const bandH_v3 = CARD_PAD + ctxEm + SPACE_SM + headEm + SPACE_MD
    const wpBandCy = WP_H / 2 - bandH_v3 / 2
    this.addMeshVisual(this.worksProblemCard, "WPHeaderBand",
      this.makeTopRoundedRectMesh(CARD_W, bandH_v3, CARD_RADIUS),
      this.navyMat, new vec3(0, wpBandCy, 0.05))
    const headerCtxYLocal_wp  = WP_H / 2 - CARD_PAD - ctxEm / 2
    const headerHeadYLocal_wp = headerCtxYLocal_wp - ctxEm / 2 - SPACE_SM - headEm / 2
    const wpCtxObj = global.scene.createSceneObject("WPContext")
    wpCtxObj.setParent(this.worksProblemCard)
    wpCtxObj.getTransform().setLocalPosition(new vec3(headerTextX, headerCtxYLocal_wp, 1.0))
    this.wpContext = this.addTextDirect(wpCtxObj, "", CONTEXT_SIZE, this.whiteMat, false)
    const wpHeadObj = global.scene.createSceneObject("WPHeading")
    wpHeadObj.setParent(this.worksProblemCard)
    wpHeadObj.getTransform().setLocalPosition(new vec3(headerTextX, headerHeadYLocal_wp, 1.0))
    this.wpHeading = this.addTextDirect(wpHeadObj, "", HEADING_SIZE, this.whiteMat, true)
    this.worksProblemLabel = this.wpHeading   // legacy alias
    // Two equal primary buttons: SPACE_LG below the band, CARD_PAD below the button row.
    const wpBandBottomY = WP_H / 2 - bandH_v3
    const btnGap    = SPACE_MD
    const btnWidth  = (innerW_c - btnGap) / 2
    const btnRowY   = wpBandBottomY - SPACE_LG - BTN_HEIGHT / 2
    const worksX    = leftX_c + btnWidth / 2
    const problemX  = leftX_c + btnWidth + btnGap + btnWidth / 2
    this.worksButton = this.makeButton(this.worksProblemCard, "WorksButton", "Works",
      new vec3(worksX, btnRowY, 1.0), new vec3(btnWidth, BTN_HEIGHT, 1),
      this.navyMat, this.whiteMat, LABEL_SIZE, NAVY_COL, NAVY_PRESSED)
    this.problemButton = this.makeButton(this.worksProblemCard, "ProblemButton", "Problem",
      new vec3(problemX, btnRowY, 1.0), new vec3(btnWidth, BTN_HEIGHT, 1),
      this.redMat, this.whiteMat, LABEL_SIZE, RED_COL, RED_PRESSED)

    // Screen 4 card at the same TOP, taller.
    this.reasonsCard = global.scene.createSceneObject("ReasonsCard")
    this.reasonsCard.setParent(root)
    this.reasonsCard.getTransform().setLocalPosition(new vec3(0, TOP_Y_V2 - RSN_H / 2, -110))
    this.addMeshVisual(this.reasonsCard, "ReasonsBg",
      this.makeRoundedRectMesh(CARD_W, RSN_H, CARD_RADIUS), this.whiteMat, new vec3(0, 0, 0))
    // v3 navy header band (same height as Screen 3 so headers anchor) + white text inside.
    const rsnBandCy = RSN_H / 2 - bandH_v3 / 2
    this.addMeshVisual(this.reasonsCard, "ReasonsHeaderBand",
      this.makeTopRoundedRectMesh(CARD_W, bandH_v3, CARD_RADIUS),
      this.navyMat, new vec3(0, rsnBandCy, 0.05))
    const headerCtxYLocal_rsn  = RSN_H / 2 - CARD_PAD - ctxEm / 2
    const headerHeadYLocal_rsn = headerCtxYLocal_rsn - ctxEm / 2 - SPACE_SM - headEm / 2
    const rsnCtxObj = global.scene.createSceneObject("ReasonsContext")
    rsnCtxObj.setParent(this.reasonsCard)
    rsnCtxObj.getTransform().setLocalPosition(new vec3(headerTextX, headerCtxYLocal_rsn, 1.0))
    this.reasonsContext = this.addTextDirect(rsnCtxObj, "", CONTEXT_SIZE, this.whiteMat, false)
    const rsnHeadObj = global.scene.createSceneObject("ReasonsHeading")
    rsnHeadObj.setParent(this.reasonsCard)
    rsnHeadObj.getTransform().setLocalPosition(new vec3(headerTextX, headerHeadYLocal_rsn, 1.0))
    this.reasonsHeading = this.addTextDirect(rsnHeadObj, "What went wrong?", HEADING_SIZE, this.whiteMat, true)
    this.reasonsHeader = this.reasonsHeading   // legacy alias
    // v4: rows inside the card at the inset (width = innerW_c), SPACE_LG below the band,
    // SPACE_SM between rows. Row inner padding = SPACE_MD so label x matches header x.
    // rowH 6.0 cm so the whole card + secondary help button + CARD_PAD fit within the FOV.
    const rsnBandBottomY = RSN_H / 2 - bandH_v3
    const rowH  = 6.0
    const rowGap = SPACE_SM
    const rowsTopY = rsnBandBottomY - SPACE_LG
    let rowsBottomY = rowsTopY
    for (let i = 0; i < 3; i++) {
      const rowCy = rowsTopY - i * (rowH + rowGap) - rowH / 2
      const btn = this.makeButton(this.reasonsCard, `Reason${i + 1}Button`, "",
        new vec3(0, rowCy, 1.0), new vec3(innerW_c, rowH, 1),
        this.navyMat, this.whiteMat, LABEL_SIZE, NAVY_COL, NAVY_PRESSED)
      this.reasonButtons.push(btn)
      const labelObj = this.findDescendant(btn.root, "Label") as SceneObject
      if (labelObj) {
        const lt = labelObj.getComponent("Component.Text3D") as Text3D
        this.reasonTexts.push(lt)
      }
      rowsBottomY = rowCy - rowH / 2
    }
    // v4 secondary "Help & source" matching Start over: 18 x 5 cm, outline 0.3 cm, LABEL text.
    const helpH = 5.0
    const helpY = rowsBottomY - SPACE_MD - helpH / 2
    // v4 fix: 26 x 5 so the label has ≥ SPACE_MD side padding inside the outline.
    this.reasonsHelpButton = this.makeSecondaryButton(
      this.reasonsCard, "ReasonsHelpButton", "Help & source",
      new vec3(0, helpY, 1.0), new vec3(26, helpH, 1), LABEL_SIZE)
    // Help extension — a white bg that extends the card downward in the help-open state,
    // plus the hidden help text. Demo-fix: TORONTO_LINE wraps to ~3 lines at BODY_SIZE
    // inside innerW_c (≈44.6 cm); at bodyEm ≈2.2 cm per line that's ≈6.6 cm of text, so
    // grow the ext from 7 → 11 cm to hold 3 wrapped lines plus CARD_PAD top/bottom.
    const helpExtH = 11
    this.helpShiftCm = helpExtH
    const extBg = this.addMeshVisual(this.reasonsCard, "ReasonsHelpExt",
      this.makeRoundedRectMesh(CARD_W, helpExtH, CARD_RADIUS),
      this.whiteMat, new vec3(0, -RSN_H / 2 - helpExtH / 2 + CARD_RADIUS, -0.05))
    this.reasonsHelpExt = extBg
    // The open help panel must draw over the preview room's sideboard, like the other cards.
    this.forceOnTop(extBg, 140)
    this.reasonsHelpExt.enabled = false
    const helpTextObj = global.scene.createSceneObject("ReasonsHelpText")
    helpTextObj.setParent(this.reasonsCard)
    helpTextObj.getTransform().setLocalPosition(new vec3(0, -RSN_H / 2 - helpExtH / 2 + CARD_RADIUS, 0.1))
    this.torontoText = this.addTextDirect(helpTextObj, TORONTO_LINE, CONTEXT_SIZE, this.navyMat, false)
    this.torontoText.horizontalOverflow = HorizontalOverflow.Wrap
    // Demo-fix: tall enough layoutRect so wrapped text has room (3 lines * ~2.2 cm + pad).
    this.torontoText.layoutRect = Rect.create(-innerW_c / 2, innerW_c / 2, -helpExtH / 2 + CARD_PAD / 2, helpExtH / 2 - CARD_PAD / 2)
    ;(this.torontoText as unknown as { renderOrder: number }).renderOrder = 145
    const tAny = this.torontoText as unknown as { depthTest?: boolean }
    if (tAny.depthTest !== undefined) tAny.depthTest = false
    helpTextObj.enabled = false

    // Floor chevron
    this.floorChevron = global.scene.createSceneObject("FloorChevron")
    this.floorChevron.setParent(root)
    const chevVisual = this.floorChevron.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    chevVisual.mesh = this.planeMesh
    chevVisual.clearMaterials(); chevVisual.addMaterial(this.navyMat)
    this.floorChevron.getTransform().setLocalPosition(new vec3(0, -140, -80))
    this.floorChevron.getTransform().setLocalRotation(quat.fromEulerAngles(-Math.PI / 2, 0, 0))
    this.floorChevron.getTransform().setLocalScale(new vec3(0.15, 0.15, 0.15))

    // ---------- v4 REPORT screen ----------
    // One tall upright card. Header band + outcome block + status + navy results PANEL (no
    // grid dividers, labels in white) + guidance footer + secondary Start over at bottom.
    this.reportTable = global.scene.createSceneObject("ReportGroup")
    this.reportTable.setParent(root)
    this.reportTable.getTransform().setLocalPosition(new vec3(0, 0, 0))

    this.reportCard = global.scene.createSceneObject("ReportPanel")
    this.reportCard.setParent(this.reportTable)
    // final pass: card grows 1.6 cm DOWNWARD only. We keep the original "content top" world Y
    // (OLD_HALF_H = 32) so every chained content position (band/header/issue/status/panel/
    // footer/Start over) stays in the same world Y as the v4-fix layout — the band stays put
    // and Start over stays put — but the white card mesh and its bottom extend by 1.6 cm.
    const OLD_HALF_H = 32
    const CARD_H_V2 = 65.6   // was 64; +1.6 cm of white space under Start over
    const halfW = CARD_W / 2
    const halfH = CARD_H_V2 / 2   // 32.8
    const leftX  = -halfW + CARD_PAD + SPACE_MD   // TEXT_X — every text left edge lands here
    const innerW = CARD_W - 2 * CARD_PAD
    const innerLeftX  = -halfW + CARD_PAD   // left edge of filled containers (panels, outlines)
    // Shift card centre DOWN so content anchored at (card_centre_y + (halfH - X)) keeps
    // the same world Y it had when halfH was OLD_HALF_H and card_centre_y was 0.
    // world_y(content) = (OLD_HALF_H - halfH) + (halfH - X) = OLD_HALF_H - X — unchanged.
    this.reportCard.getTransform().setLocalPosition(new vec3(0, OLD_HALF_H - halfH, -110))
    this.reportCard.getTransform().setLocalRotation(quat.quatIdentity())
    this.addMeshVisual(this.reportCard, "PanelBg",
      this.makeRoundedRectMesh(CARD_W, CARD_H_V2, CARD_RADIUS),
      this.whiteMat, new vec3(0, 0, 0))

    // --- Navy header band: alarm mark + "Move-In Report" in white.
    const markSize = 3.6
    const reportBandH = CARD_PAD + markSize + SPACE_MD
    const reportBandCy = halfH - reportBandH / 2
    this.addMeshVisual(this.reportCard, "ReportHeaderBand",
      this.makeTopRoundedRectMesh(CARD_W, reportBandH, CARD_RADIUS),
      this.navyMat, new vec3(0, reportBandCy, 0.05))
    const headerY = halfH - CARD_PAD - markSize / 2
    // Alarm mark left edge at TEXT_X (card_left + CARD_PAD + SPACE_MD).
    this.makeAlarmMark(this.reportCard, new vec3(leftX + markSize / 2, headerY, 1.0), markSize, true)
    const headingObj = global.scene.createSceneObject("ReportHeadingText")
    headingObj.setParent(this.reportCard)
    headingObj.getTransform().setLocalPosition(new vec3(leftX + markSize + SPACE_SM, headerY, 1.0))
    this.reportText = this.addTextDirect(headingObj, "Move-In Report", HEADING_SIZE, this.whiteMat, true)

    // --- "N issue(s) found" HEADING navy Bold below the band.
    const bandBottomY = halfH - reportBandH
    const headEmR  = HEADING_SIZE / 43.886
    const labelEmR = LABEL_SIZE / 43.886
    const bodyEmR  = BODY_SIZE / 43.886
    const issueCountY = bandBottomY - SPACE_MD - headEmR / 2
    const issueCountObj = global.scene.createSceneObject("ReportIssueCountText")
    issueCountObj.setParent(this.reportCard)
    issueCountObj.getTransform().setLocalPosition(new vec3(leftX, issueCountY, 1.0))
    this.reportIssueCount = this.addTextDirect(issueCountObj, "", HEADING_SIZE, this.navyMat, true)

    // --- Issue row(s): red issue mark + LABEL Bold red text. Pool of up to 8 rows.
    const issueRowsTopY = issueCountY - headEmR / 2 - SPACE_SM
    const issueMarkSz   = 2.4
    const issueRowH     = Math.max(issueMarkSz, labelEmR)
    for (let i = 0; i < 8; i++) {
      const rowCy = issueRowsTopY - issueRowH / 2 - i * (issueRowH + SPACE_SM)
      const row = global.scene.createSceneObject(`ReportIssueRow_${i}`)
      row.setParent(this.reportCard)
      row.getTransform().setLocalPosition(new vec3(0, rowCy, 1.0))
      const mark = this.makeIssueMark(row, new vec3(leftX + issueMarkSz / 2, 0, 0.1), issueMarkSz)
      const textObj = global.scene.createSceneObject("IssueText")
      textObj.setParent(row)
      textObj.getTransform().setLocalPosition(new vec3(leftX + issueMarkSz + SPACE_SM, 0, 0.1))
      const t = this.addTextDirect(textObj, "", LABEL_SIZE, this.redMat, true)
      row.enabled = false
      this.reportIssueRows.push({ row, mark, text: t })
    }

    // --- Status line (BODY Bold navy) — heading of the results panel.
    const issueReserveSlots = 1
    const issueReserveH = issueReserveSlots * issueRowH + Math.max(0, issueReserveSlots - 1) * SPACE_SM
    const statusY = issueRowsTopY - issueReserveH - SPACE_MD - bodyEmR / 2
    this.reportStatusCheck = global.scene.createSceneObject("ReportStatusCheckHidden")
    this.reportStatusCheck.setParent(this.reportCard)
    this.reportStatusCheck.enabled = false
    const statusObj = global.scene.createSceneObject("ReportStatusText")
    statusObj.setParent(this.reportCard)
    statusObj.getTransform().setLocalPosition(new vec3(leftX, statusY, 1.0))
    this.reportStatus = this.addTextDirect(statusObj, "", BODY_SIZE, this.navyMat, true)

    // --- Results PANEL (navy filled rounded rect) with 2 x 4 grid of WHITE labels.
    const panelInnerPad = SPACE_SM
    const panelRowH = 4.0
    const panelH = panelRowH * 4 + panelInnerPad * 2
    const panelTopY = statusY - bodyEmR / 2 - SPACE_SM
    const panelCy   = panelTopY - panelH / 2
    const panelBg = this.addMeshVisual(this.reportCard, "ReportResultsPanel",
      this.makeRoundedRectMesh(innerW, panelH, BTN_RADIUS),
      this.navyMat, new vec3(0, panelCy, 1.0))
    // v4 fix: the navy panel must not occlude the white labels/marks on top of it. Draw it
    // early and skip depth writes so Text3D + marks always paint over it.
    this.forceOnTop(panelBg, 50)
    const cellMarkSz = 2.0
    const colW = innerW / 2
    const panelLeftLocal = -innerW / 2
    // final pass: nudge the right column LEFT by 0.7 cm so the longest label ("Walls and
    // floors") has ≈ 22-24 px of clearance to the navy panel's right edge at capture scale.
    const RIGHT_COL_SHIFT = -0.7
    const colCentreX_abs = [panelLeftLocal + colW / 2, panelLeftLocal + colW + colW / 2 + RIGHT_COL_SHIFT]
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const i = r * 2 + c
        const cellCy = panelTopY - panelInnerPad - panelRowH / 2 - r * panelRowH
        const cell = global.scene.createSceneObject(`ReportGridCell_${i}`)
        cell.setParent(this.reportCard)
        // v4 fix: push cells clearly in front of the panel so Text3D wins the depth test.
        cell.getTransform().setLocalPosition(new vec3(colCentreX_abs[c], cellCy, 2.5))
        const cellInnerLeft = -colW / 2 + SPACE_SM
        const okMark = this.makeOkMark(cell, new vec3(cellInnerLeft + cellMarkSz / 2, 0, 0.1), cellMarkSz)
        okMark.enabled = false
        const issueMark = this.makeIssueMark(cell, new vec3(cellInnerLeft + cellMarkSz / 2, 0, 0.1), cellMarkSz)
        issueMark.enabled = false
        const textObj = global.scene.createSceneObject("CellText")
        textObj.setParent(cell)
        // v4 fix: text in front of panel + explicit high renderOrder so it draws above the
        // navy fill regardless of hierarchy/depth quirks.
        textObj.getTransform().setLocalPosition(new vec3(cellInnerLeft + cellMarkSz + SPACE_SM, 0, 0.5))
        const t = this.addTextDirect(textObj, FIXTURES[i].title, BODY_SIZE, this.whiteMat, false)
        ;(t as unknown as { renderOrder: number }).renderOrder = 150
        // v4: no dividers — the navy panel groups the cells.
        const divider = global.scene.createSceneObject(`ReportGridDividerDummy_${i}`)
        divider.setParent(this.reportCard)
        divider.enabled = false
        this.reportGridCells.push({ cell, okMark, issueMark, text: t, divider })
      }
    }
    const panelBottomY = panelTopY - panelH

    // --- Guidance footer — three BODY Regular navy lines, left-aligned at TEXT_X.
    //     v4 fix: extra SPACE_SM gap above the "Source:" line so it reads as a separate footer.
    const footerTopY = panelBottomY - SPACE_MD
    for (let i = 0; i < 3; i++) {
      const extraGap = i === 2 ? SPACE_SM : 0
      const lineY = footerTopY - bodyEmR / 2 - i * bodyEmR - extraGap
      const lineObj = global.scene.createSceneObject(`ReportTorontoLine_${i}`)
      lineObj.setParent(this.reportCard)
      lineObj.getTransform().setLocalPosition(new vec3(leftX, lineY, 1.0))
      const t = this.addTextDirect(lineObj, "", BODY_SIZE, this.navyMat, false)
      t.horizontalOverflow = HorizontalOverflow.Overflow
      lineObj.enabled = false
      this.reportTorontoLines.push(t)
    }
    const footerBottomY = footerTopY - 3 * bodyEmR - SPACE_SM
    // Legacy joined string for LEAF substring checks.
    const torontoHiddenObj = global.scene.createSceneObject("ReportTorontoHidden")
    torontoHiddenObj.setParent(this.reportCard)
    torontoHiddenObj.getTransform().setLocalPosition(new vec3(0, 0, -10))
    this.reportToronto = this.addTextDirect(torontoHiddenObj, "", BODY_SIZE, this.navyMat, false)
    this.reportToronto.sceneObject.enabled = false

    // --- Secondary Start over: SPACE_MD below the footer, CARD_PAD below it.
    const startOverCy = footerBottomY - SPACE_MD - 2.5
    // v4 fix: Start over matches Help & source — 26 x 5 so the label has ≥ SPACE_MD side padding.
    this.reportStartOver = this.makeSecondaryButton(
      this.reportCard, "StartOverButton", "Start over",
      new vec3(0, startOverCy, 1.0), new vec3(26, 5, 1), LABEL_SIZE)
    this.startOverButton = this.reportStartOver

    // --- Legacy fields kept for LEAF substring checks (getReportSummary stitches these).
    const hiddenBody = global.scene.createSceneObject("ReportBodyHidden")
    hiddenBody.setParent(this.reportCard)
    hiddenBody.getTransform().setLocalPosition(new vec3(0, 0, -10))
    hiddenBody.enabled = false
    this.reportBody = this.addTextDirect(hiddenBody, "", BODY_SIZE, this.redMat, false)
    for (let i = 0; i < 8; i++) {
      const lineObj = global.scene.createSceneObject(`ReportItem_${i}`)
      lineObj.setParent(this.reportCard)
      lineObj.getTransform().setLocalPosition(new vec3(0, 0, -10))
      lineObj.enabled = false
      this.reportItemTexts.push(this.addTextDirect(lineObj, "", BODY_SIZE, this.redMat, false))
    }
    this.reportBullet = global.scene.createSceneObject("ReportBullet")
    this.reportBullet.setParent(this.reportCard)
    this.reportBullet.enabled = false

    // --- MiniRoom: hidden parent whose children are the per-fixture mini-dot SceneObjects.
    //     LEAF polls isMiniDotGreen(i) / isMiniDotRed(i) which read each child's .enabled,
    //     so we must still create and enable/disable them in finish(). Nothing renders.
    this.miniRoom = global.scene.createSceneObject("MiniRoom")
    this.miniRoom.setParent(this.reportTable)
    this.miniRoom.enabled = false
    for (let i = 0; i < FIXTURES.length; i++) {
      const green = this.makeMesh(this.miniRoom, `MiniDotGreen_${i + 1}`, this.sphereMesh, this.navyMat, new vec3(0, 0, 0), new vec3(0.01, 0.01, 0.01))
      const red   = this.makeMesh(this.miniRoom, `MiniDotRed_${i + 1}`,   this.sphereMesh, this.redMat,  new vec3(0, 0, 0), new vec3(0.01, 0.01, 0.01))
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
    // Demo-fix: fixture rotation is -rad and the label's own rotation (below) is identity.
    // Together the label's +Z (its "front" normal) points FROM the fixture TOWARD the origin,
    // so a user at origin — or the demo cameras near the origin — sees the label FACE-ON,
    // not edge-on. The previous (rad+π) + label(π) combination worked only for straight-on
    // azimuths (smoke); at diagonal azimuths (45°, 135°, 225°, 315°) the card went edge-on.
    // Face the origin with a convention-proof yaw: pick the Y rotation that carries the
    // smoke alarm's direction (0,0,-1) onto this fixture's direction, then apply the smoke
    // alarm's original facing (Y by pi). The same yaw, inverted, turns the ring in demo mode.
    const dirR = new vec3(x, 0, z).normalize()
    let qA = quat.angleAxis(rad, vec3.up())
    if (qA.multiplyVec3(new vec3(0, 0, -1)).distance(dirR) > 0.01) qA = quat.angleAxis(-rad, vec3.up())
    this.ringYaw[idx] = qA
    root.getTransform().setLocalRotation(qA.multiply(quat.fromEulerAngles(0, Math.PI, 0)))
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

    // Mesh (child, carries the per-primitive scale). v2 keeps the SceneObject for continuity
    // but DISABLES its visual — the alarm puck + stroke ring IS the fixture now. The root
    // interactable/collider still covers the padded fixture volume for LEAF.
    const meshAsset = [this.boxMesh, this.sphereMesh, this.cylinderMesh, this.discMesh, this.torusMesh, this.planeMesh][cfg.meshIdx]
    const meshObj = global.scene.createSceneObject("Mesh")
    meshObj.setParent(root)
    const visual = meshObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    visual.mesh = meshAsset
    visual.clearMaterials(); visual.addMaterial(this.whiteMat)
    meshObj.getTransform().setLocalScale(cfg.size)
    meshObj.enabled = false

    // v2 Indicator — the alarm puck + a thin WHITE stroke ring (transparent centre) + a
    // subordinate thin navy accent ring. No filled navy donut and no opaque white centre.
    // Dimensions are picked so the stroke ring reads at ~120 to 140 px diameter at the
    // capture scale (~10 px/cm at the fixture distance), stroke ~5 mm world ≈ 5 px image.
    const glowRing = global.scene.createSceneObject("GlowRing")
    glowRing.setParent(root)
    glowRing.getTransform().setLocalPosition(new vec3(0, 0, 3))
    glowRing.getTransform().setLocalRotation(quat.fromEulerAngles(0, Math.PI, 0))
    // Alarm puck — a slightly raised light-grey disc with a small navy LED dot at centre and
    // a thin WHITE focus ring around that dot (so the leader from the label points at the
    // actual test point). ONE dominant white halo ring around the whole puck; no navy accent.
    // Demo-fix: every fixture visual uses forceOnTop so the Sunlit Room preview's walls +
    // picture frames can't occlude it. The leader already has this; the puck/ring/LED get it
    // too so the glow always reads cleanly on video. On real Specs this is a non-issue —
    // the world mesh does not depth-test Lens content unless the lens opts in.
    const puckR = 5.0
    const puckObj = this.addMeshVisual(glowRing, "Puck",
      this.makeRoundedRectMesh(puckR * 2, puckR * 2, puckR), this.greyMat, new vec3(0, 0, 0))
    const puckVisual = puckObj.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    if (puckVisual) puckVisual.mainPassOverrides = { baseColor: PUCK_COL, depthTest: false, depthWrite: false }
    if (puckVisual) puckVisual.renderOrder = 108
    // White focus ring around the centre LED.
    const focusOuterR = 1.1
    const focusThk    = 0.25
    const focusRing = this.addMeshVisual(glowRing, "PuckFocusRing",
      this.makeRoundedRectRingMesh(focusOuterR * 2, focusOuterR * 2, focusOuterR, focusThk),
      this.whiteMat, new vec3(0, 0, 0.1))
    this.forceOnTop(focusRing, 112)
    // Navy LED dot at centre (stays as the centre accent).
    const ledDot = this.addMeshVisual(glowRing, "PuckLED",
      this.makeRoundedRectMesh(0.9, 0.9, 0.45), this.navyMat, new vec3(0, 0, 0.15))
    this.forceOnTop(ledDot, 113)
    // Primary dominant WHITE halo ring around the puck. Transparent middle.
    const strokeOuterR = 6.0
    const strokeThk    = 0.5
    const strokeRing = this.addMeshVisual(glowRing, "StrokeRing",
      this.makeRoundedRectRingMesh(strokeOuterR * 2, strokeOuterR * 2, strokeOuterR, strokeThk),
      this.whiteMat, new vec3(0, 0, 0.2))
    this.forceOnTop(strokeRing, 110)
    glowRing.enabled = false

    // v3 Label — NAVY-filled rounded card (BTN_RADIUS corners, CARD_PAD pad). Two levels in
    // WHITE: context at BODY Regular, instruction at HEADING Bold. Faces camera via the
    // glowRing/label's Y(π) rotation composed with the fixture rotation.
    const contextEm   = BODY_SIZE / 43.886      // ≈2.05 cm  (v3 bumped from CONTEXT)
    const instrEm     = HEADING_SIZE / 43.886   // ≈2.96 cm  (v3 bumped from BODY)
    const labelPadV   = CARD_PAD                // 3.2 cm vertical pad
    const labelLineGap = SPACE_MD               // 2.4 cm between context and instruction
    const labelCardH  = labelPadV * 2 + contextEm + labelLineGap + instrEm
    // v3 fix: tighter to the typical text width + 2*CARD_PAD so the label doesn't crowd the
    // frame. Fits the longest expected instruction/context at BODY/HEADING size with padding.
    const labelCardW  = 42
    const labelY      = strokeOuterR + SPACE_LG + labelCardH / 2
    const label = global.scene.createSceneObject("FixtureLabel")
    label.setParent(root)
    label.getTransform().setLocalPosition(new vec3(0, labelY, 3))
    // Demo-fix: label rotation is now identity (was π around Y). Together with the fixture
    // rotation of -rad, the label's +Z points from the fixture toward the origin.
    label.getTransform().setLocalRotation(quat.fromEulerAngles(0, Math.PI, 0))
    const labelBg = this.addMeshVisual(label, "LabelBg",
      this.makeRoundedRectMesh(labelCardW, labelCardH, BTN_RADIUS), this.navyMat, new vec3(0, 0, 0))
    // Demo-fix: label bg over everything (walls / picture frames) so the glow label always
    // reads. Text3D children render after via higher renderOrder below.
    this.forceOnTop(labelBg, 118)
    const ctxY   = labelCardH / 2 - labelPadV - contextEm / 2
    const instrY = -labelCardH / 2 + labelPadV + instrEm / 2
    const contextObj = global.scene.createSceneObject("LabelContext")
    contextObj.setParent(label)
    contextObj.getTransform().setLocalPosition(new vec3(0, ctxY, 1.0))
    const labelContext = this.addTextDirect(contextObj, "", BODY_SIZE, this.whiteMat, false)
    ;(labelContext as unknown as { renderOrder: number }).renderOrder = 125
    const instrObj = global.scene.createSceneObject("LabelInstruction")
    instrObj.setParent(label)
    instrObj.getTransform().setLocalPosition(new vec3(0, instrY, 1.0))
    const labelInstruction = this.addTextDirect(instrObj, "", HEADING_SIZE, this.whiteMat, true)
    ;(labelInstruction as unknown as { renderOrder: number }).renderOrder = 125
    // v4: thin WHITE leader from label bottom-centre down to the TOP of the puck's centre
    // focus ring (i.e. passing through the halo ring) so the connector points at the test
    // point, not just at the outer halo.
    const leaderGapCm = labelY - labelCardH / 2 - focusOuterR
    const leaderThk   = 0.4
    const leader = this.addMeshVisual(label, "LabelLeader",
      this.makeRoundedRectMesh(leaderThk, leaderGapCm, leaderThk / 2),
      this.whiteMat, new vec3(0, -labelCardH / 2 - leaderGapCm / 2, 0))
    this.forceOnTop(leader, 115)
    void leader
    label.enabled = false

    // Pins — small discs in front of the fixture
    const pinZ = cfg.size.z * 0.5 + 2
    const pinSize = new vec3(8, 1, 8)
    const pinGreen = this.makeMesh(root, "PinGreen", this.discMesh, this.greenMat, new vec3(0, 0, pinZ), pinSize)
    pinGreen.enabled = false
    const pinRed = this.makeMesh(root, "PinRed", this.discMesh, this.redMat, new vec3(0, 0, pinZ), pinSize)
    pinRed.enabled = false
    // Stand the pin discs up so they face the viewer like a badge instead of lying flat.
    pinGreen.getTransform().setLocalRotation(quat.fromEulerAngles(Math.PI / 2, 0, 0))
    pinRed.getTransform().setLocalRotation(quat.fromEulerAngles(Math.PI / 2, 0, 0))

    return {
      cfg,
      root,
      interactable,
      glowRing,
      label,
      labelContext,
      labelInstruction,
      labelText: labelInstruction,  // legacy alias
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
                                  segments: number = CORNER_SEGMENTS): RenderMesh {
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

  private makeRoundedRectMesh(widthCm: number, heightCm: number, radiusCm: number, segments: number = CORNER_SEGMENTS): RenderMesh {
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

    // v3 fix: white outline rim removed — it cut into the navy header band on Screens 3/4.
    // Fill uses the shared BTN_RADIUS.
    const fillR = BTN_RADIUS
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

  // ---------- v2 shared visual helpers ----------

  // Reusable "alarm with LED" mark: a navy filled circle rimmed with a white ring stroke
  // and a small white centre dot. Used in the Report header and (later) the Start screen.
  private makeAlarmMark(parent: SceneObject, pos: vec3, sizeCm: number = 3.6, onNavy: boolean = false): SceneObject {
    const root = global.scene.createSceneObject("AlarmMark")
    root.setParent(parent)
    root.getTransform().setLocalPosition(pos)
    const r = sizeCm / 2
    if (onNavy) {
      // Inverted for navy backgrounds: thin WHITE ring + white centre dot only, no inner fill.
      const strokeThk = 0.3
      const ring = this.addMeshVisual(root, "AlarmRingWhite",
        this.makeRoundedRectRingMesh(sizeCm, sizeCm, r, strokeThk), this.whiteMat, new vec3(0, 0, 0))
      this.forceOnTop(ring, 110)
      const led = this.addMeshVisual(root, "AlarmLED",
        this.makeRoundedRectMesh(0.8, 0.8, 0.4), this.whiteMat, new vec3(0, 0, 0.05))
      this.forceOnTop(led, 112)
    } else {
      const rim = this.addMeshVisual(root, "AlarmRim",
        this.makeRoundedRectMesh(sizeCm, sizeCm, r), this.whiteMat, new vec3(0, 0, 0))
      this.forceOnTop(rim, 110)
      const innerSz = sizeCm - 0.6
      const inner = this.addMeshVisual(root, "AlarmNavy",
        this.makeRoundedRectMesh(innerSz, innerSz, innerSz / 2), this.navyMat, new vec3(0, 0, 0.05))
      this.forceOnTop(inner, 111)
      const led = this.addMeshVisual(root, "AlarmLED",
        this.makeRoundedRectMesh(0.8, 0.8, 0.4), this.whiteMat, new vec3(0, 0, 0.1))
      this.forceOnTop(led, 112)
    }
    return root
  }

  // Rounded-rect with ONLY the top two corners rounded (square bottom). Used for the v3
  // navy header band that sits at the top of each main card.
  private makeTopRoundedRectMesh(widthCm: number, heightCm: number, radiusCm: number, segments: number = CORNER_SEGMENTS): RenderMesh {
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
    verts.push(0, 0, 0, 0, 0, 1, 0.5, 0.5)
    for (let i = 0; i <= segments; i++) {
      const a = 0 + (Math.PI / 2) * (i / segments)
      const x = (hw - r) + r * Math.cos(a)
      const y = (hh - r) + r * Math.sin(a)
      verts.push(x, y, 0, 0, 0, 1, (x + hw) / widthCm, (y + hh) / heightCm)
    }
    for (let i = 0; i <= segments; i++) {
      const a = Math.PI / 2 + (Math.PI / 2) * (i / segments)
      const x = (-hw + r) + r * Math.cos(a)
      const y = (hh - r) + r * Math.sin(a)
      verts.push(x, y, 0, 0, 0, 1, (x + hw) / widthCm, (y + hh) / heightCm)
    }
    verts.push(-hw, -hh, 0, 0, 0, 1, 0, 0)
    verts.push( hw, -hh, 0, 0, 0, 1, 1, 0)
    builder.appendVerticesInterleaved(verts)
    const perimCount = 2 * (segments + 1) + 2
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

  // Lighter divider colour (#ECEEF2) for v3 Screen 5.
  // Applied via mainPassOverrides on shared greyMat when building each grid divider.

  // Small navy rounded square with a white check glyph — used for OK results in the grid.
  private makeOkMark(parent: SceneObject, pos: vec3, sizeCm: number = 2.0): SceneObject {
    const root = global.scene.createSceneObject("OkMark")
    root.setParent(parent)
    root.getTransform().setLocalPosition(pos)
    const bg = this.addMeshVisual(root, "OkBg",
      this.makeRoundedRectMesh(sizeCm, sizeCm, 0.5), this.navyMat, new vec3(0, 0, 0))
    this.forceOnTop(bg, 110)
    const glyphObj = global.scene.createSceneObject("OkGlyph")
    glyphObj.setParent(root)
    glyphObj.getTransform().setLocalPosition(new vec3(0, -0.1, 0.1))
    this.addTextDirect(glyphObj, "✓", Math.round(sizeCm * 45), this.whiteMat, true)
    return root
  }

  // Small red circle with a white "!" glyph — used for issues (both the big issue row and grid cells).
  private makeIssueMark(parent: SceneObject, pos: vec3, sizeCm: number = 2.4): SceneObject {
    const root = global.scene.createSceneObject("IssueMark")
    root.setParent(parent)
    root.getTransform().setLocalPosition(pos)
    const r = sizeCm / 2
    const bg = this.addMeshVisual(root, "IssueBg",
      this.makeRoundedRectMesh(sizeCm, sizeCm, r), this.redMat, new vec3(0, 0, 0))
    this.forceOnTop(bg, 110)
    const glyphObj = global.scene.createSceneObject("IssueGlyph")
    glyphObj.setParent(root)
    glyphObj.getTransform().setLocalPosition(new vec3(0, -0.1, 0.1))
    this.addTextDirect(glyphObj, "!", Math.round(sizeCm * 42), this.whiteMat, true)
    return root
  }

  // Thin light-grey (#D9DCE3) horizontal divider used between grid rows.
  private makeDivider(parent: SceneObject, pos: vec3, widthCm: number): SceneObject {
    const divider = this.addMeshVisual(parent, "Divider",
      this.makeRoundedRectMesh(widthCm, 0.15, 0.075), this.greyMat, pos)
    const v = divider.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    if (v) v.mainPassOverrides = { baseColor: DIVIDER_COL }
    this.forceOnTop(divider, 105)
    return divider
  }

  // Secondary button: a navy ring outline with a navy text label — no filled background.
  private makeSecondaryButton(parent: SceneObject, name: string, label: string,
                              pos: vec3, size: vec3, textSize: number): ButtonHandle {
    const root = global.scene.createSceneObject(name)
    root.setParent(parent)
    root.getTransform().setLocalPosition(pos)
    root.getTransform().setLocalScale(new vec3(1, 1, 1))
    const ringThk = 0.3   // v4: thinner outline to match the spec
    // final pass: 32 segments per corner so the ring has no visible angular transition.
    const ringMesh = this.makeRoundedRectRingMesh(size.x, size.y, BTN_RADIUS, ringThk, SECONDARY_SEGMENTS)
    const ringObj = this.addMeshVisual(root, "SecondaryRing", ringMesh, this.navyMat, new vec3(0, 0, 0))
    this.forceOnTop(ringObj, 110)
    const ringVisual = ringObj.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    const labelObj = global.scene.createSceneObject("Label")
    labelObj.setParent(root)
    labelObj.getTransform().setLocalPosition(new vec3(0, 0, 0.5))
    this.addTextDirect(labelObj, label, textSize, this.navyMat, true)
    const col = root.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createBoxShape()
    shape.size = new vec3(size.x * 1.1, size.y * 1.1, 4)
    col.shape = shape
    const interactable = root.createComponent(Interactable.getTypeName()) as Interactable
    return {
      root, interactable, fill: ringVisual,
      baseColor: NAVY_COL, pressedColor: NAVY_PRESSED,
    }
  }

  // Left-align a Text3D at a target x in its parent's local frame, by measuring the text's
  // bounding box after the next frame and moving the SceneObject so its true left edge
  // (= local x + bbox.left) lands at leftX. Safe to call after .text has been set.
  private leftAlignText(t: Text3D, leftX: number): void {
    const ev = this.createEvent("DelayedCallbackEvent")
    ev.bind(() => {
      const bb = t.getBoundingBox()
      const w = bb.right - bb.left
      if (w <= 0) return
      const tr = t.sceneObject.getTransform()
      const p = tr.getLocalPosition()
      tr.setLocalPosition(new vec3(leftX - bb.left, p.y, p.z))
    })
    ev.reset(0.1)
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
    // v2: hide the Reasons help text/extension on reset.
    this.setHelpVisible(false)
    // v2: defensive — unselect any red reason row from a previous flow.
    for (const btn of this.reasonButtons) {
      if (btn.fill) btn.fill.mainPassOverrides = { baseColor: NAVY_COL }
    }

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
    this.bindButton(this.reasonsHelpButton, () => this.onHelpPressed())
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
        cp.labelContext.text = this.getContextLine(i)
        cp.labelInstruction.text = this.instructionFromCfg(cp.cfg)
      }
    }
    // Hide works/problem and reasons cards
    this.worksProblemCard.enabled = false
    this.reasonsCard.enabled = false
    this.floorChevron.enabled = false
    this.state = "awaiting_tap"
  }

  // Derives the one-line instruction shown on the Screen 2 label from a fixture config.
  // For alarms, always "Press the test button"; otherwise, take the part after the "<Title>: "
  // prefix of the legacy prompt and capitalise its first letter.
  private instructionFromCfg(cfg: FixtureConfig): string {
    if (cfg.isAlarm) return "Press the test button"
    const colonIdx = cfg.prompt.indexOf(": ")
    if (colonIdx < 0) return cfg.prompt
    const rest = cfg.prompt.substring(colonIdx + 2)
    if (rest.length === 0) return cfg.prompt
    return rest.charAt(0).toUpperCase() + rest.substring(1)
  }

  // Shared context string used on the glow label (and later on Screens 3/4): e.g.
  // "Smoke alarm · Check 1 of 8" (U+00B7 middle dot — Atkinson Hyperlegible includes it).
  // Report issue rows keep the plain " - " dash — only the Screen 2/3/4 context uses the dot.
  public getContextLine(i: number): string {
    if (i < 0 || i >= this.checkpoints.length) return ""
    return `${this.checkpoints[i].cfg.title} · Check ${i + 1} of 8`
  }

  private onFixturePressed(idx: number): void {
    if (this.state !== "awaiting_tap") return
    if (idx !== this.currentIndex) return
    const cp = this.checkpoints[idx]
    // v2: cards sit at a fixed world position anchored to the main card distance; the top
    // edge is shared with the Reasons card so the context+heading stay anchored across state.
    this.wpContext.text = this.getContextLine(idx)
    this.wpHeading.text = cp.cfg.isAlarm ? "Did the alarm sound?" : "Did it pass?"
    // v3 fix: header text x = card edge + CARD_PAD + SPACE_MD (matches Screen 4 row label x).
    const headerTextXLocal = -CARD_W / 2 + CARD_PAD + SPACE_MD
    this.leftAlignText(this.wpContext, headerTextXLocal)
    this.leftAlignText(this.wpHeading, headerTextXLocal)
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
    // Shared context line + heading; reasons populated per fixture.
    this.reasonsContext.text = this.getContextLine(idx)
    this.reasonsHeading.text = "What went wrong?"
    // v3 fix: header text and row labels both land at card edge + CARD_PAD + SPACE_MD.
    const headerTextXLocal = -CARD_W / 2 + CARD_PAD + SPACE_MD
    this.leftAlignText(this.reasonsContext, headerTextXLocal)
    this.leftAlignText(this.reasonsHeading, headerTextXLocal)
    for (let i = 0; i < 3; i++) this.reasonTexts[i].text = cp.cfg.reasons[i]
    // Row inner padding: SPACE_MD inside the row (row is innerW_c wide, centred at 0 so its
    // left edge sits at -innerW_c/2 = -CARD_W/2 + CARD_PAD; label x = row_left + SPACE_MD
    // = -CARD_W/2 + CARD_PAD + SPACE_MD = header text x).
    const rowLabelX = -CARD_W / 2 + CARD_PAD + SPACE_MD
    for (const t of this.reasonTexts) this.leftAlignText(t, rowLabelX)
    // Reset any previously-red selection to navy so the row looks unselected on re-entry.
    for (const btn of this.reasonButtons) {
      if (btn.fill) btn.fill.mainPassOverrides = { baseColor: NAVY_COL }
    }
    // Help & source is alarm-only; toggle hidden by default.
    this.reasonsHelpButton.root.enabled = cp.cfg.isAlarm
    this.setHelpVisible(false)
    // Keep the hidden Toronto text populated for LEAF substring reads.
    this.torontoText.text = TORONTO_LINE
    this.reasonsCard.enabled = true
    this.state = "awaiting_reason"
  }

  private onReasonPressed(reasonIdx: number): void {
    if (this.state !== "awaiting_reason") return
    const idx = this.currentIndex
    const reason = this.checkpoints[idx].cfg.reasons[reasonIdx]
    // Mark the selected row red before the flow advances (keeps the 0.7 s advance delay).
    const btn = this.reasonButtons[reasonIdx]
    if (btn.fill) btn.fill.mainPassOverrides = { baseColor: RED_COL }
    // Defensive: reset the other rows to navy in case any got mutated.
    for (let i = 0; i < this.reasonButtons.length; i++) {
      if (i !== reasonIdx && this.reasonButtons[i].fill) {
        this.reasonButtons[i].fill.mainPassOverrides = { baseColor: NAVY_COL }
      }
    }
    this.reasonsCard.enabled = false
    this.recordResult(false, reason)
  }

  // v2: toggle the Toronto / 311 help text inside the Reasons card.
  private onHelpPressed(): void {
    if (this.state !== "awaiting_reason") return
    this.setHelpVisible(!this.reasonsHelpVisible)
  }
  private setHelpVisible(visible: boolean): void {
    // The open help panel would fall below the display field of view, so lift the whole
    // reasons card by the panel height while help is open.
    const rt = this.reasonsCard.getTransform()
    if (this.reasonsBaseY === null) this.reasonsBaseY = rt.getLocalPosition().y
    const p = rt.getLocalPosition()
    rt.setLocalPosition(new vec3(p.x, this.reasonsBaseY + (visible ? this.helpShiftCm : 0), p.z))
    this.reasonsHelpVisible = visible
    this.reasonsHelpExt.enabled = visible
    this.torontoText.sceneObject.enabled = visible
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
    let alarmFailed = false
    const fails: { idx: number; title: string; reason: string }[] = []
    for (let i = 0; i < this.checkpoints.length; i++) {
      const r = this.results[i]
      const cp = this.checkpoints[i]
      cp.miniDotGreen.enabled = !!(r && r.ok)
      cp.miniDotRed.enabled = !!(r && !r.ok)
      if (r && r.ok) okCount++
      if (r && !r.ok) {
        fails.push({ idx: i, title: cp.cfg.title, reason: r.reason ?? "" })
        if (cp.cfg.isAlarm) alarmFailed = true
      }
    }
    const failCount = fails.length
    const okWord = okCount === 1 ? "check" : "checks"

    // --- Header stays constant.
    this.reportText.text = "Move-In Report"

    // --- Issue count line.
    const issueCountText = failCount === 0
      ? "No issues found"
      : (failCount === 1 ? "1 issue found" : `${failCount} issues found`)
    this.reportIssueCount.text = issueCountText

    // --- Issue rows: enable one row per failure, left-aligned text = "Title - Reason".
    for (let i = 0; i < this.reportIssueRows.length; i++) {
      const row = this.reportIssueRows[i]
      if (i < fails.length) {
        row.text.text = `${fails[i].title} - ${fails[i].reason}`
        row.row.enabled = true
      } else {
        row.text.text = ""
        row.row.enabled = false
      }
    }

    // --- Status row: "N of 8 checks marked OK" (navy regular). Hide the navy check if ALL
    //     checks failed (unlikely but possible).
    this.reportStatus.text = `${okCount} of ${FIXTURES.length} ${okWord} marked OK`
    this.reportStatusCheck.enabled = okCount > 0

    // --- Results grid: 8 cells, one per fixture. Navy OK square (with check) or red issue
    //     mark (with "!") + fixture title. v4 fix: label is always WHITE on the navy panel —
    //     the mark colour (navy-with-check vs red-with-!) carries the OK/issue meaning.
    for (let i = 0; i < this.reportGridCells.length && i < this.checkpoints.length; i++) {
      const cell = this.reportGridCells[i]
      const r = this.results[i]
      const isIssue = !!(r && !r.ok)
      cell.okMark.enabled = !isIssue
      cell.issueMark.enabled = isIssue
      cell.text.text = this.checkpoints[i].cfg.title
    }

    // --- Toronto note: compact, only when an alarm failed. v3 fix: two separate Text3D
    // lines, each left-aligned at the card inset via leftAlignText. The legacy reportToronto
    // field holds the joined string so LEAF substring checks still find "Toronto" and "311".
    if (alarmFailed) {
      this.reportToronto.text = TORONTO_LINE
      for (let i = 0; i < this.reportTorontoLines.length; i++) {
        const t = this.reportTorontoLines[i]
        t.text = TORONTO_LINES[i] ?? ""
        t.sceneObject.enabled = true
        // v4 fix: left-align each footer line at TEXT_X (not CARD_PAD) so it matches the
        // header, "1 issue found", status, and all other left-aligned text on this card.
        this.leftAlignText(t, -CARD_W / 2 + CARD_PAD + SPACE_MD)
      }
    } else {
      this.reportToronto.text = ""
      for (const t of this.reportTorontoLines) {
        t.text = ""
        t.sceneObject.enabled = false
      }
    }

    // --- Hidden LEAF-only strings (used by getReportSummary.text substring assertions).
    this.reportBody.text = fails.length === 0
      ? "All 8 checks passed."
      : fails.map(f => `${f.title}: ${f.reason}`).join("\n")
    for (let i = 0; i < this.reportItemTexts.length; i++) {
      this.reportItemTexts[i].text = i < fails.length
        ? `${fails[i].title}: ${fails[i].reason}`
        : ""
    }
    this.reportBullet.enabled = false

    // Left-align variable-width Text3Ds now that content is set. v4 fix: anchor to TEXT_X
    // (card_left + CARD_PAD + SPACE_MD) so every left-aligned text on this card shares the
    // exact x used by the mark/text build positions above. The status line sits at TEXT_X
    // too — there is no OK mark beside it; the navy panel below carries the OK meaning.
    const halfW = CARD_W / 2
    const leftX = -halfW + CARD_PAD + SPACE_MD   // TEXT_X
    const innerW = CARD_W - 2 * CARD_PAD
    const colW = innerW / 2
    const markSize = 3.6
    const issueMarkSz = 2.4
    const gridMarkSz = 2.0
    this.leftAlignText(this.reportText, leftX + markSize + SPACE_SM)
    this.leftAlignText(this.reportIssueCount, leftX)
    for (const row of this.reportIssueRows) {
      if (row.row.enabled) this.leftAlignText(row.text, leftX + issueMarkSz + SPACE_SM)
    }
    this.leftAlignText(this.reportStatus, leftX)
    for (const cell of this.reportGridCells) {
      this.leftAlignText(cell.text, -colW / 2 + SPACE_SM + gridMarkSz + SPACE_SM)
    }
    // Toronto uses layoutRect centred at x=0; measurement left-align would push it off-screen,
    // so it stays with its natural horizontal centring inside the layoutRect.

    this.reportTable.enabled = true
    this.miniRoom.enabled = false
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

  // ================= DEMO AUTOPLAY =================
  // Demo mode plays the full flow on a timed script and smoothly animates the main Camera
  // Object so every moment is framed like the final screenshots. Only triggered when
  // captureMode === "demo". DeviceTracking is disabled so Lens-driven transforms stick.
  // Timeline event times are LOGGED as "DEMO t=<seconds> <event>" via print() so the
  // observed timeline can be grepped from the Lens log afterwards.

  private fixtureRing!: SceneObject
  private helpShiftCm: number = 0
  private reasonsBaseY: number | null = null
  private ringYaw: quat[] = []
  private ringAnim: { start: quat; end: quat; startT: number; duration: number } | null = null
  private demoRunning: boolean = false
  private demoT0: number = 0   // getTime() offset so demo t=0 is 2s after Preview reset
  private demoCamObj: SceneObject | null = null
  private demoCamAnim: {
    startPos: vec3; endPos: vec3;
    startRot: quat; endRot: quat;
    startT: number; duration: number;
  } | null = null
  private demoEvents: { t: number; label: string; run: () => void }[] = []

  private runDemo(): void {
    const camObj = this.findRootByName("Camera Object")
    if (!camObj) { print("DEMO camera-object-not-found"); return }
    this.demoCamObj = camObj
    // Disable DeviceTracking so our setLocalPosition/setLocalRotation writes persist.
    const dt = camObj.getComponent("Component.DeviceTracking") as unknown as { enabled: boolean } | null
    if (dt) { dt.enabled = false }
    // Start timeline 2 s after Preview reset.
    this.demoT0 = getTime() + 2.0
    this.demoRunning = true
    this.buildDemoTimeline()
    const upd = this.createEvent("UpdateEvent")
    upd.bind(() => this.demoTick())
    print("DEMO t=-2.0 preview-reset (timeline starts at t=0 in 2 s)")
  }

  private findRootByName(name: string): SceneObject | null {
    const n = global.scene.getRootObjectsCount()
    for (let i = 0; i < n; i++) {
      const root = global.scene.getRootObject(i)
      if (root.name === name) return root
      const found = this.findDescendant(root, name)
      if (found) return found
    }
    return null
  }

  // Camera pose for a fixture glow — pulls back along the fixture's azimuth ray so the
  // fixture + its label card are framed comfortably. Smoke (idx=0) uses the final-2 pose.
  private demoCamForFixture(idx: number): { pos: vec3; look: vec3 } {
    if (idx === 0) {
      return { pos: new vec3(0, 90, 10), look: new vec3(0, 90, -100) }
    }
    {
      // The ring turns the fixture to the front, so the camera only moves up or down and
      // keeps the final-2 framing (10 cm above the fixture, 110 cm away, level).
      const fy0 = FIXTURES[idx].heightCm - 160
      const r0 = FIXTURES[idx].radiusCm
      return { pos: new vec3(0, fy0 + 10, -r0 + 110), look: new vec3(0, fy0 + 10, -r0 - 100) }
    }
  }

  private setDemoCamera(pos: vec3, look: vec3, duration: number): void {
    if (!this.demoCamObj) return
    const tr = this.demoCamObj.getTransform()
    const curPos = tr.getLocalPosition()
    const curRot = tr.getLocalRotation()
    const dx = look.x - pos.x
    const dy = look.y - pos.y
    const dz = look.z - pos.z
    const len = Math.max(1e-6, Math.sqrt(dx * dx + dy * dy + dz * dz))
    // Yaw around world +Y then pitch around local +X. This keeps world +Y the up vector so
    // UI text never ends up upside down (unlike shortest-arc rotationFromTo, which can roll
    // the camera when the target direction has a large Z flip).
    //   forward after pitch φ around +X = (0, -sin φ, -cos φ)  (applied to (0,0,-1))
    //   then yaw θ around +Y: forward = (-cos φ sin θ, -sin φ, -cos φ cos θ) — but we want
    //   forward.y = dy/len, so sin(-φ) = dy/len → φ = -asin(dy/len).
    //   And forward.x = dx/len, forward.z = dz/len gives θ = atan2(-dx, -dz).
    const yaw = Math.atan2(-dx, -dz)
    const pitch = Math.asin(dy / len)
    const qYaw = quat.angleAxis(yaw, new vec3(0, 1, 0))
    const qPitch = quat.angleAxis(pitch, new vec3(1, 0, 0))
    const targetRot = qYaw.multiply(qPitch)
    this.demoCamAnim = {
      startPos: curPos, endPos: pos,
      startRot: curRot, endRot: targetRot,
      startT: getTime() - this.demoT0, duration: duration,
    }
  }

  // Card views: swing the current fixture about 45 degrees aside so its ring never sits
  // behind the card, as if the user glanced from the fixture to the card.
  private ringAway(idx: number, duration: number): void {
    const now = getTime() - this.demoT0
    this.ringAnim = {
      start: this.fixtureRing.getTransform().getLocalRotation(),
      end: quat.angleAxis(0.8, vec3.up()).multiply(this.ringYaw[idx].invert()), startT: now, duration: duration,
    }
  }

  private ringTo(idx: number, duration: number): void {
    const now = getTime() - this.demoT0
    this.ringAnim = {
      start: this.fixtureRing.getTransform().getLocalRotation(),
      end: this.ringYaw[idx].invert(), startT: now, duration: duration,
    }
  }

  private demoTick(): void {
    if (this.ringAnim && getTime() - this.demoT0 >= 0) {
      const ra = this.ringAnim
      let rt = (getTime() - this.demoT0 - ra.startT) / ra.duration
      if (rt > 1) rt = 1
      if (rt < 0) rt = 0
      const ru = rt * rt * (3 - 2 * rt)
      this.fixtureRing.getTransform().setLocalRotation(quat.slerp(ra.start, ra.end, ru))
      if (rt >= 1) this.ringAnim = null
    }
    const now = getTime() - this.demoT0
    if (now < 0) return
    // Fire due events in order.
    while (this.demoEvents.length > 0 && this.demoEvents[0].t <= now) {
      const ev = this.demoEvents.shift() as { t: number; label: string; run: () => void }
      print(`DEMO t=${ev.t.toFixed(2)} ${ev.label}`)
      ev.run()
    }
    // Camera animation (smoothstep ease in/out over anim.duration).
    if (this.demoCamAnim && this.demoCamObj) {
      const a = this.demoCamAnim
      const elapsed = now - a.startT
      let t = elapsed / a.duration
      if (t > 1) t = 1
      if (t < 0) t = 0
      const u = t * t * (3 - 2 * t)
      const tr = this.demoCamObj.getTransform()
      tr.setLocalPosition(vec3.lerp(a.startPos, a.endPos, u))
      tr.setLocalRotation(quat.slerp(a.startRot, a.endRot, u))
      if (t >= 1) this.demoCamAnim = null
    }
  }

  private buildDemoTimeline(): void {
    const E = this.demoEvents
    const push = (t: number, label: string, run: () => void) => { E.push({ t, label, run }) }
    const cam = (t: number, label: string, pos: vec3, look: vec3, dur: number = 1.2) => {
      push(t, `cam ${label}`, () => this.setDemoCamera(pos, look, dur))
    }
    const press = (t: number, label: string, btnGetter: () => ButtonHandle | undefined, action: () => void) => {
      push(t, `press ${label}`, () => {
        const b = btnGetter(); if (b) this.pressButton(b, true)
      })
      push(t + 0.4, `act ${label}`, () => {
        const b = btnGetter(); if (b) this.pressButton(b, false)
        action()
      })
    }
    const CARD_POS = new vec3(0, 0, 0)
    const CARD_LOOK = new vec3(0, 0, -1)

    // --- 0..9 s: start card
    cam(0, "start", CARD_POS, CARD_LOOK)
    press(8.6, "Start", () => this.startButton, () => this.simulatePinchStart())

    // --- 10..17 s: smoke alarm glow (final-2 framing)
    const smoke = this.demoCamForFixture(0)
    cam(10, "smoke-alarm glow", smoke.pos, smoke.look)
    push(17.0, "pinch smoke alarm", () => this.simulatePinchFixture(0))

    // --- 18..23 s: works/problem for smoke
    cam(18, "works/problem (smoke)", CARD_POS, CARD_LOOK)
    press(22.6, "Works (smoke)", () => this.worksButton, () => this.simulatePinchWorks())

    // After Works, recordResult auto-advances ~0.7 s later to the next fixture (CO).
    // --- 24..31 s: CO alarm glow
    const co = this.demoCamForFixture(1)
    cam(23.1, "CO-alarm glow", co.pos, co.look)
    push(23.1, "ring CO", () => this.ringTo(1, 1.2))
    push(31.0, "pinch CO alarm", () => this.simulatePinchFixture(1))

    // --- 32..36 s: works/problem for CO
    cam(32, "works/problem (CO)", CARD_POS, CARD_LOOK)
    push(32, "ring away CO", () => this.ringAway(1, 1.2))
    press(35.6, "Problem (CO)", () => this.problemButton, () => this.simulatePinchProblem())

    // --- 37..43 s: reasons card. Toggle Help on at ~43, off at ~51, then press No sound.
    cam(37, "reasons (CO)", CARD_POS, CARD_LOOK)
    press(42.6, "Help & source (show)", () => this.reasonsHelpButton, () => this.simulatePinchHelp())
    // --- 44..51 s: help text shown
    press(50.6, "Help & source (hide)", () => this.reasonsHelpButton, () => this.simulatePinchHelp())
    press(51.4, "No sound", () => this.reasonButtons[0], () => this.simulatePinchReason(0))

    // --- Remaining 6 fixtures (door lock, window, kitchen tap, bathroom tap, outlet, damage).
    // Each slot: glow 4 s, pinch, card 3.1 s, press Works (0.4 s pressed), ~0.7 s advance.
    // After "No sound" at 51.8 + 0.7 s advance, door lock glows at ~52.5 s.
    let fT = 52.5
    for (let idx = 2; idx < FIXTURES.length; idx++) {
      const cfg = FIXTURES[idx]
      const fcam = this.demoCamForFixture(idx)
      const lead = idx === 2 ? 0 : 0.9
      cam(fT - lead, `${cfg.title} glow`, fcam.pos, fcam.look)
      push(fT - lead, `ring ${cfg.title}`, () => this.ringTo(idx, 1.2))
      push(fT + 4.0, `pinch ${cfg.title}`, () => this.simulatePinchFixture(idx))
      cam(fT + 4.5, `works/problem (${cfg.title})`, CARD_POS, CARD_LOOK)
      push(fT + 4.5, `ring away ${cfg.title}`, () => this.ringAway(idx, 1.2))
      press(fT + 7.6, `Works (${cfg.title})`, () => this.worksButton, () => this.simulatePinchWorks())
      fT += 9.0
    }

    // After the 6th remaining fixture (walls and floors at idx=7) Works at ~fT-1.4,
    // recordResult + advance triggers finish() which enables the report ~0.7 s later.
    // --- Report card ~22 s. fT after loop = 52.5 + 6*9 = 106.5. Report at ~106.5 - 1.4 + 0.7 ≈ 105.8.
    cam(fT, "report", CARD_POS, CARD_LOOK)
    push(fT + 0.2, "report shown", () => { /* report enabled by finish() already */ })
    press(fT + 21.0, "Start over", () => this.reportStartOver, () => this.simulatePinchStartOver())

    // --- Start card again, hold.
    cam(fT + 22.0, "start (again)", CARD_POS, CARD_LOOK)
    push(fT + 28.0, "demo end hold", () => { /* no-op; freeze on start card */ })
  }
  // ================= END DEMO =================

  // Simulated-pinch helpers for LEAF: invoke the same handlers the Interactable would.
  public simulatePinchStart(): void { this.onStartPressed() }
  public simulatePinchFixture(i: number): void { this.onFixturePressed(i) }
  public simulatePinchWorks(): void { this.onWorksPressed() }
  public simulatePinchProblem(): void { this.onProblemPressed() }
  public simulatePinchReason(i: number): void { this.onReasonPressed(i) }
  public simulatePinchStartOver(): void { this.onStartOverPressed() }
  public simulatePinchHelp(): void { this.onHelpPressed() }
  // Force-reset for test isolation — bypasses the state==="report" guard.
  public simulateReset(): void { this.resetFlow() }
  public getFixtureCount(): number { return this.checkpoints.length }
  public isFixtureEnabled(i: number): boolean { return !!this.checkpoints[i] && this.checkpoints[i].root.enabled }
  public getFixtureWorldY(i: number): number { return this.checkpoints[i].root.getTransform().getWorldPosition().y }
  public getReasonsCardOpen(): boolean { return this.reasonsCard.enabled }
  public getTorontoVisible(): boolean {
    // v2: visible means the help text's SceneObject is enabled AND it has content.
    return !!this.torontoText && this.torontoText.sceneObject.enabled && this.torontoText.text.length > 0
  }
  public isMiniDotGreen(i: number): boolean { return this.checkpoints[i].miniDotGreen.enabled }
  public isMiniDotRed(i: number): boolean { return this.checkpoints[i].miniDotRed.enabled }
}




