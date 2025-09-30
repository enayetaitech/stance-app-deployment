// Authentication mutations
export const REFRESH_TOKEN_MUTATION = `
  mutation RefreshToken($refreshToken: String!) {
    refreshToken(token: $refreshToken)
  }
`;

export const SEND_OTP_MUTATION = `
  mutation SendOTP($phone: String!) {
    sendOTP(phone: $phone)
  }
`;

export const VERIFY_OTP_MUTATION = `
  mutation VerifyOTP($input: VerifyOTPInput!) {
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

// Reports query
export const ALL_REPORTS_QUERY = `
    query SearchReports($patientId: ObjectID!, $query: String!) {
        searchReports(patientId: $patientId, query: $query) {
            _id
            createdAt
            updatedAt
            isActive
            seqNo
            pdf
            isFirstAssessment
            patient {
                _id
                profileData {
                    ... on Patient {
                        firstName
                        lastName
                        bio
                        gender
                        dob
                        patientType
                        category
                        cohort
                    }
                }
            }
            appointment {
                _id
                treatment {
                    name
                    seqNo
                    internalName
                    price
                    duration
                    description
                    isActive
                    _id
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
                seqNo
                isActive
                medium
                status
                visitType
                notes
                isWaitlisted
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
      __typename
    }
  }
`;


export const GET_ALL_APPOINTMENTS =`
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
                            services {
                                _id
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