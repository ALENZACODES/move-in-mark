import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { getController, resetAndSettle } from "./ScenarioHelpers"

// Criterion 5: After all 8 checks (one Problem, seven Works), the table rises with 7 green
// dots and 1 red dot, and the report panel reads "7 of 8 OK" and lists the red item with
// its reason. Pressing Start over removes all pins and shows the start card again.
@component
export class C5_ReportAndStartOver extends Scenario {
  async run(): Promise<void> {
    await sleep(500)
    await resetAndSettle()
    const mim = getController()
    mim.simulatePinchStart()
    await sleep(50)
    // Smoke: Works
    mim.simulatePinchFixture(0); await sleep(30); mim.simulatePinchWorks(); await sleep(900)
    // CO: Problem, reason 0 ("No sound")
    mim.simulatePinchFixture(1); await sleep(30); mim.simulatePinchProblem(); await sleep(30); mim.simulatePinchReason(0); await sleep(900)
    // Remaining 6: Works
    for (let i = 2; i < 8; i++) {
      mim.simulatePinchFixture(i); await sleep(30); mim.simulatePinchWorks(); await sleep(900)
    }
    expect(mim.isCardOpen("report")).toBe(true)
    const summary = mim.getReportSummary()
    expect(summary.okCount).toBe(7)
    expect(summary.failCount).toBe(1)
    // v2: visible status reads "7 of 8 checks marked OK"; LEAF only needs the "7 of 8" prefix.
    expect(summary.text.includes("7 of 8")).toBe(true)
    expect(summary.text.includes("CO alarm")).toBe(true)
    expect(summary.text.includes("No sound")).toBe(true)
    let g = 0, r = 0
    for (let i = 0; i < 8; i++) {
      if (mim.isMiniDotGreen(i)) g++
      if (mim.isMiniDotRed(i)) r++
    }
    expect(g).toBe(7)
    expect(r).toBe(1)
    expect(mim.isMiniDotRed(1)).toBe(true)
    mim.simulatePinchStartOver()
    await sleep(100)
    expect(mim.isCardOpen("start")).toBe(true)
    expect(mim.isCardOpen("report")).toBe(false)
    for (let i = 0; i < 8; i++) {
      expect(mim.isPinGreen(i)).toBe(false)
      expect(mim.isPinRed(i)).toBe(false)
    }
  }
}
