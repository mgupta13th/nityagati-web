import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Group, Paper, SimpleGrid, Stack, Text, Textarea, TextInput, Title } from "@mantine/core";
import { IconBuilding } from "@tabler/icons-react";
import { useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { ApiError, errorMessage } from "../api/client";
import { DetailList } from "../components/DetailList";
import { notifySuccess } from "../components/feedback";
import { OneTimeCredential } from "../components/OneTimeCredential";
import { PageHeader } from "../components/PageHeader";
import { FormError } from "../components/states";
import { createOrganizationSchema, type CreateOrganizationValues } from "../lib/validation";
import type { CreateOrganizationResponse } from "./organizationsApi";
import { useCreateOrganization } from "./queries";

const EMPTY_FORM: CreateOrganizationValues = {
  name: "",
  mobile: "",
  email: "",
  gstin: "",
  pan: "",
  address: "",
  owner_name: "",
  owner_mobile: "",
  owner_email: "",
};

const FIELD_NAMES = Object.keys(EMPTY_FORM) as FieldPath<CreateOrganizationValues>[];

const BREADCRUMBS = [
  { label: "Overview", to: "/" },
  { label: "Organizations", to: "/organizations" },
  { label: "Create organization" },
];

function CreatedOrganization({ result }: { result: CreateOrganizationResponse }) {
  const navigate = useNavigate();
  const [acknowledged, setAcknowledged] = useState(false);
  const needsAcknowledgement = Boolean(result.generated_password);
  const canLeave = !needsAcknowledgement || acknowledged;

  return (
    <>
      <PageHeader title="Organization created" breadcrumbs={BREADCRUMBS} />
      <Paper p="lg" maw={720}>
        <Stack gap="lg">
          <Text size="sm">
            <Text span fw={600}>
              {result.organization_name}
            </Text>{" "}
            was created and provisioned. Its owner can sign in with their mobile number and the password below.
          </Text>
          <DetailList
            items={[
              { label: "Organization", value: result.organization_name },
              { label: "Owner mobile", value: result.owner_mobile },
            ]}
          />
          {result.generated_password && (
            <OneTimeCredential
              label="Generated owner password"
              password={result.generated_password}
              acknowledged={acknowledged}
              onAcknowledgedChange={setAcknowledged}
            />
          )}
          <Group gap="sm">
            <Button disabled={!canLeave} onClick={() => navigate(`/organizations/${result.organization_id}`)}>
              View organization
            </Button>
            <Button variant="default" disabled={!canLeave} onClick={() => navigate("/organizations")}>
              Back to organizations
            </Button>
          </Group>
        </Stack>
      </Paper>
    </>
  );
}

export default function CreateOrganizationPage() {
  const mutation = useCreateOrganization();
  const [result, setResult] = useState<CreateOrganizationResponse | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateOrganizationValues>({
    resolver: zodResolver(createOrganizationSchema),
    defaultValues: EMPTY_FORM,
  });

  const submitting = mutation.isPending;

  async function onSubmit(form: CreateOrganizationValues) {
    // Guard against a duplicate submission (e.g. a fast double Enter)
    // alongside the disabled submit button.
    if (submitting) return;
    setFormError(null);

    try {
      // Same payload as before: trimmed values, empty optional fields
      // omitted. No operator and no password: the backend derives the
      // operator from the session and always generates the password.
      const response = await mutation.mutateAsync({
        name: form.name.trim(),
        mobile: form.mobile.trim() || undefined,
        email: form.email.trim() || undefined,
        gstin: form.gstin.trim() || undefined,
        pan: form.pan.trim() || undefined,
        address: form.address.trim() || undefined,
        owner_name: form.owner_name.trim(),
        owner_mobile: form.owner_mobile.trim(),
        owner_email: form.owner_email.trim() || undefined,
      });
      notifySuccess(`${response.organization_name} was created.`, "Organization created");
      setResult(response);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          if ((FIELD_NAMES as string[]).includes(field)) {
            setError(field as FieldPath<CreateOrganizationValues>, { message });
          }
        }
      }
      setFormError(errorMessage(error, "Unable to create organization. Please try again."));
    }
  }

  if (result) {
    return <CreatedOrganization result={result} />;
  }

  return (
    <>
      <PageHeader
        title="Create organization"
        description="Provision a new customer organization with its owner account and default setup."
        breadcrumbs={BREADCRUMBS}
      />
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap="lg" maw={880}>
          <Paper p="lg">
            <Stack gap="md">
              <Group gap="xs">
                <IconBuilding size={18} stroke={1.6} />
                <Title order={2} size="h5">
                  Organization
                </Title>
              </Group>
              <TextInput
                id="org-name"
                label="Name"
                withAsterisk
                disabled={submitting}
                error={errors.name?.message}
                {...register("name")}
              />
              <SimpleGrid cols={{ base: 1, sm: 2 }}>
                <TextInput
                  id="org-mobile"
                  label="Mobile"
                  inputMode="numeric"
                  placeholder="10 digits"
                  disabled={submitting}
                  error={errors.mobile?.message}
                  {...register("mobile")}
                />
                <TextInput
                  id="org-email"
                  label="Email"
                  type="email"
                  disabled={submitting}
                  error={errors.email?.message}
                  {...register("email")}
                />
                <TextInput
                  id="org-gstin"
                  label="GSTIN"
                  placeholder="e.g. 22AAAAA0000A1Z5"
                  disabled={submitting}
                  error={errors.gstin?.message}
                  {...register("gstin")}
                />
                <TextInput
                  id="org-pan"
                  label="PAN"
                  placeholder="e.g. AAAAA0000A"
                  disabled={submitting}
                  error={errors.pan?.message}
                  {...register("pan")}
                />
              </SimpleGrid>
              <Textarea
                id="org-address"
                label="Address"
                autosize
                minRows={2}
                disabled={submitting}
                error={errors.address?.message}
                {...register("address")}
              />
            </Stack>
          </Paper>

          <Paper p="lg">
            <Stack gap="md">
              <Title order={2} size="h5">
                Owner
              </Title>
              <SimpleGrid cols={{ base: 1, sm: 2 }}>
                <TextInput
                  id="owner-name"
                  label="Name"
                  withAsterisk
                  disabled={submitting}
                  error={errors.owner_name?.message}
                  {...register("owner_name")}
                />
                <TextInput
                  id="owner-mobile"
                  label="Mobile"
                  description="Used to sign in. Must not belong to another user."
                  inputMode="numeric"
                  placeholder="10 digits"
                  withAsterisk
                  disabled={submitting}
                  error={errors.owner_mobile?.message}
                  {...register("owner_mobile")}
                />
                <TextInput
                  id="owner-email"
                  label="Email"
                  type="email"
                  disabled={submitting}
                  error={errors.owner_email?.message}
                  {...register("owner_email")}
                />
              </SimpleGrid>
              <Text size="sm" c="dimmed">
                A temporary password is generated automatically and shown once after creation.
              </Text>
            </Stack>
          </Paper>

          <FormError message={formError} />

          <Group gap="sm">
            <Button type="submit" loading={submitting}>
              Create organization
            </Button>
            <Button component={Link} to="/organizations" variant="default" disabled={submitting}>
              Cancel
            </Button>
          </Group>
        </Stack>
      </form>
    </>
  );
}
