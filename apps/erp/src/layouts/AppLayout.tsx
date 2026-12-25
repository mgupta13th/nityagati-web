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
  Skeleton,
  Stack,
  Text,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChevronDown, IconGitCommit, IconLogout, IconServer } from "@tabler/icons-react";
import { Link, Outlet, useLocation } from "react-router";
import { errorMessage } from "../api/client";
import { useOrganization, usePermissions } from "../app/shellQueries";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { ErrorState } from "../components/states";
import { apiHostLabel, BUILD_ID } from "../lib/buildInfo";
import { isDemoOrganization } from "../lib/demo";
import { useSession, useSessionState } from "../session/session";
import { BrandMark } from "./BrandMark";
import { NarrowScreenNotice } from "./NarrowScreenNotice";
import { ACCOUNT_ITEMS, isNavItemActive, visibleSections, type NavItem } from "./navigation";

// The application shell (WEB-007 sprint F4): desktop-first (C3), with the menu
// built from GET /permissions/me and the organization from GET /organization.
// Based on apps/admin/src/layouts/AppLayout.tsx.

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

function roleLabel(role: string): string {
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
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
      rightSection={
        item.wave === "B" ? (
          <Badge size="xs" color="gray" variant="light">
            In development
          </Badge>
        ) : undefined
      }
      active={active}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      variant="light"
      style={{ borderRadius: "var(--mantine-radius-md)" }}
    />
  );
}

function Navigation({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const permissions = usePermissions();

  if (permissions.isPending) {
    return (
      <Stack gap={8} aria-label="Loading the menu" role="status">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} height={30} radius="md" />
        ))}
      </Stack>
    );
  }
  if (permissions.isError) {
    return (
      <ErrorState
        title="The menu could not be loaded"
        message={errorMessage(permissions.error, "Your permissions could not be loaded.")}
        onRetry={() => void permissions.refetch()}
        retrying={permissions.isFetching}
      />
    );
  }

  return (
    <Stack gap="sm">
      {visibleSections(permissions.data).map((section) => (
        <Stack key={section.title ?? "main"} gap={2}>
          {section.title && (
            <Text size="xs" fw={600} c="dimmed" tt="uppercase" px="sm" pt={4}>
              {section.title}
            </Text>
          )}
          {section.items.map((item) => (
            <SidebarLink key={item.to} item={item} pathname={pathname} onNavigate={onNavigate} />
          ))}
        </Stack>
      ))}
    </Stack>
  );
}

function OrganizationName() {
  const organization = useOrganization();
  if (organization.isPending) return <Skeleton height={16} width={160} />;
  if (organization.isError) {
    return (
      <Text size="sm" c="red">
        Organization not loaded
      </Text>
    );
  }
  return (
    <Group gap="xs" wrap="nowrap" style={{ minWidth: 0 }}>
      <Text size="sm" fw={600} truncate data-testid="organization-name">
        {organization.data.name}
      </Text>
      {isDemoOrganization(organization.data.name) && (
        <Badge color="orange" variant="filled" size="sm" aria-label="Demo organization: not real data">
          Demo
        </Badge>
      )}
    </Group>
  );
}

export default function AppLayout() {
  const { user } = useSession();
  const { signOut } = useSessionState();
  const { pathname } = useLocation();
  const [navOpened, { toggle: toggleNav, close: closeNav }] = useDisclosure(false);
  const apiHost = apiHostLabel();

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 260, breakpoint: "sm", collapsed: { mobile: !navOpened } }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="md" wrap="nowrap" style={{ minWidth: 0 }}>
            <Burger
              opened={navOpened}
              onClick={toggleNav}
              hiddenFrom="sm"
              size="sm"
              aria-label={navOpened ? "Close navigation" : "Open navigation"}
            />
            <UnstyledButton component={Link} to="/" aria-label="Nityagati ERP home">
              <BrandMark />
            </UnstyledButton>
            <OrganizationName />
          </Group>

          <Menu position="bottom-end" width={240} withinPortal shadow="md">
            <Menu.Target>
              <UnstyledButton aria-label="Account menu" style={{ borderRadius: "var(--mantine-radius-md)" }} p={4}>
                <Group gap="xs" wrap="nowrap">
                  <Avatar color="navy" radius="xl" size={32}>
                    {initials(user.name)}
                  </Avatar>
                  <Box visibleFrom="sm" maw={200}>
                    <Text size="sm" fw={500} truncate>
                      {user.name}
                    </Text>
                    <Text size="xs" c="dimmed" truncate>
                      {roleLabel(user.role)}
                    </Text>
                  </Box>
                  <IconChevronDown size={14} stroke={1.5} />
                </Group>
              </UnstyledButton>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>
                Signed in as {user.name} ({roleLabel(user.role)})
              </Menu.Label>
              {ACCOUNT_ITEMS.map((item) => (
                <Menu.Item key={item.to} component={Link} to={item.to} leftSection={<item.icon size={16} />}>
                  {item.label}
                </Menu.Item>
              ))}
              <Menu.Divider />
              <Menu.Item color="red" leftSection={<IconLogout size={16} />} onClick={signOut}>
                Sign out
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm" aria-label="Main navigation">
        <AppShell.Section grow component={ScrollArea}>
          <Navigation pathname={pathname} onNavigate={closeNav} />
        </AppShell.Section>
        <AppShell.Section pt="sm" style={{ borderTop: "1px solid var(--mantine-color-gray-2)" }}>
          <Stack gap={2}>
            <Tooltip label="The backend this build is connected to" position="right">
              <Group gap={6} px="sm" py={4} wrap="nowrap">
                <IconServer size={14} stroke={1.5} color="var(--mantine-color-dimmed)" />
                <Text size="xs" c="dimmed" truncate>
                  {apiHost.host}
                </Text>
                {apiHost.isLocal && (
                  <Badge size="xs" color="orange">
                    Local
                  </Badge>
                )}
              </Group>
            </Tooltip>
            <Tooltip label="Build identifier: quote it with any feedback" position="right">
              <Group gap={6} px="sm" py={4} wrap="nowrap">
                <IconGitCommit size={14} stroke={1.5} color="var(--mantine-color-dimmed)" />
                <Text size="xs" c="dimmed" data-testid="build-id">
                  Build {BUILD_ID}
                </Text>
              </Group>
            </Tooltip>
          </Stack>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main bg="gray.0">
        <Container size="xl" px={0}>
          <NarrowScreenNotice />
          {/* Keyed by path, so navigating away from a crashed page recovers. */}
          <ErrorBoundary key={pathname}>
            <Outlet />
          </ErrorBoundary>
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
