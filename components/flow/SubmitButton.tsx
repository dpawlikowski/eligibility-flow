"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@chakra-ui/react";

/**
 * Submit button that reads pending state from the parent <form> via
 * useFormStatus (React 19, from 'react-dom'). It must be a descendant of the
 * <form> it reports on, so it lives in its own component.
 */
export function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      colorScheme="teal"
      width="full"
      isLoading={pending}
      loadingText="Submitting…"
      isDisabled={disabled || pending}
    >
      Submit request
    </Button>
  );
}
