import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { getController, resetAndSettle } from "./ScenarioHelpers"

// R2 recovery paths: Back from the reasons card, Couldn't test, editing a recorded result
// (no duplicate record), and Review issue from the report back to the fixture.
@component
export class C7_BackUntestedEditReview extends Scenario {
  async run(): Promise<void> {
    await sleep(500)
    await resetAndSettle()
    const mim = getController()
    mim.simulatePinchStart(); await sleep(50)

    // Back returns to Works / Problem for the same fixture and records nothing.
    mim.simulatePinchFixture(0); await sleep(30)
    expect(mim.getWorksProblemHeading()).toBe("Did the alarm sound?")
    mim.simulatePinchProblem(); await sleep(30)
    mim.simulatePinchBack(); await sleep(30)
    expect(mim.getReasonsCardOpen()).toBe(false)
    expect(mim.isCardOpen("wp")).toBe(true)
    expect(mim.getResults()[0] === null).toBe(true)
    mim.simulatePinchWorks(); await sleep(900)

    // Couldn't test records a distinct state and advances.
    mim.simulatePinchFixture(1); await sleep(30)
    mim.simulatePinchUntested(); await sleep(900)
    expect(mim.isPinUntested(1)).toBe(true)
    expect(mim.isPinRed(1)).toBe(false)
    expect(mim.getCurrentIndex()).toBe(2)
    mim.simulatePinchFixture(2); await sleep(30)
    expect(mim.getWorksProblemHeading()).toBe("Does the door latch, lock and unlock?")
    mim.simulateReset()
    await sleep(100)
    mim.simulatePinchStart(); await sleep(50)
    mim.simulatePinchFixture(0); await sleep(30); mim.simulatePinchWorks(); await sleep(900)
    mim.simulatePinchFixture(1); await sleep(30); mim.simulatePinchUntested(); await sleep(900)

    // Pinching a completed fixture opens its record; Keep result changes nothing.
    mim.simulatePinchFixture(0); await sleep(30)
    expect(mim.isEditCardOpen()).toBe(true)
    expect(mim.getEditHeading()).toBe("Recorded: Works")
    mim.simulatePinchKeep(); await sleep(100)
    expect(mim.isEditCardOpen()).toBe(false)
    expect(mim.getCurrentIndex()).toBe(2)
    expect(mim.isFixtureGlowing(2)).toBe(true)

    // Edit result updates the existing record in place, without advancing.
    mim.simulatePinchFixture(0); await sleep(30)
    mim.simulatePinchEdit(); await sleep(30)
    mim.simulatePinchProblem(); await sleep(30)
    mim.simulatePinchReason(0); await sleep(700)
    expect(mim.isPinRed(0)).toBe(true)
    expect(mim.isPinGreen(0)).toBe(false)
    expect(mim.getCurrentIndex()).toBe(2)
    let recorded = 0
    for (const r of mim.getResults()) if (r !== null) recorded++
    expect(recorded).toBe(2)

    // Finish with Works and check the report counts.
    for (let i = 2; i < 8; i++) {
      mim.simulatePinchFixture(i); await sleep(30); mim.simulatePinchWorks(); await sleep(900)
    }
    expect(mim.isCardOpen("report")).toBe(true)
    const s = mim.getReportSummary()
    expect(s.okCount).toBe(6)
    expect(s.failCount).toBe(1)
    expect(s.untestedCount).toBe(1)
    expect(mim.getReportStatusText()).toBe("6 of 8 marked OK · 1 not tested")
    expect(mim.getReportIssueCountText()).toBe("1 issue recorded")
    expect(mim.getReportIssueRowText()).toBe("Smoke alarm · No sound")

    // Review issue returns to the fixture, then a correction updates the report.
    mim.simulatePinchReview(); await sleep(50)
    expect(mim.isCardOpen("report")).toBe(false)
    expect(mim.getReviewIndex()).toBe(0)
    expect(mim.isFixtureGlowing(0)).toBe(true)
    expect(mim.getFixtureLabelContext(0)).toBe("Smoke alarm · No sound")
    mim.simulatePinchFixture(0); await sleep(30)
    expect(mim.isEditCardOpen()).toBe(true)
    mim.simulatePinchEdit(); await sleep(30)
    mim.simulatePinchWorks(); await sleep(700)
    expect(mim.isCardOpen("report")).toBe(true)
    const s2 = mim.getReportSummary()
    expect(s2.okCount).toBe(7)
    expect(s2.failCount).toBe(0)
    expect(s2.untestedCount).toBe(1)
    expect(mim.getReportIssueCountText()).toBe("No issues recorded")
  }
}
