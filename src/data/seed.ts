import {
  addDaysToDateString,
  getAmmanNowParts,
  getDayOfWeekFromDateString,
} from '@/domain/amman-time';
import type {
  Appointment,
  ClinicSnapshot,
  DayOfWeek,
  Doctor,
  DoctorSchedule,
  Patient,
  Specialty,
  TimeOffBlock,
  WeekdayHours,
} from '@/domain/types';

export const SPECIALTIES: Specialty[] = [
  {
    id: 'internal',
    nameAr: 'الطب الباطني',
    nameEn: 'Internal Medicine',
    descriptionAr: 'تشخيص ومتابعة الأمراض المزمنة، الفحوصات الدورية، وضغط الدم والسكري.',
    descriptionEn:
      'Adult diagnostics, chronic care management, hypertension, diabetes, and preventive checkups.',
    defaultFeeJod: 35,
    defaultDurationMin: 30,
    iconKey: 'stethoscope',
  },
  {
    id: 'pediatrics',
    nameAr: 'طب الأطفال',
    nameEn: 'Pediatrics',
    descriptionAr: 'متابعة نمو الطفل، التطعيمات الأساسية، واستشارات صحة الرضع والأطفال.',
    descriptionEn:
      'Child growth monitoring, routine immunizations, and acute pediatric consultations.',
    defaultFeeJod: 30,
    defaultDurationMin: 20,
    iconKey: 'baby',
  },
  {
    id: 'dermatology',
    nameAr: 'الأمراض الجلدية',
    nameEn: 'Dermatology',
    descriptionAr: 'علاج أمراض البشرة والشعر، الحساسية الجلدية، والفحص التشخيصي.',
    descriptionEn:
      'Medical dermatology, eczema, acne, hair and scalp conditions, and diagnostic skin exams.',
    defaultFeeJod: 35,
    defaultDurationMin: 20,
    iconKey: 'sparkles',
  },
  {
    id: 'ent',
    nameAr: 'الأنف والأذن والحنجرة',
    nameEn: 'ENT (Ear, Nose & Throat)',
    descriptionAr: 'فحص التهابات الأذن والجيوب الأنفية، اضطرابات السمع، ومشاكل الحنجرة.',
    descriptionEn:
      'Sinus and ear care, hearing evaluations, allergy management, and throat consultations.',
    defaultFeeJod: 30,
    defaultDurationMin: 30,
    iconKey: 'ear',
  },
];

export const DOCTORS: Doctor[] = [
  {
    id: 'doc-tareq',
    slug: 'dr-tareq-al-hassan',
    specialtyId: 'internal',
    nameAr: 'د. طارق الحسن',
    nameEn: 'Dr. Tareq Al-Hassan',
    titleAr: 'استشاري الطب الباطني',
    titleEn: 'Consultant in Internal Medicine',
    languages: ['ar', 'en'],
    bioAr:
      'خبرة سريرية تمتد لأكثر من أربعة عشر عاماً في متابعة الحالات الباطنية المزمنة، اضطرابات الضغط والسكري، والفحوصات الوقائية الشاملة في عمّان.',
    bioEn:
      'Over 14 years of outpatient clinical practice managing chronic internal conditions, metabolic care, hypertension, and comprehensive adult checkups.',
    feeJod: 35,
    slotDurationMin: 30,
    accentTone: 'pine',
    initialsAr: 'ط ح',
    initialsEn: 'TH',
    roomNumber: '101',
  },
  {
    id: 'doc-layla',
    slug: 'dr-layla-odeh',
    specialtyId: 'internal',
    nameAr: 'د. ليلى عودة',
    nameEn: 'Dr. Layla Odeh',
    titleAr: 'أخصائية الطب الباطني والرعاية الوقائية',
    titleEn: 'Specialist in Internal & Preventive Medicine',
    languages: ['ar', 'en'],
    bioAr:
      'تركّز على الرعاية الباطنية المتكاملة، متابعة الغدة الدرقية وفقر الدم، وبرامج الفحص المبكر للبالغين بأسلوب هادئ وواضح.',
    bioEn:
      'Focused on holistic internal medicine, thyroid and hematologic follow-ups, and structured preventive health plans for adults.',
    feeJod: 30,
    slotDurationMin: 30,
    accentTone: 'olive',
    initialsAr: 'ل ع',
    initialsEn: 'LO',
    roomNumber: '102',
  },
  {
    id: 'doc-sara',
    slug: 'dr-sara-al-muqdadi',
    specialtyId: 'pediatrics',
    nameAr: 'د. سارة المقدادي',
    nameEn: 'Dr. Sara Al-Muqdadi',
    titleAr: 'أخصائية طب الأطفال وحديثي الولادة',
    titleEn: 'Specialist in Pediatrics',
    languages: ['ar', 'en', 'fr'],
    bioAr:
      'تعتني بصحة الرضع والأطفال حتى سن المراهقة، مع متابعة جداول المطاعيم والنمو التطوري وحالات الحساسية الموسمية.',
    bioEn:
      'Dedicated to infant, child, and adolescent wellness, developmental milestones, immunization guidance, and seasonal respiratory care.',
    feeJod: 30,
    slotDurationMin: 20,
    accentTone: 'slate',
    initialsAr: 'س م',
    initialsEn: 'SM',
    roomNumber: '201',
  },
  {
    id: 'doc-omar',
    slug: 'dr-omar-al-shraideh',
    specialtyId: 'dermatology',
    nameAr: 'د. عمر الشريدة',
    nameEn: 'Dr. Omar Al-Shraideh',
    titleAr: 'أخصائي الأمراض الجلدية',
    titleEn: 'Specialist in Medical Dermatology',
    languages: ['ar', 'en'],
    bioAr:
      'متخصص في تشخيص وعلاج الأكزيما، الصدفية، حب الشباب، ومشاكل فروة الرأس وفق خطط علاجية مبنية على الدليل الطبي.',
    bioEn:
      'Specializes in evidence-based medical dermatology including eczema, psoriasis, acne management, and scalp diagnostics.',
    feeJod: 35,
    slotDurationMin: 20,
    accentTone: 'ochre',
    initialsAr: 'ع ش',
    initialsEn: 'OS',
    roomNumber: '203',
  },
  {
    id: 'doc-rana',
    slug: 'dr-rana-khoury',
    specialtyId: 'ent',
    nameAr: 'د. رنا خوري',
    nameEn: 'Dr. Rana Khoury',
    titleAr: 'أخصائية الأنف والأذن والحنجرة',
    titleEn: 'Specialist in ENT',
    languages: ['ar', 'en'],
    bioAr:
      'تقدم فحوصات دقيقة للجيوب الأنفية، التهابات الأذن الوسطى، الدوار، وحساسية الأنف المزمنة للبالغين والأطفال.',
    bioEn:
      'Provides thorough outpatient care for sinus conditions, middle-ear infections, vertigo evaluation, and allergic rhinitis.',
    feeJod: 30,
    slotDurationMin: 30,
    accentTone: 'plum',
    initialsAr: 'ر خ',
    initialsEn: 'RK',
    roomNumber: '204',
  },
];

function buildWeeklyHours(
  weekdayStart: string,
  weekdayEnd: string,
  satEnabled: boolean,
): Record<DayOfWeek, WeekdayHours> {
  const weekday: WeekdayHours = {
    enabled: true,
    start: weekdayStart,
    end: weekdayEnd,
    breakStart: '13:00',
    breakEnd: '13:30',
  };

  return {
    0: { ...weekday },
    1: { ...weekday },
    2: { ...weekday },
    3: { ...weekday },
    4: { ...weekday },
    5: { enabled: false, start: '09:00', end: '13:00' }, // Friday closed
    6: satEnabled
      ? { enabled: true, start: '09:30', end: '13:30' }
      : { enabled: false, start: '09:30', end: '13:30' },
  };
}

export function buildDefaultSchedules(): DoctorSchedule[] {
  return [
    { doctorId: 'doc-tareq', weeklyHours: buildWeeklyHours('09:00', '17:00', true) },
    { doctorId: 'doc-layla', weeklyHours: buildWeeklyHours('09:00', '16:30', true) },
    { doctorId: 'doc-sara', weeklyHours: buildWeeklyHours('09:00', '16:40', true) },
    { doctorId: 'doc-omar', weeklyHours: buildWeeklyHours('10:00', '17:00', true) },
    { doctorId: 'doc-rana', weeklyHours: buildWeeklyHours('09:00', '16:30', false) },
  ];
}

function findNextOpenBusinessDay(startDate: string, minOffsetDays: number): string {
  let offset = minOffsetDays;
  for (let i = 0; i < 14; i++) {
    const candidate = addDaysToDateString(startDate, offset);
    if (getDayOfWeekFromDateString(candidate) !== 5) {
      return candidate;
    }
    offset += 1;
  }
  return addDaysToDateString(startDate, minOffsetDays);
}

export function buildInitialSnapshot(anchorDate?: string): ClinicSnapshot {
  const today = anchorDate ?? getAmmanNowParts().date;
  const activeToday =
    getDayOfWeekFromDateString(today) === 5 ? findNextOpenBusinessDay(today, 1) : today;
  const nextOpen1 = findNextOpenBusinessDay(activeToday, 1);
  const nextOpen2 = findNextOpenBusinessDay(nextOpen1, 1);
  const nextOpen3 = findNextOpenBusinessDay(nextOpen2, 1);

  const patients: Patient[] = [
    {
      id: 'pat-1',
      fullName: 'يزن القاسم',
      phone: '+962790000101',
      isReturning: true,
      notes: 'متابعة ضغط الدم كل ٣ أشهر. يفضل المواعيد الصباحية.',
      createdAt: `${today}T08:00:00+03:00`,
    },
    {
      id: 'pat-2',
      fullName: 'رغد الطراونة',
      phone: '+962780000202',
      isReturning: false,
      notes: 'تفضل التواصل عبر واتساب باللغة العربية.',
      createdAt: `${today}T08:15:00+03:00`,
    },
    {
      id: 'pat-3',
      fullName: 'Zaid Haddad',
      phone: '+962770000303',
      isReturning: true,
      notes: 'Prefers English reminders. Seasonal sinus follow-up.',
      createdAt: `${today}T08:30:00+03:00`,
    },
    {
      id: 'pat-4',
      fullName: 'هديل أبو غزالة',
      phone: '+962790000104',
      isReturning: true,
      notes: 'والدة الطفل كريم — مراجعة مطاعيم دورية.',
      createdAt: `${today}T08:45:00+03:00`,
    },
    {
      id: 'pat-5',
      fullName: 'Lina Barakat',
      phone: '+962780000205',
      isReturning: false,
      notes: 'Initial dermatology consultation.',
      createdAt: `${today}T09:00:00+03:00`,
    },
  ];

  const appointments: Appointment[] = [
    {
      id: 'apt-1041',
      referenceCode: 'MW-1041',
      specialtyId: 'internal',
      doctorId: 'doc-tareq',
      patientId: 'pat-1',
      patientName: 'يزن القاسم',
      patientPhone: '+962790000101',
      isNewPatient: false,
      visitType: 'follow_up',
      date: activeToday,
      startTime: '09:30',
      endTime: '10:00',
      status: 'completed',
      source: 'phone',
      reason: 'قراءة ضغط الدم الدورية ومراجعة التحاليل',
      notes: 'أحضر نتائج المختبر الأخيرة',
      createdAt: `${today}T07:30:00+03:00`,
      updatedAt: `${today}T09:55:00+03:00`,
    },
    {
      id: 'apt-1042',
      referenceCode: 'MW-1042',
      specialtyId: 'internal',
      doctorId: 'doc-tareq',
      patientId: 'pat-1',
      patientName: 'يزن القاسم',
      patientPhone: '+962790000101',
      isNewPatient: false,
      visitType: 'follow_up',
      date: nextOpen1,
      startTime: '10:30',
      endTime: '11:00',
      status: 'confirmed',
      source: 'online',
      reason: 'متابعة خطة السكري وضغط الدم',
      notes: 'حجز تجريبي قابل لإعادة الجدولة أو الإلغاء',
      createdAt: `${today}T08:05:00+03:00`,
      updatedAt: `${today}T08:10:00+03:00`,
    },
    {
      id: 'apt-1043',
      referenceCode: 'MW-1043',
      specialtyId: 'pediatrics',
      doctorId: 'doc-sara',
      patientId: 'pat-2',
      patientName: 'رغد الطراونة',
      patientPhone: '+962780000202',
      isNewPatient: true,
      visitType: 'initial',
      date: nextOpen1,
      startTime: '11:00',
      endTime: '11:20',
      status: 'pending',
      source: 'online',
      reason: 'فحص عام للطفل ومراجعة التغذية',
      notes: 'طلب جديد بانتظار موافقة الاستقبال',
      createdAt: `${today}T08:20:00+03:00`,
      updatedAt: `${today}T08:20:00+03:00`,
    },
    {
      id: 'apt-1044',
      referenceCode: 'MW-1044',
      specialtyId: 'ent',
      doctorId: 'doc-rana',
      patientId: 'pat-3',
      patientName: 'Zaid Haddad',
      patientPhone: '+962770000303',
      isNewPatient: false,
      visitType: 'follow_up',
      date: activeToday,
      startTime: '11:00',
      endTime: '11:30',
      status: 'in_consultation',
      source: 'online',
      reason: 'Sinus congestion follow-up',
      notes: 'Checked in on time',
      createdAt: `${today}T08:25:00+03:00`,
      updatedAt: `${today}T11:02:00+03:00`,
    },
    {
      id: 'apt-1045',
      referenceCode: 'MW-1045',
      specialtyId: 'pediatrics',
      doctorId: 'doc-sara',
      patientId: 'pat-4',
      patientName: 'هديل أبو غزالة',
      patientPhone: '+962790000104',
      isNewPatient: false,
      visitType: 'follow_up',
      date: activeToday,
      startTime: '11:40',
      endTime: '12:00',
      status: 'arrived',
      source: 'walk_in',
      reason: 'متابعة حرارة خفيفة للطفل كريم',
      notes: 'بانتظار الدخول في غرفة الانتظار',
      createdAt: `${today}T08:40:00+03:00`,
      updatedAt: `${today}T11:35:00+03:00`,
    },
    {
      id: 'apt-1046',
      referenceCode: 'MW-1046',
      specialtyId: 'dermatology',
      doctorId: 'doc-omar',
      patientId: 'pat-5',
      patientName: 'Lina Barakat',
      patientPhone: '+962780000205',
      isNewPatient: true,
      visitType: 'initial',
      date: nextOpen2,
      startTime: '12:00',
      endTime: '12:20',
      status: 'pending',
      source: 'online',
      reason: 'Dry skin flare-up consultation',
      notes: 'Prefers afternoon confirmation via WhatsApp',
      createdAt: `${today}T09:05:00+03:00`,
      updatedAt: `${today}T09:05:00+03:00`,
    },
    {
      id: 'apt-1047',
      referenceCode: 'MW-1047',
      specialtyId: 'internal',
      doctorId: 'doc-layla',
      patientId: 'pat-3',
      patientName: 'Zaid Haddad',
      patientPhone: '+962770000303',
      isNewPatient: false,
      visitType: 'initial',
      date: activeToday,
      startTime: '14:00',
      endTime: '14:30',
      status: 'confirmed',
      source: 'phone',
      reason: 'Annual preventive blood panel review',
      notes: 'Fasting lab results uploaded by patient on phone',
      createdAt: `${today}T09:15:00+03:00`,
      updatedAt: `${today}T09:15:00+03:00`,
    },
  ];

  // One full-day time-off block on nextOpen3 for Dr. Omar so users can experience the "no slots -> next available" jump
  const timeOff: TimeOffBlock[] = [
    {
      id: 'off-1',
      doctorId: 'doc-omar',
      date: nextOpen3,
      startTime: '09:00',
      endTime: '17:00',
      isFullDay: true,
      reasonAr: 'مؤتمر طبي سنوي في عمّان',
      reasonEn: 'Annual dermatology symposium in Amman',
    },
  ];

  return {
    version: 1,
    doctors: DOCTORS,
    schedules: buildDefaultSchedules(),
    timeOff,
    patients,
    appointments,
  };
}
