// Only use on a new, isolated Playwright page. Let the game's save loader
// derive the card roster from victories, the same way it does for a player.
export async function seedCompletedStory(page) {
  await page.addInitScript(() => {
    if (localStorage.getItem('bikini-defense-save') !== null) return
    localStorage.setItem('bikini-defense-save', JSON.stringify({
      highestUnlockedLevel: 30,
      completedLevels: Array.from({ length: 30 }, (_, i) => i + 1),
      seenEnemies: [
        'anchovy', 'speedy_anchovy', 'bucket_anchovy', 'bubble_bass',
        'wild_jelly', 'jelly_swarm', 'dirty_bubble', 'dennis', 'dennis_bike',
        'sponge_robot', 'flying_dutchman', 'man_ray', 'dirty_bubble_air',
        'plankton_family', 'plankton_cousin', 'karen_mobile', 'plankton', 'plankton_scout'
      ]
    }))
  })
}
