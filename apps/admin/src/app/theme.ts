import { createTheme, type MantineColorsTuple } from "@mantine/core";

// Nityagati brand: navy #0B1E3D is the sole brand colour, with system fonts
// and a restrained, moderate radius (see apps/website/app/globals.css, the
// public site's tokens). Shade 7 is the brand navy itself; lighter shades
// serve light variants, tints and focus rings.
const navy: MantineColorsTuple = [
  "#eef2f8",
  "#dbe3f0",
  "#b7c6de",
  "#8fa5c8",
  "#6884b1",
  "#3f5f91",
  "#1f3d6b",
  "#0b1e3d",
  "#08172f",
  "#051021",
];

const fontFamily =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const theme = createTheme({
  primaryColor: "navy",
  primaryShade: 7,
  colors: { navy },
  fontFamily,
  fontFamilyMonospace: 'ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace',
  headings: { fontFamily, fontWeight: "600" },
  defaultRadius: "md",
  cursorType: "pointer",
  components: {
    Button: { defaultProps: { size: "sm" } },
    TextInput: { defaultProps: { size: "sm" } },
    PasswordInput: { defaultProps: { size: "sm" } },
    Textarea: { defaultProps: { size: "sm" } },
    Select: { defaultProps: { size: "sm" } },
    Paper: { defaultProps: { withBorder: true, radius: "md" } },
    Table: { defaultProps: { verticalSpacing: "sm", horizontalSpacing: "md", highlightOnHover: true } },
    Badge: { defaultProps: { variant: "light", radius: "sm" } },
    Tooltip: { defaultProps: { withArrow: true } },
  },
});
