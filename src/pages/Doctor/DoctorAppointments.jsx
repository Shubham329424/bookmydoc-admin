import React from 'react'
import { useContext, useEffect } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { getVideoCallAccessState, getVideoCallStatus } from '../../utils/videoCall'
import { isAppointmentMissed } from '../../utils/videoCall'

const DoctorAppointments = () => {

  const { dToken, appointments, getAppointments, cancelAppointment, completeAppointment } = useContext(DoctorContext)
  const { slotDateFormat, slotTimeFormat, calculateAge, currency } = useContext(AppContext)
  const navigate = useNavigate()
  const videoStatusLabelMap = {
    scheduled: 'Scheduled',
    in_progress: 'Live now',
    ended: 'Call ended',
    awaiting_payment: 'Awaiting payment',
    cancelled: 'Cancelled',
    completed: 'Completed',
    missed: 'Missed',
  }

  useEffect(() => {
    if (dToken) {
      getAppointments()
    }
  }, [dToken])

  const joinVideoCall = (appointment) => {
    const accessState = getVideoCallAccessState(appointment)

    if (!accessState.canJoin) {
      toast.info(accessState.reason)
      return
    }

    navigate(`/doctor-video-call/${appointment._id}`)
  }

  return (
    <div className='w-full max-w-6xl m-5 '>

      <p className='mb-3 text-lg font-medium'>All Appointments</p>

      <div className='bg-white border rounded text-sm max-h-[80vh] overflow-y-scroll'>
        <div className='max-sm:hidden grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1.5fr] gap-1 py-3 px-6 border-b'>
          <p>#</p>
          <p>Patient</p>
          <p>Payment</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Fees</p>
          <p>Action</p>
        </div>
        {appointments.map((item, index) => {
          const isMissed = isAppointmentMissed(item)

          return (
          <div className='flex flex-wrap justify-between max-sm:gap-5 max-sm:text-base sm:grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1.5fr] gap-1 items-center text-gray-500 py-3 px-6 border-b hover:bg-gray-50' key={index}>
            <p className='max-sm:hidden'>{index}</p>
            <div className='flex items-center gap-2'>
              <img src={item.userData.image} className='w-8 rounded-full' alt="" /> <p>{item.userData.name}</p>
            </div>
            <div>
              <p className='text-xs inline border border-primary px-2 rounded-full'>
                {item.payment?'Online':'CASH'}
              </p>
            </div>
            <p className='max-sm:hidden'>{calculateAge(item.userData.dob)}</p>
            <p>
              {slotDateFormat(item.slotDate)}, {slotTimeFormat(item.slotTime)}
              {item.consultationType === 'video' && (
                <span className='ml-2 inline-flex rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-violet-600'>
                  {videoStatusLabelMap[getVideoCallStatus(item)] || 'Video'}
                </span>
              )}
            </p>
            <p>{currency}{item.amount}</p>
            {item.cancelled
              ? <p className='text-red-400 text-xs font-medium'>Cancelled</p>
              : item.isCompleted
                ? <p className='text-green-500 text-xs font-medium'>Completed</p>
                : isMissed
                  ? <p className='text-amber-500 text-xs font-medium'>Missed</p>
                : <div className='flex items-center gap-2'>
                  {!item.cancelled && !item.isCompleted && !isMissed && (
                    <button
                      onClick={() => navigate(`/doctor-appointment-chat/${item._id}`)}
                      className='rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-all hover:bg-slate-950 hover:text-white'
                    >
                      Chat
                    </button>
                  )}
                  {item.consultationType === 'video' && item.meetingLink && !isMissed && (
                    <button
                      onClick={() => joinVideoCall(item)}
                      className='rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-all hover:bg-slate-950 hover:text-white'
                    >
                      Join Call
                    </button>
                  )}
                  <img onClick={() => cancelAppointment(item._id)} className='w-10 cursor-pointer' src={assets.cancel_icon} alt="" />
                  <img onClick={() => completeAppointment(item._id)} className='w-10 cursor-pointer' src={assets.tick_icon} alt="" />
                </div>
            }
          </div>
        )})}
      </div>

    </div>
  )
}

export default DoctorAppointments
