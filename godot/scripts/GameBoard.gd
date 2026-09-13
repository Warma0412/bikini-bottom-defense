class_name BikiniGameBoard
extends Node2D

var game: Node
var hover_cell := Vector2i(-1, -1)
var age := 0.0
var fallback_font: Font

const INK := Color("#24333A")
const SAND := Color("#EFCB7C")
const SAND_LIGHT := Color("#F8D992")
const SAND_DARK := Color("#CDAA62")
const WOOD := Color("#9B6136")
const WOOD_LIGHT := Color("#BC7B43")
const WOOD_DARK := Color("#573D2C")

func setup(next_game: Node) -> void:
	game = next_game
	fallback_font = ThemeDB.fallback_font
	z_index = -100
	set_process(true)
	set_process_input(true)

func _process(delta: float) -> void:
	age += delta
	queue_redraw()

func _input(event: InputEvent) -> void:
	if game == null:
		return
	if event is InputEventMouseMotion:
		if game.ui.blocks_world_input(event.position):
			hover_cell = Vector2i(-1, -1)
			return
		game.collect_resources_at(event.position)
		hover_cell = _point_to_cell(event.position)
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_RIGHT and event.pressed:
		game.clear_selection(true)
		get_viewport().set_input_as_handled()
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		if game.ui.blocks_world_input(event.position):
			return
		game.handle_world_click(event.position)
		get_viewport().set_input_as_handled()
	elif event is InputEventScreenTouch and event.pressed:
		if game.ui.blocks_world_input(event.position):
			return
		game.handle_world_click(event.position)
		get_viewport().set_input_as_handled()

func _point_to_cell(point: Vector2) -> Vector2i:
	var local := point - BikiniGameData.BOARD_ORIGIN
	if local.x < 0.0 or local.y < 0.0:
		return Vector2i(-1, -1)
	var col := int(local.x / BikiniGameData.CELL_SIZE.x)
	var row := int(local.y / BikiniGameData.CELL_SIZE.y)
	if row < 0 or row >= BikiniGameData.BOARD_ROWS or col < 0 or col >= BikiniGameData.BOARD_COLS:
		return Vector2i(-1, -1)
	if not game.is_row_active(row):
		return Vector2i(-1, -1)
	return Vector2i(col, row)

func _draw() -> void:
	_draw_ocean()
	_draw_top_wood()
	_draw_distant_reef()
	_draw_sandy_arena()
	_draw_lane_details()
	_draw_left_building()
	_draw_lane_defenses()
	_draw_right_reef()
	_draw_hover()
	_draw_effects()

func _draw_ocean() -> void:
	var top := Color("#35C7D2")
	var bottom := Color("#158A9C")
	for index in range(26):
		var ratio := float(index) / 25.0
		draw_rect(Rect2(0.0, ratio * 900.0, 1440.0, 38.0), top.lerp(bottom, ratio))

	var beam := Color(0.95, 1.0, 0.75, 0.09)
	draw_colored_polygon(PackedVector2Array([
		Vector2(180, 140), Vector2(315, 140), Vector2(530, 690), Vector2(375, 690)
	]), beam)
	draw_colored_polygon(PackedVector2Array([
		Vector2(820, 140), Vector2(940, 140), Vector2(1125, 690), Vector2(990, 690)
	]), beam)
	for index in range(25):
		var x := 28.0 + fmod(float(index * 197), 1380.0) + sin(age * 0.65 + float(index)) * 7.0
		var y := 820.0 - fmod(age * (14.0 + float(index % 5) * 4.0) + float(index * 83), 730.0)
		var radius := 3.0 + float(index % 4) * 1.8
		draw_arc(Vector2(x, y), radius, 0.0, TAU, 16, Color(0.9, 1.0, 1.0, 0.34), 1.8)

func _draw_top_wood() -> void:
	draw_rect(Rect2(0, 0, 1440, 150), WOOD_DARK)
	draw_rect(Rect2(0, 6, 1440, 137), WOOD)
	for plank in range(8):
		var x := float(plank) * 186.0 - 20.0
		var color := WOOD_LIGHT if plank % 2 == 0 else Color("#A96A3A")
		draw_rect(Rect2(x, 8, 184, 133), color)
		draw_line(Vector2(x + 184, 9), Vector2(x + 184, 141), Color("#4F3426"), 4.0)
		for grain in range(3):
			var gy := 34.0 + float(grain) * 34.0 + sin(float(plank + grain)) * 6.0
			var points := PackedVector2Array()
			for sample in range(7):
				var px := x + 12.0 + float(sample) * 25.0
				points.append(Vector2(px, gy + sin(float(sample) * 1.3 + float(plank)) * 4.0))
			draw_polyline(points, Color(0.28, 0.14, 0.08, 0.24), 2.2)
		if plank % 3 == 1:
			_draw_ellipse(Vector2(x + 48, 72), Vector2(11, 6), Color(0.25, 0.13, 0.08, 0.34))
			draw_arc(Vector2(x + 48, 72), 15.0, 0.0, TAU, 20, Color(0.32, 0.17, 0.1, 0.35), 2.0)
	draw_line(Vector2(0, 145), Vector2(1440, 145), Color("#382B25"), 9.0)
	for x in [12.0, 360.0, 712.0, 1068.0, 1426.0]:
		draw_circle(Vector2(x, 16), 5.0, Color("#D8B376"))
		draw_circle(Vector2(x, 136), 5.0, Color("#D8B376"))

func _draw_distant_reef() -> void:
	draw_rect(Rect2(0, 149, 1440, 94), Color("#88D6C4"))
	for index in range(18):
		var x := float(index) * 90.0 - 24.0
		var height := 28.0 + float(index % 5) * 12.0
		var color: Color = [Color("#AF7BC2"), Color("#7CBAB0"), Color("#E79B9D")][index % 3]
		draw_line(Vector2(x, 240), Vector2(x + sin(age * 0.5 + index) * 4.0, 240 - height), color, 13.0)
		if index % 2 == 0:
			draw_line(Vector2(x, 215), Vector2(x - 14, 199), color, 8.0)
	draw_rect(Rect2(0, 230, 1440, 18), Color("#C5E5C7"))

func _draw_sandy_arena() -> void:
	var arena := PackedVector2Array([
		Vector2(145, 171), Vector2(288, 161), Vector2(475, 169), Vector2(668, 160),
		Vector2(860, 170), Vector2(1050, 162), Vector2(1246, 169), Vector2(1365, 190),
		Vector2(1360, 732), Vector2(1235, 748), Vector2(1035, 739), Vector2(830, 750),
		Vector2(625, 741), Vector2(418, 752), Vector2(246, 744), Vector2(150, 720),
	])
	draw_colored_polygon(arena, SAND)
	draw_polyline(arena, Color("#8D744C"), 4.0)
	draw_line(arena[-1], arena[0], Color("#8D744C"), 4.0)

	for band in range(8):
		var y := 207.0 + float(band) * 69.0
		var points := PackedVector2Array()
		for sample in range(10):
			var x := 170.0 + float(sample) * 132.0
			points.append(Vector2(x, y + sin(float(sample) * 1.35 + float(band)) * 7.0))
		draw_polyline(points, Color(0.55, 0.39, 0.18, 0.09), 3.0)

	for index in range(125):
		var px := 165.0 + fmod(float(index * 97), 1180.0)
		var py := 182.0 + fmod(float(index * 53), 545.0)
		var radius := 1.1 + float(index % 3) * 0.7
		draw_circle(Vector2(px, py), radius, Color(0.37, 0.29, 0.18, 0.25))

func _draw_lane_details() -> void:
	var origin := BikiniGameData.BOARD_ORIGIN
	var size := BikiniGameData.BOARD_SIZE
	for row in range(BikiniGameData.BOARD_ROWS):
		if game != null and not game.is_row_active(row):
			var blocked_rect := Rect2(
				origin.x,
				origin.y + float(row) * BikiniGameData.CELL_SIZE.y,
				size.x,
				BikiniGameData.CELL_SIZE.y
			)
			draw_rect(blocked_rect, Color(0.08, 0.18, 0.2, 0.34))
			draw_string(
				fallback_font,
				blocked_rect.position + Vector2(size.x * 0.5 - 45.0, 60.0),
				"尚未开放",
				HORIZONTAL_ALIGNMENT_CENTER,
				90.0,
				15,
				Color(0.9, 0.95, 0.88, 0.72)
			)
	for row in range(1, BikiniGameData.BOARD_ROWS):
		var y := origin.y + float(row) * BikiniGameData.CELL_SIZE.y
		var points := PackedVector2Array()
		for sample in range(12):
			var x := origin.x + float(sample) * size.x / 11.0
			points.append(Vector2(x, y + sin(float(sample) * 1.15 + float(row)) * 3.5))
		draw_polyline(points, Color(0.44, 0.31, 0.15, 0.16), 2.0)

	for index in range(22):
		var x := 270.0 + fmod(float(index * 131), 975.0)
		var y := 206.0 + fmod(float(index * 157), 500.0)
		match index % 4:
			0:
				_draw_shell(Vector2(x, y), 0.65)
			1:
				draw_circle(Vector2(x, y), 4.0, Color("#758B9C"))
				draw_circle(Vector2(x - 2, y - 2), 1.4, Color("#BFD4DD"))
			2:
				draw_line(Vector2(x - 7, y), Vector2(x + 7, y + 3), Color("#A0804E"), 2.0)
			_:
				draw_circle(Vector2(x, y), 2.0, Color("#8C6940"))

func _draw_left_building() -> void:
	var body := PackedVector2Array([
		Vector2(0, 205), Vector2(130, 185), Vector2(166, 236), Vector2(163, 710),
		Vector2(116, 753), Vector2(0, 748),
	])
	draw_colored_polygon(body, Color("#76513C"))
	draw_polyline(body, INK, 7.0)
	for index in range(7):
		var y := 222.0 + float(index) * 70.0
		draw_line(Vector2(0, y), Vector2(158, y - 15), Color("#3E302A"), 5.0)
		draw_line(Vector2(0, y + 6), Vector2(158, y - 9), Color("#A87750"), 2.0)
	var roof := PackedVector2Array([
		Vector2(0, 172), Vector2(132, 152), Vector2(181, 213), Vector2(154, 239), Vector2(0, 230)
	])
	draw_colored_polygon(roof, Color("#4B3A31"))
	draw_polyline(roof, INK, 7.0)
	for index in range(7):
		draw_line(Vector2(18 + index * 24, 174 - index * 2), Vector2(43 + index * 24, 226), Color("#8A684C"), 8.0)
	draw_style_box(_panel_style(Color("#76B7C8"), 6, INK, 5), Rect2(24, 472, 94, 164))
	draw_rect(Rect2(31, 481, 80, 67), Color("#A5E3E6"))
	draw_line(Vector2(71, 482), Vector2(71, 548), Color("#365A64"), 4.0)
	draw_line(Vector2(31, 516), Vector2(111, 516), Color("#365A64"), 4.0)
	draw_rect(Rect2(31, 557, 80, 70), Color("#5A91A7"))
	draw_line(Vector2(71, 558), Vector2(71, 627), Color("#294752"), 4.0)
	draw_circle(Vector2(60, 593), 4.0, Color("#E7C35A"))
	draw_circle(Vector2(82, 593), 4.0, Color("#E7C35A"))
	draw_style_box(_panel_style(Color("#D7C690"), 7, INK, 4), Rect2(14, 301, 119, 48))
	draw_string(fallback_font, Vector2(24, 332), "蟹堡王防线", HORIZONTAL_ALIGNMENT_CENTER, 98.0, 18, Color("#43372C"))

func _draw_lane_defenses() -> void:
	for row in range(BikiniGameData.BOARD_ROWS):
		var center := Vector2(190.0, BikiniGameData.cell_center(row, 0).y + 19.0)
		_draw_ellipse(center + Vector2(0, 24), Vector2(31, 8), Color(0.25, 0.18, 0.1, 0.24))
		draw_line(center + Vector2(0, -39), center + Vector2(0, 18), INK, 7.0)
		draw_line(center + Vector2(0, -37), center + Vector2(0, 18), Color("#74BFD2"), 4.0)
		draw_style_box(_panel_style(Color("#6B8E9B"), 4, INK, 4), Rect2(center + Vector2(-17, -48), Vector2(34, 17)))
		draw_circle(center + Vector2(0, 17), 9.0, Color("#E9A83F"))
		for blade in range(3):
			var angle := age * 1.8 + float(blade) * TAU / 3.0
			var tip := center + Vector2(cos(angle), sin(angle)) * 28.0 + Vector2(0, 17)
			draw_line(center + Vector2(0, 17), tip, INK, 8.0)
			draw_line(center + Vector2(0, 17), tip, Color("#E8A43B"), 4.5)

func _draw_right_reef() -> void:
	draw_colored_polygon(PackedVector2Array([
		Vector2(1290, 712), Vector2(1325, 648), Vector2(1370, 638), Vector2(1440, 662),
		Vector2(1440, 900), Vector2(1240, 900),
	]), Color("#7C6A99"))
	draw_polyline(PackedVector2Array([
		Vector2(1290, 712), Vector2(1325, 648), Vector2(1370, 638), Vector2(1440, 662)
	]), Color("#403B56"), 6.0)
	for index in range(5):
		var x := 1320.0 + float(index) * 35.0
		var top := 620.0 - float(index % 3) * 42.0
		draw_line(Vector2(x, 738), Vector2(x + sin(age + index) * 6.0, top), Color("#4B9168"), 14.0)
		if index % 2 == 0:
			draw_line(Vector2(x, 675), Vector2(x - 20, 650), Color("#4B9168"), 8.0)
	for index in range(4):
		_draw_shell(Vector2(1265.0 + index * 52.0, 780.0 + (index % 2) * 38.0), 1.0)

func _draw_shell(center: Vector2, scale_value: float) -> void:
	var color := Color("#E9B7C8")
	draw_arc(center, 15.0 * scale_value, PI, TAU, 18, INK, 5.0 * scale_value)
	draw_arc(center, 13.0 * scale_value, PI, TAU, 18, color, 3.5 * scale_value)
	for index in range(5):
		var x := (float(index) - 2.0) * 4.5 * scale_value
		draw_line(center + Vector2(0, 1), center + Vector2(x, -12 * scale_value), Color("#A3728A"), 1.5 * scale_value)

func _draw_hover() -> void:
	if (
		game == null
		or game.phase != "playing"
		or hover_cell.x < 0
		or game.selected_defender_id not in game.defender_data
	):
		return
	var rect := Rect2(
		BikiniGameData.BOARD_ORIGIN + Vector2(float(hover_cell.x) * BikiniGameData.CELL_SIZE.x, float(hover_cell.y) * BikiniGameData.CELL_SIZE.y),
		BikiniGameData.CELL_SIZE
	).grow(-5.0)
	var occupied: bool = game.is_cell_occupied(hover_cell.y, hover_cell.x)
	var can_place: bool = game.can_place_selected()
	var color := Color(1.0, 0.28, 0.3, 0.17) if occupied or not can_place else Color(1.0, 0.94, 0.35, 0.22)
	var border := Color("#C84D49") if occupied or not can_place else Color("#FFF08A")
	draw_style_box(_panel_style(color, 22, border, 3), rect)
	if not occupied and can_place and game.selected_defender_id in game.defender_data:
		var config: Dictionary = game.defender_data[game.selected_defender_id]
		var portrait_path := str(config["portrait"])
		if ResourceLoader.exists(portrait_path):
			var texture: Texture2D = load(portrait_path)
			var center := BikiniGameData.cell_center(hover_cell.y, hover_cell.x)
			var preview_rect := Rect2(center - Vector2(52, 58), Vector2(104, 104))
			draw_texture_rect(texture, preview_rect, false, Color(1.0, 1.0, 1.0, 0.58))

func _draw_effects() -> void:
	if game == null:
		return
	for beam in game.beam_effects:
		var points: Array = beam["points"]
		var alpha := clampf(float(beam["life"]) / float(beam["max_life"]), 0.0, 1.0)
		var color: Color = beam["color"]
		color.a *= alpha
		for index in range(points.size() - 1):
			var start: Vector2 = points[index]
			var finish: Vector2 = points[index + 1]
			var middle := (start + finish) * 0.5 + Vector2(0, sin(age * 35.0 + float(index)) * 8.0)
			var beam_glow := color
			beam_glow.a *= 0.35
			draw_polyline(PackedVector2Array([start, middle, finish]), beam_glow, float(beam["width"]) + 7.0)
			draw_polyline(PackedVector2Array([start, middle, finish]), color, float(beam["width"]))
	for particle in game.particles:
		var alpha := clampf(float(particle["life"]) / float(particle["max_life"]), 0.0, 1.0)
		var color: Color = particle["color"]
		color.a *= alpha
		var pos: Vector2 = particle["position"]
		var size := float(particle["size"])
		var kind := str(particle["kind"])
		if kind == "bubble" or kind == "ghost":
			draw_circle(pos, size + 2.0, Color(1, 1, 1, alpha * 0.18))
			draw_arc(pos, size, 0.0, TAU, 16, color, 2.5)
		elif kind == "note":
			draw_circle(pos, size * 0.55, color)
			draw_line(pos + Vector2(size * 0.4, 0), pos + Vector2(size * 0.7, -size * 1.4), color, 3.0)
		else:
			var particle_glow := color
			particle_glow.a = alpha * 0.2
			draw_circle(pos, size + 2.0, particle_glow)
			draw_circle(pos, size, color)
	for item in game.floating_texts:
		var alpha := clampf(float(item["life"]) / float(item["max_life"]), 0.0, 1.0)
		var color: Color = item["color"]
		color.a *= alpha
		draw_string(fallback_font, item["position"], str(item["text"]), HORIZONTAL_ALIGNMENT_CENTER, 90.0, 22, color)

func _panel_style(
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
	return style

func _draw_ellipse(center: Vector2, radii: Vector2, color: Color) -> void:
	draw_set_transform(center, 0.0, radii)
	draw_circle(Vector2.ZERO, 1.0, color)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
