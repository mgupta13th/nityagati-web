import { Button, CloseButton, Group, TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { useEffect, useState, type FormEvent } from "react";

interface SearchFormProps {
  id: string;
  label: string;
  placeholder: string;
  /** The search currently applied (for example from the URL). */
  value: string;
  /** Called with the trimmed value on submit, or "" when cleared. */
  onSearch: (value: string) => void;
}

// The search is applied on submit (server-side search), not on every
// keystroke, matching the Console's original behaviour.
export function SearchForm({ id, label, placeholder, value, onSearch }: SearchFormProps) {
  const [input, setInput] = useState(value);

  useEffect(() => {
    setInput(value);
  }, [value]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(input.trim());
  }

  return (
    <form onSubmit={handleSubmit} role="search">
      <Group gap="xs" align="flex-end" wrap="nowrap">
        <TextInput
          id={id}
          label={label}
          placeholder={placeholder}
          value={input}
          onChange={(event) => setInput(event.currentTarget.value)}
          leftSection={<IconSearch size={16} stroke={1.5} />}
          rightSection={
            input ? (
              <CloseButton
                size="sm"
                aria-label="Clear search"
                onClick={() => {
                  setInput("");
                  if (value) onSearch("");
                }}
              />
            ) : null
          }
          style={{ flex: 1, maxWidth: 420 }}
        />
        <Button type="submit" variant="default">
          Search
        </Button>
      </Group>
    </form>
  );
}
