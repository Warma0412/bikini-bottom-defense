class_name BikiniCoinDrop
extends Node2D

var value := 25
var source := "sky"
var target_position := Vector2.ZERO
var age := 0.0
var lifetime := 13.0
var removed := false
var sprite: Sprite2D

func setup(start_position: Vector2, target: Vector2, next_source: String) -> void:
	position = start_position
	target_position = target
	source = next_source
	z_index = 200
	sprite = Sprite2D.new()
	var texture_path := "res://godot/assets/generated/ui/krabby_patty.svg"
	if ResourceLoader.exists(texture_path):
		sprite.texture = load(texture_path)
	sprite.scale = Vector2(0.31, 0.31)
	add_child(sprite)

func _process(delta: float) -> void:
	age += delta
	if is_instance_valid(sprite):
		var pulse := 1.0 + sin(age * 6.0) * 0.07
		sprite.scale = Vector2(0.31, 0.31) * pulse
		sprite.rotation = sin(age * 2.4) * 0.08
	queue_redraw()

func update_coin(delta: float) -> void:
	if removed:
		return
	position = position.lerp(target_position, minf(1.0, delta * 4.0))
	if age >= lifetime:
		removed = true

func contains_point(point: Vector2) -> bool:
	return not removed and position.distance_to(point) <= 34.0

func _draw() -> void:
	draw_arc(Vector2.ZERO, 28.0 + sin(age * 5.0) * 2.0, 0.0, TAU, 28, Color(1.0, 0.9, 0.3, 0.35), 3.0)
