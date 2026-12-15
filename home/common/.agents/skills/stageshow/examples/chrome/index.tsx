import { useLayoutEffect, useRef, useState } from "react";

import { Icon, Prompt, Stage, Window } from "../../kit";
import type { WindowProps } from "../../kit";

import "./chrome.css";

// One native-size figure per option. The page reflows; the chrome does not
// shrink as part of a large sheet. All frame measurements come from Window.
const files = [
  { name: "Brief.pdf", size: "24 KB" },
  { name: "Notes.md", size: "4 KB" },
  { name: "Sketch.fig", size: "86 KB" },
  { name: "Assets.zip", size: "2 MB" },
];
function Content({ short = false }: { short?: boolean }) {
  return (
    <div className="wc-content" aria-label="Files">
      {files.slice(0, short ? 3 : 4).map((file, i) => (
        <div
          className="wc-file-row"
          key={file.name}
          data-selected={i === 0 || undefined}
        >
          <Icon name="file" size={14} />
          <span>{file.name}</span>
          <span className="wc-file-size">{file.size}</span>
        </div>
      ))}
    </div>
  );
}

function Tool() {
  return (
    <span className="wc-tools">
      <Icon name="search" size={14} />
      <Icon name="plus" size={14} />
    </span>
  );
}

function TallTool() {
  return (
    <span className="wc-tall-tool">
      <span className="wc-tall-tool__icon">
        <svg
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M2.5 6V4.5h5L9 6h8.5v10h-15ZM10 9v4M8 11h4" />
        </svg>
      </span>
      <span>New folder</span>
    </span>
  );
}

function Side() {
  return (
    <div className="wc-side">
      <span data-active>All files</span>
      <span>Shared</span>
      <span>Archive</span>
    </div>
  );
}

interface Specimen {
  id: string;
  title: string;
  note: string;
  props: WindowProps;
  cool?: boolean;
}
const specimens: Specimen[] = [
  {
    id: "glass",
    note: "Frosted frame and inset page.",
    props: { chrome: "glass", url: "files.example" },
    title: "Glass",
  },
  {
    id: "card",
    note: "Pale address field and a soft lifted edge.",
    props: { chrome: "card", url: "files.example" },
    title: "Card",
  },
  {
    id: "hairline",
    note: "A short bar with a fine separator.",
    props: {
      chrome: "hairline",
      url: <span className="wc-address">files.example</span>,
    },
    title: "Hairline",
  },
  {
    id: "terminal",
    note: "One dark surface, without a bar divider.",
    props: { chrome: "terminal", lights: "grey", title: "workspace — zsh" },
    title: "Terminal",
  },
  {
    id: "browser",
    note: "Native address bar.",
    props: { url: "files.example" },
    title: "Browser",
  },
  {
    id: "tabs",
    note: "Tabs and back/forward controls.",
    props: { nav: true, tabs: ["Files", "Docs"], url: "files.example" },
    title: "Browser with tabs",
  },
  {
    id: "app",
    note: "Title and controls in one bar.",
    props: { title: "Files", toolbar: <Tool /> },
    title: "App toolbar",
  },
  {
    id: "sidebar",
    note: "Lights in a full-height sidebar.",
    props: {
      sidebar: <Side />,
      sidebarWidth: 96,
      title: "Files",
      toolbar: <Tool />,
    },
    title: "Sidebar",
  },
  {
    cool: true,
    id: "large-lights",
    note: "The native 12px traffic lights.",
    props: { lightsSize: "large", title: "Files", toolbar: <Tool /> },
    title: "Larger lights",
  },
  {
    cool: true,
    id: "floating-sidebar",
    note: "An inset panel with nested corners.",
    props: {
      sidebar: <Side />,
      sidebarStyle: "floating",
      sidebarWidth: 96,
      title: "Files",
      toolbar: <Tool />,
    },
    title: "Floating sidebar",
  },
  {
    cool: true,
    id: "tall-toolbar",
    note: "A taller bar with inline controls and larger lights.",
    props: {
      barSize: "tall",
      lightsSize: "large",
      title: "Files",
      toolbar: <TallTool />,
    },
    title: "Tall toolbar",
  },
  {
    cool: true,
    id: "combined",
    note: "Floating sidebar, tall bar and larger lights.",
    props: {
      barSize: "tall",
      lightsSize: "large",
      sidebar: <Side />,
      sidebarStyle: "floating",
      sidebarWidth: 96,
      title: "Files",
      toolbar: <TallTool />,
    },
    title: "Combined",
  },
];

function Figure({ item }: { item: Specimen }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(288);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }
    const measure = () => {
      if (node.clientWidth) {
        setWidth(node.clientWidth);
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <figure className="wc-figure" data-specimen={item.id}>
      <div ref={ref} className="wc-picture">
        <Stage
          specimen
          width={width}
          height={224}
          greys={item.cool ? "cool" : undefined}
        >
          {() => (
            <div className="wc-ground" data-material={item.id}>
              <Window
                {...item.props}
                className="wc-window"
                style={{ height: 176, width: width - 32 }}
              >
                {item.id === "terminal" ? (
                  <div className="wc-terminal">
                    <Prompt>pwd</Prompt>
                    <span>/workspace</span>
                  </div>
                ) : (
                  <Content short={Boolean(item.props.tabs)} />
                )}
              </Window>
            </div>
          )}
        </Stage>
      </div>
      <figcaption>
        <strong>{item.title}</strong>
        <span>{item.note}</span>
      </figcaption>
    </figure>
  );
}

export default function Chrome() {
  return (
    <div className="wc-gallery">
      {specimens.map((item) => (
        <Figure key={item.id} item={item} />
      ))}
    </div>
  );
}
