class_name BikiniEnemyUnit
extends Node2D

var unit_id := ""
var config: Dictionary = {}
var row := 0
var health := 1.0
var max_health := 1.0
var shield := 0.0
var max_shield := 0.0
var attack_timer := 0.0
var hit_flash := 0.0
var slow_time := 0.0
var slow_multiplier := 1.0
var stun_time := 0.0
var age := 0.0
var shifted_lane := false
var lane_shift_time := 0.0
var lane_from_y := 0.0
var lane_target_y := 0.0
var charged := false
var removed := false
var spawn_anim := 0.5

var sprite: Sprite2D
var base_scale := Vector2(0.70, 0.70)

func setup(next_config: Dictionary, next_row: int, start_x: float) -> void:
	config = next_config
	unit_id = str(config["id"])
	row = next_row
	max_health = float(config["max_health"])
	health = max_health
	max_shield = float(config.get("shield", 0.0))
	shield = max_shield
	attack_timer = float(config.get("attack_interval", 1.0)) * 0.45
	position = Vector2(start_x, BikiniGameData.cell_center(row, 0).y)
	lane_target_y = position.y
	z_index = row * 20 + 8

	var scale_factor := 0.70
	if unit_id in ["puffer_bandit", "shell_crab", "shark_ball"]:
		scale_factor = 0.82
	elif unit_id == "anchovy_king":
		scale_factor = 1.0
	elif unit_id in ["anchovy", "speedy_anchovy", "bubble_jelly"]:
		scale_factor = 0.56
	base_scale = Vector2(scale_factor, scale_factor)

	sprite = Sprite2D.new()
	var portrait_path := str(config["portrait"])
	if ResourceLoader.exists(portrait_path):
		sprite.texture = load(portrait_path)
	sprite.scale = base_scale
	sprite.position.y = -12.0
	add_child(sprite)
	queue_redraw()

func _process(delta: float) -> void:
	age += delta
	hit_flash = maxf(0.0, hit_flash - delta)
	spawn_anim = maxf(0.0, spawn_anim - delta)
	if not is_instance_valid(sprite):
		return
	var movement := str(config.get("movement", "straight"))
	var bob := sin(age * (5.5 if movement == "zigzag" else 3.0) + float(get_instance_id() % 11))
	var bob_amount := 13.0 if movement == "zigzag" else (6.0 if movement == "flying" else 2.0)
	var stride := sin(age * 8.0 + float(get_instance_id() % 7)) * 2.4
	var shake := sin(hit_flash * 95.0) * 5.0 if hit_flash > 0.0 else 0.0
	sprite.position = Vector2(stride + shake, -12.0 + bob * bob_amount)
	var lean := 0.0
	if movement == "charge" and not charged:
		lean = -0.12
	sprite.rotation = lean + sin(age * 5.0) * 0.025
	var step_scale := 1.0 + sin(age * 8.0) * 0.018
	var spawn_scale := 1.0
	if spawn_anim > 0.0:
		var progress := 1.0 - spawn_anim / 0.5
		spawn_scale = 0.4 + progress * 0.6 + sin(progress * PI) * 0.18
	sprite.scale = base_scale * step_scale * spawn_scale
	if spawn_anim > 0.0:
		sprite.modulate = Color(1.0, 1.0, 1.0, clampf((1.0 - spawn_anim / 0.5) * 2.0, 0.0, 1.0))
	else:
		sprite.modulate = Color(1.0, 0.56, 0.56) if hit_flash > 0.0 else Color.WHITE
	queue_redraw()

func update_unit(delta: float, game: Node) -> void:
	if removed or health <= 0.0:
		return
	hit_flash = maxf(0.0, hit_flash - delta)
	slow_time = maxf(0.0, slow_time - delta)
	stun_time = maxf(0.0, stun_time - delta)
	if slow_time <= 0.0:
		slow_multiplier = 1.0

	var movement := str(config.get("movement", "straight"))
	if movement == "lane_shift" and not shifted_lane and position.x < BikiniGameData.BOARD_ORIGIN.x + BikiniGameData.BOARD_SIZE.x * 0.72:
		_start_lane_shift(game)
	if lane_shift_time > 0.0:
		lane_shift_time = maxf(0.0, lane_shift_time - delta)
		var progress := 1.0 - lane_shift_time / 0.8
		position.y = lerpf(lane_from_y, lane_target_y, ease(progress, -1.5))
	else:
		position.y = lane_target_y

	if stun_time > 0.0:
		return

	var blocker: Node = null
	if movement != "flying":
		blocker = game.find_blocker(self)

	if movement == "ranged":
		var ranged_target: Node = game.find_ranged_target(self, float(config.get("attack_range", 245.0)))
		if ranged_target != null:
			_attack_target(delta, game, ranged_target, true)
			return

	if blocker != null:
		if movement == "charge":
			charged = true
		_attack_target(delta, game, blocker, false)
		return

	var speed := float(config["speed"]) * slow_multiplier
	if movement == "charge" and not charged:
		speed *= float(config.get("charge_multiplier", 2.0))
	position.x -= speed * delta
	if position.x < BikiniGameData.HOME_LINE_X:
		removed = true
		game.enemy_breached(self)

func _attack_target(delta: float, game: Node, target: Node, ranged: bool) -> void:
	attack_timer -= delta
	if attack_timer > 0.0:
		return
	attack_timer = float(config.get("attack_interval", 1.0))
	var damage := float(config.get("damage", 0.0))
	if damage <= 0.0:
		return
	game.damage_defender(target, damage, self)
	if ranged:
		game.add_beam_effect(
			[position + Vector2(-25.0, -8.0), target.position],
			Color("#FF6D72"),
			0.22,
			5.0
		)
	else:
		game.add_burst(target.position + Vector2(20.0, 0.0), Color("#FF796E"), 8, "impact")

func _start_lane_shift(game: Node) -> void:
	var direction := 1
	if row >= BikiniGameData.BOARD_ROWS - 1:
		direction = -1
	elif row > 0 and game.random_float() < 0.5:
		direction = -1
	lane_from_y = position.y
	row += direction
	lane_target_y = BikiniGameData.cell_center(row, 0).y
	lane_shift_time = 0.8
	shifted_lane = true
	z_index = row * 20 + 8
	game.add_burst(position, Color("#81F5C0"), 12, "ghost")

func apply_slow(duration: float, multiplier: float) -> void:
	slow_time = maxf(slow_time, duration)
	slow_multiplier = minf(slow_multiplier, multiplier)

func apply_stun(duration: float) -> void:
	stun_time = maxf(stun_time, duration)

func hurt(amount: float) -> Dictionary:
	var remaining := amount
	var shield_damage := 0.0
	if shield > 0.0:
		shield_damage = minf(shield, remaining)
		shield -= shield_damage
		remaining -= shield_damage
	health -= remaining
	hit_flash = 0.12
	queue_redraw()
	return {
		"killed": health <= 0.0,
		"shield_broken": max_shield > 0.0 and shield <= 0.0 and shield + shield_damage > 0.0,
		"health_damage": remaining,
	}

func _draw() -> void:
	draw_set_transform(Vector2(0, 39), 0.0, Vector2(1.0, 0.34))
	draw_circle(Vector2.ZERO, 38.0, Color(0.16, 0.12, 0.07, 0.3))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if health < max_health:
		var width := 80.0
		var ratio := clampf(health / max_health, 0.0, 1.0)
		draw_style_box(_bar_style(Color("#26363A"), 4.0), Rect2(-width * 0.5, -80.0, width, 9.0))
		draw_style_box(
			_bar_style(Color("#FF6873"), 3.0),
			Rect2(-width * 0.5 + 2.0, -78.0, (width - 4.0) * ratio, 5.0)
		)
	if max_shield > 0.0 and shield > 0.0:
		var shield_ratio := clampf(shield / max_shield, 0.0, 1.0)
		draw_arc(Vector2.ZERO, 50.0, -PI * 0.8, PI * 0.8, 36, Color(0.5, 0.92, 1.0, 0.8), 5.0)
		draw_line(Vector2(-35.0, -65.0), Vector2(-35.0 + 70.0 * shield_ratio, -65.0), Color("#80E7FA"), 4.0)
	if slow_time > 0.0:
		draw_arc(Vector2.ZERO, 45.0, 0.0, TAU, 32, Color(0.62, 0.96, 0.95, 0.8), 3.0)
	if stun_time > 0.0:
		for index in range(3):
			var angle := age * 4.0 + float(index) * TAU / 3.0
			var star_pos := Vector2(cos(angle), sin(angle)) * 35.0 + Vector2(0.0, -35.0)
			draw_circle(star_pos, 4.5, Color("#FFE66A"))

func _bar_style(color: Color, radius: float) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = color
	style.corner_radius_top_left = int(radius)
	style.corner_radius_top_right = int(radius)
	style.corner_radius_bottom_left = int(radius)
	style.corner_radius_bottom_right = int(radius)
	return style
