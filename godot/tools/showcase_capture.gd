extends SceneTree

func _init() -> void:
	call_deferred("_build_showcase")

func _build_showcase() -> void:
	var game: Node = load("res://godot/scenes/Main.tscn").instantiate()
	root.add_child(game)
	await process_frame
	game.save_state["highest_unlocked_level"] = 15
	game.save_state["unlocked_defenders"] = BikiniGameData.DEFENDER_ORDER.duplicate()
	game.start_game(15)
	game.resources = 5000

	var showcase_defenders := [
		["krabs", 0, 0],
		["spongebob", 0, 2],
		["squidward", 1, 1],
		["sandy", 1, 3],
		["gary", 2, 2],
		["puff", 2, 4],
		["pearl", 3, 1],
		["karen", 3, 3],
		["jellyfish", 4, 2],
		["larry", 4, 5],
	]
	for item in showcase_defenders:
		game.cooldowns[item[0]] = 0.0
		game.try_place(item[0], item[1], item[2])

	for index in range(BikiniGameData.ENEMY_ORDER.size()):
		var row := index % BikiniGameData.BOARD_ROWS
		var enemy = game.spawn_enemy(BikiniGameData.ENEMY_ORDER[index], row)
		enemy.position.x = 940.0 + float(index % 4) * 95.0

	game.spawn_coin(Vector2(620, 310), "krabs")
	game.resources = 500
	await create_timer(3.0).timeout
	quit()
