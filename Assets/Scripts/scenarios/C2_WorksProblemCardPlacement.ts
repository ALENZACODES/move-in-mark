import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { expect } from "Leaf.lspkg/Utils/common/Expect"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { getController, resetAndSettle } from "./ScenarioHelpers"

// Criterion 2: Pinching the glowing smoke alarm shows the Works/Problem card within 1m of
// it, between 1.2 and 1.6 m high.
@component
export class C2_WorksProblemCardPlacement extends Scenario {
  async run(): Promise<void> {
    await sleep(500)
    await resetAndSettle()
    const mim = getController()
    mim.simulatePinchStart()
    await sleep(100)
    expect(mim.isFixtureGlowing(0)).toBe(true)
    mim.simulatePinchFixture(0)
    await sleep(100)
    expect(mim.isCardOpen("wp")).toBe(true)
    const d = mim.getWorksProblemDistanceTo(0)
    expect(d).toBeGreaterThan(0)
    expect(d < 100).toBe(true)
    const worldY = mim.getWorksProblemWorldY()
    const floorH = worldY + 160
    expect(floorH >= 120).toBe(true)
    expect(floorH <= 160).toBe(true)
  }
}
