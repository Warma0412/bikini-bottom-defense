class_name BikiniProjectile
extends Node2D

var source_id := ""
var ability := "projectile"
var row := 0
var speed := 300.0
var damage := 20.0
var radius := 20.0
var hits_left := 1
var slow_duration := 0.0
var knockback := 0.0
var hit_ids: Array[int] = []
var removed := false
var age := 0.0
var color := Color.WHITE

func setup(defender: BikiniDefenderUnit) -> void:
	source_id = defender.unit_id
	ability = str(defender.config["ability"])
	row = defender.row
	speed = float(defender.config.get("projectile_speed", 320.0))
	damage = float(defender.config.get("damage", 20.0))
	radius = float(defender.config.get("splash_radius", 22.0))
	hits_left = int(defender.config.get("hits", 1))
	slow_duration = float(defender.config.get("slow_duration", 0.0))
	knockback = float(defender.config.get("knockback", 0.0))
	color = defender.config.get("accent", Color.WHITE)
	position = defender.position + Vector2(36.0, -8.0)
	z_index = defender.row * 20 + 12
	queue_redraw()

func _process(delta: float) -> void:
	age += delta
	rotation = age * 2.0 if ability == "splash" else 0.0
	queue_redraw()

func update_projectile(delta: float, game: Node) -> void:
	if removed:
		return
	position.x += speed * delta
	var targets: Array = game.projectile_targets(self)
	if not targets.is_empty():
		_hit_target(game, targets[0])
	if position.x > BikiniGameData.BOARD_ORIGIN.x + BikiniGameData.BOARD_SIZE.x + 150.0:
		removed = true

func _hit_target(game: Node, target: Node) -> void:
	hit_ids.append(target.get_instance_id())
	hits_left -= 1
	match ability:
		"splash":
			var nearby: Array = game.enemies_in_radius(target.position, radius)
			for enemy in nearby:
				game.damage_enemy(enemy, damage, "splash")
			game.add_burst(target.position, Color("#FF963C"), 26, "fire")
		"pierce":
			game.damage_enemy(target, damage, "pierce")
			target.apply_slow(slow_duration, 0.58)
			game.add_burst(target.position, Color("#B7FFF4"), 7, "note")
		"knockback":
			game.damage_enemy(target, damage, "knockback")
			target.position.x += knockback
			game.add_burst(target.position, Color("#EFFFFF"), 12, "bubble")
		"sonic":
			game.damage_enemy(target, damage, "sonic")
			game.add_burst(target.position, Color("#FF9AC1"), 8, "note")
		_:
			game.damage_enemy(target, damage, "projectile")
			game.add_burst(target.position, Color("#D8FCFF"), 6, "bubble")
	if hits_left <= 0:
		removed = true

func _draw() -> void:
	match ability:
		"splash":
			var points := PackedVector2Array()
			for index in range(12):
				var angle := float(index) * TAU / 12.0
				var point_radius := 16.0 if index % 2 == 0 else 10.0
				points.append(Vector2(cos(angle), sin(angle)) * point_radius)
			draw_colored_polygon(points, Color("#9A6534"))
			draw_polyline(points, Color("#4B321F"), 3.0)
			draw_circle(Vector2.ZERO, 5.0, Color("#E0B667"))
		"pierce":
			draw_circle(Vector2(-4.0, 2.0), 7.0, Color("#B9FFF5"))
			draw_line(Vector2(2.0, 3.0), Vector2(8.0, -17.0), Color("#B9FFF5"), 5.0)
			draw_arc(Vector2(11.0, -17.0), 7.0, -PI, 0.2, 12, Color("#B9FFF5"), 4.0)
		"knockback":
			draw_circle(Vector2.ZERO, 15.0, Color(0.84, 0.98, 1.0, 0.35))
			draw_arc(Vector2.ZERO, 15.0, 0.0, TAU, 24, Color("#EFFFFF"), 4.0)
			draw_arc(Vector2.ZERO, 8.0, 0.0, TAU, 18, color, 3.0)
		"sonic":
			draw_arc(Vector2(-5.0, 0.0), 13.0, -1.1, 1.1, 15, Color("#FF9BC3"), 5.0)
			draw_arc(Vector2(-5.0, 0.0), 23.0, -0.9, 0.9, 15, Color(1.0, 0.75, 0.9, 0.65), 4.0)
		_:
			draw_circle(Vector2.ZERO, 11.0, Color(0.78, 0.97, 1.0, 0.55))
			draw_arc(Vector2.ZERO, 11.0, 0.0, TAU, 24, Color("#E8FFFF"), 3.0)
			draw_circle(Vector2(-4.0, -4.0), 3.0, Color(1.0, 1.0, 1.0, 0.8))
