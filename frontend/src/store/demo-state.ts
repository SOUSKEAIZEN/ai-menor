import { create } from "zustand";
import {
  mentorApi,
  studentApi,
  type StudentAchievementDto,
  type StudentFeedbackResponse,
  type StudentSemesterSummary,
  type StudentAcademicResult,
} from "@/lib/portal-api";

export type TaskStatus = "Pending" | "In Progress" | "Completed" | "Overdue";
export type Priority = "High" | "Medium" | "Low";

export interface Task {
  id: number;
  title: string;
  subjectId: string;
  subjectNumericId?: number | null;
  subjectName: string;
  due: string;
  priority: Priority;
  status: TaskStatus;
  progress: number;
  effort: string;
}

export interface Milestone {
  id: number;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: number;
  title: string;
  description: string;
  progress: number;
  deadline: string;
  status: "Active" | "Completed";
  milestones: Milestone[];
  skill: string;
  relatedTasks: number[];
}

export interface StudySession {
  id: number;
  time: string;
  subjectId: string;
  subjectName: string;
  activity: string;
  duration: string;
  reason: string;
  status: "Scheduled" | "Completed" | "Missed";
  date: "Today" | "This Week" | "Upcoming";
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: "Alert" | "Message" | "Reminder";
  time: string;
  read: boolean;
}

export interface Subject {
  id: string;
  numericId?: number;
  name: string;
  code: string;
  credits: number;
  semesterNumber?: number;
  progress: number;
  attendance: number;
  totalMarks?: number;
  gradeLetter?: string;
  status: "Strong" | "Average" | "Needs Attention";
  topics: { name: string; progress: number }[];
}

export interface Resource {
  id: number;
  title: string;
  subjectId: string;
  subjectName: string;
  type: string;
  difficulty: string;
  duration: string;
  why: string;
  saved: boolean;
}

export interface Mentee {
  id: string;
  name: string;
  loginId?: string;
  studentCode?: string;
  gpa: string;
  attendance: number;
  trend: "up" | "down" | "stable";
  status: "At Risk" | "Needs Attention" | "On Track" | "Excelling";
  aiBrief: string;
}

export interface MentoringPriority {
  id: string;
  menteeId: string;
  menteeName: string;
  type: "Academic" | "Attendance" | "Wellbeing" | "General";
  suggestion: string;
  evidence: string;
  status: "Pending" | "Actioned" | "Dismissed";
}

export interface MentorMeeting {
  id: string;
  studentId?: number;
  menteeName: string;
  date: string;
  time: string;
  type: "Online" | "Physical" | "Campus";
  location: string;
  purpose: string;
  status: "Scheduled" | "Completed" | "Requested" | "Cancelled";
}

export interface FollowUp {
  id: string;
  menteeName: string;
  task: string;
  dueDate: string;
  status: "Pending" | "Completed" | "Overdue";
}

export interface InterventionOutcome {
  id: string;
  menteeName: string;
  intervention: string;
  date: string;
  outcome: string;
  status: "Positive" | "Neutral" | "Negative";
}

interface DemoState {
  loadingStudent: boolean;
  loadingMentor: boolean;
  hasHydratedStudent: boolean;
  hasHydratedMentor: boolean;
  studentError: string | null;
  mentorError: string | null;

  mentees: Mentee[];
  mentoringPriorities: MentoringPriority[];
  mentorMeetings: MentorMeeting[];
  mentorFollowUps: FollowUp[];
  interventionOutcomes: InterventionOutcome[];

  user: {
    name: string;
    loginId: string;
    email: string;
    studentCode: string;
    course: string;
    branch: string;
    currentSemester: number;
    gpa: string;
    overallAttendance: number;
    subjectsPassed: number;
    goalsAchieved: number;
  };
  semesters: StudentSemesterSummary[];
  results: StudentAcademicResult[];
  feedback: StudentFeedbackResponse | null;
  achievements: StudentAchievementDto[];
  subjects: Subject[];
  tasks: Task[];
  goals: Goal[];
  studySessions: StudySession[];
  resources: Resource[];
  notifications: Notification[];
  mentor: {
    name: string;
    role: string;
    department: string;
    expertise: string[];
    availability: string;
    nextMeeting: string;
  };

  hydrateStudentData: (force?: boolean) => Promise<void>;
  hydrateMentorData: (force?: boolean) => Promise<void>;
  resetSessionState: () => void;

  dismissPriority: (id: string) => void;
  actionPriority: (id: string, action: string) => void;
  completeFollowUp: (id: string) => void;
  completeTask: (taskId: number) => void;
  updateTaskProgress: (taskId: number, progress: number) => void;
  createTask: (input: { title: string; subjectNumericId?: number | null; dueLabel: string }) => Promise<void>;
  toggleGoalMilestone: (goalId: number, milestoneId: number) => void;
  createGoal: (input: { title: string; description: string; skill: string; deadline: string }) => Promise<void>;
  completeStudySession: (sessionId: number) => void;
  createStudySession: (input: {
    subjectNumericId?: number | null;
    sessionTime: string;
    duration: string;
    activity: string;
  }) => Promise<void>;
  markNotificationRead: (notificationId: number) => void;
  markAllNotificationsRead: () => void;
  toggleResourceSaved: (resourceId: number) => void;
  requestMentorMeeting: (date: string, time: string, purpose: string) => Promise<void>;
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export const useDemoStore = create<DemoState>((set, get) => ({
  loadingStudent: false,
  loadingMentor: false,
  hasHydratedStudent: false,
  hasHydratedMentor: false,
  studentError: null,
  mentorError: null,

  mentees: [],
  mentoringPriorities: [],
  mentorMeetings: [],
  mentorFollowUps: [],
  interventionOutcomes: [],

  user: {
    name: "Student",
    loginId: "",
    email: "",
    studentCode: "",
    course: "B.Tech",
    branch: "Computer Science & Engineering",
    currentSemester: 6,
    gpa: "0.00",
    overallAttendance: 0,
    subjectsPassed: 0,
    goalsAchieved: 0,
  },
  semesters: [],
  results: [],
  feedback: null,
  achievements: [],
  mentor: {
    name: "Sanskar Verma",
    role: "Senior Academic Mentor",
    department: "Computer Science & Engineering",
    expertise: ["System Design", "Distributed Systems", "Career Advising"],
    availability: "Mon, Wed, Fri (2:00 PM - 5:00 PM)",
    nextMeeting: "Tomorrow, 2:00 PM",
  },
  subjects: [],
  tasks: [],
  goals: [],
  studySessions: [],
  resources: [],
  notifications: [],

  hydrateStudentData: async (force = false) => {
    const state = get();
    if (state.loadingStudent || (state.hasHydratedStudent && !force)) return;
    set({ loadingStudent: true, studentError: null });
    try {
      const [overview, semestersData, feedbackData, resourcesData, achievementsData] =
        await Promise.all([
          studentApi.getOverview(),
          studentApi.getSemesters(),
          studentApi.getFeedback(),
          studentApi.getResources(),
          studentApi.getAchievements(),
        ]);

      set({
        loadingStudent: false,
        hasHydratedStudent: true,
        user: {
          name: overview.user.name,
          loginId: overview.user.loginId,
          email: overview.user.email,
          studentCode: overview.user.studentCode,
          course: overview.user.course,
          branch: overview.user.branch,
          currentSemester: overview.user.currentSemester,
          gpa: overview.user.gpa,
          overallAttendance: overview.user.overallAttendance,
          subjectsPassed: overview.user.subjectsPassed,
          goalsAchieved: overview.user.goalsAchieved,
        },
        mentor: overview.mentor,
        subjects: overview.subjects.map((s) => ({
          id: s.code.toLowerCase(),
          numericId: s.id,
          name: s.name,
          code: s.code,
          credits: s.credits,
          semesterNumber: s.semesterNumber,
          progress: s.progress,
          attendance: s.attendance,
          totalMarks: s.totalMarks,
          gradeLetter: s.gradeLetter,
          status: s.status,
          topics: [
            { name: `${s.name} Foundations`, progress: Math.min(100, s.progress + 8) },
            { name: `${s.name} Applied Labs`, progress: Math.max(25, s.progress - 6) },
          ],
        })),
        tasks: overview.tasks.map((t) => ({
          id: t.id,
          title: t.title,
          subjectId: t.subjectCode.toLowerCase(),
          subjectNumericId: t.subjectId,
          subjectName: t.subjectName,
          due: t.due,
          priority: t.priority,
          status: t.status,
          progress: t.progress,
          effort: t.effort,
        })),
        goals: overview.goals.map((g) => ({
          ...g,
          relatedTasks: [],
        })),
        studySessions: overview.studySessions.map((s) => ({
          id: s.id,
          time: s.time,
          subjectId: s.subjectCode.toLowerCase(),
          subjectName: s.subjectName,
          activity: s.activity,
          duration: s.duration,
          reason: s.reason,
          status: s.status,
          date: s.date,
        })),
        notifications: overview.notifications.map((n) => ({
          id: n.id,
          title: n.title,
          message: n.message,
          type: n.type,
          time: formatRelativeTime(n.created_at),
          read: n.is_read,
        })),
        resources: resourcesData.resources.map((r) => ({
          id: r.id,
          title: r.title,
          subjectId: r.subjectCode.toLowerCase(),
          subjectName: r.subjectName,
          type: r.type,
          difficulty: r.difficulty,
          duration: r.duration,
          why: r.why,
          saved: r.saved,
        })),
        semesters: semestersData.semesters,
        results: semestersData.results,
        feedback: feedbackData,
        achievements: achievementsData.achievements,
      });
    } catch (err) {
      set({
        loadingStudent: false,
        studentError: err instanceof Error ? err.message : "Failed to load student data",
      });
    }
  },

  hydrateMentorData: async (force = false) => {
    const state = get();
    if (state.loadingMentor || (state.hasHydratedMentor && !force)) return;
    set({ loadingMentor: true, mentorError: null });
    try {
      const data = await mentorApi.getOverview();
      const pendingPriorities: MentoringPriority[] = data.interventions
        .filter((i) => i.status === "Pending")
        .map((i) => ({
          id: String(i.id),
          menteeId: String(i.studentId),
          menteeName: i.menteeName,
          type:
            i.type === "Academic" || i.type === "Attendance" || i.type === "Wellbeing"
              ? i.type
              : "General",
          suggestion: i.title,
          evidence: i.evidence || i.actionTaken || "Flagged by academic telemetry.",
          status: "Pending",
        }));

      const followUps: FollowUp[] = data.interventions
        .filter((i) => i.followUpTask && (i.status === "Active" || i.status === "Pending"))
        .map((i) => ({
          id: String(i.id),
          menteeName: i.menteeName,
          task: i.followUpTask,
          dueDate: i.followUpDue || "Tomorrow",
          status: i.followUpDue === "Yesterday" ? "Overdue" : "Pending",
        }));

      const outcomes: InterventionOutcome[] = data.interventions
        .filter((i) => i.outcomeStatus)
        .map((i) => ({
          id: String(i.id),
          menteeName: i.menteeName,
          intervention: i.title,
          date: formatRelativeTime(i.createdAt),
          outcome: i.outcomeSummary || i.actionTaken || "Outcome recorded",
          status: i.outcomeStatus || "Neutral",
        }));

      set({
        loadingMentor: false,
        hasHydratedMentor: true,
        mentor: {
          name: data.mentor?.name || "Sanskar Verma",
          role: data.mentor?.role || "Senior Academic Mentor",
          department: data.mentor?.department || "Computer Science & Engineering",
          expertise: data.mentor?.expertise || [],
          availability: data.mentor?.availability || "Mon, Wed, Fri",
          nextMeeting: data.meetings[0]
            ? `${data.meetings[0].date}, ${data.meetings[0].time}`
            : "Today, 2:30 PM",
        },
        mentees: data.mentees.map((m) => ({
          id: String(m.id),
          name: m.name,
          loginId: m.loginId,
          studentCode: m.studentCode,
          gpa: m.gpa,
          attendance: m.attendance,
          trend: m.trend,
          status:
            m.status === "At Risk" ||
            m.status === "Needs Attention" ||
            m.status === "Excelling"
              ? m.status
              : "On Track",
          aiBrief: m.aiBrief,
        })),
        mentoringPriorities: pendingPriorities,
        mentorFollowUps: followUps,
        interventionOutcomes: outcomes,
        mentorMeetings: data.meetings.map((m) => ({
          id: String(m.id),
          studentId: m.studentId,
          menteeName: m.menteeName,
          date: m.date,
          time: m.time,
          type:
            m.type === "Campus" || m.type === "Physical" ? m.type : "Online",
          location: m.location,
          purpose: m.purpose,
          status:
            m.status === "Completed" || m.status === "Requested" || m.status === "Cancelled"
              ? m.status
              : "Scheduled",
        })),
      });
    } catch (err) {
      set({
        loadingMentor: false,
        mentorError: err instanceof Error ? err.message : "Failed to load mentor data",
      });
    }
  },

  dismissPriority: (id) => {
    set((state) => ({
      mentoringPriorities: state.mentoringPriorities.map((p) =>
        p.id === id ? { ...p, status: "Dismissed" } : p
      ),
    }));
    void mentorApi.updateIntervention(Number(id), { status: "Dismissed" });
  },

  actionPriority: (id, action) => {
    set((state) => ({
      mentoringPriorities: state.mentoringPriorities.map((p) =>
        p.id === id ? { ...p, status: "Actioned" } : p
      ),
      mentorFollowUps: [
        {
          id,
          menteeName:
            state.mentoringPriorities.find((p) => p.id === id)?.menteeName || "Student",
          task: `Follow up on: ${action}`,
          dueDate: "Tomorrow",
          status: "Pending",
        },
        ...state.mentorFollowUps,
      ],
    }));
    void mentorApi.updateIntervention(Number(id), {
      status: "Active",
      actionTaken: action,
    });
  },

  completeFollowUp: (id) => {
    set((state) => ({
      mentorFollowUps: state.mentorFollowUps.map((f) =>
        f.id === id ? { ...f, status: "Completed" } : f
      ),
    }));
    void mentorApi.updateIntervention(Number(id), {
      status: "Completed",
      outcomeStatus: "Positive",
      outcomeSummary: "Follow-up completed by mentor",
    });
  },

  completeTask: (taskId) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, status: "Completed", progress: 100 } : t
      ),
    }));
    void studentApi.updateTask(taskId, { status: "Completed", progress: 100 });
  },

  updateTaskProgress: (taskId, progress) => {
    const status: TaskStatus = progress === 100 ? "Completed" : "In Progress";
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, progress, status } : t
      ),
    }));
    void studentApi.updateTask(taskId, { status, progress });
  },

  createTask: async (input) => {
    await studentApi.createTask({
      title: input.title,
      subjectId: input.subjectNumericId ?? null,
      dueLabel: input.dueLabel,
    });
    await get().hydrateStudentData(true);
  },

  toggleGoalMilestone: (goalId, milestoneId) => {
    set((state) => {
      const goals = state.goals.map((g) => {
        if (g.id !== goalId) return g;
        const milestones = g.milestones.map((m) =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );
        const progress = Math.round(
          (milestones.filter((m) => m.completed).length / milestones.length) * 100
        );
        return {
          ...g,
          milestones,
          progress,
          status: (progress === 100 ? "Completed" : "Active") as "Active" | "Completed",
        };
      });
      return { goals };
    });
    void studentApi.toggleMilestone(goalId, milestoneId);
  },

  createGoal: async (input) => {
    await studentApi.createGoal(input);
    await get().hydrateStudentData(true);
  },

  completeStudySession: (sessionId) => {
    set((state) => ({
      studySessions: state.studySessions.map((s) =>
        s.id === sessionId ? { ...s, status: "Completed" } : s
      ),
    }));
    void studentApi.completeStudySession(sessionId);
  },

  createStudySession: async (input) => {
    await studentApi.createStudySession({
      subjectId: input.subjectNumericId ?? null,
      sessionTime: input.sessionTime,
      duration: input.duration,
      activity: input.activity,
    });
    await get().hydrateStudentData(true);
  },

  markNotificationRead: (notificationId) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
    void studentApi.markNotificationRead(notificationId);
  },

  markAllNotificationsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
    void studentApi.markAllNotificationsRead();
  },

  toggleResourceSaved: (resourceId) => {
    set((state) => ({
      resources: state.resources.map((r) =>
        r.id === resourceId ? { ...r, saved: !r.saved } : r
      ),
    }));
    void studentApi.toggleResourceBookmark(resourceId);
  },

  requestMentorMeeting: async (date, time, purpose) => {
    await studentApi.requestMeeting({ date, time, purpose });
    await get().hydrateStudentData(true);
  },

  resetSessionState: () => {
    set({
      hasHydratedStudent: false,
      hasHydratedMentor: false,
      loadingStudent: false,
      loadingMentor: false,
      studentError: null,
      mentorError: null,
      user: {
        name: "Student",
        loginId: "",
        email: "",
        studentCode: "",
        course: "B.Tech",
        branch: "Computer Science & Engineering",
        currentSemester: 6,
        gpa: "0.00",
        overallAttendance: 0,
        subjectsPassed: 0,
        goalsAchieved: 0,
      },
      semesters: [],
      results: [],
      feedback: null,
      achievements: [],
      resources: [],
      subjects: [],
      tasks: [],
      goals: [],
      studySessions: [],
      notifications: [],
      mentees: [],
      mentoringPriorities: [],
      mentorMeetings: [],
      mentorFollowUps: [],
      interventionOutcomes: [],
    });
  },
}));
