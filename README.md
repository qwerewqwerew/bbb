# Coalacoding

**coalacoding.com** - Astro 기반의 기술 문서 및 블로그 사이트

## 📚 프로젝트 소개

Coalacoding은 웹 개발, AI, CSS, HTML, JavaScript, Python, React, UI 등 다양한 기술 분야의 콘텐츠를 제공합니다.

- **프레임워크**: Astro (정적 사이트 생성)
- **스타일링**: Tailwind CSS
- **컨텐츠**: MDX 형식의 마크다운 문서
- **테마**: 커스텀 테마 시스템 (라이트/다크 모드)

## 🚀 빠른 시작

### 설치 및 개발

```bash
# 의존성 설치
npm install

# 개발 서버 시작 (테마 감시 모드 포함)
npm run dev

# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

### 코드 품질 & 포맷팅

```bash
# TypeScript 타입 체크
npm run check

# Prettier로 코드 포맷팅
npm run format

# 라우트 목록 확인
npm run list-routes
```

## 📝 마크다운 작성 가이드

### VSCode 스니펫 사용

`.vscode/coalacoding-elements.code-snippets`에 30개 이상의 편리한 스니펫이 준비되어 있습니다.

#### 사용 방법

VSCode에서 다음과 같이 스니펫을 빠르게 입력할 수 있습니다:

```
h1 → # Heading
h2 → ## Heading
h3 → ### Heading
```

#### 주요 스니펫 목록

**기본 요소:**
- `h1`-`h6`: Heading 1-6
- `para`: 단락
- `bold`, `italic`, `underline`: 강조 스타일
- `link`, `linkt`: 링크 (일반/제목 포함)

**리스트:**
- `ol`: 순번 있는 목록
- `ul`: 순번 없는 목록

**코드:**
- `codehtml`: HTML 코드 블록
- `codecss`: CSS 코드 블록
- `codejs`: JavaScript 코드 블록
- `code`: 일반 코드 블록

**컴포넌트:**
- `button`: Button 컴포넌트
- `quote`: 인용문
- `table`: Markdown 테이블
- `noticenote`, `noticetip`, `noticeinfo`, `noticewarning`: Notice 컴포넌트
- `accordion`: Accordion 컴포넌트
- `tabs`: Tab 컴포넌트
- `img`: 이미지
- `youtube`: YouTube 비디오
- `video`: 커스텀 비디오
- `hr`: 수평선

### 스니펫 예제

**Button 컴포넌트:**
```
버튼을 입력하려면 "button"을 입력하고 탭 키를 누릅니다.
→ <Button label="Label" link="#" style="solid" />
```

**Notice 컴포넌트:**
```
"noticenote"를 입력하고 탭 키를 누릅니다.
→ <Notice type="note">This is a note.</Notice>
```

**코드 블록:**
```
"codecss"를 입력하고 탭 키를 누릅니다.
→ ```css
   .selector { property: value; }
   ```
```

## 📂 프로젝트 구조

```
src/
├── content/          # 콘텐츠 컬렉션
│   ├── posts/       # 모든 포스트 (ai, css, html, js, python, react, ui, blog)
│   └── pages/       # 일반 페이지 (elements.mdx 등)
├── layouts/         # 레이아웃 & 컴포넌트
│   ├── components/  # 공통 컴포넌트
│   ├── shortcodes/  # MDX 단축코드
│   └── Base.astro   # 루트 레이아웃
├── pages/           # 페이지 라우트
│   └── content/[...slug].astro  # 동적 콘텐츠 라우팅
└── styles/          # CSS 파일
    ├── main.css             # 메인 스타일시트
    ├── components.css       # 컴포넌트 스타일
    └── generated-theme.css  # 생성된 테마 변수

config/
├── menu.json       # 네비게이션 메뉴
├── config.json     # 사이트 메타데이터
└── theme.json      # 디자인 토큰 (색상, 폰트, 크기)

scripts/
├── themeGenerator.js   # theme.json에서 CSS 변수 생성
└── cleanFrontmatter.js # 프론트메타 정리 유틸리티
```

## 📋 프론트메타 (Frontmatter)

모든 MDX/MD 파일의 프론트메타는 **title만 유지**합니다:

```yaml
---
title: 페이지 제목
---
```

> **참고**: 이전 버전에서 사용하던 `category`, `description`, `order`, `sidebar` 등의 필드는 더 이상 사용되지 않습니다.

## 🔧 주요 기술

- **Astro**: 정적 사이트 생성기
- **MDX**: React 컴포넌트를 마크다운에 포함
- **Tailwind CSS**: 유틸리티 기반 CSS 프레임워크
- **TypeScript**: 타입 안정성

## 📖 추가 정보


- 아키텍처 및 핵심 개념
- TypeScript 경로 별칭
- 단축코드(Shortcode) 컴포넌트
- CSS 캐스케이드 및 코드 스타일링
- 일반적인 디버깅 팁

## 📄 라이선스

MIT License

https://github.com/zeon-studio/astroplate

https://astroplate.netlify.app/elements/