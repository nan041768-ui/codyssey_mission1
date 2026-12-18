# codyssey_mission1
### 반응형 포트폴리오 웹사이트

> 시맨틱 마크업, 모바일 퍼스트 반응형, Event → State → Render 패턴, GitHub API 4가지 상태 및 403 에러 처리, 폼 실시간 검증)과 보너스 기능(언어 필터링, 타이핑 효과, 시스템 다크모드 감지)까지 반영

_외부 라이브러리 없이 순수 HTML, CSS, JavaScript 만으로 구현한 반응형 포트폴리오 웹사이트_

## 배포 URL
- Live Demo: https://nan041768-ui.github.io/codyssey_mission1/

## 사용 기술
- HTML5 (시맨틱 마크업, 웹 접근성)
- CSS3 (CSS 변수, Flexbox, Grid, 모바일 퍼스트 반응형)
- JavaScript ES6+ (DOM 조작, Fetch API, async/await, IntersectionObserver, localStorage)

## 주요 기능 & 인터랙션 기준값
- **네비게이션 배경 전환**: `window.scrollY` 60px 이상
- **스크롤 탑 버튼 노출**: `window.scrollY` 300px 이상
- **스크롤 등장 애니메이션**: `IntersectionObserver` `threshold: 0.2`
- **다크 모드**: `localStorage` 저장 및 `prefers-color-scheme` 초기 감지
- **GitHub API 연동**: 로딩 / 성공 / 에러(403 레이트 리밋 포함) / 빈 상태 처리 + 언어별 필터링
- **문의 폼 검증**: 필수 입력 및 이메일 형식 실시간(`input`)·제출(`submit`) 검증

## 스크린샷
| 데스크톱 | 모바일 | 다크 모드 |
| :---: | :---: | :---: |
| <img src="images/screenshot-desktop.png" width="400" alt="데스크탑 모드" /> | 
![모바일](images/screenshot-mobile.png) | ![다크모드](images/screenshot-dark.png) |



<img src="images/screenshot-desktop.png" width="400" alt="설명" />

| 학습 목표  |	핵심 포인트 |
| 시맨틱 태그  |	  div 남용 대신 <header>, <nav>, <main>, <section>, <article>, <footer>로 문서 구조와 스크린 리더 접근성·SEO를 확보함 |
| Flexbox vs Grid	| 1차원 가로 정렬(네비게이션, 버튼 그룹)은 Flexbox, 2차원 카드 배치(auto-fit, minmax)는 Grid를 선택함 |
| DOM & 이벤트	| querySelector로 참조를 잡고 addEventListener로 HTML과 동작을 분리했으며, 동적 버튼(필터·재시도)은 이벤트 위임으로 처리함 |
| ES6+ & 배열 메서드	| 구조분해 할당({ name, stargazers_count }), 화살표 함수, 템플릿 리터럴과 map(카드 변환)·filter(언어 필터링)·forEach(이벤트 바인딩)를 활용함 |
| 비동기 & 상태 UI |	async/await + try/catch로 요청하고 loading / success / error(403 포함) / empty 4가지 상태를 분기해 UI를 렌더링함 |
| 이벤트 → 상태 → 렌더링 |	DOM을 제각각 수정하지 않고 state 객체를 먼저 바꾼 뒤 render*() 함수가 현재 상태에 맞게 화면을 다시 그리는 단방향 흐름(React의 원형)을 구현함 |
