import React, { useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AdminContext } from '../../context/AdminContext'

const statusClasses = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200'
}

const DoctorRequests = () => {
  const navigate = useNavigate()
  const { doctorRequests, getDoctorRequests, updateDoctorRequestStatus } = useContext(AdminContext)

  useEffect(() => {
    getDoctorRequests()
  }, [])

  return (
    <div className='w-full p-4 md:p-6'>
      <div className='rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm md:p-6'>
        <div className='flex flex-col gap-2 md:flex-row md:items-end md:justify-between'>
          <div>
            <p className='text-sm font-semibold uppercase tracking-[0.22em] text-primary'>Doctor onboarding</p>
            <h1 className='mt-2 text-2xl font-semibold text-slate-950 md:text-3xl'>Doctor Requests</h1>
            <p className='mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base'>
              Review doctors who want to join BookMyDoc, verify their submitted details, and move approved requests into doctor account creation.
            </p>
          </div>
          <div className='rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600'>
            Pending requests: <span className='font-semibold text-slate-950'>{doctorRequests.filter((item) => item.status === 'pending').length}</span>
          </div>
        </div>

        <div className='mt-6 space-y-4'>
          {doctorRequests.length === 0 ? (
            <div className='rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-slate-500'>
              No doctor requests yet.
            </div>
          ) : (
            doctorRequests.map((request) => (
              <div key={request._id} className='rounded-[26px] border border-slate-200 bg-slate-50/70 p-5'>
                <div className='flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between'>
                  <div className='grid flex-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
                    <div>
                      <p className='text-xs font-semibold uppercase tracking-[0.18em] text-slate-400'>Doctor</p>
                      <p className='mt-2 text-lg font-semibold text-slate-950'>{request.name}</p>
                      <p className='mt-1 text-sm text-slate-600'>{request.email}</p>
                    </div>

                    <div>
                      <p className='text-xs font-semibold uppercase tracking-[0.18em] text-slate-400'>Professional details</p>
                      <p className='mt-2 text-sm font-medium text-slate-900'>{request.speciality}</p>
                      <p className='mt-1 text-sm text-slate-600'>{request.degree}</p>
                      <p className='mt-1 text-sm text-slate-600'>{request.experience}</p>
                    </div>

                    <div>
                      <p className='text-xs font-semibold uppercase tracking-[0.18em] text-slate-400'>Contact</p>
                      <p className='mt-2 text-sm font-medium text-slate-900'>{request.phone}</p>
                      <p className='mt-1 text-sm text-slate-600'>Fee: ₹{request.fees}</p>
                      <p className='mt-1 text-sm text-slate-600'>{request.clinicAddress}</p>
                    </div>

                    <div>
                      <p className='text-xs font-semibold uppercase tracking-[0.18em] text-slate-400'>Request status</p>
                      <span className={`mt-2 inline-flex rounded-full border px-3 py-1 text-sm font-medium ${statusClasses[request.status]}`}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </span>
                    </div>
                  </div>

                  <div className='flex flex-col gap-2 lg:w-[210px]'>
                    {request.status === 'pending' ? (
                      <>
                        <button
                          onClick={() => navigate('/add-doctor', { state: { requestData: request } })}
                          className='rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-primary'
                        >
                          Add Doctor Account
                        </button>
                        <button
                          onClick={() => updateDoctorRequestStatus(request._id, 'rejected')}
                          className='rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-all hover:border-rose-200 hover:text-rose-600'
                        >
                          Reject Request
                        </button>
                      </>
                    ) : (
                      <div className='rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500'>
                        Reviewed {request.reviewedAt ? new Date(request.reviewedAt).toLocaleDateString() : 'recently'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default DoctorRequests
