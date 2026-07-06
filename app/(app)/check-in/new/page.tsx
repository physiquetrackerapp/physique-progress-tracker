import { CheckInForm } from "@/components/check-in-form";

export default function NewCheckInPage() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="font-display text-2xl font-semibold tracking-tight">New check-in</h1>
      <p className="mt-1 text-sm text-foreground/60">
        Log today&apos;s measurements and photos. Only the fields you fill in are saved.
      </p>
      <div className="mt-8">
        <CheckInForm />
      </div>
    </div>
  );
}
