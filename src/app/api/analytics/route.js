import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';

export async function GET() {
    try {
        const session = await requireRole('hospital_admin', 'doctor', 'receptionist', 'super_admin', 'compliance_officer');
        const hospitalId = session.user.hospital_id;

        // 1. Age Distribution
        const ageRes = await query(
            "SELECT floor(age / 10) * 10 as range, COUNT(*) FROM patients WHERE hospital_id = $1 GROUP BY range ORDER BY range",
            [hospitalId]
        );

        // 2. Gender Distribution
        const genderRes = await query(
            "SELECT gender, COUNT(*) FROM patients WHERE hospital_id = $1 GROUP BY gender",
            [hospitalId]
        );

        // 3. Appointments per day (last 30 days)
        const appointmentsRes = await query(
            `SELECT date, COUNT(*) 
             FROM appointments 
             WHERE hospital_id = $1 AND date > CURRENT_DATE - INTERVAL '30 days'
             GROUP BY date 
             ORDER BY date ASC`,
            [hospitalId]
        );

        // 4. Bed Occupancy
        const bedsRes = await query(
            "SELECT status, COUNT(*) FROM beds WHERE hospital_id = $1 GROUP BY status",
            [hospitalId]
        );

        // 5. Top 3 Specializations
        const specRes = await query(
            `SELECT d.specialization, COUNT(a.id) as count
             FROM appointments a
             JOIN doctor_profiles d ON a.doctor_id = d.id
             WHERE a.hospital_id = $1
             GROUP BY d.specialization
             ORDER BY count DESC
             LIMIT 3`,
            [hospitalId]
        );

        // 6. Cross-hospital comparison (Super Admin only)
        let hospitalComparison = [];
        if (session.user.role === 'super_admin') {
            const hCompRes = await query(
                `SELECT h.name, 
                    (SELECT COUNT(*) FROM patients p WHERE p.hospital_id = h.id) as patient_count,
                    (SELECT COUNT(*) FROM appointments a WHERE a.hospital_id = h.id AND a.date > CURRENT_DATE - INTERVAL '30 days') as monthly_appointments,
                    (SELECT COUNT(*) FROM beds b WHERE b.hospital_id = h.id) as total_beds,
                    (SELECT COUNT(*) FROM beds b WHERE b.hospital_id = h.id AND b.status = 'Occupied') as occupied_beds
                 FROM hospitals h`
            );
            hospitalComparison = hCompRes.rows;
        }

        return NextResponse.json({
            ageDistribution: ageRes.rows,
            genderDistribution: genderRes.rows,
            appointmentsPerDay: appointmentsRes.rows,
            bedStats: bedsRes.rows,
            topSpecializations: specRes.rows,
            hospitalComparison: hospitalComparison
        });
    } catch (error) {
        console.error('Analytics fetch error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
