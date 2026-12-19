"use client";
import { updateProduct } from "../actions";
import { useRun } from "../ui";

export function MakeAvailable({ id }: { id: string }) {
  const { run, pending } = useRun();
  return (
    <button type="button" className="abtn tog on" disabled={pending} onClick={() => run(() => updateProduct(id, { available: true }))}>
      اجعله متوفراً
    </button>
  );
}
