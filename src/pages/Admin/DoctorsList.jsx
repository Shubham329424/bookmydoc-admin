import React, { useContext, useEffect, useState } from 'react'
import { AdminContext } from '../../context/AdminContext'

const DoctorsList = () => {

  const { doctors, changeAvailability, updateDoctorDetails, removeDoctor, aToken, getAllDoctors } = useContext(AdminContext)

  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [doctorForm, setDoctorForm] = useState({
    name: '',
    email: '',
    speciality: 'General physician',
    degree: '',
    experience: '1 Year',
    fees: '',
    address1: '',
    address2: '',
    about: '',
    available: true,
    password: '',
    image: null
  })

  const openEditModal = (doctor) => {
    setSelectedDoctor(doctor)
    setDoctorForm({
      name: doctor.name,
      email: doctor.email,
      speciality: doctor.speciality,
      degree: doctor.degree,
      experience: doctor.experience,
      fees: doctor.fees,
      address1: doctor.address?.line1 || '',
      address2: doctor.address?.line2 || '',
      about: doctor.about,
      available: doctor.available,
      password: '',
      image: null
    })
  }

  const closeEditModal = () => {
    setSelectedDoctor(null)
    setDoctorForm({
      name: '',
      email: '',
      speciality: 'General physician',
      degree: '',
      experience: '1 Year',
      fees: '',
      address1: '',
      address2: '',
      about: '',
      available: true,
      password: '',
      image: null
    })
  }

  const handleInputChange = (event) => {
    const { name, value, type, checked, files } = event.target

    setDoctorForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value
    }))
  }

  const handleEditSubmit = async (event) => {
    event.preventDefault()

    if (!selectedDoctor) {
      return
    }

    const success = await updateDoctorDetails(selectedDoctor._id, doctorForm)

    if (success) {
      closeEditModal()
    }
  }

  const handleRemoveDoctor = async (doctor) => {
    const confirmed = window.confirm(`Remove ${doctor.name} from the system?`)

    if (!confirmed) {
      return
    }

    await removeDoctor(doctor._id)
  }

  useEffect(() => {
    if (aToken) {
      getAllDoctors()
    }
  }, [aToken])

  return (
    <>
      <div className='m-5 max-h-[90vh] overflow-y-scroll'>
        <h1 className='text-lg font-medium'>All Doctors</h1>
        <div className='w-full flex flex-wrap gap-4 pt-5 gap-y-6'>
          {doctors.map((item, index) => (
            <div className='border border-[#C9D8FF] rounded-xl max-w-56 overflow-hidden group bg-white' key={index}>
              <img className='bg-[#EAEFFF] group-hover:bg-primary transition-all duration-500' src={item.image} alt="" />
              <div className='p-4'>
                <p className='text-[#262626] text-lg font-medium'>{item.name}</p>
                <p className='text-[#5C5C5C] text-sm'>{item.speciality}</p>
                <div className='mt-2 flex items-center gap-1 text-sm'>
                  <input onChange={() => changeAvailability(item._id)} type="checkbox" checked={item.available} />
                  <p>Available</p>
                </div>
                <div className='mt-3 flex items-center gap-2'>
                  <button
                    onClick={() => openEditModal(item)}
                    className='flex-1 rounded border border-primary px-3 py-2 text-sm text-primary transition-all hover:bg-primary hover:text-white'
                    type='button'
                  >
                    Edit Details
                  </button>
                  <button
                    onClick={() => handleRemoveDoctor(item)}
                    className='flex-1 rounded border border-red-500 px-3 py-2 text-sm text-red-500 transition-all hover:bg-red-500 hover:text-white'
                    type='button'
                  >
                    Remove Doctor
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedDoctor && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4'>
          <form onSubmit={handleEditSubmit} className='max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl'>
            <div className='flex items-start justify-between gap-4 border-b pb-4'>
              <div>
                <p className='text-2xl font-semibold text-gray-800'>Edit Doctor Details</p>
                <p className='text-sm text-gray-500'>Review and update the doctor information saved in BookMyDoc.</p>
              </div>
              <button type='button' onClick={closeEditModal} className='rounded border px-3 py-2 text-sm text-gray-600 hover:bg-gray-50'>
                Close
              </button>
            </div>

            <div className='mt-6 flex items-center gap-4 text-gray-600'>
              <label htmlFor="edit-doc-img" className='cursor-pointer'>
                <img
                  className='h-20 w-20 rounded-full border object-cover'
                  src={doctorForm.image ? URL.createObjectURL(doctorForm.image) : selectedDoctor.image}
                  alt=""
                />
              </label>
              <input id="edit-doc-img" name="image" onChange={handleInputChange} type="file" hidden />
              <div>
                <p className='font-medium text-gray-700'>Doctor picture</p>
                <p className='text-sm text-gray-500'>Click the image to replace it.</p>
              </div>
            </div>

            <div className='mt-6 flex flex-col gap-6 lg:flex-row'>
              <div className='flex-1 space-y-4'>
                <div>
                  <p className='mb-1 text-sm text-gray-600'>Doctor Name</p>
                  <input name="name" onChange={handleInputChange} value={doctorForm.name} className='w-full rounded border px-3 py-2' type="text" required />
                </div>
                <div>
                  <p className='mb-1 text-sm text-gray-600'>Doctor Email</p>
                  <input name="email" onChange={handleInputChange} value={doctorForm.email} className='w-full rounded border px-3 py-2' type="email" required />
                </div>
                <div>
                  <p className='mb-1 text-sm text-gray-600'>New Password</p>
                  <input name="password" onChange={handleInputChange} value={doctorForm.password} className='w-full rounded border px-3 py-2' type="password" placeholder='Leave blank to keep current password' />
                </div>
                <div>
                  <p className='mb-1 text-sm text-gray-600'>Experience</p>
                  <select name="experience" onChange={handleInputChange} value={doctorForm.experience} className='w-full rounded border px-3 py-2'>
                    <option value="1 Year">1 Year</option>
                    <option value="2 Year">2 Years</option>
                    <option value="3 Year">3 Years</option>
                    <option value="4 Year">4 Years</option>
                    <option value="5 Year">5 Years</option>
                    <option value="6 Year">6 Years</option>
                    <option value="8 Year">8 Years</option>
                    <option value="9 Year">9 Years</option>
                    <option value="10 Year">10 Years</option>
                  </select>
                </div>
                <div>
                  <p className='mb-1 text-sm text-gray-600'>Fees</p>
                  <input name="fees" onChange={handleInputChange} value={doctorForm.fees} className='w-full rounded border px-3 py-2' type="number" required />
                </div>
              </div>

              <div className='flex-1 space-y-4'>
                <div>
                  <p className='mb-1 text-sm text-gray-600'>Speciality</p>
                  <select name="speciality" onChange={handleInputChange} value={doctorForm.speciality} className='w-full rounded border px-3 py-2'>
                    <option value="General physician">General physician</option>
                    <option value="Gynecologist">Gynecologist</option>
                    <option value="Dermatologist">Dermatologist</option>
                    <option value="Pediatricians">Pediatricians</option>
                    <option value="Neurologist">Neurologist</option>
                    <option value="Gastroenterologist">Gastroenterologist</option>
                  </select>
                </div>
                <div>
                  <p className='mb-1 text-sm text-gray-600'>Degree</p>
                  <input name="degree" onChange={handleInputChange} value={doctorForm.degree} className='w-full rounded border px-3 py-2' type="text" required />
                </div>
                <div>
                  <p className='mb-1 text-sm text-gray-600'>Address Line 1</p>
                  <input name="address1" onChange={handleInputChange} value={doctorForm.address1} className='w-full rounded border px-3 py-2' type="text" required />
                </div>
                <div>
                  <p className='mb-1 text-sm text-gray-600'>Address Line 2</p>
                  <input name="address2" onChange={handleInputChange} value={doctorForm.address2} className='w-full rounded border px-3 py-2' type="text" required />
                </div>
                <label className='flex items-center gap-2 pt-2 text-sm text-gray-700'>
                  <input name="available" onChange={handleInputChange} checked={doctorForm.available} type="checkbox" />
                  Available for bookings
                </label>
              </div>
            </div>

            <div className='mt-6'>
              <p className='mb-2 text-sm text-gray-600'>About Doctor</p>
              <textarea name="about" onChange={handleInputChange} value={doctorForm.about} className='min-h-36 w-full rounded border px-4 py-3' required />
            </div>

            <div className='mt-6 flex items-center justify-end gap-3 border-t pt-4'>
              <button type='button' onClick={closeEditModal} className='rounded border px-5 py-2 text-sm text-gray-600 hover:bg-gray-50'>
                Cancel
              </button>
              <button type='submit' className='rounded bg-primary px-5 py-2 text-sm text-white hover:opacity-90'>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

export default DoctorsList
