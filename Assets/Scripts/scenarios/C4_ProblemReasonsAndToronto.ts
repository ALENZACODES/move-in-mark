import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { getController, resetAndSettle } from "./ScenarioHelpers"

// Criterion 4: Pressing Problem on the CO alarm shows three reasons plus the Toronto 311
// line; picking one turns that pin red and advances to the door lock.
@component
export class C4_ProblemReasonsAndToronto extends Scenario {
  async run(): Promise<void> {
    await sleep(500)
    await resetAndSettle()
    const mim = getController()
    mim.simulatePinchStart()
    await sleep(50)
    mim.simulatePinchFixture(0)
    await sleep(50)
    mim.simulatePinchWorks()
    await sleep(900)
    expect(mim.getCurrentIndex()).toBe(1)
    mim.simulatePinchFixture(1)
    await sleep(50)
    mim.simulatePinchProblem()
    await sleep(50)
    expect(mim.getReasonsCardOpen()).toBe(true)
    // v2: Toronto / 311 guidance now lives behind a compact "Help & source" toggle inside
    // the Reasons card (same intent: it IS available). simulatePinchHelp() reveals it.
    mim.simulatePinchHelp()
    await sleep(50)
    expect(mim.getTorontoVisible()).toBe(true)
    expect(mim.getTorontoText().includes("Toronto")).toBe(true)
    expect(mim.getTorontoText().includes("311")).toBe(true)
    mim.simulatePinchReason(2)
    await sleep(50)
    expect(mim.isPinRed(1)).toBe(true)
    expect(mim.isPinGreen(1)).toBe(false)
    const start = Date.now()
    let advanced = false
    while (Date.now() - start < 2000) {
      if (mim.getCurrentIndex() === 2) {
        advanced = true
        break
      }
      await sleep(80)
    }
    expect(advanced).toBe(true)
    expect(mim.isFixtureGlowing(2)).toBe(true)
  }
}
