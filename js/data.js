/* ==========================================================
   DATA — Demo Dataset for Open-Source WeChat Annual Report
   Tastefully anonymized realistic sample data (same schema as real data)
   ========================================================== */
(function () {
  const RAW = window.RAW || { top: [], payList: [], assist: '', family: '', familyCal: '', pay: '', fav: '', moment: '' };

  const pad2 = (n) => String(n).padStart(2, '0');
  const avatarUrl = (rank) => `assets/avatars/${pad2(rank)}.png`;

  const monthlyPay = [
    { m: 1, cnt: 12, total: 1080.50, spend: 1080.50, transfer: 0, red: 0, note: '全年最克制的一个月' },
    { m: 2, cnt: 43, total: 4320.40, spend: 1120.40, transfer: 3000.0, red: 200.0, note: '新春转账与红包' },
    { m: 3, cnt: 40, total: 4820.60, spend: 4820.60, transfer: 0, red: 0, note: '春日消费与灵感并行' },
    { m: 4, cnt: 21, total: 3180.20, spend: 3180.20, transfer: 0, red: 0, note: '节奏舒缓的四月' },
    { m: 5, cnt: 39, total: 1560.80, spend: 1560.80, transfer: 0, red: 0, note: '小额高频的日常' },
    { m: 6, cnt: 34, total: 6180.40, spend: 1980.40, transfer: 4200.0, red: 0, note: '含 ¥4,200 转账' },
    { m: 7, cnt: 30, total: 1465.30, spend: 1465.30, transfer: 0, red: 0, note: '林记蒸包铺打卡 9 次' },
    { m: 8, cnt: 35, total: 6210.50, spend: 6210.50, transfer: 0, red: 0, note: '大额与早点交织' },
    { m: 9, cnt: 27, total: 8640.20, spend: 8440.20, transfer: 0, red: 200.0, note: '全年支出最高峰 (17.8%)' },
    { m: 10, cnt: 40, total: 4960.10, spend: 4960.10, transfer: 0, red: 0, note: '秋日活跃支出' },
    { m: 11, cnt: 46, total: 3290.80, spend: 3290.80, transfer: 0, red: 0, note: '全年笔数最多 (46笔)' },
    { m: 12, cnt: 29, total: 2910.60, spend: 2910.60, transfer: 0, red: 0, note: '截至 12 月 29 日' },
  ];

  const assistMonths = [
    { m: '8月', days: 24, total: 29, pct: 82.8, wknd: 5 },
    { m: '9月', days: 25, total: 30, pct: 83.3, wknd: 6 },
    { m: '10月', days: 23, total: 31, pct: 74.2, wknd: 9 },
    { m: '11月', days: 16, total: 30, pct: 53.3, wknd: 3 },
    { m: '12月', days: 16, total: 28, pct: 57.1, wknd: 3 },
  ];

  const assistWeekdays = [
    { d: '周一', hit: 17, total: 22 },
    { d: '周二', hit: 16, total: 21 },
    { d: '周三', hit: 12, total: 21 },
    { d: '周四', hit: 15, total: 21 },
    { d: '周五', hit: 18, total: 21 },
    { d: '周六', hit: 13, total: 21 },
    { d: '周日', hit: 13, total: 21 },
  ];

  const top10Notes = {
    1: '单聊 · 宠物照料、衣物日用、通话与照片',
    2: '单聊 · 1.2 GB 满满记忆留存',
    3: '群聊 · 饮食养护与健康日常交流',
    4: '单聊 · 版本评审、PDF 与方案沟通',
    5: '单聊 · 设计要求、产品标准与推进',
    6: '群聊 · 家常与牵挂的群空间',
    7: '群聊 · 共同怀念与珍藏的校园时光',
    8: '单聊 · 产品开发日常协作',
    9: '单聊 · 206.6 MB 对话留存',
    10: '单聊 · 181.9 MB 对话留存',
  };

  const top10Colors = [
    '#07c160', '#16a394', '#228be6', '#5c7cfa', '#7950f2',
    '#e64980', '#f76707', '#f59f00', '#20c997', '#495057'
  ];

  const top10 = RAW.top.slice(0, 10).map((it, i) => ({
    ...it,
    avatar: avatarUrl(it.r),
    note: top10Notes[it.r] || '',
    color: top10Colors[i],
    mb: it.u === 'GB' ? it.v * 1024 : it.v,
    masked: it.t === '群聊' ? `高频群聊 #${it.r}` : `挚友单聊 #${it.r}`,
  }));

  const seasons = [
    {
      id: 'spring', name: '春', label: '春天你在创造与分享', pct: 26,
      tag: '灵感发了芽',
      title: '《春天的雪与 AI 设想》',
      sub: '3 月在家人群活跃 10 天',
      quote: '从 1 月的「白译」「Loop AI」，到 3 月的自动播客与十秒月球短片，春风把你的好点子吹成了现实的草图。',
      bg: 'linear-gradient(180deg, #53d6c1 0%, #37c986 55%, #6be35b 100%)',
      avatar: avatarUrl(29),
      particles: { types: ['heart', 'spark'], colors: ['#fff', '#d4ffea', '#a8ffdb'], dir: 'up' }
    },
    {
      id: 'summer', name: '夏', label: '夏天你在日常与牵挂里穿行', pct: 29,
      tag: '烟火与守望',
      title: '《林记蒸包铺的 09:25》',
      sub: '7 月收藏链接达全年峰值 · 5 篇',
      quote: '5 月 11 日留下一条私密朋友圈视频；6 月 9 日深夜 23:56 留存消息；7-8 月清晨 18 次走进同一家早餐铺。',
      bg: 'linear-gradient(180deg, #ff85b3 0%, #f685a2 52%, #ff786b 100%)',
      avatar: avatarUrl(1),
      particles: { types: ['heart', 'dot'], colors: ['#fff', '#ffd6e5', '#ff3b5c'], dir: 'up' }
    },
    {
      id: 'autumn', name: '秋', label: '秋天你把节奏拉到最满', pct: 25,
      tag: '全速奔跑',
      title: '《连续 10 天不断档》',
      sub: '9 月账单峰值 ¥8,640.20 · 10 月全周末在线',
      quote: '8 月 31 日至 9 月 9 日，文件传输助手连亮 10 天；10 月的 9 个周末日，你无一例外都给自己留了线索。',
      bg: 'linear-gradient(180deg, #ff7e47 0%, #ffa133 55%, #ffbd38 100%)',
      avatar: avatarUrl(16),
      particles: { types: ['leaf', 'heart', 'spark'], colors: ['#fff6d6', '#ff5722', '#ffe066'], dir: 'up' }
    },
    {
      id: 'winter', name: '冬', label: '冬天你向团圆与落地靠拢', pct: 20,
      tag: '温暖收官',
      title: '《雪、一碗汤与新合作》',
      sub: '11 月 46 笔全年最高 · 12 月 10 份文件',
      quote: '12 月 1 日与 21 日各有 4 份文件往返，想法走向合作；12 月 19 日再次聊起雪，22 日又问起家里的那一碗汤。',
      bg: 'linear-gradient(180deg, #629eff 0%, #7fb2ff 55%, #b8d4ff 100%)',
      avatar: avatarUrl(6),
      particles: { types: ['snow', 'dot'], colors: ['#fff', '#e6f2ff', '#ffffff'], dir: 'down' }
    },
  ];

  const memoryCards = [
    {
      date: '2026.01.25',
      tag: '乘风破浪一家人 · 产品起点',
      avatar: avatarUrl(29),
      grad: 'linear-gradient(160deg, #7d1538 0%, #d41c4e 55%, #f04868 100%)',
      lines: ['看外文书时想做「白译」', '想做 AI 群聊「滔滔不绝」', '还有能选剧情的 Loop AI', '把不方便变成自己的作品']
    },
    {
      date: '2026.03.04 — 03.17',
      tag: '三月创作爆发 · 10 天活跃',
      avatar: avatarUrl(16),
      grad: 'linear-gradient(160deg, #0b5d47 0%, #109464 55%, #2ec486 100%)',
      lines: ['3 月 4 日聊起春天的雪', '拿工作表举例讲自动化', '设想推到小宇宙的播客', '还做了支十秒月球短片']
    },
    {
      date: '2026.04.13',
      tag: '78 天后的回响',
      avatar: avatarUrl(4),
      grad: 'linear-gradient(160deg, #1d357a 0%, #315bc2 55%, #5b8af0 100%)',
      lines: ['聊起自己做过的独立小游戏', '把 Loop 官网发进家人群', '换着浏览器排查访问问题', '距离年初设想刚好 78 天']
    },
    {
      date: '2026.12.13',
      tag: '静默 80 天后的团聚',
      avatar: avatarUrl(6),
      grad: 'linear-gradient(160deg, #5e248a 0%, #8c3cc7 55%, #b96ce8 100%)',
      lines: ['9 月 23 日后静默了 80 天', '直到冬至前夕再次刷屏 14 条', '聊吃饭、聊回家、聊冬至', '也感慨这一年过得真快']
    },
    {
      date: '2026.12.19 — 12.22',
      tag: '跨越 290 天的呼应',
      avatar: avatarUrl(1),
      grad: 'linear-gradient(160deg, #8c620a 0%, #cc9314 55%, #eab72e 100%)',
      lines: ['290 天后再次聊起雪', '282 天后从一碗粥问到一碗汤', '琢磨家里怎么简化视频通话', '把技术温柔地留给了家人']
    }
  ];

  const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const calendarMonths = [];
  let cursor = 0;
  for (let m = 0; m < 12; m++) {
    const days = [];
    for (let d = 1; d <= monthDays[m]; d++) {
      if (cursor < RAW.assist.length) {
        const a = RAW.assist[cursor] === '1';
        const f = RAW.family[cursor] === '1' || RAW.familyCal[cursor] === '1';
        const p = RAW.pay[cursor] === '1';
        const v = RAW.fav[cursor] === '1' || RAW.moment[cursor] === '1';
        days.push({ d, a, f, p, v, any: a || f || p || v, idx: cursor });
        cursor++;
      } else {
        days.push({ d, a: false, f: false, p: false, v: false, any: false, future: true });
      }
    }
    calendarMonths.push({ m: m + 1, days });
  }

  window.REPORT = {
    RAW,
    avatarUrl,
    monthlyPay,
    assistMonths,
    assistWeekdays,
    top10,
    seasons,
    memoryCards,
    calendarMonths,
    summary: {
      year: 2026,
      daysCovered: 363,
      storageTotalGB: 11.4,
      chatStorageGB: 6.4,
      activeDaysAny: 160,
      assistDays: 104,
      assistWindow: 148,
      assistPct: 70.3,
      assistWeeks: 21,
      payTotal: 48620.40,
      payCount: 396,
      paySpend: 41020.40,
      augSepMedian: 14.50,
      augSepTop6Pct: 82.6,
      breakfastName: '林记蒸包铺',
      breakfastDays: 21,
      breakfastTotal: 71.50,
    }
  };
})();
