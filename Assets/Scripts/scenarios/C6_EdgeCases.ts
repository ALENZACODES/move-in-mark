import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { getController, resetAndSettle } from "./ScenarioHelpers"

// R2 edge cases: all eight Problem (count 8, every issue reachable through Next), restart
// after a completed run, a rapid double selection, and opening and closing Help.
@component
export class C6_EdgeCases extends Scenario {
  async run(): Promise<void> {
    await sleep(500)
    await resetAndSettle()
    const mim = getController()

    // 1. All eight Problem.
    mim.simulatePinchStart(); await sleep(50)
    for (let i = 0; i < 8; i++) {
      mim.simulatePinchFixture(i); await sleep(30)
      mim.simulatePinchProblem(); await sleep(30)
      mim.simulatePinchReason(i % 3); await sleep(900)
    }
    expect(mim.isCardOpen("report")).toBe(true)
    const s1 = mim.getReportSummary()
    expect(s1.failCount).toBe(8)
    expect(s1.okCount).toBe(0)
    expect(mim.getReportIssueCountText()).toBe("8 issues recorded")
    expect(mim.isNextIssueVisible()).toBe(true)
    expect(mim.isReviewButtonVisible()).toBe(true)
    const seen: string[] = []
    for (let k = 0; k < 8; k++) {
      const row = mim.getReportIssueRowText()
      expect(row.length > 0).toBe(true)
      if (seen.indexOf(row) < 0) seen.push(row)
      mim.simulatePinchNextIssue(); await sleep(30)
    }
    expect(seen.length).toBe(8)

    // 2. Restart after a completed run clears marks, reasons and counts.
    mim.simulatePinchStartOver(); await sleep(100)
    expect(mim.isCardOpen("start")).toBe(true)
    for (let i = 0; i < 8; i++) {
      expect(mim.isPinGreen(i)).toBe(false)
      expect(mim.isPinRed(i)).toBe(false)
      expect(mim.isPinUntested(i)).toBe(false)
      expect(mim.getResults()[i] === null).toBe(true)
    }

    // 3. Rapid double selection records one result and advances exactly one check.
    mim.simulatePinchStart(); await sleep(50)
    mim.simulatePinchFixture(0); await sleep(30)
    mim.simulatePinchWorks()
    mim.simulatePinchWorks()
    mim.simulatePinchFixture(0)
    await sleep(900)
    expect(mim.getCurrentIndex()).toBe(1)
    expect(mim.getResults()[1] === null).toBe(true)

    // 4. Opening and closing Help keeps the same fixture active and records nothing.
    mim.simulatePinchFixture(1); await sleep(30)
    mim.simulatePinchProblem(); await sleep(30)
    mim.simulatePinchHelp(); await sleep(30)
    expect(mim.getTorontoVisible()).toBe(true)
    expect(mim.getReasonRowsVisible()).toBe(false)
    mim.simulatePinchHelp(); await sleep(30)
    expect(mim.getTorontoVisible()).toBe(false)
    expect(mim.getReasonRowsVisible()).toBe(true)
    expect(mim.getCurrentIndex()).toBe(1)
    expect(mim.getResults()[1] === null).toBe(true)
    expect(mim.getReasonsCardOpen()).toBe(true)

    // 5. Second run contains only its own results: finish with all Works.
    mim.simulatePinchReason(0); await sleep(900)
    for (let i = 2; i < 8; i++) {
      mim.simulatePinchFixture(i); await sleep(30); mim.simulatePinchWorks(); await sleep(900)
    }
    const s2 = mim.getReportSummary()
    expect(s2.okCount).toBe(7)
    expect(s2.failCount).toBe(1)
    expect(mim.getReportIssueCountText()).toBe("1 issue recorded")
    expect(mim.isNextIssueVisible()).toBe(false)
    mim.simulatePinchStartOver(); await sleep(100)
    mim.simulatePinchStart(); await sleep(50)
    for (let i = 0; i < 8; i++) {
      mim.simulatePinchFixture(i); await sleep(30); mim.simulatePinchWorks(); await sleep(900)
    }
    const s3 = mim.getReportSummary()
    expect(s3.okCount).toBe(8)
    expect(s3.failCount).toBe(0)
    expect(mim.getReportIssueCountText()).toBe("No issues recorded")
    expect(mim.getReportIssueRowText()).toBe("")
    expect(mim.isReviewButtonVisible()).toBe(false)
  }
}
