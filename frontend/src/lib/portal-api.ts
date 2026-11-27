import { apiRequest } from "./api";

export interface StudentSemesterSummary {
  semesterId: number;
  semesterNumber: number;
  name: string;
  academicTerm: string;
  isCurrent: boolean;
  sgpa: number;
  creditsTotal: number;
  creditsEarned: number;
  averageMarks: number;
  subjectsPassed: number;
}

export interface StudentAcademicResult {
  id: number;
  semesterId: number;
  semesterNumber: number;
  semesterName: string;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  internalMarks: number;
  externalMarks: number;
  totalMarks: number;
  gradeLetter: string;
  gradePoints: number;
  creditsEarned: number;
  passed: boolean;
}

export interface StudentSubjectDto {
  id: number;
  code: string;
  name: string;
  credits: number;
  semesterNumber: number;
  semesterName: string;
  isCurrentSemester: boolean;
  progress: number;
  attendance: number;
  totalMarks: number;
  gradeLetter: string;
  status: "Strong" | "Average" | "Needs Attention";
}

export interface StudentFeedbackResponse {
  reviews: {
    id: number;
    mentorName: string;
    mentorRole: string;
    overallRemarks: string;
    recommendedActions: string;
    reviewDate: string;
    reviewStatus: string;
    riskLevel: string;
  }[];
  highlights: {
    id: number;
    category: string;
    text: string;
    createdAt: string;
  }[];
  improvementAreas: {
    id: number;
    title: string;
    details: string | null;
    priority: string;
    status: string;
  }[];
}

export interface StudentAchievementDto {
  id: number;
  title: string;
  category: string;
  description: string | null;
  awardedDate: string;
}

export const studentApi = {
  getOverview: () =>
    apiRequest<{
      user: {
        id: number;
        loginId: string;
        name: string;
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
      mentor: {
        name: string;
        role: string;
        department: string;
        expertise: string[];
        availability: string;
        nextMeeting: string;
      };
      subjects: StudentSubjectDto[];
      tasks: {
        id: number;
        title: string;
        description: string | null;
        subjectId: number | null;
        subjectCode: string;
        subjectName: string;
        due: string;
        priority: "High" | "Medium" | "Low";
        status: "Pending" | "In Progress" | "Completed" | "Overdue";
        progress: number;
        effort: string;
      }[];
      goals: {
        id: number;
        title: string;
        description: string;
        skill: string;
        deadline: string;
        progress: number;
        status: "Active" | "Completed";
        milestones: { id: number; title: string; completed: boolean }[];
      }[];
      studySessions: {
        id: number;
        subjectId: number | null;
        subjectCode: string;
        subjectName: string;
        time: string;
        duration: string;
        activity: string;
        reason: string;
        date: "Today" | "This Week" | "Upcoming";
        status: "Scheduled" | "Completed" | "Missed";
      }[];
      notifications: {
        id: number;
        title: string;
        message: string;
        type: "Alert" | "Message" | "Reminder";
        is_read: boolean;
        created_at: string;
      }[];
      latestReview: {
        overallRemarks: string;
        recommendedActions: string;
        riskLevel: string;
      } | null;
      achievementsCount: number;
    }>("/students/me/overview"),
  getProfile: () =>
    apiRequest<{
      profile: {
        id: number;
        loginId: string;
        name: string;
        email: string | null;
        studentCode: string;
        course: string;
        branch: string;
        currentSemester: number;
        academicYear: string;
        enrollmentStatus: string;
        phone: string | null;
        hostelRoom: string | null;
        gpa: string;
        overallCgpa: number;
        overallAttendance: number;
        subjectsPassed: number;
        totalCreditsEarned: number;
        achievementsCount: number;
      };
      mentor: {
        id: number;
        name: string;
        role: string;
        department: string;
        expertise: string[];
        availability: string;
        officeLocation: string | null;
        rating: number;
        nextMeeting: string;
        meetings: {
          id: number;
          date: string;
          time: string;
          type: string;
          location: string;
          purpose: string;
          status: string;
        }[];
      } | null;
    }>("/students/me"),
  getSemesters: () =>
    apiRequest<{
      summary: {
        cgpa: number;
        totalCreditsEarned: number;
        subjectsPassed: number;
        totalSubjects: number;
      };
      semesters: StudentSemesterSummary[];
      results: StudentAcademicResult[];
    }>("/students/me/semesters"),
  getSubjects: (semester?: number) =>
    apiRequest<{ subjects: StudentSubjectDto[] }>(
      semester ? `/students/me/subjects?semester=${semester}` : "/students/me/subjects"
    ),
  getAttendance: () =>
    apiRequest<{
      overallAttendance: number;
      currentSemester: number;
      records: {
        id: number;
        subjectId: number;
        subjectCode: string;
        subjectName: string;
        semesterNumber: number;
        isCurrent: boolean;
        classesTotal: number;
        classesAttended: number;
        classesMissed: number;
        attendancePercent: number;
      }[];
      studySessions: {
        id: number;
        subjectName: string;
        time: string;
        date: string;
        status: string;
      }[];
    }>("/students/me/attendance"),
  getFeedback: () => apiRequest<StudentFeedbackResponse>("/students/me/feedback"),
  getAchievements: () =>
    apiRequest<{ achievements: StudentAchievementDto[] }>("/students/me/achievements"),
  createGoal: (body: {
    title: string;
    description: string;
    skill: string;
    deadline: string;
    milestones?: string[];
  }) =>
    apiRequest<{ goal: unknown }>("/students/me/goals", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  toggleMilestone: (goalId: number, milestoneId: number) =>
    apiRequest<{ goalId: number; milestoneId: number; progress: number; status: "Active" | "Completed" }>(
      `/students/me/goals/${goalId}/milestones/${milestoneId}`,
      { method: "PATCH" }
    ),
  createTask: (body: {
    title: string;
    subjectId?: number | null;
    dueLabel: string;
    priority?: "High" | "Medium" | "Low";
  }) =>
    apiRequest<{ task: unknown }>("/students/me/tasks", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateTask: (
    taskId: number,
    body: { status?: "Pending" | "In Progress" | "Completed" | "Overdue"; progress?: number }
  ) =>
    apiRequest<{ task: unknown }>(`/students/me/tasks/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  createStudySession: (body: {
    subjectId?: number | null;
    sessionTime: string;
    duration: string;
    activity: string;
    reason?: string;
    sessionBucket?: "Today" | "This Week" | "Upcoming";
  }) =>
    apiRequest<{ session: unknown }>("/students/me/study-plan/sessions", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  completeStudySession: (sessionId: number) =>
    apiRequest<{ session: { id: number; status: string } }>(
      `/students/me/study-plan/sessions/${sessionId}`,
      { method: "PATCH" }
    ),
  getResources: () =>
    apiRequest<{
      resources: {
        id: number;
        subjectId: number | null;
        subjectCode: string;
        subjectName: string;
        title: string;
        type: string;
        difficulty: string;
        duration: string;
        why: string;
        saved: boolean;
      }[];
    }>("/students/me/resources"),
  toggleResourceBookmark: (resourceId: number) =>
    apiRequest<{ resourceId: number; saved: boolean }>(
      `/students/me/resources/${resourceId}/bookmark`,
      { method: "POST" }
    ),
  markNotificationRead: (notificationId: number) =>
    apiRequest<{ notificationId: number }>(
      `/students/me/notifications/${notificationId}/read`,
      { method: "PATCH" }
    ),
  markAllNotificationsRead: () =>
    apiRequest<{ updatedCount: number }>("/students/me/notifications/read-all", {
      method: "PATCH",
    }),
  requestMeeting: (body: { date: string; time: string; purpose: string }) =>
    apiRequest<{ id: number; status: string }>("/students/me/mentor/meetings", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export const mentorApi = {
  getOverview: () =>
    apiRequest<{
      mentor: {
        id: number;
        name: string;
        role: string;
        department: string;
        expertise: string[];
        availability: string;
        officeLocation: string | null;
        email: string | null;
      } | null;
      mentees: {
        id: number;
        loginId: string;
        studentCode: string;
        name: string;
        course: string;
        branch: string;
        currentSemester: number;
        gpa: string;
        attendance: number;
        trend: "up" | "down" | "stable";
        status: string;
        aiBrief: string;
        pendingTasks: number;
      }[];
      interventions: {
        id: number;
        studentId: number;
        menteeName: string;
        type: string;
        title: string;
        evidence: string;
        actionTaken: string;
        followUpTask: string;
        followUpDue: string;
        outcomeSummary: string;
        outcomeStatus: "Positive" | "Neutral" | "Negative" | null;
        status: "Pending" | "Active" | "Completed" | "Dismissed";
        createdAt: string;
      }[];
      meetings: {
        id: number;
        studentId: number;
        menteeName: string;
        date: string;
        time: string;
        type: string;
        location: string;
        purpose: string;
        status: string;
      }[];
    }>("/mentor/overview"),
  getStudents: (params?: { search?: string; status?: string; page?: number; limit?: number }) => {
    const sp = new URLSearchParams();
    if (params?.search) sp.set("search", params.search);
    if (params?.status && params.status !== "All") sp.set("status", params.status);
    if (params?.page) sp.set("page", String(params.page));
    if (params?.limit) sp.set("limit", String(params.limit));
    const qs = sp.toString();
    return apiRequest<{
      total: number;
      page: number;
      limit: number;
      students: {
        id: number;
        loginId: string;
        studentCode: string;
        name: string;
        course: string;
        branch: string;
        currentSemester: number;
        gpa: string;
        attendance: number;
        trend: "up" | "down" | "stable";
        status: string;
        aiBrief: string;
        pendingTasks: number;
      }[];
    }>(`/mentor/students${qs ? `?${qs}` : ""}`);
  },
  getStudentDetail: (studentId: number | string) =>
    apiRequest<{
      student: {
        id: number;
        login_id: string;
        full_name: string;
        email: string | null;
        student_code: string;
        course: string;
        branch: string;
        current_semester: number;
        academic_year: string;
        enrollment_status: string;
        overall_cgpa: number;
        overall_attendance: number;
      };
      academic: {
        summary: { cgpa: number; totalCreditsEarned: number; subjectsPassed: number; totalSubjects: number };
        semesters: StudentSemesterSummary[];
        results: StudentAcademicResult[];
      };
      subjects: StudentSubjectDto[];
      attendance: {
        id: number;
        subjectCode: string;
        subjectName: string;
        semesterNumber: number;
        classesTotal: number;
        classesAttended: number;
        attendancePercent: number;
      }[];
      feedback: StudentFeedbackResponse;
      goals: { id: number; title: string; progress: number; status: string }[];
      tasks: { id: number; title: string; status: string; progress: number; due: string }[];
      achievements: StudentAchievementDto[];
    }>(`/mentor/students/${studentId}`),
  addReview: (
    studentId: number | string,
    body: {
      overallRemarks: string;
      recommendedActions: string;
      riskLevel: "Excelling" | "On Track" | "Needs Attention" | "At Risk";
      reviewStatus?: "Published" | "Follow-Up Required" | "Completed";
      strengths?: string[];
      improvementAreas?: { areaTitle: string; details?: string; priority?: "High" | "Medium" | "Low" }[];
    }
  ) =>
    apiRequest<{ id: number }>(`/mentor/students/${studentId}/reviews`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  createIntervention: (
    studentId: number | string,
    body: {
      interventionType: "Academic" | "Attendance" | "Wellbeing" | "General";
      title: string;
      evidence?: string;
      actionTaken?: string;
      followUpTask?: string;
      followUpDue?: string;
    }
  ) =>
    apiRequest<{ id: number }>(`/mentor/students/${studentId}/interventions`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateIntervention: (
    interventionId: number,
    body: {
      status: "Pending" | "Active" | "Completed" | "Dismissed";
      actionTaken?: string;
      outcomeSummary?: string;
      outcomeStatus?: "Positive" | "Neutral" | "Negative";
    }
  ) =>
    apiRequest<{ id: number; status: string }>(`/mentor/interventions/${interventionId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  getMeetings: () =>
    apiRequest<{
      meetings: {
        id: number;
        studentId: number;
        menteeName: string;
        date: string;
        time: string;
        type: string;
        location: string;
        purpose: string;
        requestedBy: string;
        status: string;
      }[];
    }>("/mentor/meetings"),
  createMeeting: (body: {
    studentId: number;
    meetingDate: string;
    meetingTime: string;
    meetingType: "Online" | "Campus" | "Physical";
    location: string;
    purpose: string;
  }) =>
    apiRequest<{ id: number; status: string }>("/mentor/meetings", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getAnalytics: () =>
    apiRequest<{
      summary: { totalStudents: number; averageCgpa: number; averageAttendance: number };
      riskDistribution: { name: string; count: number }[];
      semesterTrends: { semester: string; avgSgpa: number; avgMarks: number }[];
      interventionStats: { status: string; count: number }[];
    }>("/mentor/analytics"),
};

export const adminApi = {
  getOverview: () =>
    apiRequest<{
      metrics: {
        totalStudents: number;
        totalMentors: number;
        averageCgpa: number;
        averageAttendance: number;
        atRiskCount: number;
        activeInterventions: number;
        totalResources: number;
      };
      attentionRequired: {
        studentId: number;
        name: string;
        studentCode: string;
        cgpa: number;
        attendance: number;
        riskLevel: string;
      }[];
      semesterTrends: { semester: string; avgMarks: number; avgSgpa: number }[];
      interventionOutcomes: { status: string; count: number }[];
      recentActivity: {
        id: number;
        actor_login_id: string;
        action: string;
        resource_type: string;
        details: string | null;
        status: string;
        created_at: string;
      }[];
    }>("/admin/overview"),
  getStudents: (search?: string) =>
    apiRequest<{
      total: number;
      students: {
        id: number;
        loginId: string;
        studentCode: string;
        name: string;
        program: string;
        currentSemester: number;
        status: string;
        cgpa: number;
        attendance: number;
        mentorName: string;
        riskLevel: string;
      }[];
    }>(`/admin/students${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  getMentors: () =>
    apiRequest<{
      mentors: {
        id: number;
        loginId: string;
        employeeCode: string;
        name: string;
        role: string;
        department: string;
        expertise: string[];
        availability: string;
        rating: number;
        assignedStudents: number;
        capacity: number;
        status: string;
      }[];
    }>("/admin/mentors"),
  getAcademic: () =>
    apiRequest<{
      program: { course: string; branch: string; totalSemesters: number; totalSubjects: number };
      semesters: { id: number; semester_number: number; name: string; academic_term: string; is_current: boolean }[];
      subjects: { id: number; semester_number: number; code: string; name: string; credits: number; avgMarks: number; passRate: number }[];
    }>("/admin/academic"),
  getAnalytics: () =>
    apiRequest<{
      summary: {
        totalStudents: number;
        totalMentors: number;
        averageCgpa: number;
        averageAttendance: number;
        studentsRequiringAttention: number;
        highestPerformingStudent: {
          id: number;
          name: string;
          studentCode: string;
          cgpa: number;
          attendance: number;
        } | null;
      };
      semesterPerformance: { semester: string; avgSgpa: number; avgMarks: number }[];
      subjectPerformance: { code: string; name: string; avgMarks: number }[];
      attendanceDistribution: { bucket: string; count: number }[];
    }>("/admin/analytics"),
  getAttendance: () =>
    apiRequest<{
      students: { studentId: number; name: string; studentCode: string; attendance: number; status: string }[];
    }>("/admin/attendance"),
  getActivityLogs: (params?: { search?: string; action?: string; page?: number; limit?: number }) => {
    const sp = new URLSearchParams();
    if (params?.search) sp.set("search", params.search);
    if (params?.action && params.action !== "ALL") sp.set("action", params.action);
    if (params?.page) sp.set("page", String(params.page));
    if (params?.limit) sp.set("limit", String(params.limit));
    const qs = sp.toString();
    return apiRequest<{
      total: number;
      page: number;
      limit: number;
      logs: {
        id: number;
        actor_login_id: string;
        action: string;
        resource_type: string;
        resource_id: string | null;
        details: string | null;
        status: string;
        created_at: string;
      }[];
    }>(`/admin/activity-logs${qs ? `?${qs}` : ""}`);
  },
  getAnnouncements: () =>
    apiRequest<{
      announcements: {
        id: number;
        title: string;
        content: string;
        audience: string;
        priority: string;
        published_at: string;
        author_name: string | null;
      }[];
    }>("/admin/announcements"),
  getHealth: () =>
    apiRequest<{
      status: string;
      database: string;
      environment: string;
      timestamp: string;
    }>("/health"),
};

export interface AiProviderStatusDto {
  configured: boolean;
  provider: string;
  model: string | null;
  maxTokens: number;
  missingEnvVars: string[];
}

export interface AiSubjectPriorityDto {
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

export interface AiRecommendationDto {
  id: string;
  category: "Attendance" | "Subject Mastery" | "Deadlines" | "Goals" | "Momentum";
  priority: "critical" | "high" | "medium" | "low";
  title: string;
  detail: string;
  source: "PostgreSQL Academic Records";
}

export interface AiChatMessageDto {
  id: number;
  conversationId: number;
  role: "user" | "assistant";
  content: string;
  mode: string;
  modelUsed: string | null;
  createdAt: string;
}

export interface AiConversationDto {
  id: number;
  title: string;
  mode: string;
  createdAt: string;
  updatedAt: string;
}

export interface AiStudyPlanProposalDto {
  id: number;
  summary: string;
  priorities: {
    subject: string;
    priority: "critical" | "high" | "medium" | "low";
    reason: string;
    recommendedHours: number;
  }[];
  weeklyPlan: {
    day: string;
    tasks: {
      subject: string;
      durationMinutes: number;
      activity: string;
    }[];
  }[];
  nextActions: string[];
  dailyHours: number;
  status: "Proposed" | "Approved" | "Rejected";
  approvedAt?: string | null;
  createdAt: string;
}

export const aiMentorApi = {
  getRecommendations: () =>
    apiRequest<{
      providerStatus: AiProviderStatusDto;
      studentSummary: {
        name: string;
        loginId: string;
        studentCode: string;
        course: string;
        branch: string;
        currentSemester: number;
        overallCgpa: number;
        overallAttendance: number;
        sgpaDeltaLatest: number | null;
      };
      subjectPriorities: AiSubjectPriorityDto[];
      recommendations: AiRecommendationDto[];
      missedSessionsCount: number;
      pendingTasksCount: number;
      overdueTasksCount: number;
      activeGoalsCount: number;
      dataSources: {
        academicMetrics: string;
        studyCoaching: string;
      };
    }>("/ai-mentor/recommendations"),

  getHistory: (conversationId?: number) =>
    apiRequest<{
      providerStatus: AiProviderStatusDto;
      conversations: AiConversationDto[];
      activeConversationId: number | null;
      messages: AiChatMessageDto[];
      planProposals: AiStudyPlanProposalDto[];
    }>(
      `/ai-mentor/history${
        conversationId ? `?conversationId=${conversationId}` : ""
      }`
    ),

  deleteConversation: (conversationId: number) =>
    apiRequest<{ deletedConversationId: number }>(
      `/ai-mentor/history/${conversationId}`,
      { method: "DELETE" }
    ),

  chat: (payload: {
    message: string;
    mode: string;
    conversationId?: number;
    dailyHours?: number;
  }) =>
    apiRequest<{
      conversationId: number;
      userMessage: AiChatMessageDto;
      assistantMessage: AiChatMessageDto;
      dataSources: {
        studentContext: string;
        aiResponse: string;
      };
    }>("/ai-mentor/chat", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  generateStudyPlan: (payload: {
    focusGoal?: string;
    dailyHours: number;
    examWindow?: string;
    includeMissedReschedule?: boolean;
    conversationId?: number;
  }) =>
    apiRequest<{
      proposal: AiStudyPlanProposalDto;
      modelUsed: string;
      sourceLabel: string;
    }>("/ai-mentor/study-plan", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  approveStudyPlan: (payload: {
    proposalId: number;
    saveSessions?: boolean;
    saveTasks?: boolean;
    replaceUpcomingSessions?: boolean;
  }) =>
    apiRequest<{
      proposalId: number;
      status: "Approved";
      sessionsSaved: number;
      tasksSaved: number;
    }>("/ai-mentor/study-plan/approve", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
