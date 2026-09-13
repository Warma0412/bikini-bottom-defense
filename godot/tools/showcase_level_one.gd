extends SceneTree

func _init() -> void:
	call_deferred("_show")

func _show() -> void:
	var game: Node = load("res://godot/scenes/Main.tscn").instantiate()
	root.add_child(game)
	await process_frame
	game.save_state = BikiniSaveData.default_state()
	game.start_game(1)
	game.resources = 500
	game.try_place("spongebob", 2, 2)
	var enemy = game.spawn_enemy("anchovy", 2)
	enemy.position.x = 980.0
	game.spawn_coin(Vector2(650, 330), "sky")
	await create_timer(2.0).timeout
	quit()
