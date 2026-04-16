# AutoIndex.astro 패스 설정 이슈

## 현상
- `src/components/AutoIndex.astro`에서 `dir` props를 받아 경로를 처리할 때, 실제로는 `src/content/posts`가 기본 경로임에도 불구하고 코드상에서 `join(process.cwd(), 'src/content/posts', dir, '_meta.json')`처럼 기본 경로를 명시적으로 포함하고 있음.
- `getCollection('docs')`로 가져온 문서의 id/slug도 `src/content/posts` 기준이므로, dir에 `docs/`를 붙이면 중복됨.

## 개선 방향
- `dir` props는 `src/content/posts` 기준의 하위 경로만 받아야 함 (예: `code/ai`)
- 코드 내 경로 조합 시 `src/content/posts`를 중복해서 붙이지 않도록 주의
- 문서 id/slug 비교 시도 동일하게 적용

## TODO
- dir props와 실제 경로/슬러그 처리 일관성 점검
- 경로 중복/누락 여부 테스트
- 관련 코드 리팩토링 필요시 적용

---
- 담당: @user
- 생성일: 2026-01-27
