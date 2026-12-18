"use client";

import { Image } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";

/**
 * Photos and recordings.
 *
 * This screen was built against a fixture before the machinery behind it
 * existed. On a live site that fixture read as a real record, so it is
 * replaced by a plain statement that the thing is not ready yet.
 */
export default function Page() {
  return (
    <div>
      <PageHeader title="Photos and recordings" description="Photographs and session recordings from the conference" />
      <NotYet
        icon={Image}
        title="Nothing to show yet"
        body="Photographs and session recordings are published after the conference. You will get an email when they are ready."
        when="Available after 11 July 2027"
      />
    </div>
  );
}
