import { addDaysToKey, getDayOfWeekIndex, toLocalDateKey } from '../utils/dateUtils';

export const SUBJECT_COLORS = [
  { name: 'Periwinkle', value: '#5263C8', bg: '#EAEDFB', text: '#39469A' },
  { name: 'Sage', value: '#2B8265', bg: '#E6F4EE', text: '#1D5C47' },
  { name: 'Terracotta', value: '#C14D5F', bg: '#FAE9EC', text: '#8E3241' },
  { name: 'Honey', value: '#B97822', bg: '#FAF1E1', text: '#855312' },
  { name: 'Ocean', value: '#2F7EA6', bg: '#E7F3F9', text: '#1E5876' },
  { name: 'Plum', value: '#7D5BB5', bg: '#F2ECFA', text: '#573B87' },
  { name: 'Teal', value: '#2B8A84', bg: '#E6F5F4', text: '#1C625D' },
];

export function createDemoState(referenceDate = new Date()) {
  const todayKey = toLocalDateKey(referenceDate);

  const subjects = [
    {
      id: 'sub-dsa',
      code: 'CS301',
      name: 'Data Structures & Algorithms',
      instructor: 'Dr. Meera Nair',
      credits: 4,
      color: '#4F46E5',
      baselineAttended: 22,
      baselineAbsent: 3,
      baselineCancelled: 1,
      targetThreshold: 75,
    },
    {
      id: 'sub-os',
      code: 'CS304',
      name: 'Operating Systems',
      instructor: 'Prof. Rajesh Verma',
      credits: 4,
      color: '#E11D48',
      baselineAttended: 15,
      baselineAbsent: 7,
      baselineCancelled: 1,
      targetThreshold: 75,
    },
    {
      id: 'sub-dm',
      code: 'MA205',
      name: 'Discrete Mathematics',
      instructor: 'Dr. Kavita Rao',
      credits: 3,
      color: '#D97706',
      baselineAttended: 15,
      baselineAbsent: 5,
      baselineCancelled: 0,
      targetThreshold: 75,
    },
    {
      id: 'sub-dbms',
      code: 'CS308',
      name: 'Database Management Systems',
      instructor: 'Prof. Arjun Deshmukh',
      credits: 4,
      color: '#059669',
      baselineAttended: 19,
      baselineAbsent: 4,
      baselineCancelled: 2,
      targetThreshold: 75,
    },
    {
      id: 'sub-cn',
      code: 'EC210',
      name: 'Computer Networks',
      instructor: 'Dr. Sneha Kulkarni',
      credits: 3,
      color: '#0284C7',
      baselineAttended: 15,
      baselineAbsent: 6,
      baselineCancelled: 0,
      targetThreshold: 75,
    },
    {
      id: 'sub-econ',
      code: 'HS201',
      name: 'Engineering Economics',
      instructor: 'Prof. Vikram Joshi',
      credits: 2,
      color: '#7C3AED',
      baselineAttended: 18,
      baselineAbsent: 2,
      baselineCancelled: 1,
      targetThreshold: 75,
    },
  ];

  // Weekly timetable covering Monday (1) through Saturday (6)
  const timetable = [
    // Monday (1)
    { id: 'tt-mon-1', subjectId: 'sub-dsa', dayOfWeek: 1, startTime: '09:00', endTime: '10:00', room: 'LH-201' },
    { id: 'tt-mon-2', subjectId: 'sub-os', dayOfWeek: 1, startTime: '10:15', endTime: '11:15', room: 'LH-104' },
    { id: 'tt-mon-3', subjectId: 'sub-dm', dayOfWeek: 1, startTime: '11:30', endTime: '12:30', room: 'AB-302' },
    { id: 'tt-mon-4', subjectId: 'sub-dbms', dayOfWeek: 1, startTime: '14:00', endTime: '15:00', room: 'CS-Lab 2' },

    // Tuesday (2)
    { id: 'tt-tue-1', subjectId: 'sub-os', dayOfWeek: 2, startTime: '09:00', endTime: '10:00', room: 'LH-104' },
    { id: 'tt-tue-2', subjectId: 'sub-cn', dayOfWeek: 2, startTime: '10:15', endTime: '11:15', room: 'EC-205' },
    { id: 'tt-tue-3', subjectId: 'sub-dsa', dayOfWeek: 2, startTime: '11:30', endTime: '12:30', room: 'LH-201' },
    { id: 'tt-tue-4', subjectId: 'sub-econ', dayOfWeek: 2, startTime: '14:00', endTime: '15:00', room: 'HS-101' },

    // Wednesday (3)
    { id: 'tt-wed-1', subjectId: 'sub-dm', dayOfWeek: 3, startTime: '09:00', endTime: '10:00', room: 'AB-302' },
    { id: 'tt-wed-2', subjectId: 'sub-dbms', dayOfWeek: 3, startTime: '10:15', endTime: '11:15', room: 'LH-203' },
    { id: 'tt-wed-3', subjectId: 'sub-os', dayOfWeek: 3, startTime: '11:30', endTime: '12:30', room: 'LH-104' },
    { id: 'tt-wed-4', subjectId: 'sub-cn', dayOfWeek: 3, startTime: '14:00', endTime: '15:00', room: 'EC-205' },

    // Thursday (4)
    { id: 'tt-thu-1', subjectId: 'sub-dsa', dayOfWeek: 4, startTime: '09:00', endTime: '10:00', room: 'LH-201' },
    { id: 'tt-thu-2', subjectId: 'sub-os', dayOfWeek: 4, startTime: '10:15', endTime: '11:15', room: 'LH-104' },
    { id: 'tt-thu-3', subjectId: 'sub-dm', dayOfWeek: 4, startTime: '11:30', endTime: '12:30', room: 'AB-302' },
    { id: 'tt-thu-4', subjectId: 'sub-cn', dayOfWeek: 4, startTime: '14:00', endTime: '15:00', room: 'EC-205' },

    // Friday (5)
    { id: 'tt-fri-1', subjectId: 'sub-dbms', dayOfWeek: 5, startTime: '09:00', endTime: '10:00', room: 'LH-203' },
    { id: 'tt-fri-2', subjectId: 'sub-os', dayOfWeek: 5, startTime: '10:15', endTime: '11:15', room: 'LH-104' },
    { id: 'tt-fri-3', subjectId: 'sub-cn', dayOfWeek: 5, startTime: '11:30', endTime: '12:30', room: 'EC-205' },
    { id: 'tt-fri-4', subjectId: 'sub-econ', dayOfWeek: 5, startTime: '14:00', endTime: '15:00', room: 'HS-101' },

    // Saturday (6)
    { id: 'tt-sat-1', subjectId: 'sub-dsa', dayOfWeek: 6, startTime: '09:30', endTime: '10:30', room: 'CS-Lab 1' },
    { id: 'tt-sat-2', subjectId: 'sub-dbms', dayOfWeek: 6, startTime: '10:45', endTime: '11:45', room: 'CS-Lab 2' },
    { id: 'tt-sat-3', subjectId: 'sub-dm', dayOfWeek: 6, startTime: '12:00', endTime: '13:00', room: 'AB-302' },
  ];

  // Generate realistic recent attendance logs for the past 4 days
  // Leave today's slots mostly unmarked (mark only the first slot if today has classes)
  const logs = [];
  for (let d = 4; d >= 1; d -= 1) {
    const dateKey = addDaysToKey(todayKey, -d);
    const dow = getDayOfWeekIndex(dateKey);
    const daySlots = timetable.filter((s) => s.dayOfWeek === dow);
    daySlots.forEach((slot, idx) => {
      let status = 'present';
      if (slot.subjectId === 'sub-os' && d <= 2) status = 'absent';
      else if (slot.subjectId === 'sub-cn' && d === 3) status = 'absent';
      else if (slot.subjectId === 'sub-econ' && d === 2 && idx === daySlots.length - 1) status = 'cancelled';
      logs.push({
        id: `log-${dateKey}-${slot.id}`,
        date: dateKey,
        subjectId: slot.subjectId,
        slotId: slot.id,
        status,
        note: status === 'cancelled' ? 'Faculty seminar' : '',
        timestamp: new Date(referenceDate.getTime() - d * 86400000).toISOString(),
      });
    });
  }

  // Mark just the first class of today as Present so the user sees immediate progress + can tap remaining classes
  const todayDow = getDayOfWeekIndex(todayKey);
  const todaySlots = timetable.filter((s) => s.dayOfWeek === todayDow);
  if (todaySlots.length > 0) {
    logs.push({
      id: `log-${todayKey}-${todaySlots[0].id}`,
      date: todayKey,
      subjectId: todaySlots[0].subjectId,
      slotId: todaySlots[0].id,
      status: 'present',
      note: '',
      timestamp: referenceDate.toISOString(),
    });
  }

  // Exams positioned relative to today so the 7-Day Exam & Study Countdown is immediately alive!
  const exams = [
    {
      id: 'exam-os',
      subjectId: 'sub-os',
      title: 'Mid-Term Assessment',
      examDate: addDaysToKey(todayKey, 3),
      examTime: '09:30',
      venue: 'Main Exam Hall B',
      syllabus: [
        { id: 'os-1', title: 'Process Lifecycle & CPU Scheduling', done: true },
        { id: 'os-2', title: 'Threads, Concurrency & Semaphores', done: true },
        { id: 'os-3', title: 'Deadlock Avoidance & Banker Algorithm', done: false },
        { id: 'os-4', title: 'Paging, Segmentation & Virtual Memory', done: false },
        { id: 'os-5', title: 'Page Replacement Policies (LRU / Optimal)', done: false },
      ],
    },
    {
      id: 'exam-dsa',
      subjectId: 'sub-dsa',
      title: 'Mid-Term Theory Exam',
      examDate: addDaysToKey(todayKey, 5),
      examTime: '14:00',
      venue: 'Block C — Room 305',
      syllabus: [
        { id: 'dsa-1', title: 'Asymptotic Complexity & Recurrences', done: true },
        { id: 'dsa-2', title: 'AVL Trees, Red-Black Trees & Heaps', done: true },
        { id: 'dsa-3', title: 'Graph Traversals (BFS, DFS, Topological Sort)', done: true },
        { id: 'dsa-4', title: 'Shortest Paths (Dijkstra & Bellman-Ford)', done: true },
        { id: 'dsa-5', title: 'Dynamic Programming Patterns & Memoization', done: false },
      ],
    },
    {
      id: 'exam-dm',
      subjectId: 'sub-dm',
      title: 'Quiz 2 & Proof Workshop',
      examDate: addDaysToKey(todayKey, 6),
      examTime: '10:30',
      venue: 'AB-302',
      syllabus: [
        { id: 'dm-1', title: 'Propositional & Predicate Logic', done: true },
        { id: 'dm-2', title: 'Mathematical Induction & Strong Induction', done: true },
        { id: 'dm-3', title: 'Relations, Lattices & Posets', done: false },
        { id: 'dm-4', title: 'Graph Coloring & Planarity', done: false },
      ],
    },
    {
      id: 'exam-cn',
      subjectId: 'sub-cn',
      title: 'Unit Test II',
      examDate: addDaysToKey(todayKey, 12),
      examTime: '11:00',
      venue: 'EC Seminar Hall',
      syllabus: [
        { id: 'cn-1', title: 'TCP Congestion Control & Flow Control', done: true },
        { id: 'cn-2', title: 'IPv4 Subnetting & CIDR Routing', done: false },
        { id: 'cn-3', title: 'OSPF, BGP & Routing Algorithms', done: false },
        { id: 'cn-4', title: 'DNS, HTTP/3 & TLS Handshake', done: false },
      ],
    },
    {
      id: 'exam-dbms',
      subjectId: 'sub-dbms',
      title: 'Practical & Schema Viva',
      examDate: addDaysToKey(todayKey, 16),
      examTime: '14:30',
      venue: 'CS-Lab 2',
      syllabus: [
        { id: 'db-1', title: 'ER Modeling & Normalization (BCNF/3NF)', done: true },
        { id: 'db-2', title: 'SQL Joins, Window Functions & Views', done: true },
        { id: 'db-3', title: 'B+ Tree Indexing & Query Optimization', done: false },
        { id: 'db-4', title: 'ACID Transactions & 2PL Locking', done: false },
      ],
    },
  ];

  return {
    studentName: 'Alex Sharma',
    semester: 'Semester 5 • B.Tech CSE',
    globalThreshold: 75,
    notificationsEnabled: false,
    isDemoMode: true,
    subjects,
    timetable,
    logs,
    exams,
  };
}

export function createEmptyState() {
  return {
    studentName: 'Student',
    semester: 'Current Semester',
    globalThreshold: 75,
    notificationsEnabled: false,
    isDemoMode: false,
    subjects: [],
    timetable: [],
    logs: [],
    exams: [],
  };
}
