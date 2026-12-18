"use client";

import { useActionState } from "react";
import { importExamples } from "@/app/admin/actions/examples";
import { FormMessage, SubmitButton } from "@/components/admin/ui";

/** Dashboard card: turns the example works into real ones the client can edit. */
export function ImportExamples() {
  const [state, action] = useActionState(importExamples, undefined);
  return (
    <form action={action} className="flex flex-wrap items-center gap-4">
      <SubmitButton>Import the example works</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
