// =========================================
// 0. 설정 상수 & 중앙 상태(State)
// =========================================
const GITHUB_USERNAME = 'octocat'; // 본인 GitHub 아이디로 변경하세요
const SCROLL_HEADER_THRESHOLD = 60;
const SCROLL_TOP_THRESHOLD = 300;
const OBSERVER_THRESHOLD = 0.2;

const state = {
   theme: 'light',
   isMenuOpen: false,
   projectsStatus: 'loading', // 'loading' | 'success' | 'error' | 'empty'
   projectsError: '',
   repos: [],
   selectedLanguage: 'All',
   formErrors: {
      name: '',
      email: '',
      message: '',
   },
   formSubmitted: false,
};

// =========================================
// 1. DOM 요소 선택
// =========================================
const header = document.querySelector('#header');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const hamburgerBtn = document.querySelector('#hamburger-btn');
const themeToggleBtn = document.querySelector('#theme-toggle');
const scrollTopBtn = document.querySelector('#scroll-top-btn');
const typingTextEl = document.querySelector('#typing-text');

const filterContainer = document.querySelector('#project-filters');
const projectsContainer = document.querySelector('#projects-container');

const contactForm = document.querySelector('#contact-form');
const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const messageInput = document.querySelector('#message');
const formStatusEl = document.querySelector('#form-status');

const fadeSections = document.querySelectorAll('.fade-in');

// XSS 방지를 위한 HTML 이스케이프 헬퍼
const escapeHtml = (str = '') =>
   str
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

// =========================================
// 2. 다크 모드 (이벤트 → 상태 → 렌더링 + localStorage + 시스템 설정 감지)
// =========================================
const renderTheme = () => {
   const { theme } = state;
   document.documentElement.setAttribute('data-theme', theme);
   themeToggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
   themeToggleBtn.setAttribute(
      'aria-label',
      theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'
   );
};

const setTheme = (nextTheme) => {
   state.theme = nextTheme;
   localStorage.setItem('portfolio-theme', nextTheme);
   renderTheme();
};

const initTheme = () => {
   const savedTheme = localStorage.getItem('portfolio-theme');
   const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
   state.theme = savedTheme || (prefersDark ? 'dark' : 'light');
   renderTheme();
};

themeToggleBtn.addEventListener('click', () => {
   const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
   setTheme(nextTheme);
});

// =========================================
// 3. 햄버거 메뉴 & 부드러운 스크롤
// =========================================
const renderMenu = () => {
   navMenu.classList.toggle('active', state.isMenuOpen);
   hamburgerBtn.classList.toggle('active', state.isMenuOpen);
   hamburgerBtn.setAttribute('aria-expanded', String(state.isMenuOpen));
   hamburgerBtn.setAttribute(
      'aria-label',
      state.isMenuOpen ? '메뉴 닫기' : '메뉴 열기'
   );
};

const toggleMenu = () => {
   state.isMenuOpen = !state.isMenuOpen;
   renderMenu();
};

const closeMenu = () => {
   if (!state.isMenuOpen) return;
   state.isMenuOpen = false;
   renderMenu();
};

hamburgerBtn.addEventListener('click', toggleMenu);

navLinks.forEach((link) => {
   link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = link.getAttribute('href');
      const targetSection = document.querySelector(targetId);

      if (targetSection) {
         targetSection.scrollIntoView({ behavior: 'smooth' });
      }
      closeMenu();
   });
});

// =========================================
// 4. 스크롤 인터랙션 (네비게이션 스타일 + 스크롤 탑 + IntersectionObserver)
// =========================================
const handleScroll = () => {
   const scrollY = window.scrollY;
   header.classList.toggle('scrolled', scrollY >= SCROLL_HEADER_THRESHOLD);
   scrollTopBtn.classList.toggle('visible', scrollY >= SCROLL_TOP_THRESHOLD);
};

window.addEventListener('scroll', handleScroll);

scrollTopBtn.addEventListener('click', () => {
   window.scrollTo({ top: 0, behavior: 'smooth' });
});

const sectionObserver = new IntersectionObserver(
   (entries, observer) => {
      entries.forEach((entry) => {
         if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
         }
      });
   },
   { threshold: OBSERVER_THRESHOLD }
);

fadeSections.forEach((section) => sectionObserver.observe(section));

// =========================================
// 5. 보너스: Hero 타이핑 효과
// =========================================
const initTypingEffect = () => {
   const phrases = [
      '저는 홍길동입니다.',
      '프론트엔드 개발자입니다.',
      '웹의 본질을 탐구합니다.',
   ];
   let phraseIdx = 0;
   let charIdx = 0;
   let isDeleting = false;

   const tick = () => {
      const currentPhrase = phrases[phraseIdx];

      if (isDeleting) {
         charIdx -= 1;
      } else {
         charIdx += 1;
      }

      typingTextEl.textContent = currentPhrase.slice(0, charIdx);

      let delay = isDeleting ? 55 : 110;

      if (!isDeleting && charIdx === currentPhrase.length) {
         delay = 1600;
         isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
         isDeleting = false;
         phraseIdx = (phraseIdx + 1) % phrases.length;
         delay = 400;
      }

      setTimeout(tick, delay);
   };

   tick();
};

// =========================================
// 6. GitHub API 연동 & 언어 필터 (이벤트 → 상태 → 렌더링)
// =========================================
const renderLanguageFilters = () => {
   if (state.projectsStatus !== 'success' || state.repos.length === 0) {
      filterContainer.innerHTML = '';
      return;
   }

   const languages = [
      'All',
      ...new Set(state.repos.map(({ language }) => language || 'Etc')),
   ];

   filterContainer.innerHTML = languages
      .map(
         (lang) => `
      <button
        type="button"
        class="filter-btn ${state.selectedLanguage === lang ? 'active' : ''}"
        data-language="${escapeHtml(lang)}"
      >
        ${escapeHtml(lang)}
      </button>
    `
      )
      .join('');
};

const renderProjects = () => {
   const { projectsStatus, projectsError, repos, selectedLanguage } = state;

   if (projectsStatus === 'loading') {
      projectsContainer.innerHTML = `
      <div class="state-box">
        <div class="spinner" aria-hidden="true"></div>
        <p>프로젝트를 불러오는 중입니다...</p>
      </div>
    `;
      return;
   }

   if (projectsStatus === 'error') {
      projectsContainer.innerHTML = `
      <div class="state-box">
        <p>${escapeHtml(projectsError)}</p>
        <button type="button" class="btn btn-primary" id="retry-btn">다시 시도</button>
      </div>
    `;
      return;
   }

   const filteredRepos =
      selectedLanguage === 'All'
         ? repos
         : repos.filter(({ language }) => (language || 'Etc') === selectedLanguage);

   if (projectsStatus === 'empty' || filteredRepos.length === 0) {
      projectsContainer.innerHTML = `
      <div class="state-box">
        <p>표시할 프로젝트가 없습니다.</p>
      </div>
    `;
      return;
   }

   const cardsHtml = filteredRepos
      .map(({ name, description, stargazers_count, language, html_url }) => {
         const safeName = escapeHtml(name);
         const safeDesc = escapeHtml(
            description || '등록된 프로젝트 설명이 없습니다.'
         );
         const safeLang = escapeHtml(language || 'Etc');

         return `
        <article class="project-card">
          <div>
            <h3 class="project-title">${safeName}</h3>
            <p class="project-desc">${safeDesc}</p>
          </div>
          <div>
            <div class="project-meta">
              <span class="project-badge">${safeLang}</span>
              <span>★ ${stargazers_count}</span>
            </div>
            <a
              href="${html_url}"
              target="_blank"
              rel="noopener noreferrer"
              class="project-link"
            >
              GitHub에서 보기 →
            </a>
          </div>
        </article>
      `;
      })
      .join('');

   projectsContainer.innerHTML = `<div class="projects-grid">${cardsHtml}</div>`;
};

const fetchProjects = async () => {
   state.projectsStatus = 'loading';
   state.projectsError = '';
   renderLanguageFilters();
   renderProjects();

   try {
      const response = await fetch(
         `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=12`
      );

      if (response.status === 403) {
         throw new Error(
            'GitHub API 요청 한도(시간당 60회)를 초과했습니다. 잠시 후 다시 시도해 주세요.'
         );
      }

      if (!response.ok) {
         throw new Error('프로젝트를 불러올 수 없습니다.');
      }

      const data = await response.json();

      if (!Array.isArray(data) || data.length === 0) {
         state.repos = [];
         state.projectsStatus = 'empty';
      } else {
         state.repos = data;
         state.selectedLanguage = 'All';
         state.projectsStatus = 'success';
      }
   } catch (error) {
      state.projectsStatus = 'error';
      state.projectsError =
         error.message || '프로젝트를 불러올 수 없습니다.';
   }

   renderLanguageFilters();
   renderProjects();
};

// 이벤트 위임: 언어 필터 클릭
filterContainer.addEventListener('click', (event) => {
   const button = event.target.closest('.filter-btn');
   if (!button) return;

   state.selectedLanguage = button.dataset.language;
   renderLanguageFilters();
   renderProjects();
});

// 이벤트 위임: 에러 상태 재시도 버튼 클릭
projectsContainer.addEventListener('click', (event) => {
   if (event.target.id === 'retry-btn') {
      fetchProjects();
   }
});

// =========================================
// 7. Contact 폼 유효성 검사 (input + submit → 상태 → 렌더링)
// =========================================
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateField = (fieldName, rawValue) => {
   const value = rawValue.trim();

   if (fieldName === 'name') {
      return value ? '' : '이름을 입력해 주세요.';
   }
   if (fieldName === 'email') {
      if (!value) return '이메일을 입력해 주세요.';
      return EMAIL_REGEX.test(value) ? '' : '올바른 이메일 형식이 아닙니다.';
   }
   if (fieldName === 'message') {
      return value ? '' : '메시지를 입력해 주세요.';
   }
   return '';
};

const renderFormFeedback = () => {
   const fields = [
      { key: 'name', input: nameInput, errorEl: document.querySelector('#name-error') },
      { key: 'email', input: emailInput, errorEl: document.querySelector('#email-error') },
      { key: 'message', input: messageInput, errorEl: document.querySelector('#message-error') },
   ];

   fields.forEach(({ key, input, errorEl }) => {
      const message = state.formErrors[key];
      errorEl.textContent = message;
      input.classList.toggle('input-error', Boolean(message));
   });

   if (state.formSubmitted) {
      formStatusEl.textContent = '문의가 정상적으로 접수되었습니다. 빠르게 답변드리겠습니다!';
      formStatusEl.classList.add('success');
   } else {
      formStatusEl.textContent = '';
      formStatusEl.classList.remove('success');
   }
};

[nameInput, emailInput, messageInput].forEach((input) => {
   input.addEventListener('input', (event) => {
      const { name, value } = event.target;
      state.formErrors[name] = validateField(name, value);
      state.formSubmitted = false;
      renderFormFeedback();
   });
});

contactForm.addEventListener('submit', (event) => {
   event.preventDefault();

   state.formErrors.name = validateField('name', nameInput.value);
   state.formErrors.email = validateField('email', emailInput.value);
   state.formErrors.message = validateField('message', messageInput.value);

   const hasError = Object.values(state.formErrors).some(Boolean);

   if (hasError) {
      state.formSubmitted = false;
      renderFormFeedback();
      return;
   }

   state.formSubmitted = true;
   contactForm.reset();
   renderFormFeedback();
});

// =========================================
// 8. 앱 초기화
// =========================================
initTheme();
handleScroll();
initTypingEffect();
fetchProjects();