// 동네 페이지 → 관련 상세 글 연결 (2026-11-13)
window.DONG_GUIDE_LINKS = {
  '신불당': { href: '/articles/sinbuldang-food-guide', label: '신불당 맛집 5곳 정리' },
  '불당동': { href: '/articles/sinbuldang-food-guide', label: '신불당 맛집 5곳 정리' },
  '신부동': { href: '/articles/sinbudong-things-to-do', label: '신부동 놀거리 반나절 코스' }
};

// Mobile navigation toggle
var btn = document.getElementById('menuToggle');
var nav = document.getElementById('navLinks');
if (btn && nav) {
  btn.addEventListener('click', function(){
    var open = nav.getAttribute('data-open') === 'true';
    nav.setAttribute('data-open', String(!open));
    btn.setAttribute('aria-expanded', String(!open));
  });
  nav.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){
      nav.setAttribute('data-open', 'false');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

// Tree 구조 (액자식 구성) 동네별 동적 렌더러
(function initDongTree() {
  var frame = document.getElementById('dongTreeFrame');
  if (!frame) return; // dong.html이 아니면 종료

  function getQueryDong() {
    // /dong/{동이름} 경로 우선 (실제 사이트 전역 링크가 이 형식)
    var pathMatch = window.location.pathname.match(/^\/dong\/([^/]+)\/?$/);
    if (pathMatch) return decodeURIComponent(pathMatch[1]);
    // 구형 쿼리스트링 링크(/dong?name=...) 호환
    var params = new URLSearchParams(window.location.search);
    return params.get('name') || params.get('dong') || '신방동';
  }

  function renderDong(dongName) {
    if (!window.CHEONAN_DONG_DATA) return;

    var name = window.INITIAL_DONG || (dongName ? dongName.trim() : getQueryDong());
    var data = window.CHEONAN_DONG_DATA[name] || window.CHEONAN_DONG_DATA['신방동'];
    if (!data) return;

    // 브레드크럼 업데이트
    var bcDistrict = document.getElementById('bcDistrict');
    var bcDong = document.getElementById('bcDong');
    if (bcDistrict) bcDistrict.textContent = data.district;
    if (bcDong) bcDong.textContent = data.name;

    // 외부 액자 헤더 업데이트
    var dongBadge = document.getElementById('dongBadge');
    var dongTitle = document.getElementById('dongTitle');
    var dongTagline = document.getElementById('dongTagline');
    var dongKeywords = document.getElementById('dongKeywords');

    if (dongBadge) {
      dongBadge.textContent = data.district + ' ' + (data.district === '서북구' ? '핫플·상권' : '도심·명소');
      dongBadge.className = 'dong-district-badge ' + (data.district === '서북구' ? 'seobuk' : 'dongnam');
    }
    if (dongTitle) dongTitle.textContent = data.name;
    if (dongTagline) dongTagline.textContent = data.tagline;

    if (dongKeywords && data.keywords) {
      dongKeywords.innerHTML = data.keywords.map(function(k) {
        return '<span class="chip">' + k + '</span>';
      }).join(' ');
    }

    // 1. 내부 액자 - 가볼만한곳 & 힐링 명소
    var placesList = document.getElementById('placesList');
    if (placesList && data.places) {
      placesList.innerHTML = data.places.map(function(p) {
        return '<li class="tree-item">' +
          '<div class="tree-item-dot"></div>' +
          '<div class="tree-item-body">' +
            '<span class="tree-item-name">' + p.name + '</span>' +
            '<span class="tree-item-desc">' + p.desc + '</span>' +
            (p.sub ? '<span class="tree-item-sub">' + p.sub + '</span>' : '') +
          '</div>' +
        '</li>';
      }).join('');
    }

    // 2. 내부 액자 - 네이버 평점 맛집 & 카페 + 네이버예약 바로가기
    var foodList = document.getElementById('foodList');
    if (foodList && data.food) {
      foodList.innerHTML = data.food.map(function(f) {
        var searchQuery = encodeURIComponent(f.name + ' ' + data.name + ' 천안');
        var naverMapUrl = 'https://map.naver.com/p/search/' + searchQuery;
        return '<li class="tree-item">' +
          '<div class="tree-item-dot"></div>' +
          '<div class="tree-item-body">' +
            '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<span class="tree-item-name">' + f.name + '</span>' +
              (f.score ? '<span style="font-size:11.5px;font-weight:700;color:var(--brick);background:rgba(184,80,48,0.1);padding:1px 6px;border-radius:999px;">★ ' + f.score + '</span>' : '') +
              '<a href="' + naverMapUrl + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:600;color:#03c75a;background:#eefbf3;padding:1px 7px;border-radius:4px;text-decoration:none;border:1px solid #b7e8ca;" title="네이버 예약 및 상세 평점">' +
                '네이버예약·지도' +
              '</a>' +
            '</div>' +
            '<span class="tree-item-desc">' + f.menu + '</span>' +
            (f.sub ? '<span class="tree-item-sub">' + f.sub + '</span>' : '') +
          '</div>' +
        '</li>';
      }).join('');
    }

    // 3. 내부 액자 - 숙소 & 교통
    var stayDesc = document.getElementById('stayDesc');
    if (stayDesc && data.stay) {
      stayDesc.textContent = data.stay;
    }

    // 4. 내부 액자 - 생활 & 상권
    var lifeDesc = document.getElementById('lifeDesc');
    if (lifeDesc && data.life) {
      lifeDesc.textContent = data.life;
    }

    // $linkmgr: isatips 수리·설치 전문 포스팅 레지스트리
    var repairDongName = document.getElementById('repairDongName');
    var treeRepairDesc = document.getElementById('treeRepairDesc');
    var treeRepairPostList = document.getElementById('treeRepairPostList');

    if (repairDongName) repairDongName.textContent = data.name;

    var REPAIR_POST_REGISTRY = {
      tv_nodrill: { badge: '무타공TV', title: '무타공 벽걸이TV 시공 가능한 벽과 주의사항', url: 'https://isatips.adbles.com/articles/no-drill-wall-mounted-tv-installation' },
      aircon: { badge: '에어컨설치', title: '이사 에어컨 이전설치 비용·질소세척 가이드', url: 'https://isatips.adbles.com/articles/air-conditioner-moving-installation-cost' },
      door_hole: { badge: '문구멍수리', title: '문구멍 수리, ABS 방문 복원 vs 교체 견적', url: 'https://isatips.adbles.com/articles/interior-door-hole-repair-guide' },
      door_custom: { badge: '방문제작', title: '방문 제작·출입문 설치, 문짝과 문틀 공사 범위', url: 'https://isatips.adbles.com/articles/custom-door-installation-construction-guide' },
      sink_faucet: { badge: '싱크대수전', title: '싱크대 교체·수전 수리 전 꼭 나눌 항목', url: 'https://isatips.adbles.com/articles/kitchen-sink-faucet-replacement-guide' },
      plumbing: { badge: '수도배관', title: '집수리·수도 배관 설비 견적 가이드', url: 'https://isatips.adbles.com/articles/home-repair-plumbing-estimate-guide' },
      bathroom: { badge: '욕실수리', title: '변기 교체·샤워부스 욕실 수리 순서', url: 'https://isatips.adbles.com/articles/bathroom-toilet-shower-renovation-guide' },
      sash_screen: { badge: '샷시방충망', title: '창문 샷시 수리·미세방충망 교체 가이드', url: 'https://isatips.adbles.com/articles/window-sash-folding-door-repair-guide' },
      washer: { badge: '세탁기설치', title: '세탁기·건조기 2단 직렬 이전설치 비용', url: 'https://isatips.adbles.com/articles/washer-dryer-moving-installation-cost' },
      tv_mount: { badge: 'TV철거설치', title: '벽걸이TV 철거·이전설치 비용 및 브라켓 점검', url: 'https://isatips.adbles.com/articles/wall-mounted-tv-moving-installation-cost' }
    };

    var recommendedPosts = [];
    if (/불당|신불당|성성|백석|청당|청수|신방|차암/.test(data.name)) {
      if (treeRepairDesc) treeRepairDesc.textContent = data.name + ' 신축·준신축 대단지 아파트는 관리사무소 타공 규정에 따른 무타공 벽걸이TV 시공과 에어컨 매립배관 질소세척, 미세방충망 교체 포스팅을 추천합니다.';
      recommendedPosts = [REPAIR_POST_REGISTRY.tv_nodrill, REPAIR_POST_REGISTRY.aircon, REPAIR_POST_REGISTRY.sash_screen];
    } else if (/신부|두정|안서|유량/.test(data.name)) {
      if (treeRepairDesc) treeRepairDesc.textContent = data.name + ' 원룸·오피스텔 및 상권 인근은 퇴거 시 문짝 구멍 원상복구 퍼티 시공, 세탁기 급배수 설치, TV 이전설치 포스팅을 추천합니다.';
      recommendedPosts = [REPAIR_POST_REGISTRY.door_hole, REPAIR_POST_REGISTRY.washer, REPAIR_POST_REGISTRY.tv_mount];
    } else if (/읍|면/.test(data.name)) {
      if (treeRepairDesc) treeRepairDesc.textContent = data.name + ' 단독주택·농가 및 외곽 주거는 외부 대문·출입문 수리, 실외기 외벽 앵글 에어컨 설치, 샷시 모헤어 보수 포스팅을 추천합니다.';
      recommendedPosts = [REPAIR_POST_REGISTRY.aircon, REPAIR_POST_REGISTRY.door_custom, REPAIR_POST_REGISTRY.sash_screen];
    } else {
      if (treeRepairDesc) treeRepairDesc.textContent = data.name + ' 원도심 주택 및 빌라는 노후 수전·싱크대 배수관 누수 점검, 방문 처짐 경첩 수리, 수도 배관 설비 포스팅을 추천합니다.';
      recommendedPosts = [REPAIR_POST_REGISTRY.sink_faucet, REPAIR_POST_REGISTRY.door_custom, REPAIR_POST_REGISTRY.plumbing];
    }

    if (treeRepairPostList && recommendedPosts.length > 0) {
      treeRepairPostList.innerHTML = recommendedPosts.map(function(p) {
        return '<a href="' + p.url + '" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#FFFFFF;border:1px solid var(--line);border-radius:3px;padding:7px 10px;text-decoration:none;transition:border-color .15s;">' +
          '<div style="display:flex;align-items:center;gap:6px;min-width:0;">' +
            '<span style="font-size:10.5px;font-weight:700;color:var(--brick);background:rgba(181,74,44,0.08);padding:1px 5px;border-radius:2px;white-space:nowrap;">' + p.badge + '</span>' +
            '<span style="font-size:12px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + p.title + '</span>' +
          '</div>' +
          '<span style="font-size:11px;font-weight:700;color:var(--willow-deep);white-space:nowrap;flex-shrink:0;">포스팅 보기 →</span>' +
        '</a>';
      }).join('');
    }

    // 사이드바 칩 활성화 (사용자 요청 빨간 테두리 적용)
    document.querySelectorAll('.dong-tags .chip').forEach(function(chip) {
      var chipDong = chip.getAttribute('data-dong') || chip.textContent.trim();
      if (chipDong === data.name) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });

    // 2026-11-13 검색 의도 보강: 질문형 소제목, 요약표, FAQ, 동네별 캐노니컬·설명 (네이버 노출 하락·신불당 1페이지 진입 대응)
    (function enrichDongIntent() {
      var nm = data.name;
      var heads = document.querySelectorAll('#treeGrid .tree-node-title');
      var qs = [nm + ' 가볼만한곳·놀거리는 어디?', nm + ' 맛집·카페는 어디가 좋을까?', nm + ' 근처 숙소와 교통은?', nm + ' 생활 상권은 어떤 분위기?'];
      heads.forEach(function(el, i) { if (qs[i]) el.textContent = qs[i]; });
      var esc = function(s) { return String(s || '').replace(/[&<>"]/g, function(c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); };
      var places = (data.places || []).map(function(p) { return p.name; });
      var foods = (data.food || []).map(function(f) { return f.name + '(' + f.menu + ')'; });
      var rows = [];
      (data.places || []).forEach(function(p) { rows.push(['놀거리', p.name, p.sub || p.desc]); });
      (data.food || []).forEach(function(f) { rows.push(['맛집·카페', f.name, f.menu + (f.score ? ' · 네이버 평점 ' + f.score : '')]); });
      var faq = [
        { q: nm + '에서 처음 가면 어디부터 볼까요?', a: places.length ? places.slice(0, 2).join(', ') + '부터 둘러보면 ' + nm + '의 분위기를 빠르게 알 수 있습니다.' : data.tagline },
        { q: nm + ' 맛집은 어떤 메뉴가 많나요?', a: foods.length ? foods.join(', ') + ' 등이 자주 찾는 곳입니다. 영업시간·휴무는 방문 전 네이버 지도에서 확인하세요.' : '' },
        { q: nm + ' 근처에 묵을 곳이 있나요?', a: data.stay || '' }
      ].filter(function(x) { return x.a; });
      var box = document.getElementById('dongIntent');
      if (!box) {
        box = document.createElement('section');
        box.id = 'dongIntent';
        box.className = 'dong-intent';
        box.style.cssText = 'margin:22px 0 0;padding:18px;border:1px solid var(--line);border-radius:4px;background:#fff;';
        var grid = document.getElementById('treeGrid');
        if (grid && grid.parentNode) grid.parentNode.insertBefore(box, grid.nextSibling);
      }
      box.innerHTML =
        '<h2 style="font-size:18px;margin:0 0 8px;">' + esc(nm) + ' 한눈에 정리: 놀거리·맛집 어디로?</h2>' +
        '<p style="font-size:14px;line-height:1.7;margin:0 0 12px;">' + esc(data.tagline) + '. 아래 표는 ' + esc(nm) + '에서 먼저 찾는 놀거리와 맛집을 한 줄씩 정리한 것입니다.</p>' +
        '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:13.5px;">' +
        '<thead><tr><th style="text-align:left;border-bottom:2px solid var(--line);padding:6px;">구분</th><th style="text-align:left;border-bottom:2px solid var(--line);padding:6px;">이름</th><th style="text-align:left;border-bottom:2px solid var(--line);padding:6px;">한 줄 메모</th></tr></thead><tbody>' +
        rows.map(function(r) { return '<tr><td style="border-bottom:1px solid var(--line);padding:6px;white-space:nowrap;">' + esc(r[0]) + '</td><td style="border-bottom:1px solid var(--line);padding:6px;">' + esc(r[1]) + '</td><td style="border-bottom:1px solid var(--line);padding:6px;">' + esc(r[2]) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' +
        '<p style="font-size:12px;color:var(--ink-soft);margin:8px 0 14px;">2026년 11월 기준 정리. 평점·영업시간은 바뀔 수 있으니 방문 전 네이버 지도에서 다시 확인하세요.</p>' +
        '<h2 style="font-size:17px;margin:6px 0 8px;">' + esc(nm) + ' 자주 묻는 질문</h2>' +
        faq.map(function(f) { return '<h3 style="font-size:14.5px;margin:10px 0 4px;">' + esc(f.q) + '</h3><p style="font-size:14px;line-height:1.7;margin:0;">' + esc(f.a) + '</p>'; }).join('') +
        (window.DONG_GUIDE_LINKS && window.DONG_GUIDE_LINKS[nm] ? '<p style="margin:14px 0 0;font-size:14px;">더 자세한 코스는 <a href="' + window.DONG_GUIDE_LINKS[nm].href + '">' + esc(window.DONG_GUIDE_LINKS[nm].label) + '</a>에서 이어서 볼 수 있습니다.</p>' : '');
      var onDongPath = /^\/dong\/[^/]+\/?$/.test(window.location.pathname);
      var url = 'https://cheonan.noluga.com' + (onDongPath ? '/dong/' + encodeURIComponent(nm) : '/dong');
      var link = document.querySelector('link[rel="canonical"]');
      if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
      link.href = url;
      var ogu = document.querySelector('meta[property="og:url"]'); if (ogu) ogu.setAttribute('content', url);
      var desc = '천안 ' + nm + ' 가볼만한곳·놀거리와 맛집·카페, 숙소·교통을 표와 FAQ로 정리했습니다. ' + (places.slice(0, 2).join(', ') || '') + ' 등 2026년 11월 기준.';
      var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', desc);
      var old = document.getElementById('dongFaqLd'); if (old) old.remove();
      var ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'dongFaqLd';
      ld.text = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(function(f) { return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }; }) });
      document.head.appendChild(ld);
    })();

    // 메타 타이틀 동적 변경
    document.title = '천안 ' + data.name + ' 가볼만한곳·놀거리·맛집, 어디로 갈까? | 천안놀러가';

    // 헤더 메뉴 & CTA를 현재 동네 컨텍스트로 연결 (모든 메뉴가 이 동네 중심으로)
    var dongParam = '?dong=' + encodeURIComponent(data.name);
    [
      ['navStay', '/stay'], ['navTravel', '/travel'], ['navFood', '/food'], ['navLife', '/life'],
      ['ctaStay', '/stay'], ['ctaTravel', '/travel']
    ].forEach(function(pair) {
      var el = document.getElementById(pair[0]);
      if (el) el.setAttribute('href', pair[1] + dongParam);
    });
  }

  // 데이터 로드 확인 및 초기 렌더링
  function tryRender() {
    if (window.CHEONAN_DONG_DATA) {
      renderDong();
    } else {
      setTimeout(tryRender, 50);
    }
  }
  tryRender();

  // 사이드바 동네 클릭 시 Tree 프레임 즉시 교체 (SPA 스타일 비동기 전환)
  document.querySelectorAll('.dong-tags .chip').forEach(function(chip) {
    chip.addEventListener('click', function(e) {
      var targetDong = this.getAttribute('data-dong') || this.textContent.trim();
      if (window.CHEONAN_DONG_DATA && window.CHEONAN_DONG_DATA[targetDong]) {
        e.preventDefault();
        var newUrl = '/dong/' + encodeURIComponent(targetDong);
        window.history.pushState({ dong: targetDong }, '', newUrl);
        renderDong(targetDong);

        // 모바일 환경일 경우 프레임 상단으로 스크롤 이동
        if (window.innerWidth < 880) {
          frame.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // 브라우저 뒤로가기/앞으로가기 지원
  window.addEventListener('popstate', function(e) {
    var dong = (e.state && e.state.dong) || getQueryDong();
    renderDong(dong);
  });
})();

// 동네 컨텍스트 배너 (stay/food/travel/life.html 전용) — 동 Tree 페이지에서 넘어온 ?dong= 파라미터를 받아
// 해당 동네 맞춤 정보를 페이지 상단에 노출한다. ("모든 메뉴가 이 동네 중심으로")
(function initDongContextBanner() {
  var containerIds = ['dongContextBannerStay', 'dongContextBannerFood', 'dongContextBannerTravel', 'dongContextBannerLife'];
  var container = null;
  var pageType = null;
  for (var i = 0; i < containerIds.length; i++) {
    var el = document.getElementById(containerIds[i]);
    if (el) { container = el; pageType = containerIds[i].replace('dongContextBanner', '').toLowerCase(); break; }
  }
  if (!container) return;

  function render() {
    if (!window.CHEONAN_DONG_DATA) return;
    var params = new URLSearchParams(window.location.search);
    var dongName = params.get('dong');
    if (!dongName) return;
    var data = window.CHEONAN_DONG_DATA[dongName];
    if (!data) return;

    var bodyHtml = '';
    if (pageType === 'stay' && data.stay) {
      bodyHtml = '<p style="margin:0;font-size:14px;color:var(--ink);line-height:1.7;">' + data.stay + '</p>';
    } else if (pageType === 'food' && data.food) {
      bodyHtml = '<ul style="margin:0;padding-left:18px;font-size:14px;color:var(--ink);line-height:1.9;">' +
        data.food.slice(0, 3).map(function(f) { return '<li><strong>' + f.name + '</strong> — ' + f.menu + '</li>'; }).join('') +
        '</ul>';
    } else if (pageType === 'travel' && data.places) {
      bodyHtml = '<ul style="margin:0;padding-left:18px;font-size:14px;color:var(--ink);line-height:1.9;">' +
        data.places.slice(0, 3).map(function(p) { return '<li><strong>' + p.name + '</strong> — ' + p.desc + '</li>'; }).join('') +
        '</ul>';
    } else if (pageType === 'life' && data.life) {
      bodyHtml = '<p style="margin:0;font-size:14px;color:var(--ink);line-height:1.7;">' + data.life + '</p>';
    }
    if (!bodyHtml) return;

    container.innerHTML =
      '<div style="background:var(--paper-2);border:1.5px solid var(--brick);border-radius:4px;padding:18px 20px;margin-bottom:24px;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">' +
          '<span style="font-size:12.5px;font-weight:700;color:var(--brick);">📍 지금 보고 있는 동네: ' + data.name + ' (' + data.district + ')</span>' +
          '<a href="/dong/' + encodeURIComponent(data.name) + '" style="font-size:12px;font-weight:700;color:var(--willow-deep);text-decoration:none;">' + data.name + ' Tree 가이드 전체보기 →</a>' +
        '</div>' +
        bodyHtml +
        '<div style="margin-top:10px;"><a href="' + window.location.pathname + '" style="font-size:11.5px;color:var(--ink-faint);text-decoration:underline;">필터 해제하고 천안 전체 보기</a></div>' +
      '</div>';
  }

  function tryRender() {
    if (window.CHEONAN_DONG_DATA) {
      render();
    } else {
      setTimeout(tryRender, 50);
    }
  }
  tryRender();
})();

// 테마별 가볼만한곳 동적 렌더러 (theme.html 전용)
(function initThemeTree() {
  var frame = document.getElementById('themeTreeFrame');
  if (!frame) return; // theme.html이 아니면 종료

  function getThemeSlug() {
    var pathMatch = window.location.pathname.match(/^\/theme\/([^/]+)\/?$/);
    if (pathMatch) return decodeURIComponent(pathMatch[1]);
    var params = new URLSearchParams(window.location.search);
    return params.get('name') || '아이와가볼만한곳';
  }

  function renderTheme(slug) {
    if (!window.CHEONAN_THEME_DATA) return;
    var name = slug || getThemeSlug();
    var data = window.CHEONAN_THEME_DATA[name] || window.CHEONAN_THEME_DATA['아이와가볼만한곳'];
    if (!data) return;

    var crumb = document.getElementById('themeTitleCrumb');
    if (crumb) crumb.textContent = data.title;

    var themeTitle = document.getElementById('themeTitle');
    var themeTagline = document.getElementById('themeTagline');
    var themeKeywords = document.getElementById('themeKeywords');
    if (themeTitle) themeTitle.textContent = data.title;
    if (themeTagline) themeTagline.textContent = data.tagline;
    if (themeKeywords && data.keywords) {
      themeKeywords.innerHTML = data.keywords.map(function(k) {
        return '<span class="chip">' + k + '</span>';
      }).join(' ');
    }

    var list = document.getElementById('themeItemsList');
    if (list && data.items) {
      list.innerHTML = data.items.map(function(it) {
        return '<li class="tree-item">' +
          '<div class="tree-item-dot"></div>' +
          '<div class="tree-item-body">' +
            '<a href="' + it.link + '" style="text-decoration:none;">' +
              '<span class="tree-item-name">' + it.name + ' <span style="font-weight:400;color:var(--ink-faint);font-size:12px;">· ' + it.dong + '</span></span>' +
            '</a>' +
            '<span class="tree-item-desc">' + it.desc + '</span>' +
            (it.sub ? '<span class="tree-item-sub">' + it.sub + '</span>' : '') +
          '</div>' +
        '</li>';
      }).join('');
    }

    document.querySelectorAll('#themeSwitchTags .chip').forEach(function(chip) {
      var chipTheme = chip.getAttribute('data-theme');
      if (chipTheme === name) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });

    document.title = data.title + ' | 천안놀러가';
  }

  function tryRenderTheme() {
    if (window.CHEONAN_THEME_DATA) {
      renderTheme();
    } else {
      setTimeout(tryRenderTheme, 50);
    }
  }
  tryRenderTheme();

  document.querySelectorAll('#themeSwitchTags .chip').forEach(function(chip) {
    chip.addEventListener('click', function(e) {
      var targetTheme = this.getAttribute('data-theme');
      if (window.CHEONAN_THEME_DATA && window.CHEONAN_THEME_DATA[targetTheme]) {
        e.preventDefault();
        var newUrl = '/theme/' + encodeURIComponent(targetTheme);
        window.history.pushState({ theme: targetTheme }, '', newUrl);
        renderTheme(targetTheme);
        if (window.innerWidth < 880) {
          frame.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  window.addEventListener('popstate', function(e) {
    var theme = (e.state && e.state.theme) || getThemeSlug();
    renderTheme(theme);
  });
})();

// 쿠팡 파트너스 배너 상단·중단·하단 전역 (2026-12-25)
(function () {
  if (document.querySelector('.cp-banner-wrap')) return;
  var main = document.querySelector('main');
  if (!main) return;
  var style = document.createElement('style');
  style.textContent = '.cp-banner-wrap{max-width:100%;margin:16px auto;text-align:center;overflow:hidden;box-sizing:border-box;padding:0 8px}'
    + '.cp-banner-note{font-size:12px;color:#888;margin:0 0 6px}'
    + '.cp-banner-wrap iframe{border:0;max-width:100%;display:block;margin:0 auto}'
    + '.cp-banner-mobile{display:none}'
    + '@media (max-width:767px){.cp-banner-pc{display:none}.cp-banner-mobile{display:block}}';
  document.head.appendChild(style);
  function banner(pos, pcId, pcW, pcH) {
    var wrap = document.createElement('div');
    wrap.className = 'cp-banner-wrap cp-banner-' + pos;
    var sub = 'cheonan-' + pos;
    wrap.innerHTML = '<p class="cp-banner-note">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>'
      + '<iframe class="cp-banner-pc" src="https://ads-partners.coupang.com/widgets.html?id=' + pcId + '&template=carousel&trackingCode=AF8819972&subId=' + sub + '&width=' + pcW + '&height=' + pcH + '&tsource=" width="' + pcW + '" height="' + pcH + '" scrolling="no" loading="lazy" title="쿠팡 파트너스 배너"></iframe>'
      + '<iframe class="cp-banner-mobile" src="https://ads-partners.coupang.com/widgets.html?id=1047146&template=carousel&trackingCode=AF8819972&subId=' + sub + '&width=320&height=250&tsource=" width="320" height="250" scrolling="no" loading="lazy" title="쿠팡 파트너스 배너"></iframe>';
    return wrap;
  }
  main.insertBefore(banner('top', 1072185, 728, 90), main.firstChild);
  main.appendChild(banner('bottom', 1047143, 680, 140));
  var kids = Array.prototype.slice.call(main.children).filter(function (el) {
    return !el.classList.contains('cp-banner-wrap');
  });
  if (kids.length >= 2) {
    var mid = kids[Math.floor(kids.length / 2)];
    main.insertBefore(banner('mid', 1047143, 680, 140), mid);
  }
})();
