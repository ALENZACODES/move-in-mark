import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario"
import { sleep } from "Leaf.lspkg/Utils/common/Utils"
import { getController, resetAndSettle } from "./ScenarioHelpers"

@component
export class ZCapture_Reasons extends Scenario {
  async run(): Promise<void> {
    await resetAndSettle()
    const mim = getController()
    mim.simulatePinchStart()
    await sleep(100)
    mim.simulatePinchFixture(0)
    await sleep(80)
    mim.simulatePinchProblem()
    await sleep(30000)
  }
}
