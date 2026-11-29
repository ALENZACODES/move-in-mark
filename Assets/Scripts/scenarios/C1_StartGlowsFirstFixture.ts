import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { getController, resetAndSettle } from "./ScenarioHelpers"

// Criterion 1: Pressing Start hides the start card, shows all 8 fixtures at their set
// heights, and only the smoke alarm glows with the navy ring and its label.
@component
export class C1_StartGlowsFirstFixture extends Scenario {
  async run(): Promise<void> {
    await sleep(500)
    await resetAndSettle()
    const mim = getController()
    expect(mim.isCardOpen("start")).toBe(true)
    mim.simulatePinchStart()
    await sleep(100)
    expect(mim.isCardOpen("start")).toBe(false)
    expect(mim.getFixtureCount()).toBe(8)
    for (let i = 0; i < 8; i++) {
      expect(mim.isFixtureEnabled(i)).toBe(true)
    }
    expect(mim.isFixtureGlowing(0)).toBe(true)
    for (let i = 1; i < 8; i++) expect(mim.isFixtureGlowing(i)).toBe(false)
    expect(mim.getCurrentIndex()).toBe(0)
    const expectedHeightsCm = [250, 172, 100, 120, 90, 90, 30, 40]
    for (let i = 0; i < 8; i++) {
      const floorH = mim.getFixtureWorldY(i) + 160
      expect(floorH).toBeCloseTo(expectedHeightsCm[i], 0)
    }
  }
}
