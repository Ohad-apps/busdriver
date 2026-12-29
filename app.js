(function () {
  'use strict';

  /* ---------------- locked element ids ---------------- */
  var elBody = document.getElementById('body');
  var elAppBody = document.getElementById('appBody');
  var elCanvas = document.getElementById('gameCanvas');
  var elUiLayer = document.getElementById('uiLayer');
  var elTopBar = document.getElementById('topBar');
  var elBtnPause = document.getElementById('btnPause');
  var elDayChip = document.getElementById('dayChip');
  var elScoreChip = document.getElementById('scoreChip');
  var elScoreLabel = document.getElementById('scoreLabel');
  var elScoreValue = document.getElementById('scoreValue');
  var elStopChip = document.getElementById('stopChip');
  var elFarePanel = document.getElementById('farePanel');
  var elFarePassengers = document.getElementById('farePassengers');
  var elFareChange = document.getElementById('fareChange');
  var elMinimap = document.getElementById('minimap');
  var elMirrorLeft = document.getElementById('mirrorLeft');
  var elMirrorLeftLabel = document.getElementById('mirrorLeftLabel');
  var elMirrorRight = document.getElementById('mirrorRight');
  var elMirrorRightLabel = document.getElementById('mirrorRightLabel');
  var elWheelPanel = document.getElementById('wheelPanel');
  var elSteeringWheel = document.getElementById('steeringWheel');
  var elWheelMark = document.getElementById('wheelMark');
  var elPedalBrake = document.getElementById('pedalBrake');
  var elPedalGas = document.getElementById('pedalGas');
  var elBtnDoors = document.getElementById('btnDoors');
  var elSpeedoPanel = document.getElementById('speedoPanel');
  var elSpeedoLabel = document.getElementById('speedoLabel');
  var elSpeedoValue = document.getElementById('speedoValue');
  var elSpeedoUnit = document.getElementById('speedoUnit');
  var elDayLabel = document.getElementById('dayLabel');
  var elDayValue = document.getElementById('dayValue');
  var elStopLabel = document.getElementById('stopLabel');
  var elStopValue = document.getElementById('stopValue');

  /* ---------------- canvas sizing ---------------- */
  function resizeCanvas() {
    elCanvas.width = Math.max(1, Math.round(window.innerWidth || document.documentElement.clientWidth || 390));
    elCanvas.height = Math.max(1, Math.round(window.innerHeight || document.documentElement.clientHeight || 844));
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  var ctx = elCanvas.getContext('2d');

  /* ---------------- helpers ---------------- */
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function randInt(a, b) {
    return Math.floor(Math.random() * (b - a + 1)) + a;
  }
  function randFloat(a, b) {
    return a + Math.random() * (b - a);
  }
  function pointerPos(e) {
    if (e.touches && e.touches.length) {
      return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    return { x: e.clientX, y: e.clientY };
  }

  /* ---------------- game state ---------------- */
  var G = {
    paused: false,
    speed: 0,
    maxSpeed: 54,
    steer: 0,
    steerTarget: 0,
    wheelAngle: 0,
    wheelTarget: 0,
    laneX: 0,
    routeM: 0,
    day: 1,
    stopIndex: 0,
    totalStops: 8,
    score: 0,
    passengers: 0,
    fare: 0,
    change: 0,
    doorsOpen: false,
    gas: false,
    brake: false,
    fineTimer: 0,
    fineText: '',
    tod: 0.3,
    lights: [],
    cars: [],
    passed: [],
    stopBoarded: false
  };

  var STOP_SPACING = 720;
  var SCALE = 0.13;
  var CAR_COLORS = ['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#3b82f6', '#a855f7'];

  /* ---------------- world ---------------- */
  function initWorld() {
    G.lights = [];
    G.cars = [];
    G.passed = [];
    for (var i = 0; i < G.totalStops; i++) {
      G.lights.push({ dist: STOP_SPACING * (i + 1), state: 0, stateTimer: 0 });
      G.passed.push(false);
    }
    spawnTraffic();
  }

  function spawnTraffic() {
    G.cars = [];
    for (var i = 0; i < 14; i++) {
      G.cars.push(newCar(randFloat(500, 4500)));
    }
  }

  function newCar(dist) {
    return {
      dist: dist,
      lane: randFloat(-1, 1),
      speed: randFloat(16, 38),
      w: 24,
      h: 44,
      color: CAR_COLORS[randInt(0, CAR_COLORS.length - 1)]
    };
  }

  function boardStop() {
    if (G.stopBoarded) return;
    G.stopBoarded = true;
    G.passengers = randInt(1, 6);
    var ticket = 5.50;
    G.fare = G.passengers * ticket;
    G.paid = 50;
    G.change = G.paid - G.fare;
    G.score += G.passengers * 15;
    advanceStop();
  }

  function advanceStop() {
    G.stopIndex++;
    if (G.stopIndex >= G.totalStops) {
      G.stopIndex = 0;
      G.day++;
      if (G.day > 9) {
        G.day = 1;
      }
    }
    G.stopBoarded = false;
  }

  function triggerFine() {
    G.score = clamp(G.score - 50, 0, 1000000);
    G.fineText = 'קנס: נסיעה באור אדום -50 נקודות';
    G.fineTimer = 3;
  }

  /* ---------------- input ---------------- */
  function togglePause() {
    G.paused = !G.paused;
    elBtnPause.textContent = G.paused ? 'המשך' : 'השהיה';
  }
  function toggleDoors() {
    G.doorsOpen = !G.doorsOpen;
    elBtnDoors.textContent = 'דלתות: ' + (G.doorsOpen ? 'פתוחות' : 'סגורות');
    elBtnDoors.classList.toggle('open', G.doorsOpen);
  }

  var wheelActive = false;
  var wheelCenter = { x: 0, y: 0 };

  function getWheelCenter() {
    var r = elSteeringWheel.getBoundingClientRect();
    wheelCenter.x = r.left + r.width / 2;
    wheelCenter.y = r.top + r.height / 2;
  }

  function onWheelDown(e) {
    e.preventDefault();
    wheelActive = true;
    getWheelCenter();
    var p = pointerPos(e);
    G.wheelStartPointer = p;
    G.wheelStartAngle = G.wheelAngle;
    G.wheelStartSteer = Math.sin(G.wheelAngle);
  }
  function onWheelMove(e) {
    if (!wheelActive) return;
    e.preventDefault();
    var p = pointerPos(e);
    var ang = Math.atan2(p.y - wheelCenter.y, p.x - wheelCenter.x);
    var startAng = Math.atan2(G.wheelStartPointer.y - wheelCenter.y, G.wheelStartPointer.x - wheelCenter.x);
    var delta = ang - startAng;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    G.wheelTarget = G.wheelStartAngle + delta;
    G.steerTarget = G.wheelStartSteer + Math.sin(delta);
    G.steerTarget = clamp(G.steerTarget, -1, 1);
  }
  function onWheelUp() {
    wheelActive = false;
    G.wheelTarget = 0;
    G.steerTarget = 0;
  }

  function setPedalGas(on) {
    G.gas = on;
    elPedalGas.classList.toggle('active', on);
  }
  function setPedalBrake(on) {
    G.brake = on;
    elPedalBrake.classList.toggle('active', on);
  }

  elBtnPause.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    togglePause();
  });
  elBtnDoors.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    toggleDoors();
  });
  elSteeringWheel.addEventListener('pointerdown', onWheelDown);
  elPedalGas.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    setPedalGas(true);
  });
  elPedalBrake.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    setPedalBrake(true);
  });
  window.addEventListener('pointermove', onWheelMove);
  window.addEventListener('pointerup', function (e) {
    onWheelUp();
    setPedalGas(false);
    setPedalBrake(false);
  });
  window.addEventListener('pointercancel', function () {
    onWheelUp();
    setPedalGas(false);
    setPedalBrake(false);
  });
  window.addEventListener('pointerout', function (e) {
    if (e.target === elPedalGas || e.target === elPedalBrake) {
      setPedalGas(false);
      setPedalBrake(false);
    }
  });
  window.addEventListener('visibilitychange', function () {
    G.paused = document.hidden;
    elBtnPause.textContent = G.paused ? 'המשך' : 'השהיה';
  });

  /* ---------------- simulation ---------------- */
  function update(dt) {
    if (G.paused) return;

    var accel = G.gas ? 16 : G.brake ? -26 : -1.8;
    G.speed += accel * dt;
    G.speed = clamp(G.speed, 0, G.maxSpeed);

    G.wheelAngle += (G.wheelTarget - G.wheelAngle) * dt * 9;
    G.steer += (G.steerTarget - G.steer) * dt * 5;
    G.laneX += G.steer * G.speed * 0.0018 * dt;
    G.laneX = clamp(G.laneX, -1.15, 1.15);

    G.routeM += G.speed * (1000 / 3600) * dt;
    G.score += G.speed * dt * 0.03;

    G.tod += dt * 0.00025;
    if (G.tod > 1) G.tod -= 1;

    for (var i = 0; i < G.lights.length; i++) {
      var l = G.lights[i];
      l.stateTimer += dt;
      var cycle = l.state === 0 ? 5 : l.state === 1 ? 1.5 : 7;
      if (l.stateTimer > cycle) {
        l.state = (l.state + 1) % 3;
        l.stateTimer = 0;
      }
    }

    for (var i = G.cars.length - 1; i >= 0; i--) {
      var c = G.cars[i];
      c.dist -= (G.speed - c.speed) * dt;
      if (c.dist < -60) {
        c.dist = G.routeM + randFloat(900, 2400);
        c.lane = randFloat(-1, 1);
        c.speed = randFloat(16, 38);
      }
      if (Math.abs(c.dist - G.routeM) < 40 && Math.abs(c.lane - G.laneX) < 0.7) {
        G.speed = Math.max(0, G.speed - 14);
        c.dist = G.routeM - 60;
      }
    }

    if (G.fineTimer > 0) {
      G.fineTimer -= dt;
      if (G.fineTimer < 0) G.fineTimer = 0;
    }

    var target = G.stopIndex;
    var stopDist = STOP_SPACING * (target + 1);
    var near = G.routeM >= stopDist - 30 && G.routeM <= stopDist + 12 && G.speed < 2.5;
    if (near && !G.stopBoarded) {
      boardStop();
    }
    if (!G.passed[target] && G.routeM > stopDist + 3) {
      G.passed[target] = true;
      var light = G.lights[target];
      if (light.state === 0 && G.speed > 2) {
        triggerFine();
      }
    }
  }

  /* ---------------- rendering ---------------- */
  function skyColor() {
    var t = 1 - G.tod;
    var r = Math.round(14 + 130 * t);
    var g = Math.round(30 + 150 * t);
    var b = Math.round(48 + 170 * t);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function drawRoad() {
    var w = elCanvas.width;
    var h = elCanvas.height;
    ctx.fillStyle = G.tod < 0.3 || G.tod > 0.9 ? '#0f1726' : '#2e3b34';
    ctx.fillRect(0, 0, w, h);
    var roadW = w * 0.64;
    var rx = (w - roadW) * 0.5;
    ctx.fillStyle = G.tod < 0.3 || G.tod > 0.9 ? '#162030' : '#3e4c48';
    ctx.fillRect(rx, 0, roadW, h);
    var cx = rx + roadW * 0.5 + G.laneX * 130;
    var dash = 24;
    var gap = 24;
    var phase = (G.routeM * SCALE) % (dash + gap);
    ctx.strokeStyle = G.tod < 0.3 || G.tod > 0.9 ? 'rgba(200,210,230,0.35)' : 'rgba(230,230,220,0.6)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (var y = -dash - gap; y <= h + dash; y += dash + gap) {
      var yy = y - phase;
      var y1 = Math.max(0, yy);
      var y2 = Math.min(h, yy + dash);
      if (y2 > y1) {
        ctx.moveTo(cx, y1);
        ctx.lineTo(cx, y2);
      }
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx, h);
    ctx.moveTo(rx + roadW, 0);
    ctx.lineTo(rx + roadW, h);
    ctx.stroke();
  }

  function drawCar(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - 12, y - 22, 24, 44);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(x - 9, y - 16, 18, 30);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x - 11, y - 24, 4, 4);
    ctx.fillRect(x + 7, y - 24, 4, 4);
  }

  function drawCars() {
    var w = elCanvas.width;
    var h = elCanvas.height;
    for (var i = 0; i < G.cars.length; i++) {
      var c = G.cars[i];
      var rel = c.dist - G.routeM;
      var cy = h * 0.86 - rel * SCALE;
      var cx = w * 0.5 + c.lane * 140;
      if (cy < -52 || cy > h + 12) continue;
      drawCar(cx, cy, c.color);
    }
  }

  function drawLights() {
    var w = elCanvas.width;
    var h = elCanvas.height;
    for (var i = 0; i < G.lights.length; i++) {
      var l = G.lights[i];
      var rel = l.dist - G.routeM;
      var cy = h * 0.86 - rel * SCALE;
      if (cy < -40 || cy > h + 10) continue;
      var cx = w * 0.5 + G.laneX * 0;
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(cx - 88, cy - 9, 176, 3);
      var col = l.state === 0 ? '#ef4444' : l.state === 1 ? '#f59e0b' : '#22c55e';
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy - 30, 7, 0, Math.PI * 2);
      ctx.fill();
      if (i === G.stopIndex) {
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.font = '700 14px system-ui';
        ctx.fillText('תחנה', cx - 24, cy - 48);
      }
    }
  }

  function drawBus() {
    var w = elCanvas.width;
    var h = elCanvas.height;
    var cx = w * 0.5 + G.laneX * 130;
    var cy = h * 0.86;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(G.steer * 0.18);
    ctx.fillStyle = '#0b5ed7';
    ctx.fillRect(-34, -22, 68, 44);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillRect(-26, -16, 16, 8);
    ctx.fillRect(10, -16, 16, 8);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.lineTo(-14, 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -18);
    ctx.lineTo(14, 16);
    ctx.stroke();
    if (G.doorsOpen) {
      ctx.beginPath();
      ctx.moveTo(-14, -18);
      ctx.lineTo(-14, 16);
      ctx.strokeStyle = '#fbbf24';
      ctx.stroke();
    }
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(-22, 14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(22, 14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMinimap() {
    var mx = 12;
    var my = 110;
    var mw = 109;
    var mh = 109;
    var cx = mx + mw / 2;
    var cy0 = my + mh * 0.72;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx, my, mw, mh);
    ctx.beginPath();
    ctx.moveTo(cx, my);
    ctx.lineTo(cx, my + mh);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, cy0, 3, 0, Math.PI * 2);
    ctx.fill();
    for (var i = 0; i < G.totalStops; i++) {
      var rel = STOP_SPACING * (i + 1) - G.routeM;
      var yy = cy0 - rel * 0.06;
      if (yy < my || yy > my + mh) continue;
      ctx.fillStyle = i === G.stopIndex ? '#fbbf24' : 'rgba(255,255,255,0.35)';
      ctx.fillRect(cx - 2, yy - 2, 4, 4);
    }
    for (var i = 0; i < G.cars.length; i++) {
      var c = G.cars[i];
      var rel = c.dist - G.routeM;
      if (rel < 0 || rel > 2000) continue;
      var yy = cy0 - rel * 0.06;
      var xx = cx + c.lane * 26;
      if (yy < my || yy > my + mh || xx < mx || xx > mx + mw) continue;
      ctx.fillStyle = c.color;
      ctx.fillRect(xx - 1.5, yy - 1.5, 3, 3);
    }
  }

  function drawMirror(x, y, side) {
    var w = 117;
    var h = 84;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    var cx = x + w * 0.5;
    var cyBase = y + h - 14;
    var centerLane = side < 0 ? G.laneX - 0.5 : G.laneX + 0.5;
    for (var i = 0; i < G.cars.length; i++) {
      var c = G.cars[i];
      var rel = G.routeM - c.dist;
      if (rel < 6 || rel > 300) continue;
      var onSide = side < 0 ? c.lane < centerLane - 0.25 : c.lane > centerLane + 0.25;
      if (!onSide) continue;
      var yy = cyBase - rel * 0.3;
      var xx = cx + (c.lane - centerLane) * 90;
      if (xx < x + 6 || xx > x + w - 6 || yy < y + 8) continue;
      ctx.fillStyle = c.color;
      ctx.fillRect(xx - 5, yy - 9, 10, 9);
    }
  }

  function drawMirrors() {
    drawMirror(4, 371, -1);
    drawMirror(269, 371, 1);
  }

  function drawFineFlash() {
    if (G.fineTimer <= 0) return;
    var w = elCanvas.width;
    var h = elCanvas.height;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - 110, h * 0.5 - 26, 220, 52, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 17px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(G.fineText, w * 0.5, h * 0.5 + 6);
    ctx.textAlign = 'right';
  }

  function draw() {
    var w = elCanvas.width;
    var h = elCanvas.height;
    ctx.fillStyle = skyColor();
    ctx.fillRect(0, 0, w, h);
    drawRoad();
    drawCars();
    drawLights();
    drawBus();
    drawMinimap();
    drawMirrors();
    drawFineFlash();
  }

  function updateHUD() {
    elScoreLabel.textContent = 'ניקוד:';
    elScoreValue.textContent = Math.round(G.score);
    elDayLabel.textContent = 'יום';
    elDayValue.textContent = G.day;
    elStopLabel.textContent = 'תחנה';
    elStopValue.textContent = (G.stopIndex + 1) + ' / ' + G.totalStops;
    elStopChip.textContent = '';
    elStopChip.appendChild(document.createTextNode('תחנה: '));
    elStopChip.appendChild(elStopLabel);
    elStopChip.appendChild(document.createTextNode(' ' + (G.stopIndex + 1) + ' / ' + G.totalStops));
    elFarePassengers.textContent = 'נוסעים: ' + G.passengers;
    elFareChange.textContent = 'עודף: ₪' + G.change.toFixed(2);
    elSpeedoLabel.textContent = 'מהירות';
    elSpeedoValue.textContent = Math.round(G.speed);
    elSpeedoUnit.textContent = 'קמ״ש';
    elMirrorLeftLabel.textContent = 'מראה שמאל';
    elMirrorRightLabel.textContent = 'מראה ימין';
    elSpeedoLabel.textContent = 'מהירות';
  }

  /* ---------------- loop ---------------- */
  var lastTime = performance.now();
  function loop(now) {
    var dt = (now - lastTime) / 1000;
    lastTime = now;
    if (!isFinite(dt) || dt > 0.2) dt = 0.016;
    update(dt);
    draw();
    updateHUD();
    var r = elSteeringWheel.getBoundingClientRect();
    elSteeringWheel.style.transform = 'rotate(' + G.wheelAngle + 'rad)';
    elWheelMark.style.transform = 'translate(-50%, -50%) rotate(' + (-G.wheelAngle) + 'rad)';
    requestAnimationFrame(loop);
  }

  function initUI() {
    elBody.dir = 'rtl';
    elUiLayer.style.pointerEvents = 'none';
    var unused = elAppBody.clientHeight + elTopBar.clientHeight + elScoreChip.clientHeight + elFarePanel.clientHeight + elWheelPanel.clientHeight + elSpeedoPanel.clientHeight + elMinimap.clientHeight;
    elMinimap.textContent = 'מפה';
    return unused;
  }

  initWorld();
  initUI();
  updateHUD();
  elSpeedoUnit.textContent = 'קמ״ש';
  lastTime = performance.now();
  requestAnimationFrame(loop);
}());
