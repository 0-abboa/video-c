/* story.js — the edit. One entry per beat: which scene draws it, which
   narration lines it carries, sound cues and the chapter progress bar.
   Cue specs: number = seconds from beat start; 'a01' = line start;
   'a01>' = line end; 'a01:茧房' = when that word is spoken; 'a01:茧房>' =
   when it ends; '+0.2' / '-0.3' offsets; 'start' / 'end' of the beat.
   bar: starts a segment of the progress bar at the bottom of the frame. */
(function () {
  // comment cards piling up in the cold open (same curve as SCENES.open)
  const openPops = [...Array(14)].map((_, i) => [+(.12 + 3.84 * (1 - Math.pow(1 - i / 13, 1.7))).toFixed(3), 'pop', { v: .13, f: 300 + (i * 37) % 260 }]);
  // the wall of screenshots in 'everywhere'
  const wallPops = [...Array(26)].map((_, i) => [`g05:随处可见+${(Math.pow(i / 26, 1.3) * 1.5).toFixed(3)}`, 'pop', { v: .09, f: 320 + (i * 53) % 300 }]);

  window.STORY = [
    /* ───────────── cold open ───────────── */
    { id: 'open', scene: 'open', lines: ['a01'], lead: 2.4, tail: .55, chapter: '开场', bar: '引子',
      sfx: [...openPops, [.1, 'swell', { d: 3.9, v: .1 }], ['a01:信息', 'boom', { v: .9 }], ['a01:信息', 'hit', { v: .5 }]] },
    { id: 'notthis', scene: 'notThis', lines: ['a02', 'a03'], lead: .3, gap: .3, tail: .3,
      sfx: [['a02:中式', 'thud', { v: .3 }], ['a02:中式+.1', 'pop', { v: .1 }], ['a02:教育>', 'strike'], ['a03:烂梗', 'pop', { v: .12 }], ['a03:烂梗+.14', 'pop', { v: .1, f: 420 }], ['a03:烂梗+.28', 'pop', { v: .1, f: 520 }], ['a03:小鬼>', 'strike']] },
    { id: 'prison', scene: 'prison', lines: ['a04'], lead: .25, tail: .7,
      sfx: [['a04:网民', 'whoosh', { d: .3, v: .12 }], ['a04:监狱-.15', 'whoosh', { down: true, d: .4, v: .3 }], ['a04:监狱+.2', 'clank', { v: .55 }], ['a04:监狱+.15', 'hit', { v: .5 }], ['a04:监狱+.7', 'ping', { v: .05, f: 2637 }]] },
    { id: 'coat', scene: 'coat', lines: ['a05'], lead: .2, tail: .1,
      sfx: [['a05:可怕', 'whoosh', { d: .3, v: .14 }], ['a05:完美', 'pop', { v: .16 }], ['a05:完美+.1', 'ping', { v: .05, f: 2093 }], ['a05:完美+.3', 'ping', { v: .04, f: 2637 }]] },
    { id: 'name', scene: 'nameReveal', lines: ['a06'], lead: .15, tail: 2.2, subs: false,
      sfx: [['a06:理性-1.6', 'swell', { d: 1.6, v: .3 }], ['a06:理性', 'boom', { v: 1 }], ['a06:理性', 'hit', { v: .7 }], ['a06>+.6', 'riser', { d: 1.4, v: .1 }]] },
    { id: 'title', scene: 'titleCard', lines: [], dur: 4.2, subs: false,
      sfx: [[0, 'hit', { v: .6 }], [.14, 'thud', { v: .4 }], [.3, 'hit', { v: .6 }], [.5, 'boing', { v: .1 }], [3.7, 'whoosh', { d: .5, v: .2 }]] },

    /* ───────────── disclaimer ───────────── */
    { id: 'disclaimer', scene: 'disclaimer', lines: ['b01', 'b02', 'b03'], lead: .5, gap: .25, tail: 1.3, chapter: '免责声明',
      sfx: [['b01-.1', 'pop', { v: .14 }], ['b01:真正', 'chime', { v: .06, f: 784 }], ['b02', 'shutter', { v: .14 }], ['b02:键盘', 'typing', { n: 16, v: .16 }], ['b02:开骂', 'buzz', { v: .06 }], ['b03:恭喜', 'popper', { v: .5 }], ['b03:恭喜+.1', 'chime', { v: .08, f: 1046 }], ['b03>+.15', 'stamp', { v: .7 }]] },

    /* ───────────── intro ───────────── */
    { id: 'smirk', scene: 'smirk', lines: ['c01'], lead: .4, tail: .2, chapter: '引子',
      sfx: [[.05, 'whoosh', { d: .3, v: .12 }], ['c01:理性+.1', 'strike', { v: .2 }], ['c01:会心', 'boing', { v: .14 }]] },
    { id: 'selfcheck', scene: 'selfCheck', lines: ['c02'], lead: .25, tail: .4,
      sfx: [['c02:无脑黑', 'thud', { v: .25 }], ['c02:无脑吹', 'thud', { v: .25 }], ['c02:理智', 'whoosh', { down: true, d: .3, v: .12 }], ['c02:理智+.3', 'chime', { v: .07, f: 1318 }], ['c02:这视频', 'pop', { v: .12 }]] },
    { id: 'ninetynine', scene: 'ninetyNine', lines: ['c03'], lead: .15, tail: .25,
      sfx: [[.1, 'typing', { n: 24, v: .05, speed: .4 }], ['c03:99%', 'hit', { v: .45 }], ['c03:99%+.5', 'whoosh', { d: .5, v: .16 }]] },
    { id: 'symptoms', scene: 'symptoms', lines: ['c04'], lead: .2, tail: .35,
      sfx: [...[...Array(10)].map((_, i) => [`c04+${(.2 + i * .37).toFixed(2)}`, 'thud', { v: .14 }]), ['c04:两条', 'pop', { v: .12 }], ['c04:两条+.18', 'pop', { v: .12, f: 480 }], ['c04:症状', 'boing', { v: .1 }]] },
    { id: 'confident', scene: 'confident', lines: ['c05'], lead: .3, tail: 1.6,
      sfx: [['c05:自信', 'pop', { v: .12 }], ['c05>+.55', 'click', { v: .35 }], ['c05>+.55', 'tape', { d: .5, v: .1 }], ['c05>+.65', 'whoosh', { down: true, d: .4, v: .1 }]] },

    { id: 'toc', scene: 'toc', lines: ['d01', 'd02', 'd03', 'd04'], lead: .35, gap: .5, tail: .9,
      sfx: [['d01', 'pop', { v: .12 }], ['d02', 'whoosh', { d: .3, v: .14 }], ['d03', 'whoosh', { d: .3, v: .14 }], ['d04', 'whoosh', { d: .3, v: .14 }]] },

    /* ───────────── chapter one ───────────── */
    { id: 'ch1', scene: 'chapter', lines: [], dur: 3, subs: false, chapter: '壹 · 受害者的错觉', bar: '受害者的错觉',
      p: { part: 1, num: '第一部分', title: '受害者的错觉', sub: '你为什么会被困在这个茧房里', emoji: '😭' },
      sfx: [[0, 'whoosh', { d: .4, v: .2 }], [.1, 'hit', { v: .7 }], [.3, 'boing', { v: .1 }]] },
    { id: 'victim', scene: 'victim', lines: ['e01', 'e02'], lead: .3,
      sfx: [['e01:底层', 'whoosh', { d: .6, v: .12 }], ['e02:受害者', 'hit', { v: .45 }], ['e02:受害者+.1', 'sub', { d: 1.6, v: .12, f: 41 }], ['e02:错觉', 'whoosh', { d: .6, v: .2, from: .4, to: -.4 }]] },
    { id: 'ordinary', scene: 'ordinary', lines: ['e03', 'e04'], lead: .3, gap: .45, tail: .5,
      sfx: [['e03', 'whoosh', { d: 1.6, v: .1, from: .7, to: -.7 }], ['e03:常识', 'pop', { v: .14 }], ['e04-.02', 'shutter', { v: .2 }], ['e04+.3', 'pop', { v: .1 }], ['e04+.65', 'pop', { v: .1, f: 420 }], ['e04+1', 'pop', { v: .1, f: 480 }], ['e04+1.35', 'pop', { v: .1, f: 520 }], ['e04:盯着', 'boing', { v: .1 }]] },
    { id: 'magnifier', scene: 'magnifier', lines: ['e05'], lead: .3, tail: .3,
      sfx: [[.15, 'typing', { n: 14, v: .05, speed: .4 }], ['e05:营销号', 'whoosh', { d: .3, v: .12 }], ['e05:放大镜', 'whoosh', { d: .5, v: .2 }], ['e05:极少数+.15', 'hit', { v: .3 }], ['e05:政客+.15', 'hit', { v: .3 }]] },
    { id: 'feed', scene: 'feedLoop', lines: ['e06'], lead: .2, tail: .8,
      sfx: [[.1, 'ping', { v: .1 }], [.8, 'ping', { v: .1 }], [1.4, 'ping', { v: .1 }], [1.9, 'ping', { v: .1 }], [2.3, 'ping', { v: .1 }], [2.6, 'ping', { v: .1 }], [2.85, 'ping', { v: .1 }], [3.05, 'ping', { v: .1 }]] },
    { id: 'hate', scene: 'hate', lines: ['e07'], lead: .2, tail: .5,
      sfx: [['e07:被全球', 'hit', { v: .6 }], ['e07:被全球+.1', 'beep', { v: .05 }], ['e07:被全球+.46', 'beep', { v: .05 }], ['e07:被全球+.82', 'beep', { v: .05 }], ['e07:仇恨', 'glitch', { d: .25, v: .12 }], ['e07:仇恨', 'crowd', { d: 1.6, v: .18 }]] },
    { id: 'amulet', scene: 'amulet', lines: ['e08', 'e09'], lead: .35, tail: .3,
      sfx: [['e08:受害者-.15', 'whoosh', { down: true, d: .4, v: .2 }], ['e08:护身符', 'chime', { v: .12, f: 392 }], ['e09:特权', 'snap', { v: .4 }], ['e09:特权+.4', 'whoosh', { d: 1, v: .1 }]] },
    { id: 'bottomline', scene: 'bottomLine', lines: ['e10'], lead: .3, tail: 1.1,
      sfx: [['e10:既然', 'thud', { v: .25 }], ['e10:中美', 'thud', { v: .3 }], ['e10:那我们', 'thud', { v: .35 }], ['e10:毫无底线', 'hit', { v: .5 }], ['e10:毫无底线+.1', 'snap', { v: .6 }], ['e10:毫无底线+.15', 'whoosh', { down: true, d: .8, v: .25 }], ['e10>+.3', 'thud', { v: .5 }]] },

    /* ───────────── chapter two ───────────── */
    { id: 'ch2', scene: 'chapter', lines: [], dur: 3, subs: false, chapter: '贰 · 双重标准', bar: '双重标准',
      p: { part: 2, num: '第二部分', title: '双重标准', sub: '习以为常的双标，与盲目的种族歧视', emoji: '🤡' },
      sfx: [[0, 'whoosh', { d: .4, v: .2 }], [.1, 'hit', { v: .7 }], [.3, 'boing', { v: .1 }]] },
    { id: 'jokes', scene: 'jokeFeed', lines: ['f01', 'f02', 'f03'], lead: .3, gap: .6, tail: .5, nosub: ['f02', 'f03'],
      sfx: [['f01', 'whoosh', { d: .3, v: .12 }], ['f01:狂欢', 'pop', { v: .12 }], ['f02', 'pop', { v: .12 }], ['f02>', 'pop', { v: .14 }], ['f02>+.3', 'pop', { v: .12, f: 480 }], ['f03', 'pop', { v: .12 }], ['f03>', 'pop', { v: .14 }], ['f03>+.25', 'pop', { v: .12, f: 520 }]] },
    { id: 'bloody', scene: 'bloody', lines: ['f04'], lead: .4, tail: .5,
      sfx: [['f04:当成', 'whoosh', { d: .3, v: .14 }], ['f04:段子', 'pop', { v: .15 }], ['f04:霸气', 'boing', { v: .12 }], ['f04:霸气>+.2', 'strike', { v: .25 }]] },
    { id: 'flip', scene: 'flip', lines: ['f05'], lead: .2, tail: .6,
      sfx: [['f05:换个', 'pop', { v: .12 }], ['f05:视角', 'whoosh', { d: .7, v: .32 }]] },
    { id: 'dates', scene: 'dates', lines: ['f06', 'f07', 'f08'], lead: .4, gap: .7, tail: 1.6,
      sfx: [['f06:地狱笑话', 'pop', { v: .12 }], ['f07', 'sub', { d: 9, v: .14, f: 36.7 }], ['f08>+.3', 'ring', { d: 2.4, v: .018, f: 3600 }]] },
    { id: 'outrage', scene: 'outrage', lines: ['f09', 'f10'], lead: .1, gap: .25, tail: .5,
      sfx: [['f09-.4', 'riser', { d: .9, v: .1 }], ['f09:辱华', 'boom', { v: .7 }], ['f09:辱华', 'buzz', { v: .1 }], ['f10', 'crowd', { d: 3.4, v: .32 }], ['f10:抵制', 'hit', { v: .5 }]] },
    { id: 'double', scene: 'doubleStd', lines: ['f11', 'f12'], lead: .3, gap: .4, tail: 1.1,
      sfx: [['f11:随口', 'pop', { v: .1 }], ['f11:辱华', 'crowd', { d: 1, v: .14 }], ['f11:封杀', 'stamp', { v: .55 }], ['f12:侮辱', 'pop', { v: .12 }], ['f12:幽默', 'boing', { v: .12 }], ['f12>+.3', 'whoosh', { d: .3, v: .14 }], ['f12>+.75', 'clank', { v: .35 }]] },

    { id: 'turn', scene: 'turnAround', lines: ['g01', 'g02'], lead: .3, gap: .35,
      sfx: [['g01:美国', 'pop', { v: .12 }], ['g01:大骂', 'pop', { v: .12, f: 420 }], ['g01:种族歧视', 'pop', { v: .12, f: 480 }], ['g02:转过头', 'whoosh', { d: .5, v: .32, from: .6, to: -.6 }], ['g02:中文', 'pop', { v: .14 }]] },
    { id: 'redacted', scene: 'redacted', lines: ['g03'], lead: .25, tail: .4,
      sfx: [['g03:黑人', 'pop', { v: .12 }], ['g03:印度人', 'pop', { v: .12, f: 420 }], ['g03:犹太人', 'pop', { v: .12, f: 460 }], ['g03:饥荒', 'pop', { v: .12, f: 500 }], ['g03:战乱', 'pop', { v: .12, f: 540 }], ['g03:疯狂', 'hit', { v: .45 }]] },
    { id: 'suspended', scene: 'suspended', lines: ['g04'], lead: .25, tail: .5,
      sfx: [['g04', 'whoosh', { d: .3, v: .12 }], ['g04:极端', 'strike', { v: .2 }], ['g04:保不住-.3', 'whoosh', { d: .3, v: .2 }], ['g04:保不住', 'stamp', { v: .6 }], ['g04:保不住+.2', 'click', { v: .25 }]] },
    { id: 'everywhere', scene: 'everywhere', lines: ['g05'], lead: .2, tail: .4,
      sfx: [...wallPops, ['g05:幽默+.2', 'boing', { v: .14 }], ['g05:幽默+.2', 'hit', { v: .3 }]] },
    { id: 'eyes', scene: 'eyesOpen', lines: ['g06'], lead: .3, tail: .5,
      sfx: [['g06:睁开', 'swell', { d: .5, v: .14 }]] },
    { id: 'syllabus', scene: 'syllabus', lines: ['g07', 'g08'], lead: .2, gap: .4,
      sfx: [[0, 'whoosh', { d: .3, v: .12 }], ['g07:黑历史', 'paper', { d: .5, v: .15 }], ['g07:底裤', 'boing', { v: .12, f: 300 }], ['g08', 'whoosh', { d: .3, v: .1 }], ['g08:反种族', 'thud', { v: .25 }], ['g08:反种族+.25', 'thud', { v: .25 }], ['g08:反宗教', 'thud', { v: .25 }], ['g08:反宗教+.25', 'thud', { v: .25 }], ['g08:反文化', 'thud', { v: .25 }], ['g08:反文化+.25', 'thud', { v: .25 }]] },
    { id: 'exclusion', scene: 'exclusion', lines: ['g09'], lead: .3, tail: .6,
      sfx: [[0, 'shutter', { v: .15 }], ['g09:排华法案', 'whoosh', { d: .5, v: .14 }], ['g09:错误', 'stamp', { v: .55 }], ['g09:耻辱', 'stamp', { v: .55 }]] },
    { id: 'weave', scene: 'weave', lines: ['g10', 'g11', 'g12'], lead: .3, gap: .3, tail: .5,
      sfx: [['g10:笑话-.8', 'whoosh', { d: 2, v: .12 }], ['g11:嘲笑', 'pop', { v: .12 }], ['g11:受害者', 'pop', { v: .12, f: 480 }], ['g12:厚厚', 'swell', { d: 1.4, v: .14 }]] },
    { id: 'wall', scene: 'wall', lines: ['g13'], lead: .3, tail: .5,
      sfx: [[.3, 'thud', { v: .2 }], [.8, 'thud', { v: .2 }], [1.3, 'thud', { v: .2 }], [1.8, 'thud', { v: .2 }], ['g13:壁垒', 'thud', { v: .35 }], ['g13:圈子', 'pop', { v: .1 }], ['g13:其他', 'pop', { v: .1, f: 420 }], ['g13:大国风范', 'whoosh', { down: true, d: .5, v: .15 }], ['g13:大国风范+.4', 'clank', { v: .25 }]] },
    { id: 'label', scene: 'label', lines: ['g14'], lead: .3, tail: 1,
      sfx: [[.2, 'whoosh', { d: .2, v: .1 }], [.55, 'whoosh', { d: .2, v: .1 }], [.9, 'whoosh', { d: .2, v: .1 }], ['g14:而更像', 'strike', { v: .2 }], ['g14:爱国', 'pop', { v: .15 }], ['g14:发泄', 'peel', { d: .8, v: .28 }], ['g14:发泄', 'swell', { d: .8, v: .2 }]] },

    /* ───────────── chapter three ───────────── */
    { id: 'ch3', scene: 'chapter', lines: [], dur: 3, subs: false, chapter: '叁 · 赢麻了', bar: '赢麻了',
      p: { part: 3, num: '第三部分', title: '赢麻了', sub: '虚假的优越感，与荒诞的现实', emoji: '🏆' },
      sfx: [[0, 'whoosh', { d: .4, v: .2 }], [.1, 'hit', { v: .7 }], [.3, 'boing', { v: .1 }]] },
    { id: 'swap', scene: 'conceptSwap', lines: ['h01'], lead: .3, tail: .3,
      sfx: [['h01:赢麻了', 'popper', { v: .4 }], ['h01:虚假', 'whoosh', { d: .45, v: .16 }], ['h01:虚假+.45', 'boing', { v: .1, f: 160 }], ['h01:偷换', 'pop', { v: .1 }], ...[0, 1, 2, 3].map(i => [`h01:偷换+${(.55 + i * .42).toFixed(2)}`, 'whoosh', { d: .3, v: .12, from: i % 2 ? .4 : -.4, to: i % 2 ? -.4 : .4 }])] },
    { id: 'danmaku', scene: 'danmakuPlayer', lines: ['h02', 'h03'], lead: .3, gap: .2, tail: .6, nosub: ['h03'],
      sfx: [['h03', 'pop', { v: .1 }], ['h03+.4', 'pop', { v: .1, f: 420 }], ['h03+.9', 'pop', { v: .1 }]] },
    { id: 'net', scene: 'safetyNet', lines: ['h04', 'h05', 'h06', 'h07'], lead: .3, gap: .35,
      sfx: [[0, 'whoosh', { d: .6, v: .1 }], ['h05:脱离', 'whoosh', { down: true, d: .5, v: .16 }], ['h05:脱离+.35', 'whoosh', { down: true, d: .5, v: .16 }], ['h05:社会福利', 'boing', { v: .14, f: 180 }], ['h06:不负责任-.3', 'boing', { v: .1, f: 220 }], ['h06:生下来-.2', 'pop', { v: .12 }], ['h06:救济', 'thud', { v: .25 }], ['h07:辍学', 'pop', { v: .1 }], ['h07:辍学+.4', 'whoosh', { down: true, d: 1, v: .14 }]] },
    { id: 'ladder', scene: 'noNet', lines: ['h08', 'h09'], lead: .3, gap: .35,
      sfx: [[0, 'whoosh', { d: .6, v: .1 }], ['h08:残酷', 'crowd', { d: 2.4, v: .12 }], ['h08:学历', 'thud', { v: .2 }], ['h09:砸钱', 'coin', { v: .12 }], ['h09:砸钱+.2', 'coin', { v: .1 }], ['h09:砸时间', 'tick', { v: .25 }], ['h09:砸时间+.3', 'tick', { v: .2 }], ['h09:出路', 'chime', { v: .08, f: 1046 }]] },
    { id: 'equation', scene: 'equation', lines: ['h10', 'h11', 'h12'], lead: .3, gap: .35, tail: .9,
      sfx: [['h10:别人', 'thud', { v: .25 }], ['h10:去对比', 'clank', { v: .25 }], ['h10:我们普通人', 'thud', { v: .25 }], ['h11:赢麻了', 'popper', { v: .4 }], ['h12:不叫赢', 'strike', { v: .35 }], ['h12:逻辑错乱', 'glitch', { d: .6, v: .16 }], ['h12:逻辑错乱', 'whoosh', { d: 1.2, v: .2 }], ['h12:逻辑错乱+.1', 'boing', { v: .1 }]] },

    { id: 'meters', scene: 'meters', lines: ['i01'], lead: .3, tail: .4,
      sfx: [['i01:消磨', 'tape', { d: .9, v: .06 }], ['i01:喂满', 'riser', { d: 1, v: .06 }], ['i01:向内', 'whoosh', { d: .6, v: .3 }], ['i01:大棒', 'hit', { v: .6 }], ['i01:大棒', 'clank', { v: .25, f: 120 }]] },
    { id: 'loop', scene: 'shortLoop', lines: ['i02', 'i03'], lead: .25, gap: .35, tail: .5,
      sfx: [...[1.2, 2.4, 3.6, 4.8, 6, 7.2, 8.4, 9.6].map(x => [x, 'whoosh', { d: .25, v: .1, from: .2, to: -.2 }]), ['i03:叙事', 'pop', { v: .12 }], ['i03:绝地', 'pop', { v: .1, f: 420 }], ['i03:毒品', 'pop', { v: .1, f: 480 }]] },
    { id: 'calm', scene: 'calm', lines: ['i04'], lead: .35, tail: .3,
      sfx: [[0, 'whoosh', { d: 2.4, v: .12, from: -.7, to: .7 }], ['i04:留学生+.3', 'whoosh', { d: .3, v: .1 }], ['i04:友善', 'pop', { v: .12 }], ['i04:平静', 'pop', { v: .12, f: 420 }]] },
    { id: 'post', scene: 'post', lines: ['i05', 'i06', 'i07', 'i08', 'i09', 'i10'], lead: .3, gap: .35, tail: .9, nosub: ['i07', 'i10'],
      sfx: [['i05:分享', 'whoosh', { d: .3, v: .14 }], ['i06:追问', 'pop', { v: .12 }], ['i07', 'pop', { v: .14 }], ['i07:买枪', 'pop', { v: .14 }], ['i08', 'typing', { n: 12, v: .12 }], ['i09:绝不会', 'boing', { v: .08 }], ['i10', 'pop', { v: .14 }], ['i10:洗地', 'tape', { d: 1.4, v: .06 }]] },
    { id: 'scan', scene: 'scan', lines: ['i11'], lead: .3, tail: .4,
      sfx: [[.2, 'riser', { d: 2.2, v: .1 }], ['i11:审查', 'beep', { v: .1 }]] },
    { id: 'stamps', scene: 'stamps', lines: ['i12'], lead: .3, tail: .5,
      sfx: [['i12:留个学', 'pop', { v: .12 }], ['i12:罕见', 'stamp'], ['i12:圆珠笔', 'pop', { v: .12 }], ['i12:动漫', 'pop', { v: .12 }], ['i12:文化入侵', 'stamp'], ['i12:文化入侵+.35', 'stamp', { v: .55 }]] },
    { id: 'hesitate', scene: 'hesitate', lines: ['i13'], lead: .3, tail: .4,
      sfx: [[.1, 'typing', { n: 14, v: .14 }], [1.6, 'typing', { n: 10, v: .1, speed: .5 }], [2.6, 'typing', { n: 6, v: .14 }], ['i13:缩手缩脚', 'whoosh', { d: .4, v: .08, from: .1, to: -.1 }], ['i13:大帽子-.2', 'whoosh', { down: true, d: .3, v: .2 }], ['i13:大帽子+.25', 'thud', { v: .55 }]] },
    { id: 'question', scene: 'bigQuestion', lines: ['i14'], lead: .3, tail: .9,
      sfx: [['i14:吗-.1', 'hit', { v: .5 }]] },
    { id: 'terror', scene: 'whiteTerror', lines: ['i15'], lead: .2, tail: 1.3,
      sfx: [['i15:白色恐怖', 'ring', { d: 3.5, v: .05 }], ['i15:白色恐怖', 'boom', { v: .45 }], ['i15:审判-.3', 'whoosh', { d: .3, v: .2 }], ['i15:审判', 'stamp', { v: .55 }]] },

    /* ───────────── the second shield ───────────── */
    { id: 'hats', scene: 'hats', lines: ['j01', 'j02'], lead: .4, gap: .4, tail: .4, chapter: '写在最后', bar: '写在最后',
      sfx: [['j01:扣帽子', 'thud', { v: .3 }], ['j01:扣帽子+.25', 'thud', { v: .3 }], ['j01:扣帽子+.5', 'thud', { v: .3 }], ['j01:扣帽子+.75', 'thud', { v: .3 }], ['j02', 'whoosh', { d: .5, v: .2 }], ['j02:理中客+.5', 'whoosh', { d: .3, v: .14 }], ['j02:输赢+.4', 'whoosh', { d: .3, v: .14 }]] },
    { id: 'heart', scene: 'heartache', lines: ['j03'], lead: .8, tail: 1.4,
      sfx: [['j03:心痛', 'snap', { v: .3 }], ['j03:心痛', 'sub', { d: 1.6, v: .1, f: 41 }]] },
    { id: 'confidence', scene: 'confidence', lines: ['j04', 'j05'], lead: .4, gap: .4, tail: 1.4,
      sfx: [['j04', 'swell', { d: 1.2, v: .08 }], ['j04:灾难', 'thud', { v: .2 }], ['j05:嘲讽', 'thud', { v: .2 }], ['j05:优越感+.3', 'whoosh', { down: true, d: .8, v: .2 }], ['j05:优越感+.7', 'thud', { v: .4 }]] },

    /* ───────────── ending ───────────── */
    { id: 'greenhouse', scene: 'greenhouse', lines: ['k01', 'k02'], lead: .4, gap: .5, tail: 1.1,
      sfx: [['k01:复杂', 'whoosh', { d: 1.2, v: .1 }], ['k01:捂住', 'thud', { v: .25 }], ['k01:罕见', 'stamp', { v: .4 }], ['k01:罕见+.25', 'stamp', { v: .35 }], ['k01:抱团+.4', 'pop', { v: .1 }], ['k02:真实', 'shutter', { v: .15 }], ['k02:温室', 'shutter', { v: .15 }], ['k02:好话', 'pop', { v: .1 }]] },
    { id: 'onesec', scene: 'oneSecond', lines: ['k03', 'k04'], lead: .4, gap: .6, tail: 2.6,
      cues: { freeze: 'k04>+.25' },
      sfx: [['k03:一秒-.2', 'pop', { v: .12 }], ['k03:一秒', 'tape', { d: .6, v: .1 }], ['k03:思考', 'boing', { v: .08 }], ['k04', 'click', { v: .3 }], ['k04', 'tick', { v: .2 }], ['k04+.5', 'tick', { v: .2 }], ['#freeze', 'tick', { v: .45, wet: .4 }]] },

    /* ───────────── appendix: the cocoon ───────────── */
    { id: 'coldfact', scene: 'coldFact', lines: ['l01'], lead: .5, tail: .4, chapter: '附录 · 关于茧', bar: '关于茧',
      sfx: [[.1, 'whoosh', { d: 1.2, v: .08 }], ['l01:冷知识', 'pop', { v: .14 }], ['l01:冷知识', 'chime', { v: .05, f: 1046 }]] },
    { id: 'scroll', scene: 'scroll', lines: ['l02'], lead: .4, tail: .4, sfx: [[0, 'paper', { d: .8, v: .12 }]] },
    { id: 'reeling', scene: 'reeling', lines: ['l03'], lead: .3, tail: .5,
      sfx: [['l03:连同', 'strike', { v: .12 }], ['l03:高温', 'whoosh', { d: .6, v: .1 }], ['l03:蒸煮', 'sub', { d: 1.2, v: .08, f: 55 }], ['l03:抽成', 'whoosh', { d: .8, v: .08 }]] },
    { id: 'thread', scene: 'oneThread', lines: ['l04'], lead: .3, tail: .4,
      sfx: [['l04:每一', 'swell', { d: 1.8, v: .06 }]] },
    { id: 'ourthreads', scene: 'ourThreads', lines: ['l05', 'l06'], lead: .3, gap: .35, tail: .4,
      sfx: [['l06:点赞', 'pop', { v: .14 }], ['l06:转发', 'pop', { v: .14, f: 420 }], ['l06:愤怒', 'pop', { v: .14, f: 480 }], ['l06:点赞+.3', 'whoosh', { d: 2.8, v: .08 }]] },
    { id: 'money', scene: 'money', lines: ['l07', 'l08'], lead: .3, gap: .5, tail: .6,
      sfx: [['l07:越厚', 'swell', { d: .8, v: .08 }], ['l07:流量', 'coin', { v: .12 }], ['l07:流量+.5', 'coin', { v: .1 }], ['l07:值钱', 'coin', { v: .1 }], ['l08', 'whoosh', { d: 1, v: .1 }], ['l08:从来', 'thud', { v: .3 }]] },
    { id: 'moth', scene: 'moth', lines: ['l09', 'l10'], lead: .4, gap: .4, tail: .4,
      sfx: [['l10:怒火', 'pop', { v: .12 }], ['l10:三个', 'pop', { v: .14 }], ['l10:三个+.18', 'pop', { v: .14, f: 420 }], ['l10:三个+.36', 'pop', { v: .14, f: 480 }]] },
    { id: 'questions', scene: 'questions', lines: ['l11', 'l12', 'l13'], lead: .3, gap: .9, tail: 1.2,
      sfx: [['l11', 'whoosh', { d: .3, v: .12 }], ['l11+.7', 'whoosh', { d: .4, v: .1 }], ['l12', 'whoosh', { d: .3, v: .12 }], ['l12+.9', 'boing', { v: .08 }], ['l13', 'whoosh', { d: .3, v: .12 }], ['l13:我们自己', 'sub', { d: 1.2, v: .08, f: 49 }]] },
    { id: 'unison', scene: 'staff', lines: ['l14', 'l15'], lead: .4, gap: .5, tail: .4,
      sfx: [['l14:口号', 'pop', { v: .14 }], ['l15:不一样', 'ping', { v: .08, f: 1319 }], ['l15:反调', 'hit', { v: .3 }]] },
    { id: 'logo', scene: 'logo', lines: ['l16', 'l17', 'l18'], lead: .3, gap: .5, tail: 7.5, chapter: '唱唱反调',
      sfx: [['l16', 'whoosh', { d: .5, v: .2 }], ['l16:反调', 'chime', { v: .12, f: 1175 }], ['l17:声部', 'ping', { v: .07, f: 1568 }], ['l18', 'pop', { v: .12 }], ['l18>+.55', 'pop', { v: .16 }], ['l18>+.83', 'coin', { v: .12 }], ['l18>+1.11', 'pop', { v: .16, f: 480 }], ['l18>+1.2', 'ping', { v: .1 }]] },
  ];
})();
