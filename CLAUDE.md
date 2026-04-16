# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

이 저장소는 초보자 대상 IT 교육 교안을 MDX로 작성하는 블로그 콘텐츠 저장소다.

## 교안 작성 규칙

[당신은 IT교육 운영 전문가 이다. 초보자 대상으로 높은 성취도를 얻을수 있는 프로그램을 구성해야 한다.]

1. 불필요한 css 작성 금지
2. 한다.이다 와 같은 평어체 사용
3. 식별자명은 짧게 할것
4. 요청하지 않은 디자인 넣지 말것
5. mdx로 생성할것
6. 코드 예시는 escape 처리할 것
7. 코드에 대한 설명을 초보자가 이해하기 쉽게 작성할것
8. 예문 코드의 줄번호마다 간단히 설명을 넣을것
10. 초보자가 흥미를 가질수 있는 소재로 예제를 구성할것
11. 초보자에게 학습효과가 높은 단계별 모듈식 체계의 시스템으로 교육 프로그램을 구성할것
12. [소요 시간, 대상, 학습목표]는 내용에 넣지 말것
13. 입문자도 충분히 이해할수 있도록 촘촘한 단계로 나누어 구성해야 한다.
14. WRITING-GUIDE.md 의 서식을 사용할것
15. h1은 페이지에 단 한개만 사용할것

## MDX 파일 구조

모든 MDX 파일은 다음 frontmatter로 시작한다:

```
---
title: "번호. 제목"
description: "설명"
draft: false
tags:
  - 태그1
  - 태그2
---
```

## 사용 가능한 MDX 컴포넌트

**Notice** — 한 줄 텍스트는 인라인, 리스트/단락은 빈 줄 추가

```mdx
<Notice type="note">한 줄 내용</Notice>
<Notice type="tip">한 줄 내용</Notice>
<Notice type="info">한 줄 내용</Notice>
<Notice type="warning">한 줄 내용</Notice>

<Notice type="warning">

- 리스트 항목
- 리스트 항목

</Notice>
```

**Button**

```mdx
<Button label="버튼명" link="#" style="solid" />
<Button label="버튼명" link="#" style="outline" />
```

**Tabs / Tab** — `<Tabs>` 뒤, `<Tab>` 사이, `</Tabs>` 앞에 빈 줄 필수

```mdx
<Tabs client:load>

<Tab name="탭1">

내용

</Tab>

<Tab name="탭2">

내용

</Tab>

</Tabs>
```

**Accordion** — 여는 태그 뒤, 닫는 태그 앞에 빈 줄 필수

```mdx
<Accordion client:load title="제목">

내용

</Accordion>
```

**미디어**

```mdx
<Youtube client:load id="유튜브ID" title="제목" />
<Video width="100%" src="동영상URL" />

<Badge>라벨</Badge>

<Grid cols={2}>
  <div>왼쪽</div>
  <div>오른쪽</div>
</Grid>

<Steps>
  <li>1단계</li>
  <li>2단계</li>
</Steps>

<Link href="https://...">외부 링크</Link>
<LinkButton href="https://...">강조 링크</LinkButton>

<REST method="GET" endpoint="/api/users">설명</REST>
<REST method="POST" endpoint="/api/login">설명</REST>
```

## MDX 이스케이프 규칙 (빌드 오류 방지)

MDX는 `{}`를 JSX 표현식으로 파싱한다. **이스케이프 필수 위치:**
- 마크다운 테이블 셀 안 (인라인 백틱 안이라도 필요)
- 일반 텍스트, 인용문(`>`), `<Notice>` 등 컴포넌트 안

```mdx
❌ | `disabled={loading}` |
✅ | `disabled=\{loading\}` |
```

**이스케이프 불필요:** 코드 펜스(` ``` `) 블록 내부

HTML 태그 속성값은 반드시 따옴표로 감싸야 한다: `target="_blank"`

## 코드 블록 형식

```
```언어 title="파일명.확장자"
코드
` ``
```
bash, cmd 는 언어,title 작성금지

