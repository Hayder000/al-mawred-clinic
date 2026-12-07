import { formatAmmanDate, formatTimeDisplay } from './amman-time';
import { normalizeJordanPhone } from './phone';
import type { Appointment, Doctor } from './types';

export const CLINIC_WHATSAPP_NUMBER = '+962790000100';

export function buildWhatsAppUrl(phone: string, message: string): string {
  const canonical = normalizeJordanPhone(phone) ?? CLINIC_WHATSAPP_NUMBER;
  const digitsOnly = canonical.replace('+', '');
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
}

export function buildPatientConfirmationWhatsAppMessage(
  appointment: Appointment,
  doctor: Doctor,
  locale: 'ar' | 'en',
): string {
  const dateLabel = formatAmmanDate(appointment.date, locale, 'full');
  const timeLabel = formatTimeDisplay(appointment.startTime, locale);

  if (locale === 'ar') {
    return [
      `مرحباً عيادات المورد التخصصية،`,
      `أرغب بتأكيد طلب الحجز التالي:`,
      `• رمز المرجع: ${appointment.referenceCode}`,
      `• الطبيب: ${doctor.nameAr}`,
      `• التاريخ: ${dateLabel}`,
      `• الوقت: ${timeLabel}`,
      `• الاسم: ${appointment.patientName}`,
    ].join('\n');
  }

  return [
    `Hello Al-Mawred Specialty Clinics,`,
    `I would like to confirm my booking request:`,
    `• Reference: ${appointment.referenceCode}`,
    `• Doctor: ${doctor.nameEn}`,
    `• Date: ${dateLabel}`,
    `• Time: ${timeLabel}`,
    `• Patient: ${appointment.patientName}`,
  ].join('\n');
}

export type StaffReminderTemplate = 'confirm' | 'reminder_24h' | 'propose_time';

export function buildStaffWhatsAppTemplate(
  template: StaffReminderTemplate,
  appointment: Appointment,
  doctor: Doctor,
  locale: 'ar' | 'en',
): string {
  const dateLabel = formatAmmanDate(appointment.date, locale, 'full');
  const timeLabel = formatTimeDisplay(appointment.startTime, locale);

  if (locale === 'ar') {
    if (template === 'confirm') {
      return `مرحباً ${appointment.patientName}، تم تأكيد موعدك في عيادات المورد التخصصية مع ${doctor.nameAr} يوم ${dateLabel} الساعة ${timeLabel}. رمز الموعد: ${appointment.referenceCode}. موقعنا: الشميساني، شارع الشريف عبد الحميد شرف، مبنى ٤٢.`;
    }
    if (template === 'reminder_24h') {
      return `تذكير لطيف من عيادات المورد التخصصية: موعدك مع ${doctor.nameAr} يوم ${dateLabel} الساعة ${timeLabel} (مرجع ${appointment.referenceCode}). يُرجى الحضور قبل الموعد بـ 10 دقائق.`;
    }
    const propDate = appointment.proposedSlot
      ? formatAmmanDate(appointment.proposedSlot.date, 'ar', 'full')
      : dateLabel;
    const propTime = appointment.proposedSlot
      ? formatTimeDisplay(appointment.proposedSlot.startTime, 'ar')
      : timeLabel;
    return `مرحباً ${appointment.patientName}، بخصوص طلب موعدك (${appointment.referenceCode}) مع ${doctor.nameAr}، الموعد المختار غير متاح حالياً. هل يناسبك الموعد البديل يوم ${propDate} الساعة ${propTime}؟`;
  }

  if (template === 'confirm') {
    return `Hello ${appointment.patientName}, your appointment at Al-Mawred Specialty Clinics with ${doctor.nameEn} is confirmed for ${dateLabel} at ${timeLabel}. Reference: ${appointment.referenceCode}. Location: Shmeisani, Al-Sharif Abdul Hamid Sharaf St., Bldg 42.`;
  }
  if (template === 'reminder_24h') {
    return `Friendly reminder from Al-Mawred Specialty Clinics: your visit with ${doctor.nameEn} is scheduled on ${dateLabel} at ${timeLabel} (Ref: ${appointment.referenceCode}). Please arrive 10 minutes early.`;
  }
  const propDate = appointment.proposedSlot
    ? formatAmmanDate(appointment.proposedSlot.date, 'en', 'full')
    : dateLabel;
  const propTime = appointment.proposedSlot
    ? formatTimeDisplay(appointment.proposedSlot.startTime, 'en')
    : timeLabel;
  return `Hello ${appointment.patientName}, regarding your booking request (${appointment.referenceCode}) with ${doctor.nameEn}, the requested slot is unavailable. Would ${propDate} at ${propTime} work for you instead?`;
}
