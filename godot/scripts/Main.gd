extends Node2D

const BoardScript = preload("res://godot/scripts/GameBoard.gd")
const UIScript = preload("res://godot/scripts/GameUI.gd")
const DefenderScript = preload("res://godot/scripts/DefenderUnit.gd")
const EnemyScript = preload("res://godot/scripts/EnemyUnit.gd")
const ProjectileScript = preload("res://godot/scripts/Projectile.gd")
const CoinScript = preload("res://godot/scripts/CoinDrop.gd")

var phase := "start"
var resources := BikiniGameData.INITIAL_RESOURCES
var home_health := BikiniGameData.MAX_HOME_HEALTH
var elapsed := 0.0
var selected_defender_id := ""
var cooldowns: Dictionary = {}
var current_level_id := 1
var current_level_config: Dictionary = {}
var save_state: Dictionary = {}
var active_rows: Array = [0, 1, 2, 3, 4]

var defender_data: Dictionary
var enemy_data: Dictionary
var wave_events: Array
var defenders: Array = []
var enemies: Array = []
var projectiles: Array = []
var coins: Array = []
var particles: Array = []
var beam_effects: Array = []
var floating_texts: Array = []

var board: BikiniGameBoard
var ui: BikiniGameUI
var rng := RandomNumberGenerator.new()
var spawn_index := 0
var natural_coin_timer := 5.5
var current_wave_index := 0
var final_clear_timer := 0.0
var stats := {
	"defeated": 0,
	"collected": 0,
	"placed": 0,
	"elapsed": 0.0,
}

func _ready() -> void:
	rng.randomize()
	defender_data = BikiniGameData.defenders()
	enemy_data = BikiniGameData.enemies()
	save_state = BikiniSaveData.load_state()
	AudioServer.set_bus_mute(
		AudioServer.get_bus_index("Master"),
		not bool(save_state.get("sound_enabled", true))
	)
	current_level_id = int(save_state["highest_unlocked_level"])
	current_level_config = BikiniCampaignData.level(current_level_id)
	active_rows = current_level_config["active_rows"].duplicate()
	wave_events = BikiniCampaignData.build_wave_events(current_level_id)
	board = BoardScript.new()
	add_child(board)
	board.setup(self)
	ui = UIScript.new()
	add_child(ui)
	ui.setup(self)
	_reset_state()
	ui.show_start()

func _process(delta: float) -> void:
	_update_effects(delta)
	if phase != "playing":
		return
	elapsed += delta
	stats["elapsed"] = elapsed
	_update_cooldowns(delta)
	_update_waves()
	_update_natural_coins(delta)

	for defender in defenders.duplicate():
		if is_instance_valid(defender):
			defender.update_unit(delta, self)
	for enemy in enemies.duplicate():
		if is_instance_valid(enemy):
			enemy.update_unit(delta, self)
	for projectile in projectiles.duplicate():
		if is_instance_valid(projectile):
			projectile.update_projectile(delta, self)
	for coin in coins.duplicate():
		if is_instance_valid(coin):
			coin.update_coin(delta)

	_cleanup_entities()
	_check_end_conditions(delta)

func _unhandled_key_input(event: InputEvent) -> void:
	if not event.pressed or event.echo:
		return
	if event.keycode == KEY_ESCAPE:
		clear_selection(true)
		get_viewport().set_input_as_handled()
		return
	if event.is_action_pressed("pause_game"):
		toggle_pause()
		get_viewport().set_input_as_handled()
		return
	var shortcuts := {
		KEY_1: 0,
		KEY_2: 1,
		KEY_3: 2,
		KEY_4: 3,
		KEY_5: 4,
		KEY_6: 5,
		KEY_7: 6,
		KEY_8: 7,
		KEY_9: 8,
		KEY_Q: 9,
		KEY_W: 10,
		KEY_E: 11,
	}
	if event.keycode in shortcuts:
		select_defender(BikiniGameData.DEFENDER_ORDER[int(shortcuts[event.keycode])])
		get_viewport().set_input_as_handled()

func start_game(level_id: int = 0) -> void:
	if level_id > 0:
		current_level_id = clampi(level_id, 1, int(save_state["highest_unlocked_level"]))
	current_level_config = BikiniCampaignData.level(current_level_id)
	active_rows = current_level_config["active_rows"].duplicate()
	wave_events = BikiniCampaignData.build_wave_events(current_level_id)
	save_state = BikiniSaveData.mark_enemies_seen(save_state, current_level_config["enemy_pool"])
	_reset_state()
	phase = "playing"
	ui.hide_start()
	ui.hide_pause()
	ui.hide_result()
	ui.show_alert("第 %d 关 · %s" % [current_level_id, current_level_config["name"]], 2.6)
	ui.show_level_intro(current_level_config)

func restart_game() -> void:
	start_game(current_level_id)

func return_to_campaign() -> void:
	_clear_entities()
	phase = "campaign"
	selected_defender_id = ""
	Input.set_default_cursor_shape(Input.CURSOR_ARROW)
	ui.selected_campaign_level = mini(
		current_level_id + 1,
		int(save_state["highest_unlocked_level"])
	)
	ui.hide_pause()
	ui.hide_result()
	ui.show_start()
	ui.refresh_campaign()

func toggle_pause() -> void:
	if phase == "playing":
		phase = "paused"
		ui.show_pause()
	elif phase == "paused":
		resume_game()

func resume_game() -> void:
	if phase != "paused":
		return
	phase = "playing"
	ui.hide_pause()

func select_defender(defender_id: String) -> void:
	if defender_id not in defender_data or not is_defender_available(defender_id):
		return
	if selected_defender_id == defender_id:
		clear_selection(true)
		return
	selected_defender_id = defender_id
	var config: Dictionary = defender_data[defender_id]
	ui.show_toast("%s · %s" % [config["name"], config["title"]], 1.1)

func clear_selection(show_feedback: bool = false) -> void:
	if selected_defender_id.is_empty():
		return
	selected_defender_id = ""
	Input.set_default_cursor_shape(Input.CURSOR_ARROW)
	if show_feedback:
		ui.show_toast("已取消放置", 0.9)

func handle_world_click(point: Vector2) -> void:
	if phase != "playing":
		return
	if collect_resources_at(point):
		return
	if selected_defender_id.is_empty():
		return
	var local := point - BikiniGameData.BOARD_ORIGIN
	if local.x < 0.0 or local.y < 0.0 or local.x >= BikiniGameData.BOARD_SIZE.x or local.y >= BikiniGameData.BOARD_SIZE.y:
		ui.show_toast("请在沙地网格中放置守卫")
		return
	var col := int(local.x / BikiniGameData.CELL_SIZE.x)
	var row := int(local.y / BikiniGameData.CELL_SIZE.y)
	if not is_row_active(row):
		ui.show_toast("这条线路尚未开放")
		return
	try_place(selected_defender_id, row, col)

func try_place(defender_id: String, row: int, col: int) -> bool:
	if phase != "playing" or defender_id not in defender_data:
		return false
	if row < 0 or row >= BikiniGameData.BOARD_ROWS or col < 0 or col >= BikiniGameData.BOARD_COLS:
		return false
	if not is_row_active(row) or not is_defender_available(defender_id):
		return false
	var config: Dictionary = defender_data[defender_id]
	if is_cell_occupied(row, col):
		ui.show_toast("这里已经有一位守卫了")
		return false
	var remaining := float(cooldowns.get(defender_id, 0.0))
	if remaining > 0.0:
		ui.show_toast("%s还需准备 %.1f 秒" % [config["name"], remaining])
		return false
	var cost := int(config["cost"])
	if resources < cost:
		ui.show_toast("还差 %d 份美味蟹堡" % (cost - resources))
		return false

	resources -= cost
	cooldowns[defender_id] = float(config["cooldown"])
	var defender: BikiniDefenderUnit = DefenderScript.new()
	defender.setup(config, row, col)
	add_child(defender)
	defenders.append(defender)
	stats["placed"] = int(stats["placed"]) + 1
	add_burst(defender.position, config["color"], 13, "bubble")
	ui.show_toast("%s上场！" % config["name"])
	if selected_defender_id == defender_id:
		clear_selection()
	return true

func can_place_selected() -> bool:
	if selected_defender_id not in defender_data:
		return false
	var config: Dictionary = defender_data[selected_defender_id]
	return resources >= int(config["cost"]) and float(cooldowns.get(selected_defender_id, 0.0)) <= 0.0

func is_defender_available(defender_id: String) -> bool:
	return defender_id in save_state.get("unlocked_defenders", [])

func is_row_active(row: int) -> bool:
	return row in active_rows

func collect_resources_at(point: Vector2) -> bool:
	if phase != "playing":
		return false
	for coin in coins.duplicate():
		if is_instance_valid(coin) and coin.contains_point(point):
			_collect_coin(coin)
			return true
	return false

func is_cell_occupied(row: int, col: int) -> bool:
	for defender in defenders:
		if is_instance_valid(defender) and defender.health > 0.0 and defender.row == row and defender.col == col:
			return true
	return false

func spawn_enemy(enemy_id: String, row: int) -> BikiniEnemyUnit:
	if enemy_id not in enemy_data:
		return null
	var enemy: BikiniEnemyUnit = EnemyScript.new()
	var start_x := BikiniGameData.BOARD_ORIGIN.x + BikiniGameData.BOARD_SIZE.x + 70.0 + rng.randf_range(0.0, 36.0)
	enemy.setup(enemy_data[enemy_id], row, start_x)
	add_child(enemy)
	enemies.append(enemy)
	add_burst(Vector2(BikiniGameData.BOARD_ORIGIN.x + BikiniGameData.BOARD_SIZE.x + 20.0, enemy.position.y), enemy.config["color"], 8, "bubble")
	return enemy

func spawn_projectile(defender: BikiniDefenderUnit) -> void:
	var projectile: BikiniProjectile = ProjectileScript.new()
	projectile.setup(defender)
	add_child(projectile)
	projectiles.append(projectile)

func spawn_coin(origin: Vector2, source: String) -> BikiniCoinDrop:
	var target := origin
	var start := origin - Vector2(0.0, 80.0)
	if source == "sky":
		target = Vector2(
			rng.randf_range(BikiniGameData.BOARD_ORIGIN.x + 60.0, BikiniGameData.BOARD_ORIGIN.x + BikiniGameData.BOARD_SIZE.x - 60.0),
			rng.randf_range(BikiniGameData.BOARD_ORIGIN.y + 55.0, BikiniGameData.BOARD_ORIGIN.y + BikiniGameData.BOARD_SIZE.y - 55.0)
		)
		start = Vector2(target.x, BikiniGameData.BOARD_ORIGIN.y - 65.0)
	var coin: BikiniCoinDrop = CoinScript.new()
	coin.setup(start, target, source)
	add_child(coin)
	coins.append(coin)
	add_burst(target, Color("#FFE15B"), 9, "spark")
	return coin

func enemies_ahead(row: int, x: float) -> Array:
	var result: Array = []
	for enemy in enemies:
		if is_instance_valid(enemy) and not enemy.removed and enemy.health > 0.0 and enemy.row == row and enemy.position.x >= x:
			result.append(enemy)
	result.sort_custom(_sort_node_x)
	return result

func enemies_in_radius(center: Vector2, radius: float) -> Array:
	var result: Array = []
	for enemy in enemies:
		if is_instance_valid(enemy) and not enemy.removed and enemy.health > 0.0 and enemy.position.distance_to(center) <= radius:
			result.append(enemy)
	return result

func chain_targets(origin: Vector2, count: int) -> Array:
	var candidates: Array = []
	for enemy in enemies:
		if is_instance_valid(enemy) and not enemy.removed and enemy.health > 0.0 and enemy.position.x >= origin.x - 20.0:
			candidates.append(enemy)
	candidates.sort_custom(func(a: Node, b: Node) -> bool:
		return a.position.distance_squared_to(origin) < b.position.distance_squared_to(origin)
	)
	return candidates.slice(0, mini(count, candidates.size()))

func projectile_targets(projectile: BikiniProjectile) -> Array:
	var result: Array = []
	for enemy in enemies:
		if not is_instance_valid(enemy) or enemy.removed or enemy.health <= 0.0:
			continue
		if enemy.row != projectile.row or enemy.get_instance_id() in projectile.hit_ids:
			continue
		if absf(enemy.position.x - projectile.position.x) <= 34.0:
			result.append(enemy)
	result.sort_custom(_sort_node_x)
	return result

func find_blocker(enemy: BikiniEnemyUnit) -> BikiniDefenderUnit:
	var candidates: Array = []
	for defender in defenders:
		if not is_instance_valid(defender) or defender.health <= 0.0 or defender.row != enemy.row:
			continue
		if enemy.position.x >= defender.position.x - 32.0 and enemy.position.x <= defender.position.x + 62.0:
			candidates.append(defender)
	if candidates.is_empty():
		return null
	candidates.sort_custom(func(a: Node, b: Node) -> bool: return a.position.x > b.position.x)
	return candidates[0]

func find_ranged_target(enemy: BikiniEnemyUnit, attack_range: float) -> BikiniDefenderUnit:
	var candidates: Array = []
	for defender in defenders:
		if not is_instance_valid(defender) or defender.health <= 0.0 or defender.row != enemy.row:
			continue
		var distance: float = enemy.position.x - defender.position.x
		if distance >= 58.0 and distance <= attack_range:
			candidates.append(defender)
	if candidates.is_empty():
		return null
	candidates.sort_custom(func(a: Node, b: Node) -> bool: return a.position.x > b.position.x)
	return candidates[0]

func damage_enemy(enemy: BikiniEnemyUnit, raw_damage: float, source: String) -> void:
	if not is_instance_valid(enemy) or enemy.removed or enemy.health <= 0.0:
		return
	var resistance := float(enemy.config.get("resistance", 0.0))
	var damage := raw_damage
	if source in ["projectile", "sonic", "pierce"]:
		damage *= 1.0 - resistance
	var result: Dictionary = enemy.hurt(maxf(1.0, roundf(damage)))
	if raw_damage >= 20.0:
		add_floating_text(enemy.position + Vector2(-20, -42), "-%d" % int(roundf(damage)), Color("#FFF2A1"))
	if bool(result["shield_broken"]):
		add_floating_text(enemy.position + Vector2(-42, -62), "护盾破裂！", Color("#91EFFF"))
		add_burst(enemy.position, Color("#8DE8FF"), 18, "spark")
	if bool(result["killed"]):
		enemy.removed = true
		var reward := int(enemy.config["reward"])
		resources += reward
		stats["defeated"] = int(stats["defeated"]) + 1
		stats["collected"] = int(stats["collected"]) + reward
		add_floating_text(enemy.position + Vector2(-18, -12), "+%d" % reward, Color("#FFE15B"))
		add_burst(enemy.position, enemy.config["color"], 20, "bubble")

func damage_defender(defender: BikiniDefenderUnit, damage: float, attacker: BikiniEnemyUnit) -> void:
	if not is_instance_valid(defender) or defender.health <= 0.0:
		return
	var killed := defender.hurt(damage)
	add_floating_text(defender.position + Vector2(-20, -42), "-%d" % int(damage), Color("#FF8B7E"))
	if defender.unit_id == "patrick" and random_float() < float(defender.config.get("stun_chance", 0.0)):
		attacker.apply_stun(1.1)
		add_floating_text(attacker.position + Vector2(-25, -55), "拍晕！", Color("#FFE36A"))
	if killed:
		defenders.erase(defender)
		add_burst(defender.position, Color("#FFDF89"), 18, "spark")
		defender.queue_free()

func enemy_breached(enemy: BikiniEnemyUnit) -> void:
	if not is_instance_valid(enemy):
		return
	home_health -= 1
	add_floating_text(Vector2(BikiniGameData.HOME_LINE_X - 25.0, enemy.position.y), "家园 -1", CORAL_COLOR())
	add_burst(Vector2(BikiniGameData.HOME_LINE_X, enemy.position.y), Color("#FF6673"), 18, "impact")
	ui.show_toast("敌人突破了防线！")

func add_burst(origin: Vector2, color: Color, amount: int, kind: String) -> void:
	for index in range(amount):
		var angle := rng.randf_range(0.0, TAU)
		var speed := rng.randf_range(28.0, 115.0)
		particles.append({
			"position": origin,
			"velocity": Vector2(cos(angle), sin(angle)) * speed,
			"color": color,
			"life": rng.randf_range(0.45, 0.95),
			"max_life": rng.randf_range(0.95, 1.25),
			"size": rng.randf_range(3.0, 8.0),
			"kind": kind,
		})
	if particles.size() > 320:
		particles = particles.slice(particles.size() - 320)

func add_beam_effect(points: Array[Vector2], color: Color, duration: float, width: float) -> void:
	if points.size() < 2:
		return
	beam_effects.append({
		"points": points,
		"color": color,
		"life": duration,
		"max_life": duration,
		"width": width,
	})

func add_floating_text(position: Vector2, text: String, color: Color) -> void:
	floating_texts.append({
		"position": position,
		"text": text,
		"color": color,
		"life": 0.9,
		"max_life": 0.9,
	})

func random_float() -> float:
	return rng.randf()

func _collect_coin(coin: BikiniCoinDrop) -> void:
	if coin.removed:
		return
	coin.removed = true
	resources += coin.value
	stats["collected"] = int(stats["collected"]) + coin.value
	add_floating_text(coin.position + Vector2(-18, -25), "+%d" % coin.value, Color("#FFE15B"))
	add_burst(coin.position, Color("#FFE15B"), 14, "spark")

func _update_cooldowns(delta: float) -> void:
	for defender_id in cooldowns:
		cooldowns[defender_id] = maxf(0.0, float(cooldowns[defender_id]) - delta)

func _update_waves() -> void:
	while spawn_index < wave_events.size() and float(wave_events[spawn_index]["time"]) <= elapsed:
		var event: Dictionary = wave_events[spawn_index]
		spawn_enemy(str(event["kind"]), int(event["row"]))
		spawn_index += 1
	var wave: Dictionary = BikiniCampaignData.wave_info(current_level_id, elapsed)
	var next_index := int(wave["index"])
	if next_index != current_wave_index:
		current_wave_index = next_index
		if current_wave_index == 1:
			ui.show_alert("第二潮：海空夹击！", 3.0)
		else:
			ui.show_alert("最终潮：反派总攻！", 3.4)

func _update_natural_coins(delta: float) -> void:
	natural_coin_timer -= delta
	if natural_coin_timer <= 0.0:
		var interval_scale := 0.62 if str(current_level_config.get("special", "")) == "bounty" else 1.0
		natural_coin_timer = rng.randf_range(7.5, 11.0) * interval_scale
		spawn_coin(Vector2.ZERO, "sky")

func _update_effects(delta: float) -> void:
	for particle in particles:
		particle["life"] = float(particle["life"]) - delta
		var velocity: Vector2 = particle["velocity"]
		particle["position"] = (particle["position"] as Vector2) + velocity * delta
		velocity.y += 20.0 * delta
		particle["velocity"] = velocity
	particles = particles.filter(func(item: Dictionary) -> bool: return float(item["life"]) > 0.0)
	for beam in beam_effects:
		beam["life"] = float(beam["life"]) - delta
	beam_effects = beam_effects.filter(func(item: Dictionary) -> bool: return float(item["life"]) > 0.0)
	for item in floating_texts:
		item["life"] = float(item["life"]) - delta
		item["position"] = (item["position"] as Vector2) + Vector2(0.0, -34.0 * delta)
	floating_texts = floating_texts.filter(func(item: Dictionary) -> bool: return float(item["life"]) > 0.0)

func _cleanup_entities() -> void:
	for projectile in projectiles.duplicate():
		if not is_instance_valid(projectile) or projectile.removed:
			projectiles.erase(projectile)
			if is_instance_valid(projectile):
				projectile.queue_free()
	for enemy in enemies.duplicate():
		if not is_instance_valid(enemy) or enemy.removed:
			enemies.erase(enemy)
			if is_instance_valid(enemy):
				enemy.queue_free()
	for coin in coins.duplicate():
		if not is_instance_valid(coin) or coin.removed:
			coins.erase(coin)
			if is_instance_valid(coin):
				coin.queue_free()

func _check_end_conditions(delta: float) -> void:
	if home_health <= 0:
		phase = "defeat"
		ui.show_result(false, stats)
		return
	if spawn_index == wave_events.size() and enemies.is_empty():
		final_clear_timer += delta
		if final_clear_timer >= 1.3:
			phase = "victory"
			var was_unlocked: bool = str(current_level_config["reward_defender"]) in save_state["unlocked_defenders"]
			save_state = BikiniSaveData.complete_level(save_state, current_level_id)
			for index in range(100):
				add_burst(Vector2(rng.randf_range(250, 1220), rng.randf_range(120, 570)), [YELLOW_COLOR(), CORAL_COLOR(), Color("#65E7CE")][index % 3], 1, "spark")
			ui.show_result(true, stats, "" if was_unlocked else str(current_level_config["reward_defender"]))
	else:
		final_clear_timer = 0.0

func _reset_state() -> void:
	_clear_entities()
	phase = "start"
	resources = int(current_level_config.get("initial_resources", BikiniGameData.INITIAL_RESOURCES))
	home_health = BikiniGameData.MAX_HOME_HEALTH
	elapsed = 0.0
	selected_defender_id = ""
	Input.set_default_cursor_shape(Input.CURSOR_ARROW)
	cooldowns.clear()
	for defender_id in BikiniGameData.DEFENDER_ORDER:
		cooldowns[defender_id] = 0.0
	spawn_index = 0
	natural_coin_timer = 4.5
	current_wave_index = 0
	final_clear_timer = 0.0
	particles.clear()
	beam_effects.clear()
	floating_texts.clear()
	stats = {
		"defeated": 0,
		"collected": 0,
		"placed": 0,
		"elapsed": 0.0,
	}

func _clear_entities() -> void:
	for collection in [defenders, enemies, projectiles, coins]:
		for entity in collection:
			if is_instance_valid(entity):
				entity.queue_free()
		collection.clear()

func _sort_node_x(a: Node, b: Node) -> bool:
	return a.position.x < b.position.x

func YELLOW_COLOR() -> Color:
	return Color("#FFE15B")

func CORAL_COLOR() -> Color:
	return Color("#FF6C78")
