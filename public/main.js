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

    // 메타 타이틀 동적 변경
    document.title = '천안 ' + data.name + ' 가볼만한곳·맛집·숙소 Tree 가이드 | 천안놀러가';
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
        var newUrl = '/dong?name=' + encodeURIComponent(targetDong);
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
