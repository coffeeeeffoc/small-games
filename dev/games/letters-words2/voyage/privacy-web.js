// Runs in <head> before the platform service modules. A local session never
// resolves ready, so neither metadata polling nor a saved order can log in.
(() => {
  const g = globalThis;
  if (g.__SMALL_GAMES_BUILD__?.type !== 'production' || g.__ciyuPrivacy) return;
  const version = 'ciyu:tap:privacy:2026-12-25-v3';
  let choice, enable, show;
  try {
    choice = localStorage.getItem(version);
    // Keep a previous refusal. Permission for rooms alone never enables social features.
    if (!choice && localStorage.getItem('ciyu:tap:privacy:2026-12-24-v2') === 'device')
      choice = 'device';
  } catch {}
  const ready = new Promise((resolve) => {
    enable = resolve;
  });
  if (choice === 'online') enable();
  const active = () => choice === 'online';
  g.__ciyuPrivacy = Object.freeze({
    ready,
    mount,
    get allowed() {
      return active();
    },
    open: () => show?.(),
    request: () => show?.(),
    get canConnect() {
      return !!g.__COMPETITION_CONFIG__?.competitionEnabled;
    },
  });

  function mount() {
    if (show) return;
    const connected = !!g.__COMPETITION_CONFIG__?.competitionEnabled;
    const rewarded = !!g.SmallGamesPublishingConfig?.adsEnabled;
    const dialog = document.createElement('dialog');
    dialog.id = 'voyage-privacy';
    dialog.setAttribute('aria-labelledby', 'ciyu-policy-title');
    document.body.append(dialog);
    const add = (tag, text, name) => {
      const node = document.createElement(tag);
      node.textContent = text;
      if (name) node.className = name;
      dialog.append(node);
      return node;
    };
    const button = (text, action, style) => {
      const node = add('button', text, style);
      node.type = 'button';
      node.onclick = action;
      return node;
    };
    function close() {
      if (dialog.open) dialog.close();
    }
    function choose(online) {
      const reload = active() && !online;
      choice = online ? 'online' : 'device';
      try {
        localStorage.setItem(version, choice);
      } catch {
        // If the previous choice can be read but cannot be overwritten, do
        // not silently re-enable an online session on the next load.
        try {
          localStorage.removeItem(version);
        } catch {}
      }
      close();
      if (reload) return location.reload();
      if (online) enable();
      dispatchEvent(new Event('smallgames-rewards-ready'));
    }
    const identity = '上海能工智人科技有限公司';
    const age =
      '本游戏适合 12 周岁及以上用户。未成年人请在监护人指导下使用，未满 14 周岁请由监护人阅读并决定是否同意联网。';
    function details() {
      dialog.replaceChildren();
      dialog.classList.add('policy-reading');
      add('h2', '词屿隐私政策').id = 'ciyu-policy-title';
      add('p', identity + '提供本游戏。更新于 2026 年 12 月 25 日。');
      const entry = (title, text) => {
        add('h3', title);
        add('p', text);
      };
      entry(
        '一、本机学习',
        '学习进度、笔记、个人词单、选书、复习计划、偏好和离线资源保存在这台设备。它们不会随对战成绩上传。导出备份由你操作，请妥善保管导出的文件。加载页面和读音时，托管服务会收到必要的网络请求。',
      );
      if (connected) {
        entry(
          '二、自选联网服务',
          '同意联网后，服务器生成游戏访客标识或续期已有身份，本机保存登录凭据。服务器记录房间、对战操作、在线闯关答题和成绩，用于同步、验证和排行。签到、任务、转盘及商城使用在线钱包时，会保存虚拟金币、装扮和交易回执。网络地址用于通信和限制异常请求。',
        );
        entry(
          '三、称呼、社区和邀请',
          '游戏不读取 TapTap 账号、昵称、头像或好友列表。本机称呼不会上传。游戏随机生成公开昵称，你可在个人资料中主动修改。其他玩家可看到公开昵称、编号、在线状态和成绩。服务器保存游戏好友关系、邀请和消息。公共频道内容对其他玩家可见，私信发送给指定伙伴。请勿填写真实姓名、联系方式等私人信息。分享链接仅含房号或挑战日期等玩法参数，请仅向信任的伙伴提供房号和密码。',
        );
      }
      entry(
        '四、授权和平台服务',
        '游戏不会读写剪贴板。播放录音无需麦克风。' +
          (rewarded ? '自愿选择激励视频后，由 TapTap 提供广告并返回是否完成，用于发放奖励。' : '') +
          '平台的账号、防沉迷及相关服务适用 TapTap 自身的隐私规则。',
      );
      entry(
        '五、保存与管理',
        '本机记录可通过设备的应用或网站数据设置清除。清除前请导出学习备份，清除后可能无法恢复访客身份。服务通信采用 HTTPS。' +
          (connected
            ? '你可在设置的“隐私政策与联网选择”中切换为仅本机学习，停止后续游戏联网服务。已提交的成绩、消息和在线钱包记录不会随切换自动删除。'
            : ''),
      );
      entry(
        '六、未成年人和联系渠道',
        age +
          '如需查阅、更正、删除个人信息或撤回同意，请通过 TapTap 联系《词屿》开发者。请勿在公开评论中发送个人信息。',
      );
      const scroll = document.createElement('div');
      scroll.className = 'policy-scroll';
      scroll.tabIndex = 0;
      scroll.setAttribute('role', 'region');
      scroll.setAttribute('aria-label', '隐私政策正文');
      scroll.append(...Array.from(dialog.children).slice(1));
      dialog.append(scroll);
      button('返回', () => show(), 'policy-back');
      dialog.scrollTop = 0;
      dialog.querySelector('button').focus({ preventScroll: true });
    }
    show = () => {
      dialog.classList.remove('policy-reading');
      dialog.replaceChildren();
      const brand = add('div', '词屿', 'policy-brand');
      const mark = document.createElement('strong');
      mark.textContent = '12+';
      mark.setAttribute('aria-label', '适合 12 周岁及以上用户');
      brand.append(mark);
      add('h2', active() ? '管理联网选择' : '使用联网功能？').id = 'ciyu-policy-title';
      add('p', '背单词、听读音和学习日历都能在本机使用。学习进度、笔记和词单不上传。');
      if (connected)
        add(
          'p',
          '联网使用游戏生成的访客标识，保存公开昵称、在线状态、好友、消息、战绩和在线钱包记录。不读取 TapTap 账号资料。',
        );
      if (rewarded) add('p', '激励视频由你自愿选择。');
      add('p', age, 'policy-age');
      button('阅读《隐私政策》', details, 'policy-link');
      if (connected || rewarded) {
        button(active() ? '保持联网' : '同意并开启联网', () => choose(true), 'policy-primary');
        button(
          active() ? '撤回同意，仅本机学习（将刷新）' : '仅本机学习',
          () => choose(false),
          'policy-secondary',
        );
      } else button('开始学习', () => choose(false), 'policy-primary');
      button('返回游戏', close, 'policy-link');
      dialog.scrollTop = 0;
      if (!dialog.open) dialog.showModal();
    };
    dialog.addEventListener('cancel', (event) => {
      if (!choice) {
        event.preventDefault();
        choose(false);
      }
    });
    // The default is local. Show this only after choosing an online feature or Settings.
  }
})();
