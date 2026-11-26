# Project Agents Guide

- **프로젝트**: 웹 기반 다마고치 육성 게임 '티니핑 키우기'
- **기술 스택**: 순수 HTML5, CSS3, Vanilla JavaScript (빌드 도구 없음, GitHub Pages 정적 호스팅 대상)
- **구조**:
  - `index.html`: 메인 레이아웃 및 모달 구조
  - `style.css`: 파스텔 톤 다마고치 UI 및 애니메이션
  - `js/data.js`: 캐릭터/간식/테마 데이터 및 커스텀 이미지 fallback SVG 렌더러
  - `js/sound.js`: Web Audio API 기반 효과음
  - `js/game.js`: 육성 루프, 상태 저장(`localStorage`), 미니게임 로직
  - `assets/images/`: 사용자 커스텀 PNG 이미지 배치 폴더
