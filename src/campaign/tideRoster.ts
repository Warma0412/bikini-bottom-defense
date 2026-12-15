import type { DefenderConfig, EnemyConfig } from './types'

// These alternate outfits share a character, with independent cooldowns.
export const RECRUITS:DefenderConfig[]=[
  {id:'patrick_snow',name:'雪球派大星',family:'patrick-snow',title:'打雪仗',icon:'❄️',cost:125,health:320,damage:48,interval:2.2,cooldown:6,ability:'bounce',color:0xff938d,accent:0x9ce3fd,description:'雪球砸中同路敌人，还能弹向附近两人。每次弹跳保留 75% 伤害。'},
  {id:'gary_race',name:'竞速小蜗',family:'gary-race',title:'黏液赛道',icon:'🏁',cost:75,health:440,damage:26,interval:3.2,cooldown:6,ability:'root',color:0xfa98ac,accent:0x74dcd2,description:'黏液粘住前方两格内的地面来敌 2 秒，能把钻地的痞老板黏出沙面。'},
  {id:'pearl_cheer',name:'啦啦队珍珍',family:'pearl-cheer',title:'全队加油',icon:'🎀',cost:125,health:320,damage:0,healing:42,interval:5,cooldown:9,ability:'chorus',color:0xf890b6,accent:0xff9dbd,description:'每 5 秒挥动花球，为同一路的伙伴各恢复 42 点生命。'},
  {id:'sandy_karate',name:'空手道珊迪',family:'sandy-karate',title:'空手道反击',icon:'🥋',cost:100,health:780,damage:54,interval:1,cooldown:9,ability:'thorns',color:0xbb8045,accent:0x95cf5b,description:'每次受到近战攻击都会反击，造成 54 点伤害。连丹尼斯的大靴子也跳不过她。'},
  {id:'patrick_band',name:'鼓手派大星',family:'patrick-band',title:'超级鼓点',icon:'🥁',cost:175,health:370,damage:46,interval:4,cooldown:9,ability:'shock',color:0xff9197,accent:0xfeb446,description:'每 4 秒敲响小鼓，震晕附近两格内的来敌 1 秒。空中的水母也会中招。'},
  {id:'krabs_coin',name:'金币蟹老板',family:'krabs-coin',title:'一掷千金',icon:'🪙',cost:200,health:270,damage:104,interval:3.8,cooldown:9,ability:'prism',color:0xea4334,accent:0xffc52f,description:'瞄准同路带盾的目标。金币先打掉 210 点护盾，再造成 104 点伤害。'}
]

export const RAIDERS:EnemyConfig[]=[
  {id:'dennis',name:'丹尼斯',title:'大靴飞跃',family:'dennis',icon:'🥾',health:205,shield:0,speed:.44,damage:28,interval:.92,reward:25,movement:'straight',color:0x47734e,description:'抬腿跃过第一位伙伴。空手道珊迪能把他拦住，也可以在后面再放一位伙伴。'},
  {id:'karen_mobile',name:'凯伦',title:'海之霸指令',family:'karen',icon:'🖥️',health:345,shield:65,speed:.23,damage:24,interval:1.2,reward:50,movement:'straight',color:0x5699ae,description:'痞老板的电脑妻子。每 5 秒为附近队友提速 50%，持续 3 秒。用章鱼哥的音符穿过前排。'},
  {id:'jelly_swarm',name:'水母群',title:'水母果冻',family:'jelly-swarm',icon:'🪼',health:205,shield:0,speed:.28,damage:0,interval:1,reward:50,movement:'flying',color:0xf7a0be,description:'飞过地面伙伴，每 4 秒用果冻为附近来敌各恢复 45 点生命。鼓手派大星能震晕它们。'},
  {id:'plankton_family',name:'痞老板家族',title:'亲戚总动员',family:'plankton-family',icon:'👥',health:255,shield:0,speed:.29,damage:28,interval:1,reward:50,movement:'straight',color:0x62af88,description:'队伍被打散后，两位亲戚会分头前进。雪球派大星可以一次打中好几位。'},
  {id:'plankton',name:'痞老板',title:'地道偷袭',family:'plankton',icon:'🕳️',health:245,shield:0,speed:.37,damage:38,interval:1.1,reward:50,movement:'straight',color:0x5fb199,description:'躲在沙子里偷偷前进，到左起第四列钻出。竞速小蜗能提前把他黏出来。'},
  {id:'plankton_cousin',name:'痞老板的亲戚',title:'分头行动',family:'plankton-cousin',icon:'🦠',health:74,shield:0,speed:.47,damage:12,interval:.8,reward:0,movement:'straight',color:0x7faf6b,description:'混在痞老板的家族里，分散后跑得飞快。留意隔壁那一路！'}
]
