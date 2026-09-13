extends SceneTree

const GameDataScript = preload("res://godot/scripts/GameData.gd")
const OUT_ROOT := "res://godot/assets/generated"
const INK := "#123B52"
const WHITE := "#F8FEFF"

func _init() -> void:
	_make_directory("%s/defenders" % OUT_ROOT)
	_make_directory("%s/enemies" % OUT_ROOT)
	_make_directory("%s/ui" % OUT_ROOT)

	var defender_data: Dictionary = GameDataScript.defenders()
	for defender_id in GameDataScript.DEFENDER_ORDER:
		var config: Dictionary = defender_data[defender_id]
		_write_svg(
			"%s/defenders/%s.svg" % [OUT_ROOT, defender_id],
			_make_portrait(defender_id, config, false)
		)

	var enemy_data: Dictionary = GameDataScript.enemies()
	for enemy_id in GameDataScript.ENEMY_ORDER:
		var config: Dictionary = enemy_data[enemy_id]
		_write_svg(
			"%s/enemies/%s.svg" % [OUT_ROOT, enemy_id],
			_make_portrait(enemy_id, config, true)
		)

	_write_svg("%s/ui/krabby_patty.svg" % OUT_ROOT, _krabby_patty_svg())
	_write_svg("%s/ui/bubble.svg" % OUT_ROOT, _bubble_svg())
	_write_manifest(defender_data, enemy_data)
	print("已生成 16 个守卫、12 个敌人和 2 个 UI SVG 资源。")
	quit()

func _make_directory(path: String) -> void:
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(path))

func _write_svg(path: String, content: String) -> void:
	var file := FileAccess.open(path, FileAccess.WRITE)
	if file == null:
		push_error("无法写入资源：%s" % path)
		return
	file.store_string(content)

func _header() -> String:
	return """<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
<defs>
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%">
    <feDropShadow dx="0" dy="7" stdDeviation="4" flood-color="#08293D" flood-opacity=".36"/>
  </filter>
  <linearGradient id="shine" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FFFFFF" stop-opacity=".7"/>
    <stop offset=".45" stop-color="#FFFFFF" stop-opacity=".1"/>
    <stop offset="1" stop-color="#062D46" stop-opacity=".2"/>
  </linearGradient>
</defs>
"""

func _footer() -> String:
	return "</svg>\n"

func _make_portrait(unit_id: String, config: Dictionary, enemy: bool) -> String:
	var color: String = (config["color"] as Color).to_html(false)
	var accent_color: Color = config.get("accent", Color("#FF6C7B"))
	var accent: String = accent_color.to_html(false)
	var body := _enemy_body(unit_id, color) if enemy else _defender_body(unit_id, color, accent)
	return _header() + """
<ellipse cx="80" cy="142" rx="48" ry="10" fill="#08293D" opacity=".22"/>
<g filter="url(#shadow)" stroke="%s" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
%s
</g>
""" % [INK, body] + _footer()

func _eyes(cx: float, cy: float, spacing: float = 16.0, scale_value: float = 1.0) -> String:
	return """
<g stroke="%s" stroke-width="3">
  <ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s"/>
  <ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s"/>
  <circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" stroke="none"/>
  <circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" stroke="none"/>
</g>
""" % [
		INK,
		cx - spacing * 0.5, cy, 8.0 * scale_value, 11.0 * scale_value, WHITE,
		cx + spacing * 0.5, cy, 8.0 * scale_value, 11.0 * scale_value, WHITE,
		cx - spacing * 0.5, cy + 1.0, 3.2 * scale_value, INK,
		cx + spacing * 0.5, cy + 1.0, 3.2 * scale_value, INK,
	]

func _defender_body(unit_id: String, color: String, accent: String) -> String:
	match unit_id:
		"spongebob":
			return """
<path d="M43 35 Q53 27 64 34 Q76 25 87 34 Q101 27 114 36 L111 116 Q98 124 86 117 Q72 126 58 117 Q47 124 40 114 Z" fill="#%s"/>
<circle cx="55" cy="52" r="5" fill="#C19F2D" stroke="none"/>
<circle cx="101" cy="72" r="6" fill="#C19F2D" stroke="none"/>
<circle cx="55" cy="96" r="4" fill="#C19F2D" stroke="none"/>
%s
<path d="M61 80 Q80 96 99 80" fill="none"/>
<rect x="42" y="103" width="69" height="15" rx="3" fill="%s"/>
<path d="M76 105 L84 105 L89 122 L71 122 Z" fill="#E34E4A"/>
<path d="M110 68 Q132 64 135 76" fill="none" stroke="#%s" stroke-width="8"/>
<circle cx="138" cy="77" r="10" fill="#D8FAFF" fill-opacity=".7" stroke="#EFFFFF"/>
""" % [color, _eyes(80, 62, 19, 1.05), WHITE, color]
		"patrick":
			return """
<path d="M80 19 L96 58 L132 62 L104 86 L117 128 L81 105 L45 129 L56 87 L28 62 L65 58 Z" fill="#%s"/>
%s
<path d="M62 84 Q80 95 98 84" fill="none"/>
<path d="M49 103 Q80 116 111 103 L112 129 Q80 143 48 129 Z" fill="#89C95B"/>
<path d="M50 111 Q62 103 73 116 M89 112 Q100 103 110 115" fill="none" stroke="#8751A0"/>
<path d="M109 50 Q126 33 140 43 L136 61 Q122 64 109 50 Z" fill="#9A764A"/>
""" % [color, _eyes(80, 68, 15, 0.9)]
		"squidward":
			return """
<ellipse cx="72" cy="54" rx="34" ry="39" fill="#%s"/>
<path d="M59 83 L53 131 M69 87 L67 135 M80 87 L84 135 M91 82 L101 130" fill="none" stroke="#%s" stroke-width="13"/>
%s
<path d="M77 58 L77 86 Q91 89 95 78" fill="#64ADA6"/>
<path d="M48 103 Q81 94 121 107" fill="none" stroke="#9A6436" stroke-width="8"/>
<circle cx="124" cy="108" r="12" fill="#E5C451"/>
<circle cx="124" cy="108" r="4" fill="#8F6A24" stroke="none"/>
""" % [color, color, _eyes(70, 48, 16, 0.9)]
		"sandy":
			return """
<circle cx="75" cy="61" r="47" fill="#DDFBFF" fill-opacity=".72" stroke="#EFFFFF" stroke-width="7"/>
<circle cx="75" cy="65" r="28" fill="#%s"/>
<ellipse cx="83" cy="71" rx="20" ry="15" fill="#F3D09B"/>
%s
<path d="M50 93 Q75 84 99 95 L105 134 L43 134 Z" fill="%s"/>
<path d="M75 93 L75 130" fill="none" stroke="#7193A1" stroke-width="4"/>
<path d="M111 87 L143 77 L151 91 L117 101 Z" fill="#8B5B31"/>
<path d="M143 77 L152 69 L151 91" fill="#DA6A38"/>
<path d="M70 15 Q80 0 88 16" fill="none" stroke="#F0799B" stroke-width="8"/>
""" % [color, _eyes(78, 59, 15, 0.75), WHITE]
		"krabs":
			return """
<ellipse cx="80" cy="80" rx="37" ry="48" fill="#%s"/>
<path d="M50 68 Q27 45 17 63 Q18 83 44 85 M110 67 Q135 44 144 64 Q142 85 116 85" fill="#%s"/>
<path d="M64 42 L58 17 M96 42 L102 17" fill="none" stroke="#%s" stroke-width="9"/>
<circle cx="57" cy="16" r="10" fill="%s"/>
<circle cx="103" cy="16" r="10" fill="%s"/>
<circle cx="58" cy="16" r="3" fill="%s" stroke="none"/>
<circle cx="102" cy="16" r="3" fill="%s" stroke="none"/>
<path d="M47 87 L113 87 L113 130 Q80 143 47 130 Z" fill="#7994C2"/>
<circle cx="80" cy="108" r="17" fill="#%s"/>
<path d="M84 94 Q70 95 72 105 Q74 112 88 112 Q94 116 87 124 Q76 129 68 120" fill="none" stroke="#9B671A"/>
""" % [color, color, color, WHITE, WHITE, INK, INK, accent]
		"gary":
			return """
<path d="M23 104 Q37 78 70 85 Q90 99 115 103 Q134 107 145 120 Q100 140 42 132 Q20 129 23 104 Z" fill="#%s"/>
<circle cx="88" cy="81" r="32" fill="#%s"/>
<path d="M88 58 Q108 65 106 86 Q101 105 81 103 Q64 99 66 83 Q68 69 82 72 Q94 74 93 86 Q91 94 83 92" fill="none" stroke="#82526C"/>
<path d="M40 99 L34 57 M65 92 L63 51" fill="none" stroke="#%s" stroke-width="7"/>
<circle cx="33" cy="52" r="11" fill="#F2E99E"/>
<circle cx="63" cy="46" r="11" fill="#F2E99E"/>
<circle cx="34" cy="52" r="4" fill="#B8303A" stroke="none"/>
<circle cx="63" cy="46" r="4" fill="#B8303A" stroke="none"/>
<path d="M16 136 Q80 126 150 139" fill="none" stroke="#70E4BA" stroke-width="8" opacity=".65"/>
""" % [color, accent, color]
		"puff":
			return """
<circle cx="80" cy="79" r="50" fill="#%s"/>
<path d="M80 15 L85 31 M118 28 L108 42 M143 61 L127 67 M145 105 L128 98 M113 137 L105 121 M47 137 L55 120 M16 106 L33 99 M18 58 L35 66 M45 27 L55 43" fill="none" stroke="#%s" stroke-width="7"/>
%s
<path d="M61 94 Q80 104 99 94" fill="none"/>
<path d="M52 33 Q81 15 109 35 L103 49 Q80 39 57 49 Z" fill="#4786A0"/>
<circle cx="80" cy="33" r="6" fill="#F5D14F"/>
""" % [color, color, _eyes(80, 69, 19, 0.95)]
		"pearl":
			return """
<path d="M35 53 Q52 24 96 32 Q126 37 132 75 Q138 116 105 133 Q62 147 34 116 Q17 88 35 53 Z" fill="#%s"/>
<path d="M98 31 Q116 13 130 26 Q119 38 101 39" fill="#%s"/>
%s
<path d="M62 86 Q83 99 106 83" fill="none"/>
<path d="M37 103 Q79 85 126 106 L112 137 L52 139 Z" fill="#%s"/>
<circle cx="128" cy="94" r="14" fill="#6B7189"/>
<path d="M115 95 L83 112" fill="none" stroke="#6B7189" stroke-width="8"/>
""" % [color, accent, _eyes(79, 66, 20, 1.0), accent]
		"karen":
			return """
<rect x="30" y="32" width="101" height="88" rx="15" fill="#%s"/>
<rect x="42" y="44" width="77" height="57" rx="8" fill="#152E4A"/>
<path d="M48 76 L59 76 L64 62 L72 88 L80 69 L88 78 L95 55 L108 76" fill="none" stroke="#%s" stroke-width="5"/>
<circle cx="80" cy="112" r="7" fill="#%s"/>
<path d="M80 31 L80 14 L104 8" fill="none" stroke="#%s" stroke-width="6"/>
<circle cx="107" cy="8" r="6" fill="#%s"/>
<path d="M48 131 L112 131 M62 119 L57 131 M98 119 L103 131" fill="none" stroke="#%s" stroke-width="8"/>
""" % [color, accent, accent, color, accent, color]
		"jellyfish":
			return """
<path d="M31 77 Q31 29 80 24 Q129 29 129 77 Q103 91 80 77 Q55 92 31 77 Z" fill="#%s" fill-opacity=".88"/>
<path d="M43 79 Q36 105 51 131 M64 82 Q57 112 69 140 M88 82 Q99 108 90 137 M111 78 Q126 107 112 133" fill="none" stroke="#%s" stroke-width="8"/>
<circle cx="62" cy="57" r="5" fill="%s" stroke="none"/>
<circle cx="96" cy="57" r="5" fill="%s" stroke="none"/>
<path d="M53 39 Q80 25 108 42" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="6"/>
<path d="M46 108 L66 98 L80 118 L100 96 L119 108" fill="none" stroke="#B8FBFF" stroke-width="4"/>
""" % [color, color, INK, INK]
		"larry":
			return """
<path d="M58 47 Q80 28 102 47 L112 111 Q80 137 48 111 Z" fill="#%s"/>
<path d="M53 61 Q24 38 12 61 Q13 86 47 83 M107 61 Q136 38 148 61 Q147 86 113 83" fill="#%s"/>
%s
<path d="M61 89 Q80 100 99 89" fill="none"/>
<path d="M43 107 Q80 95 117 108 L108 139 L51 139 Z" fill="#F3A55E"/>
<path d="M57 118 L103 118" stroke="#C54A3B" stroke-width="6"/>
""" % [color, color, _eyes(80, 62, 18, 0.9)]
		"grill":
			return """
<rect x="30" y="45" width="100" height="80" rx="12" fill="#%s"/>
<rect x="40" y="56" width="80" height="36" rx="5" fill="#263A47"/>
<path d="M48 62 L48 86 M62 62 L62 86 M76 62 L76 86 M90 62 L90 86 M104 62 L104 86 M116 62 L116 86" stroke="#D9E1E4" stroke-width="4"/>
<path d="M49 114 L42 139 M111 114 L118 139" fill="none" stroke="#%s" stroke-width="8"/>
<path d="M55 56 Q50 39 62 29 Q69 45 77 31 Q85 45 96 27 Q107 39 103 56 Z" fill="#%s" stroke="#FFDF56"/>
<circle cx="80" cy="107" r="10" fill="#%s"/>
""" % [color, color, accent, accent]
		"spongebob_karate":
			return _defender_body("spongebob", color, accent) + """
<path d="M39 47 Q80 34 118 47" fill="none" stroke="#D93C42" stroke-width="9"/>
<path d="M113 44 L144 26 L127 55" fill="#D93C42"/>
<path d="M34 92 L13 75 M116 92 L145 74" fill="none" stroke="#%s" stroke-width="10"/>
""" % color
		"spongebob_jelly":
			return _defender_body("spongebob", color, accent) + """
<circle cx="125" cy="70" r="28" fill="#F58AC8" fill-opacity=".28" stroke="#F58AC8" stroke-width="5"/>
<path d="M105 92 L145 49 M106 50 L145 92 M104 70 L149 70" fill="none" stroke="#EFFFFF" stroke-width="3"/>
<path d="M118 96 L139 122" fill="none" stroke="#7D5435" stroke-width="7"/>
"""
		"sandy_lasso":
			return _defender_body("sandy", color, accent) + """
<path d="M31 34 Q60 5 99 18 Q139 30 138 69 Q136 103 109 113" fill="none" stroke="#D8A451" stroke-width="7"/>
<path d="M99 18 Q122 4 139 16" fill="none" stroke="#D8A451" stroke-width="7"/>
<path d="M45 38 L76 18 L106 39" fill="#9B6338"/>
"""
		"squidward_conductor":
			return _defender_body("squidward", color, accent) + """
<path d="M31 98 L10 51" fill="none" stroke="#F3E6C6" stroke-width="5"/>
<path d="M25 87 Q13 75 6 64" fill="none" stroke="#D7AE54" stroke-width="4"/>
<path d="M106 35 Q119 19 132 35 M117 48 Q132 31 145 48" fill="none" stroke="#F0D76B" stroke-width="5"/>
"""
	return ""

func _enemy_body(unit_id: String, color: String) -> String:
	match unit_id:
		"anchovy":
			return """
<path d="M28 81 Q50 39 102 48 Q127 53 139 80 Q126 108 101 113 Q51 120 28 81 Z" fill="#%s"/>
<path d="M29 81 L7 58 L9 105 Z" fill="#%s"/>
<path d="M68 49 L82 29 L96 51 M67 113 L83 132 L98 111" fill="#%s"/>
%s
<path d="M93 93 Q108 84 121 94" fill="none"/>
""" % [color, color, color, _eyes(103, 69, 18, 0.75)]
		"bucket_anchovy":
			return """
<path d="M25 88 Q48 46 105 55 Q130 60 141 87 Q128 116 100 121 Q49 125 25 88 Z" fill="#%s"/>
<path d="M27 88 L5 64 L8 111 Z" fill="#%s"/>
<path d="M73 58 L65 13 L121 13 L114 63 Z" fill="#83949A"/>
<path d="M62 14 L124 14 M69 28 L119 28" fill="none" stroke="#D5E0E3" stroke-width="5"/>
%s
<path d="M98 99 Q112 90 126 101" fill="none"/>
""" % [color, color, _eyes(107, 78, 17, 0.72)]
		"speedy_anchovy":
			return """
<path d="M35 83 Q57 57 112 66 L144 81 Q114 101 63 101 Q43 97 35 83 Z" fill="#%s"/>
<path d="M36 83 L8 63 L15 106 Z" fill="#%s"/>
<path d="M74 65 L93 39 L106 68" fill="#%s"/>
%s
<path d="M110 90 L130 86" stroke="#EFFFFF" stroke-width="4"/>
<path d="M24 122 L67 115 M12 137 L58 130" stroke="#B8FAEF" stroke-width="5" opacity=".7"/>
""" % [color, color, color, _eyes(113, 77, 15, 0.62)]
		"puffer_bandit":
			return """
<circle cx="82" cy="82" r="51" fill="#%s"/>
<path d="M80 8 L84 29 M121 19 L111 39 M149 55 L128 63 M150 106 L129 99 M120 143 L109 124 M46 143 L55 122 M14 108 L35 99 M14 55 L36 64 M47 19 L56 39" fill="none" stroke="#%s" stroke-width="8"/>
%s
<path d="M53 49 L73 57 M111 49 L91 57" fill="none" stroke="#673A37" stroke-width="7"/>
<path d="M62 105 Q82 92 104 105" fill="none"/>
""" % [color, color, _eyes(82, 72, 23, 0.85)]
		"shell_crab":
			return """
<circle cx="87" cy="76" r="54" fill="#E8B68B"/>
<path d="M87 35 Q127 41 129 79 Q126 113 89 123 Q58 120 47 96 Q39 71 57 54 Q72 39 91 45 Q108 51 108 70 Q106 88 88 91 Q73 91 69 79 Q67 67 79 62" fill="none" stroke="#A4624F" stroke-width="8"/>
<path d="M51 99 Q31 91 18 112 M116 104 Q137 94 147 116" fill="none" stroke="#%s" stroke-width="13"/>
<path d="M38 109 L25 135 M55 115 L48 143 M120 111 L134 139" fill="none" stroke="#%s" stroke-width="8"/>
%s
""" % [color, color, _eyes(81, 72, 21, 0.72)]
		"urchin_roller":
			return """
<circle cx="80" cy="80" r="46" fill="#%s"/>
<path d="M80 5 L85 34 M124 16 L108 42 M151 54 L123 65 M153 104 L124 96 M122 144 L106 118 M78 155 L80 126 M35 143 L53 117 M7 105 L36 96 M8 54 L37 65 M36 16 L54 43" fill="none" stroke="#%s" stroke-width="10"/>
%s
<path d="M58 102 Q80 86 103 103" fill="none"/>
""" % [color, color, _eyes(80, 72, 22, 0.8)]
		"bubble_jelly":
			return """
<circle cx="80" cy="79" r="66" fill="#BDF8FF" fill-opacity=".22" stroke="#EFFFFF" stroke-width="6"/>
<path d="M38 82 Q39 43 80 39 Q121 43 122 82 Q101 94 80 82 Q59 95 38 82 Z" fill="#%s" fill-opacity=".8"/>
<path d="M51 85 Q44 112 58 138 M73 87 Q68 117 78 145 M95 87 Q107 114 98 142 M113 84 Q129 112 116 137" fill="none" stroke="#%s" stroke-width="7"/>
<circle cx="66" cy="65" r="5" fill="#D34052" stroke="none"/>
<circle cx="95" cy="65" r="5" fill="#D34052" stroke="none"/>
""" % [color, color]
		"ghost_anchovy":
			return """
<path d="M22 84 Q47 36 105 47 Q134 54 145 83 Q129 115 99 121 Q48 126 22 84 Z" fill="#%s" fill-opacity=".62"/>
<path d="M25 84 L5 58 L8 112 Z" fill="#%s" fill-opacity=".58"/>
<path d="M60 50 Q80 26 101 50" fill="none" stroke="#C8FFF0" stroke-width="6"/>
%s
<path d="M96 99 Q112 87 129 101" fill="none"/>
""" % [color, color, _eyes(107, 72, 20, 0.72)]
		"eel_raider":
			return """
<path d="M17 100 Q43 31 93 51 Q131 67 104 96 Q80 120 57 97 Q43 82 58 70 Q74 59 91 70" fill="none" stroke="#%s" stroke-width="25"/>
<path d="M20 101 L5 81 L7 120 Z" fill="#%s"/>
<ellipse cx="101" cy="77" rx="32" ry="24" fill="#%s"/>
%s
<path d="M119 91 L147 110" stroke="#A7F8FF" stroke-width="7"/>
""" % [color, color, color, _eyes(111, 69, 15, 0.62)]
		"balloon_puffer":
			return """
<circle cx="80" cy="65" r="55" fill="#%s"/>
<path d="M80 4 L84 21 M121 18 L109 34 M149 54 L130 60 M145 100 L127 93 M40 17 L53 35 M12 55 L32 62 M15 101 L34 93" fill="none" stroke="#%s" stroke-width="8"/>
%s
<path d="M58 88 Q80 75 103 89" fill="none"/>
<path d="M80 120 Q69 133 80 147 Q91 133 80 120 Z" fill="#E8B34E"/>
""" % [color, color, _eyes(80, 59, 23, 0.82)]
		"shark_ball":
			return """
<circle cx="81" cy="82" r="55" fill="#%s"/>
<path d="M79 29 L104 5 L111 40" fill="#%s"/>
<path d="M30 81 L6 59 L9 108 Z" fill="#%s"/>
<path d="M45 62 L66 72 M117 61 L96 72" fill="none" stroke="#E84B55" stroke-width="7"/>
<path d="M48 102 Q81 80 115 102 Q82 132 48 102 Z" fill="#F7F0DD"/>
<path d="M61 99 L67 111 L75 95 L83 111 L91 95 L99 110" fill="none" stroke="#263A47" stroke-width="4"/>
""" % [color, color, color]
		"anchovy_king":
			return """
<circle cx="80" cy="86" r="61" fill="#%s"/>
<path d="M32 86 L5 57 L8 116 Z" fill="#%s"/>
<path d="M42 35 L53 5 L76 29 L99 5 L118 38 Z" fill="#F4CF4B"/>
<circle cx="52" cy="11" r="7" fill="#E9555E"/>
<circle cx="99" cy="11" r="7" fill="#5FD8DF"/>
%s
<path d="M49 107 Q80 83 113 107" fill="none" stroke="#592F31" stroke-width="7"/>
<path d="M45 122 Q80 144 119 120" fill="none" stroke="#E7C458" stroke-width="7"/>
""" % [color, color, _eyes(82, 70, 27, 0.95)]
		"plankton_scout":
			return """
<ellipse cx="80" cy="108" rx="48" ry="24" fill="#647E99"/>
<path d="M34 102 L16 91 M126 102 L144 91" fill="none" stroke="#B9DDF1" stroke-width="6"/>
<ellipse cx="80" cy="70" rx="19" ry="39" fill="#%s"/>
<ellipse cx="80" cy="67" rx="11" ry="16" fill="#EEF6A4"/>
<circle cx="80" cy="68" r="5" fill="#D33A45" stroke="none"/>
<path d="M73 33 L61 13 M87 33 L99 13" fill="none" stroke="#%s" stroke-width="5"/>
<path d="M68 90 Q80 82 92 90" fill="none"/>
""" % [color, color]
		"sponge_robot":
			return """
<rect x="37" y="32" width="86" height="96" rx="8" fill="#%s"/>
<rect x="47" y="45" width="66" height="37" rx="4" fill="#273947"/>
<circle cx="64" cy="63" r="8" fill="#F04A4D"/>
<circle cx="96" cy="63" r="8" fill="#F04A4D"/>
<path d="M61 98 L99 98 M48 127 L38 146 M112 127 L122 146 M37 75 L15 99 M123 75 L145 99" fill="none" stroke="#8F999E" stroke-width="9"/>
<path d="M80 32 L80 15 L94 8" fill="none" stroke="#8F999E" stroke-width="5"/>
<circle cx="97" cy="8" r="6" fill="#F04A4D"/>
""" % color
		"bubble_bass":
			return """
<path d="M26 82 Q33 32 86 26 Q134 28 143 77 Q145 126 99 141 Q44 145 25 105 Z" fill="#%s"/>
<ellipse cx="93" cy="88" rx="34" ry="39" fill="#B6D284"/>
%s
<ellipse cx="93" cy="103" rx="23" ry="15" fill="#A94855"/>
<path d="M18 83 Q16 38 80 18 Q143 34 148 84 Q143 139 80 151 Q24 139 18 83 Z" fill="none" stroke="#95E9FB" stroke-width="7" opacity=".8"/>
""" % [color, _eyes(82, 64, 23, 1.05)]
		"flying_dutchman":
			return """
<path d="M33 124 Q19 65 43 38 Q80 5 117 38 Q141 65 127 124 L108 108 L92 134 L77 112 L59 136 L48 109 Z" fill="#%s" fill-opacity=".85"/>
%s
<path d="M61 84 Q80 71 100 85" fill="none"/>
<path d="M38 41 L80 11 L124 42 L102 51 L80 40 L57 52 Z" fill="#71432D"/>
<circle cx="80" cy="17" r="9" fill="#E5C262"/>
""" % [color, _eyes(80, 62, 24, 1.0)]
		"dirty_bubble":
			return """
<circle cx="80" cy="79" r="61" fill="#%s" fill-opacity=".84"/>
<circle cx="58" cy="55" r="17" fill="#FFFFFF" fill-opacity=".18" stroke="none"/>
<circle cx="110" cy="103" r="12" fill="#30283C" opacity=".35" stroke="none"/>
<path d="M45 61 L69 68 M115 61 L91 68" fill="none" stroke="#2E2639" stroke-width="8"/>
<circle cx="65" cy="74" r="6" fill="#E85A62" stroke="none"/>
<circle cx="95" cy="74" r="6" fill="#E85A62" stroke="none"/>
<path d="M54 107 Q80 88 107 107" fill="none"/>
""" % color
		"man_ray":
			return """
<path d="M80 18 L135 68 L115 92 L108 138 L80 119 L52 138 L45 92 L25 68 Z" fill="#%s"/>
<path d="M48 63 Q80 34 112 63 L103 82 L57 82 Z" fill="#26385F"/>
<path d="M57 66 L72 71 M103 66 L88 71" fill="none" stroke="#E64C54" stroke-width="7"/>
<path d="M45 95 L18 116 M115 95 L143 116" fill="none" stroke="#%s" stroke-width="13"/>
<circle cx="129" cy="111" r="13" fill="#7AF2D0"/>
""" % [color, color]
		"dennis":
			return """
<circle cx="80" cy="113" r="38" fill="#303943"/>
<circle cx="80" cy="113" r="19" fill="#7F8A91"/>
<path d="M43 98 Q39 45 80 26 Q122 45 117 98 Q80 117 43 98 Z" fill="#%s"/>
<path d="M55 68 L72 75 M105 68 L88 75" fill="none" stroke="#E24E50" stroke-width="7"/>
<path d="M59 89 Q80 78 101 89" fill="none"/>
<path d="M80 27 L80 8 M69 17 L91 17" fill="none" stroke="#D5DFE3" stroke-width="6"/>
<path d="M38 107 L16 95 M122 107 L145 93" fill="none" stroke="#59616B" stroke-width="8"/>
""" % color
		"jelly_swarm":
			return """
<g fill="#%s">
  <path d="M12 76 Q14 42 43 41 Q72 43 72 76 Q57 87 43 76 Q28 87 12 76 Z"/>
  <path d="M58 55 Q60 18 91 18 Q124 20 124 55 Q108 66 91 55 Q75 67 58 55 Z"/>
  <path d="M88 111 Q90 77 119 77 Q149 79 149 111 Q134 122 119 111 Q103 123 88 111 Z"/>
</g>
<g fill="none" stroke="#%s" stroke-width="6">
  <path d="M25 77 L20 105 M43 79 L44 111 M59 76 L69 102"/>
  <path d="M73 56 L68 82 M91 57 L91 88 M109 55 L119 81"/>
  <path d="M101 111 L97 139 M119 112 L120 144 M136 109 L145 135"/>
</g>
<circle cx="43" cy="61" r="4" fill="#E64D59" stroke="none"/>
<circle cx="91" cy="39" r="4" fill="#E64D59" stroke="none"/>
<circle cx="119" cy="96" r="4" fill="#E64D59" stroke="none"/>
""" % [color, color]
	return ""

func _krabby_patty_svg() -> String:
	return _header() + """
<ellipse cx="80" cy="142" rx="54" ry="10" fill="#08293D" opacity=".24"/>
<g filter="url(#shadow)" stroke="%s" stroke-width="6" stroke-linejoin="round">
  <path d="M27 73 Q31 30 80 25 Q129 30 133 73 Z" fill="#F2B84A"/>
  <path d="M25 75 Q80 64 135 75 L130 91 Q80 101 30 91 Z" fill="#65B64D"/>
  <path d="M30 88 L130 88 L124 105 L36 105 Z" fill="#E84F43"/>
  <path d="M33 103 Q80 92 127 103 L119 120 Q80 132 41 120 Z" fill="#6B3827"/>
  <path d="M38 119 Q80 111 122 119 Q118 139 80 142 Q42 139 38 119 Z" fill="#E6A33E"/>
</g>
<g fill="#FFF0A4" stroke="none">
  <ellipse cx="55" cy="45" rx="4" ry="2"/>
  <ellipse cx="75" cy="37" rx="4" ry="2"/>
  <ellipse cx="96" cy="44" rx="4" ry="2"/>
  <ellipse cx="111" cy="57" rx="4" ry="2"/>
  <ellipse cx="43" cy="59" rx="4" ry="2"/>
</g>
<path d="M44 94 L61 86 L77 96 L94 86 L116 95" fill="none" stroke="#FFD84A" stroke-width="7"/>
""" % INK + _footer()

func _bubble_svg() -> String:
	return _header() + """
<circle cx="80" cy="80" r="57" fill="#BDF8FF" fill-opacity=".26" stroke="#E8FFFF" stroke-width="7" filter="url(#shadow)"/>
<path d="M43 63 Q52 34 82 31" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity=".82"/>
<circle cx="52" cy="104" r="9" fill="#FFFFFF" opacity=".42" stroke="none"/>
""" + _footer()

func _write_manifest(defenders: Dictionary, enemies: Dictionary) -> void:
	var manifest := {
		"format": "SVG 160x160",
		"generated_by": "godot/tools/generate_art_assets.gd",
		"defenders": [],
		"enemies": [],
		"ui": ["krabby_patty.svg", "bubble.svg"],
	}
	for defender_id in GameDataScript.DEFENDER_ORDER:
		manifest["defenders"].append({
			"id": defender_id,
			"name": defenders[defender_id]["name"],
			"path": defenders[defender_id]["portrait"],
		})
	for enemy_id in GameDataScript.ENEMY_ORDER:
		manifest["enemies"].append({
			"id": enemy_id,
			"name": enemies[enemy_id]["name"],
			"path": enemies[enemy_id]["portrait"],
		})
	var file := FileAccess.open("%s/manifest.json" % OUT_ROOT, FileAccess.WRITE)
	if file != null:
		file.store_string(JSON.stringify(manifest, "\t", false))
