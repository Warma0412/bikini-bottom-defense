class_name BikiniCampaignData
extends RefCounted

const STARTER_DEFENDER := "spongebob"

const LEVELS := [
	{
		"id": 1,
		"name": "初到沙滩",
		"chapter": "浅海教学",
		"subtitle": "第一条防线",
		"intro": "先守住中央线路。移动鼠标经过美味蟹堡即可收集。",
		"tip": "海绵宝宝会自动攻击本行最前方的敌人。",
		"active_rows": [2],
		"enemy_pool": ["anchovy"],
		"enemy_count": 6,
		"duration": 46.0,
		"initial_resources": 200,
		"reward_defender": "krabs",
		"new_enemy": "anchovy",
	},
	{
		"id": 2,
		"name": "蟹堡补给",
		"chapter": "浅海教学",
		"subtitle": "三路展开",
		"intro": "战场扩展为三路。蟹老板能持续生产美味蟹堡。",
		"tip": "先建立经济，再补充每条线路的火力。",
		"active_rows": [1, 2, 3],
		"enemy_pool": ["anchovy"],
		"enemy_count": 10,
		"duration": 58.0,
		"initial_resources": 225,
		"reward_defender": "patrick",
		"new_enemy": "",
	},
	{
		"id": 3,
		"name": "铁桶咸鱼",
		"chapter": "浅海教学",
		"subtitle": "第一次重甲",
		"intro": "铁桶咸鱼拥有额外护盾，需要集中火力。",
		"tip": "派大星可以拖住重甲敌人，为后排争取时间。",
		"active_rows": [1, 2, 3],
		"enemy_pool": ["anchovy", "bucket_anchovy"],
		"enemy_count": 13,
		"duration": 68.0,
		"initial_resources": 250,
		"reward_defender": "squidward",
		"new_enemy": "bucket_anchovy",
	},
	{
		"id": 4,
		"name": "五路警报",
		"chapter": "浅海教学",
		"subtitle": "完整战场",
		"intro": "五条沙滩防线全部开放，快速咸鱼开始突袭。",
		"tip": "观察敌人出现的线路，不要平均浪费资源。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": ["anchovy", "bucket_anchovy", "speedy_anchovy"],
		"enemy_count": 16,
		"duration": 78.0,
		"initial_resources": 275,
		"reward_defender": "gary",
		"new_enemy": "speedy_anchovy",
	},
	{
		"id": 5,
		"name": "水母节拍",
		"chapter": "水母田",
		"subtitle": "快速潮汐",
		"intro": "透明泡泡水母随潮水成群出现，这是第一场节奏关。",
		"tip": "减速与穿透攻击比单点火力更有效。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": ["anchovy", "speedy_anchovy", "bubble_jelly"],
		"enemy_count": 20,
		"duration": 76.0,
		"initial_resources": 325,
		"reward_defender": "sandy",
		"new_enemy": "bubble_jelly",
		"special": "rush",
	},
	{
		"id": 6,
		"name": "河豚巡逻",
		"chapter": "水母田",
		"subtitle": "圆滚滚的麻烦",
		"intro": "气鼓鼓河豚生命更高，会缓慢压向防线。",
		"tip": "珊迪的范围火箭适合打击聚集目标。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": ["anchovy", "bucket_anchovy", "puffer_bandit"],
		"enemy_count": 20,
		"duration": 86.0,
		"initial_resources": 325,
		"reward_defender": "spongebob_karate",
		"new_enemy": "puffer_bandit",
	},
	{
		"id": 7,
		"name": "贝壳堡垒",
		"chapter": "水母田",
		"subtitle": "侧壳重装",
		"intro": "寄居蟹会顶着圆形贝壳推进，护甲极厚。",
		"tip": "空手道海绵宝宝适合处理已经靠近的重甲敌人。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": ["anchovy", "puffer_bandit", "shell_crab"],
		"enemy_count": 22,
		"duration": 92.0,
		"initial_resources": 350,
		"reward_defender": "puff",
		"new_enemy": "shell_crab",
	},
	{
		"id": 8,
		"name": "海胆圆阵",
		"chapter": "水母田",
		"subtitle": "带刺滚动",
		"intro": "圆形海胆会高速滚动，第一次接敌时造成额外压力。",
		"tip": "击退能打断海胆的冲锋节奏。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": ["speedy_anchovy", "shell_crab", "urchin_roller"],
		"enemy_count": 23,
		"duration": 94.0,
		"initial_resources": 375,
		"reward_defender": "pearl",
		"new_enemy": "urchin_roller",
	},
	{
		"id": 9,
		"name": "幽光鱼群",
		"chapter": "深海暗流",
		"subtitle": "跨路游荡",
		"intro": "幽光咸鱼会在中途换行，不能只看初始线路。",
		"tip": "珍珍的宽幅声浪能同时清理一整排小鱼。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": ["anchovy", "bubble_jelly", "ghost_anchovy"],
		"enemy_count": 25,
		"duration": 100.0,
		"initial_resources": 375,
		"reward_defender": "karen",
		"new_enemy": "ghost_anchovy",
	},
	{
		"id": 10,
		"name": "特别配送",
		"chapter": "深海暗流",
		"subtitle": "资源丰收战",
		"intro": "潮水带来大量美味蟹堡，也带来更密集的混合鱼群。",
		"tip": "利用充足资源尝试不同阵容组合。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": ["anchovy", "bucket_anchovy", "puffer_bandit", "bubble_jelly"],
		"enemy_count": 30,
		"duration": 102.0,
		"initial_resources": 500,
		"reward_defender": "jellyfish",
		"new_enemy": "",
		"special": "bounty",
	},
	{
		"id": 11,
		"name": "电鳗伏击",
		"chapter": "深海暗流",
		"subtitle": "远程威胁",
		"intro": "电鳗会停在远处放电，优先打击最前方守卫。",
		"tip": "凯伦的链式激光可以快速处理同排护卫。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": ["anchovy", "urchin_roller", "eel_raider"],
		"enemy_count": 26,
		"duration": 108.0,
		"initial_resources": 400,
		"reward_defender": "larry",
		"new_enemy": "eel_raider",
	},
	{
		"id": 12,
		"name": "泡泡鲀群",
		"chapter": "深海暗流",
		"subtitle": "漂浮入侵",
		"intro": "泡泡鲀能绕过地面阻挡，直冲蟹堡王。",
		"tip": "电光水母可以跨行追击漂浮目标。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": ["speedy_anchovy", "bubble_jelly", "balloon_puffer", "eel_raider"],
		"enemy_count": 29,
		"duration": 112.0,
		"initial_resources": 425,
		"reward_defender": "grill",
		"new_enemy": "balloon_puffer",
	},
	{
		"id": 13,
		"name": "深海猎手",
		"chapter": "咸鱼王宫",
		"subtitle": "高速冲锋",
		"intro": "鲨鱼球会在首次接敌前高速冲锋。",
		"tip": "蟹堡烤炉能在近距离持续灼烧聚集敌人。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": ["bucket_anchovy", "shell_crab", "shark_ball"],
		"enemy_count": 30,
		"duration": 116.0,
		"initial_resources": 450,
		"reward_defender": "spongebob_jelly",
		"new_enemy": "shark_ball",
	},
	{
		"id": 14,
		"name": "圆潮围攻",
		"chapter": "咸鱼王宫",
		"subtitle": "全种类混战",
		"intro": "所有圆形海怪和小咸鱼组成三次大潮。",
		"tip": "用控制拖延前排，再依靠范围攻击清场。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": [
			"anchovy", "speedy_anchovy", "puffer_bandit", "shell_crab",
			"urchin_roller", "ghost_anchovy", "balloon_puffer",
		],
		"enemy_count": 36,
		"duration": 124.0,
		"initial_resources": 475,
		"reward_defender": "sandy_lasso",
		"new_enemy": "",
	},
	{
		"id": 15,
		"name": "咸鱼王决战",
		"chapter": "咸鱼王宫",
		"subtitle": "最终关卡",
		"intro": "巨大的咸鱼王将在最终潮亲自进攻。",
		"tip": "经济、阻挡、控制和范围输出缺一不可。",
		"active_rows": [0, 1, 2, 3, 4],
		"enemy_pool": [
			"anchovy", "bucket_anchovy", "speedy_anchovy", "puffer_bandit",
			"shell_crab", "urchin_roller", "ghost_anchovy", "eel_raider",
			"balloon_puffer", "shark_ball", "anchovy_king",
		],
		"enemy_count": 42,
		"duration": 138.0,
		"initial_resources": 500,
		"reward_defender": "squidward_conductor",
		"new_enemy": "anchovy_king",
		"special": "boss",
	},
]

static func level(level_id: int) -> Dictionary:
	if level_id < 1 or level_id > LEVELS.size():
		return LEVELS[0].duplicate(true)
	return LEVELS[level_id - 1].duplicate(true)

static func reward_order() -> Array[String]:
	var result: Array[String] = []
	for item in LEVELS:
		result.append(str(item["reward_defender"]))
	return result

static func build_wave_events(level_id: int) -> Array:
	var config := level(level_id)
	var pool: Array = config["enemy_pool"]
	var rows: Array = config["active_rows"]
	var count := int(config["enemy_count"])
	var duration := float(config["duration"])
	var events: Array = []
	var start_time := 6.0
	var interval := (duration - 14.0) / float(maxi(1, count - 1))
	for index in range(count):
		var kind := str(pool[(index * 3 + index / 4) % pool.size()])
		if str(config.get("special", "")) == "boss" and index == count - 1:
			kind = "anchovy_king"
		var time_offset := float(index) * interval
		if str(config.get("special", "")) == "rush":
			time_offset *= 0.84
		events.append({
			"time": start_time + time_offset,
			"kind": kind,
			"row": int(rows[(index * 2 + level_id) % rows.size()]),
		})
	return events

static func wave_info(level_id: int, elapsed: float) -> Dictionary:
	var config := level(level_id)
	var duration := float(config["duration"])
	var ratio := clampf(elapsed / duration, 0.0, 1.0)
	if ratio < 0.36:
		return {"index": 0, "label": "第一潮 · 试探", "progress": ratio / 0.36}
	if ratio < 0.73:
		return {"index": 1, "label": "第二潮 · 增援", "progress": (ratio - 0.36) / 0.37}
	return {"index": 2, "label": "最终潮 · 全面进攻", "progress": (ratio - 0.73) / 0.27}

static func all_enemy_ids() -> Array[String]:
	var result: Array[String] = []
	for item in LEVELS:
		for enemy_id in item["enemy_pool"]:
			if str(enemy_id) not in result:
				result.append(str(enemy_id))
	return result
