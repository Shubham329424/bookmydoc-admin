export const formatSlotTime = (slotTime = '') => {
  const match = String(slotTime).trim().match(/^(\d{1,2}):(\d{2})(?:\s*([APap][Mm]))?$/)
  if (!match) return slotTime

  let hours = Number(match[1])
  const minutes = match[2]
  const existingMeridiem = match[3]?.toUpperCase()

  if (existingMeridiem) {
    return `${String(hours).padStart(2, '0')}:${minutes} ${existingMeridiem}`
  }

  const meridiem = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12
  return `${String(displayHours).padStart(2, '0')}:${minutes} ${meridiem}`
}

export const formatSlotDate = (slotDate = '') => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const [day, month, year] = String(slotDate).split('_')
  const monthIndex = Math.max(Number(month) - 1, 0)
  return `${day} ${months[monthIndex] || ''} ${year}`.trim()
}
