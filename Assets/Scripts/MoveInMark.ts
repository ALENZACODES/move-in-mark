import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"

type FixtureKind =
  | "smoke" | "co" | "lock" | "window"
  | "kitchentap" | "bathroomtap" | "outlet" | "damage"

interface FixtureConfig {
  kind: FixtureKind
  title: string
  prompt: string
  question: string
  reasons: [string, string, string]
  isAlarm: boolean
  azimuthDeg: number
  radiusCm: number
  heightCm: number
  meshIdx: number
  size: vec3
}

// Demo-fix: most fixtures sit at radius 100 cm so they stay in open space inside the Sunlit
// Room preview scene (the old 180 cm radius put several of them behind walls and frames).
// R4: the smoke alarm stays at radius 100 (so the Works card remains within 1 m) but is
// raised and shifted slightly off the framed print. The CO alarm sits on a clear vertical
// wall, off the chair and off the curtain window. Low-height fixtures were previously raised to clear the TV stand.
const FIXTURES: FixtureConfig[] = [
  { kind: "smoke",       title: "Smoke alarm",       prompt: "Smoke alarm: press its test button",   question: "Did the alarm sound?", reasons: ["No sound", "Missing", "Weak or chirping"], isAlarm: true,  azimuthDeg: 10,  radiusCm: 100, heightCm: 250, meshIdx: 3, size: new vec3(12, 2, 12) },
  { kind: "co",          title: "CO alarm",          prompt: "CO alarm: press its test button",      question: "Did the alarm sound?", reasons: ["No sound", "Missing", "Weak or chirping"], isAlarm: true,  azimuthDeg: -32, radiusCm: 145, heightCm: 172, meshIdx: 0, size: new vec3(10, 8, 4) },
  { kind: "lock",        title: "Entry door lock",   prompt: "Entry door lock: turn and check",      question: "Does the door latch, lock and unlock?", reasons: ["Doesn't latch", "Key sticks", "Deadbolt broken"], isAlarm: false, azimuthDeg: 90,  radiusCm: 100, heightCm: 100, meshIdx: 0, size: new vec3(8, 5, 5) },
  { kind: "window",      title: "Window",            prompt: "Window: open, close, lock",             question: "Does the window open, close and lock without visible damage?", reasons: ["Won't open", "Won't lock", "Cracked"], isAlarm: false, azimuthDeg: 135, radiusCm: 100, heightCm: 120, meshIdx: 0, size: new vec3(40, 50, 2) },
  { kind: "kitchentap",  title: "Kitchen tap",       prompt: "Kitchen tap: hot, cold, pressure",      question: "Do hot and cold water run with good pressure and no leaks?", reasons: ["No hot water", "Leaks", "Low pressure"], isAlarm: false, azimuthDeg: 180, radiusCm: 100, heightCm: 90,  meshIdx: 2, size: new vec3(5, 12, 5) },
  { kind: "bathroomtap", title: "Bathroom tap",      prompt: "Bathroom tap: hot, cold, pressure",     question: "Do hot and cold water run with good pressure and no leaks?", reasons: ["No hot water", "Leaks", "Low pressure"], isAlarm: false, azimuthDeg: 225, radiusCm: 100, heightCm: 90,  meshIdx: 2, size: new vec3(5, 12, 5) },
  { kind: "outlet",      title: "Electrical outlet", prompt: "Outlet: test with a device",            question: "Is the outlet intact and supplying power?", reasons: ["No power", "Loose", "Scorched"], isAlarm: false, azimuthDeg: 270, radiusCm: 100, heightCm: 30,  meshIdx: 5, size: new vec3(8, 10, 1) },
  { kind: "damage",      title: "Walls and floors",  prompt: "Walls and floors: look for damage",     question: "Are the walls and floors free of visible damage?", reasons: ["Hole or dent", "Stain", "Water damage"], isAlarm: false, azimuthDeg: 315, radiusCm: 100, heightCm: 40,  meshIdx: 5, size: new vec3(25, 20, 1) },
]

// R2: guidance qualified per the City of Toronto pages (notify the landlord first; 311 when
// required working alarms are not provided). Full page titles live in the help view.
const TORONTO_LINE = "Toronto: notify your landlord about alarm problems. If required working alarms aren't provided, call 311 for Toronto Fire Services.\nSource: City of Toronto, Smoke Alarms; Carbon Monoxide Alarms."

// R3: help view copy is fixture-specific. The CO page includes the 911 emergency line;
// the smoke page uses the matching heading and source without that paragraph.
const HELP_SMOKE_PARAS = [
  "If your smoke alarm failed its test, notify your landlord promptly.",
  "If required working alarms are not provided, call Toronto 311 for a referral to Toronto Fire Services.",
]
const HELP_CO_PARAS = [
  "If your CO alarm failed its test, notify your landlord promptly.",
  "If required working alarms are not provided, call Toronto 311 for a referral to Toronto Fire Services.",
  "If you suspect a carbon monoxide emergency, leave the building and call 911 from outside.",
]
const HELP_SMOKE_SOURCE = "Source: City of Toronto, Smoke Alarms."
const HELP_CO_SOURCE = "Source: City of Toronto, Carbon Monoxide Alarms."
// Kept for any leftover assignment; help view now uses the paragraph and source blocks.
const HELP_SMOKE_BODY = HELP_SMOKE_PARAS.join("\n\n") + "\n\n" + HELP_SMOKE_SOURCE
const HELP_CO_BODY = HELP_CO_PARAS.join("\n\n") + "\n\n" + HELP_CO_SOURCE
// Report footer: same guidance in three left-aligned lines that fit innerW at BODY.
const TORONTO_LINES: [string, string, string] = [
  "Toronto: notify your landlord. If required",
  "working alarms aren't provided, call 311.",
  "Source: City of Toronto alarm pages",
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
const SEC_H         = 5.0   // cm, secondary button height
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
// R2 additive-display treatment: cards are navy (low luminance) with bright foreground.
// LIGHT_NAVY lifts primary buttons and the results panel off the navy card; TEXT_WHITE is a
// softened 88% white for body text; BRIGHT_RED is the visible problem accent (outlines, marks).
const LIGHT_NAVY      = new vec4(0.090, 0.220, 0.500, 1)
const TEXT_WHITE      = new vec4(0.88,  0.88,  0.88,  1)
const OUTLINE_WHITE   = new vec4(0.85,  0.87,  0.92,  1)
const OUTLINE_PRESSED = new vec4(0.55,  0.57,  0.62,  1)
const BRIGHT_RED      = new vec4(1.0,   0.40,  0.40,  1)
const UNTESTED_COL    = new vec4(0.62,  0.65,  0.72,  1)
const RED_PRESSED     = new vec4(0.36,  0,     0,     1)
const BTN_PRESS_SCALE = 0.93

type FlowState = "idle" | "awaiting_tap" | "awaiting_works_problem" | "awaiting_reason" | "advancing" | "report"
  | "awaiting_edit_choice" | "reviewing"

// R2: a recorded result. ok=true is Works; ok=false with a reason is an issue; untested=true
// is "Couldn't test" (counted separately, never as an issue or an OK).
type CheckResult = { ok: boolean; reason?: string; untested?: boolean }

interface Checkpoint {
  cfg: FixtureConfig
  root: SceneObject
  interactable: Interactable
  glowRing: SceneObject
  housing: SceneObject
  nameplate: SceneObject      // R3: always-visible "Smoke alarm" / "CO alarm" tag on the stand-in
  label: SceneObject
  labelContext: Text3D        // v2: "<Title> - Check N of 8" CONTEXT size Regular navy
  labelInstruction: Text3D    // v2: instruction line BODY size Bold navy
  labelText: Text3D           // legacy alias → labelInstruction (older callers only)
  pinGreen: SceneObject
  pinRed: SceneObject
  pinUntested: SceneObject
  labelHint: Text3D           // R2: "Then pinch the marker to record the result."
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
  private results: (null | CheckResult)[] = []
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
  private torontoText!: Text3D                 // first help body paragraph (legacy getter alias)
  private helpBodyTexts: Text3D[] = []        // R4: one block per help paragraph
  private helpSourceText!: Text3D             // R4: source line in its own block
  private helpRowsTopY: number = 0
  private helpTextW: number = 0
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
  private reportStartOver!: ButtonHandle     // secondary (light outline + light label)
  // R2 additions
  private cardPivot!: SceneObject
  private untestedButton!: ButtonHandle
  private reasonRows!: SceneObject
  private reasonsBackButton!: ButtonHandle
  private reasonsHelpLabel: Text3D | null = null
  private reasonsHelpBackButton!: ButtonHandle  // R3: single "Back to problem choices" while help is open
  private editCard!: SceneObject
  private editContext!: Text3D
  private editHeading!: Text3D
  private editButton!: ButtonHandle
  private keepButton!: ButtonHandle
  private editIdx: number = -1               // fixture whose result is being viewed/edited
  private editReturn: "walk" | "report" = "walk"
  private reviewIdx: number = -1             // fixture under "Review issue"
  private reportIssuePage: number = 0        // which issue the report row shows
  private reportFails: { idx: number; title: string; reason: string }[] = []
  private reportReviewButton!: ButtonHandle
  private reportNextButton!: ButtonHandle
  private reportCellHighlights: SceneObject[] = []
  private reportCellUntested: SceneObject[] = []
  private camObj: SceneObject | null = null

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private onStart(): void {
    this.camObj = this.findRootByName("Camera Object")
    this.buildScene()
    this.resetFlow()
    this.applyCaptureMode()
    this.createEvent("UpdateEvent").bind(() => this.updateCue())
  }

  // Drive the lens directly to a target screen for headless capture.
  private applyCaptureMode(): void {
    const m = (this.captureMode || "").trim()
    if (m === "" || m === "idle") return
    // demo: autoplay the full flow on a timed script with camera animation.
    if (m === "demo") { this.runDemo(); return }
    // Still captures use a fixed viewpoint so every shot is framed the same way. The
    // smoke-alarm mark and the CO-alarm glow are about 50 degrees apart, so "marks" steps
    // back into the room to fit both in one view.
    if (m === "marks") this.setCapturePose(new vec3(45, 0, 150), new vec3(46.4, 13.1, 50.9))
    else if (m === "firstGlow") this.setCapturePose(new vec3(0, 20, 60), new vec3(0, 70, -100))
    else if (m === "review") this.setCapturePose(new vec3(0, 0, 0), new vec3(70.7, 12, -70.7))
    else this.setCapturePose(new vec3(0, 0, 0), new vec3(0, 0, -100))
    this.faceCardsToView()
    if (m === "start") return
    if (this.applyCaptureModeR2(m)) return
    // Start → first fixture glow
    this.simulatePinchStart()
    if (m === "firstGlow") return
    // Advance to works/problem card for fixture 0
    this.simulatePinchFixture(0)
    if (m === "worksCard") return
    // Press Problem → reasons card
    this.simulatePinchProblem()
    if (m === "reasons") return
    // "report" and "review" fall through to the C5 report mix below.
    // Jump directly to the report screen with the C5 result mix: fixture 1 = problem,
    // all others = works. Bypasses the 0.7s per-step advance delay used in normal flow.
    for (let i = 0; i < this.checkpoints.length; i++) {
      const ok = i !== 1
      this.results[i] = { ok, reason: ok ? undefined : this.checkpoints[i].cfg.reasons[0] }
    }
    this.reasonsCard.enabled = false
    this.worksProblemCard.enabled = false
    this.finish()
    if (m === "review") this.onReviewPressed()
  }

  // R2 capture states that start from "smoke alarm marked Works":
  //   marks     the smoke-alarm OK mark stays while the CO alarm glows
  //   coWP      Works / Problem / Couldn't test card for the CO alarm
  //   coReasons CO-alarm reasons card (heading "CO alarm · Check 2 of 8")
  //   coHelp    the same card with Help & source open
  //   edit      pinching the completed smoke alarm opens its record
  //   allProblems / mixed / clean / noAlarm   report states for edge-case checks
  private applyCaptureModeR2(m: string): boolean {
    const known = ["marks", "coWP", "coReasons", "coHelp", "edit", "allProblems", "mixed", "clean", "noAlarm"]
    if (known.indexOf(m) < 0) return false
    this.simulatePinchStart()
    if (m === "allProblems" || m === "mixed" || m === "clean" || m === "noAlarm") {
      for (let i = 0; i < this.checkpoints.length; i++) {
        const cfg = this.checkpoints[i].cfg
        if (m === "clean") this.results[i] = { ok: true }
        else if (m === "noAlarm") this.results[i] = i === 3 ? { ok: false, reason: cfg.reasons[1] } : { ok: true }
        else if (m === "allProblems") this.results[i] = { ok: false, reason: cfg.reasons[i % 3] }
        else if (i === 1) this.results[i] = { ok: false, reason: cfg.reasons[0] }
        else if (i === 4) this.results[i] = { ok: false, untested: true }
        else if (i === 6) this.results[i] = { ok: false, reason: cfg.reasons[2] }
        else this.results[i] = { ok: true }
      }
      this.finish()
      return true
    }
    this.results[0] = { ok: true }
    this.currentIndex = 1
    this.showCurrent()
    if (m === "marks") return true
    if (m === "edit") { this.onFixturePressed(0); return true }
    this.onFixturePressed(1)
    if (m === "coWP") return true
    this.onProblemPressed()
    if (m === "coHelp") this.onHelpPressed()
    return true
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
    // R2: every card hangs off cardPivot, which turns to face the user's current heading when
    // a card opens, so a card always appears where the user is looking.
    this.cardPivot = global.scene.createSceneObject("CardPivot")
    this.cardPivot.setParent(root)
    this.startCard = global.scene.createSceneObject("StartCard")
    this.startCard.setParent(this.cardPivot)
    this.startCard.getTransform().setLocalPosition(new vec3(0, START_TOP_Y - START_H / 2, -110))
    this.addMeshVisual(this.startCard, "StartBg",
      this.makeRoundedRectMesh(CARD_W, START_H, CARD_RADIUS), this.navyMat, new vec3(0, 0, 0))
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
    this.makeDivider(this.startCard, new vec3(0, START_H / 2 - startBandH, 0.5), CARD_W - 2 * CARD_PAD)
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
      startPurposeObj, "Check alarms, locks, taps + more", LABEL_SIZE, this.whiteMat, true)
    const startCountY = startPurposeY - startLabelEm / 2 - SPACE_SM - startBodyEm / 2
    const startCountObj = global.scene.createSceneObject("StartCount")
    startCountObj.setParent(this.startCard)
    startCountObj.getTransform().setLocalPosition(new vec3(startLeftX, startCountY, 1.0))
    const startCountText = this.addTextDirect(
      startCountObj, "8 move-in checks", BODY_SIZE, this.whiteMat, false)
    this.softWhite(startCountText)
    // Primary "Start checks" button — SPACE_MD below the count line, CARD_PAD above bottom.
    const startInnerW = CARD_W - 2 * CARD_PAD
    const startBtnY   = startCountY - startBodyEm / 2 - SPACE_MD - BTN_HEIGHT / 2
    this.startButton = this.makeButton(this.startCard, "StartButton", "Start checks",
      new vec3(0, startBtnY, 1.0), new vec3(startInnerW, BTN_HEIGHT, 1),
      this.navyMat, this.whiteMat, LABEL_SIZE, LIGHT_NAVY, NAVY_PRESSED, this.whiteMat, OUTLINE_WHITE)
    this.leftAlignText(startHeadingText, startLeftX + startMarkSz + SPACE_SM)
    this.leftAlignText(startPurposeText, startLeftX)
    this.leftAlignText(startCountText, startLeftX)

    // -------- R2 Screens 3 + 4 + Edit card. Every card body is navy (low luminance on an
    // additive display) with bright foreground text, a light divider under the header, and
    // lifted LIGHT_NAVY primary buttons with a light outline. All three cards share the top
    // anchor TOP_Y_V2 so the context line stays put across state changes.
    const TOP_Y_V2 = 14
    const innerW_c = CARD_W - 2 * CARD_PAD
    const leftX_c  = -CARD_W / 2 + CARD_PAD
    const headerTextX = leftX_c + SPACE_MD
    const textW_c = CARD_W - 2 * TEXT_X_OFFSET
    const ctxEm   = CONTEXT_SIZE / 43.886
    const headEm  = HEADING_SIZE / 43.886
    const labEm   = LABEL_SIZE / 43.886
    // Two wrapped LABEL lines for fixture-specific questions such as
    // "Does the window open, close and lock without visible damage?"
    const qH = 2 * labEm * 1.18

    // ---- Screen 3: Works / Problem / Couldn't test
    const WP_H = CARD_PAD + ctxEm + SPACE_SM + qH + SPACE_MD + SPACE_MD + BTN_HEIGHT + SPACE_SM + SEC_H + CARD_PAD
    this.worksProblemCard = global.scene.createSceneObject("WorksProblemCard")
    this.worksProblemCard.setParent(this.cardPivot)
    this.worksProblemCard.getTransform().setLocalPosition(new vec3(0, TOP_Y_V2 - WP_H / 2, -110))
    this.addMeshVisual(this.worksProblemCard, "WPBg",
      this.makeRoundedRectMesh(CARD_W, WP_H, CARD_RADIUS), this.navyMat, new vec3(0, 0, 0))
    const wpCtxY = WP_H / 2 - CARD_PAD - ctxEm / 2
    const wpCtxObj = global.scene.createSceneObject("WPContext")
    wpCtxObj.setParent(this.worksProblemCard)
    wpCtxObj.getTransform().setLocalPosition(new vec3(headerTextX, wpCtxY, 1.0))
    this.wpContext = this.addTextDirect(wpCtxObj, "", CONTEXT_SIZE, this.whiteMat, false)
    this.softWhite(this.wpContext)
    const wpQTop = wpCtxY - ctxEm / 2 - SPACE_SM
    const wpHeadObj = global.scene.createSceneObject("WPHeading")
    wpHeadObj.setParent(this.worksProblemCard)
    wpHeadObj.getTransform().setLocalPosition(new vec3(0, wpQTop - qH / 2, 1.0))
    this.wpHeading = this.addWrappedText(wpHeadObj, "", LABEL_SIZE, true, textW_c, qH)
    this.worksProblemLabel = this.wpHeading   // legacy alias
    const wpHeaderBottom = wpQTop - qH - SPACE_MD
    this.makeDivider(this.worksProblemCard, new vec3(0, wpHeaderBottom, 0.5), innerW_c)
    const btnGap    = SPACE_MD
    const btnWidth  = (innerW_c - btnGap) / 2
    const btnRowY   = wpHeaderBottom - SPACE_MD - BTN_HEIGHT / 2
    const worksX    = leftX_c + btnWidth / 2
    const problemX  = leftX_c + btnWidth + btnGap + btnWidth / 2
    this.worksButton = this.makeButton(this.worksProblemCard, "WorksButton", "Works",
      new vec3(worksX, btnRowY, 1.0), new vec3(btnWidth, BTN_HEIGHT, 1),
      this.navyMat, this.whiteMat, LABEL_SIZE, LIGHT_NAVY, NAVY_PRESSED, this.whiteMat, OUTLINE_WHITE)
    this.problemButton = this.makeButton(this.worksProblemCard, "ProblemButton", "Problem",
      new vec3(problemX, btnRowY, 1.0), new vec3(btnWidth, BTN_HEIGHT, 1),
      this.redMat, this.whiteMat, LABEL_SIZE, RED_COL, RED_PRESSED, this.redMat, BRIGHT_RED)
    const untestedY = btnRowY - BTN_HEIGHT / 2 - SPACE_SM - SEC_H / 2
    this.untestedButton = this.makeSecondaryButton(this.worksProblemCard, "CouldntTestButton", "Couldn't test",
      new vec3(0, untestedY, 1.0), new vec3(26, SEC_H, 1), LABEL_SIZE)

    // ---- Screen 4: reasons, with Back and Help & source side by side underneath.
    const rowH  = 6.0
    const rowGap = SPACE_SM
    const rowsH = 3 * rowH + 2 * rowGap
    const RSN_H = CARD_PAD + ctxEm + SPACE_SM + headEm + SPACE_MD + SPACE_MD + rowsH + SPACE_MD + SEC_H + CARD_PAD
    this.reasonsCard = global.scene.createSceneObject("ReasonsCard")
    this.reasonsCard.setParent(this.cardPivot)
    this.reasonsCard.getTransform().setLocalPosition(new vec3(0, TOP_Y_V2 - RSN_H / 2, -110))
    this.addMeshVisual(this.reasonsCard, "ReasonsBg",
      this.makeRoundedRectMesh(CARD_W, RSN_H, CARD_RADIUS), this.navyMat, new vec3(0, 0, 0))
    const rsnCtxY = RSN_H / 2 - CARD_PAD - ctxEm / 2
    const rsnHeadY = rsnCtxY - ctxEm / 2 - SPACE_SM - headEm / 2
    const rsnCtxObj = global.scene.createSceneObject("ReasonsContext")
    rsnCtxObj.setParent(this.reasonsCard)
    rsnCtxObj.getTransform().setLocalPosition(new vec3(headerTextX, rsnCtxY, 1.0))
    this.reasonsContext = this.addTextDirect(rsnCtxObj, "", CONTEXT_SIZE, this.whiteMat, false)
    this.softWhite(this.reasonsContext)
    const rsnHeadObj = global.scene.createSceneObject("ReasonsHeading")
    rsnHeadObj.setParent(this.reasonsCard)
    rsnHeadObj.getTransform().setLocalPosition(new vec3(headerTextX, rsnHeadY, 1.0))
    this.reasonsHeading = this.addTextDirect(rsnHeadObj, "What went wrong?", HEADING_SIZE, this.whiteMat, true)
    this.reasonsHeader = this.reasonsHeading   // legacy alias
    const rsnHeaderBottom = rsnHeadY - headEm / 2 - SPACE_MD
    this.makeDivider(this.reasonsCard, new vec3(0, rsnHeaderBottom, 0.5), innerW_c)
    const rowsTopY = rsnHeaderBottom - SPACE_MD
    this.reasonRows = global.scene.createSceneObject("ReasonRows")
    this.reasonRows.setParent(this.reasonsCard)
    for (let i = 0; i < 3; i++) {
      const rowCy = rowsTopY - i * (rowH + rowGap) - rowH / 2
      const btn = this.makeButton(this.reasonRows, `Reason${i + 1}Button`, "",
        new vec3(0, rowCy, 1.0), new vec3(innerW_c, rowH, 1),
        this.navyMat, this.whiteMat, LABEL_SIZE, LIGHT_NAVY, NAVY_PRESSED, this.whiteMat, OUTLINE_WHITE)
      this.reasonButtons.push(btn)
      const labelObj = this.findDescendant(btn.root, "Label") as SceneObject
      if (labelObj) {
        const lt = labelObj.getComponent("Component.Text3D") as Text3D
        this.reasonTexts.push(lt)
      }
    }
    const rowsBottomY = rowsTopY - rowsH
    const secW = (innerW_c - SPACE_MD) / 2
    const secY = rowsBottomY - SPACE_MD - SEC_H / 2
    this.reasonsBackButton = this.makeSecondaryButton(this.reasonsCard, "ReasonsBackButton", "Back",
      new vec3(leftX_c + secW / 2, secY, 1.0), new vec3(secW, SEC_H, 1), LABEL_SIZE)
    this.reasonsHelpButton = this.makeSecondaryButton(
      this.reasonsCard, "ReasonsHelpButton", "Help & source",
      new vec3(leftX_c + secW + SPACE_MD + secW / 2, secY, 1.0), new vec3(secW, SEC_H, 1), LABEL_SIZE)
    this.reasonsHelpLabel = this.findLabel(this.reasonsHelpButton)
    // Help view: replaces the three reason rows while open, so the card never grows past the
    // display's field of view. Left-aligned, wrapped BODY text with the full page titles.
    // R4: help body paragraphs and the source line are separate left-aligned blocks.
    // Paragraph gaps are about 18% tighter than SPACE_MD, and one body-text line of
    // clear space sits between the source and the back button. The card grows downward
    // (top stays pinned via helpShiftCm) so the source is never covered.
    const HELP_EXTRA = 15
    this.helpShiftCm = HELP_EXTRA
    const helpH = rowsH + HELP_EXTRA
    this.helpRowsTopY = rowsTopY
    this.helpTextW = textW_c
    this.reasonsHelpExt = global.scene.createSceneObject("ReasonsHelpExt")
    this.reasonsHelpExt.setParent(this.reasonsCard)
    this.addMeshVisual(this.reasonsHelpExt, "ReasonsHelpExtBg",
      this.makeRoundedRectMesh(CARD_W, RSN_H + HELP_EXTRA, CARD_RADIUS),
      this.navyMat, new vec3(0, -HELP_EXTRA / 2, 0.02))
    this.reasonsHelpExt.enabled = false
    this.helpBodyTexts = []
    for (let i = 0; i < 3; i++) {
      const helpParaObj = global.scene.createSceneObject("ReasonsHelpPara" + i)
      helpParaObj.setParent(this.reasonsCard)
      const para = this.addWrappedText(helpParaObj, "", BODY_SIZE, false, textW_c, 9)
      helpParaObj.enabled = false
      this.helpBodyTexts.push(para)
    }
    this.torontoText = this.helpBodyTexts[0]
    const helpSourceObj = global.scene.createSceneObject("ReasonsHelpSource")
    helpSourceObj.setParent(this.reasonsCard)
    this.helpSourceText = this.addWrappedText(helpSourceObj, "", BODY_SIZE, false, textW_c, 6)
    helpSourceObj.enabled = false
    // R3: one button while help is open, returning to the problem choices. Back and
    // Help & source are hidden in that view so the destinations stay obvious.
    const helpSecY = rowsTopY - helpH - SPACE_MD - SEC_H / 2
    this.reasonsHelpBackButton = this.makeSecondaryButton(
      this.reasonsCard, "ReasonsHelpBackButton", "Back to problem choices",
      new vec3(0, helpSecY, 1.0), new vec3(innerW_c, SEC_H, 1), LABEL_SIZE)
    this.reasonsHelpBackButton.root.enabled = false

    // ---- Edit card: opened by pinching a fixture that already has a result.
    const ED_H = CARD_PAD + ctxEm + SPACE_SM + qH + SPACE_MD + SPACE_MD + BTN_HEIGHT + CARD_PAD
    this.editCard = global.scene.createSceneObject("EditCard")
    this.editCard.setParent(this.cardPivot)
    this.editCard.getTransform().setLocalPosition(new vec3(0, TOP_Y_V2 - ED_H / 2, -110))
    this.addMeshVisual(this.editCard, "EditBg",
      this.makeRoundedRectMesh(CARD_W, ED_H, CARD_RADIUS), this.navyMat, new vec3(0, 0, 0))
    const edCtxY = ED_H / 2 - CARD_PAD - ctxEm / 2
    const edCtxObj = global.scene.createSceneObject("EditContext")
    edCtxObj.setParent(this.editCard)
    edCtxObj.getTransform().setLocalPosition(new vec3(headerTextX, edCtxY, 1.0))
    this.editContext = this.addTextDirect(edCtxObj, "", CONTEXT_SIZE, this.whiteMat, false)
    this.softWhite(this.editContext)
    const edQTop = edCtxY - ctxEm / 2 - SPACE_SM
    const edHeadObj = global.scene.createSceneObject("EditHeading")
    edHeadObj.setParent(this.editCard)
    edHeadObj.getTransform().setLocalPosition(new vec3(0, edQTop - qH / 2, 1.0))
    this.editHeading = this.addWrappedText(edHeadObj, "", LABEL_SIZE, true, textW_c, qH)
    const edHeaderBottom = edQTop - qH - SPACE_MD
    this.makeDivider(this.editCard, new vec3(0, edHeaderBottom, 0.5), innerW_c)
    const edBtnY = edHeaderBottom - SPACE_MD - BTN_HEIGHT / 2
    this.editButton = this.makeButton(this.editCard, "EditResultButton", "Edit result",
      new vec3(worksX, edBtnY, 1.0), new vec3(btnWidth, BTN_HEIGHT, 1),
      this.navyMat, this.whiteMat, LABEL_SIZE, LIGHT_NAVY, NAVY_PRESSED, this.whiteMat, OUTLINE_WHITE)
    this.keepButton = this.makeButton(this.editCard, "KeepResultButton", "Keep result",
      new vec3(problemX, edBtnY, 1.0), new vec3(btnWidth, BTN_HEIGHT, 1),
      this.navyMat, this.whiteMat, LABEL_SIZE, LIGHT_NAVY, NAVY_PRESSED, this.whiteMat, OUTLINE_WHITE)
    this.editCard.enabled = false

    // ---- Direction cue: a bright chevron near the edge of the view that points toward the
    // current fixture (or the issue under review) whenever that fixture is out of view.
    this.floorChevron = global.scene.createSceneObject("DirectionCue")
    this.floorChevron.setParent(root)
    const chev = this.addMeshVisual(this.floorChevron, "Chevron", this.makeChevronMesh(4.0, 0.9), this.whiteMat, new vec3(0, 0, 0))
    this.forceOnTop(chev, 160)
    this.floorChevron.enabled = false

    // ---------- R2 REPORT screen ----------
    // One navy card: header, outcome ("1 issue recorded") with a Next control when there is
    // more than one issue, the issue shown (fixture · reason), the status line, a lifted
    // results panel with all eight checks, the Toronto guidance, then Review issue and Start
    // over side by side.
    this.reportTable = global.scene.createSceneObject("ReportGroup")
    this.reportTable.setParent(this.cardPivot)
    this.reportTable.getTransform().setLocalPosition(new vec3(0, 0, 0))

    this.reportCard = global.scene.createSceneObject("ReportPanel")
    this.reportCard.setParent(this.reportTable)
    const OLD_HALF_H = 32
    const CARD_H_V2 = 65.6
    const halfW = CARD_W / 2
    const halfH = CARD_H_V2 / 2
    const leftX  = -halfW + CARD_PAD + SPACE_MD   // TEXT_X
    const innerW = CARD_W - 2 * CARD_PAD
    const innerLeftX = -halfW + CARD_PAD
    this.reportCard.getTransform().setLocalPosition(new vec3(0, OLD_HALF_H - halfH, -110))
    this.reportCard.getTransform().setLocalRotation(quat.quatIdentity())
    this.addMeshVisual(this.reportCard, "PanelBg",
      this.makeRoundedRectMesh(CARD_W, CARD_H_V2, CARD_RADIUS),
      this.navyMat, new vec3(0, 0, 0))

    // --- Header: alarm mark + "Move-In Report", then a light divider.
    const markSize = 3.6
    const reportBandH = CARD_PAD + markSize + SPACE_MD
    const headerY = halfH - CARD_PAD - markSize / 2
    this.makeAlarmMark(this.reportCard, new vec3(leftX + markSize / 2, headerY, 1.0), markSize, true)
    const headingObj = global.scene.createSceneObject("ReportHeadingText")
    headingObj.setParent(this.reportCard)
    headingObj.getTransform().setLocalPosition(new vec3(leftX + markSize + SPACE_SM, headerY, 1.0))
    this.reportText = this.addTextDirect(headingObj, "Move-In Report", HEADING_SIZE, this.whiteMat, true)
    const bandBottomY = halfH - reportBandH
    this.makeDivider(this.reportCard, new vec3(0, bandBottomY, 0.5), innerW)

    // --- Outcome line ("1 issue recorded") + compact Next control on the same row.
    const headEmR  = HEADING_SIZE / 43.886
    const labelEmR = LABEL_SIZE / 43.886
    const bodyEmR  = BODY_SIZE / 43.886
    const issueCountY = bandBottomY - SPACE_MD - headEmR / 2
    const issueCountObj = global.scene.createSceneObject("ReportIssueCountText")
    issueCountObj.setParent(this.reportCard)
    issueCountObj.getTransform().setLocalPosition(new vec3(leftX, issueCountY, 1.0))
    this.reportIssueCount = this.addTextDirect(issueCountObj, "", HEADING_SIZE, this.whiteMat, true)
    const nextW = 11
    this.reportNextButton = this.makeSecondaryButton(this.reportCard, "ReportNextIssueButton", "Next",
      new vec3(innerLeftX + innerW - nextW / 2, issueCountY, 1.0), new vec3(nextW, 4.6, 1), BODY_SIZE)
    this.reportNextButton.root.enabled = false

    // --- Issue row: bright issue mark + "Fixture · Reason" (one issue shown at a time).
    const issueRowsTopY = issueCountY - headEmR / 2 - SPACE_SM
    const issueMarkSz   = 2.4
    const issueRowH     = Math.max(issueMarkSz, labelEmR)
    for (let i = 0; i < 8; i++) {
      const rowCy = issueRowsTopY - issueRowH / 2
      const row = global.scene.createSceneObject(`ReportIssueRow_${i}`)
      row.setParent(this.reportCard)
      row.getTransform().setLocalPosition(new vec3(0, rowCy, 1.0))
      const mark = this.makeIssueMark(row, new vec3(leftX + issueMarkSz / 2, 0, 0.1), issueMarkSz)
      const textObj = global.scene.createSceneObject("IssueText")
      textObj.setParent(row)
      textObj.getTransform().setLocalPosition(new vec3(leftX + issueMarkSz + SPACE_SM, 0, 0.1))
      const t = this.addTextDirect(textObj, "", BODY_SIZE, this.whiteMat, true)
      row.enabled = false
      this.reportIssueRows.push({ row, mark, text: t })
    }

    // --- Status line.
    const statusY = issueRowsTopY - issueRowH - SPACE_MD - bodyEmR / 2
    this.reportStatusCheck = global.scene.createSceneObject("ReportStatusCheckHidden")
    this.reportStatusCheck.setParent(this.reportCard)
    this.reportStatusCheck.enabled = false
    const statusObj = global.scene.createSceneObject("ReportStatusText")
    statusObj.setParent(this.reportCard)
    statusObj.getTransform().setLocalPosition(new vec3(leftX, statusY, 1.0))
    this.reportStatus = this.addTextDirect(statusObj, "", BODY_SIZE, this.whiteMat, true)
    this.softWhite(this.reportStatus)

    // --- Results panel (LIGHT_NAVY, lifted off the navy card) with a 2 x 4 grid.
    const panelInnerPad = SPACE_SM
    const panelRowH = 3.6
    const panelH = panelRowH * 4 + panelInnerPad * 2
    const panelTopY = statusY - bodyEmR / 2 - SPACE_SM
    const panelCy   = panelTopY - panelH / 2
    const panelBg = this.addMeshVisual(this.reportCard, "ReportResultsPanel",
      this.makeRoundedRectMesh(innerW, panelH, BTN_RADIUS),
      this.navyMat, new vec3(0, panelCy, 1.0))
    this.forceOnTop(panelBg, 50)
    this.tint(panelBg, LIGHT_NAVY)
    const cellMarkSz = 2.0
    const colW = innerW / 2
    const panelLeftLocal = -innerW / 2
    const RIGHT_COL_SHIFT = -0.7
    const colCentreX_abs = [panelLeftLocal + colW / 2, panelLeftLocal + colW + colW / 2 + RIGHT_COL_SHIFT]
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const i = r * 2 + c
        const cellCy = panelTopY - panelInnerPad - panelRowH / 2 - r * panelRowH
        const cell = global.scene.createSceneObject(`ReportGridCell_${i}`)
        cell.setParent(this.reportCard)
        cell.getTransform().setLocalPosition(new vec3(colCentreX_abs[c], cellCy, 2.5))
        const cellInnerLeft = -colW / 2 + SPACE_SM
        const okMark = this.makeOkMark(cell, new vec3(cellInnerLeft + cellMarkSz / 2, 0, 0.1), cellMarkSz)
        okMark.enabled = false
        const issueMark = this.makeIssueMark(cell, new vec3(cellInnerLeft + cellMarkSz / 2, 0, 0.1), cellMarkSz)
        issueMark.enabled = false
        const untMark = this.makeUntestedMark(cell, new vec3(cellInnerLeft + cellMarkSz / 2, 0, 0.1), cellMarkSz)
        untMark.enabled = false
        this.reportCellUntested.push(untMark)
        // Highlight ring around the cell of the issue currently shown in the issue row.
        const hl = this.addMeshVisual(cell, "CellHighlight",
          this.makeRoundedRectRingMesh(colW - 0.6, panelRowH - 0.3, 1.0, 0.25), this.whiteMat, new vec3(-0.2, 0, 0.05))
        this.forceOnTop(hl, 115)
        hl.enabled = false
        this.reportCellHighlights.push(hl)
        const textObj = global.scene.createSceneObject("CellText")
        textObj.setParent(cell)
        textObj.getTransform().setLocalPosition(new vec3(cellInnerLeft + cellMarkSz + SPACE_SM, 0, 0.5))
        const t = this.addTextDirect(textObj, FIXTURES[i].title, BODY_SIZE, this.whiteMat, false)
        ;(t as unknown as { renderOrder: number }).renderOrder = 150
        const divider = global.scene.createSceneObject(`ReportGridDividerDummy_${i}`)
        divider.setParent(this.reportCard)
        divider.enabled = false
        this.reportGridCells.push({ cell, okMark, issueMark, text: t, divider })
      }
    }
    const panelBottomY = panelTopY - panelH

    // --- Guidance footer: three BODY lines, left-aligned at TEXT_X.
    const footerTopY = panelBottomY - SPACE_MD
    for (let i = 0; i < 3; i++) {
      const extraGap = i === 2 ? SPACE_SM : 0
      const lineY = footerTopY - bodyEmR / 2 - i * bodyEmR - extraGap
      const lineObj = global.scene.createSceneObject(`ReportTorontoLine_${i}`)
      lineObj.setParent(this.reportCard)
      lineObj.getTransform().setLocalPosition(new vec3(leftX, lineY, 1.0))
      const t = this.addTextDirect(lineObj, "", BODY_SIZE, this.whiteMat, false)
      this.softWhite(t)
      t.horizontalOverflow = HorizontalOverflow.Overflow
      lineObj.enabled = false
      this.reportTorontoLines.push(t)
    }
    const footerBottomY = footerTopY - 3 * bodyEmR - SPACE_SM
    const torontoHiddenObj = global.scene.createSceneObject("ReportTorontoHidden")
    torontoHiddenObj.setParent(this.reportCard)
    torontoHiddenObj.getTransform().setLocalPosition(new vec3(0, 0, -10))
    this.reportToronto = this.addTextDirect(torontoHiddenObj, "", BODY_SIZE, this.whiteMat, false)
    this.reportToronto.sceneObject.enabled = false

    // --- Review issue + Start over side by side.
    const bottomW = (innerW - SPACE_MD) / 2
    const startOverCy = footerBottomY - SPACE_MD - 2.5
    this.reportReviewButton = this.makeSecondaryButton(this.reportCard, "ReviewIssueButton", "Review issue",
      new vec3(innerLeftX + bottomW / 2, startOverCy, 1.0), new vec3(bottomW, 5, 1), LABEL_SIZE)
    this.reportStartOver = this.makeSecondaryButton(
      this.reportCard, "StartOverButton", "Start over",
      new vec3(innerLeftX + bottomW + SPACE_MD + bottomW / 2, startOverCy, 1.0), new vec3(bottomW, 5, 1), LABEL_SIZE)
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
    // R2: the fixture stand-in (housing) is its own object so it stays in the room after
    // its check is done; only the halo belongs to the active glow.
    const housing = global.scene.createSceneObject("Housing")
    housing.setParent(root)
    housing.getTransform().setLocalPosition(new vec3(0, 0, 3))
    housing.getTransform().setLocalRotation(quat.fromEulerAngles(0, Math.PI, 0))
    // Alarm puck — a slightly raised light-grey disc with a small navy LED dot at centre and
    // a thin WHITE focus ring around that dot (so the leader from the label points at the
    // actual test point). ONE dominant white halo ring around the whole puck; no navy accent.
    // Demo-fix: every fixture visual uses forceOnTop so the Sunlit Room preview's walls +
    // picture frames can't occlude it. The leader already has this; the puck/ring/LED get it
    // too so the glow always reads cleanly on video. On real Specs this is a non-issue —
    // the world mesh does not depth-test Lens content unless the lens opts in.
    const puckR = 5.0
    // R2: the CO alarm reads as a rounded-square wall unit; the smoke alarm keeps a round
    // housing with vent rings and a central test button (added below).
    const puckMesh = cfg.kind === "co"
      ? this.makeRoundedRectMesh(9.0, 9.0, 1.8)
      : this.makeRoundedRectMesh(puckR * 2, puckR * 2, puckR)
    const puckObj = this.addMeshVisual(housing, "Puck", puckMesh, this.greyMat, new vec3(0, 0, 0))
    const puckVisual = puckObj.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    if (puckVisual) puckVisual.mainPassOverrides = { baseColor: PUCK_COL, depthTest: false, depthWrite: false }
    if (puckVisual) puckVisual.renderOrder = 108
    if (cfg.kind === "smoke") {
      // R3: circular ceiling detector — outer bezel, two vent rings, raised test button.
      const VENT_COL = new vec4(0.66, 0.68, 0.75, 1)
      const BUTTON_COL = new vec4(0.80, 0.82, 0.87, 1)
      const BEZEL_COL = new vec4(0.55, 0.57, 0.63, 1)
      const bezel = this.addMeshVisual(housing, "SmokeBezel",
        this.makeRoundedRectRingMesh(10.8, 10.8, 5.4, 0.45), this.greyMat, new vec3(0, 0, 0.02))
      this.forceOnTop(bezel, 109); this.tint(bezel, BEZEL_COL)
      const vent1 = this.addMeshVisual(housing, "SmokeVentOuter",
        this.makeRoundedRectRingMesh(8.0, 8.0, 4.0, 0.25), this.greyMat, new vec3(0, 0, 0.04))
      this.forceOnTop(vent1, 109); this.tint(vent1, VENT_COL)
      const vent2 = this.addMeshVisual(housing, "SmokeVentInner",
        this.makeRoundedRectRingMesh(6.0, 6.0, 3.0, 0.25), this.greyMat, new vec3(0, 0, 0.05))
      this.forceOnTop(vent2, 109); this.tint(vent2, VENT_COL)
      const testBtn = this.addMeshVisual(housing, "SmokeTestButton",
        this.makeRoundedRectMesh(3.4, 3.4, 1.7), this.greyMat, new vec3(0, 0, 0.07))
      this.forceOnTop(testBtn, 111); this.tint(testBtn, BUTTON_COL)
    }
    if (cfg.kind === "co") {
      // R3: taller wall-mounted detector with a dark display window and a lower test button.
      const BODY_COL = new vec4(0.82, 0.84, 0.88, 1)
      const DISP_COL = new vec4(0.18, 0.20, 0.24, 1)
      const BTN_COL = new vec4(0.70, 0.72, 0.78, 1)
      const body = this.addMeshVisual(housing, "CoBody",
        this.makeRoundedRectMesh(8.0, 12.0, 1.0), this.greyMat, new vec3(0, 0, 0.02))
      this.forceOnTop(body, 109); this.tint(body, BODY_COL)
      const display = this.addMeshVisual(housing, "CoDisplay",
        this.makeRoundedRectMesh(5.6, 3.4, 0.4), this.navyMat, new vec3(0, 2.4, 0.08))
      this.forceOnTop(display, 111); this.tint(display, DISP_COL)
      const testBtn = this.addMeshVisual(housing, "CoTestButton",
        this.makeRoundedRectMesh(2.4, 2.4, 1.2), this.greyMat, new vec3(0, -4.2, 0.08))
      this.forceOnTop(testBtn, 111); this.tint(testBtn, BTN_COL)
      const coObj = global.scene.createSceneObject("CoText")
      coObj.setParent(housing)
      coObj.getTransform().setLocalPosition(new vec3(0, 2.4, 0.16))
      const coT = this.addTextDirect(coObj, "CO", 64, this.whiteMat, true)
      ;(coT as unknown as { renderOrder: number }).renderOrder = 114
    }
    // R3: a small always-visible name tag on the smoke and CO stand-ins, so each marker
    // still reads as that fixture after its instruction card has been dismissed.
    let nameplate = global.scene.createSceneObject("Nameplate")
    nameplate.setParent(housing)
    nameplate.enabled = cfg.kind === "smoke" || cfg.kind === "co"
    if (cfg.kind === "smoke" || cfg.kind === "co") {
      const tagW = cfg.kind === "smoke" ? 22 : 18
      const tagH = 4.2
      nameplate.getTransform().setLocalPosition(new vec3(0, cfg.kind === "co" ? -8.6 : -7.4, 0.2))
      const tagBg = this.addMeshVisual(nameplate, "NameplateBg",
        this.makeRoundedRectMesh(tagW, tagH, 0.8), this.navyMat, new vec3(0, 0, 0))
      this.forceOnTop(tagBg, 114)
      const tagTextObj = global.scene.createSceneObject("NameplateText")
      tagTextObj.setParent(nameplate)
      tagTextObj.getTransform().setLocalPosition(new vec3(0, 0, 0.15))
      const tagT = this.addTextDirect(tagTextObj, cfg.title, BODY_SIZE, this.whiteMat, true)
      ;(tagT as unknown as { renderOrder: number }).renderOrder = 116
    }
    // R4: a plain mounting patch so each alarm reads as attached to a surface.
    // The smoke patch is a ceiling plate above the puck; the CO patch is a wall plate
    // behind the housing. No extra decoration.
    if (cfg.kind === "smoke") {
      const ceilPlate = this.addMeshVisual(housing, "CeilingPlate",
        this.makeRoundedRectMesh(22, 22, 11), this.greyMat, new vec3(0, 1.4, -0.3))
      ceilPlate.getTransform().setLocalRotation(quat.fromEulerAngles(Math.PI / 2, 0, 0))
      this.tint(ceilPlate, new vec4(0.91, 0.89, 0.85, 1))
    } else if (cfg.kind === "co") {
      const wallPlate = this.addMeshVisual(housing, "WallPlate",
        this.makeRoundedRectMesh(16, 18, 1.2), this.greyMat, new vec3(0, 0, -0.9))
      this.tint(wallPlate, new vec4(0.91, 0.89, 0.85, 1))
    }
    // White focus ring around the centre LED.
    const focusOuterR = cfg.kind === "smoke" ? 1.9 : 1.1
    const focusThk    = 0.25
    const focusRing = this.addMeshVisual(housing, "PuckFocusRing",
      this.makeRoundedRectRingMesh(focusOuterR * 2, focusOuterR * 2, focusOuterR, focusThk),
      this.whiteMat, new vec3(0, 0, 0.1))
    this.forceOnTop(focusRing, 112)
    // Navy LED dot at centre (stays as the centre accent).
    const ledDot = this.addMeshVisual(housing, "PuckLED",
      this.makeRoundedRectMesh(0.9, 0.9, 0.45), this.navyMat, new vec3(0, 0, 0.15))
    this.forceOnTop(ledDot, 113)
    // Primary dominant WHITE halo ring around the puck. Transparent middle.
    // R2: halo sits 2 cm outside the housing so the object and its highlight read separately.
    const strokeOuterR = 7.0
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
    // R2: third line "Then pinch the marker to record the result." at BODY.
    const hintGap     = SPACE_SM
    const labelCardH  = labelPadV * 2 + contextEm + labelLineGap + instrEm + hintGap + contextEm
    const labelCardW  = 54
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
    const instrY = ctxY - contextEm / 2 - labelLineGap - instrEm / 2
    const hintY  = -labelCardH / 2 + labelPadV + contextEm / 2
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
    const hintObj = global.scene.createSceneObject("LabelHint")
    hintObj.setParent(label)
    hintObj.getTransform().setLocalPosition(new vec3(0, hintY, 1.0))
    const labelHint = this.addTextDirect(hintObj, "Then pinch the marker to record the result.", BODY_SIZE, this.whiteMat, false)
    this.softWhite(labelHint)
    ;(labelHint as unknown as { renderOrder: number }).renderOrder = 125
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

    // R2 result marks: a 6.5 cm badge at the upper right of the housing, facing the user.
    // OK = green with a check, issue = red with a bright rim and "!", not tested = grey "?". They stay on the fixture for the rest of the walkthrough.
    const pinGreen = this.makeResultBadge(root, "PinGreen", this.greenMat, null, "✓")
    const pinRed = this.makeResultBadge(root, "PinRed", this.redMat, BRIGHT_RED, "!")
    const pinUntested = this.makeResultBadge(root, "PinUntested", this.greyMat, UNTESTED_COL, "?")

    return {
      cfg,
      root,
      interactable,
      glowRing,
      housing,
      nameplate,
      label,
      labelContext,
      labelInstruction,
      labelText: labelInstruction,  // legacy alias
      pinGreen,
      pinRed,
      pinUntested,
      labelHint,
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
    baseColor?: vec4, pressedColor?: vec4,
    outlineMat?: Material, outlineColor?: vec4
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
    if (baseColor) fillVisual.mainPassOverrides = { baseColor: baseColor }
    // R2: light outline so the button edge stays visible on the navy card.
    if (outlineMat) {
      const ring = this.addMeshVisual(root, "Outline",
        this.makeRoundedRectRingMesh(size.x, size.y, fillR, 0.3, SECONDARY_SEGMENTS), outlineMat, new vec3(0, 0, 0.1))
      const rv = ring.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
      if (outlineColor) rv.mainPassOverrides = { baseColor: outlineColor }
    }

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
      this.makeRoundedRectMesh(sizeCm, sizeCm, 0.5), this.whiteMat, new vec3(0, 0, 0))
    this.forceOnTop(bg, 110)
    this.tint(bg, OUTLINE_WHITE)
    const glyphObj = global.scene.createSceneObject("OkGlyph")
    glyphObj.setParent(root)
    glyphObj.getTransform().setLocalPosition(new vec3(0, -0.1, 0.1))
    const okG = this.addTextDirect(glyphObj, "✓", Math.round(sizeCm * 45), this.navyMat, true)
    ;(okG as unknown as { renderOrder: number }).renderOrder = 151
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
    // R2: bright rim so the problem accent reads on an additive display.
    const rim = this.addMeshVisual(root, "IssueRim",
      this.makeRoundedRectRingMesh(sizeCm, sizeCm, r, Math.max(0.2, sizeCm * 0.1)), this.redMat, new vec3(0, 0, 0.05))
    this.forceOnTop(rim, 111)
    this.tint(rim, BRIGHT_RED)
    const glyphObj = global.scene.createSceneObject("IssueGlyph")
    glyphObj.setParent(root)
    glyphObj.getTransform().setLocalPosition(new vec3(0, -0.1, 0.1))
    const isG = this.addTextDirect(glyphObj, "!", Math.round(sizeCm * 42), this.whiteMat, true)
    ;(isG as unknown as { renderOrder: number }).renderOrder = 151
    return root
  }

  // R2: "not tested" mark: grey circle with a navy "?".
  private makeUntestedMark(parent: SceneObject, pos: vec3, sizeCm: number = 2.0): SceneObject {
    const root = global.scene.createSceneObject("UntestedMark")
    root.setParent(parent)
    root.getTransform().setLocalPosition(pos)
    const bg = this.addMeshVisual(root, "UntestedBg",
      this.makeRoundedRectMesh(sizeCm, sizeCm, sizeCm / 2), this.greyMat, new vec3(0, 0, 0))
    this.forceOnTop(bg, 110)
    this.tint(bg, UNTESTED_COL)
    const glyphObj = global.scene.createSceneObject("UntestedGlyph")
    glyphObj.setParent(root)
    glyphObj.getTransform().setLocalPosition(new vec3(0, -0.1, 0.1))
    const g = this.addTextDirect(glyphObj, "?", Math.round(sizeCm * 42), this.navyMat, true)
    ;(g as unknown as { renderOrder: number }).renderOrder = 151
    return root
  }

  // R2: result badge on a fixture (faces the user like the glow ring), drawn over the housing.
  private makeResultBadge(root: SceneObject, name: string, mat: Material, rimColor: vec4 | null, glyph: string): SceneObject {
    const badge = global.scene.createSceneObject(name)
    badge.setParent(root)
    // Sits at the upper right of the housing so the mark reads as beside the fixture.
    badge.getTransform().setLocalPosition(new vec3(-6.5, 6.5, 3.6))
    badge.getTransform().setLocalRotation(quat.fromEulerAngles(0, Math.PI, 0))
    const d = 6.5
    const disc = this.addMeshVisual(badge, "BadgeDisc", this.makeRoundedRectMesh(d, d, d / 2), mat, new vec3(0, 0, 0))
    this.forceOnTop(disc, 120)
    if (rimColor && mat !== this.redMat) this.tint(disc, rimColor)
    if (rimColor && mat === this.redMat) {
      const rim = this.addMeshVisual(badge, "BadgeRim", this.makeRoundedRectRingMesh(d, d, d / 2, 0.6), this.redMat, new vec3(0, 0, 0.05))
      this.forceOnTop(rim, 121)
      this.tint(rim, BRIGHT_RED)
    }
    const gObj = global.scene.createSceneObject("BadgeGlyph")
    gObj.setParent(badge)
    gObj.getTransform().setLocalPosition(new vec3(0, -0.3, 0.2))
    const g = this.addTextDirect(gObj, glyph, 245, glyph === "?" ? this.navyMat : this.whiteMat, true)
    ;(g as unknown as { renderOrder: number }).renderOrder = 126
    badge.enabled = false
    return badge
  }

  // R2: tint a forced-on-top visual (keeps the depth flags forceOnTop set).
  private tint(obj: SceneObject, col: vec4): void {
    const v = obj.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    if (!v) return
    v.mainPassOverrides = { baseColor: col, depthTest: false, depthWrite: false }
  }

  // R2: softened bright white (about 88%) for body text on navy.
  private softWhite(t: Text3D): void {
    try {
      (t as unknown as { mainPassOverrides: object }).mainPassOverrides = { baseColor: TEXT_WHITE }
    } catch (e) { /* not supported on this visual; keeps full white */ }
  }

  // R2: wrapped, left-aligned text block of a fixed width and height, centred on its object.
  private addWrappedText(obj: SceneObject, text: string, size: number, bold: boolean, widthCm: number, heightCm: number): Text3D {
    const t = this.addTextDirect(obj, text, size, this.whiteMat, bold)
    if (!bold) this.softWhite(t)
    t.horizontalOverflow = HorizontalOverflow.Wrap
    t.layoutRect = Rect.create(-widthCm / 2, widthCm / 2, -heightCm / 2, heightCm / 2)
    t.horizontalAlignment = HorizontalAlignment.Left
    t.verticalAlignment = VerticalAlignment.Top
    return t
  }

  private findLabel(btn: ButtonHandle): Text3D | null {
    const o = this.findDescendant(btn.root, "Label")
    return o ? (o.getComponent("Component.Text3D") as Text3D) : null
  }

  // R2: chevron ">" pointing along +X, double-sided, in the XY plane.
  private makeChevronMesh(sizeCm: number, thkCm: number): RenderMesh {
    const builder = new MeshBuilder([
      { name: "position", components: 3 },
      { name: "normal",   components: 3 },
      { name: "texture0", components: 2 },
    ])
    builder.topology = MeshTopology.Triangles
    builder.indexType = MeshIndexType.UInt16
    const h = sizeCm / 2
    const verts: number[] = []
    const idx: number[] = []
    const bar = (x0: number, y0: number, x1: number, y1: number) => {
      const dx = x1 - x0, dy = y1 - y0
      const len = Math.sqrt(dx * dx + dy * dy)
      const nx = -dy / len * thkCm / 2, ny = dx / len * thkCm / 2
      const b = verts.length / 8
      verts.push(x0 + nx, y0 + ny, 0, 0, 0, 1, 0, 0)
      verts.push(x0 - nx, y0 - ny, 0, 0, 0, 1, 0, 1)
      verts.push(x1 - nx, y1 - ny, 0, 0, 0, 1, 1, 1)
      verts.push(x1 + nx, y1 + ny, 0, 0, 0, 1, 1, 0)
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3)
      idx.push(b, b + 2, b + 1, b, b + 3, b + 2)
    }
    const tip = h * 0.6 + thkCm * 0.45
    bar(-h * 0.6, h, tip, -thkCm * 0.3)
    bar(-h * 0.6, -h, tip, thkCm * 0.3)
    builder.appendVerticesInterleaved(verts)
    builder.appendIndices(idx)
    builder.updateMesh()
    return builder.getMesh()
  }

  // Thin light-grey (#D9DCE3) horizontal divider used between grid rows.
  private makeDivider(parent: SceneObject, pos: vec3, widthCm: number): SceneObject {
    const divider = this.addMeshVisual(parent, "Divider",
      this.makeRoundedRectMesh(widthCm, 0.15, 0.075), this.greyMat, pos)
    this.forceOnTop(divider, 105)
    this.tint(divider, new vec4(0.55, 0.60, 0.72, 1))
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
    const ringObj = this.addMeshVisual(root, "SecondaryRing", ringMesh, this.whiteMat, new vec3(0, 0, 0))
    this.forceOnTop(ringObj, 110)
    const ringVisual = ringObj.getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    this.tint(ringObj, OUTLINE_WHITE)
    const labelObj = global.scene.createSceneObject("Label")
    labelObj.setParent(root)
    labelObj.getTransform().setLocalPosition(new vec3(0, 0, 0.5))
    const secLabel = this.addTextDirect(labelObj, label, textSize, this.whiteMat, true)
    this.softWhite(secLabel)
    const col = root.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createBoxShape()
    shape.size = new vec3(size.x * 1.1, size.y * 1.1, 4)
    col.shape = shape
    const interactable = root.createComponent(Interactable.getTypeName()) as Interactable
    return {
      root, interactable, fill: ringVisual,
      baseColor: OUTLINE_WHITE, pressedColor: OUTLINE_PRESSED,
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
    const col = pressed ? btn.pressedColor : btn.baseColor
    const forced = btn.fill.renderOrder >= 100
    btn.fill.mainPassOverrides = forced ? { baseColor: col, depthTest: false, depthWrite: false } : { baseColor: col }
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
    this.editIdx = -1
    this.reviewIdx = -1
    this.reportIssuePage = 0
    this.reportFails = []

    this.faceCardsToView()
    this.startCard.enabled = true
    this.worksProblemCard.enabled = false
    this.reasonsCard.enabled = false
    this.editCard.enabled = false
    this.reportTable.enabled = false
    this.reportBullet.enabled = false
    this.floorChevron.enabled = false
    this.setHelpVisible(false)
    for (const btn of this.reasonButtons) {
      if (btn.fill) btn.fill.mainPassOverrides = { baseColor: LIGHT_NAVY }
    }

    for (const cp of this.checkpoints) {
      cp.root.enabled = false
      cp.glowRing.enabled = false
      cp.label.enabled = false
      cp.pinGreen.enabled = false
      cp.pinRed.enabled = false
      cp.pinUntested.enabled = false
      cp.miniDotGreen.enabled = false
      cp.miniDotRed.enabled = false
    }

    if (!this.wired) {
      this.wireButtons()
      this.wired = true
    }
  }

  private wireButtons(): void {
    this.bindButton(this.startButton, () => this.onStartPressed())
    this.bindButton(this.worksButton, () => this.onWorksPressed())
    this.bindButton(this.problemButton, () => this.onProblemPressed())
    this.bindButton(this.untestedButton, () => this.onUntestedPressed())
    for (let i = 0; i < this.reasonButtons.length; i++) {
      const idx = i
      this.bindButton(this.reasonButtons[i], () => this.onReasonPressed(idx))
    }
    this.bindButton(this.reasonsBackButton, () => this.onBackPressed())
    this.bindButton(this.startOverButton, () => this.onStartOverPressed())
    this.bindButton(this.reasonsHelpButton, () => this.onHelpPressed())
    this.bindButton(this.reasonsHelpBackButton, () => this.setHelpVisible(false))
    this.bindButton(this.editButton, () => this.onEditPressed())
    this.bindButton(this.keepButton, () => this.onKeepPressed())
    this.bindButton(this.reportReviewButton, () => this.onReviewPressed())
    this.bindButton(this.reportNextButton, () => this.onNextIssuePressed())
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

  // R2: turn the card pivot so cards open where the user is looking (yaw only, eye height
  // unchanged). Falls back to the original straight-ahead placement without a camera.
  private faceCardsToView(): void {
    if (!this.cardPivot) return
    if (!this.camObj) this.camObj = this.findRootByName("Camera Object")
    const pt = this.cardPivot.getTransform()
    if (!this.camObj) { pt.setLocalPosition(new vec3(0, 0, 0)); pt.setLocalRotation(quat.quatIdentity()); return }
    const ct = this.camObj.getTransform()
    const cp = ct.getWorldPosition()
    const f = ct.getWorldRotation().multiplyVec3(new vec3(0, 0, -1))
    const flat = Math.sqrt(f.x * f.x + f.z * f.z)
    const yaw = flat < 1e-4 ? 0 : Math.atan2(-f.x, -f.z)
    const rootY = this.sceneObject.getTransform().getWorldPosition().y
    pt.setWorldPosition(new vec3(cp.x, rootY, cp.z))
    pt.setWorldRotation(quat.angleAxis(yaw, vec3.up()))
  }

  // R2: direction cue. When the fixture the user should look at next is outside a small cone
  // around the view centre, a chevron near the edge of the view points toward it.
  private updateCue(): void {
    // Fixture stand-ins stay visible, except while a card is open in front of the user. Their
    // colliders are switched off at the same time so a fixture between the user and a card
    // cannot take the pinch meant for a card button.
    const cardOpen = this.worksProblemCard.enabled || this.reasonsCard.enabled ||
      this.editCard.enabled || this.reportTable.enabled
    for (let i = 0; i < this.checkpoints.length; i++) {
      const cp = this.checkpoints[i]
      if (cp.housing.enabled === cardOpen) {
        cp.housing.enabled = !cardOpen
        const col = cp.root.getComponent("Physics.ColliderComponent") as ColliderComponent
        if (col) col.enabled = !cardOpen
      }
    }
    let target = -1
    if (this.state === "awaiting_tap") target = this.currentIndex
    else if (this.state === "reviewing") target = this.reviewIdx
    if (target < 0 || target >= this.checkpoints.length) { this.floorChevron.enabled = false; return }
    if (!this.camObj) this.camObj = this.findRootByName("Camera Object")
    if (!this.camObj) { this.floorChevron.enabled = false; return }
    const ct = this.camObj.getTransform()
    const cpos = ct.getWorldPosition()
    const crot = ct.getWorldRotation()
    const tpos = this.checkpoints[target].root.getTransform().getWorldPosition()
    const local = crot.invert().multiplyVec3(tpos.sub(cpos))
    const lateral = Math.sqrt(local.x * local.x + local.y * local.y)
    const off = Math.atan2(lateral, -local.z)
    if (off < 0.36) { this.floorChevron.enabled = false; return }
    const a2 = Math.atan2(local.y, local.x)
    const r = 12
    const posLocal = new vec3(Math.cos(a2) * r, Math.sin(a2) * r, -70)
    const tr = this.floorChevron.getTransform()
    tr.setWorldPosition(cpos.add(crot.multiplyVec3(posLocal)))
    tr.setWorldRotation(crot.multiply(quat.angleAxis(a2, new vec3(0, 0, 1))))
    this.floorChevron.enabled = true
  }

  private onStartPressed(): void {
    if (this.state !== "idle") return
    this.startCard.enabled = false
    for (const cp of this.checkpoints) cp.root.enabled = true
    this.currentIndex = 0
    this.showCurrent()
  }

  private refreshPin(i: number): void {
    const cp = this.checkpoints[i]
    const r = this.results[i]
    cp.pinGreen.enabled = !!(r && r.ok)
    cp.pinUntested.enabled = !!(r && r.untested)
    cp.pinRed.enabled = !!(r && !r.ok && !r.untested)
  }

  private showCurrent(): void {
    for (let i = 0; i < this.checkpoints.length; i++) {
      const cp = this.checkpoints[i]
      const isCurrent = i === this.currentIndex
      cp.glowRing.enabled = isCurrent && this.results[i] === null
      cp.label.enabled = isCurrent && this.results[i] === null
      cp.labelHint.sceneObject.enabled = true
      if (isCurrent) {
        cp.labelContext.text = this.getContextLine(i)
        cp.labelInstruction.text = this.instructionFromCfg(cp.cfg)
      }
      this.refreshPin(i)
    }
    this.worksProblemCard.enabled = false
    this.reasonsCard.enabled = false
    this.editCard.enabled = false
    this.state = "awaiting_tap"
  }

  // One-line instruction on the fixture label. Alarms: "Press the test button"; otherwise the
  // part of the prompt after "<Title>: ", capitalised.
  private instructionFromCfg(cfg: FixtureConfig): string {
    if (cfg.isAlarm) return "Press the test button"
    const colonIdx = cfg.prompt.indexOf(": ")
    if (colonIdx < 0) return cfg.prompt
    const rest = cfg.prompt.substring(colonIdx + 2)
    if (rest.length === 0) return cfg.prompt
    return rest.charAt(0).toUpperCase() + rest.substring(1)
  }

  // "Smoke alarm · Check 1 of 8" (U+00B7 middle dot).
  public getContextLine(i: number): string {
    if (i < 0 || i >= this.checkpoints.length) return ""
    return `${this.checkpoints[i].cfg.title} · Check ${i + 1} of 8`
  }

  private activeIdx(): number { return this.editIdx >= 0 ? this.editIdx : this.currentIndex }

  private describeResult(r: CheckResult | null): string {
    if (!r) return "Not checked yet"
    if (r.ok) return "Works"
    if (r.untested) return "Couldn't test"
    return r.reason ?? "Problem"
  }

  private onFixturePressed(idx: number): void {
    if (idx < 0 || idx >= this.checkpoints.length) return
    const canEdit = this.state === "awaiting_tap" || this.state === "report" || this.state === "reviewing"
    if (canEdit && this.results[idx] !== null && this.results[idx] !== undefined) {
      this.openEditCard(idx)
      return
    }
    if (this.state !== "awaiting_tap") return
    if (idx !== this.currentIndex) return
    this.openWorksProblem(idx)
  }

  private openWorksProblem(idx: number): void {
    const cp = this.checkpoints[idx]
    this.wpContext.text = this.getContextLine(idx)
    this.wpHeading.text = cp.cfg.question
    this.leftAlignText(this.wpContext, -CARD_W / 2 + TEXT_X_OFFSET)
    this.faceCardsToView()
    this.worksProblemCard.enabled = true
    cp.label.enabled = false
    cp.glowRing.enabled = false
    this.state = "awaiting_works_problem"
  }

  private cardPositionNear(fixtureWorld: vec3): vec3 {
    const flat = new vec3(fixtureWorld.x, 0, fixtureWorld.z)
    const dist = Math.sqrt(flat.x * flat.x + flat.z * flat.z)
    if (dist < 1) return new vec3(0, Math.min(Math.max(fixtureWorld.y, -40), 0), -80)
    const pull = 30
    const factor = (dist - pull) / dist
    let cy = fixtureWorld.y
    if (cy < -40) cy = -40
    if (cy > 0) cy = 0
    return new vec3(flat.x * factor, cy, flat.z * factor)
  }

  private onWorksPressed(): void {
    if (this.state !== "awaiting_works_problem") return
    this.recordResult({ ok: true })
  }

  private onUntestedPressed(): void {
    if (this.state !== "awaiting_works_problem") return
    this.recordResult({ ok: false, untested: true })
  }

  private onProblemPressed(): void {
    if (this.state !== "awaiting_works_problem") return
    const idx = this.activeIdx()
    const cp = this.checkpoints[idx]
    this.worksProblemCard.enabled = false
    this.reasonsContext.text = this.getContextLine(idx)
    this.reasonsHeading.text = "What went wrong?"
    const headerTextXLocal = -CARD_W / 2 + TEXT_X_OFFSET
    this.leftAlignText(this.reasonsContext, headerTextXLocal)
    this.leftAlignText(this.reasonsHeading, headerTextXLocal)
    for (let i = 0; i < 3; i++) this.reasonTexts[i].text = cp.cfg.reasons[i]
    for (const t of this.reasonTexts) this.leftAlignText(t, headerTextXLocal)
    for (const btn of this.reasonButtons) {
      if (btn.fill) btn.fill.mainPassOverrides = { baseColor: LIGHT_NAVY }
    }
    this.reasonsHelpButton.root.enabled = cp.cfg.isAlarm
    this.setHelpVisible(false)
    this.reasonsCard.enabled = true
    this.state = "awaiting_reason"
  }

  // R2: Back returns to Works / Problem for the same fixture and records nothing.
  private onBackPressed(): void {
    if (this.state !== "awaiting_reason") return
    this.setHelpVisible(false)
    this.reasonsCard.enabled = false
    this.openWorksProblem(this.activeIdx())
  }

  private onReasonPressed(reasonIdx: number): void {
    if (this.state !== "awaiting_reason") return
    const idx = this.activeIdx()
    const reason = this.checkpoints[idx].cfg.reasons[reasonIdx]
    const btn = this.reasonButtons[reasonIdx]
    if (btn.fill) btn.fill.mainPassOverrides = { baseColor: RED_COL }
    for (let i = 0; i < this.reasonButtons.length; i++) {
      if (i !== reasonIdx && this.reasonButtons[i].fill) {
        this.reasonButtons[i].fill.mainPassOverrides = { baseColor: LIGHT_NAVY }
      }
    }
    this.reasonsCard.enabled = false
    this.recordResult({ ok: false, reason })
  }

  private onHelpPressed(): void {
    if (this.state !== "awaiting_reason") return
    this.setHelpVisible(!this.reasonsHelpVisible)
  }

  // R2: the help view replaces the reason rows while open, so the card keeps its size.
  private setHelpVisible(visible: boolean): void {
    this.reasonsHelpVisible = visible
    if (this.reasonRows) this.reasonRows.enabled = !visible
    this.reasonsHelpExt.enabled = visible
    const idx = this.activeIdx()
    const isAlarm = idx >= 0 && idx < this.checkpoints.length && this.checkpoints[idx].cfg.isAlarm
    const isCo = isAlarm && this.checkpoints[idx].cfg.kind === "co"
    this.reasonsBackButton.root.enabled = !visible
    this.reasonsHelpButton.root.enabled = !visible && isAlarm
    this.reasonsHelpBackButton.root.enabled = visible
    const headerTextXLocal = -CARD_W / 2 + TEXT_X_OFFSET
    if (visible) {
      this.reasonsHeading.text = isCo ? "CO alarm: What to do next" : "Smoke alarm: What to do next"
      this.layoutHelpContent(isCo)
    } else {
      this.reasonsHeading.text = "What went wrong?"
      for (const para of this.helpBodyTexts) para.sceneObject.enabled = false
      if (this.helpSourceText) this.helpSourceText.sceneObject.enabled = false
    }
    this.leftAlignText(this.reasonsHeading, headerTextXLocal)
    if (this.reasonsHelpLabel) this.reasonsHelpLabel.text = "Help & source"
    if (this.reasonsBaseY === null) {
      this.reasonsBaseY = this.reasonsCard.getTransform().getLocalPosition().y
    }
    const rp = this.reasonsCard.getTransform().getLocalPosition()
    this.reasonsCard.getTransform().setLocalPosition(
      new vec3(rp.x, this.reasonsBaseY + (visible ? this.helpShiftCm : 0), rp.z))
  }

  private recordResult(res: CheckResult): void {
    const idx = this.activeIdx()
    if (idx < 0 || idx >= this.checkpoints.length) return
    this.results[idx] = res
    this.refreshPin(idx)
    const cp = this.checkpoints[idx]
    cp.glowRing.enabled = false
    cp.label.enabled = false
    this.worksProblemCard.enabled = false
    this.reasonsCard.enabled = false
    this.state = "advancing"
    const timer = this.createEvent("DelayedCallbackEvent")
    if (this.editIdx >= 0) {
      // Editing updates the existing record in place; no new check, no advance.
      timer.bind(() => this.finishEdit())
      timer.reset(0.5)
      return
    }
    // Advance after ~0.7 s (meets "within 2 seconds").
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

  // R2: pinching a fixture that already has a result opens its record.
  private openEditCard(idx: number): void {
    this.editReturn = (this.state === "report" || this.state === "reviewing") ? "report" : "walk"
    this.editIdx = idx
    this.reportTable.enabled = false
    this.worksProblemCard.enabled = false
    this.reasonsCard.enabled = false
    for (const cp of this.checkpoints) cp.label.enabled = false
    this.editContext.text = this.getContextLine(idx)
    this.editHeading.text = "Recorded: " + this.describeResult(this.results[idx])
    this.leftAlignText(this.editContext, -CARD_W / 2 + TEXT_X_OFFSET)
    this.faceCardsToView()
    this.editCard.enabled = true
    this.state = "awaiting_edit_choice"
  }

  private onEditPressed(): void {
    if (this.state !== "awaiting_edit_choice") return
    this.editCard.enabled = false
    this.openWorksProblem(this.editIdx)
  }

  private onKeepPressed(): void {
    if (this.state !== "awaiting_edit_choice") return
    this.editCard.enabled = false
    this.finishEdit()
  }

  private finishEdit(): void {
    const ret = this.editReturn
    const idx = this.editIdx
    this.editIdx = -1
    this.reviewIdx = -1
    if (idx >= 0) this.checkpoints[idx].glowRing.enabled = false
    if (ret === "report") this.finish()
    else this.showCurrent()
  }

  // R2: Review issue closes the report, points the user back to the fixture with the issue
  // shown in the report, highlights its mark and labels it "<Fixture> · <Reason>".
  private onReviewPressed(): void {
    if (this.state !== "report" || this.reportFails.length === 0) return
    const f = this.reportFails[Math.min(this.reportIssuePage, this.reportFails.length - 1)]
    this.reviewIdx = f.idx
    this.reportTable.enabled = false
    const cp = this.checkpoints[f.idx]
    cp.glowRing.enabled = true
    cp.labelContext.text = `${f.title} · ${f.reason}`
    cp.labelInstruction.text = "Pinch it to review"
    cp.labelHint.sceneObject.enabled = false
    cp.label.enabled = true
    this.state = "reviewing"
  }

  private onNextIssuePressed(): void {
    if (this.state !== "report" || this.reportFails.length < 2) return
    this.reportIssuePage = (this.reportIssuePage + 1) % this.reportFails.length
    this.showReportIssue()
  }

  private showReportIssue(): void {
    const n = this.reportFails.length
    for (let i = 0; i < this.reportIssueRows.length; i++) {
      const row = this.reportIssueRows[i]
      if (i === 0 && n > 0) {
        const f = this.reportFails[this.reportIssuePage]
        row.text.text = `${f.title} · ${f.reason}`
        row.row.enabled = true
        this.leftAlignText(row.text, -CARD_W / 2 + TEXT_X_OFFSET + 2.4 + SPACE_SM)
      } else {
        row.text.text = ""
        row.row.enabled = false
      }
    }
    const shown = n > 0 ? this.reportFails[this.reportIssuePage].idx : -1
    for (let i = 0; i < this.reportCellHighlights.length; i++) {
      this.reportCellHighlights[i].enabled = n > 1 && i === shown
    }
    const nextLabel = this.findLabel(this.reportNextButton)
    if (nextLabel) nextLabel.text = n > 1 ? `Next ${this.reportIssuePage + 1}/${n}` : "Next"
  }

  private finish(): void {
    this.state = "report"
    this.editIdx = -1
    this.reviewIdx = -1
    let okCount = 0
    let untestedCount = 0
    let alarmFailed = false
    const fails: { idx: number; title: string; reason: string }[] = []
    for (let i = 0; i < this.checkpoints.length; i++) {
      const r = this.results[i]
      const cp = this.checkpoints[i]
      cp.glowRing.enabled = false
      cp.label.enabled = false
      cp.labelHint.sceneObject.enabled = true
      this.refreshPin(i)
      const isIssue = !!(r && !r.ok && !r.untested)
      cp.miniDotGreen.enabled = !!(r && r.ok)
      cp.miniDotRed.enabled = isIssue
      if (r && r.ok) okCount++
      if (r && r.untested) untestedCount++
      if (isIssue) {
        fails.push({ idx: i, title: cp.cfg.title, reason: (r as CheckResult).reason ?? "" })
        if (cp.cfg.isAlarm) alarmFailed = true
      }
    }
    const failCount = fails.length
    this.reportFails = fails
    if (this.reportIssuePage >= failCount) this.reportIssuePage = 0
    const okWord = okCount === 1 ? "check" : "checks"

    this.reportText.text = "Move-In Report"
    this.reportIssueCount.text = failCount === 0
      ? "No issues recorded"
      : (failCount === 1 ? "1 issue recorded" : `${failCount} issues recorded`)
    this.reportNextButton.root.enabled = failCount > 1
    this.showReportIssue()

    this.reportStatus.text = untestedCount === 0
      ? `${okCount} of ${FIXTURES.length} ${okWord} marked OK`
      : `${okCount} of ${FIXTURES.length} marked OK · ${untestedCount} not tested`
    this.reportStatusCheck.enabled = false

    for (let i = 0; i < this.reportGridCells.length && i < this.checkpoints.length; i++) {
      const cell = this.reportGridCells[i]
      const r = this.results[i]
      const untested = !!(r && r.untested)
      const isIssue = !!(r && !r.ok && !untested)
      cell.okMark.enabled = !!(r && r.ok)
      cell.issueMark.enabled = isIssue
      this.reportCellUntested[i].enabled = untested
      cell.text.text = this.checkpoints[i].cfg.title
    }

    if (alarmFailed) {
      this.reportToronto.text = TORONTO_LINE
      for (let i = 0; i < this.reportTorontoLines.length; i++) {
        const t = this.reportTorontoLines[i]
        t.text = TORONTO_LINES[i] ?? ""
        t.sceneObject.enabled = true
        this.leftAlignText(t, -CARD_W / 2 + TEXT_X_OFFSET)
      }
    } else {
      // No alarm issue: one plain next-step line instead of the alarm guidance.
      this.reportToronto.text = ""
      const note = failCount === 0
        ? "Start over to check another home."
        : (failCount === 1 ? "Tell your landlord about the recorded issue." : "Tell your landlord about the recorded issues.")
      for (let i = 0; i < this.reportTorontoLines.length; i++) {
        const t = this.reportTorontoLines[i]
        t.text = i === 0 ? note : ""
        t.sceneObject.enabled = i === 0
        if (i === 0) this.leftAlignText(t, -CARD_W / 2 + TEXT_X_OFFSET)
      }
    }

    // Review issue only when there is an issue; Start over centres when it is alone.
    const innerW = CARD_W - 2 * CARD_PAD
    const bottomW = (innerW - SPACE_MD) / 2
    this.reportReviewButton.root.enabled = failCount > 0
    const sot = this.reportStartOver.root.getTransform()
    const sp = sot.getLocalPosition()
    const soX = failCount > 0 ? (-innerW / 2 + bottomW + SPACE_MD + bottomW / 2) : 0
    sot.setLocalPosition(new vec3(soX, sp.y, sp.z))

    // Hidden LEAF-only strings.
    this.reportBody.text = fails.length === 0
      ? "All 8 checks passed."
      : fails.map(f => `${f.title}: ${f.reason}`).join("\n")
    for (let i = 0; i < this.reportItemTexts.length; i++) {
      this.reportItemTexts[i].text = i < fails.length ? `${fails[i].title}: ${fails[i].reason}` : ""
    }
    this.reportBullet.enabled = false

    const leftX = -CARD_W / 2 + TEXT_X_OFFSET
    const colW = innerW / 2
    this.leftAlignText(this.reportText, leftX + 3.6 + SPACE_SM)
    this.leftAlignText(this.reportIssueCount, leftX)
    this.leftAlignText(this.reportStatus, leftX)
    for (const cell of this.reportGridCells) {
      this.leftAlignText(cell.text, -colW / 2 + SPACE_SM + 2.0 + SPACE_SM)
    }

    this.worksProblemCard.enabled = false
    this.reasonsCard.enabled = false
    this.editCard.enabled = false
    this.faceCardsToView()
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
  public getResults(): (null | CheckResult)[] { return this.results.slice() }
  public isPinUntested(i: number): boolean { return !!this.checkpoints[i] && this.checkpoints[i].pinUntested.enabled }
  public isEditCardOpen(): boolean { return this.editCard.enabled }
  public getEditHeading(): string { return this.editHeading.text }
  public getReportIssueCountText(): string { return this.reportIssueCount.text }
  public getReportStatusText(): string { return this.reportStatus.text }
  public getReportIssueRowText(): string { return this.reportIssueRows[0].row.enabled ? this.reportIssueRows[0].text.text : "" }
  public isReviewButtonVisible(): boolean { return this.reportReviewButton.root.enabled }
  public isNextIssueVisible(): boolean { return this.reportNextButton.root.enabled }
  public getReviewIndex(): number { return this.reviewIdx }
  public getFixtureLabelContext(i: number): string { return this.checkpoints[i].label.enabled ? this.checkpoints[i].labelContext.text : "" }
  public getWorksProblemHeading(): string { return this.wpHeading.text }
  public getReasonRowsVisible(): boolean { return this.reasonRows.enabled }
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
  public getReportSummary(): { okCount: number; failCount: number; untestedCount: number; text: string } {
    let ok = 0, fail = 0, untested = 0
    for (const r of this.results) {
      if (r && r.ok) ok++
      else if (r && r.untested) untested++
      else if (r && !r.ok) fail++
    }
    const header = this.reportText ? this.reportText.text : ""
    const status = this.reportStatus ? this.reportStatus.text : ""
    const body = this.reportBody ? this.reportBody.text : ""
    const items = this.reportItemTexts.map(t => t ? t.text : "").filter(s => s.length > 0).join("\n")
    return { okCount: ok, failCount: fail, untestedCount: untested, text: `${header}\n${status}\n${body}\n${items}` }
  }
  public getWorksProblemWorldY(): number { return this.worksProblemCard.getTransform().getWorldPosition().y }
  public getWorksProblemDistanceTo(i: number): number {
    const a = this.worksProblemCard.getTransform().getWorldPosition()
    const b = this.checkpoints[i].root.getTransform().getWorldPosition()
    const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z
    return Math.sqrt(dx * dx + dy * dy + dz * dz)
  }
  // R4: place each help paragraph and the source as their own left-aligned blocks.
  // Gaps between paragraphs are 18% tighter than SPACE_MD. One body-text line of
  // clear space remains between the source and the back button.
  private layoutHelpContent(isCo: boolean): void {
    const paras = isCo ? HELP_CO_PARAS : HELP_SMOKE_PARAS
    const source = isCo ? HELP_CO_SOURCE : HELP_SMOKE_SOURCE
    const textW = this.helpTextW
    const em = BODY_SIZE / 43.886
    const lineH = em * 1.22
    const paraGap = SPACE_MD * 0.82
    const charsPerLine = Math.max(20, Math.floor(textW / (em * 0.52)))
    const estH = (s: string): number => {
      const lines = Math.max(1, Math.ceil(s.length / charsPerLine))
      return lines * lineH
    }
    let yTop = this.helpRowsTopY
    for (let i = 0; i < this.helpBodyTexts.length; i++) {
      const t = this.helpBodyTexts[i]
      if (i < paras.length) {
        const h = estH(paras[i])
        t.text = paras[i]
        t.layoutRect = Rect.create(-textW / 2, textW / 2, -h / 2, h / 2)
        t.sceneObject.getTransform().setLocalPosition(new vec3(0, yTop - h / 2, 1.0))
        t.sceneObject.enabled = true
        this.leftAlignText(t, -CARD_W / 2 + TEXT_X_OFFSET)
        yTop -= h + paraGap
      } else {
        t.text = ""
        t.sceneObject.enabled = false
      }
    }
    const srcH = estH(source)
    this.helpSourceText.text = source
    this.helpSourceText.layoutRect = Rect.create(-textW / 2, textW / 2, -srcH / 2, srcH / 2)
    this.helpSourceText.sceneObject.getTransform().setLocalPosition(new vec3(0, yTop - srcH / 2, 1.0))
    this.helpSourceText.sceneObject.enabled = true
    this.leftAlignText(this.helpSourceText, -CARD_W / 2 + TEXT_X_OFFSET)
    yTop -= srcH + em
    const btnY = yTop - SEC_H / 2
    this.reasonsHelpBackButton.root.getTransform().setLocalPosition(new vec3(0, btnY, 1.0))
  }

  public getTorontoText(): string {
    const parts: string[] = []
    for (const para of this.helpBodyTexts) {
      if (para.sceneObject.enabled && para.text.length > 0) parts.push(para.text)
    }
    if (this.helpSourceText && this.helpSourceText.sceneObject.enabled && this.helpSourceText.text.length > 0) {
      parts.push(this.helpSourceText.text)
    }
    return parts.join("\n\n")
  }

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

  private setCapturePose(pos: vec3, look: vec3): void {
    const camObj = this.findRootByName("Camera Object")
    if (!camObj) return
    const dt = camObj.getComponent("Component.DeviceTracking") as unknown as { enabled: boolean } | null
    if (dt) { dt.enabled = false }
    const d = look.sub(pos)
    const len = Math.max(1e-6, d.length)
    const qYaw = quat.angleAxis(Math.atan2(-d.x, -d.z), new vec3(0, 1, 0))
    const qPitch = quat.angleAxis(Math.asin(d.y / len), new vec3(1, 0, 0))
    const tr = camObj.getTransform()
    tr.setLocalPosition(pos)
    tr.setLocalRotation(qYaw.multiply(qPitch))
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
  public simulatePinchUntested(): void { this.onUntestedPressed() }
  public simulatePinchBack(): void { this.onBackPressed() }
  public simulatePinchEdit(): void { this.onEditPressed() }
  public simulatePinchKeep(): void { this.onKeepPressed() }
  public simulatePinchReview(): void { this.onReviewPressed() }
  public simulatePinchNextIssue(): void { this.onNextIssuePressed() }
  // Force-reset for test isolation — bypasses the state==="report" guard.
  public simulateReset(): void { this.resetFlow() }
  public getFixtureCount(): number { return this.checkpoints.length }
  public isFixtureEnabled(i: number): boolean { return !!this.checkpoints[i] && this.checkpoints[i].root.enabled }
  public getFixtureWorldY(i: number): number { return this.checkpoints[i].root.getTransform().getWorldPosition().y }
  public getReasonsCardOpen(): boolean { return this.reasonsCard.enabled }
  public getTorontoVisible(): boolean {
    // v2: visible means the help text's SceneObject is enabled AND it has content.
    return this.reasonsHelpVisible
  }
  public isMiniDotGreen(i: number): boolean { return this.checkpoints[i].miniDotGreen.enabled }
  public isMiniDotRed(i: number): boolean { return this.checkpoints[i].miniDotRed.enabled }
}




