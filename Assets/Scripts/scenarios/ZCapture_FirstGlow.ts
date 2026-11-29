import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { getController, resetAndSettle } from "./ScenarioHelpers"

@component
export class ZCapture_FirstGlow extends Scenario {
  async run(): Promise<void> {
    await resetAndSettle()
    const mim = getController()
    mim.simulatePinchStart()
    // Lens is now in awaiting_tap with only the smoke alarm glowing.
    await sleep(30000)
  }
}
