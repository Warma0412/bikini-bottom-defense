import { Point } from './point'
import type { DefenderUnit } from './types'

export const ATTACK_DURATION = .5

// Offsets from the resident's cell to the painted instrument, hand or mouth.
// Firing no longer depends on loading artwork or advancing a render loop.
const anchors: Record<string, [number, number, number]> = {
  spongebob: [.197,.85,.34],
  spongebob_chef: [.71,.78,.17],
  spongebob_frost: [.2,.85,.34],
  squidward: [.57,.39,.4],
  squidward_conductor: [.16,.72,.34],
  sandy: [.55,.77,-.11],
  sandy_lab: [.595,.77,.30],
  patrick_snow: [.47,.71,-.12],
  krabs_coin: [.46,.81,-.15],
}
export function shotOrigin(d:DefenderUnit) {
  const [x,y,z]=anchors[d.kind]??[.18,.74,.37]
  return d.position.clone().add(new Point(x,y,z).add(d.offset).multiplyScalar(d.spawn))
}