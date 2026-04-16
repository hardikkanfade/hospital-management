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
      <div className="space-y-12 pb-10">
        <DashboardHero />
        <AnalyticsDashboard />
        
        <div className="mt-5">
            <div className="mb-4">
                <span className="text-secondary fw-900 small uppercase tracking-widest" style={{ letterSpacing: '2px' }}>Vitals Registry</span>
                <h2 className="h3 fw-900 m-0 text-white">Recent Clinical Entries</h2>
            </div>
            <PatientList
                patients={patients}
                loading={loading}
            />
        </div>
      </div>
    </main>
  );
}