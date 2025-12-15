import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = {
  [_ in K]?: never;
};
export type Incremental<T> =
  | T
  | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
const defaultOptions = {} as const;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  AccountNumber: { input: any; output: any };
  BigInt: { input: any; output: any };
  Byte: { input: any; output: any };
  CountryCode: { input: any; output: any };
  CountryName: { input: any; output: any };
  Cuid: { input: any; output: any };
  Currency: { input: any; output: any };
  DID: { input: any; output: any };
  Date: { input: any; output: any };
  DateTime: { input: any; output: any };
  DateTimeISO: { input: any; output: any };
  DeweyDecimal: { input: any; output: any };
  Duration: { input: any; output: any };
  EmailAddress: { input: any; output: any };
  GUID: { input: any; output: any };
  GeoJSON: { input: any; output: any };
  HSL: { input: any; output: any };
  HSLA: { input: any; output: any };
  HexColorCode: { input: any; output: any };
  Hexadecimal: { input: any; output: any };
  IBAN: { input: any; output: any };
  IP: { input: any; output: any };
  IPCPatent: { input: any; output: any };
  IPv4: { input: any; output: any };
  IPv6: { input: any; output: any };
  ISBN: { input: any; output: any };
  ISO8601Duration: { input: any; output: any };
  JSON: { input: any; output: any };
  JSONObject: { input: any; output: any };
  JWT: { input: any; output: any };
  LCCSubclass: { input: any; output: any };
  Latitude: { input: any; output: any };
  LocalDate: { input: any; output: any };
  LocalDateTime: { input: any; output: any };
  LocalEndTime: { input: any; output: any };
  LocalTime: { input: any; output: any };
  Locale: { input: any; output: any };
  Long: { input: any; output: any };
  Longitude: { input: any; output: any };
  MAC: { input: any; output: any };
  NegativeFloat: { input: any; output: any };
  NegativeInt: { input: any; output: any };
  NonEmptyString: { input: any; output: any };
  NonNegativeFloat: { input: any; output: any };
  NonNegativeInt: { input: any; output: any };
  NonPositiveFloat: { input: any; output: any };
  NonPositiveInt: { input: any; output: any };
  ObjectID: { input: any; output: any };
  PhoneNumber: { input: any; output: any };
  Port: { input: any; output: any };
  PositiveFloat: { input: any; output: any };
  PositiveInt: { input: any; output: any };
  PostalCode: { input: any; output: any };
  RGB: { input: any; output: any };
  RGBA: { input: any; output: any };
  RoutingNumber: { input: any; output: any };
  SESSN: { input: any; output: any };
  SafeInt: { input: any; output: any };
  SemVer: { input: any; output: any };
  Time: { input: any; output: any };
  TimeZone: { input: any; output: any };
  Timestamp: { input: any; output: any };
  URL: { input: any; output: any };
  USCurrency: { input: any; output: any };
  UUID: { input: any; output: any };
  UnsignedFloat: { input: any; output: any };
  UnsignedInt: { input: any; output: any };
  Upload: { input: any; output: any };
  UtcOffset: { input: any; output: any };
  Void: { input: any; output: any };
};

export enum Action {
  Approve = 'APPROVE',
  Create = 'CREATE',
  Delete = 'DELETE',
  Edit = 'EDIT',
  Invite = 'INVITE',
  Manage = 'MANAGE',
  Reject = 'REJECT',
  View = 'VIEW',
}

export type Address = {
  __typename?: 'Address';
  city: Scalars['String']['output'];
  country: Scalars['String']['output'];
  state: Scalars['String']['output'];
  street: Scalars['String']['output'];
  zip: Scalars['String']['output'];
};

export type AddressInput = {
  city: Scalars['String']['input'];
  country: Scalars['String']['input'];
  state: Scalars['String']['input'];
  street: Scalars['String']['input'];
  zip: Scalars['String']['input'];
};

export type Advance = DataRow & {
  __typename?: 'Advance';
  _id: Scalars['ObjectID']['output'];
  createdAt: Scalars['Float']['output'];
  footer?: Maybe<Scalars['String']['output']>;
  isActive: Scalars['Boolean']['output'];
  items: Array<AdvanceItem>;
  notes?: Maybe<Scalars['String']['output']>;
  organization: Organization;
  patient: User;
  receipt?: Maybe<Receipt>;
  total: Scalars['Float']['output'];
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
};

export type AdvanceFilter = {
  center?: InputMaybe<Scalars['ObjectID']['input']>;
  organization?: InputMaybe<Scalars['ObjectID']['input']>;
  patient?: InputMaybe<Scalars['ObjectID']['input']>;
};

export type AdvanceItem = {
  __typename?: 'AdvanceItem';
  amount: Scalars['Float']['output'];
  associatedPatients: Array<User>;
  description?: Maybe<Scalars['String']['output']>;
  item: Package;
  type: AdvanceType;
  validTill: Scalars['DateTime']['output'];
};

export enum AdvanceType {
  Package = 'PACKAGE',
  Referral = 'REFERRAL',
  Refund = 'REFUND',
}

export type AdvanceWithBalance = {
  __typename?: 'AdvanceWithBalance';
  advance: Advance;
  currentBalance: Scalars['Float']['output'];
};

export type AdviceRecord = {
  __typename?: 'AdviceRecord';
  advice?: Maybe<Scalars['String']['output']>;
};

export type AdviceRecordInput = {
  advice?: InputMaybe<Scalars['String']['input']>;
};

/** Appointment */
export type Appointment = DataRow & {
  __typename?: 'Appointment';
  _id: Scalars['ObjectID']['output'];
  center: Center;
  consultant: User;
  createdAt: Scalars['Float']['output'];
  event: AppointmentEvent;
  invoice?: Maybe<Invoice>;
  isActive: Scalars['Boolean']['output'];
  medium: AppointmentMedium;
  notes?: Maybe<Scalars['String']['output']>;
  patient: User;
  report?: Maybe<Report>;
  seqNo: Scalars['String']['output'];
  status: AppointmentStatus;
  treatment: Service;
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
  visitType: AppointmentVisitType;
};

export type AppointmentEvent = BaseEvent &
  DataRow & {
    __typename?: 'AppointmentEvent';
    _id: Scalars['ObjectID']['output'];
    appointment: Appointment;
    attendees: Array<User>;
    createdAt: Scalars['Float']['output'];
    description?: Maybe<Scalars['String']['output']>;
    endTime: Scalars['Timestamp']['output'];
    eventType: EventType;
    host: EventHost;
    hostType: EventHostType;
    isActive: Scalars['Boolean']['output'];
    isWaitlisted: Scalars['Boolean']['output'];
    organization: Organization;
    recurrenceRule: Scalars['String']['output'];
    seqNo: Scalars['String']['output'];
    startTime: Scalars['Timestamp']['output'];
    title: Scalars['String']['output'];
    updatedAt: Scalars['Float']['output'];
    version: Scalars['Int']['output'];
  };

export type AppointmentFilter = {
  center?: InputMaybe<Scalars['ObjectID']['input']>;
  consultant?: InputMaybe<Scalars['ObjectID']['input']>;
  medium?: InputMaybe<AppointmentMedium>;
  patient?: InputMaybe<Scalars['ObjectID']['input']>;
  status?: InputMaybe<AppointmentStatus>;
  treatment?: InputMaybe<Scalars['ObjectID']['input']>;
  visitType?: InputMaybe<AppointmentVisitType>;
};

export enum AppointmentMedium {
  InPerson = 'IN_PERSON',
  Online = 'ONLINE',
}

export enum AppointmentStatus {
  Booked = 'BOOKED',
  Cancelled = 'CANCELLED',
  InvoiceGenerated = 'INVOICE_GENERATED',
  Paid = 'PAID',
  TokenPaid = 'TOKEN_PAID',
  Visited = 'VISITED',
}

export enum AppointmentVisitType {
  FirstVisit = 'FIRST_VISIT',
  FollowUp = 'FOLLOW_UP',
}

export type AssignPermissionInput = {
  permissions: Array<PermissionInput>;
  scope: Scalars['ObjectID']['input'];
  scopeType: ScopeType;
  user: Scalars['ObjectID']['input'];
};

export type AssignUserRoleInput = {
  role: Scalars['ObjectID']['input'];
  scope: Scalars['ObjectID']['input'];
  scopeType: ScopeType;
  user: Scalars['ObjectID']['input'];
};

export type AuthenticatedSession = {
  __typename?: 'AuthenticatedSession';
  refreshToken: Scalars['String']['output'];
  token: Scalars['String']['output'];
  user: User;
};

export type AvailabilityEvent = BaseEvent &
  DataRow & {
    __typename?: 'AvailabilityEvent';
    _id: Scalars['ObjectID']['output'];
    attendees?: Maybe<Array<User>>;
    availabilityStatus: AvailabilityStatus;
    createdAt: Scalars['Float']['output'];
    description?: Maybe<Scalars['String']['output']>;
    endTime: Scalars['Timestamp']['output'];
    eventType: EventType;
    host: EventHost;
    hostType: EventHostType;
    isActive: Scalars['Boolean']['output'];
    isAvailable: Scalars['Boolean']['output'];
    organization: Organization;
    recurrenceRule?: Maybe<Scalars['String']['output']>;
    seqNo: Scalars['String']['output'];
    startTime: Scalars['Timestamp']['output'];
    title: Scalars['String']['output'];
    updatedAt: Scalars['Float']['output'];
    version: Scalars['Int']['output'];
  };

export enum AvailabilityStatus {
  Available = 'AVAILABLE',
  Holiday = 'HOLIDAY',
  Leave = 'LEAVE',
}

export type BaseEvent = {
  _id: Scalars['ObjectID']['output'];
  attendees?: Maybe<Array<User>>;
  createdAt: Scalars['Float']['output'];
  description?: Maybe<Scalars['String']['output']>;
  endTime: Scalars['Timestamp']['output'];
  eventType: EventType;
  host: EventHost;
  hostType: EventHostType;
  isActive: Scalars['Boolean']['output'];
  organization: Organization;
  recurrenceRule?: Maybe<Scalars['String']['output']>;
  seqNo: Scalars['String']['output'];
  startTime: Scalars['Timestamp']['output'];
  title: Scalars['String']['output'];
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
};

export type Center = {
  __typename?: 'Center';
  _id: Scalars['ObjectID']['output'];
  address: Address;
  location: Scalars['URL']['output'];
  name: Scalars['String']['output'];
  organization: Organization;
  phone: Scalars['String']['output'];
  seqNo: Scalars['String']['output'];
};

export type ClinicalRecord = {
  __typename?: 'ClinicalRecord';
  bodyChart?: Maybe<Scalars['URL']['output']>;
  chiefComplaints?: Maybe<Scalars['String']['output']>;
  clientHistory?: Maybe<Scalars['String']['output']>;
  duration?: Maybe<Scalars['String']['output']>;
};

export type ClinicalRecordInput = {
  bodyChart?: InputMaybe<Scalars['URL']['input']>;
  chiefComplaints?: InputMaybe<Scalars['String']['input']>;
  clientHistory?: InputMaybe<Scalars['String']['input']>;
  duration?: InputMaybe<Scalars['String']['input']>;
};

/** Consultant type definition */
export type Consultant = {
  __typename?: 'Consultant';
  bio?: Maybe<Scalars['String']['output']>;
  centers?: Maybe<Array<Center>>;
  designation: Scalars['String']['output'];
  dob: Scalars['Float']['output'];
  firstName: Scalars['String']['output'];
  gender: Gender;
  lastName?: Maybe<Scalars['String']['output']>;
  location?: Maybe<Address>;
  organization: Organization;
  profilePicture?: Maybe<Scalars['URL']['output']>;
  services: Array<Service>;
  specialization: Specialization;
};

export type CreateAdvanceInput = {
  footer?: InputMaybe<Scalars['String']['input']>;
  items: Array<CreateAdvanceItemInput>;
  notes?: InputMaybe<Scalars['String']['input']>;
  patient: Scalars['ObjectID']['input'];
  payment: CreatePaymentInput;
  total: Scalars['Float']['input'];
};

export type CreateAdvanceItemInput = {
  amount: Scalars['Float']['input'];
  associatedPatients: Array<InputMaybe<Scalars['ObjectID']['input']>>;
  description?: InputMaybe<Scalars['String']['input']>;
  item: Scalars['ObjectID']['input'];
  type: AdvanceType;
  validTill: Scalars['DateTime']['input'];
};

export type CreateAppointmentEventInput = {
  endTime: Scalars['Timestamp']['input'];
  startTime: Scalars['Timestamp']['input'];
};

/** Input for creating a new appointment */
export type CreateAppointmentInput = {
  consultant: Scalars['ObjectID']['input'];
  event: CreateAppointmentEventInput;
  medium: AppointmentMedium;
  notes?: InputMaybe<Scalars['String']['input']>;
  patient: Scalars['ObjectID']['input'];
  treatment: Scalars['ObjectID']['input'];
  visitType: AppointmentVisitType;
};

export type CreateAvailabilityEventInput = {
  availabilityStatus: AvailabilityStatus;
  isAvailable: Scalars['Boolean']['input'];
};

export type CreateCenterInput = {
  address: AddressInput;
  location: Scalars['URL']['input'];
  name: Scalars['String']['input'];
  phone: Scalars['String']['input'];
};

export type CreateConsultantInput = {
  bio?: InputMaybe<Scalars['String']['input']>;
  centers: Array<Scalars['ObjectID']['input']>;
  designation: Scalars['String']['input'];
  dob: Scalars['Timestamp']['input'];
  email: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  gender: Gender;
  lastName?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<AddressInput>;
  password: Scalars['String']['input'];
  phone: Scalars['String']['input'];
  profilePicture?: InputMaybe<Scalars['URL']['input']>;
  services: Array<Scalars['ObjectID']['input']>;
  specialization: Specialization;
};

export type CreateEventInput = {
  /** List of attendees for the event. */
  attendees?: InputMaybe<Array<Scalars['ObjectID']['input']>>;
  /** Description of the event. */
  description?: InputMaybe<Scalars['String']['input']>;
  /** End time of the event. */
  endTime: Scalars['Timestamp']['input'];
  /** Type of the event (e.g., appointment, availability, leave, holiday). */
  eventType: EventType;
  /** The host of the event (can be a center, user, or organization). */
  host: Scalars['ObjectID']['input'];
  /** Type of the host (center, user, or organization). */
  hostType: EventHostType;
  /** Recurrence rule for the event. */
  recurrenceRule: Scalars['String']['input'];
  /** Start time of the event. */
  startTime: Scalars['Timestamp']['input'];
  /** Title of the event. */
  title: Scalars['String']['input'];
};

export type CreateGoalAchievementInput = {
  achievement: Scalars['Float']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  updatedDate: Scalars['DateTime']['input'];
};

export type CreateGoalSetAchievementInput = {
  notes?: InputMaybe<Scalars['String']['input']>;
  updatedDate: Scalars['DateTime']['input'];
};

export type CreateGoalSetInput = {
  goals?: InputMaybe<Array<CreateGoalsInput>>;
  name: Scalars['String']['input'];
  patient: Scalars['ObjectID']['input'];
};

export type CreateGoalsInput = {
  category: GoalCategory;
  exercise?: InputMaybe<Scalars['ObjectID']['input']>;
  maxTarget: Scalars['Float']['input'];
  name: Scalars['String']['input'];
  targetDate: Scalars['Float']['input'];
  unit: GoalUnit;
};

export type CreateInvoiceInput = {
  amount: Scalars['Float']['input'];
  appointment: Scalars['ObjectID']['input'];
  dueDate: Scalars['DateTime']['input'];
  footer?: InputMaybe<Scalars['String']['input']>;
  items: Array<CreateInvoiceItemInput>;
  notes?: InputMaybe<Scalars['String']['input']>;
  patient: Scalars['ObjectID']['input'];
  payment?: InputMaybe<CreatePaymentInput>;
  staff: Scalars['ObjectID']['input'];
  subheading?: InputMaybe<Scalars['String']['input']>;
};

export type CreateInvoiceItemInput = {
  amount: Scalars['Float']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  discount?: InputMaybe<Scalars['Float']['input']>;
  item: Scalars['ObjectID']['input'];
  price: Scalars['Float']['input'];
  quantity: Scalars['Int']['input'];
};

export type CreateLedgerInput = {
  amount: Scalars['Float']['input'];
  patient: Scalars['ObjectID']['input'];
  type: TransactionType;
};

export type CreateOrganizationInput = {
  address: AddressInput;
  brandName: Scalars['String']['input'];
  companyName: Scalars['String']['input'];
  gstNumber: Scalars['String']['input'];
  logo?: InputMaybe<Scalars['URL']['input']>;
  panNumber: Scalars['String']['input'];
  socialLinks: Array<Scalars['URL']['input']>;
};

export type CreatePackageInput = {
  centers: Array<Scalars['ObjectID']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  internalName: Scalars['String']['input'];
  isMultiUser: Scalars['Boolean']['input'];
  maxUsers?: InputMaybe<Scalars['Int']['input']>;
  name: Scalars['String']['input'];
  price: Scalars['Float']['input'];
  services: Array<Scalars['ObjectID']['input']>;
  validity: Scalars['Int']['input'];
};

export type CreatePatientInput = {
  bio?: InputMaybe<Scalars['String']['input']>;
  category: PatientCategory;
  centers: Array<Scalars['ObjectID']['input']>;
  consultant: Scalars['ObjectID']['input'];
  dob: Scalars['Timestamp']['input'];
  email: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  gender: Gender;
  lastName?: InputMaybe<Scalars['String']['input']>;
  phone: Scalars['String']['input'];
  profilePicture?: InputMaybe<Scalars['URL']['input']>;
};

export type CreatePaymentInput = {
  amount: Scalars['Float']['input'];
  mode: PaymentMode;
  notes?: InputMaybe<Scalars['String']['input']>;
  transactionId?: InputMaybe<Scalars['String']['input']>;
};

export type CreateReceiptInput = {
  patient: Scalars['ObjectID']['input'];
  payment?: InputMaybe<Scalars['ObjectID']['input']>;
};

export type CreateRoleInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  permissions: Array<PermissionInput>;
  scopeId: Scalars['ObjectID']['input'];
  scopeType: ScopeType;
};

export type CreateServiceInput = {
  centers?: InputMaybe<Array<Scalars['ObjectID']['input']>>;
  description?: InputMaybe<Scalars['String']['input']>;
  duration: Scalars['Int']['input'];
  internalName: Scalars['String']['input'];
  name: Scalars['String']['input'];
  price: Scalars['Float']['input'];
};

export type CreateStaffInput = {
  centers: Array<Scalars['ObjectID']['input']>;
  email: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
  password: Scalars['String']['input'];
  phone: Scalars['String']['input'];
  profilePicture?: InputMaybe<Scalars['URL']['input']>;
};

export type DataRow = {
  _id: Scalars['ObjectID']['output'];
  createdAt: Scalars['Float']['output'];
  isActive: Scalars['Boolean']['output'];
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
};

export type DocumentRecord = {
  __typename?: 'DocumentRecord';
  details?: Maybe<Scalars['String']['output']>;
  document?: Maybe<Scalars['URL']['output']>;
  documentName?: Maybe<Scalars['String']['output']>;
};

export type DocumentRecordInput = {
  details?: InputMaybe<Scalars['String']['input']>;
  document?: InputMaybe<Scalars['URL']['input']>;
  documentName?: InputMaybe<Scalars['String']['input']>;
};

export type Event = AppointmentEvent | AvailabilityEvent;

/** Filtering criteria for fetching events. */
export type EventFilter = {
  attendees?: InputMaybe<Array<Scalars['ObjectID']['input']>>;
  endDate?: InputMaybe<Scalars['Timestamp']['input']>;
  eventType?: InputMaybe<EventType>;
  host?: InputMaybe<Scalars['ObjectID']['input']>;
  hostType?: InputMaybe<EventHostType>;
  startDate?: InputMaybe<Scalars['Timestamp']['input']>;
};

export type EventHost = Center | Organization | User;

export enum EventHostType {
  Center = 'CENTER',
  Organization = 'ORGANIZATION',
  User = 'USER',
}

export enum EventType {
  Appointment = 'APPOINTMENT',
  Availability = 'AVAILABILITY',
}

export type File = {
  __typename?: 'File';
  encoding: Scalars['String']['output'];
  filename: Scalars['String']['output'];
  mimetype: Scalars['String']['output'];
  size: Scalars['Int']['output'];
  url: Scalars['String']['output'];
};

export type FileUploadInput = {
  file: Scalars['Upload']['input'];
  folder?: InputMaybe<Scalars['String']['input']>;
};

export enum Gender {
  Female = 'FEMALE',
  Male = 'MALE',
}

export type GetAvailableSlotsInput = {
  date: Scalars['Timestamp']['input'];
  duration: Scalars['Int']['input'];
  host: Scalars['ObjectID']['input'];
};

export type Goal = {
  __typename?: 'Goal';
  _id: Scalars['ObjectID']['output'];
  achievements?: Maybe<Array<GoalAchievement>>;
  category: GoalCategory;
  exercise?: Maybe<Scalars['ObjectID']['output']>;
  maxTarget: Scalars['Float']['output'];
  name: Scalars['String']['output'];
  status: GoalStatus;
  targetDate: Scalars['Float']['output'];
  unit: GoalUnit;
};

export type GoalAchievement = {
  __typename?: 'GoalAchievement';
  achievement: Scalars['Float']['output'];
  notes?: Maybe<Scalars['String']['output']>;
  updatedDate: Scalars['DateTime']['output'];
};

export enum GoalCategory {
  Endurance = 'ENDURANCE',
  Functional = 'FUNCTIONAL',
  Hold = 'HOLD',
  Pain = 'PAIN',
  Rom = 'ROM',
  Stability = 'STABILITY',
}

export type GoalInput = {
  goalCategory?: InputMaybe<Scalars['String']['input']>;
  goalName?: InputMaybe<Scalars['String']['input']>;
  targetDate?: InputMaybe<Scalars['Float']['input']>;
  unitName?: InputMaybe<Scalars['String']['input']>;
  value?: InputMaybe<Scalars['Float']['input']>;
};

export type GoalSet = DataRow & {
  __typename?: 'GoalSet';
  _id: Scalars['ObjectID']['output'];
  achievements?: Maybe<Array<GoalSetAchievement>>;
  createdAt: Scalars['Float']['output'];
  goals: Array<Goal>;
  isActive: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  patient: User;
  status: GoalStatus;
  targetDate?: Maybe<Scalars['DateTime']['output']>;
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
};

export type GoalSetAchievement = {
  __typename?: 'GoalSetAchievement';
  notes?: Maybe<Scalars['String']['output']>;
  updatedDate: Scalars['DateTime']['output'];
};

export enum GoalStatus {
  Completed = 'COMPLETED',
  InProgress = 'IN_PROGRESS',
  NotStarted = 'NOT_STARTED',
}

export enum GoalUnit {
  Degree = 'DEGREE',
  Pain = 'PAIN',
  Percentage = 'PERCENTAGE',
  Seconds = 'SECONDS',
}

export type Invoice = DataRow & {
  __typename?: 'Invoice';
  _id: Scalars['ObjectID']['output'];
  amount: Scalars['Float']['output'];
  appointment?: Maybe<Appointment>;
  createdAt: Scalars['Float']['output'];
  dueDate: Scalars['DateTime']['output'];
  footer?: Maybe<Scalars['String']['output']>;
  isActive: Scalars['Boolean']['output'];
  items: Array<InvoiceItem>;
  notes?: Maybe<Scalars['String']['output']>;
  organization: Organization;
  patient: User;
  payment?: Maybe<Payment>;
  seqNo?: Maybe<Scalars['String']['output']>;
  staff: User;
  status: InvoiceStatus;
  subheading?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
};

export type InvoiceFilter = {
  center?: InputMaybe<Scalars['ObjectID']['input']>;
  createdAt?: InputMaybe<Scalars['Timestamp']['input']>;
  organization?: InputMaybe<Scalars['ObjectID']['input']>;
  patient?: InputMaybe<Scalars['ObjectID']['input']>;
  staff?: InputMaybe<Scalars['ObjectID']['input']>;
  status?: InputMaybe<InvoiceStatus>;
};

export type InvoiceItem = {
  __typename?: 'InvoiceItem';
  amount: Scalars['Float']['output'];
  description?: Maybe<Scalars['String']['output']>;
  discount?: Maybe<Scalars['Float']['output']>;
  item: Service;
  price: Scalars['Float']['output'];
  quantity: Scalars['Int']['output'];
};

export enum InvoiceStatus {
  Paid = 'PAID',
  Pending = 'PENDING',
}

export type Ledger = DataRow & {
  __typename?: 'Ledger';
  _id: Scalars['ObjectID']['output'];
  amount: Scalars['Float']['output'];
  balance: Scalars['Float']['output'];
  createdAt: Scalars['Float']['output'];
  isActive: Scalars['Boolean']['output'];
  organization: Organization;
  patient: User;
  source: Source;
  sourceType: Scalars['String']['output'];
  type: TransactionType;
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
};

export type LoginInput = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type Mutation = {
  __typename?: 'Mutation';
  _empty?: Maybe<Scalars['String']['output']>;
  addDocumentRecord: DocumentRecord;
  addObjectiveAssessmentRecord: ObjectiveAssessmentRecord;
  addObjectiveGoalsRecord: ObjectiveGoalsRecord;
  addPlanRecord: PlanRecord;
  addRecommendationRecord: RecommendationRecord;
  /** Add records to a report */
  addRecords: Report;
  addSubjectiveRecord: SubjectiveRecord;
  /** Create or update permissions for a user in a specific scope */
  assignPermissions: UserPermissions;
  /** Create or update permissions for a user in a specific scope */
  assignRole: UserPermissions;
  createAdvance: Advance;
  /** Create a new appointment */
  createAppointment: Appointment;
  /** Create a new availability event. */
  createAvailabilityEvent: AvailabilityEvent;
  /** Create a new center */
  createCenter: Center;
  createConsultant: User;
  /** create a goal-set */
  createGoalSet: GoalSet;
  /** create a goal */
  createGoals: Array<Goal>;
  createInvoice: Invoice;
  createLedger: Ledger;
  /** Create a new organization */
  createOrganization: Organization;
  /** Create a package */
  createPackage: Package;
  /** Create a new patient */
  createPatient: User;
  createPayment: Payment;
  createReceipt: Receipt;
  /** Create a new role */
  createRole: Role;
  /** Create a service */
  createService: Service;
  /** Create a new staff */
  createStaff: User;
  deleteAdvance: Advance;
  /** Delete an appointment */
  deleteAppointment: Appointment;
  /** Delete a center */
  deleteCenter: Center;
  /** Delete an event (soft delete or remove permanently). */
  deleteEvent: Scalars['Boolean']['output'];
  deleteInvoice: Invoice;
  /** Delete an organization */
  deleteOrganization: Organization;
  /** Delete a package */
  deletePackage: Package;
  /** Delete a role */
  deleteRole: Role;
  /** Delete a service */
  deleteService: Service;
  /** delete a user by id */
  deleteUser: Scalars['Boolean']['output'];
  /** Get a list of available slots for a given host. */
  getAvailableSlots: Array<Maybe<Slot>>;
  login: AuthenticatedSession;
  logout: Session;
  pong: Ping;
  refreshToken: Scalars['String']['output'];
  /** Log out from all sessions except the current one */
  revokeAllOtherSessions: Scalars['Int']['output'];
  /** Log out from a specific session */
  revokeSession: Scalars['Boolean']['output'];
  /** Send OTP to the given Phone Number and Returns a token as Response */
  sendOTP: Scalars['String']['output'];
  updateAdvance: Advance;
  /** Update an appointment */
  updateAppointment: Appointment;
  /** Update a center */
  updateCenter: Center;
  updateConsultant: User;
  /** update a goal-set */
  updateGoalSet: GoalSet;
  updateInvoice: Invoice;
  /** Update an organization */
  updateOrganization: Organization;
  /** Update a package */
  updatePackage: Package;
  /** Update an existing patient */
  updatePatient: User;
  /** Update records of a report */
  updateRecords: Report;
  /** Update a role */
  updateRole: Role;
  /** Update a service */
  updateService: Service;
  /** Update staff */
  updateStaff: User;
  uploadFile: File;
  verifyOTP: AuthenticatedSession;
};

export type MutationAddDocumentRecordArgs = {
  input: DocumentRecordInput;
};

export type MutationAddObjectiveAssessmentRecordArgs = {
  input: ObjectiveAssessmentInput;
};

export type MutationAddObjectiveGoalsRecordArgs = {
  input: ObjectiveGoalsInput;
};

export type MutationAddPlanRecordArgs = {
  input: PlanRecordInput;
};

export type MutationAddRecommendationRecordArgs = {
  input: RecommendationRecordInput;
};

export type MutationAddRecordsArgs = {
  input: RecordsInput;
  reportId: Scalars['ObjectID']['input'];
};

export type MutationAddSubjectiveRecordArgs = {
  input: SubjectiveInput;
};

export type MutationAssignPermissionsArgs = {
  input: AssignPermissionInput;
};

export type MutationAssignRoleArgs = {
  input: AssignUserRoleInput;
};

export type MutationCreateAdvanceArgs = {
  input: CreateAdvanceInput;
};

export type MutationCreateAppointmentArgs = {
  input: CreateAppointmentInput;
};

export type MutationCreateAvailabilityEventArgs = {
  availability: CreateAvailabilityEventInput;
  event: CreateEventInput;
};

export type MutationCreateCenterArgs = {
  input: CreateCenterInput;
};

export type MutationCreateConsultantArgs = {
  input: CreateConsultantInput;
};

export type MutationCreateGoalSetArgs = {
  input: CreateGoalSetInput;
};

export type MutationCreateGoalsArgs = {
  goalSetId: Scalars['ObjectID']['input'];
  input: Array<CreateGoalsInput>;
};

export type MutationCreateInvoiceArgs = {
  input: CreateInvoiceInput;
};

export type MutationCreateLedgerArgs = {
  input: CreateLedgerInput;
};

export type MutationCreateOrganizationArgs = {
  input: CreateOrganizationInput;
};

export type MutationCreatePackageArgs = {
  input: CreatePackageInput;
};

export type MutationCreatePatientArgs = {
  input: CreatePatientInput;
};

export type MutationCreatePaymentArgs = {
  input: CreatePaymentInput;
};

export type MutationCreateReceiptArgs = {
  input: CreateReceiptInput;
};

export type MutationCreateRoleArgs = {
  input: CreateRoleInput;
};

export type MutationCreateServiceArgs = {
  input: CreateServiceInput;
};

export type MutationCreateStaffArgs = {
  input: CreateStaffInput;
};

export type MutationDeleteAdvanceArgs = {
  id: Scalars['ObjectID']['input'];
};

export type MutationDeleteAppointmentArgs = {
  id: Scalars['ObjectID']['input'];
};

export type MutationDeleteCenterArgs = {
  id: Scalars['ObjectID']['input'];
};

export type MutationDeleteEventArgs = {
  id: Scalars['ObjectID']['input'];
};

export type MutationDeleteInvoiceArgs = {
  id: Scalars['ObjectID']['input'];
};

export type MutationDeleteOrganizationArgs = {
  id: Scalars['ObjectID']['input'];
};

export type MutationDeletePackageArgs = {
  id: Scalars['ObjectID']['input'];
};

export type MutationDeleteRoleArgs = {
  id: Scalars['ObjectID']['input'];
};

export type MutationDeleteServiceArgs = {
  id: Scalars['ObjectID']['input'];
};

export type MutationDeleteUserArgs = {
  userId: Scalars['ObjectID']['input'];
};

export type MutationGetAvailableSlotsArgs = {
  input: GetAvailableSlotsInput;
};

export type MutationLoginArgs = {
  input: LoginInput;
};

export type MutationPongArgs = {
  input: PongInput;
};

export type MutationRefreshTokenArgs = {
  token: Scalars['String']['input'];
};

export type MutationRevokeSessionArgs = {
  sessionId: Scalars['ObjectID']['input'];
};

export type MutationSendOtpArgs = {
  phone: Scalars['String']['input'];
};

export type MutationUpdateAdvanceArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdateAdvanceInput;
};

export type MutationUpdateAppointmentArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdateAppointmentInput;
};

export type MutationUpdateCenterArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdateCenterInput;
};

export type MutationUpdateConsultantArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdateConsultantInput;
};

export type MutationUpdateGoalSetArgs = {
  goalSetId: Scalars['ObjectID']['input'];
  input: UpdateGoalSetInput;
};

export type MutationUpdateInvoiceArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdateInvoiceInput;
};

export type MutationUpdateOrganizationArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdateOrganizationInput;
};

export type MutationUpdatePackageArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdatePackageInput;
};

export type MutationUpdatePatientArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdatePatient;
};

export type MutationUpdateRecordsArgs = {
  input: RecordsInput;
  reportId: Scalars['ObjectID']['input'];
};

export type MutationUpdateRoleArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdateRoleInput;
};

export type MutationUpdateServiceArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdateServiceInput;
};

export type MutationUpdateStaffArgs = {
  id: Scalars['ObjectID']['input'];
  input: UpdateStaffInput;
};

export type MutationUploadFileArgs = {
  input: FileUploadInput;
};

export type MutationVerifyOtpArgs = {
  input: VerifyOtpInput;
};

export type ObjectiveAssessmentInput = {
  tests: Array<InputMaybe<ObjectiveTestInput>>;
};

export type ObjectiveAssessmentRecord = {
  __typename?: 'ObjectiveAssessmentRecord';
  tests: Array<Maybe<ObjectiveTest>>;
};

export type ObjectiveGoal = {
  __typename?: 'ObjectiveGoal';
  goalCategory?: Maybe<Scalars['String']['output']>;
  goalName?: Maybe<Scalars['String']['output']>;
  targetDate?: Maybe<Scalars['Float']['output']>;
  unitName?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type ObjectiveGoalsInput = {
  goals: Array<InputMaybe<GoalInput>>;
};

export type ObjectiveGoalsRecord = {
  __typename?: 'ObjectiveGoalsRecord';
  goals: Array<Maybe<ObjectiveGoal>>;
};

export type ObjectiveTest = {
  __typename?: 'ObjectiveTest';
  left?: Maybe<Scalars['String']['output']>;
  right?: Maybe<Scalars['String']['output']>;
  testName?: Maybe<Scalars['String']['output']>;
  unitName?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['String']['output']>;
};

export type ObjectiveTestInput = {
  left?: InputMaybe<Scalars['Float']['input']>;
  right?: InputMaybe<Scalars['Float']['input']>;
  testName?: InputMaybe<Scalars['String']['input']>;
  unitName?: InputMaybe<Scalars['String']['input']>;
  value?: InputMaybe<Scalars['Float']['input']>;
};

export type Organization = {
  __typename?: 'Organization';
  _id: Scalars['ObjectID']['output'];
  address: Address;
  brandName: Scalars['String']['output'];
  companyName: Scalars['String']['output'];
  gstNumber: Scalars['String']['output'];
  logo?: Maybe<Scalars['URL']['output']>;
  panNumber: Scalars['String']['output'];
  socialLinks: Array<Scalars['URL']['output']>;
};

export type Package = {
  __typename?: 'Package';
  _id: Scalars['ObjectID']['output'];
  centers: Array<Center>;
  description?: Maybe<Scalars['String']['output']>;
  internalName: Scalars['String']['output'];
  isMultiUser: Scalars['Boolean']['output'];
  maxUsers?: Maybe<Scalars['Int']['output']>;
  name: Scalars['String']['output'];
  organization: Organization;
  price: Scalars['Float']['output'];
  seqNo: Scalars['String']['output'];
  services: Array<Service>;
  validity: Scalars['Int']['output'];
};

export type PageInfo = {
  __typename?: 'PageInfo';
  endCursor?: Maybe<Scalars['String']['output']>;
  hasNextPage: Scalars['Boolean']['output'];
  hasPreviousPage: Scalars['Boolean']['output'];
  startCursor?: Maybe<Scalars['String']['output']>;
};

/** Patient type for healthcare recipients */
export type Patient = {
  __typename?: 'Patient';
  bio?: Maybe<Scalars['String']['output']>;
  category: PatientCategory;
  centers: Array<Maybe<Center>>;
  consultant: User;
  dob: Scalars['Float']['output'];
  firstName: Scalars['String']['output'];
  gender: Gender;
  lastName?: Maybe<Scalars['String']['output']>;
  organization: Organization;
  profilePicture?: Maybe<Scalars['URL']['output']>;
};

export enum PatientCategory {
  Advocate = 'ADVOCATE',
  Advertisement = 'Advertisement',
  Doctor = 'DOCTOR',
  Organic = 'ORGANIC',
  Referral = 'REFERRAL',
}

export type Payment = DataRow & {
  __typename?: 'Payment';
  _id: Scalars['ObjectID']['output'];
  amount: Scalars['Float']['output'];
  createdAt: Scalars['Float']['output'];
  isActive: Scalars['Boolean']['output'];
  mode: PaymentMode;
  notes?: Maybe<Scalars['String']['output']>;
  organization: Organization;
  source: Source;
  transactionId: Scalars['String']['output'];
  type: PaymentType;
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
};

export enum PaymentMode {
  Card = 'CARD',
  Cash = 'CASH',
  Package = 'PACKAGE',
  Upi = 'UPI',
}

export enum PaymentType {
  Advance = 'ADVANCE',
  Invoice = 'INVOICE',
}

/** Permission definition associating actions with a resource */
export type Permission = {
  __typename?: 'Permission';
  action: Array<Action>;
  resource: Resource;
};

export type PermissionInput = {
  action: Array<Action>;
  resource: Resource;
};

export type Ping = {
  __typename?: 'Ping';
  environment: Scalars['String']['output'];
  message: Scalars['String']['output'];
  timestamp: Scalars['Int']['output'];
  uptime: Scalars['Float']['output'];
};

export type Plan = {
  __typename?: 'Plan';
  exercise?: Maybe<Scalars['String']['output']>;
  load?: Maybe<Scalars['String']['output']>;
};

export type PlanInput = {
  exercise?: InputMaybe<Scalars['String']['input']>;
  load?: InputMaybe<Scalars['String']['input']>;
};

export type PlanRecord = {
  __typename?: 'PlanRecord';
  advice?: Maybe<Scalars['String']['output']>;
  plans: Array<Maybe<Plan>>;
};

export type PlanRecordInput = {
  advice?: InputMaybe<Scalars['String']['input']>;
  plans: Array<InputMaybe<PlanInput>>;
};

export type PongInput = {
  message: Scalars['String']['input'];
};

export type ProfileData = Consultant | Patient | Staff;

export type Query = {
  __typename?: 'Query';
  _empty?: Maybe<Scalars['String']['output']>;
  /** Get all active sessions for the current user */
  activeSessions: Array<Session>;
  advance: Advance;
  advances: Array<AdvanceWithBalance>;
  /** Get appointment by id */
  appointment: Appointment;
  /** Get appointments by patient id */
  appointments: Array<Appointment>;
  /** Get centre by id */
  center: Center;
  /** Get centres */
  centers: Array<Center>;
  /** get current session */
  currentSession: AuthenticatedSession;
  /** Get a specific event by ID. */
  event: Event;
  /** Get a list of events dynamically using filters. */
  events: Array<Event>;
  /** get a goal */
  goal: Goal;
  /** get a goal-set */
  goalSet: GoalSet;
  /** get all goal-sets for a patient */
  goalSets: Array<GoalSet>;
  invoice: Invoice;
  invoices: Array<Invoice>;
  /** get current user */
  me: User;
  /** Get organization by id */
  organization: Organization;
  /** Get list of packages */
  packages: Array<Package>;
  /** Get all permissions of the logged in user */
  permissions: Array<Maybe<UserPermissions>>;
  ping: Ping;
  /** Get a report */
  report: Report;
  /** Get list of reports */
  reports: Array<Report>;
  /** Get a role by id */
  role: Role;
  /** Get all roles */
  roles: Array<Role>;
  /** Get a service */
  service: Service;
  /** Get a single package */
  servicePackage: Package;
  /** Get list of services */
  services: Array<Service>;
  stats: Stats;
  /** get user by id */
  user: User;
  /** Get permissions for a user in a specific scope */
  userPermissions: Array<Maybe<UserPermissions>>;
  /** get all users */
  users: Array<User>;
};

export type QueryAdvanceArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryAdvancesArgs = {
  filter: AdvanceFilter;
};

export type QueryAppointmentArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryAppointmentsArgs = {
  filter: AppointmentFilter;
};

export type QueryCenterArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryEventArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryEventsArgs = {
  filter: EventFilter;
};

export type QueryGoalArgs = {
  goalSetId: Scalars['ObjectID']['input'];
  id: Scalars['ObjectID']['input'];
};

export type QueryGoalSetArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryGoalSetsArgs = {
  patientId: Scalars['ObjectID']['input'];
};

export type QueryInvoiceArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryInvoicesArgs = {
  filter: InvoiceFilter;
};

export type QueryOrganizationArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryPackagesArgs = {
  centerId?: InputMaybe<Scalars['ObjectID']['input']>;
};

export type QueryReportArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryReportsArgs = {
  patientId: Scalars['ObjectID']['input'];
};

export type QueryRoleArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryServiceArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryServicePackageArgs = {
  id: Scalars['ObjectID']['input'];
};

export type QueryServicesArgs = {
  centerId?: InputMaybe<Scalars['ObjectID']['input']>;
};

export type QueryUserArgs = {
  userId: Scalars['ObjectID']['input'];
};

export type QueryUserPermissionsArgs = {
  scopeId?: InputMaybe<Scalars['ObjectID']['input']>;
  userId: Scalars['ObjectID']['input'];
};

export type QueryUsersArgs = {
  centerId: Scalars['ObjectID']['input'];
  userType: UserType;
};

export type Receipt = DataRow & {
  __typename?: 'Receipt';
  _id: Scalars['ObjectID']['output'];
  createdAt: Scalars['Float']['output'];
  isActive: Scalars['Boolean']['output'];
  patient: User;
  payment?: Maybe<Payment>;
  seqNo: Scalars['String']['output'];
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
};

export type Recommendation = {
  __typename?: 'Recommendation';
  frequency: SessionFrequency;
  sessionType: SessionType;
};

export type RecommendationInput = {
  frequency?: InputMaybe<SessionFrequency>;
  sessionType?: InputMaybe<SessionType>;
};

export type RecommendationRecord = {
  __typename?: 'RecommendationRecord';
  recommendations: Array<Maybe<Recommendation>>;
};

export type RecommendationRecordInput = {
  recommendations: Array<InputMaybe<RecommendationInput>>;
};

export enum RecordType {
  BodyChart = 'BODY_CHART',
  ClinicalDetails = 'CLINICAL_DETAILS',
  Document = 'DOCUMENT',
  Goals = 'GOALS',
  ObjectiveAssessment = 'OBJECTIVE_ASSESSMENT',
  ObjectiveGoals = 'OBJECTIVE_GOALS',
  PatientAdvice = 'PATIENT_ADVICE',
  Plan = 'PLAN',
  Recommendation = 'RECOMMENDATION',
  SubjectiveAssessment = 'SUBJECTIVE_ASSESSMENT',
}

export type Records = {
  __typename?: 'Records';
  advice?: Maybe<AdviceRecord>;
  clinicalDetails?: Maybe<ClinicalRecord>;
  document?: Maybe<DocumentRecord>;
  goals?: Maybe<ObjectiveGoalsRecord>;
  objectiveAssessment?: Maybe<ObjectiveAssessmentRecord>;
  objectiveGoals?: Maybe<ObjectiveGoalsRecord>;
  plan?: Maybe<PlanRecord>;
  recommendations?: Maybe<RecommendationRecord>;
  subjectiveAssessment?: Maybe<SubjectiveRecord>;
};

export type RecordsInput = {
  advice?: InputMaybe<AdviceRecordInput>;
  clinicalDetails?: InputMaybe<ClinicalRecordInput>;
  document?: InputMaybe<DocumentRecordInput>;
  goals?: InputMaybe<ObjectiveGoalsInput>;
  objectiveAssessment?: InputMaybe<ObjectiveAssessmentInput>;
  objectiveGoals?: InputMaybe<ObjectiveGoalsInput>;
  plan?: InputMaybe<PlanRecordInput>;
  recommendations?: InputMaybe<RecommendationRecordInput>;
  subjectiveAssessment?: InputMaybe<SubjectiveInput>;
};

export type Report = DataRow & {
  __typename?: 'Report';
  _id: Scalars['ObjectID']['output'];
  appointment: Appointment;
  createdAt: Scalars['Float']['output'];
  isActive: Scalars['Boolean']['output'];
  isFirstAssessment: Scalars['Boolean']['output'];
  patient: User;
  pdf?: Maybe<Scalars['URL']['output']>;
  records: Records;
  seqNo: Scalars['String']['output'];
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
};

export enum Resource {
  Appointment = 'APPOINTMENT',
  Dashboard = 'DASHBOARD',
  Inventory = 'INVENTORY',
  Patient = 'PATIENT',
  Payment = 'PAYMENT',
  Prescription = 'PRESCRIPTION',
  Report = 'REPORT',
  Settings = 'SETTINGS',
  Staff = 'STAFF',
}

/** Role based access control types */
export type Role = DataRow & {
  __typename?: 'Role';
  _id: Scalars['ObjectID']['output'];
  createdAt: Scalars['Float']['output'];
  description?: Maybe<Scalars['String']['output']>;
  isActive: Scalars['Boolean']['output'];
  isSystemRole: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  permissions: Array<Permission>;
  scope: Scope;
  scopeType: ScopeType;
  updatedAt: Scalars['Float']['output'];
  version: Scalars['Int']['output'];
};

export type Scope = Center | Organization;

export enum ScopeType {
  Center = 'Center',
  Organization = 'Organization',
}

export type Service = {
  __typename?: 'Service';
  _id: Scalars['ObjectID']['output'];
  centers: Array<Center>;
  description?: Maybe<Scalars['String']['output']>;
  duration: Scalars['Int']['output'];
  internalName: Scalars['String']['output'];
  name: Scalars['String']['output'];
  organization: Organization;
  price: Scalars['Float']['output'];
  seqNo: Scalars['String']['output'];
};

export type Session = {
  __typename?: 'Session';
  _id: Scalars['ObjectID']['output'];
  createdAt: Scalars['DateTime']['output'];
  isActive?: Maybe<Scalars['Boolean']['output']>;
  isCurrentSession: Scalars['Boolean']['output'];
  lastActive: Scalars['DateTime']['output'];
  refreshToken: Scalars['String']['output'];
  user: User;
};

export enum SessionFrequency {
  Daily = 'DAILY',
  Monthly = 'MONTHLY',
  Weekly = 'WEEKLY',
}

export enum SessionType {
  Consultation = 'CONSULTATION',
  Therapy = 'THERAPY',
}

export type SignUpInput = {
  email: Scalars['String']['input'];
  password?: InputMaybe<Scalars['String']['input']>;
  phone: Scalars['String']['input'];
  userType: UserType;
};

export type Slot = {
  __typename?: 'Slot';
  end: Scalars['Timestamp']['output'];
  start: Scalars['Timestamp']['output'];
};

export type Source = Advance | Invoice | Payment;

export enum Specialization {
  Acute = 'Acute',
  Athlete = 'Athlete',
  Chronic = 'Chronic',
  Fitness = 'Fitness',
  Surgical = 'Surgical',
}

/** Staff type definition */
export type Staff = {
  __typename?: 'Staff';
  centers: Array<Center>;
  firstName: Scalars['String']['output'];
  lastName?: Maybe<Scalars['String']['output']>;
  organization: Organization;
  profilePicture?: Maybe<Scalars['URL']['output']>;
};

export type Stats = {
  __typename?: 'Stats';
  newPatients: Scalars['Int']['output'];
  overduePayments: Scalars['Float']['output'];
  overduePaymentsCount: Scalars['Int']['output'];
  pendingPayments: Scalars['Float']['output'];
  pendingPaymentsCount: Scalars['Int']['output'];
  revenue: Scalars['Float']['output'];
  totalPatients: Scalars['Int']['output'];
};

export type SubjectiveInput = {
  assessment?: InputMaybe<Scalars['String']['input']>;
};

export type SubjectiveRecord = {
  __typename?: 'SubjectiveRecord';
  assessment?: Maybe<Scalars['String']['output']>;
};

export enum TransactionType {
  Credit = 'CREDIT',
  Debit = 'DEBIT',
}

export type UpdateAdvanceInput = {
  items: Array<CreateAdvanceItemInput>;
  payment?: InputMaybe<CreatePaymentInput>;
};

/** Input for updating an appointment */
export type UpdateAppointmentInput = {
  consultant?: InputMaybe<Scalars['ObjectID']['input']>;
  event?: InputMaybe<CreateAppointmentEventInput>;
  medium?: InputMaybe<AppointmentMedium>;
  notes?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<AppointmentStatus>;
  treatment?: InputMaybe<Scalars['ObjectID']['input']>;
  visitType?: InputMaybe<AppointmentVisitType>;
};

export type UpdateCenterInput = {
  address?: InputMaybe<AddressInput>;
  location?: InputMaybe<Scalars['URL']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateConsultantInput = {
  bio?: InputMaybe<Scalars['String']['input']>;
  centers?: InputMaybe<Array<Scalars['ObjectID']['input']>>;
  designation?: InputMaybe<Scalars['String']['input']>;
  dob?: InputMaybe<Scalars['Timestamp']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  gender?: InputMaybe<Gender>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<AddressInput>;
  profilePicture?: InputMaybe<Scalars['URL']['input']>;
  services?: InputMaybe<Array<Scalars['ObjectID']['input']>>;
  specialization?: InputMaybe<Specialization>;
};

export type UpdateGoalInput = {
  achievements?: InputMaybe<Array<CreateGoalAchievementInput>>;
  category?: InputMaybe<GoalCategory>;
  exercise?: InputMaybe<Scalars['ObjectID']['input']>;
  goalId: Scalars['ObjectID']['input'];
  maxTarget?: InputMaybe<Scalars['Float']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<GoalStatus>;
  targetDate?: InputMaybe<Scalars['Float']['input']>;
  unit?: InputMaybe<GoalUnit>;
};

export type UpdateGoalSetInput = {
  achievements?: InputMaybe<Array<CreateGoalSetAchievementInput>>;
  goals?: InputMaybe<Array<UpdateGoalInput>>;
  name?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<GoalStatus>;
};

export type UpdateInvoiceInput = {
  items: Array<CreateInvoiceItemInput>;
  payment?: InputMaybe<CreatePaymentInput>;
};

export type UpdateOrganizationInput = {
  address?: InputMaybe<AddressInput>;
  brandName?: InputMaybe<Scalars['String']['input']>;
  companyName?: InputMaybe<Scalars['String']['input']>;
  gstNumber?: InputMaybe<Scalars['String']['input']>;
  logo?: InputMaybe<Scalars['URL']['input']>;
  panNumber?: InputMaybe<Scalars['String']['input']>;
  socialLinks?: InputMaybe<Array<InputMaybe<Scalars['URL']['input']>>>;
};

export type UpdatePackageInput = {
  centers?: InputMaybe<Array<InputMaybe<Scalars['ObjectID']['input']>>>;
  description?: InputMaybe<Scalars['String']['input']>;
  internalName?: InputMaybe<Scalars['String']['input']>;
  isMultiUser?: InputMaybe<Scalars['Boolean']['input']>;
  maxUsers?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  organization?: InputMaybe<Scalars['ObjectID']['input']>;
  price?: InputMaybe<Scalars['Float']['input']>;
  services?: InputMaybe<Array<InputMaybe<Scalars['ObjectID']['input']>>>;
  validity?: InputMaybe<Scalars['Int']['input']>;
};

export type UpdatePatient = {
  bio?: InputMaybe<Scalars['String']['input']>;
  centers?: InputMaybe<Array<InputMaybe<Scalars['ObjectID']['input']>>>;
  consultant?: InputMaybe<Scalars['ObjectID']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  profilePicture?: InputMaybe<Scalars['URL']['input']>;
};

export type UpdateRoleInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  permissions?: InputMaybe<Array<Scalars['ObjectID']['input']>>;
  scope: Scalars['ObjectID']['input'];
  scopeType: ScopeType;
};

export type UpdateServiceInput = {
  centers?: InputMaybe<Array<Scalars['ObjectID']['input']>>;
  description?: InputMaybe<Scalars['String']['input']>;
  duration?: InputMaybe<Scalars['Int']['input']>;
  internalName?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  price?: InputMaybe<Scalars['Float']['input']>;
};

export type UpdateStaffInput = {
  centers?: InputMaybe<Array<Scalars['ObjectID']['input']>>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  profilePicture?: InputMaybe<Scalars['URL']['input']>;
};

export type User = {
  __typename?: 'User';
  _id: Scalars['ObjectID']['output'];
  email?: Maybe<Scalars['String']['output']>;
  isActive: Scalars['Boolean']['output'];
  phone: Scalars['String']['output'];
  profileData?: Maybe<ProfileData>;
  seqNo: Scalars['String']['output'];
  userType: UserType;
};

/** User permissions bound to a specific scope */
export type UserPermissions = {
  __typename?: 'UserPermissions';
  _id: Scalars['ObjectID']['output'];
  permissions: Array<Permission>;
  scope: Scope;
  scopeType: ScopeType;
  user: User;
};

/** Available user types in the system */
export enum UserType {
  Consultant = 'CONSULTANT',
  Patient = 'PATIENT',
  Staff = 'STAFF',
}

export type VerifyOtpInput = {
  otp: Scalars['String']['input'];
  phone: Scalars['String']['input'];
  token: Scalars['String']['input'];
};

export type SendOtpMutationVariables = Exact<{
  phone: Scalars['String']['input'];
}>;

export type SendOtpMutation = { __typename?: 'Mutation'; sendOTP: string };

export const SendOtpDocument = gql`
  mutation SendOTP($phone: String!) {
    sendOTP(phone: $phone)
  }
`;
export type SendOtpMutationFn = Apollo.MutationFunction<SendOtpMutation, SendOtpMutationVariables>;

/**
 * __useSendOtpMutation__
 *
 * To run a mutation, you first call `useSendOtpMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSendOtpMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [sendOtpMutation, { data, loading, error }] = useSendOtpMutation({
 *   variables: {
 *      phone: // value for 'phone'
 *   },
 * });
 */
export function useSendOtpMutation(
  baseOptions?: Apollo.MutationHookOptions<SendOtpMutation, SendOtpMutationVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions };
  return Apollo.useMutation<SendOtpMutation, SendOtpMutationVariables>(SendOtpDocument, options);
}
export type SendOtpMutationHookResult = ReturnType<typeof useSendOtpMutation>;
export type SendOtpMutationResult = Apollo.MutationResult<SendOtpMutation>;
export type SendOtpMutationOptions = Apollo.BaseMutationOptions<
  SendOtpMutation,
  SendOtpMutationVariables
>;
