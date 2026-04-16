/**
 * Notion에서 마이그레이션된 MDX 파일의 파싱 오류를 자동 수정하는 스크립트
 * 코드 펜스 밖에 있는 HTML 태그, JSX 표현식 등을 이스케이프 처리한다.
 */
const fs = require('fs');
const path = require('path');
const glob = require('glob');

const files = glob.sync('src/content/posts/**/notion/**/*.mdx');
let totalFixes = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf-8');
  const original = content;

  // Split content into code-fence blocks and non-code blocks
  // We only modify non-code blocks
  const segments = [];
  let lastIndex = 0;
  const fenceRegex = /^(`{3,})[^\n]*\n[\s\S]*?^\1\s*$/gm;
  let match;

  while ((match = fenceRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: content.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'code', content: match[0] });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < content.length) {
    segments.push({ type: 'text', content: content.slice(lastIndex) });
  }

  for (let i = 0; i < segments.length; i++) {
    if (segments[i].type === 'code') continue;

    let text = segments[i].content;

    // 1. Escape bare HTML tags in table cells: | <tag> | → | `<tag>` |
    text = text.replace(/\|\s*(<[a-z][a-z0-9.-]*(?:\s[^|]*?)?>)\s*\|/gi, (m, tag) => {
      // Skip already backtick-wrapped
      if (m.includes('`')) return m;
      return m.replace(tag, '`' + tag + '`');
    });

    // 2. Escape bare HTML self-closing tags in text: <tag/> or <Tag .../>
    // But skip known MDX components (Notice, Tabs, Tab, Accordion, Button, Youtube, Video, Badge, Grid, Steps, Link, LinkButton, REST)
    const mdxComponents = /^(Notice|Tabs|Tab|Accordion|Button|Youtube|Video|Badge|Grid|Steps|Link|LinkButton|REST|Notice)$/;

    // 3. Escape < that starts a tag-like pattern in non-code text (outside backticks)
    // Process line by line to handle inline backticks
    text = text.split('\n').map(line => {
      // Skip lines that are MDX component usage
      if (/^\s*<[A-Z]/.test(line)) return line;
      // Skip lines that are just HTML-like (headers in frontmatter etc)

      // For each line, find segments outside backticks
      let result = '';
      let inBacktick = false;
      let j = 0;
      while (j < line.length) {
        if (line[j] === '`') {
          inBacktick = !inBacktick;
          result += line[j];
          j++;
          continue;
        }
        if (!inBacktick && line[j] === '<') {
          // Check if this looks like an HTML tag (not a comparison operator)
          const rest = line.slice(j);
          const tagMatch = rest.match(/^<([a-zA-Z][a-zA-Z0-9.-]*)/);
          if (tagMatch) {
            const tagName = tagMatch[1];
            // Skip MDX components
            if (mdxComponents.test(tagName)) {
              result += line[j];
              j++;
              continue;
            }
            // Check if it's inside a table cell
            const isTable = line.trimStart().startsWith('|');
            if (isTable) {
              // Already handled above, but double check
              result += '\\<';
              j++;
              continue;
            }
            // In regular text, wrap with backticks if it's a complete tag
            const fullTagMatch = rest.match(/^(<[a-zA-Z][a-zA-Z0-9.-]*(?:\s[^>]*)?>)/);
            if (fullTagMatch) {
              // Check if the tag is part of a JSX-like expression (e.g., <Fruit .../>)
              result += '`' + fullTagMatch[1] + '`';
              j += fullTagMatch[1].length;
              continue;
            }
          }
          // Bare < used as less-than: escape it
          const ltMatch = rest.match(/^<([A-Za-z])/);
          if (ltMatch && !rest.match(/^<[A-Z][a-z]/)) {
            // lowercase tag-like but not a real tag context
            result += '\\<';
            j++;
            continue;
          }
        }
        result += line[j];
        j++;
      }
      return result;
    }).join('\n');

    // 4. Escape unescaped { } outside backticks and code blocks (in text/tables)
    // This is tricky - only do it for obvious cases in tables
    text = text.split('\n').map(line => {
      if (!line.trimStart().startsWith('|')) return line;
      // In table lines, escape { } that are not inside backticks and not already escaped
      let result = '';
      let inBt = false;
      for (let k = 0; k < line.length; k++) {
        if (line[k] === '`') { inBt = !inBt; result += line[k]; continue; }
        if (!inBt && line[k] === '{' && line[k-1] !== '\\') {
          result += '\\{';
          continue;
        }
        if (!inBt && line[k] === '}' && line[k-1] !== '\\') {
          result += '\\}';
          continue;
        }
        result += line[k];
      }
      return result;
    }).join('\n');

    segments[i].content = text;
  }

  const newContent = segments.map(s => s.content).join('');
  if (newContent !== original) {
    fs.writeFileSync(file, newContent);
    totalFixes++;
    console.log('Fixed:', file);
  }
}

console.log('\nTotal files fixed:', totalFixes);
