import bcrypt from "bcrypt";
import type { PoolClient } from "pg";
import { env } from "../src/config/env";
import { closePool, withTransaction } from "./pool";
import { computeGrade, SEMESTERS_CATALOG, STUDENT_SEEDS } from "./seeds/demoCatalog";

const BCRYPT_ROUNDS = 10;

async function upsertUser(
  client: PoolClient,
  input: {
    loginId: string;
    password: string;
    fullName: string;
    email: string;
    role: "STUDENT" | "MENTOR" | "ADMIN";
  }
): Promise<number> {
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const res = await client.query<{ id: number }>(
    `
    INSERT INTO users (login_id, email, password_hash, full_name, role, is_active)
    VALUES ($1, $2, $3, $4, $5, TRUE)
    ON CONFLICT (login_id) DO UPDATE SET
      email = EXCLUDED.email,
      password_hash = EXCLUDED.password_hash,
      full_name = EXCLUDED.full_name,
      role = EXCLUDED.role,
      is_active = TRUE,
      updated_at = NOW()
    RETURNING id
    `,
    [input.loginId, input.email, passwordHash, input.fullName, input.role]
  );
  return res.rows[0].id;
}

export async function seedDatabase(): Promise<void> {
  if (!env.SEED_DEMO_DATA) {
    console.log("SEED_DEMO_DATA is false. Skipping demo seed.");
    return;
  }

  await withTransaction(async (client) => {
    // 1. Seed 6 Semesters & 30 B.Tech CSE Subjects
    const semesterIdMap = new Map<number, number>();
    const subjectList: { id: number; semesterId: number; semesterNumber: number; code: string; name: string; credits: number }[] = [];

    for (const sem of SEMESTERS_CATALOG) {
      const semRes = await client.query<{ id: number }>(
        `
        INSERT INTO academic_semesters (semester_number, name, academic_term, is_current)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (semester_number) DO UPDATE SET
          name = EXCLUDED.name,
          academic_term = EXCLUDED.academic_term,
          is_current = EXCLUDED.is_current
        RETURNING id
        `,
        [sem.semesterNumber, sem.name, sem.academicTerm, sem.isCurrent]
      );
      const semesterId = semRes.rows[0].id;
      semesterIdMap.set(sem.semesterNumber, semesterId);

      for (const sub of sem.subjects) {
        const subRes = await client.query<{ id: number }>(
          `
          INSERT INTO subjects (semester_id, code, name, credits, max_marks)
          VALUES ($1, $2, $3, $4, 100)
          ON CONFLICT (code) DO UPDATE SET
            semester_id = EXCLUDED.semester_id,
            name = EXCLUDED.name,
            credits = EXCLUDED.credits
          RETURNING id
          `,
          [semesterId, sub.code, sub.name, sub.credits]
        );
        subjectList.push({
          id: subRes.rows[0].id,
          semesterId,
          semesterNumber: sem.semesterNumber,
          code: sub.code,
          name: sub.name,
          credits: sub.credits,
        });
      }
    }

    // 2. Seed Admin Account (nitish1)
    const adminUserId = await upsertUser(client, {
      loginId: "nitish1",
      password: "nitish@1",
      fullName: "Nitish Sharma",
      email: "nitish1@university.edu",
      role: "ADMIN",
    });

    await client.query(
      `
      INSERT INTO admin_profiles (user_id, employee_code, title, department)
      VALUES ($1, 'ADM-001', 'Platform Administrator', 'Academic Technology')
      ON CONFLICT (user_id) DO UPDATE SET
        title = EXCLUDED.title,
        department = EXCLUDED.department,
        updated_at = NOW()
      `,
      [adminUserId]
    );

    // 3. Seed Mentor Account (sanskar1)
    const mentorUserId = await upsertUser(client, {
      loginId: "sanskar1",
      password: "sanskar@1",
      fullName: "Sanskar Verma",
      email: "sanskar1@university.edu",
      role: "MENTOR",
    });

    const mentorProfileRes = await client.query<{ id: number }>(
      `
      INSERT INTO mentor_profiles (
        user_id, employee_code, title, department, expertise, availability, office_location, rating
      )
      VALUES (
        $1, 'MNT-001', 'Senior Academic Mentor', 'Computer Science & Engineering',
        $2, 'Mon, Wed, Fri (2:00 PM - 5:00 PM)', 'Mentoring Office 3B', 4.92
      )
      ON CONFLICT (user_id) DO UPDATE SET
        title = EXCLUDED.title,
        department = EXCLUDED.department,
        expertise = EXCLUDED.expertise,
        availability = EXCLUDED.availability,
        office_location = EXCLUDED.office_location,
        updated_at = NOW()
      RETURNING id
      `,
      [mentorUserId, ["System Design", "Distributed Systems", "Career Advising"]]
    );
    const mentorId = mentorProfileRes.rows[0].id;

    // 4. Seed Shared Learning Resources (idempotent check)
    const existingResCount = await client.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM resources`
    );
    const seededResourceIds: number[] = [];
    if (Number(existingResCount.rows[0].count) === 0) {
      const sem6Subjects = subjectList.filter((s) => s.semesterNumber === 6);
      const resourceTemplates = [
        {
          subjectId: sem6Subjects[2]?.id ?? subjectList[0].id,
          title: "Consistent Hashing & Sharding Deep Dive",
          type: "Video",
          difficulty: "Intermediate",
          duration: "45 mins",
          reason: "Builds intuition for horizontal scaling patterns in System Design.",
        },
        {
          subjectId: sem6Subjects[3]?.id ?? subjectList[0].id,
          title: "Raft Consensus Visual Walkthrough",
          type: "Interactive",
          difficulty: "Advanced",
          duration: "30 mins",
          reason: "Visualizes leader election and log replication for Distributed Systems.",
        },
        {
          subjectId: sem6Subjects[0]?.id ?? subjectList[0].id,
          title: "Cloud Native Container Security Patterns",
          type: "Article",
          difficulty: "Intermediate",
          duration: "20 mins",
          reason: "Reinforces production deployment hardening for Cloud Computing.",
        },
        {
          subjectId: sem6Subjects[1]?.id ?? subjectList[0].id,
          title: "TLS Handshake & Zero-Trust Primer",
          type: "Document",
          difficulty: "Beginner",
          duration: "25 mins",
          reason: "Clarifies core cryptographic protocols for Information Security.",
        },
      ];
      for (const r of resourceTemplates) {
        const ins = await client.query<{ id: number }>(
          `
          INSERT INTO resources (subject_id, title, resource_type, difficulty, duration, recommendation_reason)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING id
          `,
          [r.subjectId, r.title, r.type, r.difficulty, r.duration, r.reason]
        );
        seededResourceIds.push(ins.rows[0].id);
      }
    } else {
      const existingResources = await client.query<{ id: number }>(
        `SELECT id FROM resources ORDER BY id ASC LIMIT 4`
      );
      for (const row of existingResources.rows) seededResourceIds.push(row.id);
    }

    // 5. Seed 10 Student Accounts (abc1 .. abc10) with 6 semesters of records
    const currentSemesterId = semesterIdMap.get(6)!;

    for (let sIdx = 0; sIdx < STUDENT_SEEDS.length; sIdx++) {
      const stu = STUDENT_SEEDS[sIdx];
      const studentUserId = await upsertUser(client, {
        loginId: stu.loginId,
        password: stu.password,
        fullName: stu.fullName,
        email: stu.email,
        role: "STUDENT",
      });

      const spRes = await client.query<{ id: number }>(
        `
        INSERT INTO student_profiles (
          user_id, student_code, course, branch, current_semester, academic_year,
          enrollment_status, phone, hostel_room, overall_cgpa, overall_attendance
        )
        VALUES ($1, $2, 'B.Tech', 'Computer Science & Engineering', 6, '2025-2026', 'Enrolled', $3, $4, 0.00, 0.00)
        ON CONFLICT (user_id) DO UPDATE SET
          student_code = EXCLUDED.student_code,
          phone = EXCLUDED.phone,
          hostel_room = EXCLUDED.hostel_room,
          updated_at = NOW()
        RETURNING id
        `,
        [studentUserId, stu.studentCode, stu.phone, stu.hostelRoom]
      );
      const studentId = spRes.rows[0].id;

      // Assign student to Sanskar Verma (mentor)
      await client.query(
        `
        INSERT INTO mentor_students (mentor_id, student_id, status)
        VALUES ($1, $2, 'Active')
        ON CONFLICT (student_id) DO UPDATE SET
          mentor_id = EXCLUDED.mentor_id,
          status = 'Active'
        `,
        [mentorId, studentId]
      );

      // Populate 6 semesters of subjects, results, and attendance
      let weightedGradePoints = 0;
      let totalCreditsAllSem = 0;
      let currentSemAttended = 0;
      let currentSemTotal = 0;

      const subjectIds: number[] = [];
      const subjectSemIds: number[] = [];
      const progressPercents: number[] = [];
      const subjectStatuses: string[] = [];

      const internalMarksList: number[] = [];
      const externalMarksList: number[] = [];
      const totalMarksList: number[] = [];
      const gradeLetters: string[] = [];
      const gradePointsList: number[] = [];
      const creditsEarnedList: number[] = [];
      const passedList: boolean[] = [];

      const classesTotalList: number[] = [];
      const classesAttendedList: number[] = [];
      const attendancePctList: number[] = [];

      for (let subjIdx = 0; subjIdx < subjectList.length; subjIdx++) {
        const sub = subjectList[subjIdx];
        const baseMark = stu.semesterBaseMarks[sub.semesterNumber - 1];
        const variation = ((sIdx * 3 + subjIdx * 5) % 9) - 4;
        const totalMarks = Math.max(35, Math.min(99, baseMark + variation));
        const internalMarks = Math.min(40, Math.round(totalMarks * 0.4));
        const externalMarks = Math.max(0, totalMarks - internalMarks);
        const { gradeLetter, gradePoints, passed } = computeGrade(totalMarks);
        const creditsEarned = passed ? sub.credits : 0;

        weightedGradePoints += gradePoints * sub.credits;
        totalCreditsAllSem += sub.credits;

        const subStatus: "Strong" | "Average" | "Needs Attention" =
          totalMarks >= 82 ? "Strong" : totalMarks >= 68 ? "Average" : "Needs Attention";
        const progressPercent = Math.max(35, Math.min(100, totalMarks + (sub.semesterNumber < 6 ? 6 : -4)));

        subjectIds.push(sub.id);
        subjectSemIds.push(sub.semesterId);
        progressPercents.push(progressPercent);
        subjectStatuses.push(subStatus);

        internalMarksList.push(internalMarks);
        externalMarksList.push(externalMarks);
        totalMarksList.push(totalMarks);
        gradeLetters.push(gradeLetter);
        gradePointsList.push(gradePoints);
        creditsEarnedList.push(creditsEarned);
        passedList.push(passed);

        const classesTotal = 45;
        const attOffset = ((sIdx + subjIdx) % 7) - 3;
        const targetPercent = Math.max(58, Math.min(99, stu.attendanceBase + attOffset));
        const classesAttended = Math.round((targetPercent / 100) * classesTotal);
        const exactPct = Number(((classesAttended / classesTotal) * 100).toFixed(2));

        if (sub.semesterNumber === 6) {
          currentSemAttended += classesAttended;
          currentSemTotal += classesTotal;
        }

        classesTotalList.push(classesTotal);
        classesAttendedList.push(classesAttended);
        attendancePctList.push(exactPct);
      }

      await client.query(
        `
        INSERT INTO student_subjects (student_id, subject_id, semester_id, progress_percent, status)
        SELECT $1, * FROM UNNEST($2::int[], $3::int[], $4::int[], $5::text[])
        ON CONFLICT (student_id, subject_id) DO UPDATE SET
          progress_percent = EXCLUDED.progress_percent,
          status = EXCLUDED.status,
          updated_at = NOW()
        `,
        [studentId, subjectIds, subjectSemIds, progressPercents, subjectStatuses]
      );

      await client.query(
        `
        INSERT INTO academic_results (
          student_id, subject_id, semester_id, internal_marks, external_marks,
          total_marks, grade_letter, grade_points, credits_earned, passed
        )
        SELECT $1, * FROM UNNEST(
          $2::int[], $3::int[], $4::numeric[], $5::numeric[],
          $6::numeric[], $7::text[], $8::numeric[], $9::int[], $10::boolean[]
        )
        ON CONFLICT (student_id, subject_id) DO UPDATE SET
          internal_marks = EXCLUDED.internal_marks,
          external_marks = EXCLUDED.external_marks,
          total_marks = EXCLUDED.total_marks,
          grade_letter = EXCLUDED.grade_letter,
          grade_points = EXCLUDED.grade_points,
          credits_earned = EXCLUDED.credits_earned,
          passed = EXCLUDED.passed
        `,
        [
          studentId,
          subjectIds,
          subjectSemIds,
          internalMarksList,
          externalMarksList,
          totalMarksList,
          gradeLetters,
          gradePointsList,
          creditsEarnedList,
          passedList,
        ]
      );

      await client.query(
        `
        INSERT INTO attendance (
          student_id, subject_id, semester_id, classes_total, classes_attended, attendance_percent
        )
        SELECT $1, * FROM UNNEST($2::int[], $3::int[], $4::int[], $5::int[], $6::numeric[])
        ON CONFLICT (student_id, subject_id) DO UPDATE SET
          classes_total = EXCLUDED.classes_total,
          classes_attended = EXCLUDED.classes_attended,
          attendance_percent = EXCLUDED.attendance_percent,
          updated_at = NOW()
        `,
        [studentId, subjectIds, subjectSemIds, classesTotalList, classesAttendedList, attendancePctList]
      );

      const overallCgpa = Number((weightedGradePoints / totalCreditsAllSem).toFixed(2));
      const overallAttendance = Number(((currentSemAttended / currentSemTotal) * 100).toFixed(2));

      await client.query(
        `
        UPDATE student_profiles
        SET overall_cgpa = $1, overall_attendance = $2, updated_at = NOW()
        WHERE id = $3
        `,
        [overallCgpa, overallAttendance, studentId]
      );

      // Study Plan + Sessions (idempotent)
      const planRes = await client.query<{ id: number }>(
        `
        INSERT INTO study_plans (student_id, semester_id, title, weekly_target_hours, focus_window)
        VALUES ($1, $2, 'Semester 6 Weekly Focus Plan', $3, 'Afternoon (2:00 PM - 6:00 PM)')
        ON CONFLICT (student_id) DO UPDATE SET
          semester_id = EXCLUDED.semester_id,
          weekly_target_hours = EXCLUDED.weekly_target_hours
        RETURNING id
        `,
        [studentId, currentSemesterId, stu.profileType === "support" ? 22 : 18]
      );
      const planId = planRes.rows[0].id;

      const sem6Subs = subjectList.filter((s) => s.semesterNumber === 6);

      const sessionCount = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM study_sessions WHERE student_id = $1`,
        [studentId]
      );
      if (Number(sessionCount.rows[0].count) === 0) {
        await client.query(
          `
          INSERT INTO study_sessions (study_plan_id, student_id, subject_id, session_time, duration, activity, reason, session_bucket, status)
          VALUES
            ($1, $2, $3, '2:00 PM - 4:00 PM', '2 hours', 'Review Distributed Consensus & Raft', 'Aligns with upcoming System Design & Distributed Systems milestones.', 'Today', 'Scheduled'),
            ($1, $2, $4, '5:00 PM - 6:00 PM', '1 hour', 'Cloud Security Lab Preparation', 'Lab submission approaching this week.', 'Today', 'Scheduled'),
            ($1, $2, $5, '10:00 AM - 11:30 AM', '1.5 hours', 'System Design Case Walkthrough', 'Weekly architectural practice block.', 'This Week', 'Completed')
          `,
          [planId, studentId, sem6Subs[3].id, sem6Subs[0].id, sem6Subs[2].id]
        );
      }

      // Tasks & Assignments (idempotent)
      const taskCount = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM tasks WHERE student_id = $1`,
        [studentId]
      );
      if (Number(taskCount.rows[0].count) === 0) {
        const hasOverdue = stu.riskLevel === "At Risk" || stu.riskLevel === "Needs Attention";
        await client.query(
          `
          INSERT INTO tasks (student_id, subject_id, title, description, due_label, due_date, priority, status, progress, effort)
          VALUES
            ($1, $2, 'Complete Cloud Computing Architecture Lab', 'Deploy containerized service blueprint and document scaling metrics.', 'Today, 11:59 PM', CURRENT_DATE, 'High', 'Pending', 30, '2 hours'),
            ($1, $3, 'Read Information Security Threat Model Notes', 'Summarize zero-trust principles for seminar discussion.', 'Tomorrow, 10:00 AM', CURRENT_DATE + 1, 'Medium', 'In Progress', 60, '1.5 hours'),
            ($1, $4, 'System Design Caching & Sharding Exercise', 'Prepare latency estimation and partition strategy.', 'Next Week', CURRENT_DATE + 5, 'Medium', 'Completed', 100, '2 hours'),
            ($1, $5, 'Distributed Systems Replication Quiz Prep', 'Complete practice problem set on quorum consistency.', $6, CURRENT_DATE - 1, 'High', $7, $8, '1 hour')
          `,
          [
            studentId,
            sem6Subs[0].id,
            sem6Subs[1].id,
            sem6Subs[2].id,
            sem6Subs[3].id,
            hasOverdue ? "Yesterday" : "Friday, 5:00 PM",
            hasOverdue ? "Overdue" : "Pending",
            hasOverdue ? 45 : 20,
          ]
        );
      }

      const assignCount = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM assignments WHERE student_id = $1`,
        [studentId]
      );
      if (Number(assignCount.rows[0].count) === 0) {
        await client.query(
          `
          INSERT INTO assignments (student_id, subject_id, title, due_date, status, score, max_score)
          VALUES
            ($1, $2, 'Cloud Deployment Benchmark Report', CURRENT_DATE + 3, 'Pending', NULL, 100),
            ($1, $3, 'System Design Scalability Blueprint', CURRENT_DATE - 5, 'Graded', $4, 100)
          `,
          [studentId, sem6Subs[0].id, sem6Subs[2].id, stu.semesterBaseMarks[5]]
        );
      }

      // Goals & Milestones (idempotent)
      const goalCount = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM goals WHERE student_id = $1`,
        [studentId]
      );
      if (Number(goalCount.rows[0].count) === 0) {
        const g1 = await client.query<{ id: number }>(
          `
          INSERT INTO goals (student_id, title, description, skill, deadline, progress, status)
          VALUES ($1, 'Master Distributed Systems & Raft', 'Build fluency in fault-tolerant replication and consensus algorithms.', 'Distributed Architecture', 'End of Month', 33, 'Active')
          RETURNING id
          `,
          [studentId]
        );
        await client.query(
          `
          INSERT INTO goal_milestones (goal_id, title, is_completed, sort_order)
          VALUES
            ($1, 'Read replication & consensus chapters', TRUE, 1),
            ($1, 'Complete fault-tolerance lab simulation', FALSE, 2),
            ($1, 'Pass module evaluation quiz', FALSE, 3)
          `,
          [g1.rows[0].id]
        );

        const g2 = await client.query<{ id: number }>(
          `
          INSERT INTO goals (student_id, title, description, skill, deadline, progress, status)
          VALUES ($1, 'Achieve Target Semester Standing', 'Maintain consistent attendance and assignment discipline across Semester 6.', 'Academic Consistency', 'End of Semester', 50, 'Active')
          RETURNING id
          `,
          [studentId]
        );
        await client.query(
          `
          INSERT INTO goal_milestones (goal_id, title, is_completed, sort_order)
          VALUES
            ($1, 'Complete midterm milestones on schedule', TRUE, 1),
            ($1, 'Maintain >= 85% attendance in all core labs', FALSE, 2)
          `,
          [g2.rows[0].id]
        );
      }

      // Mentor Reviews, Strengths, Improvement Areas (idempotent)
      const revCount = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM mentor_reviews WHERE student_id = $1`,
        [studentId]
      );
      if (Number(revCount.rows[0].count) === 0) {
        const revRes = await client.query<{ id: number }>(
          `
          INSERT INTO mentor_reviews (
            mentor_id, student_id, overall_remarks, recommended_actions, review_date, review_status, risk_level
          )
          VALUES ($1, $2, $3, $4, CURRENT_DATE, $5, $6)
          RETURNING id
          `,
          [
            mentorId,
            studentId,
            stu.mentorRemark,
            stu.recommendedAction,
            stu.riskLevel === "At Risk" || stu.riskLevel === "Needs Attention"
              ? "Follow-Up Required"
              : "Published",
            stu.riskLevel,
          ]
        );
        const reviewId = revRes.rows[0].id;

        for (const str of stu.strengths) {
          await client.query(
            `
            INSERT INTO student_feedback (mentor_id, student_id, review_id, category, feedback_text)
            VALUES ($1, $2, $3, 'Strength', $4)
            `,
            [mentorId, studentId, reviewId, str]
          );
        }

        await client.query(
          `
          INSERT INTO student_feedback (mentor_id, student_id, review_id, category, feedback_text)
          VALUES ($1, $2, $3, 'Recommendation', $4)
          `,
          [mentorId, studentId, reviewId, stu.recommendedAction]
        );

        for (const area of stu.improvementAreas) {
          await client.query(
            `
            INSERT INTO improvement_areas (mentor_id, student_id, review_id, area_title, details, priority, status)
            VALUES ($1, $2, $3, $4, $5, $6, 'Open')
            `,
            [mentorId, studentId, reviewId, area.areaTitle, area.details, area.priority]
          );
        }
      }

      // Student Achievements (idempotent)
      const achCount = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM student_achievements WHERE student_id = $1`,
        [studentId]
      );
      if (Number(achCount.rows[0].count) === 0) {
        await client.query(
          `
          INSERT INTO student_achievements (student_id, title, category, description, awarded_date)
          VALUES ($1, $2, $3, $4, CURRENT_DATE - 14)
          `,
          [
            studentId,
            stu.achievementTitle,
            stu.achievementCategory,
            `Recognized for ${stu.achievementTitle.toLowerCase()} in B.Tech CSE cohort.`,
          ]
        );
      }

      // Saved resource sample (idempotent)
      if (seededResourceIds[0]) {
        await client.query(
          `
          INSERT INTO student_saved_resources (student_id, resource_id)
          VALUES ($1, $2)
          ON CONFLICT (student_id, resource_id) DO NOTHING
          `,
          [studentId, seededResourceIds[sIdx % seededResourceIds.length]]
        );
      }

      // Notifications for student (idempotent)
      const notifCount = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM notifications WHERE user_id = $1`,
        [studentUserId]
      );
      if (Number(notifCount.rows[0].count) === 0) {
        await client.query(
          `
          INSERT INTO notifications (user_id, title, message, type, is_read)
          VALUES
            ($1, 'Assignment Due Soon', 'Cloud Computing Architecture Lab is due today at 11:59 PM.', 'Alert', FALSE),
            ($1, 'Mentor Review Available', 'Sanskar Verma published updated feedback on your Semester 6 progress.', 'Message', FALSE),
            ($1, 'Study Plan Reminder', '2:00 PM Distributed Systems review block scheduled.', 'Reminder', TRUE)
          `,
          [studentUserId]
        );
      }

      // Interventions & Meetings for Watchlist/Excelling showcase (idempotent)
      const intCount = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM interventions WHERE student_id = $1`,
        [studentId]
      );
      if (Number(intCount.rows[0].count) === 0 && (stu.riskLevel === "At Risk" || stu.riskLevel === "Needs Attention" || sIdx === 0)) {
        const isAtRisk = stu.riskLevel === "At Risk";
        const isNeedsAttention = stu.riskLevel === "Needs Attention";
        await client.query(
          `
          INSERT INTO interventions (
            mentor_id, student_id, intervention_type, title, evidence, action_taken,
            follow_up_task, follow_up_due, outcome_summary, outcome_status, status
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          `,
          [
            mentorId,
            studentId,
            isAtRisk ? "Attendance" : isNeedsAttention ? "Academic" : "General",
            isAtRisk
              ? "Schedule 1:1 attendance recovery review"
              : isNeedsAttention
              ? "Assign targeted DSA & theory tutoring"
              : "Recognize strong progress & research nomination",
            stu.mentorRemark,
            isAtRisk ? "Initial attendance notice queued" : "Reviewed semester trajectory",
            isAtRisk ? "Verify lecture attendance this week" : "Confirm study milestone completion",
            isAtRisk ? "Today, 5:00 PM" : "Next Week",
            sIdx === 0 ? "Maintained 9.0+ SGPA across all 6 semesters" : null,
            sIdx === 0 ? "Positive" : null,
            sIdx === 0 ? "Completed" : "Pending",
          ]
        );
      }

      const mtgCount = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM meetings WHERE student_id = $1`,
        [studentId]
      );
      if (Number(mtgCount.rows[0].count) === 0 && sIdx < 3) {
        await client.query(
          `
          INSERT INTO meetings (
            mentor_id, student_id, meeting_date, meeting_time, meeting_type, location, purpose, requested_by, status
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, 'MENTOR', 'Scheduled')
          `,
          [
            mentorId,
            studentId,
            sIdx === 1 ? "Today" : "Tomorrow",
            sIdx === 1 ? "2:30 PM" : sIdx === 2 ? "10:00 AM" : "4:00 PM",
            sIdx === 1 ? "Campus" : "Online",
            sIdx === 1 ? "Mentoring Office 3B" : "Google Meet",
            sIdx === 1 ? "Attendance Intervention Check-in" : sIdx === 2 ? "Semester 6 Course Review" : "Capstone Advising",
          ]
        );
      }
    }

    // 6. Mentor Notifications & Announcements & Activity Logs (idempotent)
    const mentorNotifCount = await client.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM notifications WHERE user_id = $1`,
      [mentorUserId]
    );
    if (Number(mentorNotifCount.rows[0].count) === 0) {
      await client.query(
        `
        INSERT INTO notifications (user_id, title, message, type, is_read)
        VALUES
          ($1, '2 At-Risk Attendance Alerts', 'Riya Verma (abc2) and Ishaan Deshmukh (abc8) require attendance intervention.', 'Alert', FALSE),
          ($1, 'Semester 6 Reviews Ready', 'All 10 assigned B.Tech CSE students have updated Semester 6 progress metrics.', 'Reminder', TRUE)
        `,
        [mentorUserId]
      );
    }

    const annCount = await client.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM announcements`
    );
    if (Number(annCount.rows[0].count) === 0) {
      await client.query(
        `
        INSERT INTO announcements (created_by, title, content, audience, priority)
        VALUES
          ($1, 'Semester 6 Mid-Term Review Window Open', 'Faculty mentors are publishing mid-semester progress feedback and attendance advisories through Friday.', 'ALL', 'Important'),
          ($1, 'System Design & Cloud Lab Workshops', 'Optional lab clinics run Wednesdays 4:00 PM in Block C for Semester 6 CSE students.', 'STUDENTS', 'Normal')
        `,
        [adminUserId]
      );
    }

    const logCount = await client.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM activity_logs`
    );
    if (Number(logCount.rows[0].count) === 0) {
      await client.query(
        `
        INSERT INTO activity_logs (actor_user_id, actor_login_id, action, resource_type, resource_id, details, status)
        VALUES
          ($1, 'nitish1', 'SEED', 'Database', '12-users', 'Seeded 10 students, 1 mentor, 1 admin, and 6 semesters of B.Tech CSE data', 'Success'),
          ($2, 'sanskar1', 'REVIEW', 'MentorReview', 'cohort', 'Published baseline Semester 6 mentor reviews for assigned students', 'Success')
        `,
        [adminUserId, mentorUserId]
      );
    }
  });

  console.log("Demo database seed completed cleanly (10 students, 1 mentor, 1 admin, 6 semesters).");
}

if (require.main === module) {
  seedDatabase()
    .then(async () => {
      await closePool();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("Seed failed:", err instanceof Error ? err.message : err);
      await closePool();
      process.exit(1);
    });
}
