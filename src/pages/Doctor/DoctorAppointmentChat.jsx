import React, { useContext, useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate, useParams } from 'react-router-dom'
import { DoctorContext } from '../../context/DoctorContext'
import { formatSlotDate, formatSlotTime } from '../../utils/dateTime'
import { isAppointmentMissed } from '../../utils/videoCall'

const formatMessageTime = (value) => new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
}).format(new Date(value))

const DoctorAppointmentChat = () => {
  const navigate = useNavigate()
  const { appointmentId } = useParams()
  const { backendUrl, dToken } = useContext(DoctorContext)

  const [appointment, setAppointment] = useState(null)
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [attachment, setAttachment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const chatContainerRef = useRef(null)
  const bottomRef = useRef(null)
  const shouldAutoScrollRef = useRef(true)
  const previousMessageCountRef = useRef(0)

  const chatDisabled = useMemo(() => appointment?.cancelled || isAppointmentMissed(appointment), [appointment])

  const updateAutoScrollPreference = () => {
    const element = chatContainerRef.current
    if (!element) return

    const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight
    shouldAutoScrollRef.current = distanceFromBottom < 120
  }

  const scrollToBottom = (behavior = 'smooth') => {
    bottomRef.current?.scrollIntoView({ behavior })
  }

  const fetchChat = async (showLoader = false) => {
    if (!dToken) {
      navigate('/')
      return
    }

    try {
      if (showLoader) setLoading(true)

      const { data } = await axios.get(`${backendUrl}/api/doctor/appointment-chat/${appointmentId}`, {
        headers: { dToken },
      })

      if (data.success) {
        setAppointment(data.appointment)
        setMessages(data.messages || [])
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    } finally {
      if (showLoader) setLoading(false)
    }
  }

  const sendMessage = async () => {
    const trimmed = message.trim()

    if (!trimmed && !attachment) {
      toast.info('Enter a message or attach a prescription file')
      return
    }

    try {
      setSending(true)
      const formData = new FormData()
      formData.append('message', trimmed)
      if (attachment) {
        formData.append('attachment', attachment)
      }

      const { data } = await axios.post(
        `${backendUrl}/api/doctor/appointment-chat/${appointmentId}/send`,
        formData,
        { headers: { dToken } }
      )

      if (data.success) {
        shouldAutoScrollRef.current = true
        setMessages(data.messages || [])
        setMessage('')
        setAttachment(null)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    fetchChat(true)
  }, [appointmentId, dToken])

  useEffect(() => {
    if (!dToken) return undefined

    const interval = setInterval(() => {
      fetchChat(false)
    }, 5000)

    return () => clearInterval(interval)
  }, [appointmentId, dToken])

  useEffect(() => {
    const previousCount = previousMessageCountRef.current
    const currentCount = messages.length
    const initialLoad = previousCount === 0 && currentCount > 0
    const hasNewMessages = currentCount > previousCount

    if (initialLoad || (hasNewMessages && shouldAutoScrollRef.current)) {
      scrollToBottom(initialLoad ? 'auto' : 'smooth')
    }

    previousMessageCountRef.current = currentCount
  }, [messages])

  if (loading) {
    return (
      <div className='w-full p-5 md:p-8'>
        <div className='rounded-2xl border bg-white p-8 shadow-sm'>
          <p className='text-sm font-semibold uppercase tracking-[0.18em] text-primary'>Doctor Chat</p>
          <h1 className='mt-3 text-3xl font-semibold text-slate-900'>Loading the appointment chat...</h1>
        </div>
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className='w-full p-5 md:p-8'>
        <div className='rounded-2xl border bg-white p-8 shadow-sm'>
          <p className='text-sm font-semibold uppercase tracking-[0.18em] text-primary'>Doctor Chat</p>
          <h1 className='mt-3 text-3xl font-semibold text-slate-900'>This chat could not be loaded.</h1>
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
        <div className='rounded-2xl border bg-[linear-gradient(180deg,#f9fbff_0%,#eef3ff_100%)] p-6 shadow-sm'>
          <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
            <div>
              <p className='text-sm font-semibold uppercase tracking-[0.18em] text-primary'>Chat with Patient</p>
              <h1 className='mt-3 text-3xl font-semibold text-slate-900'>{appointment.userData.name}</h1>
              <p className='mt-3 text-base text-slate-600'>
                {appointment.docData.speciality} | {formatSlotDate(appointment.slotDate)} | {formatSlotTime(appointment.slotTime)}
              </p>
            </div>
            <button
              onClick={() => navigate('/doctor-appointments')}
              className='rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50'
            >
              Back to Appointments
            </button>
          </div>
        </div>

        <div className='overflow-hidden rounded-2xl border bg-white shadow-sm'>
          <div className='border-b px-5 py-4 md:px-6'>
            <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
              <div>
                <p className='text-sm font-semibold uppercase tracking-[0.16em] text-slate-500'>
                  {appointment?.cancelled ? 'Chat closed for cancelled appointment' : chatDisabled ? 'Chat closed after the appointment window passed' : 'Upload image or file to share prescription in chat'}
                </p>
                <p className='mt-1 text-sm text-slate-500'>
                  This conversation stays linked to the appointment so advice and prescription files stay organized.
                </p>
              </div>
              <div className='flex flex-wrap gap-2'>
                <span className='rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600'>
                  {appointment.consultationType === 'video' ? 'Video consultation' : 'Clinic visit'}
                </span>
                <span className='rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary'>
                  {appointment.payment ? 'Payment done' : 'Payment pending'}
                </span>
              </div>
            </div>
          </div>

          <div
            ref={chatContainerRef}
            onScroll={updateAutoScrollPreference}
            className='max-h-[58vh] space-y-4 overflow-y-auto bg-[linear-gradient(180deg,#fcfdff_0%,#f5f8ff_100%)] px-4 py-5 md:px-6'
          >
            {messages.length === 0 ? (
              <div className='rounded-2xl border border-dashed bg-white px-4 py-8 text-center text-slate-500 shadow-sm'>
                No messages yet. Start with a quick note or prescription upload.
              </div>
            ) : (
              messages.map((item) => {
                const isDoctor = item.senderType === 'doctor'

                return (
                  <div key={item._id} className={`flex ${isDoctor ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-[24px] border px-4 py-3 shadow-sm md:max-w-[75%] ${isDoctor ? 'border-primary/20 bg-primary text-white' : 'border-slate-200 bg-white text-slate-900'}`}>
                      <div className='flex items-center justify-between gap-4'>
                        <p className={`text-sm font-semibold ${isDoctor ? 'text-white/90' : 'text-slate-700'}`}>{item.senderName}</p>
                        <p className={`text-xs ${isDoctor ? 'text-white/70' : 'text-slate-400'}`}>{formatMessageTime(item.createdAt)}</p>
                      </div>

                      {item.text && (
                        <p className={`mt-2 text-sm leading-7 md:text-base ${isDoctor ? 'text-white' : 'text-slate-700'}`}>
                          {item.text}
                        </p>
                      )}

                      {item.attachmentUrl && (
                        <div className='mt-3'>
                          {item.attachmentType?.startsWith('image/') && (
                            <img src={item.attachmentUrl} alt={item.attachmentName} className='mb-3 max-h-64 w-full rounded-2xl object-cover' />
                          )}
                          {item.attachmentName && (
                            <p className={`mb-2 text-xs font-medium ${isDoctor ? 'text-white/75' : 'text-slate-500'}`}>
                              {item.attachmentName}
                            </p>
                          )}
                          <a
                            href={item.attachmentUrl}
                            target='_blank'
                            rel='noreferrer'
                            className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${isDoctor ? 'bg-white/15 text-white' : 'bg-slate-900 text-white'}`}
                          >
                            {item.isPrescription ? 'Open prescription' : 'Open attachment'}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            )}
            <div ref={bottomRef} />
          </div>

          <div className='border-t px-4 py-4 md:px-6'>
            <div className='flex flex-col gap-3'>
              <textarea
                rows={3}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={appointment?.cancelled ? 'Chat is unavailable for cancelled appointments' : chatDisabled ? 'Chat is unavailable after the appointment window passed' : 'Type your message to the patient...'}
                disabled={chatDisabled || sending}
                className='w-full rounded-[22px] border border-slate-200 px-4 py-3 text-base text-slate-700 outline-none transition-all focus:border-primary disabled:cursor-not-allowed disabled:bg-slate-50'
              />

              <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
                <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
                  <label className={`inline-flex cursor-pointer items-center justify-center rounded-[18px] border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition-all hover:border-primary hover:text-primary ${chatDisabled || sending ? 'pointer-events-none opacity-60' : ''}`}>
                    Upload Prescription / File
                    <input
                      type='file'
                      className='hidden'
                      disabled={chatDisabled || sending}
                      onChange={(event) => setAttachment(event.target.files?.[0] || null)}
                    />
                  </label>
                  {attachment && (
                    <p className='text-sm text-slate-500'>{attachment.name}</p>
                  )}
                </div>

                <button
                  onClick={sendMessage}
                  disabled={chatDisabled || sending}
                  className='inline-flex min-w-[180px] items-center justify-center rounded-[22px] bg-slate-950 px-5 py-3 text-base font-semibold text-white transition-all hover:bg-primary disabled:cursor-not-allowed disabled:bg-slate-300'
                >
                  {sending ? 'Sending...' : 'Send to Patient'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DoctorAppointmentChat
