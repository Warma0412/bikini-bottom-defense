extends SceneTree

func _init() -> void:
	call_deferred("_show")

func _show() -> void:
	var game: Node = load("res://godot/scenes/Main.tscn").instantiate()
	root.add_child(game)
	await process_frame
	game.save_state["unlocked_defenders"] = BikiniGameData.DEFENDER_ORDER.slice(0, 9)
	game.save_state["seen_enemies"] = BikiniGameData.ENEMY_ORDER.slice(0, 7)
	game.ui.show_almanac()
	game.ui._show_almanac_mode("enemies")
	await create_timer(2.0).timeout
	quit()
