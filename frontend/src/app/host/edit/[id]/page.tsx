import { Suspense } from "react";
import EditListingClient from "./EditListingClient";

export default function EditListingPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading property editor...</div>}>
      <EditListingClient />
    </Suspense>
  );
}
