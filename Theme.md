# Astroplate 테마 설정 가이드

이 문서는 Astroplate 테마의 설정 및 커스터마이징 방법을 설명합니다.

## 📁 설정 파일 위치

테마 설정 파일들은 `src/config/` 디렉토리에 위치합니다:

- **config.json** - 사이트 기본 설정 (제목, URL, 기능 활성화 등)
- **theme.json** - 색상 및 폰트 설정

---

## ⚙️ config.json 설정

### 1. 사이트 정보 (site)

```json
"site": {
  "title": "Astroplate",           // 사이트 제목
  "base_url": "https://...",       // 기본 URL (배포시 필요)
  "base_path": "/",                // 기본 경로
  "trailing_slash": false,         // URL 뒤에 슬래시 추가
  "favicon": "/images/favicon.png",// 파비콘 경로
  "logo": "/images/logo.png",      // 로고 이미지
  "logo_darkmode": "/images/logo-darkmode.png", // 다크모드 로고
  "logo_width": "150",             // 로고 너비
  "logo_height": "30",             // 로고 높이
  "logo_text": "Astroplate"        // 로고 텍스트
}
```

### 2. 사이트 기능 설정 (settings)

```json
"settings": {
  "search": true,              // 검색 기능 활성화
  "sticky_header": true,       // 고정 헤더 활성화
  "theme_switcher": true,      // 다크모드 토글 활성화
  "default_theme": "system",   // 기본 테마 (light/dark/system)
  "pagination": 2,             // 한 페이지에 표시할 게시물 수
  "summary_length": 200,       // 요약 길이
  "blog_folder": "blog"        // 블로그 폴더명
}
```

### 3. 공지사항 배너 (announcement)

```json
"announcement": {
  "enable": false,             // 공지사항 활성화
  "content": "...",            // 공지사항 내용 (HTML 지원)
  "expire_days": 7             // 공지사항 유효 기간 (일)
}
```

### 4. 네비게이션 버튼 (navigation_button)

```json
"navigation_button": {
  "enable": true,              // 상단 버튼 활성화
  "label": "Github",           // 버튼 텍스트
  "link": "https://..."        // 버튼 링크
}
```

### 5. Google Tag Manager (google_tag_manager)

```json
"google_tag_manager": {
  "enable": false,             // GTM 활성화
  "gtm_id": "GTM-XXXXXX"      // GTM ID
}
```

### 6. 메타데이터 (metadata)

```json
"metadata": {
  "meta_author": "zeon.studio",           // 저자명
  "meta_image": "/images/og-image.png",   // SNS 공유 이미지
  "meta_description": "설명"              // SEO 설명
}
```

---

## 🎨 theme.json 설정

### 1. 색상 설정 (colors)

#### 라이트모드 (default)

```json
"colors": {
  "default": {
    "theme_color": {
      "primary": "#121212",    // 주 색상
      "body": "#fff",          // 배경색
      "border": "#eaeaea",     // 테두리 색
      "light": "#f6f6f6",      // 밝은 색
      "dark": "#040404"        // 어두운 색
    },
    "text_color": {
      "text": "#444444",       // 기본 텍스트 색
      "text_dark": "#040404",  // 진한 텍스트 색
      "text_light": "#717171"  // 밝은 텍스트 색
    }
  }
}
```

#### 다크모드 (darkmode)

```json
"colors": {
  "darkmode": {
    "theme_color": {
      "primary": "#fff",       // 주 색상
      "body": "#1c1c1c",       // 배경색
      "border": "#3E3E3E",     // 테두리 색
      "light": "#222222",      // 밝은 색
      "dark": "#fff"           // 어두운 색
    },
    "text_color": {
      "text": "#B4AFB6",       // 기본 텍스트 색
      "text_dark": "#fff",     // 진한 텍스트 색
      "text_light": "#B4AFB6"  // 밝은 텍스트 색
    }
  }
}
```

### 2. 폰트 설정 (fonts)

```json
"fonts": {
  "font_family": {
    "primary": "Heebo:wght@400;600",    // 주 폰트 (Google Fonts)
    "primary_type": "sans-serif",       // 주 폰트 타입
    "secondary": "Signika:wght@500;700",// 보조 폰트
    "secondary_type": "sans-serif"      // 보조 폰트 타입
  },
  "font_size": {
    "base": "16",              // 기본 폰트 크기 (px)
    "scale": "1.2"             // 폰트 크기 스케일 비율
  }
}
```

---

## 🎯 커스터마이징 예제

### 예제 1: 사이트 제목과 URL 변경

```json
// src/config/config.json
{
  "site": {
    "title": "내 블로그",
    "base_url": "https://myblog.com",
    "logo_text": "MB"
  }
}
```

### 예제 2: 주 색상 변경 (라이트모드)

```json
// src/config/theme.json
{
  "colors": {
    "default": {
      "theme_color": {
        "primary": "#FF6B6B"  // 빨간색으로 변경
      }
    }
  }
}
```

### 예제 3: 다크모드 기본 설정

```json
// src/config/config.json
{
  "settings": {
    "default_theme": "dark"  // 다크모드를 기본으로 설정
  }
}
```

### 예제 4: 폰트 변경 (Google Fonts)

```json
// src/config/theme.json
{
  "fonts": {
    "font_family": {
      "primary": "Noto+Sans+KR:wght@400;700",  // 한글 폰트로 변경
      "secondary": "Playfair+Display:wght@700"
    }
  }
}
```

---

## 📝 색상 코드 찾기

### 추천 사이트:
- **Google Material Design Colors**: https://material.io/design/color/
- **Tailwind CSS Colors**: https://tailwindcss.com/docs/customizing-colors
- **Color Picker**: https://htmlcolorcodes.com/

### 색상 형식:
- Hex: `#FF6B6B`
- RGB: `rgb(255, 107, 107)`
- Named: `red`, `blue` 등 (일반적으로 Hex 권장)

---

## 🔤 Google Fonts 사용법

Google Fonts에서 폰트를 선택하면:

```
폰트명:wght@가중치1;가중치2
```

### 예:
- `Roboto:wght@400;700` - 일반, 굵음
- `Poppins:wght@300;400;600` - 가늘게, 일반, 굵음
- `Noto+Sans+KR:wght@400;700` - 한글 폰트

**참고**: 공백은 `+`로 표시합니다.

---

## 🚀 설정 적용

설정 변경 후:

1. 개발 서버 재시작
   ```bash
   npm run dev
   ```

2. 혹은 빌드
   ```bash
   npm run build
   ```

---

## ❓ 자주 묻는 질문

**Q: 색상이 적용되지 않는데?**
- 개발 서버를 재시작해보세요.
- `src/styles/main.css`의 CSS 변수를 확인하세요.

**Q: 폰트가 로드되지 않으면?**
- Google Fonts 공식 사이트에서 정확한 폰트명을 복사해 사용하세요.
- 인터넷 연결을 확인하세요.

**Q: 다크모드와 라이트모드를 다르게 설정하려면?**
- `theme.json`의 `default`와 `darkmode` 섹션을 각각 수정하세요.

---

**마지막 수정**: 2026-02-16
https://github.com/zeon-studio/astroplate