(() => {
  const guide = document.querySelector('.longtian-guide');
  if (!guide) return;

  const browse = guide.querySelector('.longtian-guide-browse');
  const topics = guide.querySelector('.guide-topics');
  const results = guide.querySelector('.guide-results');
  const resultsHeading = guide.querySelector('#guide-results-title');
  const detail = guide.querySelector('.guide-detail');
  const detailHeading = guide.querySelector('#guide-detail-title');
  const detailMedia = guide.querySelector('.guide-detail-media');
  const related = guide.querySelector('.guide-related');
  const distanceNote = guide.querySelector('.guide-distance-note');
  const groups = new Map(Array.from(results.querySelectorAll('[data-category]'), section => [
    section.dataset.category, section
  ]));
  const resultHash = topic => '#longtian-' + topic;
  const spotHash = id => '#longtian-spot-' + id;
  const labels = new Map(Array.from(topics.querySelectorAll('a'), link => [
    link.hash, link.querySelector('strong').textContent
  ]));
  const spots = Array.from(results.querySelectorAll('[data-spot]'), card => {
    const spot = {
      id: card.dataset.spot,
      topic: card.dataset.topic,
      name: card.querySelector('h4').textContent,
      alias: card.querySelector('.longtian-place-alias')?.textContent || '',
      distance: card.querySelector('.longtian-place-distance')?.textContent || '',
      description: card.querySelector('.longtian-place-description').textContent,
      links: Array.from(card.querySelectorAll('.longtian-place-links a')),
      image: card.querySelector('img')
    };
    const image = card.querySelector('.longtian-place-image');
    if (image) {
      image.href = spotHash(spot.id);
      image.removeAttribute('target');
      image.removeAttribute('rel');
      image.setAttribute('aria-label', '展開' + spot.name + '介紹');
    }
    const link = document.createElement('a');
    link.href = spotHash(spot.id);
    link.className = 'guide-spot-open';
    link.textContent = '看介紹';
    link.setAttribute('aria-label', '查看' + spot.name + '介紹');
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = ' →';
    link.append(arrow);
    card.querySelector('.longtian-place-copy').append(link);
    return spot;
  });
  const topicByHash = new Map(Array.from(groups.keys(), topic => [resultHash(topic), topic]));
  for (const alias of ['nature', 'tea']) topicByHash.set(resultHash(alias), 'history');
  for (const alias of ['tea-cafe', 'food', 'bike']) topicByHash.set(resultHash(alias), 'life');
  const spotByHash = new Map(spots.map(spot => [spotHash(spot.id), spot]));
  topicByHash.set('#longtian-archive', 'life');
  topicByHash.set(spotHash('school-residence'), 'history');
  topicByHash.set(spotHash('green-tunnel'), 'history');
  topicByHash.set(spotHash('luye-books'), 'life');
  topicByHash.set(spotHash('old-map-coffee'), 'life');
  topicByHash.set(spotHash('xinfeng-tea'), 'life');

  function showList(topic) {
    const filtered = spots.filter(spot => spot.topic === topic);
    const count = document.createElement('span');
    count.textContent = filtered.length + ' 處';
    resultsHeading.replaceChildren(labels.get(resultHash(topic)) + ' ', count);
    for (const [name, section] of groups) section.hidden = name !== topic;
    distanceNote.hidden = !filtered.some(spot => spot.distance);
    results.querySelector('.walk-route-note').hidden = topic !== 'life';
    guide.dataset.mode = 'results';
    return resultsHeading;
  }

  function showRelated(spot) {
    const list = related.querySelector('ul');
    const neighbours = spots.filter(item => item.topic === spot.topic && item.id !== spot.id);
    list.replaceChildren(...neighbours.slice(0, 3).map(item => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = spotHash(item.id);
      if (item.image) {
        const image = item.image.cloneNode();
        image.alt = '';
        link.append(image);
      }
      const name = document.createElement('span');
      name.textContent = item.name;
      link.append(name);
      li.append(link);
      return li;
    }));
    related.hidden = !neighbours.length;
  }

  function showSpot(spot) {
    const topic = spot.topic;
    for (const link of detail.querySelectorAll('.guide-detail-back')) link.href = resultHash(topic);
    detail.querySelector('.guide-crumbs .guide-detail-back').textContent = labels.get(resultHash(topic));
    detail.querySelector('.guide-crumb-current').textContent = spot.name;
    detail.querySelector('.guide-detail-theme').textContent = labels.get(resultHash(topic));
    detailHeading.textContent = spot.name;
    detail.querySelector('.guide-detail-description').textContent = spot.description;
    const alias = detail.querySelector('.guide-detail-alias');
    alias.textContent = spot.alias;
    alias.hidden = !spot.alias;
    const distance = detail.querySelector('.guide-detail-distance');
    distance.textContent = spot.distance;
    distance.hidden = !spot.distance;
    detail.querySelector('.guide-detail-links').replaceChildren(...spot.links.map(link => link.cloneNode(true)));
    detailMedia.replaceChildren();
    if (spot.image) {
      const image = spot.image.cloneNode();
      image.loading = 'eager';
      const caption = document.createElement('figcaption');
      caption.textContent = '景點插畫';
      detailMedia.append(image, caption);
    }
    detailMedia.hidden = !spot.image;
    detail.classList.toggle('guide-detail--text', !spot.image);
    showRelated(spot);
    guide.dataset.mode = 'detail';
    return detailHeading;
  }

  function update(move, initial = false) {
    const hash = location.hash;
    const spot = spotByHash.get(hash);
    const topic = topicByHash.get(hash);
    const overview = !spot && !topic;
    if (overview && hash && hash !== '#free-walk' && hash !== '#longtian-places') {
      if (!initial) return;
      move = false;
    }
    browse.hidden = Boolean(spot);
    detail.hidden = !spot;
    topics.hidden = Boolean(spot);
    results.hidden = Boolean(spot);
    guide.dataset.mode = 'overview';
    const selectedTopic = topic || 'history';
    for (const link of topics.querySelectorAll('a')) {
      if (link.hash === resultHash(selectedTopic)) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    const heading = spot ? showSpot(spot) : showList(selectedTopic);
    if (move && hash) {
      const target = topic ? topics : overview && hash === '#longtian-places' ? topics : guide;
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      (target === topics ? topics.querySelector('[aria-current="true"]') : heading).focus({ preventScroll: true });
    }
  }

  results.querySelector('.guide-return').hidden = false;
  topics.hidden = false;
  guide.dataset.enhanced = 'true';
  update(Boolean(location.hash), true);
  window.addEventListener('hashchange', () => update(true));
})();
