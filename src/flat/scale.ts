/**
 * The 170 × 162 sand tiles share one baseline, 12 px above the bottom.
 * Native bounds come from complete idle + attack cycles at 1:1 resolution.
 * Never fit an individual frame: the feet must not slide as the hands move.
 */
export const TILE_W = 170
export const TILE_H = 162
export const FOOT_IN_TILE = TILE_H - 12

function fit(nativeHeight:number, height:number, shadow:number, lift=0, breadth=1) {
  const y=height/nativeHeight
  return {x:y*breadth,y,shadow,lift,height}
}

const residents:Record<string,ReturnType<typeof fit>> = {
  // Standing residents keep their silhouettes between 143 and 156.
  spongebob:           fit(180,148,41),
  spongebob_karate:    fit(191,154,42),
  spongebob_jelly:     fit(184,149,41),
  spongebob_chef:      fit(226,155,39,0,1.08),
  spongebob_frost:     fit(223,155,39,0,1.08),
  squidward:           fit(264,156,36),
  squidward_conductor: fit(264,156,36),
  patrick:             fit(198,150,56),
  krabs:               fit(284,150,49),
  larry:               fit(191,149,45),
  sandy:               fit(202,151,42),
  sandy_lasso:         fit(207,152,41),
  puff:                fit(196,143,40),
  pearl:               fit(198,148,42),
  sandy_lab:           fit(203,151,42),
  // Short residents and equipment have a lower center of gravity.
  grill:               fit(152,127,59), // exclude wisps of steam
  gary:                fit(139,101,52),
  jellyfish:           fit(149,124,28,6),
  pearl_cheer:         fit(191,148,42),
  patrick_snow:        fit(221,150,48),
  patrick_band:        fit(228,154,47),
  gary_race:           fit(139,106,50),
  sandy_karate:        fit(203,151,44),
  krabs_coin:          fit(284,150,49),
}

const visitors:Record<string,ReturnType<typeof fit>> = {
  anchovy:        fit(250,147,38,0,1.12),
  speedy_anchovy: fit(225,137,35,0,1.08),
  bucket_anchovy: fit(269,156,42,0,1.12),
  flying_dutchman: fit(156,151,40),
  man_ray:        fit(152,152,39),
  bubble_bass:    fit(148,146,52),
  sponge_robot:   fit(156,152,47),
  dirty_bubble:   fit(144,115,45),
  dennis_bike:    fit(156,133,54),
  wild_jelly:     fit(153,126,37,17),
  dirty_bubble_air: fit(160,125,42,18),
  plankton_scout: fit(166,172,65),
  dennis:         fit(155,150,40),
  karen_mobile:   fit(154,138,39),
  jelly_swarm:    fit(147,108,43,19),
  plankton_family: fit(152,107,45),
  plankton_cousin: fit(151,72,21),
  plankton:       fit(151,103,34),
}

const normal=fit(140,140,42)
export const residentScale=(id:string)=>residents[id]??normal
export const visitorScale=(id:string)=>visitors[id]??normal
