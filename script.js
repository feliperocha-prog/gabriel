/**
 * Gawbs Futebol — Script Principal
 * Funcionalidades: Dark Mode, Menu Mobile, Busca de Posts
 */

(function () {
  'use strict';

  /* ============================================================
     UTILITÁRIOS
     ============================================================ */

  /**
   * Seleciona um elemento do DOM de forma segura.
   * @param {string} selector
   * @param {Element} [context=document]
   * @returns {Element|null}
   */
  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  /**
   * Seleciona múltiplos elementos do DOM.
   * @param {string} selector
   * @param {Element} [context=document]
   * @returns {NodeList}
   */
  function $$(selector, context) {
    return (context || document).querySelectorAll(selector);
  }

  /* ============================================================
     DARK MODE
     ============================================================ */
  var DARK_MODE_KEY = 'gawbs_dark_mode';
  var darkModeBtn = $('#dark-mode-toggle');
  var body = document.body;

  /**
   * Aplica ou remove o modo escuro e persiste a preferência.
   * @param {boolean} enable
   */
  function applyDarkMode(enable) {
    if (enable) {
      body.classList.add('dark-mode');
      if (darkModeBtn) darkModeBtn.textContent = '☀️';
      if (darkModeBtn) darkModeBtn.setAttribute('title', 'Ativar modo claro');
      localStorage.setItem(DARK_MODE_KEY, '1');
    } else {
      body.classList.remove('dark-mode');
      if (darkModeBtn) darkModeBtn.textContent = '🌙';
      if (darkModeBtn) darkModeBtn.setAttribute('title', 'Ativar modo escuro');
      localStorage.setItem(DARK_MODE_KEY, '0');
    }
  }

  // Restaura preferência salva ou respeita preferência do sistema operacional
  function initDarkMode() {
    var saved = localStorage.getItem(DARK_MODE_KEY);
    if (saved === '1') {
      applyDarkMode(true);
    } else if (saved === '0') {
      applyDarkMode(false);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      applyDarkMode(true);
    }
  }

  if (darkModeBtn) {
    darkModeBtn.addEventListener('click', function () {
      applyDarkMode(!body.classList.contains('dark-mode'));
    });
  }

  initDarkMode();

  /* ============================================================
     MENU MOBILE
     ============================================================ */
  var menuToggle = $('#menu-toggle');
  var mainNav = $('#main-nav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('open');
      menuToggle.classList.toggle('active', isOpen);
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Fecha o menu ao clicar em um link de navegação
    $$('a', mainNav).forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('open');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Fecha o menu ao clicar fora
    document.addEventListener('click', function (e) {
      if (
        mainNav.classList.contains('open') &&
        !mainNav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        mainNav.classList.remove('open');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ============================================================
     BUSCA DE POSTS (somente na página index)
     ============================================================ */
  var searchInput = $('#search-input');
  var postsGrid = $('#posts-grid');
  var searchBanner = $('#search-results-banner');
  var searchResultsText = $('#search-results-text');
  var clearSearchBtn = $('#clear-search');

  /**
   * Normaliza uma string removendo acentos e colocando em minúsculas.
   * @param {string} str
   * @returns {string}
   */
  function normalize(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  /**
   * Filtra os cards de posts de acordo com o termo de busca.
   * @param {string} term
   */
  function filterPosts(term) {
    if (!postsGrid) return;

    var cards = $$('.post-card', postsGrid);
    var termNorm = normalize(term.trim());
    var visibleCount = 0;

    cards.forEach(function (card) {
      var title = card.getAttribute('data-title') || '';
      var headingEl = $('h3', card);
      var excerptEl = $('p', card);

      var searchableText = normalize(
        title + ' ' +
        (headingEl ? headingEl.textContent : '') + ' ' +
        (excerptEl ? excerptEl.textContent : '')
      );

      var isMatch = termNorm === '' || searchableText.includes(termNorm);

      card.classList.toggle('hidden', !isMatch);
      if (isMatch) visibleCount++;
    });

    // Exibe ou oculta o banner de resultados
    if (searchBanner && searchResultsText) {
      if (termNorm !== '') {
        searchBanner.classList.add('visible');
        searchResultsText.textContent =
          visibleCount === 0
            ? 'Nenhum resultado para: "' + term + '"'
            : visibleCount + ' resultado(s) para: "' + term + '"';
      } else {
        searchBanner.classList.remove('visible');
      }
    }
  }

  if (searchInput) {
    // Busca em tempo real com debounce leve
    var debounceTimer;
    searchInput.addEventListener('input', function () {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () {
        filterPosts(searchInput.value);
      }, 250);
    });

    // Busca ao pressionar Enter
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        clearTimeout(debounceTimer);
        filterPosts(searchInput.value);
        e.preventDefault();
      }
      // Limpa ao pressionar Escape
      if (e.key === 'Escape') {
        clearSearch();
      }
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', clearSearch);
  }

  function clearSearch() {
    if (searchInput) searchInput.value = '';
    filterPosts('');
    if (searchInput) searchInput.focus();
  }

  /* ============================================================
     NAVEGAÇÃO ATIVA (highlight do link atual)
     ============================================================ */
  function setActiveNavLink() {
    var path = window.location.pathname;
    var navLinks = $$('.main-nav a');

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      var href = link.getAttribute('href');
      if (!href) return;

      // Remove âncoras do href para comparar apenas o arquivo
      var hrefBase = href.split('#')[0];

      if (
        (path.endsWith('index.html') || path.endsWith('/') || path === '') &&
        (hrefBase === 'index.html' || hrefBase === '')
      ) {
        link.classList.add('active');
      } else if (path.endsWith('article.html') && hrefBase === 'article.html') {
        link.classList.add('active');
      }
    });
  }

  setActiveNavLink();

  /* ============================================================
     SELETOR DE CLASSIFICAÇÃO (Sidebar)
     ============================================================ */
  var standingsSelect = $('#standings-select');
  var standingsTable = $('.standings-table');

  // Dados das tabelas
  var standingsData = {
    brasileirao: {
      label: 'Brasileirão Série A 2026',
      rows: [
        { pos: 1, cls: 'pos-g4', crest: 'PAL', name: 'Palmeiras', pts: 19, j: 7, v: 6, sg: '+14' },
        { pos: 2, cls: 'pos-g4', crest: 'FLA', name: 'Flamengo',  pts: 18, j: 7, v: 5, sg: '+11' },
        { pos: 3, cls: 'pos-g4', crest: 'ATH', name: 'Athletico', pts: 14, j: 7, v: 4, sg: '+6'  },
        { pos: 4, cls: 'pos-g4', crest: 'FLU', name: 'Fluminense',pts: 13, j: 7, v: 4, sg: '+5'  },
        { pos: 5, cls: '',       crest: 'SPF', name: 'São Paulo', pts: 12, j: 7, v: 3, sg: '+4'  },
        { pos: 6, cls: '',       crest: 'GRE', name: 'Grêmio',    pts: 11, j: 7, v: 3, sg: '+3'  },
        { pos: 7, cls: '',       crest: 'INT', name: 'Inter',      pts: 10, j: 7, v: 3, sg: '+1'  },
        { pos: 8, cls: '',       crest: 'COR', name: 'Corinthians',pts:  9, j: 7, v: 2, sg: '0'   },
        { pos:19, cls:'pos-rebaixamento', crest:'CRU', name:'Cruzeiro', pts: 3, j:7, v:1, sg:'-8'  },
        { pos:20, cls:'pos-rebaixamento', crest:'VAS', name:'Vasco',    pts: 1, j:7, v:0, sg:'-14' }
      ]
    },
    libertadores: {
      label: 'Libertadores — Grupo E',
      rows: [
        { pos: 1, cls: 'pos-g4', crest: 'FLA', name: 'Flamengo',  pts: 15, j: 5, v: 5, sg: '+14' },
        { pos: 2, cls: 'pos-g4', crest: 'RIV', name: 'River Plate',pts:10, j: 5, v: 3, sg: '+5'  },
        { pos: 3, cls: '',       crest: 'OLI', name: 'Olimpia',    pts:  4, j: 5, v: 1, sg: '-6'  },
        { pos: 4, cls: 'pos-rebaixamento', crest:'DEP', name:'Deportivo', pts:1, j:5, v:0, sg:'-13'}
      ]
    }
  };

  /**
   * Renderiza a tabela de classificação com os dados fornecidos.
   * @param {string} key - chave do objeto standingsData
   */
  function renderStandings(key) {
    if (!standingsTable) return;

    var data = standingsData[key];
    if (!data) return;

    var tbody = standingsTable.querySelector('tbody');
    if (!tbody) return;

    tbody.innerHTML = data.rows.map(function (row) {
      return (
        '<tr class="' + row.cls + '">' +
          '<td class="pos-number">' + row.pos + '</td>' +
          '<td><div class="team-name-cell">' +
            '<span class="team-crest">' + row.crest + '</span>' +
            row.name +
          '</div></td>' +
          '<td class="pts-cell">' + row.pts + '</td>' +
          '<td>' + row.j + '</td>' +
          '<td>' + row.v + '</td>' +
          '<td>' + row.sg + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  if (standingsSelect) {
    standingsSelect.addEventListener('change', function () {
      renderStandings(standingsSelect.value);
    });
  }

  /* ============================================================
     SMOOTH SCROLL PARA ÂNCORAS INTERNAS
     ============================================================ */
  $$('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var headerHeight = $('#site-header') ? $('#site-header').offsetHeight : 0;
        var top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 16;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ============================================================
     FORMULÁRIOS — PREVENÇÃO DE ENVIO PADRÃO E FEEDBACK
     ============================================================ */
  $$('form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var btn = form.querySelector('button[type="submit"]');
      if (!btn) return;

      var originalText = btn.textContent;
      btn.textContent = '✓ Enviado!';
      btn.style.opacity = '0.8';
      btn.disabled = true;

      setTimeout(function () {
        btn.textContent = originalText;
        btn.style.opacity = '';
        btn.disabled = false;
        form.reset();
      }, 2500);
    });
  });

  /* ============================================================
     LAZY LOADING APRIMORADO (Intersection Observer)
     Adiciona fade-in aos cards quando entram na viewport
     ============================================================ */
  if ('IntersectionObserver' in window) {
    var fadeStyle = document.createElement('style');
    fadeStyle.textContent =
      '.post-card, .resultado-card, .related-card {' +
        'opacity: 0;' +
        'transform: translateY(20px);' +
        'transition: opacity 0.45s ease, transform 0.45s ease, box-shadow 0.3s ease;' +
      '}' +
      '.post-card.visible, .resultado-card.visible, .related-card.visible {' +
        'opacity: 1;' +
        'transform: translateY(0);' +
      '}' +
      '.post-card.hidden { display: none !important; }';
    document.head.appendChild(fadeStyle);

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    $$('.post-card, .resultado-card, .related-card').forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ============================================================
     BOTÃO "VOLTAR AO TOPO" (aparece ao rolar)
     ============================================================ */
  var backToTopBtn = document.createElement('button');
  backToTopBtn.id = 'back-to-top';
  backToTopBtn.setAttribute('aria-label', 'Voltar ao topo');
  backToTopBtn.textContent = '↑';
  backToTopBtn.style.cssText = [
    'position:fixed',
    'bottom:28px',
    'right:28px',
    'width:46px',
    'height:46px',
    'border-radius:50%',
    'background:var(--verde-escuro)',
    'color:var(--dourado)',
    'border:2px solid var(--dourado)',
    'font-size:1.3rem',
    'font-weight:700',
    'cursor:pointer',
    'display:none',
    'align-items:center',
    'justify-content:center',
    'z-index:999',
    'box-shadow:0 4px 16px rgba(0,0,0,0.25)',
    'transition:transform 0.2s ease, box-shadow 0.2s ease'
  ].join(';');
  document.body.appendChild(backToTopBtn);

  window.addEventListener('scroll', function () {
    if (window.pageYOffset > 400) {
      backToTopBtn.style.display = 'flex';
    } else {
      backToTopBtn.style.display = 'none';
    }
  });

  backToTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  backToTopBtn.addEventListener('mouseenter', function () {
    backToTopBtn.style.transform = 'scale(1.1)';
    backToTopBtn.style.boxShadow = '0 6px 24px rgba(0,0,0,0.35)';
  });

  backToTopBtn.addEventListener('mouseleave', function () {
    backToTopBtn.style.transform = '';
    backToTopBtn.style.boxShadow = '0 4px 16px rgba(0,0,0,0.25)';
  });

  /* ============================================================
     HEADER: OCULTA AO ROLAR PARA BAIXO, APARECE AO ROLAR PARA CIMA
     ============================================================ */
  var siteHeader = $('#site-header');
  var lastScrollY = window.pageYOffset;
  var headerHiddenStyle = 'transform: translateY(-100%); transition: transform 0.35s ease;';
  var headerVisibleStyle = 'transform: translateY(0); transition: transform 0.35s ease;';

  if (siteHeader) {
    siteHeader.style.transition = 'transform 0.35s ease';

    window.addEventListener('scroll', function () {
      var currentScrollY = window.pageYOffset;

      if (currentScrollY > lastScrollY && currentScrollY > 120) {
        // Rolando para baixo — esconde o header
        siteHeader.style.transform = 'translateY(-100%)';
      } else {
        // Rolando para cima — mostra o header
        siteHeader.style.transform = 'translateY(0)';
      }

      lastScrollY = currentScrollY;
    }, { passive: true });
  }

  /* ============================================================
     BREAKING NEWS: PAUSA AO PASSAR O MOUSE (acessibilidade)
     ============================================================ */
  var tickerTrack = $('.ticker-track');
  if (tickerTrack) {
    tickerTrack.addEventListener('mouseenter', function () {
      tickerTrack.style.animationPlayState = 'paused';
    });
    tickerTrack.addEventListener('mouseleave', function () {
      tickerTrack.style.animationPlayState = 'running';
    });
  }

})(); // IIFE end
