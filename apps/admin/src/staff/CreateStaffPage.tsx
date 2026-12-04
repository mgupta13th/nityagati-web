import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Group, Paper, Stack, Text, TextInput } from "@mantine/core";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { ApiError, errorMessage } from "../api/client";
import { DetailList } from "../components/DetailList";
import { notifySuccess } from "../components/feedback";
import { OneTimeCredential } from "../components/OneTimeCredential";
import { PageHeader } from "../components/PageHeader";
import { FormError } from "../components/states";
import { createStaffSchema, type CreateStaffValues } from "../lib/validation";
import { useCreateStaff } from "./queries";
import type { CreateStaffResponse } from "./staffApi";

const BREADCRUMBS = [
  { label: "Overview", to: "/" },
  { label: "Platform Staff", to: "/staff" },
  { label: "Create staff account" },
];

function CreatedStaff({ result }: { result: CreateStaffResponse }) {
  const navigate = useNavigate();
  const [acknowledged, setAcknowledged] = useState(false);

  return (
    <>
      <PageHeader title="Staff account created" breadcrumbs={BREADCRUMBS} />
      <Paper p="lg" maw={720}>
        <Stack gap="lg">
          <Text size="sm">
            <Text span fw={600}>
              {result.name}
            </Text>{" "}
            can now sign in to the Management Console with their email and the password below.
          </Text>
          <DetailList
            items={[
              { label: "Name", value: result.name },
              { label: "Email", value: result.email },
            ]}
          />
          <OneTimeCredential
            label="Generated password"
            password={result.generated_password}
            acknowledged={acknowledged}
            onAcknowledgedChange={setAcknowledged}
          />
          <Group>
            <Button disabled={!acknowledged} onClick={() => navigate("/staff")}>
              Back to Platform Staff
            </Button>
          </Group>
        </Stack>
      </Paper>
    </>
  );
}

export default function CreateStaffPage() {
  const mutation = useCreateStaff();
  const [result, setResult] = useState<CreateStaffResponse | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateStaffValues>({
    resolver: zodResolver(createStaffSchema),
    defaultValues: { name: "", email: "" },
  });

  const submitting = mutation.isPending;

  async function onSubmit(form: CreateStaffValues) {
    if (submitting) return;
    setFormError(null);
    try {
      // No password field: the backend always generates one.
      const response = await mutation.mutateAsync({ name: form.name.trim(), email: form.email.trim() });
      notifySuccess(`${response.email} can now sign in.`, "Staff account created");
      setResult(response);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors.name) setError("name", { message: error.fieldErrors.name });
        if (error.fieldErrors.email) setError("email", { message: error.fieldErrors.email });
      }
      setFormError(errorMessage(error, "Unable to create platform staff account. Please try again."));
    }
  }

  if (result) {
    return <CreatedStaff result={result} />;
  }

  return (
    <>
      <PageHeader
        title="Create staff account"
        description="Give a Nityagati employee access to this Console. Every active staff account has full access."
        breadcrumbs={BREADCRUMBS}
      />
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Paper p="lg" maw={560}>
          <Stack gap="md">
            <TextInput
              id="staff-name"
              label="Name"
              withAsterisk
              disabled={submitting}
              error={errors.name?.message}
              {...register("name")}
            />
            <TextInput
              id="staff-email"
              label="Email"
              type="email"
              withAsterisk
              disabled={submitting}
              error={errors.email?.message}
              {...register("email")}
            />
            <Text size="sm" c="dimmed">
              A temporary password is generated automatically and shown once after creation.
            </Text>
            <FormError message={formError} />
            <Group gap="sm">
              <Button type="submit" loading={submitting}>
                Create staff account
              </Button>
              <Button component={Link} to="/staff" variant="default" disabled={submitting}>
                Cancel
              </Button>
            </Group>
          </Stack>
        </Paper>
      </form>
    </>
  );
}
