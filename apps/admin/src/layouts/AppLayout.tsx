import {
  AppShell,
  Avatar,
  Badge,
  Box,
  Burger,
  Container,
  Group,
  Menu,
  NavLink,
  ScrollArea,
  Stack,
  Text,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChevronDown, IconLogout, IconServer, IconUserCircle } from "@tabler/icons-react";
import { Link, Outlet, useLocation } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { useConfirmDiscard } from "../components/discardGuard";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { BrandMark } from "./BrandMark";
import { ACCOUNT_NAV_ITEM, isNavItemActive, NAV_ITEMS, type NavItem } from "./navigation";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

// Which backend this build talks to, so an operator can always tell a local
// or staging Console from production at a glance.
function apiHostLabel(): { host: string; isLocal: boolean } {
  const raw = import.meta.env.VITE_API_BASE_URL ?? "";
  try {
    const url = new URL(raw);
    return { host: url.host, isLocal: ["localhost", "127.0.0.1"].includes(url.hostname) };
  } catch {
    return { host: raw || "not configured", isLocal: false };
  }
}

function SidebarLink({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate: () => void }) {
  const active = isNavItemActive(item, pathname);
  const Icon = item.icon;
  return (
    <NavLink
      component={Link}
      to={item.to}
      label={item.label}
      leftSection={<Icon size={18} stroke={1.6} />}
      active={active}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      variant="light"
      style={{ borderRadius: "var(--mantine-radius-md)" }}
    />
  );
}

export default function AppLayout() {
  const { staff, logout } = useAuth();
  const { pathname } = useLocation();
  const [navOpened, { toggle: toggleNav, close: closeNav }] = useDisclosure(false);
  const api = apiHostLabel();
  const confirmDiscard = useConfirmDiscard();

  // Signing out ends the page without a navigation the router could hold,
  // so ask the current page first (for example an unrecorded password).
  async function signOut() {
    if (await confirmDiscard()) {
      logout();
    }
  }

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 248, breakpoint: "sm", collapsed: { mobile: !navOpened } }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger
              opened={navOpened}
              onClick={toggleNav}
              hiddenFrom="sm"
              size="sm"
              aria-label={navOpened ? "Close navigation" : "Open navigation"}
            />
            <UnstyledButton component={Link} to="/" aria-label="Nityagati Management Console home">
              <BrandMark />
            </UnstyledButton>
          </Group>

          {staff && (
            <Menu position="bottom-end" width={240} withinPortal shadow="md">
              <Menu.Target>
                <UnstyledButton aria-label="Account menu" style={{ borderRadius: "var(--mantine-radius-md)" }} p={4}>
                  <Group gap="xs" wrap="nowrap">
                    <Avatar color="navy" radius="xl" size={32}>
                      {initials(staff.name)}
                    </Avatar>
                    <Box visibleFrom="sm" maw={200}>
                      <Text size="sm" fw={500} truncate>
                        {staff.name}
                      </Text>
                      <Text size="xs" c="dimmed" truncate>
                        {staff.email}
                      </Text>
                    </Box>
                    <IconChevronDown size={14} stroke={1.5} />
                  </Group>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>Signed in as {staff.email}</Menu.Label>
                <Menu.Item component={Link} to="/account" leftSection={<IconUserCircle size={16} />}>
                  My account
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item color="red" leftSection={<IconLogout size={16} />} onClick={() => void signOut()}>
                  Sign out
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          )}
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm" aria-label="Main navigation">
        <AppShell.Section grow component={ScrollArea}>
          <Stack gap={4}>
            {NAV_ITEMS.map((item) => (
              <SidebarLink key={item.to} item={item} pathname={pathname} onNavigate={closeNav} />
            ))}
          </Stack>
        </AppShell.Section>
        <AppShell.Section pt="sm" style={{ borderTop: "1px solid var(--mantine-color-gray-2)" }}>
          <Stack gap={4}>
            <SidebarLink item={ACCOUNT_NAV_ITEM} pathname={pathname} onNavigate={closeNav} />
            <Tooltip label="The backend this Console is connected to" position="right">
              <Group gap={6} px="sm" py={6} wrap="nowrap">
                <IconServer size={14} stroke={1.5} color="var(--mantine-color-dimmed)" />
                <Text size="xs" c="dimmed" truncate>
                  {api.host}
                </Text>
                {api.isLocal && (
                  <Badge size="xs" color="orange">
                    Local
                  </Badge>
                )}
              </Group>
            </Tooltip>
          </Stack>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main bg="gray.0">
        <Container size="xl" px={0}>
          {/* Keyed by path, so navigating away from a crashed page recovers. */}
          <ErrorBoundary key={pathname}>
            <Outlet />
          </ErrorBoundary>
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
