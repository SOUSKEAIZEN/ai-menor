export interface SemesterDef {
  semesterNumber: number;
  name: string;
  academicTerm: string;
  isCurrent: boolean;
  subjects: { code: string; name: string; credits: number }[];
}

export interface StudentSeedProfile {
  loginId: string;
  password: string;
  fullName: string;
  email: string;
  studentCode: string;
  hostelRoom: string;
  phone: string;
  profileType: "high" | "average" | "improving" | "declining" | "support";
  semesterBaseMarks: [number, number, number, number, number, number];
  attendanceBase: number;
  riskLevel: "Excelling" | "On Track" | "Needs Attention" | "At Risk";
  mentorRemark: string;
  recommendedAction: string;
  strengths: string[];
  improvementAreas: { areaTitle: string; details: string; priority: "High" | "Medium" | "Low" }[];
  achievementTitle: string;
  achievementCategory: string;
}

export const SEMESTERS_CATALOG: SemesterDef[] = [
  {
    semesterNumber: 1,
    name: "Semester 1",
    academicTerm: "Fall 2023",
    isCurrent: false,
    subjects: [
      { code: "MA101", name: "Mathematics I", credits: 4 },
      { code: "CS101", name: "Programming Fundamentals", credits: 4 },
      { code: "EE101", name: "Basic Electrical Engineering", credits: 3 },
      { code: "PH101", name: "Engineering Physics", credits: 3 },
      { code: "HS101", name: "Communication Skills", credits: 2 },
    ],
  },
  {
    semesterNumber: 2,
    name: "Semester 2",
    academicTerm: "Spring 2024",
    isCurrent: false,
    subjects: [
      { code: "MA102", name: "Mathematics II", credits: 4 },
      { code: "CS102", name: "Data Structures", credits: 4 },
      { code: "EC102", name: "Digital Electronics", credits: 3 },
      { code: "CH102", name: "Engineering Chemistry", credits: 3 },
      { code: "ES102", name: "Environmental Studies", credits: 2 },
    ],
  },
  {
    semesterNumber: 3,
    name: "Semester 3",
    academicTerm: "Fall 2024",
    isCurrent: false,
    subjects: [
      { code: "CS201", name: "Object Oriented Programming", credits: 4 },
      { code: "CS202", name: "Database Management Systems", credits: 4 },
      { code: "CS203", name: "Computer Organization", credits: 3 },
      { code: "MA201", name: "Discrete Mathematics", credits: 3 },
      { code: "CS204", name: "Operating Systems", credits: 4 },
    ],
  },
  {
    semesterNumber: 4,
    name: "Semester 4",
    academicTerm: "Spring 2025",
    isCurrent: false,
    subjects: [
      { code: "CS205", name: "Computer Networks", credits: 4 },
      { code: "CS206", name: "Design and Analysis of Algorithms", credits: 4 },
      { code: "CS207", name: "Software Engineering", credits: 3 },
      { code: "CS208", name: "Theory of Computation", credits: 3 },
      { code: "CS209", name: "Web Technologies", credits: 3 },
    ],
  },
  {
    semesterNumber: 5,
    name: "Semester 5",
    academicTerm: "Fall 2025",
    isCurrent: false,
    subjects: [
      { code: "CS301", name: "Artificial Intelligence", credits: 4 },
      { code: "CS302", name: "Machine Learning", credits: 4 },
      { code: "CS303", name: "Compiler Design", credits: 3 },
      { code: "CS304", name: "Data Warehousing", credits: 3 },
      { code: "CS305", name: "Professional Elective I", credits: 3 },
    ],
  },
  {
    semesterNumber: 6,
    name: "Semester 6",
    academicTerm: "Spring 2026",
    isCurrent: true,
    subjects: [
      { code: "CS306", name: "Cloud Computing", credits: 4 },
      { code: "CS307", name: "Information Security", credits: 3 },
      { code: "CS308", name: "System Design", credits: 4 },
      { code: "CS309", name: "Distributed Systems", credits: 4 },
      { code: "CS310", name: "Professional Elective II", credits: 3 },
    ],
  },
];

export const STUDENT_SEEDS: StudentSeedProfile[] = [
  {
    loginId: "abc1",
    password: "abc@1",
    fullName: "Aarav Sharma",
    email: "abc1@university.edu",
    studentCode: "STU-2026-001",
    hostelRoom: "Hostel A, Room 302",
    phone: "+91-98101-10001",
    profileType: "high",
    semesterBaseMarks: [88, 90, 91, 92, 93, 94],
    attendanceBase: 94,
    riskLevel: "Excelling",
    mentorRemark:
      "Demonstrates strong architectural thinking in System Design and Distributed Systems while maintaining top-tier attendance.",
    recommendedAction:
      "Lead a peer review workshop on consensus protocols and prepare capstone research outline.",
    strengths: [
      "Good programming fundamentals",
      "Consistent attendance across core labs",
      "Strong problem-solving ability in algorithms and system design",
    ],
    improvementAreas: [
      {
        areaTitle: "Advanced Distributed Tracing Practice",
        details: "Deepen hands-on benchmarking on fault-tolerant replication trade-offs.",
        priority: "Low",
      },
    ],
    achievementTitle: "Dean's Merit List",
    achievementCategory: "Academic Excellence",
  },
  {
    loginId: "abc2",
    password: "abc@2",
    fullName: "Riya Verma",
    email: "abc2@university.edu",
    studentCode: "STU-2026-002",
    hostelRoom: "Hostel B, Room 114",
    phone: "+91-98101-10002",
    profileType: "support",
    semesterBaseMarks: [74, 71, 67, 63, 59, 55],
    attendanceBase: 68,
    riskLevel: "At Risk",
    mentorRemark:
      "Attendance dropped below 70% in Semester 6 core lectures and lab submissions are delayed.",
    recommendedAction:
      "Schedule weekly 1:1 attendance check-ins and pair with peer tutoring for Distributed Systems.",
    strengths: [
      "Good teamwork during group software engineering sprints",
      "Engages actively when attending lab sessions",
    ],
    improvementAreas: [
      {
        areaTitle: "Low attendance",
        details: "Missed multiple morning lectures in Cloud Computing and Distributed Systems.",
        priority: "High",
      },
      {
        areaTitle: "Poor time management",
        details: "Assignments are frequently started close to submission deadlines.",
        priority: "High",
      },
    ],
    achievementTitle: "Hackathon Team Finalist",
    achievementCategory: "Collaboration",
  },
  {
    loginId: "abc3",
    password: "abc@3",
    fullName: "Kabir Malhotra",
    email: "abc3@university.edu",
    studentCode: "STU-2026-003",
    hostelRoom: "Hostel A, Room 218",
    phone: "+91-98101-10003",
    profileType: "improving",
    semesterBaseMarks: [62, 66, 70, 74, 79, 83],
    attendanceBase: 86,
    riskLevel: "Needs Attention",
    mentorRemark:
      "Steady upward trajectory since Semester 3; shows strong commitment to daily study blocks, though theoretical security concepts need reinforcement.",
    recommendedAction:
      "Continue structured weekly study plan and complete two extra Information Security case analyses.",
    strengths: [
      "Regular assignment completion",
      "Consistent attendance recovery over the last two semesters",
    ],
    improvementAreas: [
      {
        areaTitle: "Weak theoretical understanding",
        details: "Needs clearer conceptual grounding in cryptographic proofs and formal models.",
        priority: "Medium",
      },
    ],
    achievementTitle: "Most Improved Cohort Performer",
    achievementCategory: "Growth",
  },
  {
    loginId: "abc4",
    password: "abc@4",
    fullName: "Ananya Iyer",
    email: "abc4@university.edu",
    studentCode: "STU-2026-004",
    hostelRoom: "Hostel C, Room 409",
    phone: "+91-98101-10004",
    profileType: "high",
    semesterBaseMarks: [91, 93, 92, 94, 95, 96],
    attendanceBase: 97,
    riskLevel: "Excelling",
    mentorRemark:
      "Top percentile performance across all six semesters; ready for undergraduate teaching assistantship and industry architecture interviews.",
    recommendedAction:
      "Nominate for Summer Research Fellowship and mentor junior students in Data Structures.",
    strengths: [
      "Strong problem-solving ability",
      "Consistent attendance",
      "Good programming fundamentals",
    ],
    improvementAreas: [
      {
        areaTitle: "Research Publication Drafting",
        details: "Structure technical writing earlier for upcoming conference submission.",
        priority: "Low",
      },
    ],
    achievementTitle: "Gold Medalist Track Scholar",
    achievementCategory: "Academic Excellence",
  },
  {
    loginId: "abc5",
    password: "abc@5",
    fullName: "Devansh Patel",
    email: "abc5@university.edu",
    studentCode: "STU-2026-005",
    hostelRoom: "Hostel A, Room 105",
    phone: "+91-98101-10005",
    profileType: "average",
    semesterBaseMarks: [75, 76, 77, 76, 78, 79],
    attendanceBase: 88,
    riskLevel: "On Track",
    mentorRemark:
      "Reliable and balanced performance across core CSE modules with dependable lab completion.",
    recommendedAction:
      "Target 85+ scores in System Design through mock architecture case studies.",
    strengths: [
      "Regular assignment completion",
      "Good teamwork",
    ],
    improvementAreas: [
      {
        areaTitle: "Needs more coding practice",
        details: "Increase timed problem solving on graph and dynamic programming patterns.",
        priority: "Medium",
      },
    ],
    achievementTitle: "100% Lab Submission Streak",
    achievementCategory: "Consistency",
  },
  {
    loginId: "abc6",
    password: "abc@6",
    fullName: "Meera Nair",
    email: "abc6@university.edu",
    studentCode: "STU-2026-006",
    hostelRoom: "Hostel B, Room 220",
    phone: "+91-98101-10006",
    profileType: "declining",
    semesterBaseMarks: [84, 82, 79, 75, 71, 68],
    attendanceBase: 76,
    riskLevel: "Needs Attention",
    mentorRemark:
      "Started strong in Year 1 but scores and attendance have gradually dipped in Semester 5 and 6.",
    recommendedAction:
      "Audit workload balance and assign bi-weekly check-ins to restore focus on core systems courses.",
    strengths: [
      "Good programming fundamentals",
      "Clear documentation in project reports",
    ],
    improvementAreas: [
      {
        areaTitle: "Inconsistent academic performance",
        details: "Internal assessment scores fluctuate significantly across consecutive modules.",
        priority: "High",
      },
      {
        areaTitle: "Needs improvement in DSA",
        details: "Revise tree balancing and shortest-path algorithms for technical readiness.",
        priority: "Medium",
      },
    ],
    achievementTitle: "Open Source Campus Contributor",
    achievementCategory: "Projects",
  },
  {
    loginId: "abc7",
    password: "abc@7",
    fullName: "Vivaan Kulkarni",
    email: "abc7@university.edu",
    studentCode: "STU-2026-007",
    hostelRoom: "Hostel D, Room 311",
    phone: "+91-98101-10007",
    profileType: "improving",
    semesterBaseMarks: [68, 72, 75, 79, 83, 86],
    attendanceBase: 90,
    riskLevel: "On Track",
    mentorRemark:
      "Strong turnaround from freshman year; consistently attends office hours and applies mentor feedback rapidly.",
    recommendedAction:
      "Continue cloud lab practice and begin mock system design interviews.",
    strengths: [
      "Consistent attendance",
      "Regular assignment completion",
    ],
    improvementAreas: [
      {
        areaTitle: "Low-level Concurrency Patterns",
        details: "Practice lock-free synchronization concepts in Distributed Systems.",
        priority: "Low",
      },
    ],
    achievementTitle: "Cloud Architecture Badge",
    achievementCategory: "Technical",
  },
  {
    loginId: "abc8",
    password: "abc@8",
    fullName: "Ishaan Deshmukh",
    email: "abc8@university.edu",
    studentCode: "STU-2026-008",
    hostelRoom: "Hostel D, Room 108",
    phone: "+91-98101-10008",
    profileType: "support",
    semesterBaseMarks: [64, 61, 58, 56, 54, 52],
    attendanceBase: 64,
    riskLevel: "At Risk",
    mentorRemark:
      "Urgent mentoring support needed: low attendance and missed mid-semester assessments in Information Security and System Design.",
    recommendedAction:
      "Initiate mandatory weekly tutoring plan and catch-up schedule for pending coursework.",
    strengths: [
      "Creative ideas during practical project ideation",
    ],
    improvementAreas: [
      {
        areaTitle: "Low attendance",
        details: "Below 75% minimum requirement in four out of five Semester 6 courses.",
        priority: "High",
      },
      {
        areaTitle: "Needs improvement in DSA",
        details: "Core algorithmic foundations require structured remedial drills.",
        priority: "High",
      },
    ],
    achievementTitle: "Campus Tech Fest Volunteer",
    achievementCategory: "Leadership",
  },
  {
    loginId: "abc9",
    password: "abc@9",
    fullName: "Sanya Kapoor",
    email: "abc9@university.edu",
    studentCode: "STU-2026-009",
    hostelRoom: "Hostel C, Room 204",
    phone: "+91-98101-10009",
    profileType: "average",
    semesterBaseMarks: [77, 79, 80, 79, 81, 82],
    attendanceBase: 89,
    riskLevel: "On Track",
    mentorRemark:
      "Steady, well-organized student with strong communication and solid marks across both theory and practical courses.",
    recommendedAction:
      "Explore security engineering elective project to differentiate portfolio.",
    strengths: [
      "Good teamwork",
      "Consistent attendance",
      "Regular assignment completion",
    ],
    improvementAreas: [
      {
        areaTitle: "Needs more coding practice",
        details: "Solve two medium-difficulty distributed systems coding problems weekly.",
        priority: "Medium",
      },
    ],
    achievementTitle: "Best Technical Presentation",
    achievementCategory: "Communication",
  },
  {
    loginId: "abc10",
    password: "abc@10",
    fullName: "Rohan Chatterjee",
    email: "abc10@university.edu",
    studentCode: "STU-2026-010",
    hostelRoom: "Hostel A, Room 412",
    phone: "+91-98101-10010",
    profileType: "high",
    semesterBaseMarks: [85, 86, 88, 89, 90, 91],
    attendanceBase: 92,
    riskLevel: "Excelling",
    mentorRemark:
      "Strong analytical thinker with high aptitude for Machine Learning, Cloud Computing, and Distributed Systems.",
    recommendedAction:
      "Prepare capstone prototype for external technical showcase.",
    strengths: [
      "Strong problem-solving ability",
      "Good programming fundamentals",
    ],
    improvementAreas: [
      {
        areaTitle: "Documentation & API Testing",
        details: "Add automated integration benchmarks to semester capstone deliverables.",
        priority: "Low",
      },
    ],
    achievementTitle: "AI & Systems Hackathon Winner",
    achievementCategory: "Innovation",
  },
];

export function computeGrade(totalMarks: number): {
  gradeLetter: string;
  gradePoints: number;
  passed: boolean;
} {
  if (totalMarks >= 90) return { gradeLetter: "O", gradePoints: 10.0, passed: true };
  if (totalMarks >= 80) return { gradeLetter: "A+", gradePoints: 9.0, passed: true };
  if (totalMarks >= 70) return { gradeLetter: "A", gradePoints: 8.0, passed: true };
  if (totalMarks >= 60) return { gradeLetter: "B+", gradePoints: 7.0, passed: true };
  if (totalMarks >= 50) return { gradeLetter: "B", gradePoints: 6.0, passed: true };
  if (totalMarks >= 40) return { gradeLetter: "C", gradePoints: 5.0, passed: true };
  return { gradeLetter: "F", gradePoints: 0.0, passed: false };
}
