import { createTheme, type MantineColorsTuple } from "@mantine/core";

// Nityagati brand, as in the Management Console (apps/admin/src/app/theme.ts):
// navy #0B1E3D is the sole brand colour, with system fonts and a moderate
// radius. Shade 7 is the brand navy itself. The ERP keeps its own copy
// (ADR-0001: no shared package until duplication between shipped apps is
// demonstrated); component defaults are added as the ERP's screens need them.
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
});
