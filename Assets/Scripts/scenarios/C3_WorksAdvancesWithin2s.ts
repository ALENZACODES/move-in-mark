import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { getController, resetAndSettle } from "./ScenarioHelpers"

// Criterion 3: Pressing Works turns that pin green, and within 2 seconds the next fixture
// (CO alarm) glows and the previous one stops glowing.
@component
export class C3_WorksAdvancesWithin2s extends Scenario {
  async run(): Promise<void> {
    await sleep(500)
    await resetAndSettle()
    const mim = getController()
    mim.simulatePinchStart()
    await sleep(50)
    mim.simulatePinchFixture(0)
    await sleep(50)
    mim.simulatePinchWorks()
    await sleep(50)
    expect(mim.isPinGreen(0)).toBe(true)
    expect(mim.isPinRed(0)).toBe(false)
    expect(mim.isFixtureGlowing(0)).toBe(false)
    const start = Date.now()
    let advanced = false
    while (Date.now() - start < 2000) {
      if (mim.isFixtureGlowing(1) && !mim.isFixtureGlowing(0) && mim.getCurrentIndex() === 1) {
        advanced = true
        break
      }
      await sleep(80)
    }
    expect(advanced).toBe(true)
    expect(mim.isFixtureGlowing(1)).toBe(true)
    expect(mim.isFixtureGlowing(0)).toBe(false)
  }
}
