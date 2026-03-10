"use client";

import { useEffect, useMemo, useState } from "react";
import SearchableSelect, { type SelectOption } from "@/components/ui/SearchableSelect";

type Patient = { patientId: string; name: string; phone: string };

export default function PatientSearchSelect({
  onSelect,
  placeholder,
}: {
  onSelect: (patientId: string) => void;
  placeholder?: string;
}) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        setLoading(true);
        const res = await fetch("/api/v2/patients", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch patients");
        const data = (await res.json()) as Patient[];
        if (mounted) setPatients(data);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, []);

  const options = useMemo<SelectOption[]>(
    () =>
      patients.map((p) => ({
        value: p.patientId,
        label: `${p.name} (${p.patientId})`,
      })),
    [patients],
  );

  return (
    <SearchableSelect
      options={options}
      isLoading={loading}
      placeholder={placeholder ?? "Search patient by name…"}
      onSelect={(opt) => onSelect(opt.value)}
    />
  );
}

