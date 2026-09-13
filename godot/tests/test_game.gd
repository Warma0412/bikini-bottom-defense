extends SceneTree

var failures: Array[String] = []

func _init() -> void:
	call_deferred("_run_tests")

func _check(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)
		push_error("测试失败：%s" % message)

func _run_tests() -> void:
	var defenders: Dictionary = BikiniGameData.defenders()
	var enemies: Dictionary = BikiniGameData.enemies()

	_check(defenders.size() == 16, "应提供 16 种防御角色")
	_check(enemies.size() == 12, "应提供 12 种敌人")
	_check(BikiniGameData.INITIAL_RESOURCES % 25 == 0, "初始资源必须是 25 的倍数")
	_check(BikiniCampaignData.LEVELS.size() == 15, "冒险模式应提供 15 个关卡")
	_check(BikiniCampaignData.level(1)["active_rows"].size() == 1, "第一关应从单路教学开始")
	_check(BikiniCampaignData.level(2)["active_rows"].size() == 3, "第二关应扩展为三路")
	_check(BikiniCampaignData.level(4)["active_rows"].size() == 5, "第四关应开放完整五路")
	var rewards := BikiniCampaignData.reward_order()
	_check(rewards.size() == 15, "每关必须配置一个角色奖励")
	var unique_rewards: Dictionary = {}
	for reward_id in rewards:
		unique_rewards[reward_id] = true
	_check(unique_rewards.size() == 15, "15 关奖励角色不得重复")
	var progress := BikiniSaveData.apply_level_completion(BikiniSaveData.default_state(), 1)
	_check(int(progress["highest_unlocked_level"]) == 2, "通关第一关应解锁第二关")
	_check("krabs" in progress["unlocked_defenders"], "通关第一关应解锁蟹老板")

	var abilities: Dictionary = {}
	for defender_id in BikiniGameData.DEFENDER_ORDER:
		_check(defender_id in defenders, "守卫配置缺失：%s" % defender_id)
		var config: Dictionary = defenders[defender_id]
		_check(int(config["cost"]) % 25 == 0, "%s 费用不是 25 的倍数" % config["name"])
		_check(ResourceLoader.exists(str(config["portrait"])), "%s SVG 资源不存在" % config["name"])
		_check(load(str(config["portrait"])) is Texture2D, "%s SVG 未导入为纹理" % config["name"])
		abilities[str(config["ability"])] = true
	_check(abilities.size() >= 10, "守卫应覆盖至少 10 套差异化能力")

	var wave_enemy_ids: Dictionary = {}
	var movement_modes: Dictionary = {}
	for enemy_id in BikiniGameData.ENEMY_ORDER:
		_check(enemy_id in enemies, "敌人配置缺失：%s" % enemy_id)
		var config: Dictionary = enemies[enemy_id]
		_check(int(config["reward"]) % 25 == 0, "%s 奖励不是 25 的倍数" % config["name"])
		_check(ResourceLoader.exists(str(config["portrait"])), "%s SVG 资源不存在" % config["name"])
		movement_modes[str(config["movement"])] = true
	_check(movement_modes.size() >= 6, "敌人应至少包含 6 种移动或战斗模式")
	for level_config in BikiniCampaignData.LEVELS:
		var level_waves := BikiniCampaignData.build_wave_events(int(level_config["id"]))
		for event in level_waves:
			_check(str(event["kind"]) in enemies, "波次引用无效敌人：%s" % event["kind"])
			wave_enemy_ids[str(event["kind"])] = true
	_check(wave_enemy_ids.size() == 12, "12 种敌人都应进入战役波次")

	var scene: Node = load("res://godot/scenes/Main.tscn").instantiate()
	root.add_child(scene)
	await process_frame
	scene.save_state = BikiniSaveData.default_state()
	scene.current_level_id = 1
	scene.current_level_config = BikiniCampaignData.level(1)
	scene.active_rows = scene.current_level_config["active_rows"].duplicate()
	scene.wave_events = BikiniCampaignData.build_wave_events(1)
	scene.ui.selected_campaign_level = 1
	scene.ui.refresh_campaign()
	_check(scene.phase == "start", "主场景应从开场状态开始")
	var tray: PanelContainer = scene.ui.root.get_node("DefenderTray")
	_check(tray.position.y < BikiniGameData.BOARD_ORIGIN.y, "角色选择栏必须位于战场上方")
	_check(tray.size.x > tray.size.y * 5.0, "角色选择栏必须保持顶部横向布局")
	_check(
		scene.ui.root.mouse_filter == Control.MOUSE_FILTER_IGNORE,
		"全屏 UI 根节点不得拦截战场鼠标输入"
	)
	scene.start_game()
	_check(scene.phase == "playing", "开始按钮应进入战斗状态")
	_check(scene.resources == int(BikiniCampaignData.level(1)["initial_resources"]), "开始时资源不正确")
	_check(scene.selected_defender_id.is_empty(), "开始关卡时不应默认选择任何守卫")

	var placement_click := InputEventMouseButton.new()
	placement_click.button_index = MOUSE_BUTTON_LEFT
	placement_click.pressed = true
	placement_click.position = BikiniGameData.cell_center(2, 0)
	scene.board._input(placement_click)
	_check(scene.defenders.is_empty(), "未选择卡片时点击沙地不应自动放置")
	scene.select_defender("krabs")
	_check(scene.selected_defender_id.is_empty(), "未解锁守卫不可选择")
	scene.select_defender("spongebob")
	scene.board._input(placement_click)
	_check(scene.defenders.size() == 1, "战场鼠标输入应能放置海绵宝宝")
	_check(scene.resources == 100, "第一关放置费用扣除错误")
	_check(scene.selected_defender_id.is_empty(), "成功放置后应恢复普通鼠标状态")
	_check(not scene.try_place("spongebob", 0, 0), "第一关未开放线路应拒绝放置")
	scene.cooldowns["spongebob"] = 0.0
	_check(scene.try_place("spongebob", 2, 2), "应能再次放置海绵宝宝")
	_check(scene.defenders.size() == 2, "守卫实体数量错误")
	_check(
		scene.defenders[1].position == BikiniGameData.cell_center(2, 2),
		"守卫必须严格放置在网格中心"
	)
	scene.select_defender("spongebob")
	var cancel_click := InputEventMouseButton.new()
	cancel_click.button_index = MOUSE_BUTTON_RIGHT
	cancel_click.pressed = true
	cancel_click.position = BikiniGameData.cell_center(1, 1)
	scene.board._input(cancel_click)
	_check(scene.selected_defender_id.is_empty(), "右键应取消当前放置选择")

	for index in range(BikiniGameData.ENEMY_ORDER.size()):
		scene.spawn_enemy(BikiniGameData.ENEMY_ORDER[index], index % BikiniGameData.BOARD_ROWS)
	_check(scene.enemies.size() == 12, "应能创建全部 12 种敌人")

	var target = scene.enemies[0]
	var reward := int(target.config["reward"])
	var resources_before: int = scene.resources
	scene.damage_enemy(target, 99999.0, "test")
	_check(scene.resources == resources_before + reward, "击杀奖励发放错误")
	_check(scene.resources % 25 == 0, "战斗后的资源应保持为 25 的倍数")

	var coin = scene.spawn_coin(Vector2(500, 300), "krabs")
	_check(
		coin.sprite.texture.resource_path.ends_with("krabby_patty.svg"),
		"场景资源掉落必须使用美味蟹堡图标"
	)
	var before_coin: int = scene.resources
	var resource_hover := InputEventMouseMotion.new()
	resource_hover.position = coin.position
	scene.board._input(resource_hover)
	_check(scene.resources == before_coin + 25, "鼠标经过资源应自动收集 25 份美味蟹堡")

	scene.toggle_pause()
	_check(scene.phase == "paused", "暂停状态切换失败")
	scene.resume_game()
	_check(scene.phase == "playing", "继续状态切换失败")

	if failures.is_empty():
		print("Godot 测试通过：15 关、16 种守卫、12 种海怪、解锁、图鉴、放置与悬停收集均正常。")
		scene.queue_free()
		quit(0)
	else:
		print("Godot 测试失败：%d 项。" % failures.size())
		scene.queue_free()
		quit(1)
