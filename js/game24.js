(function () {
  'use strict';

  var MAX_LEVEL = 25;
  var STAGE_NAMES = ['小学', '中学', '高中', '大学', '硕士', '博士'];

  var prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** 关卡 1–24：每 4 关一个学段；25 为终极考验 */
  function getStageMeta(level) {
    if (level >= 25) {
      return {
        stageLabel: '终极考验',
        tierIndex: -1,
        indexInTier: 0,
        tierSize: 0,
        isExam: false,
        isFinal: true,
      };
    }
    var tier = Math.floor((level - 1) / 4);
    var idxIn = ((level - 1) % 4) + 1;
    return {
      stageLabel: STAGE_NAMES[tier] || '挑战',
      tierIndex: tier,
      indexInTier: idxIn,
      tierSize: 4,
      isExam: level % 4 === 0,
      isFinal: false,
    };
  }

  function getLevelConfig(level) {
    var meta = getStageMeta(level);
    var timeSec;
    var maxCard;

    if (meta.isFinal) {
      timeSec = 40;
      maxCard = 13;
      return { timeSec: timeSec, maxCard: maxCard, stageLabel: meta.stageLabel };
    }

    var t = meta.tierIndex;
    if (t === 0) timeSec = 180;
    else if (t === 1) timeSec = 150;
    else if (t === 2) timeSec = 120;
    else if (t === 3) timeSec = 90;
    else if (t === 4) timeSec = 60;
    else timeSec = 45;

    if (t === 0) maxCard = 7;
    else if (t === 1) maxCard = 8;
    else if (t === 2) maxCard = 10;
    else if (t === 3) maxCard = 12;
    else maxCard = 13;

    return { timeSec: timeSec, maxCard: maxCard, stageLabel: meta.stageLabel };
  }

  function hasIntegerSolution(nums) {
    function dfs(arr) {
      if (arr.length === 1) {
        return arr[0] === 24;
      }
      var i;
      var j;
      for (i = 0; i < arr.length; i++) {
        for (j = i + 1; j < arr.length; j++) {
          var a = arr[i];
          var b = arr[j];
          var next = [];
          var k;
          for (k = 0; k < arr.length; k++) {
            if (k !== i && k !== j) next.push(arr[k]);
          }
          var tryRes = function (x) {
            if (!Number.isInteger(x)) return false;
            next.push(x);
            var ok = dfs(next);
            next.pop();
            return ok;
          };
          if (tryRes(a + b)) return true;
          if (tryRes(a - b)) return true;
          if (tryRes(b - a)) return true;
          if (tryRes(a * b)) return true;
          if (b !== 0 && a % b === 0 && tryRes(a / b)) return true;
          if (a !== 0 && b % a === 0 && tryRes(b / a)) return true;
        }
      }
      return false;
    }
    return dfs(nums.slice());
  }

  function randomFour(maxCard) {
    var out = [];
    var n;
    for (n = 0; n < 4; n++) {
      out.push(1 + Math.floor(Math.random() * maxCard));
    }
    return out;
  }

  function generatePuzzle(level) {
    var cfg = getLevelConfig(level);
    var maxCard = cfg.maxCard;
    var meta = getStageMeta(level);

    if (meta.isFinal) {
      var attemptsF = 0;
      while (attemptsF < 12000) {
        var nf = randomFour(13);
        if (hasIntegerSolution(nf)) {
          var mf = Math.max.apply(null, nf);
          if (mf >= 9 || Math.random() < 0.4) return nf;
        }
        attemptsF++;
      }
      return [6, 6, 6, 6];
    }

    if (level <= 4) {
      var attemptsE = 0;
      while (attemptsE < 5000) {
        var ne = randomFour(maxCard);
        if (hasIntegerSolution(ne)) {
          var me = Math.max.apply(null, ne);
          if (me >= 4 || Math.random() < 0.35) return ne;
        }
        attemptsE++;
      }
      return [6, 6, 6, 6];
    }

    if (level <= 8) {
      var attemptsM = 0;
      while (attemptsM < 5000) {
        var nm = randomFour(maxCard);
        if (hasIntegerSolution(nm)) {
          var maxv = Math.max.apply(null, nm);
          if (maxv >= 5 || Math.random() < 0.3) return nm;
        }
        attemptsM++;
      }
      return [6, 6, 6, 6];
    }

    var attempts = 0;
    var maxAttempts = level >= 21 ? 8000 : level >= 13 ? 5000 : 3000;
    var nums;
    while (attempts < maxAttempts) {
      nums = randomFour(maxCard);
      if (hasIntegerSolution(nums)) {
        if (level >= 13) {
          var m = Math.max.apply(null, nums);
          if (m < 6 && Math.random() > 0.25) {
            attempts++;
            continue;
          }
        }
        if (level >= 21) {
          var m2 = Math.max.apply(null, nums);
          if (m2 < 8 && Math.random() > 0.35) {
            attempts++;
            continue;
          }
        }
        return nums;
      }
      attempts++;
    }
    return [6, 6, 6, 6];
  }

  function formatTime(sec) {
    sec = Math.max(0, Math.ceil(sec));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function tryApply(nums, i, j, op) {
    var a = nums[i];
    var b = nums[j];
    var r;
    switch (op) {
      case '+':
        r = a + b;
        break;
      case '-':
        r = a - b;
        break;
      case '*':
        r = a * b;
        break;
      case '/':
        if (b === 0) return { ok: false, msg: '不能除以 0' };
        if (a % b !== 0) return { ok: false, msg: '除法必须能整除' };
        r = a / b;
        break;
      default:
        return { ok: false, msg: '未知运算' };
    }
    if (!Number.isInteger(r)) return { ok: false, msg: '结果必须是整数' };
    var next = [];
    var k;
    for (k = 0; k < nums.length; k++) {
      if (k !== i && k !== j) next.push(nums[k]);
    }
    next.push(r);
    return { ok: true, nums: next };
  }

  var screenIntro = document.getElementById('screenIntro');
  var screenPlay = document.getElementById('screenPlay');
  var btnStart = document.getElementById('btnStart');
  var hudStage = document.getElementById('hudStage');
  var hudBadge = document.getElementById('hudBadge');
  var hudTime = document.getElementById('hudTime');
  var hudTimerBlock = document.getElementById('hudTimerBlock');
  var hintText = document.getElementById('hintText');
  var tileRow = document.getElementById('tileRow');
  var btnUndo = document.getElementById('btnUndo');
  var btnResetLevel = document.getElementById('btnResetLevel');
  var toastEl = document.getElementById('toast');
  var modalOverlay = document.getElementById('modalOverlay');
  var modalTitle = document.getElementById('modalTitle');
  var modalBody = document.getElementById('modalBody');
  var modalActions = document.getElementById('modalActions');
  var celebrationLayer = document.getElementById('celebrationLayer');
  var fireworksRoot = document.getElementById('fireworksRoot');
  var gradCapLayer = document.getElementById('gradCapLayer');

  var level = 1;
  var numbers = [];
  var history = [];
  var firstIdx = null;
  var selectedOp = null;
  var timeLeft = 0;
  var timerId = null;
  var gameOver = false;
  var toastTimer = null;

  function isPromotionExam(lvl) {
    return lvl > 0 && lvl % 4 === 0 && lvl < MAX_LEVEL;
  }

  function spawnFireworks() {
    if (!fireworksRoot || prefersReducedMotion) return;
    fireworksRoot.innerHTML = '';
    var colors = ['#ff6ba8', '#6ec9ff', '#ffd54f', '#b39dff', '#7bed9f', '#ff9f43'];
    var b;
    for (b = 0; b < 10; b++) {
      var burst = document.createElement('div');
      burst.className = 'celebration__burst';
      burst.style.left = 8 + Math.random() * 84 + '%';
      burst.style.top = 12 + Math.random() * 58 + '%';
      burst.style.background = colors[b % colors.length];
      var p;
      for (p = 0; p < 14; p++) {
        var dot = document.createElement('div');
        dot.className = 'celebration__particle';
        dot.style.background = colors[(b + p) % colors.length];
        var ang = (p / 14) * 360 + Math.random() * 18;
        var dist = 56 + Math.random() * 72;
        dot.style.setProperty('--p-angle', ang + 'deg');
        dot.style.setProperty('--p-dist', dist + 'px');
        dot.style.animationDelay = Math.random() * 0.12 + 's';
        burst.appendChild(dot);
      }
      fireworksRoot.appendChild(burst);
    }
  }

  function runVictoryCelebration(showGradCap, thenModal) {
    if (!celebrationLayer) {
      thenModal();
      return;
    }
    celebrationLayer.hidden = false;
    celebrationLayer.setAttribute('aria-hidden', 'false');
    if (gradCapLayer) {
      gradCapLayer.hidden = !showGradCap;
    }
    if (!prefersReducedMotion) spawnFireworks();
    else if (fireworksRoot) fireworksRoot.innerHTML = '';

    window.setTimeout(function () {
      celebrationLayer.hidden = true;
      celebrationLayer.setAttribute('aria-hidden', 'true');
      if (fireworksRoot) fireworksRoot.innerHTML = '';
      if (gradCapLayer) gradCapLayer.hidden = true;
      thenModal();
    }, 2000);
  }

  function updateTimerUrgent() {
    if (!hudTimerBlock) return;
    hudTimerBlock.classList.toggle(
      'hud-block--timer--urgent',
      !gameOver && timeLeft <= 10 && timeLeft > 0
    );
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
      toastTimer = null;
    }, 2200);
  }

  function clearSelection() {
    firstIdx = null;
    selectedOp = null;
    var ops = document.querySelectorAll('.btn-op');
    var o;
    for (o = 0; o < ops.length; o++) {
      ops[o].classList.remove('btn-op--active');
    }
  }

  function updateHint() {
    if (gameOver) return;
    if (numbers.length === 1) {
      hintText.textContent =
        numbers[0] === 24
          ? '得到 24 了！'
          : '只剩一个数。若不等于 24，可撤销或重开本关。';
      return;
    }
    if (firstIdx === null) {
      hintText.textContent = '先点击一个数字。';
    } else if (selectedOp === null) {
      hintText.textContent = '再点击加减乘除之一。';
    } else {
      hintText.textContent = '再点击另一个数字完成运算。';
    }
  }

  function renderTiles() {
    tileRow.innerHTML = '';
    var idx;
    for (idx = 0; idx < numbers.length; idx++) {
      (function (i) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tile';
        btn.textContent = String(numbers[i]);
        btn.setAttribute('aria-label', '数字 ' + numbers[i]);
        if (firstIdx === i) btn.classList.add('tile--selected');
        btn.addEventListener('click', function () {
          onTileClick(i);
        });
        tileRow.appendChild(btn);
      })(idx);
    }
  }

  function renderOpButtons() {
    var ops = document.querySelectorAll('.btn-op');
    var disabled = numbers.length < 2 || gameOver;
    var o;
    for (o = 0; o < ops.length; o++) {
      ops[o].disabled = disabled;
    }
  }

  function syncUI() {
    var meta = getStageMeta(level);
    if (hudStage) {
      if (meta.isFinal) {
        hudStage.textContent = meta.stageLabel;
      } else {
        hudStage.textContent =
          meta.stageLabel + ' · 第 ' + meta.indexInTier + '/' + meta.tierSize + ' 关';
      }
    }
    if (hudBadge) {
      hudBadge.textContent = meta.isFinal
        ? '终极考验'
        : meta.isExam
          ? '升学考试'
          : '';
      hudBadge.hidden = !meta.isFinal && !meta.isExam;
    }
    renderTiles();
    renderOpButtons();
    btnUndo.disabled = history.length === 0 || gameOver;
    updateHint();
    updateTimerUrgent();
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function tickTimer() {
    if (gameOver) return;
    timeLeft -= 0.1;
    if (timeLeft <= 0) {
      timeLeft = 0;
      hudTime.textContent = formatTime(0);
      if (hudTimerBlock) hudTimerBlock.classList.remove('hud-block--timer--urgent');
      stopTimer();
      gameOver = true;
      syncUI();
      openModal(
        '时间到',
        '本关时限已用完。可以重试本关或重新开始。',
        [
          { label: '重试本关', action: retryLevel },
          { label: '返回介绍', action: backToIntro },
        ]
      );
      return;
    }
    hudTime.textContent = formatTime(timeLeft);
    updateTimerUrgent();
  }

  function startTimer() {
    stopTimer();
    var cfg = getLevelConfig(level);
    timeLeft = cfg.timeSec;
    hudTime.textContent = formatTime(timeLeft);
    if (hudTimerBlock) hudTimerBlock.classList.remove('hud-block--timer--urgent');
    timerId = setInterval(tickTimer, 100);
    updateTimerUrgent();
  }

  function openModal(title, body, actions) {
    modalTitle.textContent = title;
    modalBody.textContent = body;
    modalActions.innerHTML = '';
    var i;
    for (i = 0; i < actions.length; i++) {
      (function (act, isPrimary) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn ' + (isPrimary ? 'btn--primary' : 'btn--ghost');
        b.textContent = act.label;
        b.addEventListener('click', function () {
          modalOverlay.hidden = true;
          act.action();
        });
        modalActions.appendChild(b);
      })(actions[i], i === 0);
    }
    modalOverlay.hidden = false;
  }

  function beginLevel(lvl) {
    level = lvl;
    gameOver = false;
    numbers = generatePuzzle(level);
    history = [];
    clearSelection();
    stopTimer();
    startTimer();
    syncUI();
  }

  function retryLevel() {
    gameOver = false;
    numbers = generatePuzzle(level);
    history = [];
    clearSelection();
    startTimer();
    syncUI();
  }

  function backToIntro() {
    stopTimer();
    gameOver = false;
    if (hudTimerBlock) hudTimerBlock.classList.remove('hud-block--timer--urgent');
    screenPlay.hidden = true;
    screenIntro.hidden = false;
    clearSelection();
  }

  function winLevel() {
    stopTimer();
    gameOver = true;
    syncUI();
    var showGrad = isPromotionExam(level);

    runVictoryCelebration(showGrad, function () {
      if (level >= MAX_LEVEL) {
        openModal(
          '全部通关！',
          '你已经完成终极考验，25 关全部拿下！',
          [
            {
              label: '再玩一次',
              action: function () {
                beginLevel(1);
              },
            },
            { label: '返回介绍', action: backToIntro },
          ]
        );
      } else {
        openModal('第 ' + level + ' 关通过！', '准备好迎接下一关了吗？', [
          {
            label: '下一关',
            action: function () {
              beginLevel(level + 1);
            },
          },
          {
            label: '留在本关',
            action: function () {
              gameOver = false;
              beginLevel(level);
            },
          },
        ]);
      }
    });
  }

  function onTileClick(idx) {
    if (gameOver) return;
    if (numbers.length === 1) return;

    if (firstIdx === null) {
      firstIdx = idx;
      syncUI();
      return;
    }

    if (selectedOp === null) {
      firstIdx = idx;
      syncUI();
      return;
    }

    if (idx === firstIdx) {
      showToast('请选择另一个数字');
      return;
    }

    var res = tryApply(numbers, firstIdx, idx, selectedOp);
    if (!res.ok) {
      showToast(res.msg);
      return;
    }

    history.push(numbers.slice());
    numbers = res.nums;
    clearSelection();

    if (numbers.length === 1 && numbers[0] === 24) {
      winLevel();
      return;
    }

    syncUI();
  }

  var opButtons = document.querySelectorAll('.btn-op');
  var ob;
  for (ob = 0; ob < opButtons.length; ob++) {
    opButtons[ob].addEventListener('click', function (e) {
      var t = e.currentTarget;
      var op = t.getAttribute('data-op');
      if (gameOver || numbers.length < 2) return;
      if (firstIdx === null) {
        showToast('请先点击一个数字');
        return;
      }
      selectedOp = op;
      var ops = document.querySelectorAll('.btn-op');
      var o;
      for (o = 0; o < ops.length; o++) {
        ops[o].classList.toggle('btn-op--active', ops[o] === t);
      }
      updateHint();
    });
  }

  btnUndo.addEventListener('click', function () {
    if (gameOver || history.length === 0) return;
    numbers = history.pop();
    clearSelection();
    syncUI();
  });

  btnResetLevel.addEventListener('click', function () {
    if (gameOver) return;
    numbers = generatePuzzle(level);
    history = [];
    clearSelection();
    stopTimer();
    startTimer();
    syncUI();
  });

  btnStart.addEventListener('click', function () {
    screenIntro.hidden = true;
    screenPlay.hidden = false;
    beginLevel(1);
  });
})();
