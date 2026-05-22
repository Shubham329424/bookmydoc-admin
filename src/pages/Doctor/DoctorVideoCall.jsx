import React, { useContext, useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate, useParams } from 'react-router-dom'
import { DoctorContext } from '../../context/DoctorContext'
import { getVideoCallAccessState, getVideoCallStatus } from '../../utils/videoCall'
import { formatSlotDate, formatSlotTime } from '../../utils/dateTime'

const statusLabelMap = {
  scheduled: 'Scheduled',
  in_progress: 'Live now',
  ended: 'Call ended',
  awaiting_payment: 'Awaiting payment',
  cancelled: 'Cancelled',
  completed: 'Completed',
}

const DoctorVideoCall = () => {
  const navigate = useNavigate()
  const { appointmentId } = useParams()
  const { backendUrl, dToken } = useContext(DoctorContext)

  const [appointment, setAppointment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [joinRegistered, setJoinRegistered] = useState(false)
  const containerRef = useRef(null)
  const jitsiApiRef = useRef(null)
  const joinedRef = useRef(false)
  const leavingRef = useRef(false)

  const ensureJitsiScript = () =>
    new Promise((resolve, reject) => {
      if (window.JitsiMeetExternalAPI) {
        resolve(window.JitsiMeetExternalAPI)
        return
      }

      const existingScript = document.querySelector('script[data-jitsi-external-api="true"]')

      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(window.JitsiMeetExternalAPI), { once: true })
        existingScript.addEventListener('error', reject, { once: true })
        return
      }

      const script = document.createElement('script')
      script.src = 'https://meet.jit.si/external_api.js'
      script.async = true
      script.dataset.jitsiExternalApi = 'true'
      script.onload = () => resolve(window.JitsiMeetExternalAPI)
      script.onerror = reject
      document.body.appendChild(script)
    })

  const accessState = useMemo(() => getVideoCallAccessState(appointment), [appointment])
  const videoStatus = useMemo(() => getVideoCallStatus(appointment), [appointment])

  const fetchAppointment = async () => {
    if (!dToken) {
      navigate('/')
      return
    }

    try {
      setLoading(true)
      const { data } = await axios.get(`${backendUrl}/api/doctor/video-appointment/${appointmentId}`, {
        headers: { dToken },
      })

      if (data.success) {
        setAppointment(data.appointment)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const leaveCall = async () => {
    if (!joinRegistered || !dToken) return

    try {
      await axios.post(
        `${backendUrl}/api/doctor/video-call/${appointmentId}/leave`,
        {},
        { headers: { dToken } }
      )
    } catch (error) {
      console.log(error)
    } finally {
      joinedRef.current = false
      setJoinRegistered(false)
    }
  }

  const handleConferenceExit = async () => {
    if (leavingRef.current) return
    leavingRef.current = true

    try {
      await leaveCall()
    } finally {
      navigate('/doctor-appointments')
    }
  }

  useEffect(() => {
    fetchAppointment()
  }, [appointmentId, dToken])

  useEffect(() => {
    if (!appointment || !accessState.canJoin || joinedRef.current || !dToken) return

    const registerJoin = async () => {
      try {
        const { data } = await axios.post(
          `${backendUrl}/api/doctor/video-call/${appointmentId}/join`,
          {},
          { headers: { dToken } }
        )

        if (data.success) {
          setAppointment(data.appointment)
          joinedRef.current = true
          setJoinRegistered(true)
        } else {
          toast.info(data.message)
        }
      } catch (error) {
        console.log(error)
        toast.error(error.message)
      }
    }

    registerJoin()
  }, [appointment, accessState.canJoin, appointmentId, backendUrl, dToken])

  useEffect(() => {
    if (!joinRegistered || !dToken) return undefined

    const handleBeforeUnload = () => {
      fetch(`${backendUrl}/api/doctor/video-call/${appointmentId}/leave`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          dToken,
        },
        body: '{}',
        keepalive: true,
      })
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [joinRegistered, appointmentId, backendUrl, dToken])

  useEffect(() => {
    if (!appointment || !accessState.canJoin || !joinRegistered || !containerRef.current || jitsiApiRef.current) return undefined

    let disposed = false

    const initJitsi = async () => {
      try {
        const JitsiMeetExternalAPI = await ensureJitsiScript()

        if (disposed || !containerRef.current) return

        const api = new JitsiMeetExternalAPI('meet.jit.si', {
          roomName: appointment.meetingRoomId,
          parentNode: containerRef.current,
          width: '100%',
          height: '100%',
          userInfo: {
            displayName: appointment.docData?.name || 'Doctor',
          },
          configOverwrite: {
            prejoinPageEnabled: false,
            startWithAudioMuted: false,
            disableDeepLinking: true,
          },
        })

        api.addListener('videoConferenceLeft', handleConferenceExit)
        api.addListener('readyToClose', handleConferenceExit)

        jitsiApiRef.current = api
      } catch (error) {
        console.log(error)
        toast.error('Unable to load the video consultation room.')
      }
    }

    initJitsi()

    return () => {
      disposed = true
      if (jitsiApiRef.current) {
        jitsiApiRef.current.removeListener('videoConferenceLeft', handleConferenceExit)
        jitsiApiRef.current.removeListener('readyToClose', handleConferenceExit)
        jitsiApiRef.current.dispose()
        jitsiApiRef.current = null
      }
    }
  }, [appointment, accessState.canJoin, joinRegistered])

  const handleBack = async () => {
    await handleConferenceExit()
  }

  if (loading) {
    return (
      <div className='w-full p-5 md:p-8'>
        <div className='rounded-2xl border bg-white p-8 shadow-sm'>
          <p className='text-sm font-semibold uppercase tracking-[0.18em] text-primary'>Doctor Video Room</p>
          <h1 className='mt-3 text-3xl font-semibold text-slate-900'>Loading the consultation room...</h1>
        </div>
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className='w-full p-5 md:p-8'>
        <div className='rounded-2xl border bg-white p-8 shadow-sm'>
          <p className='text-sm font-semibold uppercase tracking-[0.18em] text-primary'>Doctor Video Room</p>
          <h1 className='mt-3 text-3xl font-semibold text-slate-900'>This appointment could not be loaded.</h1>
          <button
            onClick={() => navigate('/doctor-appointments')}
            className='mt-6 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-all hover:opacity-90'
          >
            Back to Appointments
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className='w-full p-5 md:p-8'>
      <div className='space-y-5'>
        <div className='rounded-2xl border bg-white p-6 shadow-sm'>
          <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
            <div>
              <div className='flex flex-wrap items-center gap-3'>
                <p className='text-sm font-semibold uppercase tracking-[0.18em] text-primary'>Doctor Video Room</p>
                <span className='rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600'>
                  {statusLabelMap[videoStatus] || 'Scheduled'}
                </span>
              </div>
              <h1 className='mt-3 text-3xl font-semibold text-slate-900'>{appointment.userData.name}</h1>
              <p className='mt-3 text-base text-slate-600'>
                {appointment.docData.speciality} | {formatSlotDate(appointment.slotDate)} | {formatSlotTime(appointment.slotTime)}
              </p>
            </div>
            <button
              onClick={handleBack}
              className='rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50'
            >
              Leave Call
            </button>
          </div>
        </div>

        {!accessState.canJoin ? (
          <div className='rounded-2xl border border-dashed bg-white p-8 text-center shadow-sm'>
            <p className='text-sm font-semibold uppercase tracking-[0.16em] text-primary'>Join Unavailable</p>
            <h2 className='mt-3 text-2xl font-semibold text-slate-900'>{accessState.reason}</h2>
          </div>
        ) : (
          <div className='overflow-hidden rounded-2xl border bg-white shadow-sm'>
            <div
              ref={containerRef}
              className='h-[78vh] min-h-[560px] w-full'
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default DoctorVideoCall
