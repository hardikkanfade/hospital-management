'use client';

import { useState, useEffect } from 'react';
import PatientList from '@/components/PatientList';
import DashboardHero from '@/components/DashboardHero';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';

export default function Dashboard() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPatients = async () => {
    try {
      const res = await fetch('/api/patients');
      const data = await res.json();
      setPatients(data);
    } catch (err) {
      console.error('Failed to fetch patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  return (
    <main className="animate-slide-up">
      <div className="space-y-12">
        {/* Hero Section */}
        <DashboardHero />

        {/* Analytics Section */}
        {!loading && patients.length > 0 && (
          <AnalyticsDashboard patients={patients} />
        )}

        {/* Patient Registry Section */}
        <PatientList
          patients={patients}
          loading={loading}
        />
      </div>
    </main>
  );
}