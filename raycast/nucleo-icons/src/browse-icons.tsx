import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  Action,
  ActionPanel,
  Clipboard,
  Detail,
  environment,
  getPreferenceValues,
  Grid,
  Icon,
  showHUD,
  showToast,
  Toast,
} from "@raycast/api";
import { useCachedState, usePromise } from "@raycast/utils";
import { type ReactElement, useMemo, useState } from "react";
import {
  installedFamilies,
  loadFamilies,
  type NucleoIcon,
  parseQuery,
  resolveRoot,
  searchIcons,
  toPreviewUri,
  toSvg,
} from "./catalog";

type Preferences = {
  nucleoRoot?: string;
  primaryAction?: "copy-svg" | "paste-svg" | "copy-component" | "copy-file";
  columns?: string;
};

const ALL = "all";
const PAGE_SIZE = 96;
const PREVIEW = { light: "#1f1f1f", dark: "#f2f2f2" };
const FILL_ORDER = ["outline", "outline-duo", "glyph", "glyph-duo", "colored"];

type Filter = { family: string; fill: string };

const encodeFilter = ({ family, fill }: Filter) => `${family}|${fill}`;
function decodeFilter(value: string): Filter {
  const [family = ALL, fill = ALL] = value.split("|");
  return { family, fill };
}

const ACRONYMS = new Set(["ui", "svg", "usb", "ai", "id", "ok", "tv", "pc"]);

/** `drag-down-2f` → `Drag Down 2f`, `ui` → `UI`. */
export function humanize(value: string): string {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) =>
      ACRONYMS.has(word)
        ? word.toUpperCase()
        : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");
}

/** Display name for a Nucleo fill; `glyph` reads as "Filled" in the UI. */
function fillName(fill: string): string {
  return humanize(fill.replace(/^glyph/, "filled"));
}

function sortFills(fills: Iterable<string>): string[] {
  const rank = (fill: string) => {
    const index = FILL_ORDER.indexOf(fill);
    return index === -1 ? FILL_ORDER.length : index;
  };
  return [...fills]
    .filter(Boolean)
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

export default function BrowseIcons() {
  const preferences = getPreferenceValues<Preferences>();
  const root = resolveRoot(preferences.nucleoRoot);
  const families = useMemo(() => installedFamilies(root), [root]);

  const [filterValue, setFilterValue] = useCachedState(
    "filter",
    encodeFilter({ family: ALL, fill: ALL }),
  );
  // Remember each family's styles so the dropdown is complete before icons finish loading.
  const [fillsByFamily, setFillsByFamily] = useCachedState<
    Record<string, string[]>
  >("fills-by-family", {});
  const [searchText, setSearchText] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const filter = decodeFilter(filterValue);

  const { data: icons = [], isLoading } = usePromise(
    loadFamilies,
    [root, families],
    {
      onData: (loaded) => {
        const fills: Record<string, Set<string>> = {};
        for (const icon of loaded) {
          (fills[icon.family] ??= new Set()).add(icon.fill);
        }
        setFillsByFamily(
          Object.fromEntries(
            Object.entries(fills).map(([family, set]) => [
              family,
              sortFills(set),
            ]),
          ),
        );
      },
      onError: (error) => {
        void showToast({
          style: Toast.Style.Failure,
          title: "Could not load Nucleo icons",
          message: error.message,
        });
      },
    },
  );

  const results = useMemo(() => {
    const query = parseQuery(searchText, families);
    if (filter.family !== ALL) query.family = filter.family;
    if (filter.fill !== ALL) query.fill = filter.fill;
    return searchIcons(icons, query);
  }, [icons, searchText, families, filter.family, filter.fill]);
  const visible = results.slice(0, limit);
  const allFills = sortFills(new Set(Object.values(fillsByFamily).flat()));

  if (families.length === 0) {
    return (
      <Grid>
        <Grid.EmptyView
          icon={Icon.ExclamationMark}
          title="No Nucleo install found"
          description={`Expected manifest.json and {family}/icons.json under ${root}. Change the root in extension preferences.`}
        />
      </Grid>
    );
  }

  return (
    <Grid
      columns={Number(preferences.columns ?? 8)}
      inset={Grid.Inset.Large}
      isLoading={isLoading}
      filtering={false}
      throttle
      searchBarPlaceholder="Search icons"
      onSearchTextChange={(text) => {
        setSearchText(text);
        setLimit(PAGE_SIZE);
      }}
      pagination={{
        pageSize: PAGE_SIZE,
        hasMore: results.length > limit,
        onLoadMore: () => setLimit((current) => current + PAGE_SIZE),
      }}
      searchBarAccessory={
        <Grid.Dropdown
          tooltip="Family and Style"
          value={filterValue}
          onChange={(value) => {
            setFilterValue(value);
            setLimit(PAGE_SIZE);
          }}
        >
          <Grid.Dropdown.Section title="All Families">
            <Grid.Dropdown.Item
              title="All Icons"
              value={encodeFilter({ family: ALL, fill: ALL })}
            />
            {allFills.map((fill) => (
              <Grid.Dropdown.Item
                key={fill}
                title={`All ${fillName(fill)}`}
                value={encodeFilter({ family: ALL, fill })}
              />
            ))}
          </Grid.Dropdown.Section>
          {families.map((family) => {
            const fills = fillsByFamily[family] ?? [];
            return (
              <Grid.Dropdown.Section key={family} title={humanize(family)}>
                <Grid.Dropdown.Item
                  title={humanize(family)}
                  value={encodeFilter({ family, fill: ALL })}
                />
                {fills.length > 1 &&
                  fills.map((fill) => (
                    <Grid.Dropdown.Item
                      key={fill}
                      title={`${humanize(family)} ${fillName(fill)}`}
                      value={encodeFilter({ family, fill })}
                    />
                  ))}
              </Grid.Dropdown.Section>
            );
          })}
        </Grid.Dropdown>
      }
    >
      {!isLoading && (
        <Grid.EmptyView
          icon={Icon.MagnifyingGlass}
          title="No icons match"
          description="Try a tag or another style."
        />
      )}
      <Grid.Section title={`${results.length.toLocaleString()} icons`}>
        {visible.map((icon) => (
          <IconItem
            key={icon.key}
            icon={icon}
            root={root}
            showFamily={filter.family === ALL}
            showFill={filter.fill === ALL}
            primaryAction={preferences.primaryAction ?? "copy-svg"}
          />
        ))}
      </Grid.Section>
    </Grid>
  );
}

function IconItem(props: {
  icon: NucleoIcon;
  root: string;
  showFamily: boolean;
  showFill: boolean;
  primaryAction: NonNullable<Preferences["primaryAction"]>;
}) {
  const { icon, root, showFamily, showFill, primaryAction } = props;
  const content = useMemo(
    () => ({
      source: {
        light: toPreviewUri(icon, PREVIEW.light),
        dark: toPreviewUri(icon, PREVIEW.dark),
      },
    }),
    [icon],
  );
  const subtitle = [
    showFamily && humanize(icon.family),
    showFill && fillName(icon.fill),
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Grid.Item
      content={{
        value: content,
        tooltip: `${humanize(icon.label)} · ${icon.size}\n${icon.tags.join(", ")}`,
      }}
      title={humanize(icon.label)}
      subtitle={subtitle || undefined}
      actions={
        <IconActions icon={icon} root={root} primaryAction={primaryAction} />
      }
    />
  );
}

function IconActions(props: {
  icon: NucleoIcon;
  root: string;
  primaryAction: NonNullable<Preferences["primaryAction"]>;
}) {
  const { icon, root, primaryAction } = props;
  const svg = toSvg(icon);
  const componentFile = icon.componentPath
    ? join(root, icon.componentPath)
    : undefined;

  const actions: Record<
    NonNullable<Preferences["primaryAction"]>,
    ReactElement
  > = {
    "copy-svg": (
      <Action.CopyToClipboard key="copy-svg" title="Copy SVG" content={svg} />
    ),
    "paste-svg": (
      <Action.Paste key="paste-svg" title="Paste SVG" content={svg} />
    ),
    "copy-component": (
      <Action
        key="copy-component"
        title="Copy React Component"
        icon={Icon.Code}
        shortcut={{ modifiers: ["cmd", "shift"], key: "c" }}
        onAction={() => copyComponent(icon, componentFile)}
      />
    ),
    "copy-file": (
      <Action
        key="copy-file"
        title="Copy SVG File"
        icon={Icon.Document}
        shortcut={{ modifiers: ["cmd", "shift"], key: "f" }}
        onAction={() => copySvgFile(icon)}
      />
    ),
  };
  const order: NonNullable<Preferences["primaryAction"]>[] = [
    "copy-svg",
    "paste-svg",
    "copy-component",
    "copy-file",
  ];

  return (
    <ActionPanel title={humanize(icon.label)}>
      <ActionPanel.Section>
        {actions[primaryAction]}
        {order
          .filter((key) => key !== primaryAction)
          .map((key) => actions[key])}
      </ActionPanel.Section>
      <ActionPanel.Section>
        <Action.Push
          title="Show Details"
          icon={Icon.Sidebar}
          shortcut={{ modifiers: ["cmd"], key: "d" }}
          target={<IconDetail icon={icon} root={root} />}
        />
        {icon.component && (
          <Action.CopyToClipboard
            title="Copy Component Name"
            content={icon.component}
            shortcut={{ modifiers: ["cmd"], key: "." }}
          />
        )}
        <Action.CopyToClipboard
          title="Copy Label"
          content={icon.label}
          shortcut={{ modifiers: ["cmd", "shift"], key: "l" }}
        />
        {componentFile && (
          <Action.ShowInFinder
            path={componentFile}
            shortcut={{ modifiers: ["cmd", "shift"], key: "o" }}
          />
        )}
      </ActionPanel.Section>
    </ActionPanel>
  );
}

function IconDetail(props: { icon: NucleoIcon; root: string }) {
  const { icon, root } = props;
  const svg = toSvg(icon);
  const uri = toPreviewUri(icon, PREVIEW.dark);
  const markdown = [
    `<img src="${uri}" width="160" height="160" />`,
    "",
    "```svg",
    svg,
    "```",
  ].join("\n");

  return (
    <Detail
      navigationTitle={humanize(icon.label)}
      markdown={markdown}
      metadata={
        <Detail.Metadata>
          <Detail.Metadata.Label title="Name" text={humanize(icon.label)} />
          <Detail.Metadata.Label title="Label" text={icon.label} />
          <Detail.Metadata.Label title="Family" text={humanize(icon.family)} />
          {icon.fill && (
            <Detail.Metadata.Label title="Style" text={fillName(icon.fill)} />
          )}
          {icon.size && <Detail.Metadata.Label title="Size" text={icon.size} />}
          {icon.component && (
            <Detail.Metadata.Label title="Component" text={icon.component} />
          )}
          {icon.sets.length > 0 && (
            <Detail.Metadata.TagList title="Sets">
              {icon.sets.map((set) => (
                <Detail.Metadata.TagList.Item key={set} text={set} />
              ))}
            </Detail.Metadata.TagList>
          )}
          {icon.tags.length > 0 && (
            <Detail.Metadata.TagList title="Tags">
              {icon.tags.map((tag) => (
                <Detail.Metadata.TagList.Item key={tag} text={tag} />
              ))}
            </Detail.Metadata.TagList>
          )}
        </Detail.Metadata>
      }
      actions={<IconActions icon={icon} root={root} primaryAction="copy-svg" />}
    />
  );
}

async function copyComponent(
  icon: NucleoIcon,
  componentFile: string | undefined,
) {
  if (!componentFile) {
    await showToast({
      style: Toast.Style.Failure,
      title: "No component for this icon",
    });
    return;
  }
  try {
    await Clipboard.copy(await readFile(componentFile, "utf8"));
    await showHUD(`Copied ${icon.component}`);
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Could not read component",
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

async function copySvgFile(icon: NucleoIcon) {
  const dir = join(environment.supportPath, "svg");
  await mkdir(dir, { recursive: true });
  const file = join(
    dir,
    `${icon.label}-${icon.fill || icon.family}-${icon.size || "svg"}.svg`,
  );
  await writeFile(file, toSvg(icon));
  await Clipboard.copy({ file });
  await showHUD(`Copied ${icon.label}.svg`);
}
