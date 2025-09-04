import { Grid, ActionPanel, Action, showHUD, Clipboard, PopToRootType, showToast } from "@raycast/api";
import { useState } from "react";
import { FLAT_TOKENS, TokenItem, TOKENS } from "./constants/tokensData";
import { getUrl } from "./utils/url";

type TokenType = keyof typeof TOKENS | "all";

export default function Command() {
  const [dropdownType, setDropdownType] = useState<TokenType>("all");

  const tokenGroups = getTokenGroup(dropdownType);

  return (
    <Grid
      columns={6}
      searchBarAccessory={
        <Grid.Dropdown tooltip="Select Token Type" defaultValue="all" onChange={setDropdownType}>
          <Grid.Dropdown.Item title="All" value="all" />
          <Grid.Dropdown.Item title="Color" value="color" />
          <Grid.Dropdown.Item title="Size" value="size" />
          <Grid.Dropdown.Item title="Typography" value="typography" />
        </Grid.Dropdown>
      }
      onSelectionChange={async (id) => {
        if (!id) {
          return;
        }
        const token = findTokenById(id.toString());

        await showToast({ title: `${id} / ${getTailwindClass(token!)}` });
      }}
    >
      {tokenGroups.map((group) => {
        return (
          <Grid.Section key={group.group} title={group.group} aspectRatio="1" fit={Grid.Fit.Contain}>
            {group.tokens.map((token) => (
              <Grid.Item
                key={token.token}
                id={token.token}
                title={token.name}
                subtitle={token.value}
                keywords={token.keywords}
                content={{
                  color: token.elements === "color" ? token.value : "",
                  source: "logo.png",
                }}
                actions={
                  <ActionPanel>
                    <ActionPanel.Submenu title="Copy">
                      <Action title="Token" onAction={() => Copy(token.token)} />
                      <Action title="Value" onAction={() => Copy(token.value)} />
                      <Action title="Tailwind Class" onAction={() => Copy(getTailwindClass(token))} />
                    </ActionPanel.Submenu>
                    <ActionPanel.Section title="Copy Value">
                      <Action title="Copy Token" onAction={() => Copy(token.token)} />
                      <Action
                        title="Copy Value"
                        onAction={() => Copy(token.value)}
                        shortcut={{ modifiers: ["cmd", "shift"], key: "v" }}
                      />

                      <Action
                        title="Copy Tailwind Class"
                        onAction={() => Copy(getTailwindClass(token))}
                        shortcut={{ modifiers: ["cmd", "shift"], key: "c" }}
                      />
                    </ActionPanel.Section>
                    <ActionPanel.Section title="웹 페이지 열기">
                      <Action.OpenInBrowser
                        url={getUrl({ category: "tokens", item: token.elements })}
                        shortcut={{ modifiers: ["cmd"], key: "o" }}
                      />
                    </ActionPanel.Section>
                  </ActionPanel>
                }
              />
            ))}
          </Grid.Section>
        );
      })}
    </Grid>
  );
}

function getTokenGroup(type: TokenType) {
  switch (type) {
    case "color":
      return TOKENS.color;
    case "size":
      return TOKENS.size;
    case "typography":
      return TOKENS.typography;
    default:
      return [...TOKENS.color, ...TOKENS.size, ...TOKENS.typography];
  }
}

function findTokenById(id: string) {
  return FLAT_TOKENS.find((token) => token.token === id);
}

async function Copy(value: string) {
  Clipboard.copy(value);
  await showHUD(`📣 Copied "${value}"`, { popToRootType: PopToRootType.Immediate });
}

function getTailwindClass(token: TokenItem): string {
  switch (token.elements) {
    case "color":
      // Color tokens from specific groups (Background, Foreground, Border)
      if (token.group === "Background") {
        // Background colors: bg-v-{name}
        const colorName = token.name.replace("background-", "");
        return `bg-v-${colorName}`;
      }
      if (token.group === "Foreground") {
        // Text colors: text-v-{name}
        const colorName = token.name.startsWith("foreground-") ? token.name.replace("foreground-", "") : token.name;
        return `text-v-${colorName}`;
      }
      if (token.group === "Border") {
        // Border colors: border-v-{name}
        return `border-v-${token.name}`;
      }
      // Other color groups (Base, Gray, Red, etc.): text-v-{color}-{shade}
      return `text-v-${token.name}`;

    case "size":
      // Size tokens for spacing, radius, and dimensions
      if (token.name.includes("borderRadius")) {
        // Border radius: rounded-v-{size}
        const value = token.name.split("-")[1];
        return `rounded-v-${value}`;
      }
      if (token.name.includes("space")) {
        // Spacing: p-v-{size} (padding example, but could be margin, gap, etc.)
        const value = token.name.split("-")[1];
        return `p-v-${value}`;
      }
      if (token.name.includes("dimension")) {
        // Dimensions: w-v-{size} (width example, but could be height, etc.)
        const value = token.name.split("-")[1];
        return `w-v-${value}`;
      }
      return `v-${token.name}`;

    case "typography":
      // Typography tokens
      if (token.name.includes("fontSize")) {
        // Font size: text-v-{size}
        const value = token.name.split("-").pop();
        return `text-v-${value}`;
      }
      if (token.name.includes("fontWeight")) {
        // Font weight: font-v-{weight}
        const value = token.name.split("-").pop();
        return `font-v-${value}`;
      }
      if (token.name.includes("lineHeight")) {
        // Line height: leading-v-{size}
        const value = token.name.split("-").pop();
        return `leading-v-${value}`;
      }
      if (token.name.includes("letterSpacing")) {
        // Letter spacing: tracking-v-{size}
        const value = token.name.split("-").pop();
        return `tracking-v-${value}`;
      }
      if (token.name.includes("fontFamily")) {
        // Font family: font-v-{family}
        const value = token.name.split("-").pop();
        return `font-v-${value}`;
      }
      return `v-${token.name}`;

    default:
      return `v-${token.name}`;
  }
}
