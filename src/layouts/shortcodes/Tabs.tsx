import { marked } from "marked";
import React, { useEffect, useRef, useState } from "react";

const Tabs = ({ children }: { children: React.ReactElement }) => {
  const [active, setActive] = useState<number>(0);
  const [defaultFocus, setDefaultFocus] = useState<boolean>(false);
  const [parsedContent, setParsedContent] = useState<Record<number, string>>({});
  const containerRef = useRef<HTMLDivElement>(null);

  const tabRefs: React.RefObject<HTMLElement[]> = useRef([]);

  const tabLinks = Array.from(
    (children.props as any).value.matchAll(
      /<section\s+data-name="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g,
    ),
    (match: RegExpMatchArray) => ({ name: match[1], children: match[2] }),
  );

  useEffect(() => {
    if (defaultFocus) {
      //@ts-ignore
      tabRefs.current[active]?.focus();
    } else {
      setDefaultFocus(true);
    }
  }, [active]);

  // Lazy parse: only parse active tab
  useEffect(() => {
    if (tabLinks[active] && !parsedContent[active]) {
      setParsedContent(prev => ({
        ...prev,
        [active]: marked.parse(tabLinks[active].children)
      }));
    }
  }, [active, tabLinks, parsedContent]);

  const handleKeyDown = (
    event: React.KeyboardEvent<EventTarget>,
    index: number,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      setActive(index);
    } else if (event.key === "ArrowRight") {
      setActive((active + 1) % tabLinks.length);
    } else if (event.key === "ArrowLeft") {
      setActive((active - 1 + tabLinks.length) % tabLinks.length);
    }
  };

  return (
    <div className="tab mb-[2rem]" ref={containerRef}>
      <ul className="tab-nav">
        {tabLinks.map(
          (item: { name: string; children: string }, index: number) => (
            <li
              key={index}
              className={`tab-nav-item ${index === active && "tab-nav-item-active"}`}
              role="tab"
              tabIndex={index === active ? 0 : -1}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onClick={() => setActive(index)}
              //@ts-ignore
              ref={(ref) => (tabRefs.current[index] = ref)}
            >
              {item.name}
            </li>
          ),
        )}
      </ul>
      {tabLinks.map((item: { name: string; children: string }, i: number) => (
        <div
          className={active === i ? "tab-content block px-5" : "hidden"}
          key={i}
          dangerouslySetInnerHTML={{
            __html: parsedContent[i] || "",
          }}
        />
      ))}
    </div>
  );
};

export default Tabs;
