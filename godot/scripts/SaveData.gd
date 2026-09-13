class_name BikiniSaveData
extends RefCounted

const SAVE_PATH := "user://bikini_campaign_save.json"

static func default_state() -> Dictionary:
	return {
		"highest_unlocked_level": 1,
		"completed_levels": [],
		"unlocked_defenders": [BikiniCampaignData.STARTER_DEFENDER],
		"seen_enemies": [],
		"sound_enabled": true,
	}

static func load_state() -> Dictionary:
	if not FileAccess.file_exists(SAVE_PATH):
		return default_state()
	var file := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if file == null:
		return default_state()
	var parsed = JSON.parse_string(file.get_as_text())
	if not parsed is Dictionary:
		return default_state()
	var state := default_state()
	for key in state:
		if key in parsed:
			state[key] = parsed[key]
	state["highest_unlocked_level"] = clampi(
		int(state["highest_unlocked_level"]),
		1,
		BikiniCampaignData.LEVELS.size()
	)
	return state

static func save_state(state: Dictionary) -> bool:
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file == null:
		return false
	file.store_string(JSON.stringify(state, "\t", false))
	return true

static func complete_level(state: Dictionary, level_id: int) -> Dictionary:
	var next_state := apply_level_completion(state, level_id)
	save_state(next_state)
	return next_state

static func apply_level_completion(state: Dictionary, level_id: int) -> Dictionary:
	var next_state := state.duplicate(true)
	var completed: Array = next_state["completed_levels"]
	if level_id not in completed:
		completed.append(level_id)
	var reward := str(BikiniCampaignData.level(level_id)["reward_defender"])
	var unlocked: Array = next_state["unlocked_defenders"]
	if reward not in unlocked:
		unlocked.append(reward)
	next_state["highest_unlocked_level"] = maxi(
		int(next_state["highest_unlocked_level"]),
		mini(level_id + 1, BikiniCampaignData.LEVELS.size())
	)
	return next_state

static func mark_enemies_seen(state: Dictionary, enemy_ids: Array) -> Dictionary:
	var seen: Array = state["seen_enemies"]
	for enemy_id in enemy_ids:
		if str(enemy_id) not in seen:
			seen.append(str(enemy_id))
	save_state(state)
	return state

static func reset_progress() -> Dictionary:
	var state := default_state()
	save_state(state)
	return state
