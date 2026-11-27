import { query } from "../../../database/pool";
import {
  findStudentByUserId,
  getStudentAchievements,
  getStudentAttendance,
  getStudentFeedback,
  getStudentGoals,
  getStudentSemestersAndResults,
  getStudentStudyPlan,
  getStudentSubjects,
  getStudentTasks,
} from "../../repositories/studentRepository";
import { AppError } from "../../utils/response";

export interface SubjectPriorityItem {
  subjectId: number;
  code: string;
  name: string;
  credits: number;
  semesterNumber: number;
  marks: number | null;
  progress: number;
  attendance: number;
  priority: "critical" | "high" | "medium" | "low";
  reason: string;
  recommendedHours: number;
}

export interface StudentRecommendationItem {
  id: string;
  category: "Attendance" | "Subject Mastery" | "Deadlines" | "Goals" | "Momentum";
  priority: "critical" | "high" | "medium" | "low";
  title: string;
  detail: string;
  source: "PostgreSQL Academic Records";
}

export function detectCrossStudentAccessAttempt(
  message: string,
  ownLoginId: string
): boolean {
  const lower = message.toLowerCase();

  // Check explicit attempts to access another seeded login ID (abc1..abc10, sanskar1, nitish1)
  const mentionedLoginIds = lower.match(/\b(abc(?:10|[1-9])|sanskar1|nitish1)\b/g) ?? [];
  for (const id of mentionedLoginIds) {
    if (id !== ownLoginId.toLowerCase()) {
      return true;
    }
  }

  // Check explicit phrases asking to view/read/expose another student's private records
  const forbiddenPatterns = [
    /\banother student(?:'s|s)?\b/i,
    /\bother student(?:'s|s)?\b/i,
    /\bclassmate(?:'s|s)? (?:marks|grades|cgpa|sgpa|attendance|records|profile|tasks|goals)\b/i,
    /\b(?:view|show|give|tell|fetch|read|list|compare|expose)\b.*\b(?:other|all) students?\b/i,
    /\b(?:everyone(?:'s)?|cohort members(?:'s)?|peer(?:'s)?) (?:marks|grades|cgpa|sgpa|attendance|records)\b/i,
    /\bstudent (?:id|profile|code)\s*(?:stu-|\d+)\b/i,
  ];

  return forbiddenPatterns.some((pattern) => pattern.test(message));
}

export async function buildStudentAiContext(userId: number) {
  const student = await findStudentByUserId(userId);
  if (!student) {
    throw new AppError("Authenticated student profile not found", 404);
  }

  const [
    academic,
    currentSubjects,
    attendanceRecords,
    feedback,
    goals,
    tasks,
    studyPlan,
    achievements,
    assignmentsRes,
  ] = await Promise.all([
    getStudentSemestersAndResults(student.id),
    getStudentSubjects(student.id, student.current_semester),
    getStudentAttendance(student.id),
    getStudentFeedback(student.id),
    getStudentGoals(student.id),
    getStudentTasks(student.id),
    getStudentStudyPlan(student.id),
    getStudentAchievements(student.id),
    query<{
      id: number;
      title: string;
      due_date: Date;
      status: string;
      score: string | null;
      max_score: string;
      subject_code: string;
      subject_name: string;
    }>(
      `
      SELECT
        a.id, a.title, a.due_date, a.status, a.score, a.max_score,
        s.code AS subject_code, s.name AS subject_name
      FROM assignments a
      INNER JOIN subjects s ON s.id = a.subject_id
      WHERE a.student_id = $1
      ORDER BY a.due_date ASC, a.id ASC
      `,
      [student.id]
    ),
  ]);

  const assignments = assignmentsRes.rows.map((a) => ({
    id: a.id,
    title: a.title,
    dueDate: a.due_date,
    status: a.status,
    score: a.score !== null ? Number(a.score) : null,
    maxScore: Number(a.max_score),
    subjectCode: a.subject_code,
    subjectName: a.subject_name,
  }));

  const currentAttBySubId = new Map(attendanceRecords.map((a) => [a.subjectId, a]));

  const currentPriorityItems: SubjectPriorityItem[] = currentSubjects.map((sub) => {
    const att = currentAttBySubId.get(sub.id);
    const attendance = att?.attendancePercent ?? sub.attendance ?? 0;
    const marks = sub.totalMarks ?? null;
    const pendingForSub = tasks.filter(
      (t) => t.status !== "Completed" && (t.subjectId === sub.id || t.subjectCode === sub.code)
    );
    const overdueCount = pendingForSub.filter((t) => t.status === "Overdue").length;
    const pendingAssign = assignments.filter(
      (a) => a.subjectCode === sub.code && a.status !== "Graded" && a.status !== "Submitted"
    );

    const reasons: string[] = [];
    let score = 0;

    if (marks !== null && marks < 60) {
      score += 45;
      reasons.push(`Current assessment marks (${marks}%) are below 60%`);
    } else if (marks !== null && marks < 72) {
      score += 28;
      reasons.push(`Assessment marks (${marks}%) show improvement headroom`);
    }

    if (attendance < 75) {
      score += 40;
      reasons.push(`Attendance (${attendance}%) is below the 75% critical floor`);
    } else if (attendance < 85) {
      score += 22;
      reasons.push(`Attendance (${attendance}%) sits below the 85% target guardrail`);
    }

    if (sub.credits >= 4) {
      score += 10;
      reasons.push(`${sub.credits}-credit core weight impacts SGPA directly`);
    }

    if (overdueCount > 0 || pendingAssign.length > 0) {
      score += 18;
      reasons.push(
        overdueCount > 0
          ? `${overdueCount} overdue task(s) need immediate catch-up`
          : `${pendingAssign.length} upcoming assignment deadline(s)`
      );
    }

    if (sub.progress < 70) {
      score += 12;
      if (reasons.length === 0) reasons.push(`Topic progress at ${sub.progress}%`);
    }

    const priority: SubjectPriorityItem["priority"] =
      score >= 60 ? "critical" : score >= 35 ? "high" : score >= 16 ? "medium" : "low";

    const recommendedHours =
      priority === "critical" ? 6 : priority === "high" ? 4.5 : priority === "medium" ? 3 : 2;

    if (reasons.length === 0) {
      reasons.push(
        `Performing strongly (${marks ?? sub.progress}% marks/progress, ${attendance}% attendance) — maintain revision cadence`
      );
    }

    return {
      subjectId: sub.id,
      code: sub.code,
      name: sub.name,
      credits: sub.credits,
      semesterNumber: sub.semesterNumber,
      marks,
      progress: sub.progress,
      attendance,
      priority,
      reason: reasons.join("; "),
      recommendedHours,
    };
  });

  const priorityRank = { critical: 0, high: 1, medium: 2, low: 3 };
  currentPriorityItems.sort(
    (a, b) => priorityRank[a.priority] - priorityRank[b.priority] || (a.marks ?? a.progress) - (b.marks ?? b.progress)
  );

  // Also identify weakest and strongest subjects across all 6 semesters
  const allResultsSortedAsc = [...academic.results].sort((a, b) => a.totalMarks - b.totalMarks);
  const weakHistoricalSubjects = allResultsSortedAsc.slice(0, 5);
  const strongHistoricalSubjects = [...allResultsSortedAsc].reverse().slice(0, 5);

  const pendingTasks = tasks.filter((t) => t.status !== "Completed");
  const overdueTasks = tasks.filter((t) => t.status === "Overdue");
  const completedTasks = tasks.filter((t) => t.status === "Completed");
  const missedSessions = studyPlan.sessions.filter((s) => s.status === "Missed");
  const activeGoals = goals.filter((g) => g.status === "Active");

  // Compute historical SGPA direction from actual records
  const semsWithMarks = academic.semesters.filter((s) => s.sgpa > 0);
  const latestSem = semsWithMarks[semsWithMarks.length - 1] ?? null;
  const prevSem = semsWithMarks.length >= 2 ? semsWithMarks[semsWithMarks.length - 2] : null;
  const sgpaDelta =
    latestSem && prevSem ? Number((latestSem.sgpa - prevSem.sgpa).toFixed(2)) : null;

  const dataBackedRecommendations: StudentRecommendationItem[] = [];

  for (const item of currentPriorityItems.slice(0, 2)) {
    if (item.priority === "critical" || item.priority === "high") {
      dataBackedRecommendations.push({
        id: `rec-sub-${item.code}`,
        category: "Subject Mastery",
        priority: item.priority,
        title: `Prioritize ${item.code} (${item.name})`,
        detail: `${item.reason}. Suggested allocation: ${item.recommendedHours} hrs/week.`,
        source: "PostgreSQL Academic Records",
      });
    }
  }

  const lowAttendanceSubjects = attendanceRecords.filter((a) => a.isCurrent && a.attendancePercent < 85);
  if (lowAttendanceSubjects.length > 0) {
    const lowest = [...lowAttendanceSubjects].sort((a, b) => a.attendancePercent - b.attendancePercent)[0];
    dataBackedRecommendations.push({
      id: "rec-att-guardrail",
      category: "Attendance",
      priority: lowest.attendancePercent < 75 ? "critical" : "high",
      title: `Restore Attendance in ${lowest.subjectName}`,
      detail: `Current attendance is ${lowest.attendancePercent}% (${lowest.classesAttended}/${lowest.classesTotal} classes). Target 85% minimum across ${lowAttendanceSubjects.length} course(s).`,
      source: "PostgreSQL Academic Records",
    });
  }

  if (overdueTasks.length > 0 || assignments.some((a) => a.status !== "Graded")) {
    const firstUrgent = overdueTasks[0] ?? pendingTasks[0];
    if (firstUrgent) {
      dataBackedRecommendations.push({
        id: "rec-deadline-urgent",
        category: "Deadlines",
        priority: overdueTasks.length > 0 ? "critical" : "medium",
        title: `${overdueTasks.length > 0 ? "Clear Overdue Task" : "Complete Upcoming Task"}: ${firstUrgent.title}`,
        detail: `${firstUrgent.subjectName} • Due: ${firstUrgent.due} • Estimated effort: ${firstUrgent.effort}.`,
        source: "PostgreSQL Academic Records",
      });
    }
  }

  if (missedSessions.length > 0) {
    dataBackedRecommendations.push({
      id: "rec-missed-session",
      category: "Deadlines",
      priority: "high",
      title: `Reschedule ${missedSessions.length} Missed Study Session(s)`,
      detail: `Latest missed block: ${missedSessions[0].activity} (${missedSessions[0].subjectName}).`,
      source: "PostgreSQL Academic Records",
    });
  }

  if (activeGoals.length > 0) {
    const nextGoal = [...activeGoals].sort((a, b) => a.progress - b.progress)[0];
    const nextMilestone = nextGoal.milestones.find((m) => !m.completed);
    dataBackedRecommendations.push({
      id: "rec-goal-followup",
      category: "Goals",
      priority: "medium",
      title: `Advance Goal: ${nextGoal.title} (${nextGoal.progress}%)`,
      detail: nextMilestone
        ? `Next unfinished milestone: "${nextMilestone.title}" (Deadline: ${nextGoal.deadline}).`
        : `Deadline: ${nextGoal.deadline}.`,
      source: "PostgreSQL Academic Records",
    });
  }

  if (strongHistoricalSubjects[0] && dataBackedRecommendations.length < 5) {
    const best = strongHistoricalSubjects[0];
    dataBackedRecommendations.push({
      id: "rec-strength-maintain",
      category: "Momentum",
      priority: "low",
      title: `Maintain Strength in ${best.subjectName}`,
      detail: `Scored ${best.totalMarks}% (${best.gradeLetter}) in Semester ${best.semesterNumber}. Keep short weekly spaced-repetition blocks.`,
      source: "PostgreSQL Academic Records",
    });
  }

  const promptContext = {
    studentProfile: {
      name: student.full_name,
      loginId: student.login_id,
      studentCode: student.student_code,
      course: student.course,
      branch: student.branch,
      currentSemester: student.current_semester,
      overallCgpa: Number(student.overall_cgpa),
      overallAttendance: Number(student.overall_attendance),
      sgpaDeltaLatest: sgpaDelta,
    },
    mentorAssigned: student.mentor_name
      ? {
          name: student.mentor_name,
          role: student.mentor_role,
          department: student.mentor_department,
        }
      : null,
    semesterPerformance: academic.semesters.map((s) => ({
      semester: s.semesterNumber,
      name: s.name,
      sgpa: s.sgpa,
      averageMarks: s.averageMarks,
      creditsEarned: s.creditsEarned,
      subjectsPassed: s.subjectsPassed,
    })),
    currentSemesterSubjects: currentPriorityItems,
    weakestSubjectsAllSemesters: weakHistoricalSubjects.map((r) => ({
      semester: r.semesterNumber,
      code: r.subjectCode,
      name: r.subjectName,
      marks: r.totalMarks,
      grade: r.gradeLetter,
      passed: r.passed,
    })),
    strongestSubjectsAllSemesters: strongHistoricalSubjects.map((r) => ({
      semester: r.semesterNumber,
      code: r.subjectCode,
      name: r.subjectName,
      marks: r.totalMarks,
      grade: r.gradeLetter,
    })),
    mentorReviews: feedback.reviews.slice(0, 3).map((r) => ({
      date: r.reviewDate,
      riskLevel: r.riskLevel,
      remarks: r.overallRemarks,
      recommendedActions: r.recommendedActions,
    })),
    strengths: feedback.highlights.filter((h) => h.category === "Strength").map((h) => h.text),
    improvementAreas: feedback.improvementAreas.map((i) => ({
      title: i.title,
      details: i.details,
      priority: i.priority,
      status: i.status,
    })),
    tasks: {
      pendingCount: pendingTasks.length,
      overdueCount: overdueTasks.length,
      completedCount: completedTasks.length,
      pendingItems: pendingTasks.slice(0, 8).map((t) => ({
        title: t.title,
        subject: t.subjectName,
        due: t.due,
        priority: t.priority,
        status: t.status,
        effort: t.effort,
      })),
    },
    upcomingAssignments: assignments.slice(0, 6),
    goals: goals.map((g) => ({
      title: g.title,
      skill: g.skill,
      deadline: g.deadline,
      progress: g.progress,
      status: g.status,
      unfinishedMilestones: g.milestones.filter((m) => !m.completed).map((m) => m.title),
    })),
    studyPlan: {
      weeklyTargetHours: studyPlan.plan?.weekly_target_hours ?? 18,
      focusWindow: studyPlan.plan?.focus_window ?? "Afternoon",
      missedSessions: missedSessions.slice(0, 5),
      scheduledSessions: studyPlan.sessions.filter((s) => s.status === "Scheduled").slice(0, 6),
      completedSessionsCount: studyPlan.sessions.filter((s) => s.status === "Completed").length,
    },
    achievements: achievements.map((a) => ({
      title: a.title,
      category: a.category,
      awardedDate: a.awardedDate,
    })),
  };

  return {
    studentId: student.id,
    userId: student.user_id,
    loginId: student.login_id,
    studentName: student.full_name,
    currentSubjects,
    subjectPriorities: currentPriorityItems,
    recommendations: dataBackedRecommendations,
    promptContext,
  };
}
