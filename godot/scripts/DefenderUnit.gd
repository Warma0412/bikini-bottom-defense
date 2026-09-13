class_name BikiniDefenderUnit
extends Node2D

var unit_id := ""
var config: Dictionary = {}
var row := 0
var col := 0
var health := 1.0
var max_health := 1.0
var attack_timer := 0.0
var production_timer := 0.0
var hit_flash := 0.0
var attack_anim := 0.0
var spawn_anim := 0.42
var age := 0.0

var sprite: Sprite2D
var base_scale := Vector2(0.69, 0.69)

func setup(next_config: Dictionary, next_row: int, next_col: int) -> void:
	config = next_config
	unit_id = str(config["id"])
	row = next_row
	col = next_col
	max_health = float(config["max_health"])
	health = max_health
	attack_timer = float(config.get("attack_interval", 1.0)) * 0.35
	production_timer = 5.0
	position = BikiniGameData.cell_center(row, col)
	z_index = row * 20 + 5

	sprite = Sprite2D.new()
	var portrait_path := str(config["portrait"])
	if ResourceLoader.exists(portrait_path):
		sprite.texture = load(portrait_path)
	sprite.scale = base_scale
	sprite.position = Vector2(0.0, -12.0)
	add_child(sprite)
	queue_redraw()

func _process(delta: float) -> void:
	age += delta
	hit_flash = maxf(0.0, hit_flash - delta)
	attack_anim = maxf(0.0, attack_anim - delta)
	spawn_anim = maxf(0.0, spawn_anim - delta)
	if not is_instance_valid(sprite):
		return
	var bob := sin(age * 3.0 + float(get_instance_id() % 9)) * 2.8
	var lunge := 0.0
	if attack_anim > 0.0:
		lunge = sin((attack_anim / 0.24) * PI) * 9.0
	var shake := sin(hit_flash * 90.0) * 5.0 if hit_flash > 0.0 else 0.0
	sprite.position = Vector2(lunge + shake, -12.0 + bob)
	var squash := 1.0
	if attack_anim > 0.0:
		squash = 1.0 + sin((attack_anim / 0.24) * PI) * 0.12
	var spawn_scale := 1.0
	if spawn_anim > 0.0:
		var progress := 1.0 - spawn_anim / 0.42
		spawn_scale = 0.25 + progress * 0.75 + sin(progress * PI) * 0.28
	sprite.scale = Vector2(base_scale.x * squash, base_scale.y / squash) * spawn_scale
	if spawn_anim > 0.0:
		sprite.modulate = Color(1.0, 1.0, 1.0, clampf((1.0 - spawn_anim / 0.42) * 2.2, 0.0, 1.0))
	else:
		sprite.modulate = Color(1.0, 0.58, 0.58) if hit_flash > 0.0 else Color.WHITE
	queue_redraw()

func update_unit(delta: float, game: Node) -> void:
	if health <= 0.0:
		return
	var ability := str(config["ability"])
	if ability == "produce":
		production_timer -= delta
		if production_timer <= 0.0:
			production_timer = float(config.get("production_interval", 10.0))
			game.spawn_coin(position + Vector2(16.0, -25.0), "krabs")
			play_attack()
		return
	if ability == "block":
		return

	attack_timer -= delta
	if attack_timer > 0.0:
		return
	var targets: Array = game.enemies_ahead(row, position.x - 16.0)
	if targets.is_empty():
		return

	attack_timer = float(config.get("attack_interval", 1.0))
	play_attack()
	match ability:
		"slow_zone":
			_apply_slow_zone(game, targets)
		"chain_laser":
			_apply_chain_laser(game, targets)
		"chain_lightning":
			_apply_chain_lightning(game)
		"melee":
			_apply_melee(game, targets)
		"trap":
			_apply_trap(game)
		_:
			game.spawn_projectile(self)

func _apply_slow_zone(game: Node, targets: Array) -> void:
	var attack_range := float(config.get("attack_range", 180.0))
	var points: Array[Vector2] = [position + Vector2(28.0, 18.0)]
	for target in targets:
		if target.position.x <= position.x + attack_range:
			game.damage_enemy(target, float(config["damage"]), "slow")
			target.apply_slow(float(config.get("slow_duration", 1.0)), 0.44)
			points.append(target.position)
	game.add_beam_effect(points, Color("#68E0B6"), 0.22, 5.0)

func _apply_chain_laser(game: Node, targets: Array) -> void:
	var hit_count := mini(int(config.get("hits", 3)), targets.size())
	var points: Array[Vector2] = [position + Vector2(30.0, -8.0)]
	for index in range(hit_count):
		var target = targets[index]
		game.damage_enemy(target, float(config["damage"]), "laser")
		points.append(target.position)
	game.add_beam_effect(points, Color("#62F3A2"), 0.24, 5.0)

func _apply_chain_lightning(game: Node) -> void:
	var targets: Array = game.chain_targets(position, int(config.get("hits", 4)))
	var points: Array[Vector2] = [position]
	for target in targets:
		game.damage_enemy(target, float(config["damage"]), "lightning")
		target.apply_slow(float(config.get("slow_duration", 0.8)), 0.72)
		points.append(target.position)
	game.add_beam_effect(points, Color("#B7FAFF"), 0.3, 7.0)

func _apply_melee(game: Node, targets: Array) -> void:
	var attack_range := float(config.get("attack_range", 110.0))
	var target = targets[0]
	if target.position.x <= position.x + attack_range:
		game.damage_enemy(target, float(config["damage"]), "melee")
		game.add_burst(target.position, Color("#FFB56D"), 10, "impact")
	else:
		attack_timer = 0.12

func _apply_trap(game: Node) -> void:
	var attack_range := float(config.get("attack_range", 145.0))
	var targets: Array = game.enemies_in_radius(position, attack_range)
	if targets.is_empty():
		attack_timer = 0.15
		return
	for target in targets:
		game.damage_enemy(target, float(config["damage"]), "heat")
	game.add_burst(position + Vector2(28.0, -8.0), Color("#FF8A3D"), 22, "fire")

func hurt(amount: float) -> bool:
	health -= amount
	hit_flash = 0.14
	queue_redraw()
	return health <= 0.0

func play_attack() -> void:
	attack_anim = 0.24

func _draw() -> void:
	draw_set_transform(Vector2(0, 36), 0.0, Vector2(1.0, 0.34))
	draw_circle(Vector2.ZERO, 35.0, Color(0.16, 0.12, 0.07, 0.28))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if health < max_health:
		var width := 72.0
		var ratio := clampf(health / max_health, 0.0, 1.0)
		draw_style_box(_bar_style(Color("#26363A"), 4.0), Rect2(-width * 0.5, -76.0, width, 9.0))
		draw_style_box(
			_bar_style(Color("#71E98A"), 3.0),
			Rect2(-width * 0.5 + 2.0, -74.0, (width - 4.0) * ratio, 5.0)
		)
	if str(config.get("ability", "")) == "slow_zone":
		draw_arc(Vector2(48.0, 21.0), 44.0, 0.0, TAU, 32, Color(0.35, 0.95, 0.72, 0.3), 5.0)

func _bar_style(color: Color, radius: float) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = color
	style.corner_radius_top_left = int(radius)
	style.corner_radius_top_right = int(radius)
	style.corner_radius_bottom_left = int(radius)
	style.corner_radius_bottom_right = int(radius)
	return style
