/* Lennard office map, portfolio demo: the approved build, with the office buttons and phone numbers left unlinked. */
(() => {
  'use strict';
  const data = window.LENNARD_MAP_DATA;
  if (!data) return;
  const $ = id => document.getElementById(id);
  const root = $('office-experience'),
    map = $('map'),
    svg = $('geography'),
    world = $('map-world'),
    markers = $('markers'),
    card = $('office-card');
  const NS = 'http://www.w3.org/2000/svg',
    offices = data.offices;
  const zoomControls = map.querySelector('.lm-zoom');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    region: 'canada',
    selected: null,
    lastActivatedOffice: null,
    opener: null,
    animation: 0,
    camera: { cx: 500, cy: data.height / 2, s: 1 },
    width: 800,
    height: 560,
    get reducedMotion() {
      return media.matches;
    },
  };
  const pinNodes = new Map(),
    retiringPins = new Map();
  let clusterLayout = '',
    clusterCardReveal = null;
  const CLUSTER_MORPH_MS = 520;
  let clickAfterDrag = false,
    hoverTimer = 0,
    suppressFocus = false;
  let entranceTimer = 0,
    pendingCardReveal = null,
    pendingOfficeSelection = null,
    cameraTarget = null,
    cameraMotion = null,
    renderFrame = 0,
    closeMotion = null,
    cardHold = null,
    cardGlide = null,
    morphOrigin = null;
  const MAX_ZOOM = 160;
  let wheelMotion = null;
  function stopWheelZoom() {
    if (wheelMotion) cancelAnimationFrame(wheelMotion.frame);
    wheelMotion = null;
  }
  function replayEntrance() {
    clearTimeout(entranceTimer);
    root.classList.remove('lm-enter-active', 'lm-enter-pending');
    if (media.matches) return;
    root.classList.add('lm-enter-pending');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        root.classList.remove('lm-enter-pending');
        root.classList.add('lm-enter-active');
        entranceTimer = setTimeout(() => root.classList.remove('lm-enter-active'), 1550);
      })
    );
  }
  const icon =
    '<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M0.18 1.4767 C0.18 1.1324 0.3116 0.7881 0.5739 0.5254 C1.0992 0 1.9511 0 2.4765 0.5254 L11.9511 10 L2.4765 19.4746 C1.9511 20 1.0992 20 0.5739 19.4746 C0.0489 18.9492 0.0489 18.0979 0.5739 17.572 L8.1463 10 L0.5739 2.428 C0.3116 2.1653 0.18 1.821 0.18 1.4767Z"/></svg>';
  const pinIcon =
    '<svg class="lm-pin-art" viewBox="0 0 44 44" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd"/></svg>';
  const overview = document.createElementNS(NS, 'g');
  world.append(overview);
  // An uncharted-area texture distinguishes the excluded US side from actual water.
  const defs = document.createElementNS(NS, 'defs'),
    outsidePattern = document.createElementNS(NS, 'pattern');
  outsidePattern.id = 'outside-canada-pattern';
  outsidePattern.setAttribute('patternUnits', 'userSpaceOnUse');
  outsidePattern.setAttribute('width', '16');
  outsidePattern.setAttribute('height', '16');
  const outsideTint = document.createElementNS(NS, 'rect');
  outsideTint.setAttribute('width', '16');
  outsideTint.setAttribute('height', '16');
  outsideTint.setAttribute('fill', 'var(--map-land)');
  outsideTint.setAttribute('fill-opacity', '.18');
  outsidePattern.append(outsideTint);
  const hatch = document.createElementNS(NS, 'line');
  for (const [key, value] of Object.entries({
    x1: 0,
    y1: 16,
    x2: 16,
    y2: 0,
    stroke: 'var(--map-label)',
    'stroke-opacity': 0.13,
    'stroke-width': 0.8,
  }))
    hatch.setAttribute(key, value);
  outsidePattern.append(hatch);
  defs.append(outsidePattern);
  svg.prepend(defs);
  function pathNode(d, className, parent) {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('d', d);
    if (className) el.setAttribute('class', className);
    parent.append(el);
    return el;
  }
  for (const p of data.provinces) {
    const el = pathNode(p.path, '', overview);
    el.dataset.province = p.name;
  }
  for (const l of data.lakes) pathNode(l.path, 'lm-lake', overview);
  const regionLayers = new Map(
    (data.regions || []).map(r => [
      r.id,
      { ...r, group: null, promise: null, roads: [], failed: false },
    ])
  );
  const rad = Math.PI / 180,
    projectionN = (Math.sin(50 * rad) + Math.sin(70 * rad)) / 2,
    projectionC = Math.cos(50 * rad) ** 2 + 2 * projectionN * Math.sin(50 * rad),
    projectionRho0 = Math.sqrt(projectionC - 2 * projectionN * Math.sin(60 * rad)) / projectionN;
  function northUpAngle(c) {
    const p = data.projection,
      t = Math.max(0, Math.min(1, (c.s - 1.6) / 2.4));
    return (
      Math.atan2(c.cx / p.scale + p.minX, c.cy / p.scale + p.minY + projectionRho0) *
      t *
      t *
      (3 - 2 * t)
    );
  }
  function viewAngle(c) {
    return Number.isFinite(c.angle) ? c.angle : northUpAngle(c);
  }
  function worldVector(x, y, c) {
    const a = viewAngle(c),
      co = Math.cos(a),
      si = Math.sin(a);
    return [(co * x + si * y) / c.s, (-si * x + co * y) / c.s];
  }
  function placeAt(c, point, x, y) {
    const next = { ...c };
    for (let i = 0; i < 4; i++) {
      const d = worldVector(x - state.width / 2, y - state.height / 2, next);
      next.cx = point[0] - d[0];
      next.cy = point[1] - d[1];
    }
    return next;
  }
  function cameraBounds(c) {
    const a = viewAngle(c),
      co = Math.abs(Math.cos(a)),
      si = Math.abs(Math.sin(a)),
      w = (co * state.width + si * state.height) / 2 / c.s,
      h = (si * state.width + co * state.height) / 2 / c.s;
    return [c.cx - w, c.cy - h, c.cx + w, c.cy + h];
  }
  function intersects(a, b) {
    return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
  }
  function setVisible(node, visible) {
    const display = visible ? '' : 'none';
    if (node.style.display !== display) node.style.display = display;
  }
  function scheduleRender() {
    if (!renderFrame && !state.animation && !wheelMotion)
      renderFrame = requestAnimationFrame(() => {
        renderFrame = 0;
        render();
      });
  }
  function activeProvince() {
    return state.region === 'canada'
      ? null
      : state.selected?.province || offices.find(o => o.region === state.region)?.province;
  }
  function updateProvinceStyles() {
    world
      .querySelectorAll('[data-province]')
      .forEach(p => (p.dataset.active = String(p.dataset.province === activeProvince())));
  }
  function makeGeography(detail, parent, level, before = null) {
    const group = document.createElementNS(NS, 'g');
    group.dataset.detailLevel = level;
    parent.insertBefore(group, before);
    const [x, y, x2, y2] = detail.bounds,
      water = document.createElementNS(NS, 'rect');
    for (const [key, value] of Object.entries({
      x,
      y,
      width: x2 - x,
      height: y2 - y,
      class: 'lm-detail-water',
    }))
      water.setAttribute(key, value);
    group.append(water);
    const tilesNode = document.createElementNS(NS, 'g');
    group.append(tilesNode);
    if (detail.excluded) pathNode(detail.excluded, 'lm-excluded-area', group);
    if (detail.border) pathNode(detail.border, 'lm-international-border', group);
    return { group, tilesNode, tiles: detail.tiles.map(tile => ({ ...tile, node: null })) };
  }
  function drawGeography(level, view) {
    for (const tile of level.tiles) {
      const visible = intersects(view, tile.bounds);
      if (visible && !tile.node) {
        const node = document.createElementNS(NS, 'g');
        level.tilesNode.append(node);
        tile.node = node;
        for (const p of tile.provinces) {
          const fill = pathNode(p.fill, 'lm-detail-land', node);
          fill.dataset.province = p.name;
          fill.dataset.active = String(p.name === activeProvince());
          pathNode(p.stroke, 'lm-detail-border', node);
        }
        if (tile.lakes) pathNode(tile.lakes, 'lm-lake', node);
      }
      if (tile.node) setVisible(tile.node, visible);
    }
  }
  function ensureDetails(c) {
    if (c.s < 2.8) return;
    const view = cameraBounds(c);
    for (const region of regionLayers.values()) {
      if (!intersects(view, region.bounds)) continue;
      if (!region.group) {
        if (region.promise || region.failed) continue;
        region.promise = fetch(region.url)
          .then(response => {
            if (!response.ok) throw Error('Map detail unavailable');
            return response.json();
          })
          .then(detail => {
            const group = document.createElementNS(NS, 'g');
            group.style.display = 'none';
            group.dataset.region = region.id;
            world.append(group);
            region.group = group;
            region.base = makeGeography(detail, group, 'regional');
            const roads = document.createElementNS(NS, 'g');
            roads.setAttribute('class', 'lm-roads');
            group.append(roads);
            region.roadLayer = roads;
            region.roads = detail.roads.map(road => ({
              ...road,
              node: null,
              minScale: road.kind === 'access' ? 14 : 2.8,
            }));
            ensureDetails(cameraTarget || state.camera);
            scheduleRender();
          })
          .catch(() => {
            region.failed = true;
            $('retry-map-detail').hidden = false;
          })
          .finally(() => (region.promise = null));
      }
      if (
        region.group &&
        c.s >= 80 &&
        region.fineUrl &&
        !region.fine &&
        !region.finePromise &&
        !region.fineFailed
      ) {
        region.finePromise = fetch(region.fineUrl)
          .then(response => {
            if (!response.ok) throw Error('Fine map detail unavailable');
            return response.json();
          })
          .then(detail => {
            region.fine = makeGeography(detail, region.group, 'fine', region.roadLayer);
            region.fine.group.style.display = 'none';
            scheduleRender();
          })
          .catch(() => {
            region.fineFailed = true;
            $('retry-map-detail').hidden = false;
          })
          .finally(() => (region.finePromise = null));
      }
    }
  }
  function detailTarget(scale, inView, coversView, journey) {
    return scale >= 2.8 &&
      inView &&
      (!journey || (coversView && (!journey.fly || journey.progress >= 0.78)))
      ? 1
      : 0;
  }
  function detailFadeDuration(layer, target, journey) {
    if (!target && journey) return 140;
    if (target && layer.fadeTarget === 1) return layer.fadeDuration || 480;
    return target && journey?.anchor ? 720 : 480;
  }
  function fadeGeography(layer, target, now, duration = 480) {
    if (layer.fadeTarget !== target || layer.fadeDuration !== duration) {
      layer.fadeFrom = layer.opacity || 0;
      layer.fadeTarget = target;
      layer.fadeDuration = duration;
      layer.fadeStart = layer.fadeFrom === target ? now - duration : now;
    }
    const t = media.matches ? 1 : Math.min(1, (now - layer.fadeStart) / duration),
      e = t * t * (3 - 2 * t);
    layer.opacity = layer.fadeFrom + (target - layer.fadeFrom) * e;
    const opacity = String(layer.opacity);
    if (layer.group.style.opacity !== opacity) layer.group.style.opacity = opacity;
    return t < 1;
  }
  function renderGeography(c) {
    const view = cameraBounds(c),
      now = performance.now();
    outsidePattern.setAttribute(
      'patternTransform',
      `rotate(${-viewAngle(c) / rad}) scale(${1 / c.s})`
    );
    let covered = false,
      fading = false;
    for (const region of regionLayers.values()) {
      if (!region.group) continue;
      const b = region.bounds,
        inView = intersects(view, b),
        coversView = b[0] <= view[0] && b[1] <= view[1] && b[2] >= view[2] && b[3] >= view[3],
        journey =
          state.animation && (cameraMotion?.fly || cameraMotion?.anchor) ? cameraMotion : null;
      const target = detailTarget(c.s, inView, coversView, journey),
        fadeDuration = detailFadeDuration(region, target, journey);
      const regionalFading = fadeGeography(region, target, now, fadeDuration);
      fading = regionalFading || fading;
      setVisible(region.group, inView && region.opacity > 0.001);
      if (region.fine) {
        const fineTarget = target && c.s >= 80 ? 1 : 0,
          fineFading = fadeGeography(
            region.fine,
            fineTarget,
            now,
            detailFadeDuration(region.fine, fineTarget, journey)
          );
        fading = fineFading || fading;
        setVisible(region.fine.group, region.fine.opacity > 0.001);
      }
      if (!inView || region.opacity <= 0.001) continue;
      const showBase = !region.fine || region.fine.opacity < 1;
      setVisible(region.base.group, showBase);
      if (showBase) drawGeography(region.base, view);
      if (region.fine?.opacity > 0.001) drawGeography(region.fine, view);
      covered = covered || (region.opacity === 1 && coversView);
      region.roadLayer.style.opacity = String(Math.max(0, Math.min(1, (c.s - 2.8) / 5)));
      for (const road of region.roads) {
        const show = c.s >= road.minScale && intersects(view, road.bounds);
        if (show && !road.node) {
          const tile = document.createElementNS(NS, 'g');
          region.roadLayer.append(tile);
          road.node = tile;
          for (const treatment of ['casing', 'line'])
            pathNode(road.path, `lm-road lm-road-${road.kind} lm-road-${treatment}`, tile);
        }
        if (road.node) setVisible(road.node, show);
        if (show && road.minScale > 2.8) {
          const opacity = String(Math.min(1, (c.s - road.minScale) / 8));
          if (road.node.style.opacity !== opacity) road.node.style.opacity = opacity;
        }
      }
    }
    setVisible(overview, !covered);
    if (fading) scheduleRender();
  }
  $('retry-map-detail').addEventListener('click', () => {
    for (const region of regionLayers.values()) {
      region.failed = false;
      region.fineFailed = false;
    }
    $('retry-map-detail').hidden = true;
    ensureDetails(state.camera);
  });
  // Keep the map free of geographic labels; office names belong to their pins.
  function announce(text) {
    $('map-status').textContent = text;
  }
  function project(point, c = state.camera) {
    const a = viewAngle(c),
      co = Math.cos(a),
      si = Math.sin(a),
      x = point[0] - c.cx,
      y = point[1] - c.cy;
    return [(co * x - si * y) * c.s + state.width / 2, (si * x + co * y) * c.s + state.height / 2];
  }
  function unproject(x, y, c = state.camera) {
    const d = worldVector(x - state.width / 2, y - state.height / 2, c);
    return [c.cx + d[0], c.cy + d[1]];
  }
  function fullCamera() {
    return {
      cx: 500,
      cy: data.height / 2,
      s: Math.min((state.width - 72) / 1000, (state.height - 64) / data.height),
    };
  }
  function clampCamera(c) {
    const min = fullCamera().s;
    return {
      ...c,
      cx: Math.min(1120, Math.max(-120, c.cx)),
      cy: Math.min(data.height + 100, Math.max(-100, c.cy)),
      s: Math.min(MAX_ZOOM, Math.max(min, c.s)),
    };
  }
  function boundsCamera(items, padding = 80, minSpan = 7) {
    const xs = items.map(o => o.point[0]),
      ys = items.map(o => o.point[1]);
    let next = {
      cx: (Math.min(...xs) + Math.max(...xs)) / 2,
      cy: (Math.min(...ys) + Math.max(...ys)) / 2,
      s: 4,
    };
    for (let i = 0; i < 3; i++) {
      const a = viewAngle(next),
        co = Math.cos(a),
        si = Math.sin(a),
        points = items.map(o => {
          const x = o.point[0] - next.cx,
            y = o.point[1] - next.cy;
          return [co * x - si * y, si * x + co * y];
        }),
        x0 = Math.min(...points.map(p => p[0])),
        x1 = Math.max(...points.map(p => p[0])),
        y0 = Math.min(...points.map(p => p[1])),
        y1 = Math.max(...points.map(p => p[1])),
        mx = (x0 + x1) / 2,
        my = (y0 + y1) / 2;
      next = {
        cx: next.cx + co * mx + si * my,
        cy: next.cy - si * mx + co * my,
        s: Math.min(
          (state.width - padding * 2) / Math.max(minSpan, x1 - x0),
          (state.height - padding * 2) / Math.max(minSpan, y1 - y0)
        ),
      };
    }
    return clampCamera(next);
  }
  function clusterCamera(items) {
    const next = boundsCamera(items, 90, 5);
    if (items.length > 2 && items.every(o => o.overviewGroup === 'gta')) {
      const neighbours = data.offices.filter(o => o.overviewGroup === 'gta');
      next.s *= 0.75;
      next.cx = neighbours.reduce((sum, o) => sum + o.point[0], 0) / neighbours.length;
      next.cy = neighbours.reduce((sum, o) => sum + o.point[1], 0) / neighbours.length;
    }
    if (items.length === 2) {
      const gap = Math.hypot(
        items[0].point[0] - items[1].point[0],
        items[0].point[1] - items[1].point[1]
      );
      if (gap > 0) next.s = Math.max(next.s, 50 / gap);
    }
    return clampCamera(next);
  }
  function cameraFor(region) {
    if (region === 'canada') return fullCamera();
    if (region === 'ontario')
      return boundsCamera(
        offices.filter(o => o.province === 'Ontario'),
        75,
        30
      );
    if (region === 'gta')
      return boundsCamera(
        offices.filter(o => o.overviewGroup === 'gta'),
        95,
        11
      );
    const members = offices.filter(o => o.region === region);
    if (!members.length) return fullCamera();
    if (members.length > 1) return boundsCamera(members, 90, 5);
    const office = members[0];
    return {
      cx: office.point[0],
      cy: office.point[1],
      s: Math.max(office.zoom || 35, state.width / 26, state.height / 16),
    };
  }
  function finishCamera() {
    state.animation = 0;
    cameraTarget = null;
    cameraMotion = null;
    const reveal = pendingCardReveal;
    pendingCardReveal = null;
    if (reveal) {
      if (state.selected && pinNodes.has(state.selected.id)) reveal();
      else closeCard(false);
    }
    scheduleRender();
  }
  function officeTravelDuration(from, to) {
    const distance = Math.hypot(to.cx - from.cx, to.cy - from.cy),
      t = Math.max(0, Math.min(1, (distance - 80) / 500));
    return Math.round(1500 + 1500 * t * t * (3 - 2 * t));
  }
  function vancouverJourney(fromRegion, toRegion) {
    return (
      fromRegion !== toRegion &&
      toRegion !== 'canada' &&
      (fromRegion === 'vancouver' || toRegion === 'vancouver')
    );
  }
  function journeyOptions(
    fromRegion,
    toRegion,
    from,
    to,
    { officeChange = false, duration = 740 } = {}
  ) {
    const returning = toRegion === 'canada',
      overview = fromRegion === 'canada' && !returning,
      regional =
        !officeChange &&
        ((fromRegion === 'ontario' && toRegion === 'gta') ||
          (fromRegion === 'gta' && toRegion === 'ontario')),
      direct = overview || regional,
      fly = !returning && !direct && (officeChange || vancouverJourney(fromRegion, toRegion));
    return {
      duration: returning
        ? 1800
        : overview
          ? 3000
          : regional
            ? 1500
            : fly
              ? officeTravelDuration(from, to)
              : duration,
      easeInOut: true,
      fly,
      anchor: direct || returning,
      ...(returning ? { focusPoint: [from.cx, from.cy] } : {}),
    };
  }
  function anchoredCamera(from, to, s, angle, t, point = [to.cx, to.cy]) {
    const start = project(point, from),
      end = project(point, to),
      offset = worldVector(
        start[0] + (end[0] - start[0]) * t - state.width / 2,
        start[1] + (end[1] - start[1]) * t - state.height / 2,
        { s, angle }
      );
    return { cx: point[0] - offset[0], cy: point[1] - offset[1], s, angle };
  }
  function officeMoveOptions(
    fromRegion,
    office,
    next,
    { officeJourney = false, afterClose = false } = {}
  ) {
    const options = journeyOptions(fromRegion, office.region, state.camera, next, {
        officeChange: officeJourney,
        duration: 1000,
      }),
      [x, y] = project(office.point),
      scaleRatio = Math.max(next.s / state.camera.s, state.camera.s / next.s),
      nearby =
        afterClose &&
        x >= 0 &&
        x <= state.width &&
        y >= 0 &&
        y <= state.height &&
        scaleRatio <= 2.5;
    return {
      ...options,
      ...(nearby ? { duration: 180, fly: false, anchor: true } : {}),
      focusPoint: office.point,
    };
  }
  function moveTo(
    next,
    animate = true,
    {
      duration = 740,
      easeInOut = false,
      fly = false,
      anchor = false,
      focusPoint = null,
      retainAngle = false,
    } = {}
  ) {
    stopWheelZoom();
    cancelAnimationFrame(state.animation);
    next = clampCamera(next);
    next.angle = retainAngle ? viewAngle(next) : northUpAngle(next);
    ensureDetails(next);
    cameraTarget = next;
    if (!animate || media.matches) {
      state.camera = next;
      render();
      finishCamera();
      return;
    }
    const from = { ...state.camera },
      start = performance.now(),
      fromAngle = viewAngle(from);
    cameraMotion = { started: start, duration, easeInOut, fly, anchor, focusPoint, progress: 0 };
    const smooth = t => {
      t = Math.max(0, Math.min(1, t));
      return t * t * (3 - 2 * t);
    };
    const scaleBetween = (a, b, t) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t);
    const fit = Math.min(
      (state.width - 96) / Math.max(1, Math.abs(next.cx - from.cx)),
      (state.height - 96) / Math.max(1, Math.abs(next.cy - from.cy))
    );
    const wide = Math.max(fullCamera().s, Math.min(from.s * 0.72, next.s * 0.72, fit));
    function frame(now) {
      const t = Math.min(1, (now - start) / duration),
        e = fly ? smooth((t - 0.22) / 0.56) : easeInOut ? smooth(t) : 1 - (1 - t) ** 4;
      const s = fly
        ? t < 0.38
          ? scaleBetween(from.s, wide, smooth(t / 0.38))
          : t > 0.62
            ? scaleBetween(wide, next.s, smooth((t - 0.62) / 0.38))
            : wide
        : scaleBetween(from.s, next.s, e);
      const rotationEase = smooth(t);
      cameraMotion.progress = t;
      const angle = fromAngle + (next.angle - fromAngle) * rotationEase;
      state.camera = anchor
        ? anchoredCamera(from, next, s, angle, e, focusPoint || [next.cx, next.cy])
        : {
            cx: from.cx + (next.cx - from.cx) * e,
            cy: from.cy + (next.cy - from.cy) * e,
            s,
            angle,
          };
      render();
      if (t < 1) state.animation = requestAnimationFrame(frame);
      else finishCamera();
    }
    state.animation = requestAnimationFrame(frame);
  }
  function officeCamera(office) {
    const next = cameraFor(office.region);
    next.cx = office.point[0];
    next.cy = office.point[1];
    next.s = office.region === 'vancouver' ? Math.max(next.s, office.zoom) : office.zoom;
    if (innerWidth < 768) {
      next.s = Math.max(next.s, 35);
      return placeAt(next, office.point, state.width * 0.22, state.height - 28);
    }
    return next;
  }
  function setRegion(region, { animate = true, close = true, move = true } = {}) {
    const previousRegion = state.region;
    clearTimeout(hoverTimer);
    state.region = region;
    if (close) {
      state.lastActivatedOffice = null;
      closeCard(false);
    }
    const names = {
      canada: 'Canada',
      ontario: 'Ontario',
      gta: 'Greater Toronto',
      vancouver: 'Vancouver',
    };
    updateProvinceStyles();
    if (move) {
      const next = cameraFor(region);
      moveTo(next, animate, journeyOptions(previousRegion, region, state.camera, next));
    }
    announce(
      (names[region] || offices.find(o => o.region === region)?.area || region) + ' map view'
    );
  }
  function clusterGroup(items) {
    const worldPoint = [
      items.reduce((s, o) => s + o.point[0], 0) / items.length,
      items.reduce((s, o) => s + o.point[1], 0) / items.length,
    ];
    return {
      items,
      key: items
        .map(o => o.id)
        .sort()
        .join('|'),
      worldPoint,
      point: project(worldPoint),
    };
  }
  function clusters() {
    let groups = offices
      .map(o => clusterGroup([o]))
      .filter(
        g =>
          g.point[0] >= 0 &&
          g.point[0] <= state.width &&
          g.point[1] >= 0 &&
          g.point[1] <= state.height
      );
    let merged = true;
    while (merged) {
      merged = false;
      outer: for (let i = 0; i < groups.length; i++)
        for (let j = i + 1; j < groups.length; j++) {
          if (
            Math.hypot(
              groups[i].point[0] - groups[j].point[0],
              groups[i].point[1] - groups[j].point[1]
            ) < 47
          ) {
            groups[i] = clusterGroup([...groups[i].items, ...groups[j].items]);
            groups.splice(j, 1);
            merged = true;
            break outer;
          }
        }
    }
    return groups;
  }
  // Cluster motion stays in map coordinates, so it follows camera translation and rotation.
  // Supplied 21x28 contour, uniformly sized to 30px with its tip fixed at (22,22).
  // Both endpoints use four cubics in the same order for reversible interpolation.
  const PIN_SHAPE = [
      [10.5, 0],
      [4.70143, 0],
      [0, 4.70143],
      [0, 10.5],
      [0, 16.2986],
      [10.5, 28],
      [10.5, 28],
      [10.5, 28],
      [21, 16.2986],
      [21, 10.5],
      [21, 4.70143],
      [16.2986, 0],
      [10.5, 0],
    ].map(([x, y]) => [22 + ((x - 10.5) * 30) / 28, 22 + ((y - 28) * 30) / 28]),
    CIRCLE_SHAPE = [
      [0, -1],
      [-0.5522847498307936, -1],
      [-1, -0.5522847498307936],
      [-1, 0],
      [-1, 0.5522847498307936],
      [-0.5522847498307936, 1],
      [0, 1],
      [0.5522847498307936, 1],
      [1, 0.5522847498307936],
      [1, 0],
      [1, -0.5522847498307936],
      [0.5522847498307936, -1],
      [0, -1],
    ];
  function markerPath(size, shape) {
    const points = CIRCLE_SHAPE.map((p, i) =>
      p.map((v, j) => {
        const c = 22 + (v * size) / 2;
        return +(c + (PIN_SHAPE[i][j] - c) * shape).toFixed(3);
      })
    );
    let d = 'M' + points[0].join(',');
    for (let i = 1; i < points.length; i += 3)
      d +=
        'C' +
        points
          .slice(i, i + 3)
          .map(p => p.join(','))
          .join(' ');
    return d + 'Z';
  }
  function clusterEase(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }
  function markerZoomScale() {
    return 1 + 0.3 * clusterEase((state.camera.s - 4) / 20);
  }
  function clusterPose(pin, now) {
    const motion = pin.clusterMotion;
    if (!motion || media.matches)
      return {
        point: pin.mapGroup.worldPoint,
        size: pin.mapGroup.items.length > 1 ? 34 : 18,
        progress: 1,
        active: false,
      };
    const progress = Math.max(0, Math.min(1, (now - motion.start) / CLUSTER_MORPH_MS)),
      e = clusterEase(progress);
    return {
      point: motion.from.map((v, i) => v + (pin.mapGroup.worldPoint[i] - v) * e),
      size:
        motion.size +
        ((motion.retiring ? 8 : pin.mapGroup.items.length > 1 ? 34 : 18) - motion.size) * e,
      progress,
      active: progress < 1,
    };
  }
  function clusterScreenPoint(point) {
    const [x, y] = project(point);
    return [
      Math.max(24, Math.min(state.width - 24, x)),
      Math.max(40 * markerZoomScale(), Math.min(state.height - 24, y)),
    ];
  }
  function clusterShape(pin, progress) {
    const motion = pin.clusterMotion,
      to = motion?.retiring ? 0 : pin.mapGroup.items.length === 1 ? 1 : 0;
    if (!motion) return to;
    const from = motion.shape || 0;
    return from + (to - from) * clusterEase(progress);
  }
  function clusterSnapshot(pin, now) {
    const pose = clusterPose(pin, now);
    return {
      group: pin.retiredGroup || pin.mapGroup,
      point: unproject(...clusterScreenPoint(pose.point)),
      size: pose.size,
      shape: clusterShape(pin, pose.progress),
    };
  }
  function clusterSources(group, previous, visibleIds) {
    const sources = previous
      .map(source => ({
        ...source,
        weight: group.items.filter(o => source.group.items.some(p => p.id === o.id)).length,
      }))
      .filter(source => source.weight);
    return sources.length &&
      group.items.every(o => sources.some(source => source.group.items.some(p => p.id === o.id))) &&
      sources.every(source => source.group.items.every(o => visibleIds.has(o.id)))
      ? sources
      : [];
  }
  function clusterOrigin(sources) {
    const total = sources.reduce((sum, source) => sum + source.weight, 0);
    return {
      point: [0, 1].map(
        i => sources.reduce((sum, source) => sum + source.point[i] * source.weight, 0) / total
      ),
      size: sources.reduce((sum, source) => sum + source.size * source.weight, 0) / total,
      shape: sources.reduce((sum, source) => sum + source.shape * source.weight, 0) / total,
    };
  }
  function reconcileClusterPins(groups, now) {
    const layout = groups
      .map(group => group.key)
      .sort()
      .join(';');
    if (media.matches) {
      for (const pin of retiringPins.values()) pin.remove();
      retiringPins.clear();
      for (const pin of pinNodes.values()) pin.clusterMotion = null;
    }
    if (layout === clusterLayout) return;
    const previous = [...pinNodes.values()].map(pin => clusterSnapshot(pin, now)),
      retired = new Map([...retiringPins].map(([key, pin]) => [key, clusterSnapshot(pin, now)])),
      live = new Set(groups.map(group => group.key)),
      visibleIds = new Set(groups.flatMap(group => group.items.map(o => o.id)));
    for (const group of groups) {
      if (pinNodes.has(group.key)) continue;
      const pin = createMarker(group),
        sources = clusterSources(group, previous, visibleIds),
        returning = retired.get(group.key);
      pin.mapGroup = group;
      if (!media.matches && (returning || sources.length)) {
        const origin = returning || clusterOrigin(sources);
        pin.clusterMotion = {
          from: origin.point,
          size: origin.size,
          shape: origin.shape || 0,
          start: now,
          merging: !returning && sources.length > 1,
        };
        if (pin.clusterMotion.merging) pin.clusterMotion.size = 8;
      }
      pinNodes.set(group.key, pin);
    }
    // Retired shapes are inert spans; only current membership groups remain buttons.
    for (const [key, pin] of [...retiringPins]) {
      pin.remove();
      retiringPins.delete(key);
      if (live.has(key) || media.matches) continue;
      const snapshot = retired.get(key),
        destination = groups.find(
          group =>
            group.items.length > snapshot.group.items.length &&
            snapshot.group.items.every(o => group.items.some(p => p.id === o.id))
        );
      if (destination && pinNodes.get(destination.key)?.clusterMotion && snapshot.size > 8.1)
        retireClusterPin(key, snapshot, destination, now);
    }
    for (const [key, pin] of pinNodes) {
      if (live.has(key)) continue;
      const snapshot = previous.find(source => source.group.key === key),
        destination = groups.find(
          group =>
            group.items.length > snapshot.group.items.length &&
            snapshot.group.items.every(o => group.items.some(p => p.id === o.id))
        );
      if (!media.matches && destination && pinNodes.get(destination.key)?.clusterMotion)
        retireClusterPin(key, snapshot, destination, now);
      if (document.activeElement === pin) map.focus({ preventScroll: true });
      pin.remove();
      pinNodes.delete(key);
    }
    clusterLayout = layout;
  }
  function retireClusterPin(key, snapshot, destination, now) {
    const pin = document.createElement('span');
    pin.className = 'lm-marker lm-cluster-retiring';
    pin.setAttribute('aria-hidden', 'true');
    pin.mapGroup = destination;
    pin.clusterMotion = {
      from: snapshot.point,
      size: snapshot.size,
      shape: snapshot.shape,
      start: now,
      retiring: true,
    };
    pin.retiredGroup = snapshot.group;
    pin.innerHTML = pinIcon;
    pin.artPath = pin.querySelector('path');
    markers.append(pin);
    retiringPins.set(key, pin);
  }
  function paintClusterPin(pin, now) {
    const pose = clusterPose(pin, now),
      motion = pin.clusterMotion,
      [x, y] = clusterScreenPoint(pose.point);
    pin.visualPoint = [x, y];
    pin.style.translate = `${x - 22}px ${y - 22}px`;
    pin.classList.toggle('is-cluster-morph', pose.active);
    const artShape = clusterShape(pin, pose.progress),
      artKey = pose.size.toFixed(3) + ':' + artShape.toFixed(4);
    if (pin.artKey !== artKey) {
      pin.artPath.setAttribute('d', markerPath(pose.size, artShape));
      pin.artKey = artKey;
    }
    const visualScale = +(1 + (markerZoomScale() - 1) * artShape).toFixed(4);
    if (pin.visualScale !== visualScale) {
      pin.artPath.setAttribute(
        'transform',
        'translate(22 22) scale(' + visualScale + ') translate(-22 -22)'
      );
      pin.visualScale = visualScale;
    }
    if (pose.active) {
      const retiring = motion.retiring,
        shape = clusterShape(pin, pose.progress);
      pin.style.setProperty('--cluster-size', pose.size + 'px');
      pin.style.setProperty('--cluster-border', '2px');
      pin.style.setProperty('--cluster-round', 50 * (1 - shape) + '%');
      pin.style.setProperty('--cluster-lift', -5 * shape + 'px');
      pin.style.setProperty('--cluster-turn', '-45deg');
      pin.style.setProperty(
        '--cluster-opacity',
        String(
          retiring
            ? 1 - clusterEase((pose.progress - 0.6) / 0.4)
            : motion.merging
              ? clusterEase(pose.progress / 0.75)
              : 1
        )
      );
      pin.style.setProperty(
        '--cluster-copy',
        String(retiring ? 0 : clusterEase((pose.progress - 0.45) / 0.55))
      );
    } else pin.clusterMotion = null;
    return pose.active;
  }
  // End cluster transition helpers.
  function groupLabel(items) {
    if (items.length === 1) return items[0].short;
    const label =
      items[0].clusterAreas.find(area => items.every(o => o.clusterAreas.includes(area))) ||
      'Canada';
    return label + ' · ' + items.length + ' offices';
  }
  function positionLabel(pin, x, y, hidden, used, obstacles) {
    const label = pin.querySelector('.lm-pin-label');
    if (!pin.labelSize) {
      const wasHidden = label.hidden;
      label.hidden = false;
      pin.labelSize = { width: label.offsetWidth, height: label.offsetHeight };
      label.hidden = wasHidden;
    }
    const { width: w, height: h } = pin.labelSize,
      W = state.width,
      H = state.height;
    const single = pin.mapGroup?.items.length === 1,
      scale = pin.visualScale || 1,
      pinTop = single ? 40 * scale : 24,
      pinHalf = Math.max(24, 14 * scale + 3),
      sideY = y - (single ? 15 * scale : 0) - h / 2,
      below = [x - w / 2, y + 24],
      above = [x - w / 2, y - pinTop - 3 - h],
      positions = {
        below,
        above,
        right: [x + pinHalf + 3, sideY],
        left: [x - pinHalf - 3 - w, sideY],
      },
      preferredSide = single ? pin.mapGroup.items[0].labelSide : null;
    const order = [
      ...(below[1] + h <= H - 28 ? ['below', 'above'] : ['above', 'below']),
      'right',
      'left',
    ];
    const candidates = order.map(side => {
      const [left, top] = positions[side];
      return {
        side,
        left: Math.max(6, Math.min(W - w - 6, left)),
        top: Math.max(6, Math.min(H - h - 6, top)),
      };
    });
    const intersection = (r, u) =>
        Math.max(0, Math.min(r.left + w + 5, u.right) - Math.max(r.left - 5, u.left)) *
        Math.max(0, Math.min(r.top + h + 4, u.bottom) - Math.max(r.top - 4, u.top)),
      overlap = r => [...used, ...obstacles].reduce((sum, u) => sum + intersection(r, u), 0);
    // Edge clamping can push a side label over its own badge. Prefer the
    // above/below alternatives before considering other marker collisions.
    const clear = candidates.filter(
        r =>
          r.left + w <= x - pinHalf ||
          r.left >= x + pinHalf ||
          r.top + h <= y - pinTop ||
          r.top >= y + 24
      ),
      available = clear.length ? clear : candidates,
      controls = state.zoomBounds,
      clearControls = controls
        ? available.filter(
            r =>
              r.left + w <= controls.left ||
              r.left >= controls.right ||
              r.top + h <= controls.top ||
              r.top >= controls.bottom
          )
        : available,
      choices = clearControls.length ? clearControls : available;
    let best = choices[0],
      score = overlap(best);
    for (const candidate of choices.slice(1)) {
      const next = overlap(candidate);
      if (next < score) {
        best = candidate;
        score = next;
      }
    }
    const preferred = choices.find(candidate => candidate.side === preferredSide);
    if (preferred && overlap(preferred) === 0) best = preferred;
    const fallback = single && pin.mapGroup.items[0].labelFallback,
      fallbackCandidate = fallback && choices.find(candidate => candidate.side === fallback.side),
      preferredPosition = candidates.find(candidate => candidate.side === preferredSide);
    if (
      fallbackCandidate &&
      preferredPosition &&
      obstacles.some(
        obstacle =>
          obstacle.officeIds?.includes(fallback.officeId) &&
          intersection(preferredPosition, obstacle) > 0
      ) &&
      overlap(fallbackCandidate) === 0
    )
      best = fallbackCandidate;
    // While the camera moves, keep a side that is still clear instead of flipping on tie-breaks; glide any change.
    const current = state.animation && choices.find(candidate => candidate.side === pin.badgeSide);
    if (current && current !== best && overlap(current) <= overlap(best)) best = current;
    const left = best.left - x + 22,
      top = best.top - y + 22;
    if (
      pin.badgeSide &&
      pin.badgeSide !== best.side &&
      !hidden &&
      !label.hidden &&
      !state.reducedMotion &&
      label.animate
    ) {
      pin.badgeGlide?.cancel();
      pin.badgeGlide = label.animate(
        [
          { translate: `${pin.badgeLeft - left}px ${pin.badgeTop - top}px` },
          { translate: '0px 0px' },
        ],
        { duration: 180, easing: 'cubic-bezier(.65,0,.35,1)' }
      );
    }
    pin.badgeSide = best.side;
    pin.badgeLeft = left;
    pin.badgeTop = top;
    label.style.transform = 'none';
    label.style.left = left + 'px';
    label.style.top = top + 'px';
    label.hidden = hidden;
    if (!hidden)
      used.push({ left: best.left, right: best.left + w, top: best.top, bottom: best.top + h });
  }
  function createMarker(group) {
    const key = group.key,
      pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'lm-marker' + (group.items.length > 1 ? ' cluster' : '');
    pin.setAttribute('aria-controls', 'office-card');
    pin.dataset.key = key;
    pin.innerHTML =
      pinIcon +
      '<span class="lm-count" aria-hidden="true"></span><span class="lm-pin-label" aria-hidden="true"></span>';
    pin.artPath = pin.querySelector('.lm-pin-art path');
    pin.querySelector('.lm-count').textContent = group.items.length > 1 ? group.items.length : '';
    pin.querySelector('.lm-pin-label').textContent = groupLabel(group.items);
    pin.setAttribute(
      'aria-label',
      group.items.length > 1
        ? `Zoom to ${group.items.length} offices: ${group.items.map(o => o.short).join(', ')}`
        : `Show ${group.items[0].name} office details`
    );
    pin.addEventListener('click', event => {
      if (clickAfterDrag) return;
      clearTimeout(hoverTimer);
      if (group.items.length > 1) {
        const fromRegion = state.region,
          region = group.items.every(o => o.overviewGroup === group.items[0].overviewGroup)
            ? group.items[0].overviewGroup
            : group.items.every(o => o.province === group.items[0].province)
              ? group.items[0].province === 'Ontario'
                ? 'ontario'
                : group.items[0].region
              : 'canada',
          next = clusterCamera(group.items);
        setRegion(region, { move: false });
        map.focus({ preventScroll: true });
        moveTo(next, true, journeyOptions(fromRegion, region, state.camera, next));
        announce('Zoomed to ' + group.items.length + ' offices');
      } else {
        selectOffice(group.items[0], { zoom: true, opener: pin, focusCard: event.detail === 0 });
      }
    });
    pin.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse' && group.items.length === 1) {
        clearTimeout(hoverTimer);
        if (state.selected?.id === group.items[0].id && !card.hidden) return;
        hoverTimer = setTimeout(
          () => selectOffice(group.items[0], { opener: pin, announceSelection: false }),
          120
        );
      }
    });
    pin.addEventListener('pointerleave', () => {
      clearTimeout(hoverTimer);
    });
    pin.addEventListener('focus', () => {
      if (!suppressFocus && pin.matches(':focus-visible') && group.items.length === 1)
        selectOffice(group.items[0], { opener: pin, announceSelection: false });
    });
    markers.append(pin);
    return pin;
  }
  function render() {
    const c = state.camera,
      W = state.width,
      H = state.height;
    world.setAttribute(
      'transform',
      `translate(${W / 2} ${H / 2}) scale(${c.s}) rotate(${viewAngle(c) / rad}) translate(${-c.cx} ${-c.cy})`
    );
    renderGeography(c);
    const usedLabelRects = [],
      groups = clusters(),
      now = performance.now();
    reconcileClusterPins(groups, now);
    let moving = false;
    for (const group of groups) {
      const pin = pinNodes.get(group.key);
      moving = paintClusterPin(pin, now) || moving;
    }
    const popupBounds = positionCard();
    for (const [index, group] of groups.entries()) {
      const pin = pinNodes.get(group.key),
        [x, y] = pin.visualPoint;
      pin.style.setProperty('--pin-order', String(index));
      const selected = group.items.some(o => o.id === state.selected?.id);
      pin.classList.toggle('is-selected', selected);
      pin.setAttribute('aria-expanded', String(selected && !card.hidden));
      const obstacles = groups
        .filter(other => other !== group)
        .map(other => {
          const otherPin = pinNodes.get(other.key),
            [px, py] = otherPin.visualPoint;
          return {
            officeIds: other.items.map(o => o.id),
            left: px - 24,
            right: px + 24,
            top: py - (other.items.length === 1 ? 40 * (otherPin.visualScale || 1) : 24),
            bottom: py + 24,
          };
        });
      if (popupBounds && !selected) obstacles.push(popupBounds);
      positionLabel(pin, x, y, selected && !card.hidden, usedLabelRects, obstacles);
    }
    for (const [key, pin] of retiringPins) {
      if (paintClusterPin(pin, now)) moving = true;
      else {
        pin.remove();
        retiringPins.delete(key);
      }
    }
    if (moving) scheduleRender();
    // A zoom button that disables itself passes keyboard focus to its partner instead of dropping it.
    const zoomIn = $('zoom-in'),
      zoomOut = $('zoom-out'),
      inOff = c.s >= MAX_ZOOM - 0.01,
      outOff = c.s <= fullCamera().s * 1.001;
    if (
      (inOff && document.activeElement === zoomIn) ||
      (outOff && document.activeElement === zoomOut)
    )
      (inOff ? zoomOut : zoomIn).focus({ preventScroll: true });
    zoomIn.disabled = inOff;
    zoomOut.disabled = outOff;
    if (
      !state.animation &&
      pendingCardReveal &&
      pendingCardReveal === clusterCardReveal &&
      state.selected &&
      pinNodes.has(state.selected.id) &&
      !pinNodes.get(state.selected.id).clusterMotion
    ) {
      const reveal = pendingCardReveal;
      pendingCardReveal = clusterCardReveal = null;
      reveal();
    }
  }
  function cardConnection(x, y, { left, top }, w, h) {
    const endY =
      y > top + h ? top + h : y < top ? top : Math.max(top + 24, Math.min(top + h - 24, y));
    const endX =
      y >= top && y <= top + h
        ? x < left
          ? left
          : left + w
        : Math.max(left + 18, Math.min(left + w - 18, x));
    return [endX, endY];
  }
  function cardPlacement(x, y, w, h, held = null) {
    const W = state.width,
      H = state.height;
    const clamp = ([left, top]) => ({
      left: Math.max(12, Math.min(W - w - 12, left)),
      top: Math.max(12, Math.min(H - h - 30, top)),
    });
    const spots = [
        [x + 38, y - h * 0.6],
        [x - w - 38, y - h * 0.6],
        [x - w / 2, y - h - 40],
        [x - w / 2, y + 40],
        [x + 38, y - h + 24],
        [x - w - 38, y - h + 24],
        [x + 38, y - 24],
        [x - w - 38, y - 24],
        [12, 12],
        [W - w - 12, 12],
        [12, H - h - 30],
        [W - w - 12, H - h - 30],
      ],
      side = x + w + 38 < W ? 0 : 1;
    const preferred = innerWidth < 768 ? 9 : spots[side][0] >= 12 ? side : y > h + 50 ? 2 : 3;
    const origin = clamp(spots[preferred]),
      obstacles = [...pinNodes.values()]
        .filter(pin => pin.visualPoint)
        .map(pin => [
          ...pin.visualPoint,
          pin.mapGroup.items.length === 1 ? Math.max(28, 40 * (pin.visualScale || 1)) : 28,
        ]);
    const candidates = spots.map(clamp);
    const score = c => {
      let hits = 0,
        area = 0;
      for (const [px, py, pinTop] of obstacles) {
        const overlap =
          Math.max(0, Math.min(c.left + w, px + 28) - Math.max(c.left, px - 28)) *
          Math.max(0, Math.min(c.top + h, py + 28) - Math.max(c.top, py - pinTop));
        if (overlap) {
          hits++;
          area += overlap;
        }
      }
      return [hits, area, Math.hypot(c.left - origin.left, c.top - origin.top)];
    };
    const controls = [state.zoomBounds].filter(Boolean);
    const ranked = candidates.map((candidate, index) => {
      const [endX, endY] = cardConnection(x, y, candidate, w, h),
        controlOverlap = controls.reduce(
          (sum, control) =>
            sum +
            Math.max(
              0,
              Math.min(candidate.left + w, control.right) - Math.max(candidate.left, control.left)
            ) *
              Math.max(
                0,
                Math.min(candidate.top + h, control.bottom) - Math.max(candidate.top, control.top)
              ),
          0
        );
      return {
        candidate,
        index,
        controlOverlap,
        score: score(candidate),
        length: Math.hypot(x - endX, y - endY),
      };
    });
    const nearby = ranked.filter(c => c.length <= (innerWidth < 768 ? 64 : 96));
    // Keep the leader short before choosing the clearest nearby pin hit areas.
    const pool = nearby.length
      ? nearby
      : ranked.filter(c => c.length === Math.min(...ranked.map(r => r.length)));
    const best = pool.sort(
        (a, b) =>
          a.controlOverlap - b.controlOverlap ||
          a.score[0] - b.score[0] ||
          a.score[1] - b.score[1] ||
          a.score[2] - b.score[2]
      )[0],
      kept = ranked[held];
    // A held spot follows its pin while it stays near it, off the controls and off the pin itself.
    // At rest it must also cover no more pins than the best spot.
    const coversPin = c =>
      Math.max(0, Math.min(c.left + w, x + 28) - Math.max(c.left, x - 28)) *
        Math.max(0, Math.min(c.top + h, y + 28) - Math.max(c.top, y - 48)) >
      0;
    return kept &&
      kept !== best &&
      nearby.includes(kept) &&
      kept.controlOverlap <= best.controlOverlap &&
      !coversPin(kept.candidate) &&
      (state.animation || kept.score[0] <= best.score[0])
      ? kept
      : best;
  }
  function positionCard() {
    const connector = $('connector');
    connector.style.display = card.hidden ? 'none' : '';
    if (card.hidden || !state.selected) return;
    const pin = pinNodes.get(state.selected.id),
      [x, pinY] = pin?.visualPoint || project(state.selected.point),
      lift = pin?.clusterMotion
        ? 5 * clusterEase((clusterPose(pin, performance.now()).progress - 0.38) / 0.62)
        : 5,
      y = pinY - lift,
      w = card.offsetWidth,
      h = card.offsetHeight,
      spot = cardPlacement(x, y, w, h, cardHold);
    let { left, top } = spot.candidate;
    // Glide to a newly chosen spot instead of jumping; a running morph overlay moves with the card.
    if (cardHold !== null && spot.index !== cardHold && !media.matches)
      cardGlide = { from: [card.offsetLeft, card.offsetTop], start: performance.now() };
    cardHold = spot.index;
    if (cardGlide) {
      const t = Math.min(1, (performance.now() - cardGlide.start) / 220),
        e = t * t * (3 - 2 * t);
      left = cardGlide.from[0] + (left - cardGlide.from[0]) * e;
      top = cardGlide.from[1] + (top - cardGlide.from[1]) * e;
      if (t < 1) scheduleRender();
      else cardGlide = null;
    }
    card.style.left = left + 'px';
    card.style.top = top + 'px';
    left = card.offsetLeft;
    top = card.offsetTop;
    card.style.transformOrigin = `${x - left}px ${y - top}px`;
    if (morphOrigin)
      morphSurface.style.translate =
        morphLabel.style.translate = `${left - morphOrigin[0]}px ${top - morphOrigin[1]}px`;
    const [endX, endY] = cardConnection(x, y, { left, top }, w, h);
    connector.setAttribute('viewBox', `0 0 ${state.width} ${state.height}`);
    $('connector-line').setAttribute(
      'd',
      `M ${x} ${y} L ${(x + endX) / 2} ${(y + endY) / 2} L ${endX} ${endY}`
    );
    return { left, top, right: left + w, bottom: top + h };
  }
  function selectOffice(office, options = {}) {
    const explicit = options.announceSelection !== false;
    if (
      !explicit &&
      (drag ||
        state.animation ||
        (pendingOfficeSelection && pendingOfficeSelection.options.announceSelection !== false))
    )
      return;
    if (state.selected?.id === office.id && !card.hidden) {
      pendingOfficeSelection = null;
      clearTimeout(hoverTimer);
      if (closeMotion) {
        runCardMorph(true);
        render();
      }
      if (options.zoom && state.lastActivatedOffice !== office.id) {
        const fromRegion = state.region;
        state.lastActivatedOffice = office.id;
        setRegion(office.region, { close: false, move: false });
        const next = officeCamera(office);
        moveTo(next, true, {
          ...journeyOptions(fromRegion, office.region, state.camera, next, { duration: 1000 }),
          focusPoint: office.point,
        });
      }
      if (options.focusCard && document.activeElement === options.opener)
        $('close-card').focus({ preventScroll: true });
      return;
    }
    if (state.selected?.id === office.id && pendingCardReveal) return;
    if (
      !card.hidden &&
      state.selected &&
      (state.selected.id !== office.id || pendingOfficeSelection)
    ) {
      // Keep the outgoing title, pin and camera intact until its reverse morph ends.
      // Repeated selections replace the destination without restarting that close.
      pendingOfficeSelection = { office, options };
      clearTimeout(hoverTimer);
      if (!closeMotion) runCardMorph(false, false);
      return;
    }
    activateOffice(office, options);
  }
  function activateOffice(
    office,
    {
      zoom = false,
      opener = null,
      announceSelection = true,
      focusCard = false,
      afterClose = false,
    } = {}
  ) {
    if ((state.animation || wheelMotion) && !announceSelection) return;
    stopWheelZoom();
    clearTimeout(entranceTimer);
    root.classList.remove('lm-enter-pending', 'lm-enter-active');
    if (!zoom && state.animation) {
      cancelAnimationFrame(state.animation);
      state.animation = 0;
      cameraTarget = null;
    }
    pendingCardReveal = null;
    const fromRegion = state.region,
      region = office.region,
      officeJourney =
        zoom &&
        ((state.lastActivatedOffice !== null && state.lastActivatedOffice !== office.id) ||
          vancouverJourney(state.region, office.region));
    if (announceSelection) state.lastActivatedOffice = office.id;
    const changingOffice = afterClose || (state.selected && state.selected.id !== office.id);
    const changed = state.selected?.id !== office.id || card.hidden || zoom;
    if (changed) {
      stopCardMorph();
      cardHold = cardGlide = null;
    } else if (closeMotion) runCardMorph(true);
    state.selected = office;
    state.opener = opener || state.opener;
    const regionLabel = office.regionLabel;
    $('card-region').textContent = regionLabel;
    $('card-title').textContent = office.short;
    $('card-title').classList.toggle('is-long', office.short.length > 13);
    $('card-title').setAttribute('aria-label', office.name);
    $('card-address').replaceChildren(
      document.createTextNode(office.address),
      document.createElement('br'),
      document.createTextNode(office.city)
    );
    $('card-phone-number').textContent = office.phone;
    $('card-link').innerHTML = 'View Office' + icon;
    let next = null;
    if (zoom) {
      setRegion(region, { close: false, move: false });
      next = officeCamera(office);
    } else if (innerWidth < 768 && changed) {
      setRegion(region, { close: false, move: false });
      next = officeCamera(office);
    }
    if (announceSelection) announce(office.name + ' office selected. ' + office.address + '.');
    const reveal = () => {
      if (state.selected?.id !== office.id) return;
      if (!media.matches && pinNodes.get(office.id)?.clusterMotion) {
        pendingCardReveal = clusterCardReveal = reveal;
        scheduleRender();
        return;
      }
      card.hidden = false;
      positionCard();
      if (changed)
        runCardMorph(true, false, afterClose ? 600 : changingOffice || officeJourney ? 800 : 600);
      render();
      if (focusCard && document.activeElement === opener)
        $('close-card').focus({ preventScroll: true });
    };
    if (next) {
      card.hidden = true;
      pendingCardReveal = reveal;
      render();
      moveTo(
        next,
        true,
        officeMoveOptions(fromRegion, office, next, { officeJourney, afterClose })
      );
    } else reveal();
  }
  // Animate one empty surface; never stretch the readable card content.
  const morphSurface = document.createElement('div'),
    morphLabel = document.createElement('span');
  morphSurface.className = 'lm-morph-surface';
  morphLabel.className = 'lm-morph-label';
  morphSurface.setAttribute('aria-hidden', 'true');
  morphLabel.setAttribute('aria-hidden', 'true');
  morphSurface.hidden = morphLabel.hidden = true;
  map.append(morphSurface, morphLabel);
  let morphAnimations = [],
    morphDirection = null;
  const cardParts = () => [...card.querySelectorAll('.lm-card-reveal'), $('close-card')];
  function stopCardMorph() {
    if (closeMotion) closeMotion.onfinish = null;
    for (const animation of morphAnimations) animation.cancel();
    morphAnimations = [];
    closeMotion = null;
    morphDirection = null;
    morphOrigin = null;
    morphSurface.hidden = morphLabel.hidden = true;
    morphSurface.style.translate = morphLabel.style.translate = '';
    card.classList.remove('is-morphing');
  }
  function labelGeometry() {
    const pin = pinNodes.get(state.selected?.id),
      label = pin?.querySelector('.lm-pin-label');
    if (!label) return null;
    const hidden = label.hidden;
    label.hidden = false;
    const bounds = label.getBoundingClientRect(),
      style = getComputedStyle(label);
    const result = {
      pin,
      text: label.textContent,
      bounds,
      color: style.color,
      background: style.backgroundColor,
      borderRadius: style.borderRadius,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing === 'normal' ? '0px' : style.letterSpacing,
    };
    label.hidden = hidden;
    return result;
  }
  function runCardMorph(opening, returnFocus = false, duration = 600) {
    const label = labelGeometry();
    if (media.matches || !label) {
      stopCardMorph();
      if (!opening) finishClose(returnFocus);
      return;
    }
    const mapRect = map.getBoundingClientRect(),
      cardRect = card.getBoundingClientRect(),
      titleRect = $('card-title').getBoundingClientRect();
    const rectStyle = r => ({
      left: r.left - mapRect.left + 'px',
      top: r.top - mapRect.top + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
    });
    const cardRadius = getComputedStyle(card).borderRadius;
    const small = {
        ...rectStyle(label.bounds),
        borderRadius: label.borderRadius,
        backgroundColor: label.background,
      },
      large = { ...rectStyle(cardRect), borderRadius: cardRadius, backgroundColor: '#fff' };
    const smallText = {
      left: label.bounds.left - mapRect.left + 'px',
      top: label.bounds.top - mapRect.top + 'px',
      fontSize: label.fontSize,
      fontWeight: label.fontWeight,
      lineHeight: label.lineHeight,
      letterSpacing: label.letterSpacing,
      color: label.color,
      opacity: 1,
    };
    const titleStyle = getComputedStyle($('card-title'));
    const largeText = {
      left: titleRect.left - mapRect.left - 5 + 'px',
      top: titleRect.top - mapRect.top - 3 + 'px',
      fontSize: titleStyle.fontSize,
      fontWeight: titleStyle.fontWeight,
      lineHeight: titleStyle.lineHeight,
      letterSpacing: titleStyle.letterSpacing,
      color: titleStyle.color,
      opacity: 1,
    };
    const smallClip = `inset(${label.bounds.top - cardRect.top}px ${cardRect.right - label.bounds.right}px ${cardRect.bottom - label.bounds.bottom}px ${label.bounds.left - cardRect.left}px round ${label.borderRadius})`,
      largeClip = `inset(0px 0px 0px 0px round ${cardRadius})`;
    let fromShape = opening ? small : large,
      fromText = opening ? smallText : largeText,
      fromClip = opening ? smallClip : largeClip;
    const partOpacities = cardParts().map(el =>
      opening && !morphDirection ? 0 : Number(getComputedStyle(el).opacity)
    );
    if (morphDirection) {
      const surfaceStyle = getComputedStyle(morphSurface),
        textStyle = getComputedStyle(morphLabel);
      fromShape = {
        ...rectStyle(morphSurface.getBoundingClientRect()),
        borderRadius: surfaceStyle.borderRadius,
        backgroundColor: surfaceStyle.backgroundColor,
      };
      fromText = {
        left: textStyle.left,
        top: textStyle.top,
        fontSize: textStyle.fontSize,
        fontWeight: textStyle.fontWeight,
        lineHeight: textStyle.lineHeight,
        letterSpacing: textStyle.letterSpacing,
        color: textStyle.color,
        opacity: textStyle.opacity,
      };
      fromClip = getComputedStyle(card).clipPath;
    }
    stopCardMorph();
    morphDirection = opening ? 'opening' : 'closing';
    morphOrigin = [card.offsetLeft, card.offsetTop];
    card.classList.add('is-morphing');
    morphSurface.hidden = morphLabel.hidden = false;
    morphLabel.textContent = label.text;
    Object.assign(morphSurface.style, large);
    Object.assign(morphLabel.style, smallText);
    const easing = 'cubic-bezier(.65,0,.35,1)';
    const shape = morphSurface.animate([fromShape, opening ? large : small], {
      duration,
      easing,
      fill: 'both',
    });
    morphAnimations.push(
      shape,
      card.animate([{ clipPath: fromClip }, { clipPath: opening ? largeClip : smallClip }], {
        duration,
        easing,
        fill: 'both',
      }),
      morphLabel.animate([fromText, opening ? largeText : smallText], {
        duration,
        easing,
        fill: 'both',
      })
    );
    cardParts().forEach((el, i) =>
      morphAnimations.push(
        el.animate([{ opacity: partOpacities[i] }, { opacity: opening ? 1 : 0 }], {
          duration: (180 * duration) / 600,
          delay: opening ? ((i === 0 ? 420 : Math.min(420, 350 + i * 20)) * duration) / 600 : 0,
          easing: 'ease-out',
          fill: 'both',
        })
      )
    );
    const line = $('connector-line');
    line.getAnimations().forEach(a => a.cancel());
    morphAnimations.push(
      line.animate([{ strokeDashoffset: opening ? 1 : 0 }, { strokeDashoffset: opening ? 0 : 1 }], {
        duration,
        easing,
        fill: 'both',
      })
    );
    if (!opening) {
      closeMotion = shape;
      label.pin.classList.remove('is-selected');
    }
    shape.onfinish = () => {
      stopCardMorph();
      if (!opening) finishClose(returnFocus);
    };
  }
  function closeCard(returnFocus = true, animate = false) {
    pendingCardReveal = null;
    pendingOfficeSelection = null;
    clearTimeout(hoverTimer);
    if (animate && !card.hidden) {
      runCardMorph(false, returnFocus);
      return;
    }
    stopCardMorph();
    finishClose(returnFocus);
  }

  function finishClose(returnFocus) {
    const next = pendingOfficeSelection;
    pendingOfficeSelection = null;
    pendingCardReveal = null;
    clearTimeout(hoverTimer);
    card.hidden = true;
    cardHold = cardGlide = null;
    card
      .querySelectorAll('.lm-card-reveal')
      .forEach(el => el.getAnimations().forEach(a => a.cancel()));
    $('connector').style.display = 'none';
    state.selected = null;
    for (const pin of pinNodes.values()) {
      pin.setAttribute('aria-expanded', 'false');
      pin.classList.remove('is-selected');
    }
    if (returnFocus && !next) {
      const target = state.opener?.isConnected ? state.opener : map;
      suppressFocus = true;
      target.focus({ preventScroll: true });
      suppressFocus = false;
    }
    state.opener = null;
    render();
    if (next) activateOffice(next.office, { ...next.options, afterClose: true });
  }
  function zoom(factor, x = state.width / 2, y = state.height / 2) {
    closeCard(false);
    const c = cameraTarget || state.camera,
      p = unproject(x, y, c),
      s = Math.min(MAX_ZOOM, Math.max(fullCamera().s, c.s * factor));
    moveTo(placeAt({ cx: c.cx, cy: c.cy, s }, p, x, y));
  }
  $('zoom-in').addEventListener('click', () => zoom(1.75));
  $('zoom-out').addEventListener('click', () => zoom(1 / 1.75));
  $('reset-map').addEventListener('click', () => setRegion('canada'));
  $('close-card').addEventListener('click', () => closeCard(true, true));
  map.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeCard(true, true);
      return;
    }
    if (e.target !== map) return;
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[e.key]) {
      e.preventDefault();
      closeCard(false);
      const [x, y] = arrows[e.key];
      const target = unproject(state.width / 2 + x * 70, state.height / 2 + y * 70);
      moveTo({ ...state.camera, cx: target[0], cy: target[1] });
    }
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      zoom(1.75);
    }
    if (e.key === '-') {
      e.preventDefault();
      zoom(1 / 1.75);
    }
    if (e.key === 'Home') {
      e.preventDefault();
      setRegion('canada');
    }
  });
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.defaultPrevented && state.selected) {
      e.preventDefault();
      closeCard(true, true);
    }
  });
  // Direct input follows the displayed camera, never a pending office destination.
  // Batch paints through scheduleRender; no per-event tween or idle gesture loop.
  let drag = null,
    webkitGesture = null,
    touchOnMap = false,
    lastMapPointer = null;
  // A press that stops a zoom toward an open card lets the next click on that pin zoom again.
  function interruptMapMotion(closeSelection = true) {
    stopWheelZoom();
    if (state.animation && !closeSelection) state.lastActivatedOffice = null;
    cancelAnimationFrame(state.animation);
    state.animation = 0;
    cameraTarget = null;
    cameraMotion = null;
    clearTimeout(hoverTimer);
    if (closeSelection && (state.selected || pendingOfficeSelection || pendingCardReveal))
      closeCard(false);
  }
  function mapPointer(e) {
    const r = map.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * state.width) / r.width,
      ((e.clientY - r.top) * state.height) / r.height,
    ];
  }
  function directZoom(factor, x, y) {
    if (!Number.isFinite(factor) || factor <= 0 || factor === 1) return;
    interruptMapMotion();
    const c = state.camera,
      s = Math.min(MAX_ZOOM, Math.max(fullCamera().s, c.s * factor));
    if (s === c.s) return;
    const point = unproject(x, y, c),
      angle = viewAngle(c) + northUpAngle({ ...c, s }) - northUpAngle(c);
    state.camera = clampCamera(placeAt({ ...c, s, angle }, point, x, y));
    ensureDetails(state.camera);
    scheduleRender();
  }
  function wheelZoomFactor(e) {
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? state.height : 1,
      delta = e.deltaY * unit;
    return Number.isFinite(delta) ? Math.exp(Math.max(-0.35, Math.min(0.35, -delta * 0.01))) : 1;
  }
  function smoothWheelZoom(factor, x, y) {
    if (!Number.isFinite(factor) || factor <= 0 || factor === 1) return;
    if (media.matches) {
      directZoom(factor, x, y);
      return;
    }
    const direction = Math.sign(factor - 1),
      carry =
        wheelMotion &&
        wheelMotion.direction === direction &&
        Math.hypot(x - wheelMotion.x, y - wheelMotion.y) < 4
          ? wheelMotion.target
          : state.camera.s;
    const target = Math.min(MAX_ZOOM, Math.max(fullCamera().s, carry * factor));
    interruptMapMotion();
    cancelAnimationFrame(renderFrame);
    renderFrame = 0;
    const from = { ...state.camera, angle: viewAngle(state.camera) },
      point = unproject(x, y, from),
      angle = from.angle + northUpAngle({ ...from, s: target }) - northUpAngle(from);
    if (Math.abs(target - from.s) < 0.000001) return;
    const motion = { target, direction, x, y, frame: 0, started: performance.now() };
    wheelMotion = motion;
    ensureDetails(placeAt({ ...from, s: target, angle }, point, x, y));
    const frame = now => {
      if (wheelMotion !== motion) return;
      const t = Math.min(1, (now - motion.started) / 180),
        e = 1 - Math.pow(1 - t, 3),
        s = from.s * Math.pow(target / from.s, e);
      state.camera = clampCamera(
        placeAt({ ...from, s, angle: from.angle + (angle - from.angle) * e }, point, x, y)
      );
      if (t === 1) wheelMotion = null;
      render();
      if (t < 1) motion.frame = requestAnimationFrame(frame);
    };
    motion.frame = requestAnimationFrame(frame);
  }
  // Ordinary two-finger scrolling remains page scrolling; pinch / Ctrl / Cmd + wheel zooms.
  map.addEventListener(
    'wheel',
    e => {
      if ((!e.ctrlKey && !e.metaKey) || e.target.closest('article') || !e.cancelable) return;
      e.preventDefault();
      if (webkitGesture || drag) return;
      smoothWheelZoom(wheelZoomFactor(e), ...mapPointer(e));
    },
    { passive: false }
  );
  map.addEventListener('pointerdown', e => {
    if (
      e.pointerType !== 'mouse' ||
      e.button !== 0 ||
      e.target.closest('a,article,.lm-zoom') ||
      (e.target.closest('button') && !e.target.closest('.lm-marker'))
    )
      return;
    webkitGesture = null;
    interruptMapMotion(card.hidden);
    const point = mapPointer(e);
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      anchor: unproject(...point),
      c: { ...state.camera, angle: viewAngle(state.camera) },
      moved: false,
    };
  });
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && map.contains(e.target))
      lastMapPointer = { clientX: e.clientX, clientY: e.clientY };
    if (!drag || e.pointerId !== drag.id) return;
    if (!(e.buttons & 1)) {
      endDrag();
      return;
    }
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) {
      drag.moved = true;
      closeCard(false);
      map.setPointerCapture(e.pointerId);
    }
    if (drag.moved) {
      map.classList.add('is-dragging');
      state.camera = clampCamera(placeAt(drag.c, drag.anchor, ...mapPointer(e)));
      ensureDetails(state.camera);
      scheduleRender();
    }
  });
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const id = drag.id;
    clickAfterDrag = drag.moved;
    drag = null;
    map.classList.remove('is-dragging');
    if (map.hasPointerCapture(id)) map.releasePointerCapture(id);
    setTimeout(() => (clickAfterDrag = false), 0);
  }
  for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, endDrag);
  map.addEventListener('lostpointercapture', endDrag);
  document.addEventListener('click', e => {
    if (
      clickAfterDrag ||
      card.hidden ||
      card.contains(e.target) ||
      e.target.closest('.lm-marker,.lm-zoom')
    )
      return;
    closeCard(false, true);
  });
  // Safari's desktop pinch reports cumulative scale. Do not double-apply wheel events,
  // or intercept touchscreen gestures (including iPads with a connected pointer).
  map.addEventListener(
    'touchstart',
    () => {
      touchOnMap = true;
      webkitGesture = null;
    },
    { passive: true }
  );
  for (const type of ['touchend', 'touchcancel'])
    document.addEventListener(
      type,
      e => {
        if (!e.touches.length) touchOnMap = false;
      },
      { passive: true }
    );
  map.addEventListener(
    'gesturestart',
    e => {
      if (
        touchOnMap ||
        drag ||
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
        e.target.closest('article') ||
        !e.cancelable
      )
        return;
      e.preventDefault();
      interruptMapMotion();
      const p = mapPointer(lastMapPointer || e);
      webkitGesture = {
        scale: 1,
        point:
          p.every(Number.isFinite) &&
          p[0] >= 0 &&
          p[0] <= state.width &&
          p[1] >= 0 &&
          p[1] <= state.height
            ? p
            : [state.width / 2, state.height / 2],
      };
    },
    { passive: false }
  );
  map.addEventListener(
    'gesturechange',
    e => {
      if (!webkitGesture) return;
      e.preventDefault();
      if (!Number.isFinite(e.scale) || e.scale <= 0) return;
      directZoom(e.scale / webkitGesture.scale, ...webkitGesture.point);
      webkitGesture.scale = e.scale;
    },
    { passive: false }
  );
  document.addEventListener(
    'gestureend',
    e => {
      if (!webkitGesture) return;
      e.preventDefault();
      webkitGesture = null;
    },
    { passive: false }
  );
  window.addEventListener('blur', () => {
    stopWheelZoom();
    endDrag();
    webkitGesture = null;
    touchOnMap = false;
  });
  // Touch uses large explicit controls; one-finger scrolling and browser pinch zoom remain native.
  function measure(box = null) {
    for (const pin of pinNodes.values()) pin.labelSize = null;
    if (morphDirection) {
      const closing = morphDirection === 'closing';
      stopCardMorph();
      if (closing) finishClose(false);
    }
    const measured = box ? null : getComputedStyle(svg),
      r = box || {
        width: parseFloat(measured.width) || svg.clientWidth,
        height: parseFloat(measured.height) || svg.clientHeight,
      };
    state.width = r.width;
    state.height = r.height;
    svg.setAttribute('viewBox', `0 0 ${state.width} ${state.height}`);
    const controls = $('map-controls'),
      mobile = innerWidth < 768;
    if (mobile && zoomControls.parentElement !== controls) controls.append(zoomControls);
    else if (!mobile && zoomControls.parentElement !== map) map.insertBefore(zoomControls, card);
    state.zoomBounds = mobile
      ? null
      : {
          left: zoomControls.offsetLeft - 4,
          top: zoomControls.offsetTop - 4,
          right: zoomControls.offsetLeft + zoomControls.offsetWidth + 4,
          bottom: zoomControls.offsetTop + zoomControls.offsetHeight + 4,
        };
  }
  new ResizeObserver(([entry]) => {
    if (
      Math.abs(entry.contentRect.width - state.width) < 0.02 &&
      Math.abs(entry.contentRect.height - state.height) < 0.02
    )
      return;
    const continuing = state.animation && cameraMotion ? { ...cameraMotion } : null;
    measure(entry.contentRect);
    const next = state.selected ? officeCamera(state.selected) : cameraFor(state.region);
    moveTo(
      next,
      Boolean(continuing),
      continuing
        ? {
            duration: Math.max(480, continuing.duration - (performance.now() - continuing.started)),
            easeInOut: continuing.easeInOut,
            fly: continuing.fly,
            anchor: continuing.anchor,
            focusPoint: continuing.focusPoint,
          }
        : {}
    );
  }).observe(svg);
  media.addEventListener('change', () => {
    if (media.matches) {
      stopWheelZoom();
      const closing = morphDirection === 'closing';
      stopCardMorph();
      if (closing) finishClose(false);
      if (cameraTarget) moveTo(cameraTarget, false);
      root.classList.remove('lm-enter-pending', 'lm-enter-active');
      [card, ...card.querySelectorAll('.lm-card-reveal')].forEach(el =>
        el.getAnimations().forEach(a => a.finish())
      );
      $('connector-line')
        .getAnimations()
        .forEach(a => a.finish());
      render();
    }
  });
  document.fonts?.ready.then(() => {
    for (const pin of pinNodes.values()) pin.labelSize = null;
    render();
  });
  measure();
  setRegion('canada', { animate: false });
  if (!media.matches && 'IntersectionObserver' in window) {
    root.classList.add('lm-enter-pending');
    const entranceObserver = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          entranceObserver.disconnect();
          replayEntrance();
        }
      },
      { threshold: 0.12 }
    );
    entranceObserver.observe(root);
  }
})();
