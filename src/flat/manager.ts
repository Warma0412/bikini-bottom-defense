import { paint, type Pen } from './extra'
import { bandage, rip, sweat, type Wear } from './wear'

// Mr Krabs and Larry have quite different silhouettes. Start at the feet so
// that a shrug, a blink or a thrown coin never changes the contact point.
export function manager(g:Pen,t:number,act:number,hurt:number,coin:boolean,wear:Wear=0) {
  const {p,o,line}=paint(g)
  const red='#ef3627', shadow='#bc251c', dark='#301b19', navy='#222238'
  const shirt='#b5e3fc', pants='#a0b0df'
  const beat=Math.sin(t*3.17), heave=beat*2.2-act*7+hurt*9
  function pose(x:number,y:number,angle:number,render:()=>void){
    g.save();g.translate(x,y);g.rotate(angle);render();g.restore()
  }
  function pincer(s:number,x:number,y:number,rot:number){
    pose(x,y,rot,()=>{
      g.scale(s,1)
      // The outside jaw has three little teeth. A round thumb closes into it.
      p('M-28 -13C-25 -30 -7 -34 3 -26 Q10 -20 4 -12 L7 -10 Q13 -19 17 -14 Q22 -7 25 -14 Q27 -19 32 -13 Q37 -8 39 -17 Q44 -26 46 -14 C48 7 31 28 7 29 C-17 32 -35 21 -34 5 Q-34 -4 -28 -13Z',red,dark,2.65)
      p('M-31 9 Q-14 36 20 22 Q33 15 40 5 Q30 27 6 28 Q-29 30 -31 9Z',shadow,'')
      line('M-28 -13Q-20 -13 -15 -7 M4 -12Q0 -16 -5 -12 L-12 -16',dark,2.4)
      p('M-21 -21Q-9 -29 1 -23 Q-13 -23 -19 -17Z','#ff9581','')
      p('M-24 12 C-24 3 -13 18 13 14 Q32 10 25 16 Q6 27 -14 21 Q-22 19 -24 12Z','#ffb49a','')
    })
  }
  function eye(side:number){
    pose(7+side*11,-149,-.109+side*(.017+.084*wear)+.018*beat+.057*act,()=>{
      const blink=(t+.62)%4.3, closed=Math.max(hurt,Math.max(0,1-Math.abs(blink-2.22)*8))
      const lid=wear ? .25*wear : coin ? .24 : .035+.024*beat+.09*act
      const h=lid*(1-closed)+closed
      line('M-3 -115Q-12 -122 -11 -126 M0 -117Q-2 -128 0 -132 M3 -116Q11 -123 10 -127',dark,4.4)
      p('M-8 2 C-11 -25 -19 -114 -1 -117 C14 -121 11 -69 8 1Z','#f3f9bf',dark,2.35)
      p('M-7 0 Q-12 -77 -8 -95 L-3 -6Z','#c2e697','')
      pose(2,-63+h*18,0,()=>{
        g.scale(1,Math.max(.04,1-closed))
        o(0,0,5.35,14.8,'#171519','')
        o(1,-6,1.46,3.35,'#fff','')
      })
      pose(0,-117,0,()=>{
        g.scale(1,.36+.64*h)
        p('M-12 109C-13 61 -17 6 -2 0C15 -5 12 49 10 108Z',red,dark,2.4)
        p('M-10 54Q-10 14 -3 11Q-7 29 -7 51Z','#ff8b71','')
        line('M-13 109 Q-2 106 11 109','#5c211b',5.6)
      })
      if(side<0 && wear) sweat(g,-12,-75,t,1.45)
    })
  }
  for(const s of [-1,1]){
    pose(45*s,-27,0,()=>{
      g.scale(s,1)
      p('M-9 -6Q9 37 10 23L8 -6Z',red,dark,2.5)
    })
  }
  pose(-hurt*5,heave,.019*beat-.044*hurt,()=>{
    // Both eyebrows grow from the lids rather than from the red carapace.
    p('M-54 -88 C-45 -119 -35 -155 -2 -152 C27 -158 40 -132 53 -88Z',red,dark,2.6)
    eye(-1);eye(1)
    p('M-51 -91 Q-36 -153 -10 -148 L13 -150 Q34 -149 44 -108 L50 -88Z',red,'')
    line('M-37 -119Q-41 -125 -41 -130M-35 -123L-35 -132M35 -127L38 -132',dark,1.98)
    // The smile is widest on the near cheek. Teeth are outlined as two bands.
    pose(3,-117,-.046,()=>{
      g.scale(1,1+act*.14-hurt*.16)
      if(wear===2||hurt>.4){
        p('M-32 -2Q-13 -30 29 -4Q40 9 26 7Q-3 1 -22 8Q-36 12 -32 -2Z','#73222a',dark,2.6)
        p('M-29 -4Q-12 -27 28 -4L26 1Q-1 -6 -27 2Z','#fffef1',dark,1.7)
        line('M-18 -11L-16 -1 M-5 -14V-3 M11 -10L9 -1',dark,1.8)
        return
      } else if(wear) {
        line('M-27 2 Q-4 -17 30 1 M-32 -3 L-26 6 M26 4 L33 -4',dark,3.4)
        return
      }
      p('M-35 -16 Q-28 -29 -15 -17 Q4 -7 32 -12 Q33 11 12 16 C-11 22 -29 12 -35 -16Z','#6a251e',dark,2.35)
      p('M-30 -19 Q-25 -23 -14 -16 Q6 -7 30 -11 L26 0 Q-10 2 -28 -10Z','#fffef1',dark,1.65)
      p('M-23 5 Q0 10 26 2 Q20 15 4 16 Q-11 17 -23 5Z','#fffef1',dark,1.65)
      line('M-14 -5L-15 -11 M-1 -2L0 -8 M16 0L17 -6 M-9 7L-9 11 M5 6L6 12 M18 4L18 9',dark,1.56)
      line('M29 -15L36 -11',dark,2.15)
    })
    p('M10 -147L18 -154L19 -150L26 -157L27 -153L34 -160L35 -156L45 -160L37 -151L34 -153L30 -147L27 -149L22 -143L18 -145L15 -141','#9b3023',dark,1.84)
    p('M-63 -71 Q-80 -26 -55 -23L-54 -13L-32 -16L-31 -23 Q-4 -18 33 -25L35 -15L58 -19L55 -32Q78 -47 63 -73Z',pants,navy,2.7)
    p('M-65 -55Q-53 -25 14 -24L-32 -25L-33 -18L-52 -15L-54 -25 Q-66 -30 -65 -55Z','#8591c8','')
    line('M40 -54Q42 -32 26 -27 Q17 -30 21 -53 M27 -28L26 -50','#3b384b',1.79)
    p('M-64 -69 Q-59 -103 -46 -111 Q-17 -85 12 -94 Q36 -97 46 -110Q63 -92 66 -69Q19 -45 -64 -69Z',shirt,navy,2.55)
    p('M-61 -70 Q-60 -87 -48 -104 Q-55 -78 -44 -67Z','#78c4e9','')
    p('M-27 -97 L-9 -83 L10 -94 L24 -81 L37 -102 Q7 -88 -27 -97Z','#d2f4fe',navy,2)
    p('M-66 -74 Q2 -53 65 -73 L67 -61 Q14 -38 -67 -59Z','#171829',navy,2.3)
    p('M-42 -68L-32 -66L-32 -54L-42 -55Z M49 -67L56 -69L57 -57L50 -55Z',pants,navy,1.71)
    p('M3 -65L37 -67L38 -48L4 -46Z','#ffe558',navy,2.1)
    p('M8 -61L33 -63L34 -52L9 -51Z','#191722',navy,1.8)
    if(wear) rip(g,-21,-40,red,1.23)
    for(const s of [-1,1])pose(47*s,-101,0,()=>{
      g.scale(s,1)
      p('M-3 -8Q0 -20 14 -13L22 -10 Q27 -1 15 8L2 5',shirt,navy,2.35)
      const up=s>0&&coin
      const lift=up?1.15+.08*beat-act*.9:act*(s>0?1.6:1.12)+s*.055*beat
      pose(16,-5,-lift,()=>{
        const arm='M0 0L38 -12Q42 -13 40 -9L18 19'
        line(arm,dark,7.4);line(arm,red,3.8)
        pose(22,33,lift*.48+.07,()=>{
          if(up){
            pose(4,-52,-.34+beat*.11,()=>{
              g.scale(1-.35*act,1)
              o(0,0,27,30,'#d3811a','#603719',2.7)
              o(-3,-2,25.5,28,'#ffdb3e','#85501a',2.1)
              o(-3,-2,20,23,'#f9b525','#ffee87',2.7)
              line('M5 -14Q-9 -20 -11 -10Q-12 -5 -3 -3 C12 -1 7 12 -4 11Q-11 11 -14 7 M-2 -21L-4 16','#9c5911',4.8)
              p('M11 -26L13 -37L16 -27L26 -26L16 -23L13 -14L11 -23L0 -25Z','#fffde2','#f39619',1.25)
            })
          }
          pincer(1,0,0,up?-.05:-.13)
          if(wear===2&&s<0) bandage(g,-3,6,1.23,.63)
        })
      })
    })
  })
}
