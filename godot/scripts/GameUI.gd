class_name BikiniGameUI
extends CanvasLayer

var game: Node
var root: Control
var hud_panel: PanelContainer
var resource_panel: PanelContainer
var card_tray: PanelContainer
var wave_panel: PanelContainer
var health_label: Label
var coin_label: Label
var wave_label: Label
var time_label: Label
var wave_progress: ProgressBar
var pause_button: Button
var card_nodes: Dictionary = {}
var start_overlay: Control
var pause_overlay: Control
var result_overlay: Control
var settings_overlay: Control
var almanac_overlay: Control
var result_title: Label
var result_message: Label
var result_stats: Label
var campaign_title: Label
var campaign_subtitle: Label
var campaign_intro: Label
var campaign_tip: Label
var campaign_enemy_row: HBoxContainer
var campaign_reward_portrait: TextureRect
var campaign_reward_label: Label
var campaign_start_button: Button
var level_buttons: Dictionary = {}
var almanac_grid: GridContainer
var almanac_title: Label
var selected_campaign_level := 1
var almanac_mode := "defenders"
var toast_label: Label
var alert_label: Label
var toast_time := 0.0
var alert_time := 0.0

const INK := Color("#263238")
const CREAM := Color("#F5E7B3")
const PAPER := Color("#E7D39A")
const GOLD := Color("#F7C83F")
const CORAL := Color("#D94E4E")
const AQUA := Color("#7DE3D7")
const WOOD := Color("#8F5934")
const WOOD_DARK := Color("#49352A")

func setup(next_game: Node) -> void:
	game = next_game
	process_mode = Node.PROCESS_MODE_ALWAYS
	root = Control.new()
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)
	_build_resource_counter()
	_build_card_tray()
	_build_status_panel()
	_build_wave_panel()
	_build_start_overlay()
	_build_pause_overlay()
	_build_result_overlay()
	_build_settings_overlay()
	_build_almanac_overlay()
	_build_notifications()

func _process(delta: float) -> void:
	if game == null:
		return
	update_hud()
	if toast_time > 0.0:
		toast_time -= delta
		toast_label.visible = true
	else:
		toast_label.visible = false
	if alert_time > 0.0:
		alert_time -= delta
		alert_label.visible = true
	else:
		alert_label.visible = false

func _build_resource_counter() -> void:
	resource_panel = PanelContainer.new()
	resource_panel.name = "ResourcePanel"
	resource_panel.position = Vector2(18, 27)
	resource_panel.size = Vector2(121, 105)
	resource_panel.add_theme_stylebox_override("panel", _style(Color("#D9C795"), 8, WOOD_DARK, 5))
	root.add_child(resource_panel)

	var body := VBoxContainer.new()
	body.alignment = BoxContainer.ALIGNMENT_CENTER
	body.add_theme_constant_override("separation", -5)
	resource_panel.add_child(body)
	var icon := TextureRect.new()
	icon.custom_minimum_size = Vector2(67, 67)
	icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	icon.texture = load("res://godot/assets/generated/ui/krabby_patty.svg")
	icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	body.add_child(icon)
	coin_label = _label("300", 25, Color("#3C332A"))
	coin_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	coin_label.add_theme_constant_override("outline_size", 2)
	coin_label.add_theme_color_override("font_outline_color", Color("#FFF6D8"))
	body.add_child(coin_label)

func _build_card_tray() -> void:
	card_tray = PanelContainer.new()
	card_tray.name = "DefenderTray"
	card_tray.position = Vector2(151, 8)
	card_tray.size = Vector2(1037, 132)
	card_tray.add_theme_stylebox_override("panel", _style(Color(0.26, 0.17, 0.12, 0.62), 6, WOOD_DARK, 4))
	root.add_child(card_tray)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 8)
	margin.add_theme_constant_override("margin_right", 8)
	margin.add_theme_constant_override("margin_top", 7)
	margin.add_theme_constant_override("margin_bottom", 7)
	card_tray.add_child(margin)

	var scroll := ScrollContainer.new()
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_AUTO
	scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.tooltip_text = "横向滚动查看全部守卫"
	margin.add_child(scroll)

	var cards := HBoxContainer.new()
	cards.add_theme_constant_override("separation", 6)
	scroll.add_child(cards)
	var defender_data: Dictionary = BikiniGameData.defenders()
	var keys := ["1", "2", "3", "4", "5", "6", "7", "8", "9", "Q", "W", "E", "A", "S", "D", "F"]
	for index in range(BikiniGameData.DEFENDER_ORDER.size()):
		var defender_id: String = BikiniGameData.DEFENDER_ORDER[index]
		var card := _create_card(defender_id, defender_data[defender_id], keys[index])
		cards.add_child(card)

func _create_card(defender_id: String, config: Dictionary, shortcut: String) -> Button:
	var button := Button.new()
	button.custom_minimum_size = Vector2(79, 114)
	button.focus_mode = Control.FOCUS_ALL
	button.tooltip_text = "%s · %s\n%s\n费用：%d 份美味蟹堡" % [
		config["name"], config["title"], config["description"], config["cost"]
	]
	button.add_theme_stylebox_override("normal", _card_style(Color("#DCCB91"), Color("#4D392C"), 4))
	button.add_theme_stylebox_override("hover", _card_style(Color("#F3DEA0"), GOLD, 5))
	button.add_theme_stylebox_override("pressed", _card_style(Color("#CBAE65"), WOOD_DARK, 5))
	button.pressed.connect(Callable(game, "select_defender").bind(defender_id))

	var rays := ColorRect.new()
	rays.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	rays.offset_left = 4
	rays.offset_right = -4
	rays.offset_top = 4
	rays.offset_bottom = -4
	rays.color = Color(0.95, 0.77, 0.24, 0.18)
	rays.mouse_filter = Control.MOUSE_FILTER_IGNORE
	button.add_child(rays)

	var name_label := _label(str(config["name"]), 11, INK)
	name_label.position = Vector2(7, 5)
	name_label.size = Vector2(65, 17)
	name_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	name_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	name_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	button.add_child(name_label)

	var portrait := TextureRect.new()
	portrait.position = Vector2(6, 19)
	portrait.size = Vector2(67, 72)
	portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	portrait.texture = load(str(config["portrait"]))
	portrait.mouse_filter = Control.MOUSE_FILTER_IGNORE
	button.add_child(portrait)

	var key_label := _label(shortcut, 10, Color.WHITE)
	key_label.position = Vector2(4, 4)
	key_label.size = Vector2(21, 19)
	key_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	key_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	key_label.add_theme_stylebox_override("normal", _style(WOOD_DARK, 5, Color("#E1C98A"), 1))
	key_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	key_label.z_index = 3
	button.add_child(key_label)

	var cost_label := _label("🍔 %d" % int(config["cost"]), 12, Color("#44362A"))
	cost_label.position = Vector2(6, 90)
	cost_label.size = Vector2(67, 20)
	cost_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	cost_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	cost_label.add_theme_stylebox_override("normal", _style(Color("#F4E6B0"), 3, Color("#806440"), 2))
	cost_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	button.add_child(cost_label)

	var cooldown_overlay := ColorRect.new()
	cooldown_overlay.color = Color(0.05, 0.06, 0.06, 0.78)
	cooldown_overlay.position = Vector2(0, 114)
	cooldown_overlay.size = Vector2(79, 0)
	cooldown_overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cooldown_overlay.z_index = 6
	button.add_child(cooldown_overlay)
	var cooldown_label := _label("", 18, Color("#F4EBCB"))
	cooldown_label.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	cooldown_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	cooldown_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	cooldown_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cooldown_overlay.add_child(cooldown_label)

	card_nodes[defender_id] = {
		"button": button,
		"overlay": cooldown_overlay,
		"cooldown_label": cooldown_label,
		"card_height": 114.0,
	}
	return button

func _build_status_panel() -> void:
	hud_panel = PanelContainer.new()
	hud_panel.name = "TopHud"
	hud_panel.position = Vector2(1198, 12)
	hud_panel.size = Vector2(224, 124)
	hud_panel.add_theme_stylebox_override("panel", _style(Color("#B67B46"), 7, WOOD_DARK, 5))
	root.add_child(hud_panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 10)
	margin.add_theme_constant_override("margin_right", 10)
	margin.add_theme_constant_override("margin_top", 7)
	margin.add_theme_constant_override("margin_bottom", 7)
	hud_panel.add_child(margin)
	var body := VBoxContainer.new()
	body.add_theme_constant_override("separation", 2)
	margin.add_child(body)

	var title := _label("比奇堡保卫战", 22, Color("#FFF0A6"))
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_constant_override("outline_size", 5)
	title.add_theme_color_override("font_outline_color", Color("#51402D"))
	body.add_child(title)

	var status_row := HBoxContainer.new()
	health_label = _label("♥ 5 / 5", 14, Color("#FFE8CD"))
	health_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	status_row.add_child(health_label)
	time_label = _label("0:00", 13, Color("#FFF0C8"))
	time_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	status_row.add_child(time_label)
	body.add_child(status_row)

	var button_row := HBoxContainer.new()
	button_row.alignment = BoxContainer.ALIGNMENT_CENTER
	button_row.add_theme_constant_override("separation", 8)
	pause_button = _action_button("Ⅱ", "暂停游戏")
	pause_button.pressed.connect(Callable(game, "toggle_pause"))
	button_row.add_child(pause_button)
	var restart_button := _action_button("↻", "重新开始")
	restart_button.pressed.connect(Callable(game, "restart_game"))
	button_row.add_child(restart_button)
	body.add_child(button_row)

func _build_wave_panel() -> void:
	wave_panel = PanelContainer.new()
	wave_panel.name = "WavePanel"
	wave_panel.position = Vector2(944, 814)
	wave_panel.size = Vector2(470, 64)
	wave_panel.add_theme_stylebox_override("panel", _style(Color("#8C603F"), 7, WOOD_DARK, 5))
	root.add_child(wave_panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 14)
	margin.add_theme_constant_override("margin_right", 14)
	margin.add_theme_constant_override("margin_top", 5)
	margin.add_theme_constant_override("margin_bottom", 5)
	wave_panel.add_child(margin)
	var body := VBoxContainer.new()
	body.add_theme_constant_override("separation", 2)
	margin.add_child(body)
	wave_label = _label("第一潮 · 侦察来袭", 13, Color("#FFF0CE"))
	body.add_child(wave_label)
	var progress_row := HBoxContainer.new()
	var start_flag := _label("⚑", 19, Color("#382F2A"))
	progress_row.add_child(start_flag)
	wave_progress = ProgressBar.new()
	wave_progress.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	wave_progress.custom_minimum_size.y = 18
	wave_progress.show_percentage = false
	wave_progress.add_theme_stylebox_override("background", _style(Color("#D8C597"), 7, Color("#3F352F"), 2))
	wave_progress.add_theme_stylebox_override("fill", _style(Color("#5BE0D6"), 6))
	progress_row.add_child(wave_progress)
	for index in range(3):
		var flag := _label("⚑", 17, Color("#332D28"))
		progress_row.add_child(flag)
	body.add_child(progress_row)

func _build_start_overlay() -> void:
	start_overlay = Control.new()
	start_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	start_overlay.z_index = 100
	root.add_child(start_overlay)
	var shade := ColorRect.new()
	shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	shade.color = Color(0.02, 0.12, 0.15, 0.76)
	start_overlay.add_child(shade)

	var title := _label("比奇堡保卫战", 46, Color("#F6D54A"))
	title.position = Vector2(48, 22)
	title.size = Vector2(720, 62)
	title.add_theme_constant_override("outline_size", 8)
	title.add_theme_color_override("font_outline_color", Color("#354B4C"))
	start_overlay.add_child(title)
	var subtitle := _label("15 关冒险模式", 18, Color("#DDF8F0"))
	subtitle.position = Vector2(52, 79)
	subtitle.size = Vector2(300, 28)
	start_overlay.add_child(subtitle)

	var map_panel := PanelContainer.new()
	map_panel.position = Vector2(43, 122)
	map_panel.size = Vector2(820, 715)
	map_panel.add_theme_stylebox_override("panel", _style(Color("#D2B06E"), 13, WOOD_DARK, 7))
	start_overlay.add_child(map_panel)
	var map_margin := MarginContainer.new()
	map_margin.add_theme_constant_override("margin_left", 22)
	map_margin.add_theme_constant_override("margin_right", 22)
	map_margin.add_theme_constant_override("margin_top", 22)
	map_margin.add_theme_constant_override("margin_bottom", 22)
	map_panel.add_child(map_margin)
	var map_body := VBoxContainer.new()
	map_body.add_theme_constant_override("separation", 13)
	map_margin.add_child(map_body)
	var map_title := _label("比奇堡冒险地图", 25, Color("#3D3229"))
	map_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	map_body.add_child(map_title)
	var chapter_hint := _label("浅海教学  ·  水母田  ·  深海暗流  ·  咸鱼王宫", 13, Color("#765E44"))
	chapter_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	map_body.add_child(chapter_hint)

	var level_grid := GridContainer.new()
	level_grid.columns = 5
	level_grid.add_theme_constant_override("h_separation", 12)
	level_grid.add_theme_constant_override("v_separation", 13)
	level_grid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	map_body.add_child(level_grid)
	for level_config in BikiniCampaignData.LEVELS:
		var level_id := int(level_config["id"])
		var button := Button.new()
		button.custom_minimum_size = Vector2(140, 172)
		button.add_theme_font_size_override("font_size", 16)
		button.add_theme_color_override("font_color", Color("#3C3128"))
		button.add_theme_color_override("font_disabled_color", Color("#918778"))
		button.add_theme_stylebox_override("normal", _card_style(Color("#EBD79A"), Color("#6E5135"), 4))
		button.add_theme_stylebox_override("hover", _card_style(Color("#F8E8B4"), GOLD, 5))
		button.add_theme_stylebox_override("pressed", _card_style(Color("#D1B66F"), WOOD_DARK, 5))
		button.pressed.connect(_select_campaign_level.bind(level_id))
		level_grid.add_child(button)
		level_buttons[level_id] = button

	var progress_label := _label("完成关卡即可解锁下一位守卫", 13, Color("#6B5842"))
	progress_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	map_body.add_child(progress_label)

	var detail_panel := PanelContainer.new()
	detail_panel.position = Vector2(887, 122)
	detail_panel.size = Vector2(510, 715)
	detail_panel.add_theme_stylebox_override("panel", _style(Color("#F0E0AC"), 13, WOOD_DARK, 7))
	start_overlay.add_child(detail_panel)
	var detail_margin := MarginContainer.new()
	detail_margin.add_theme_constant_override("margin_left", 28)
	detail_margin.add_theme_constant_override("margin_right", 28)
	detail_margin.add_theme_constant_override("margin_top", 26)
	detail_margin.add_theme_constant_override("margin_bottom", 24)
	detail_panel.add_child(detail_margin)
	var detail_body := VBoxContainer.new()
	detail_body.add_theme_constant_override("separation", 12)
	detail_margin.add_child(detail_body)
	campaign_subtitle = _label("浅海教学", 13, Color("#806442"))
	detail_body.add_child(campaign_subtitle)
	campaign_title = _label("第 1 关 · 初到沙滩", 30, Color("#3C322A"))
	detail_body.add_child(campaign_title)
	campaign_intro = _label("", 16, Color("#50483B"))
	campaign_intro.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	campaign_intro.custom_minimum_size.y = 72
	detail_body.add_child(campaign_intro)
	var enemy_title := _label("本关敌人", 15, Color("#7B4B3D"))
	detail_body.add_child(enemy_title)
	campaign_enemy_row = HBoxContainer.new()
	campaign_enemy_row.custom_minimum_size.y = 105
	campaign_enemy_row.add_theme_constant_override("separation", 4)
	detail_body.add_child(campaign_enemy_row)
	var reward_title := _label("通关解锁", 15, Color("#7B4B3D"))
	detail_body.add_child(reward_title)
	var reward_row := HBoxContainer.new()
	reward_row.add_theme_constant_override("separation", 14)
	campaign_reward_portrait = TextureRect.new()
	campaign_reward_portrait.custom_minimum_size = Vector2(112, 112)
	campaign_reward_portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	campaign_reward_portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	reward_row.add_child(campaign_reward_portrait)
	campaign_reward_label = _label("", 18, INK)
	campaign_reward_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	campaign_reward_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	campaign_reward_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	reward_row.add_child(campaign_reward_label)
	detail_body.add_child(reward_row)
	campaign_tip = _label("", 14, Color("#6A5B46"))
	campaign_tip.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	campaign_tip.custom_minimum_size.y = 54
	campaign_tip.add_theme_stylebox_override("normal", _style(Color("#E0CA8C"), 7, Color("#A88751"), 2))
	detail_body.add_child(campaign_tip)
	campaign_start_button = _wide_button("开始本关")
	campaign_start_button.pressed.connect(_start_selected_level)
	detail_body.add_child(campaign_start_button)
	var settings_button := _wide_button("设置与图鉴", false)
	settings_button.pressed.connect(show_settings)
	detail_body.add_child(settings_button)
	selected_campaign_level = int(game.save_state["highest_unlocked_level"])
	refresh_campaign()

func _select_campaign_level(level_id: int) -> void:
	if level_id > int(game.save_state["highest_unlocked_level"]):
		return
	selected_campaign_level = level_id
	refresh_campaign()

func _start_selected_level() -> void:
	game.start_game(selected_campaign_level)

func refresh_campaign() -> void:
	if campaign_title == null:
		return
	var highest := int(game.save_state["highest_unlocked_level"])
	var completed: Array = game.save_state["completed_levels"]
	for level_id in level_buttons:
		var button: Button = level_buttons[level_id]
		var config := BikiniCampaignData.level(int(level_id))
		var locked := int(level_id) > highest
		button.disabled = locked
		button.text = (
			"🔒\n第 %02d 关\n%s" % [level_id, config["name"]]
			if locked
			else "%s\n第 %02d 关\n%s\n%s" % [
				"★" if level_id in completed else "●",
				level_id,
				config["name"],
				"已完成" if level_id in completed else config["subtitle"],
			]
		)
		if int(level_id) == selected_campaign_level:
			button.add_theme_stylebox_override("normal", _card_style(Color("#F4D45D"), Color("#FFF1A0"), 6))
		else:
			button.add_theme_stylebox_override("normal", _card_style(Color("#EBD79A"), Color("#6E5135"), 4))

	var selected := BikiniCampaignData.level(selected_campaign_level)
	campaign_subtitle.text = "%s · %s" % [selected["chapter"], selected["subtitle"]]
	campaign_title.text = "第 %02d 关 · %s" % [selected_campaign_level, selected["name"]]
	campaign_intro.text = str(selected["intro"])
	campaign_tip.text = "战术提示：%s" % selected["tip"]
	for child in campaign_enemy_row.get_children():
		child.queue_free()
	var enemy_pool: Array = selected["enemy_pool"]
	for enemy_id in enemy_pool.slice(0, mini(5, enemy_pool.size())):
		var enemy: Dictionary = game.enemy_data[str(enemy_id)]
		var portrait := TextureRect.new()
		portrait.custom_minimum_size = Vector2(82, 82)
		portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		portrait.texture = load(str(enemy["portrait"]))
		portrait.tooltip_text = "%s · %s" % [enemy["name"], enemy["description"]]
		campaign_enemy_row.add_child(portrait)
	if enemy_pool.size() > 5:
		var more := _label("+%d" % (enemy_pool.size() - 5), 18, Color("#765E44"))
		more.custom_minimum_size = Vector2(48, 82)
		more.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		campaign_enemy_row.add_child(more)
	var reward_id := str(selected["reward_defender"])
	var reward: Dictionary = game.defender_data[reward_id]
	campaign_reward_portrait.texture = load(str(reward["portrait"]))
	var already_unlocked: bool = reward_id in game.save_state["unlocked_defenders"]
	campaign_reward_portrait.modulate = Color.WHITE if not already_unlocked else Color(0.72, 0.72, 0.72)
	campaign_reward_label.text = "%s\n%s\n%s" % [
		reward["name"],
		reward["title"],
		"已获得" if already_unlocked else reward["description"],
	]
	campaign_start_button.text = "重玩本关" if selected_campaign_level in completed else "开始本关  ▶"

func show_level_intro(config: Dictionary) -> void:
	show_toast("%s\n%s" % [config["intro"], config["tip"]], 5.0)

func _build_pause_overlay() -> void:
	pause_overlay = _modal_background()
	pause_overlay.z_index = 110
	root.add_child(pause_overlay)
	var card := _modal_card(pause_overlay, Vector2(475, 250), Vector2(490, 410))
	var body := _modal_body(card)
	var title := _label("战斗暂停", 38, Color("#F1D269"))
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_constant_override("outline_size", 5)
	title.add_theme_color_override("font_outline_color", WOOD_DARK)
	body.add_child(title)
	var message := _label("阵容、资源和波次进度均已保留。", 15, Color("#51483B"))
	message.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	body.add_child(message)
	var resume := _wide_button("继续防守")
	resume.pressed.connect(Callable(game, "resume_game"))
	body.add_child(resume)
	var restart := _wide_button("重新开始", false)
	restart.pressed.connect(Callable(game, "restart_game"))
	body.add_child(restart)
	var almanac := _wide_button("角色图鉴", false)
	almanac.pressed.connect(show_almanac)
	body.add_child(almanac)
	var campaign := _wide_button("返回冒险地图", false)
	campaign.pressed.connect(Callable(game, "return_to_campaign"))
	body.add_child(campaign)
	pause_overlay.visible = false

func _build_result_overlay() -> void:
	result_overlay = _modal_background()
	result_overlay.z_index = 120
	root.add_child(result_overlay)
	var card := _modal_card(result_overlay, Vector2(410, 205), Vector2(620, 505))
	var body := _modal_body(card)
	result_title = _label("比奇堡守住了！", 42, Color("#E7C54D"))
	result_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	result_title.add_theme_constant_override("outline_size", 6)
	result_title.add_theme_color_override("font_outline_color", WOOD_DARK)
	body.add_child(result_title)
	result_message = _label("", 16, Color("#534B3D"))
	result_message.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	body.add_child(result_message)
	result_stats = _label("", 17, INK)
	result_stats.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	result_stats.add_theme_stylebox_override("normal", _style(Color("#E2D09D"), 7, Color("#765A39"), 2))
	result_stats.custom_minimum_size.y = 110
	result_stats.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	body.add_child(result_stats)
	var retry := _wide_button("再次挑战")
	retry.pressed.connect(Callable(game, "restart_game"))
	body.add_child(retry)
	var next_level := _wide_button("继续下一关")
	next_level.name = "NextLevelButton"
	next_level.pressed.connect(_play_next_level)
	body.add_child(next_level)
	var campaign := _wide_button("返回冒险地图", false)
	campaign.pressed.connect(Callable(game, "return_to_campaign"))
	body.add_child(campaign)
	result_overlay.visible = false

func _play_next_level() -> void:
	if game.current_level_id < BikiniCampaignData.LEVELS.size():
		game.start_game(game.current_level_id + 1)
	else:
		game.return_to_campaign()

func _build_settings_overlay() -> void:
	settings_overlay = _modal_background()
	settings_overlay.z_index = 130
	root.add_child(settings_overlay)
	var card := _modal_card(settings_overlay, Vector2(475, 230), Vector2(490, 455))
	var body := _modal_body(card)
	var title := _label("设置", 38, Color("#E7C54D"))
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_constant_override("outline_size", 5)
	title.add_theme_color_override("font_outline_color", WOOD_DARK)
	body.add_child(title)
	var progress := _label("", 16, Color("#51483B"))
	progress.name = "ProgressLabel"
	progress.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	body.add_child(progress)
	var sound_toggle := CheckButton.new()
	sound_toggle.text = "游戏音效"
	sound_toggle.button_pressed = bool(game.save_state.get("sound_enabled", true))
	sound_toggle.custom_minimum_size = Vector2(330, 50)
	sound_toggle.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	sound_toggle.add_theme_font_size_override("font_size", 18)
	sound_toggle.toggled.connect(_toggle_sound)
	body.add_child(sound_toggle)
	var almanac := _wide_button("打开角色图鉴")
	almanac.pressed.connect(show_almanac)
	body.add_child(almanac)
	var close := _wide_button("返回冒险地图", false)
	close.pressed.connect(hide_settings)
	body.add_child(close)
	settings_overlay.visible = false

func _build_almanac_overlay() -> void:
	almanac_overlay = _modal_background()
	almanac_overlay.z_index = 140
	root.add_child(almanac_overlay)
	var card := _modal_card(almanac_overlay, Vector2(70, 55), Vector2(1300, 790))
	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 28)
	margin.add_theme_constant_override("margin_right", 28)
	margin.add_theme_constant_override("margin_top", 22)
	margin.add_theme_constant_override("margin_bottom", 22)
	card.add_child(margin)
	var body := VBoxContainer.new()
	body.add_theme_constant_override("separation", 10)
	margin.add_child(body)
	var header := HBoxContainer.new()
	almanac_title = _label("比奇堡图鉴 · 守卫", 34, Color("#5D4A31"))
	almanac_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header.add_child(almanac_title)
	var defenders_tab := Button.new()
	defenders_tab.text = "防御角色"
	defenders_tab.custom_minimum_size = Vector2(130, 44)
	defenders_tab.pressed.connect(_show_almanac_mode.bind("defenders"))
	header.add_child(defenders_tab)
	var enemies_tab := Button.new()
	enemies_tab.text = "海怪敌人"
	enemies_tab.custom_minimum_size = Vector2(130, 44)
	enemies_tab.pressed.connect(_show_almanac_mode.bind("enemies"))
	header.add_child(enemies_tab)
	var close := Button.new()
	close.text = "×"
	close.tooltip_text = "关闭图鉴"
	close.custom_minimum_size = Vector2(48, 44)
	close.add_theme_font_size_override("font_size", 25)
	close.pressed.connect(hide_almanac)
	header.add_child(close)
	body.add_child(header)
	var hint := _label("图鉴只显示已经解锁或在关卡中遇见的角色。", 14, Color("#71624E"))
	body.add_child(hint)
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	body.add_child(scroll)
	almanac_grid = GridContainer.new()
	almanac_grid.columns = 5
	almanac_grid.custom_minimum_size.x = 1210
	almanac_grid.add_theme_constant_override("h_separation", 12)
	almanac_grid.add_theme_constant_override("v_separation", 12)
	scroll.add_child(almanac_grid)
	almanac_overlay.visible = false

func show_settings() -> void:
	var progress: Label = settings_overlay.find_child("ProgressLabel", true, false)
	progress.text = "冒险进度：%d / %d 关" % [
		game.save_state["completed_levels"].size(),
		BikiniCampaignData.LEVELS.size(),
	]
	settings_overlay.visible = true

func hide_settings() -> void:
	settings_overlay.visible = false

func _toggle_sound(enabled: bool) -> void:
	game.save_state["sound_enabled"] = enabled
	AudioServer.set_bus_mute(AudioServer.get_bus_index("Master"), not enabled)
	BikiniSaveData.save_state(game.save_state)

func show_almanac() -> void:
	settings_overlay.visible = false
	almanac_overlay.visible = true
	_refresh_almanac()

func hide_almanac() -> void:
	almanac_overlay.visible = false

func _show_almanac_mode(mode: String) -> void:
	almanac_mode = mode
	_refresh_almanac()

func _refresh_almanac() -> void:
	for child in almanac_grid.get_children():
		child.queue_free()
	var ids: Array = BikiniGameData.DEFENDER_ORDER if almanac_mode == "defenders" else BikiniGameData.ENEMY_ORDER
	var data: Dictionary = game.defender_data if almanac_mode == "defenders" else game.enemy_data
	var known: Array = (
		game.save_state["unlocked_defenders"]
		if almanac_mode == "defenders"
		else game.save_state["seen_enemies"]
	)
	almanac_title.text = "比奇堡图鉴 · %s" % ("守卫" if almanac_mode == "defenders" else "海怪")
	for entry_id in ids:
		var config: Dictionary = data[str(entry_id)]
		var unlocked := str(entry_id) in known
		var item := PanelContainer.new()
		item.custom_minimum_size = Vector2(226, 250)
		item.add_theme_stylebox_override(
			"panel",
			_style(Color("#EFE0AD") if unlocked else Color("#8B806D"), 8, WOOD_DARK, 4)
		)
		var item_margin := MarginContainer.new()
		item_margin.add_theme_constant_override("margin_left", 10)
		item_margin.add_theme_constant_override("margin_right", 10)
		item_margin.add_theme_constant_override("margin_top", 8)
		item_margin.add_theme_constant_override("margin_bottom", 8)
		item.add_child(item_margin)
		var item_body := VBoxContainer.new()
		item_body.add_theme_constant_override("separation", 3)
		item_margin.add_child(item_body)
		var portrait := TextureRect.new()
		portrait.custom_minimum_size = Vector2(145, 145)
		portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		portrait.texture = load(str(config["portrait"]))
		portrait.modulate = Color.WHITE if unlocked else Color(0.08, 0.11, 0.12, 0.75)
		item_body.add_child(portrait)
		var name := _label(str(config["name"]) if unlocked else "？？？", 18, INK)
		name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		item_body.add_child(name)
		var role_text := str(config.get("role", config.get("title", ""))) if unlocked else "尚未发现"
		var role := _label(role_text, 13, Color("#765C42"))
		role.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		item_body.add_child(role)
		var description := _label(
			str(config.get("description", "")) if unlocked else "继续冒险即可解锁图鉴。",
			11,
			Color("#665B4B")
		)
		description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		description.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		item_body.add_child(description)
		almanac_grid.add_child(item)

func _build_notifications() -> void:
	toast_label = _label("", 17, Color("#3B332A"))
	toast_label.position = Vector2(530, 748)
	toast_label.size = Vector2(380, 46)
	toast_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	toast_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	toast_label.add_theme_stylebox_override("normal", _style(Color("#EFE1B7"), 7, WOOD_DARK, 4))
	toast_label.z_index = 80
	toast_label.visible = false
	root.add_child(toast_label)

	alert_label = _label("", 34, Color("#FFF1A1"))
	alert_label.position = Vector2(365, 390)
	alert_label.size = Vector2(710, 70)
	alert_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	alert_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	alert_label.add_theme_constant_override("outline_size", 7)
	alert_label.add_theme_color_override("font_outline_color", Color("#552B28"))
	alert_label.z_index = 90
	alert_label.visible = false
	root.add_child(alert_label)

func update_hud() -> void:
	health_label.text = "♥  %d / %d" % [game.home_health, BikiniGameData.MAX_HOME_HEALTH]
	coin_label.text = str(game.resources)
	var wave: Dictionary = BikiniCampaignData.wave_info(game.current_level_id, game.elapsed)
	wave_label.text = str(wave["label"])
	var elapsed_seconds := int(game.elapsed)
	time_label.text = "%d:%02d" % [elapsed_seconds / 60, elapsed_seconds % 60]
	var level_duration := float(game.current_level_config.get("duration", 90.0))
	wave_progress.value = clampf(game.elapsed / level_duration * 100.0, 0.0, 100.0)
	pause_button.text = "▶" if game.phase == "paused" else "Ⅱ"
	for defender_id in card_nodes:
		var node_data: Dictionary = card_nodes[defender_id]
		var button: Button = node_data["button"]
		var overlay: ColorRect = node_data["overlay"]
		var cooldown_label: Label = node_data["cooldown_label"]
		var config: Dictionary = game.defender_data[defender_id]
		button.visible = game.is_defender_available(str(defender_id))
		var remaining := float(game.cooldowns.get(defender_id, 0.0))
		var ratio := clampf(remaining / float(config["cooldown"]), 0.0, 1.0)
		var card_height := float(node_data["card_height"])
		overlay.position.y = card_height * (1.0 - ratio)
		overlay.size.y = card_height * ratio
		overlay.visible = remaining > 0.01
		cooldown_label.text = "%.1f" % remaining
		button.modulate = Color(0.52, 0.52, 0.48) if game.resources < int(config["cost"]) else Color.WHITE
		if game.selected_defender_id == defender_id:
			button.add_theme_stylebox_override("normal", _card_style(Color("#F0CF63"), Color("#FFF1A0"), 6))
		else:
			button.add_theme_stylebox_override("normal", _card_style(Color("#DCCB91"), Color("#4D392C"), 4))

func show_start() -> void:
	selected_campaign_level = mini(
		selected_campaign_level,
		int(game.save_state["highest_unlocked_level"])
	)
	refresh_campaign()
	start_overlay.visible = true
	settings_overlay.visible = false
	almanac_overlay.visible = false
	resource_panel.visible = false
	card_tray.visible = false
	hud_panel.visible = false
	wave_panel.visible = false

func hide_start() -> void:
	start_overlay.visible = false
	resource_panel.visible = true
	card_tray.visible = true
	hud_panel.visible = true
	wave_panel.visible = true

func show_pause() -> void:
	pause_overlay.visible = true

func hide_pause() -> void:
	pause_overlay.visible = false

func show_result(victory: bool, stats: Dictionary, reward_id: String = "") -> void:
	pause_overlay.visible = false
	result_overlay.visible = true
	var next_level: Button = result_overlay.find_child("NextLevelButton", true, false)
	next_level.visible = victory and game.current_level_id < BikiniCampaignData.LEVELS.size()
	result_title.text = "比奇堡守住了！" if victory else "反派突破了防线！"
	if victory and not reward_id.is_empty():
		var reward: Dictionary = game.defender_data[reward_id]
		result_message.text = "新角色解锁：%s · %s\n%s" % [
			reward["name"],
			reward["title"],
			reward["description"],
		]
	elif victory:
		result_message.text = "本关已完成。你的最佳阵容经受住了考验。"
	else:
		result_message.text = "调整资源生产和控制角色的比例，再次迎战。"
	var seconds := int(stats.get("elapsed", 0.0))
	result_stats.text = "消灭敌人  %d    收集蟹堡  %d\n部署守卫  %d    剩余生命  %d\n战斗耗时  %d分%02d秒" % [
		stats.get("defeated", 0),
		stats.get("collected", 0),
		stats.get("placed", 0),
		game.home_health,
		seconds / 60,
		seconds % 60,
	]

func hide_result() -> void:
	result_overlay.visible = false

func show_toast(message: String, duration: float = 2.0) -> void:
	toast_label.text = message
	toast_time = duration
	toast_label.visible = true

func show_alert(message: String, duration: float = 2.8) -> void:
	alert_label.text = "⚠  %s  ⚠" % message
	alert_time = duration
	alert_label.visible = true

func blocks_world_input(point: Vector2) -> bool:
	if (
		start_overlay.visible
		or pause_overlay.visible
		or result_overlay.visible
		or settings_overlay.visible
		or almanac_overlay.visible
	):
		return true
	for control in [resource_panel, card_tray, hud_panel, wave_panel]:
		if control.visible and control.get_global_rect().has_point(point):
			return true
	return false

func _label(text: String, font_size: int, color: Color) -> Label:
	var label := Label.new()
	label.text = text
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	return label

func _style(
	color: Color,
	radius: int,
	border_color: Color = Color.TRANSPARENT,
	border_width: int = 0
) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = color
	style.corner_radius_top_left = radius
	style.corner_radius_top_right = radius
	style.corner_radius_bottom_left = radius
	style.corner_radius_bottom_right = radius
	if border_width > 0:
		style.border_color = border_color
		style.set_border_width_all(border_width)
	style.content_margin_left = 6
	style.content_margin_right = 6
	style.content_margin_top = 4
	style.content_margin_bottom = 4
	return style

func _card_style(color: Color, border_color: Color, border_width: int) -> StyleBoxFlat:
	var style := _style(color, 5, border_color, border_width)
	style.shadow_color = Color(0.08, 0.05, 0.03, 0.45)
	style.shadow_size = 4
	style.shadow_offset = Vector2(2, 3)
	return style

func _action_button(text: String, tooltip: String) -> Button:
	var button := Button.new()
	button.text = text
	button.tooltip_text = tooltip
	button.custom_minimum_size = Vector2(54, 38)
	button.add_theme_font_size_override("font_size", 18)
	button.add_theme_color_override("font_color", Color("#46372B"))
	button.add_theme_stylebox_override("normal", _style(Color("#E6D49D"), 6, WOOD_DARK, 3))
	button.add_theme_stylebox_override("hover", _style(Color("#F3E5B8"), 6, GOLD, 3))
	button.add_theme_stylebox_override("pressed", _style(Color("#C9B47B"), 6, WOOD_DARK, 3))
	return button

func _modal_background() -> Control:
	var overlay := Control.new()
	overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var shade := ColorRect.new()
	shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	shade.color = Color(0.02, 0.12, 0.13, 0.72)
	overlay.add_child(shade)
	return overlay

func _modal_card(parent: Control, position: Vector2, size: Vector2) -> PanelContainer:
	var card := PanelContainer.new()
	card.position = position
	card.size = size
	card.add_theme_stylebox_override("panel", _style(Color("#EAD8A5"), 10, WOOD_DARK, 7))
	parent.add_child(card)
	return card

func _modal_body(card: PanelContainer) -> VBoxContainer:
	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 34)
	margin.add_theme_constant_override("margin_right", 34)
	margin.add_theme_constant_override("margin_top", 28)
	margin.add_theme_constant_override("margin_bottom", 28)
	card.add_child(margin)
	var body := VBoxContainer.new()
	body.alignment = BoxContainer.ALIGNMENT_CENTER
	body.add_theme_constant_override("separation", 12)
	margin.add_child(body)
	return body

func _wide_button(text: String, primary: bool = true) -> Button:
	var button := Button.new()
	button.text = text
	button.custom_minimum_size = Vector2(360, 52)
	button.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	button.add_theme_font_size_override("font_size", 17)
	button.add_theme_color_override("font_color", Color("#40352D"))
	var color := GOLD if primary else Color("#D6C28D")
	button.add_theme_stylebox_override("normal", _style(color, 7, WOOD_DARK, 3))
	button.add_theme_stylebox_override("hover", _style(color.lightened(0.13), 7, WOOD_DARK, 3))
	button.add_theme_stylebox_override("pressed", _style(color.darkened(0.12), 7, WOOD_DARK, 3))
	return button
