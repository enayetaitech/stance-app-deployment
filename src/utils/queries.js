/* eslint-disable prettier/prettier */
// Authentication mutations
export const REFRESH_TOKEN_MUTATION = `
  mutation RefreshToken($refreshToken: String!) {
    refreshToken(token: $refreshToken)
  }
`;

export const SEND_OTP_MUTATION = `
  mutation SendEmailOTP($email: String!) {
    sendEmailOTP(email: $email)
  }
`;

export const SEND_PHONE_OTP_MUTATION = `
  mutation SendOTP($phone: String!) {
    sendOTP(phone: $phone)
  }
`;

export const VERIFY_OTP_MUTATION = `
  mutation VerifyEmailOTP($input: VerifyEmailOTPInput!) {
    verifyEmailOTP(input: $input) {
      user {
        _id
        seqNo
        phone
        email
        isActive
        userType
        profileData {
          ... on Patient {
            firstName
            lastName
            bio
            gender
            dob
            category
            profilePicture
            centers {
                _id
                seqNo
                name
                phone
                location
            }
            consultant {
                _id
                profileData {
                    ... on Consultant {
                        firstName
                        lastName
                    }
                }
            }
            organization {
                _id
                logo
                gstNumber
                panNumber
                brandName
                companyName
                socialLinks
            }
          }
        }
      }
      token
      refreshToken
    }
  }
`;

export const VERIFY_PHONE_OTP_MUTATION = `
  mutation VerifyOTP($input: VerifyOtpInput!) {
    verifyOTP(input: $input) {
      user {
        _id
        seqNo
        phone
        email
        isActive
        userType
        profileData {
          ... on Patient {
            firstName
            lastName
            bio
            gender
            dob
            category
            profilePicture
            centers {
                _id
                seqNo
                name
                phone
                location
            }
            consultant {
                _id
                profileData {
                    ... on Consultant {
                        firstName
                        lastName
                    }
                }
            }
            organization {
                _id
                logo
                gstNumber
                panNumber
                brandName
                companyName
                socialLinks
            }
          }
        }
      }
      token
      refreshToken
    }
  }
`;

// Goal Sets query
export const GOAL_SETS_QUERY = `
    query GoalSets($patientId: ObjectID!) {
        goalSets(patientId: $patientId) {
            _id
            name
            isActive
            goals {
                _id
                name
                isActive
                category
                unit
                isReverseProgress
                customExerciseName
                exercise {
                    _id
                    name
                    media {
                        image
                        video
                        previewGif
                        startPositionImage
                        media_hash
                    }
                    groupId
                    exerciseId
                    description
                    joints
                    muscleGroups
                    exerciseTypes
                    exerciseResistanceLevel
                    numberOfReps
                    numberOfSets
                    exerciseConfig
                    majorAxis
                    sensorMovement
                    sensorsRequired
                    sensorsBodyType
                    exerciseStabilityFactor
                    exerciseDiffLevel
                    startPosition
                    exerciseTimePerRep
                }
                maxTarget
                targetDate
                achievements {
                    achievement
                    notes
                    updatedDate
                }
                priority
                status
            }
            patient {
                _id
                seqNo
                phone
                email
                isActive
                userType
                profileData {
                    ... on Patient {
                        firstName
                        lastName
                        bio
                        gender
                        dob
                        category
                        profilePicture
                        centers {
                            _id
                            seqNo
                            name
                            phone
                            location
                        }
                        consultant {
                            _id
                            seqNo
                            phone
                            email
                            isActive
                            userType
                        }
                        organization {
                            _id
                            logo
                            gstNumber
                            panNumber
                            brandName
                            companyName
                            socialLinks
                        }
                    }
                }
            }
            status
            createdAt
            updatedAt
        }
    }
`;

// Reports query - fetch all reports for a patient (used for first assessment data)
export const ALL_REPORTS_QUERY = `
  query Reports($patientId: ObjectID!) {
    reports(patientId: $patientId) {
      _id
      createdAt
      updatedAt
      isActive
      seqNo
      pdf
      isFirstAssessment
      records {
        clinicalDetails {
          chiefComplaints
          clientHistory
          duration
          bodyChart
        }
        subjectiveAssessment {
          assessment
        }
        objectiveAssessment {
          tests {
            testName
            unitName
            value
            left
            right
            comments
          }
        }
        provisionalDiagnosis {
          diagnosis
        }
        subjectiveGoals {
          goal
          targetDate
        }
        objectiveGoals {
          goalName
          unitName
          value
          goalCategory
          targetDate
        }
        recommendations {
          sessionType
          frequency
          sessionCount
          plans
        }
        plan {
          advice
          plans {
            exercise
            comments
            duration {
              value
              unit
            }
            set {
              repetitions
              load
              unit
            }
          }
        }
        document {
          documentName
          details
          document
        }
        rpe {
          value
        }
        doctorsNote
      }
      appointment {
        _id
        status
        updatedAt
        event {
          startTime
          endTime
        }
        consultant {
          profileData {
            ... on Consultant {
              firstName
              lastName
              bio
              dob
              gender
              designation
              specialization
            }
          }
        }
        center {
          _id
          name
          address {
            street
            city
            state
            country
            zip
          }
        }
        treatment {
          _id
          name
          internalName
          description
        }
      }
    }
  }
`;

// Centers query
export const CENTERS_QUERY = `
  query Centers {
    centers {
      name
      phone
      location
      _id
      seqNo
      isOnline
      address {
        street
        city
        state
        country
        zip
      }
      organization {
        _id
        logo
        gstNumber
        panNumber
        brandName
        companyName
        socialLinks
      }
    }
  }
`;

// Create Appointment Mutation
export const CREATE_APPOINTMENT_MUTATION = `
  mutation CreateAppointment($input: CreateAppointmentInput!) {
    createAppointment(input: $input) {
      _id
      seqNo
    }
  }
`;

export const GET_ALL_APPOINTMENTS = `
  query Events(
    $filter: EventFilter!
    $search: String
    $pagination: CursorPaginationInput
    $sort: EventSortInput
  ) {
    events(
      filter: $filter
      search: $search
      pagination: $pagination
      sort: $sort
    ) {
      data {
        ... on AppointmentEvent {
          seqNo
          title
          startTime
          endTime
          isWaitlisted
          hostType
          appointment {
            status
            cancelledAt
            medium
            visitType
            seqNo
            _id
            createdAt
            updatedAt
            isActive
            category
            event{
              startTime
            }
            patient {
              version
              _id
              createdAt
              updatedAt
              isActive
              seqNo
              phone
              email
              userType
              profileData {
                ... on Patient {
                  firstName
                  lastName
                  bio
                  gender
                  dob
                  patientType
                  category
                  profilePicture
                  status
                  cohort
                }
              }
            }
            consultant {
              version
              _id
              createdAt
              updatedAt
              isActive
              seqNo
              phone
              email
              userType
              profileData {
                ... on Consultant {
                  firstName
                  lastName
                  bio
                  dob
                  gender
                  profilePicture
                  designation
                  specialization
                }
              }
            }
            center {
              _id
              seqNo
              name
              phone
              location
              address {
                street
                city
                state
                country
                zip
              }
            }
            treatment {
              _id
              version
              createdAt
              updatedAt
              isActive
              seqNo
              name
              internalName
              price
              duration
              description
            }
            report {
              _id
              pdf
              seqNo
            }
            notes
          }
          _id
          createdAt
          isActive
          updatedAt
          description
          eventType
        }
      }
      pagination {
        nextCursor
        prevCursor
        hasNext
        hasPrevious
        limit
      }
    }
  }
`;

export const GET_APPOINTMENT_BY_ID = `
  query Appointment($id: ObjectID!) {
    appointment(id: $id) {
        _id
        createdAt
        updatedAt
        consultant {
            _id
            seqNo
            phone
            email
            isActive
            userType
        }
        center {
            _id
            seqNo
            name
            phone
            location
        }
        treatment {
            _id
            seqNo
            name
            internalName
            price
            duration
            description
        }
        medium
        status
        visitType
        notes
        isActive
        event {
            _id
            createdAt
            updatedAt
            isActive
            seqNo
            title
            description
            eventType
            startTime
            endTime
            isWaitlisted
            recurrenceRule
        }
    }
  }
`;

export const GET_USER_PROFILE = `
  query User($userId: ObjectID!) {
    user(userId: $userId) {
        _id
        seqNo
        phone
        email
        isActive
        userType
        profileData {
            ... on Patient {
                firstName
                lastName
                bio
                gender
                dob
                patientType
                category
                status
                cohort
                centers {
                    _id
                    name
                    seqNo
                    phone
                    location
                    address {
                        street
                        city
                        state
                        country
                        zip
                    }
                }
            consultant {
                    _id
                    createdAt
                    updatedAt
                    isActive
                    seqNo
                    phone
                    email
                    userType
                    profileData {
                        ... on Consultant {
                            firstName
                            lastName
                            bio
                            dob
                            gender
                            designation
                            specialization
                        }
                    }
                }
            }
        }
        createdAt
        updatedAt
    }
  }
`;

// Simple GET_USER query for confirmation screens
export const GET_USER = `
  query User($userId: ObjectID!) {
    user(userId: $userId) {
      _id
      phone
      email
      profileData {
        ... on Patient {
          firstName
          lastName
        }
        ... on Consultant {
          firstName
          lastName
          designation
        }
      }
    }
  }
`;

export const GET_CONSULTANTS = `
  query GetUsers(
    $userType: UserType!
    $centerId: [ObjectID!]!
    $search: String
    $filter: UserFilterInput
    $pagination: CursorPaginationInput
    $sort: UserSortInput
  ) {
    users(
      userType: $userType
      centerId: $centerId
      search: $search
      filter: $filter
      pagination: $pagination
      sort: $sort
    ) {
      data {
        _id
        seqNo
        createdAt
        updatedAt
        phone
        email
        isActive
        userType
        profileData {
          ... on Consultant {
            firstName
            lastName
            bio
            dob
            gender
            profilePicture
            designation
            specialization
            allowOnlineBooking
            allowOnlineDelivery
            location {
              street
              city
              state
              country
              zip
            }
            centers {
              _id
              version
              createdAt
              updatedAt
              isActive
              seqNo
              name
              phone
              location
            }
            services {
              _id
              seqNo
              name
              internalName
              price
              duration
              description
            }
          }
          ... on Staff {
            firstName
            lastName
            profilePicture
            centers {
              _id
              seqNo
              name
              phone
              location
            }
          }
        }
      }
      pagination {
        nextCursor
        prevCursor
        hasNext
        hasPrevious
        limit
      }
    }
  }
`;

export const GET_AVAILABILITY_EVENTS = `
  query GetAvailabilityEvents(
    $filter: EventFilter!
    $search: String
    $pagination: CursorPaginationInput
  ) {
    events(filter: $filter, search: $search, pagination: $pagination) {
      data {
        ... on AvailabilityEvent {
          version
          _id
          createdAt
          updatedAt
          isActive
          seqNo
          title
          description
          eventType
          startTime
          endTime
          attendees {
            _id
          }
          recurrenceRule {
            rrule
            startDate
            endDate
          }
          hostType
          isAvailable
          availabilityStatus
          host {
            ... on User {
              _id
              seqNo
              phone
              email
              isActive
              userType
              profileData {
                ... on Consultant {
                  firstName
                  lastName
                  centers {
                    _id
                  }
                }
              }
            }
            ... on Center {
              _id
              seqNo
              name
              phone
              location
            }
          }
        }
      }
      pagination {
        nextCursor
        prevCursor
        hasNext
        hasPrevious
        limit
      }
    }
  }
`;

export const GET_APPOINTMENTS_SAFE = `
  query EventsSafe(
    $filter: EventFilter!
    $search: String
    $pagination: CursorPaginationInput
    $sort: EventSortInput
  ) {
    events(
      filter: $filter
      search: $search
      pagination: $pagination
      sort: $sort
    ) {
      data {
        ... on AppointmentEvent {
          seqNo
          title
          startTime
          endTime
          isWaitlisted
          hostType
          _id
          createdAt
          isActive
          updatedAt
          description
          eventType
          attendees {
            _id
          }
        }
      }
      pagination {
        nextCursor
        prevCursor
        hasNext
        hasPrevious
        limit
      }
    }
  }
`;

export const GET_APPOINTMENTS = `
  query Events(
    $filter: EventFilter!
    $search: String
    $pagination: CursorPaginationInput
    $sort: EventSortInput
  ) {
    events(
      filter: $filter
      search: $search
      pagination: $pagination
      sort: $sort
    ) {
      data {
        ... on AppointmentEvent {
          seqNo
          title
          startTime
          endTime
          isWaitlisted
          hostType
          appointment {
            status
            medium
            visitType
            seqNo
            _id
            createdAt
            updatedAt
            isActive
            category
            event{
              startTime
            }
            patient {
              version
              _id
              createdAt
              updatedAt
              isActive
              seqNo
              phone
              email
              userType
              profileData {
                ... on Patient {
                  firstName
                  lastName
                  bio
                  gender
                  dob
                  patientType
                  category
                  profilePicture
                  status
                  cohort
                }
              }
            }
            consultant {
              version
              _id
              createdAt
              updatedAt
              isActive
              seqNo
              phone
              email
              userType
              profileData {
                ... on Consultant {
                  firstName
                  lastName
                  bio
                  dob
                  gender
                  profilePicture
                  designation
                  specialization
                }
              }
            }
            center {
              _id
              seqNo
              name
              phone
              location
              address {
                street
                city
                state
                country
                zip
              }
            }
            treatment {
              _id
              version
              createdAt
              updatedAt
              isActive
              seqNo
              name
              internalName
              price
              duration
              description
            }
            notes
          }
          _id
          createdAt
          isActive
          updatedAt
          description
          eventType
        }
      }
      pagination {
        nextCursor
        prevCursor
        hasNext
        hasPrevious
        limit
      }
    }
  }
`;

export const GET_SERVICES = `
  query Services($centerId: [ObjectID!], $advanceId: ObjectID) {
    services(centerId: $centerId, advanceId: $advanceId) {
      _id
      seqNo
      name
      internalName
      price
      duration
      description
      allowOnlineBooking
      allowOnlineDelivery
      isPrePaid
      isNewUserService
      centers {
        _id
        seqNo
        name
        phone
        location
      }
    }
  }
`;

export const GET_PACKAGES = `
  query Packages($centerId: [ObjectID!]!) {
    packages(centerId: $centerId) {
      _id
      seqNo
      name
      internalName
      price
      validity
      isMultiUser
      maxUsers
      description
      services {
        _id
        version
        createdAt
        updatedAt
        isActive
        seqNo
        name
        internalName
        price
        duration
        description
      }
      centers {
        _id
        version
        createdAt
        updatedAt
        isActive
        seqNo
        name
        phone
        location
      }
    }
  }
`;

export const CREATE_ORDER_MUTATION = `
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      _id
      razorpayOrderId
    }
  }
`;

export const UPDATE_ORDER_MUTATION = `
  mutation UpdateOrder($orderId: ObjectID!) {
    updateOrder(orderId: $orderId) {
      _id
      status
      razorpayOrderId
      payment {
        razorpayPaymentId
      }
    }
  }
`;

export const GET_USER_PACKAGES = `
  query UserPackages($userId: ObjectID!) {
    userPackages(userId: $userId) {
      _id
      name
      price
      validity
      isActive
      services {
        _id
        name
        price
        duration
        description
      }
    }
  }
`;

export const GET_CONSULTANT_SERVICES = `
  query User($userId: ObjectID!) {
    user(userId: $userId) {
      _id
      profileData {
        ... on Consultant {
          services {
            _id
            seqNo
            name
            internalName
            price
            duration
            description
          }
        }
      }
    }
  }
`;

export const GET_ADVANCES = `
  query Advances(
    $filter: AdvanceFilter!
    $search: String
    $pagination: CursorPaginationInput
    $sort: AdvanceSortInput
  ) {
    advances(
      filter: $filter
      search: $search
      pagination: $pagination
      sort: $sort
    ) {
      data {
        currentBalance
        advance {
          _id
          version
          createdAt
          updatedAt
          isActive
          total
          footer
          notes
          pdfUrl
          patient {
            _id
            seqNo
            phone
            email
            userType
            profileData {
              ... on Patient {
                firstName
                lastName
                bio
                gender
                dob
                patientType
                category
                profilePicture
                status
                cohort
              }
            }
          }
          receipt {
            _id
            seqNo
            payment {
              ... on Payment {
                mode
                type
                razorpayPaymentId
                transactionId
              }
            }
            createdAt
          }
          itemsWithBalance {
            currentBalance
            advanceItem {
              type
              amount
              validTill
              item {
                _id
              }
              associatedPatients {
                amount
                currentBalance
                patient {
                  version
                  _id
                  phone
                  seqNo
                  email
                  profileData {
                    ... on Patient {
                      firstName
                      lastName
                      bio
                      gender
                      dob
                      status
                    }
                  }
                }
              }
            }
          }
        }
      }
      pagination {
        nextCursor
        prevCursor
        hasNext
        hasPrevious
        limit
      }
    }
  }
`;

// Get invoices query
export const GET_INVOICES = `
  query Invoices(
    $filter: InvoiceFilter!
    $search: String
    $pagination: CursorPaginationInput
    $sort: InvoiceSortInput
  ) {
    invoices(
      filter: $filter
      search: $search
      pagination: $pagination
      sort: $sort
    ) {
      data {
        _id
        seqNo
        amount
        status
        createdAt
        updatedAt
        patient {
          _id
          profileData {
            ... on Patient {
              firstName
              lastName
            }
          }
        }
        appointment {
          _id
          event {
            startTime
            endTime
          }
          consultant {
            _id
            profileData {
              ... on Consultant {
                firstName
                lastName
              }
            }
          }
          treatment {
            _id
            name
          }
        }
        payment {
          ... on Payment {
            _id
            mode
            type
            razorpayPaymentId
            transactionId
            status
          }
          ... on Payments {
            payments {
              _id
              mode
              type
              razorpayPaymentId
              transactionId
              status
            }
          }
        }
      }
      pagination {
        nextCursor
        prevCursor
        hasNext
        hasPrevious
        limit
      }
    }
  }
`;

// Patient advance summaries query - returns advances with package names resolved server-side
export const GET_PATIENT_ADVANCE_SUMMARIES = `
  query PatientAdvanceSummaries(
    $filter: AdvanceFilter!
    $pagination: CursorPaginationInput
  ) {
    patientAdvanceSummaries(
      filter: $filter
      pagination: $pagination
    ) {
      data {
        _id
        createdAt
        total
        currentBalance
        pdfUrl
        packageItems {
          packageId
          packageName
          amount
          currentBalance
        }
      }
      pagination {
        nextCursor
        prevCursor
        hasNext
        hasPrevious
        limit
      }
    }
  }
`;

// Generate invoice PDF on demand query
export const GENERATE_INVOICE_PDF_ON_DEMAND = `
  query GenerateInvoicePDFOnDemand($invoiceId: ObjectID!) {
    generateInvoicePDFOnDemand(invoiceId: $invoiceId)
  }
`;

// Update Patient Mutation
export const UPDATE_PATIENT_MUTATION = `
  mutation UpdatePatient($id: ObjectID!, $input: UpdatePatient!) {
    updatePatient(id: $id, input: $input) {
      _id
      seqNo
      phone
      email
      isActive
      userType
      profileData {
        ... on Patient {
          firstName
          lastName
          bio
          gender
          dob
          patientType
          category
          status
          cohort
          profilePicture
        }
      }
      createdAt
      updatedAt
    }
  }
`;

// Update Appointment Mutation
export const UPDATE_APPOINTMENT_MUTATION = `
  mutation UpdateAppointment($id: ObjectID!, $input: UpdateAppointmentInput!) {
    updateAppointment(id: $id, input: $input) {
      _id
      version
      createdAt
      updatedAt
      patient {
        _id
        seqNo
        phone
        email
        isActive
        userType
      }
      consultant {
        _id
        seqNo
        phone
        email
        isActive
        userType
        profileData {
          ... on Consultant {
            firstName
            lastName
            profilePicture
          }
        }
      }
      center {
        _id
        seqNo
        name
        phone
        location
      }
      treatment {
        _id
        seqNo
        name
        internalName
        price
        duration
        description
      }
      event {
        _id
        startTime
        endTime
      }
      medium
      status
      visitType
      notes
      cancellationReason
      cancellationNote
      cancelledAt
      cancelledBy {
        _id
        seqNo
        profileData {
          ... on Staff {
            firstName
            lastName
          }
          ... on Consultant {
            firstName
            lastName
          }
          ... on Patient {
            firstName
            lastName
          }
        }
      }
      rescheduledTo {
        _id
        seqNo
      }
      rescheduledFrom {
        _id
        seqNo
      }
      isActive
    }
  }
`;

// Get organization availability (multi-center)
export const GET_ORGANIZATION_AVAILABILITY = `
  query GetOrganizationAvailability($input: OrganizationAvailabilityInput!) {
    getOrganizationAvailability(input: $input) {
      consultantId
      consultantName
      availableSlots {
        startTime
        endTime
        centerId
        centerName
      }
    }
  }
`;

// Get center availability (single center)
export const GET_CENTER_AVAILABILITY = `
  query GetCenterAvailability($input: CenterAvailabilityInput!) {
    getCenterAvailability(input: $input) {
      consultantId
      consultantName
      availableSlots {
        startTime
        endTime
        centerId
        centerName
      }
    }
  }
`;

// Check patient by phone
export const CHECK_PATIENT_BY_PHONE_QUERY = `
  query CheckPatientByPhone($phone: String!, $organizationId: ObjectID!) {
    checkPatientByPhone(phone: $phone, organizationId: $organizationId) {
      exists
      isInDifferentOrg
      currentOrgId
      patient {
        _id
        phone
        email
        profileData {
          ... on Patient {
            firstName
            lastName
            gender
            dob
            status
          }
        }
      }
    }
  }
`;

// Get patient by phone
export const PATIENT_BY_PHONE_QUERY = `
  query PatientByPhone($phone: String!) {
    patientByPhone(phone: $phone) {
      _id
      seqNo
      phone
      email
      isActive
      userType
      profileData {
        ... on Patient {
          firstName
          lastName
          bio
          gender
          dob
          category
          profilePicture
          status
          cohort
          patientType
          centers {
            _id
            name
          }
        }
      }
    }
  }
`;

// Create patient mutation
export const CREATE_PATIENT_MUTATION = `
  mutation CreatePatient($input: CreatePatientInput!) {
    createPatient(input: $input) {
      _id
      seqNo
      phone
      email
      isActive
      userType
      profileData {
        ... on Patient {
          firstName
          lastName
          bio
          gender
          dob
          category
          organization {
            _id
            logo
            gstNumber
            panNumber
            brandName
            companyName
            socialLinks
          }
          centers {
            _id
            seqNo
            name
            phone
            location
          }
        }
      }
    }
  }
`;

// Get centers query
export const GET_CENTERS_QUERY = `
  query Centers {
    centers {
      name
      phone
      location
      _id
      seqNo
      isOnline
      address {
        street
        city
        state
        country
        zip
      }
      organization {
        _id
        logo
        gstNumber
        panNumber
        brandName
        companyName
        socialLinks
      }
    }
  }
`;

// Get services with online booking filters
export const GET_ONLINE_SERVICES = `
  query Services($centerId: [ObjectID!]) {
    services(centerId: $centerId) {
      _id
      seqNo
      name
      internalName
      price
      duration
      description
      allowOnlineBooking
      allowOnlineDelivery
      isNewUserService
      isPrePaid
      centers {
        _id
        seqNo
        name
        phone
        location
      }
    }
  }
`;

// Create appointment mutation with meeting link
export const CREATE_ONLINE_APPOINTMENT_MUTATION = `
  mutation CreateAppointment($input: CreateAppointmentInput!) {
    createAppointment(input: $input) {
      _id
      seqNo
      meetingLink
      status
      patient {
        _id
        phone
      }
      consultant {
        _id
        profileData {
          ... on Consultant {
            firstName
            lastName
          }
        }
      }
      event {
        _id
        startTime
        endTime
      }
      treatment {
        _id
        name
        price
        duration
      }
    }
  }
`;

// Send appointment email
export const SEND_APPOINTMENT_EMAIL_MUTATION = `
  mutation SendAppointmentEmail($input: SendAppointmentEmailInput!) {
    sendAppointmentEmail(input: $input) {
      success
      message
    }
  }
`;

// Preferred Timings
export const GET_PREFERRED_TIMINGS = `
  query GetPreferredTimings($userId: ObjectID!, $organizationId: ObjectID!) {
    preferredTimings(userId: $userId, organizationId: $organizationId) {
      _id
      createdAt
      isActive
      startTime
      endTime
      isRecurring
      priority
      expiresAt
      designation
      recurrenceRule {
        rrule
        startDate
        endDate
      }
      consultant {
        _id
        profileData {
          ... on Consultant {
            firstName
            lastName
          }
        }
      }
      centers {
        _id
        name
      }
    }
  }
`;

export const CREATE_PREFERRED_TIMING = `
  mutation CreatePreferredTimingMutation(
    $userId: ObjectID!
    $organizationId: ObjectID!
    $input: CreatePreferredTimingInput!
  ) {
    createPreferredTiming(
      userId: $userId
      organizationId: $organizationId
      input: $input
    ) {
      _id
      startTime
      endTime
      isRecurring
      priority
      expiresAt
      consultant {
        _id
        profileData {
          ... on Consultant {
            firstName
            lastName
          }
        }
      }
      centers {
        _id
        name
      }
    }
  }
`;

export const DELETE_PREFERRED_TIMING = `
  mutation DeletePreferredTiming($id: ObjectID!) {
    deletePreferredTiming(id: $id)
  }
`;

export const UPDATE_PREFERRED_TIMING = `
  mutation UpdatePreferredTimingMutation(
    $id: ObjectID!
    $input: UpdatePreferredTimingInput!
  ) {
    updatePreferredTiming(id: $id, input: $input) {
      _id
      startTime
      endTime
      isRecurring
      priority
      expiresAt
      designation
      isActive
      recurrenceRule {
        rrule
        startDate
        endDate
      }
      consultant {
        _id
        profileData {
          ... on Consultant {
            firstName
            lastName
          }
        }
      }
      centers {
        _id
        name
      }
    }
  }
`;

// Upload file mutation
export const UPLOAD_FILE_MUTATION = `
  mutation UploadFile($input: FileUploadInput!) {
    uploadFile(input: $input) {
      _id
      filename
      mimetype
      encoding
      url
      size
      createdAt
      name
      details
      ownerType
      documentType
    }
  }
`;

// Get files query
export const GET_FILES_QUERY = `
  query Files($filter: FileFilterInput!) {
    files(filter: $filter) {
      version
      _id
      createdAt
      updatedAt
      isActive
      filename
      mimetype
      encoding
      url
      size
      ownerType
      documentType
      name
      details
    }
  }
`;

// Get matches query (VALD assessment data) - DEPRECATED, use VALD_DATA_QUERY instead
export const MATCHES_QUERY = `
  query GetMatches($stanceId: String!) {
    matches(stanceId: $stanceId) {
      _id
      stanceId
      lastRecordedUtc
      savedResponse {
        success
        message
        data
      }
      createdAt
      updatedAt
    }
  }
`;

// Get VALD data query (NEW - cleaner API)
export const VALD_DATA_QUERY = `
  query GetValdData($stanceId: String!) {
    valdData(stanceId: $stanceId) {
      _id
      stanceId
      lastRecordedUtc
      is_forceframe
      is_forcedeck
      is_dynamo
      forceFrame
      forceDeck
      dynamo
      createdAt
      updatedAt
    }
  }
`;

// Get VALD exercise metadata (display names and metric details)
export const VALD_EXERCISE_METADATA_QUERY = `
  query GetValdExerciseMetadata {
    valdExerciseMetadata {
      key
      displayName
      description
      bodyPart
      category
      deviceType
      metrics {
        key
        name
        description
        unit
        displayFormat
      }
    }
  }
`;

// Get VALD exercise names query
export const VALD_EXERCISE_NAMES_QUERY = `
  query GetValdExerciseNames($stanceId: String!) {
    valdExerciseNames(stanceId: $stanceId)
  }
`;

// Get specific VALD exercise query
export const VALD_EXERCISE_QUERY = `
  query GetValdExercise($stanceId: String!, $exerciseName: String!) {
    valdExercise(stanceId: $stanceId, exerciseName: $exerciseName) {
      deviceType
      exerciseName
      data
    }
  }
`;
