import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, Center, Paper, PasswordInput, Stack, Text, TextInput, Title } from "@mantine/core";
import { useDocumentTitle } from "@mantine/hooks";
import { IconInfoCircle } from "@tabler/icons-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation, useNavigate } from "react-router";
import { ApiError, errorMessage } from "../api/client";
import { FormError, LoadingState } from "../components/states";
import { BrandMark } from "../layouts/BrandMark";
import { loginSchema, type LoginValues } from "../lib/validation";
import { useAuth } from "./AuthContext";
import type { LoginRedirectState } from "./RequireAuth";

/** Only same-app paths are accepted as a post-login destination. */
export function safeRedirectTarget(state: unknown): string {
  const from = (state as LoginRedirectState | null)?.from;
  if (typeof from === "string" && from.startsWith("/") && !from.startsWith("//") && !from.startsWith("/login")) {
    return from;
  }
  return "/";
}

export default function LoginPage() {
  useDocumentTitle("Sign in · Nityagati Management Console");
  const { login, status, signOutReason } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const target = safeRedirectTarget(location.state);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  if (status === "authenticated") {
    return <Navigate to={target} replace />;
  }

  if (status === "loading") {
    return (
      <Center mih="100vh">
        <LoadingState label="Checking your session..." />
      </Center>
    );
  }

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      await login(values.email.trim(), values.password);
      navigate(target, { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors.email) {
        setError("email", { message: error.fieldErrors.email });
      }
      setFormError(errorMessage(error, "Unable to sign in. Please try again."));
    }
  }

  return (
    <Center mih="100vh" p="md" bg="gray.0">
      <Paper p="xl" w="100%" maw={420} shadow="xs">
        <Stack gap="lg">
          <BrandMark />
          <div>
            <Title order={1} size="h3">
              Sign in
            </Title>
            <Text size="sm" c="dimmed">
              For Nityagati Platform Staff only.
            </Text>
          </div>

          {signOutReason === "expired" && (
            <Alert color="blue" variant="light" icon={<IconInfoCircle size={18} />}>
              Your session has ended. Please sign in again.
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack gap="md">
              <TextInput
                id="email"
                label="Email"
                type="email"
                autoComplete="username"
                withAsterisk
                error={errors.email?.message}
                {...register("email")}
              />
              <PasswordInput
                id="password"
                label="Password"
                autoComplete="current-password"
                withAsterisk
                error={errors.password?.message}
                {...register("password")}
              />
              <FormError message={formError} />
              <Button type="submit" fullWidth loading={isSubmitting}>
                Sign in
              </Button>
            </Stack>
          </form>
        </Stack>
      </Paper>
    </Center>
  );
}
