const parseAppointmentDateTime = (slotDate, slotTime) => {
  const [day, month, year] = slotDate.split('_').map(Number)
  const baseDate = new Date(year, month - 1, day)

  const match = String(slotTime).trim().match(/^(\d{1,2}):(\d{2})(?:\s*([APap][Mm]))?$/)
  if (!match) return baseDate

  let hours = Number(match[1])
  const minutes = Number(match[2])
  const meridiem = match[3]?.toLowerCase()

  if (meridiem === 'pm' && hours < 12) hours += 12
  if (meridiem === 'am' && hours === 12) hours = 0

  baseDate.setHours(hours, minutes, 0, 0)
  return baseDate
}

export const isAppointmentMissed = (appointment) => {
  if (!appointment || appointment.cancelled || appointment.isCompleted) return false

  const appointmentDate = parseAppointmentDateTime(appointment.slotDate, appointment.slotTime)
  const missedWindowEnd = new Date(appointmentDate.getTime() + 60 * 60 * 1000)

  return new Date() > missedWindowEnd
}

export const getVideoCallAccessState = (appointment) => {
  if (!appointment || appointment.consultationType !== 'video' || !appointment.meetingLink) {
    return { canJoin: false, reason: 'Video consultation is not enabled for this appointment.' }
  }

  if (appointment.cancelled) {
    return { canJoin: false, reason: 'This appointment has been cancelled.' }
  }

  if (appointment.isCompleted) {
    return { canJoin: false, reason: 'This appointment is already marked as completed.' }
  }

  if (isAppointmentMissed(appointment)) {
    return { canJoin: false, reason: 'This appointment window has already passed.' }
  }

  const appointmentDate = parseAppointmentDateTime(appointment.slotDate, appointment.slotTime)
  const now = new Date()
  const joinStart = new Date(appointmentDate.getTime() - 10 * 60 * 1000)
  const joinEnd = new Date(appointmentDate.getTime() + 2 * 60 * 60 * 1000)

  if (now < joinStart) {
    return {
      canJoin: false,
      reason: 'Video call opens 10 minutes before the appointment time.',
    }
  }

  if (now > joinEnd) {
    return {
      canJoin: false,
      reason: 'This video consultation window has ended.',
    }
  }

  return { canJoin: true, reason: '' }
}

export const getVideoCallStatus = (appointment) => {
  if (!appointment || appointment.consultationType !== 'video') return 'not_applicable'
  if (appointment.cancelled) return 'cancelled'
  if (appointment.isCompleted) return 'completed'
  if (isAppointmentMissed(appointment)) return 'missed'
  if (!appointment.payment) return 'awaiting_payment'
  if (appointment.videoCallStatus) return appointment.videoCallStatus
  return 'scheduled'
}
