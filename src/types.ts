export type ShiftType = 'Pagi' | 'Sore';

export type PositionType = 
  | 'Accounting'
  | 'Back Office'
  | 'Kasir'
  | 'Head Barista'
  | 'Barista'
  | 'Asisten Barista'
  | 'Captain Waiters'
  | 'Head Waiters'
  | 'Waiters'
  | 'Senior Kitchen'
  | 'Kitchen Prasmanan'
  | 'Ass.Kitchen'
  | 'Assisten Kitchen'
  | 'PKL'
  | 'Kitchen Staff'
  | 'Store Manager'
  | string;

export type AttendanceStatus = 'Hadir' | 'Terlambat' | 'Izin' | 'Sakit' | 'Alpha';

export interface Staff {
  id: string;
  name: string;
  position: PositionType;
  shiftPreference?: ShiftType | 'Bebas';
  phone: string;
  avatarUrl: string; // Base64 or URL
  hourlyRate: number; // e.g. 25000
  monthlyBaseSalary?: number; // Gaji Pokok Bulanan
  serviceChargeDefault?: number; // Service / Insentif Default
  paydayDate?: number; // Tanggal Penggajian (e.g. 1, 8, 12, 23, 27, 31)
  pin?: string;
  active: boolean;
  createdAt: string;
}

export interface LocationData {
  lat: number;
  lng: number;
  addressName: string;
  distanceToStoreMeters: number;
  isValidLocation: boolean;
}

export interface BiometricResult {
  isMatch: boolean;
  confidenceScore: number; // 0 - 100
  faceDetected: boolean;
  notes: string;
}

export interface AttendanceRecord {
  id: string;
  staffId: string;
  staffName: string;
  position: PositionType;
  date: string; // YYYY-MM-DD
  shift: ShiftType;
  
  // Clock In details
  clockInTime: string; // ISO string
  clockInSelfieUrl: string;
  clockInLocation: LocationData;
  clockInNotes?: string;
  clockInBiometric?: BiometricResult;
  isLate: boolean;
  lateMinutes: number;

  // Clock Out details
  clockOutTime?: string;
  clockOutSelfieUrl?: string;
  clockOutLocation?: LocationData;
  clockOutNotes?: string;
  clockOutBiometric?: BiometricResult;

  totalHoursWorked?: number; // e.g. 8.2
  status: AttendanceStatus;
}

export interface StoreSettings {
  storeName: string;
  address: string;
  lat: number;
  lng: number;
  maxRadiusMeters: number;
  shiftPagiStart: string; // "09:00"
  shiftPagiEnd: string;   // "16:00"
  shiftSoreStart: string; // "16:00"
  shiftSoreEnd: string;   // "23:00"
  lateToleranceMinutes: number; // 10 minutes
  latePenaltyPer10Min: number;  // 5000 IDR per 10 mins late
  latePenaltyPerMinute: number; // backwards compat
  overtimeRatePerHour: number;  // e.g. 30000
  autoNotificationEnabled: boolean;
  payrollWebhookUrl: string;
  adminPin?: string; // Default '1234'
}

export interface LateDetailItem {
  date: string;
  shift: ShiftType;
  clockInTime: string;
  lateMinutes: number;
  penaltyAmount: number;
}

export interface PayrollRecord {
  id: string;
  staffId: string;
  staffName: string;
  position: PositionType;
  paydayDate?: number; // Tanggal Penggajian (e.g. 1, 8, 23)
  month: string; // YYYY-MM
  totalShiftsWorked: number;
  totalHoursWorked: number;
  totalLateMinutes: number;
  basePay: number; // Gaji Pokok Staff
  serviceCharge: number; // Service Charge / Insentif
  pinjaman: number; // Pinjaman / Kasbon Staff
  overtimePay: number;
  lateDeduction: number; // Pemotongan Gaji Keterlambatan
  bonusPay: number;
  netPayable: number;
  lateDetails: LateDetailItem[]; // Rincian Tanggal dan Waktu Keterlambatan
  status: 'Pending' | 'Processed' | 'Paid';
  processedAt?: string;
  transactionRef?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'reminder' | 'late' | 'system' | 'payroll';
  timestamp: string;
  read: boolean;
  targetStaffId?: string;
}
