# Decap CMS 설치 가이드

## 🎯 개요

이 프로젝트는 **Decap CMS**를 사용하여 워드프레스처럼 쉽게 콘텐츠를 관리할 수 있습니다.

- ✅ 한국어 UI 지원
- ✅ Vercel 배포 가능
- ✅ 백엔드 서버 불필요
- ✅ GitHub 로그인으로 즉시 사용

---

## 📋 사전 준비

1. GitHub 계정
2. Vercel 계정 (무료)
3. 이 저장소에 대한 쓰기 권한

---

## 🔧 1단계: GitHub OAuth 앱 생성

### 1-1. GitHub 설정 페이지 접속
https://github.com/settings/developers

### 1-2. "New OAuth App" 클릭

### 1-3. 앱 정보 입력

```
Application name: 코알라코딩 CMS (또는 원하는 이름)
Homepage URL: https://coalacoding.com
Authorization callback URL: https://coalacoding.com/api/oauth/callback
```

⚠️ **중요**: Callback URL이 정확해야 합니다!
- 로컬 개발: `http://localhost:4321/api/oauth/callback`
- 프로덕션: `https://coalacoding.com/api/oauth/callback`

### 1-4. "Register application" 클릭

### 1-5. Client ID와 Client Secret 복사
- **Client ID**: 화면에 표시됨
- **Client Secret**: "Generate a new client secret" 클릭 후 복사

⚠️ **주의**: Client Secret는 한 번만 표시되므로 반드시 저장하세요!

---

## 🔑 2단계: 환경 변수 설정

### 2-1. `.env` 파일 생성

프로젝트 루트에 `.env` 파일을 생성하고 아래 내용을 입력:

```env
OAUTH_GITHUB_CLIENT_ID=your_client_id_here
OAUTH_GITHUB_CLIENT_SECRET=your_client_secret_here
```

### 2-2. Vercel 환경 변수 설정

1. Vercel 대시보드 접속: https://vercel.com/dashboard
2. 프로젝트 선택
3. Settings > Environment Variables
4. 다음 변수 추가:
   - `OAUTH_GITHUB_CLIENT_ID` = (복사한 Client ID)
   - `OAUTH_GITHUB_CLIENT_SECRET` = (복사한 Client Secret)
5. **All Environments** 선택 (Production, Preview, Development)
6. "Save" 클릭

---

## 🚀 3단계: 배포

### 3-1. 변경사항 커밋 및 푸시

```bash
git add .
git commit -m "Add Decap CMS with Korean support"
git push origin main
```

### 3-2. Vercel 자동 배포 대기
- Vercel이 자동으로 배포를 시작합니다
- 약 1-2분 소요

---

## ✅ 4단계: CMS 접속

### 4-1. 관리자 페이지 접속

```
https://coalacoding.com/admin
```

또는 로컬 개발:
```
http://localhost:4321/admin
```

### 4-2. "GitHub로 로그인" 클릭

### 4-3. GitHub 권한 승인

### 4-4. 완료!
이제 한국어로 콘텐츠를 작성하고 관리할 수 있습니다.

---

## 📚 사용 방법

### 콘텐츠 작성

1. `/admin` 페이지 접속
2. 왼쪽 메뉴에서 카테고리 선택:
   - 파이썬 기초
   - 파이썬 프로젝트
   - HTML 강의
   - AI 강의
3. "새 항목" 클릭
4. 제목, 설명, 본문 작성
5. "저장" 클릭

### 콘텐츠 수정

1. 왼쪽 메뉴에서 카테고리 선택
2. 수정할 항목 클릭
3. 내용 수정
4. "저장" 클릭

### 이미지 업로드

1. 본문 작성 중 이미지 아이콘 클릭
2. 이미지 파일 선택
3. 자동으로 `public/assets/imgs`에 업로드됨

---

## 🔍 문제 해결

### "Unable to access login" 에러

**원인**: GitHub OAuth 설정 문제

**해결 방법**:
1. GitHub OAuth 앱의 Callback URL 확인
2. Vercel 환경 변수 확인
3. 브라우저 캐시 삭제 및 재시도

### "Error loading config.yml" 에러

**원인**: CMS 설정 파일을 찾을 수 없음

**해결 방법**:
1. `public/admin/config.yml` 파일 존재 확인
2. Vercel 재배포

### "OAuth error: Redirect URI mismatch"

**원인**: Callback URL 불일치

**해결 방법**:
1. GitHub OAuth 앱 설정에서 Callback URL 확인:
   ```
   프로덕션: https://coalacoding.com/api/oauth/callback
   로컬: http://localhost:4321/api/oauth/callback
   ```
2. 정확히 일치하는지 확인 (https vs http, 슬래시 등)

### GitHub 로그인 후 아무 반응이 없음

**원인**: 환경 변수 미설정

**해결 방법**:
1. Vercel 환경 변수 확인
2. 모든 환경(Production, Preview, Development)에 설정되었는지 확인
3. Vercel 재배포

---

## 🛠️ 로컬 개발

### 1. OAuth 앱 추가 생성 (로컬 전용)

로컬 개발용으로 별도의 OAuth 앱을 만드는 것을 추천합니다:

```
Application name: 코알라코딩 CMS (Local)
Homepage URL: http://localhost:4321
Authorization callback URL: http://localhost:4321/api/oauth/callback
```

### 2. `.env` 파일 업데이트

```env
OAUTH_GITHUB_CLIENT_ID=local_client_id
OAUTH_GITHUB_CLIENT_SECRET=local_client_secret
```

### 3. 개발 서버 실행

```bash
npm run dev
```

### 4. 접속

```
http://localhost:4321/admin
```

---

## 📖 추가 정보

### 지원되는 컬렉션

- **파이썬 기초**: `src/content/docs/code/python/basic`
- **파이썬 프로젝트**: `src/content/docs/code/python/projects`
- **HTML 강의**: `src/content/docs/code/html`
- **AI 강의**: `src/content/docs/code/ai`

### 파일 구조

```
/home/user/docs/
├── public/
│   └── admin/
│       ├── index.html          # CMS 관리자 페이지
│       └── config.yml          # CMS 설정 파일
├── src/
│   └── pages/
│       └── api/
│           ├── oauth.ts        # GitHub 로그인
│           └── oauth/
│               └── callback.ts # OAuth 콜백
└── .env                        # 환경 변수 (git 제외)
```

### 보안

- `.env` 파일은 절대 Git에 커밋하지 마세요 (`.gitignore`에 포함됨)
- Client Secret는 안전하게 보관하세요
- Vercel 환경 변수를 사용하여 프로덕션 배포

---

## 🎉 완료!

이제 워드프레스처럼 쉽게 콘텐츠를 관리할 수 있습니다!

질문이나 문제가 있으면 GitHub Issues에 등록해주세요.
